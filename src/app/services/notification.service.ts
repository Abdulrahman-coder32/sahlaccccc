import { Injectable, OnDestroy } from '@angular/core';
import { BehaviorSubject, Subject } from 'rxjs';
import { ApiService } from './api.service';
import { SocketService } from './socket.service';

@Injectable({ providedIn: 'root' })
export class NotificationService implements OnDestroy {
  private destroy$ = new Subject<void>();

  private unreadCountSubject = new BehaviorSubject<number>(0);
  unreadCount$ = this.unreadCountSubject.asObservable();

  private unreadMessagesSubject = new BehaviorSubject<number>(0);
  unreadMessages$ = this.unreadMessagesSubject.asObservable();

  private notificationsSubject = new BehaviorSubject<any[]>([]);
  notifications$ = this.notificationsSubject.asObservable();

  // ✅ منع تكرار تسجيل الـ socket listeners
  private socketListenersRegistered = false;
  private socketCleanups: (() => void)[] = [];

  constructor(
    private api: ApiService,
    private socketService: SocketService
  ) {}

  // ========================
  // Socket Listeners — مرة واحدة بس
  // ========================
  private registerSocketListeners(): void {
    if (this.socketListenersRegistered) return;
    this.socketListenersRegistered = true;

    // إشعار جديد وصل
    const unsubNotification = this.socketService.onNewNotification((notification: any) => {
      const current = this.notificationsSubject.getValue();
      this.notificationsSubject.next([notification, ...current]);
      this.unreadCountSubject.next(this.unreadCountSubject.getValue() + 1);
    });

    // تحديث عدد الرسائل الغير مقروءة (بيجي من server بعد كل رسالة)
    const unsubUnread = this.socketService.onUnreadUpdate((data: { count: number }) => {
      this.unreadMessagesSubject.next(data.count ?? 0);
    });

    this.socketCleanups = [unsubNotification, unsubUnread];
  }

  // ========================
  // refreshAll — بعد login وعند reload
  // ========================
  refreshAll(): void {
    this.registerSocketListeners();
    this.fetchNotifications();
    this.fetchUnreadMessages();
  }

  fetchNotifications(): void {
    // ✅ api.getNotifications() موجودة في api.service.ts
    this.api.getNotifications().subscribe({
      next: (notifications: any[]) => {
        this.notificationsSubject.next(notifications);
        const unread = notifications.filter((n: any) => !n.isRead).length;
        this.unreadCountSubject.next(unread);
      },
      error: () => {}
    });
  }

  fetchUnreadMessages(): void {
    // ✅ api.getUnreadMessagesCount() — GET /messages/unread-count
    this.api.getUnreadMessagesCount().subscribe({
      next: (res: any) => {
        this.unreadMessagesSubject.next(res?.count ?? 0);
      },
      error: () => {
        // لو فشل، نسيب الـ count على صفر
      }
    });
  }

  markAsRead(notificationId: string): void {
    // ✅ api.markAsRead() موجودة
    this.api.markAsRead(notificationId).subscribe({
      next: () => {
        const updated = this.notificationsSubject.getValue().map((n: any) =>
          n._id === notificationId ? { ...n, isRead: true } : n
        );
        this.notificationsSubject.next(updated);
        const unread = updated.filter((n: any) => !n.isRead).length;
        this.unreadCountSubject.next(unread);
      },
      error: () => {}
    });
  }

  markAllAsRead(): void {
    // ✅ api.markAllNotificationsAsRead() — PATCH /notifications/mark-all-read
    this.api.markAllNotificationsAsRead().subscribe({
      next: () => this.setAllRead(),
      error: () => this.setAllRead() // حدّث الـ UI حتى لو فشل الـ API
    });
  }

  private setAllRead(): void {
    const updated = this.notificationsSubject.getValue().map((n: any) => ({
      ...n, isRead: true
    }));
    this.notificationsSubject.next(updated);
    this.unreadCountSubject.next(0);
  }

  reset(): void {
    this.unreadCountSubject.next(0);
    this.unreadMessagesSubject.next(0);
    this.notificationsSubject.next([]);
    this.socketCleanups.forEach(fn => fn());
    this.socketCleanups = [];
    this.socketListenersRegistered = false;
  }

  ngOnDestroy(): void {
    this.reset();
    this.destroy$.next();
    this.destroy$.complete();
  }
}
