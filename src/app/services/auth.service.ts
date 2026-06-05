import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Router } from '@angular/router';
import { SocketService } from './socket.service';
import { NotificationService } from './notification.service';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private _user = new BehaviorSubject<any>(null);
  user$ = this._user.asObservable();

  constructor(
    private router: Router,
    private socketService: SocketService,
    private notificationService: NotificationService
  ) {
    this.loadFromStorage();
  }

  // ========================
  // تحميل بيانات المستخدم من localStorage عند بداية التطبيق
  // ========================
  private loadFromStorage(): void {
    try {
      const token = localStorage.getItem('token');
      const userStr = localStorage.getItem('user');
      if (token && userStr) {
        const user = JSON.parse(userStr);
        this._user.next(user);
        this.socketService.connect(token);
        this.notificationService.refreshAll();
      }
    } catch (e) {
      this.clearStorage();
    }
  }

  // ========================
  // تسجيل دخول / إنشاء حساب
  // ========================
  setUser(user: any, token: string): void {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
    this._user.next(user);
    this.socketService.connect(token);
    this.notificationService.refreshAll();
  }

  // ========================
  // تحديث بيانات المستخدم (بعد تعديل البروفايل أو رفع صورة)
  // ========================
  updateUser(updates: Partial<any>): void {
    const current = this._user.getValue();
    if (!current) return;
    const updated = { ...current, ...updates };
    localStorage.setItem('user', JSON.stringify(updated));
    this._user.next(updated);
  }

  // alias مستخدم في profile.component.ts
  updateCurrentUser(updates: Partial<any>): void {
    this.updateUser(updates);
  }

  // ========================
  // تحديث صورة المستخدم فوراً في كل التطبيق
  // يُستخدم في profile.component.ts بعد رفع صورة جديدة
  // ========================
  forceRefreshImage(newImageUrl: string): void {
    const current = this._user.getValue();
    if (!current) return;

    // إضافة timestamp عشان نكسر الـ cache في المتصفح
    const urlWithTimestamp = `${newImageUrl}?t=${Date.now()}`;
    const updated = { ...current, profileImage: urlWithTimestamp };
    localStorage.setItem('user', JSON.stringify(updated));
    this._user.next(updated);
  }

  // ========================
  // تسجيل الخروج
  // ========================
  logout(): void {
    this.clearStorage();
    this._user.next(null);
    this.socketService.disconnect();
    this.notificationService.reset();
    this.router.navigate(['/']);
  }

  // ========================
  // Helpers
  // ========================
  getUser(): any {
    return this._user.getValue();
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  isLoggedIn(): boolean {
    return !!this._user.getValue() && !!localStorage.getItem('token');
  }

  private clearStorage(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }
}
