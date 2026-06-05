import { Injectable, OnDestroy } from '@angular/core';
import { io, Socket } from 'socket.io-client';
import { environment } from '../../environments/environment';
import { Subject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class SocketService implements OnDestroy {
  private socket: Socket | null = null;
  private destroy$ = new Subject<void>();

  connect(token?: string): void {
    if (this.socket?.connected) return;

    const savedToken = token || localStorage.getItem('token');
    if (!savedToken) return;

    // لو في socket قديم مش connected، نقفله أولاً
    if (this.socket && !this.socket.connected) {
      this.socket.removeAllListeners();
      this.socket.disconnect();
      this.socket = null;
    }

    this.socket = io(environment.apiUrl, {
      auth: { token: savedToken },
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      timeout: 20000
    });

    this.socket.on('connect', () => {
      console.log('✅ Socket متصل:', this.socket?.id);
    });

    this.socket.on('disconnect', (reason) => {
      console.log('❌ Socket انقطع:', reason);
    });

    this.socket.on('connect_error', (err) => {
      console.error('Socket خطأ:', err.message);
    });
  }

  disconnect(): void {
    if (this.socket) {
      this.socket.removeAllListeners();
      this.socket.disconnect();
      this.socket = null;
    }
  }

  isConnected(): boolean {
    return this.socket?.connected ?? false;
  }

  // ========================
  // Room Management
  // ✅ اسم الـ event يتطابق مع الـ server
  // ========================
  joinChat(applicationId: string): void {
    this.socket?.emit('join_chat', applicationId);
  }

  leaveChat(applicationId: string): void {
    this.socket?.emit('leave_chat', applicationId);
  }

  // للتوافق مع الكود القديم
  joinApplicationRoom(applicationId: string): void {
    this.joinChat(applicationId);
  }

  leaveApplicationRoom(applicationId: string): void {
    this.leaveChat(applicationId);
  }

  // ========================
  // ✅ كل الـ methods دلوقتي بترجع unsubscribe function
  // عشان تعمل cleanup صح في ngOnDestroy
  // ========================

  onNewMessage(callback: (data: any) => void): () => void {
    if (!this.socket) return () => {};
    // ✅ اسم الـ event = new_message (يتطابق مع الـ server)
    this.socket.off('new_message');
    this.socket.on('new_message', callback);
    return () => {
      this.socket?.off('new_message', callback);
    };
  }

  onChatListUpdate(callback: (data: any) => void): () => void {
    if (!this.socket) return () => {};
    // ✅ اسم الـ event = chat_list_update
    this.socket.off('chat_list_update');
    this.socket.on('chat_list_update', callback);
    return () => {
      this.socket?.off('chat_list_update', callback);
    };
  }

  onUnreadUpdate(callback: (data: { application_id: string; unreadCount: number }) => void): () => void {
    if (!this.socket) return () => {};
    // ✅ اسم الـ event = unread_update
    this.socket.off('unread_update');
    this.socket.on('unread_update', callback);
    return () => {
      this.socket?.off('unread_update', callback);
    };
  }

  onNewNotification(callback: (data: any) => void): () => void {
    if (!this.socket) return () => {};
    // ✅ اسم الـ event = new_notification
    this.socket.off('new_notification');
    this.socket.on('new_notification', callback);
    return () => {
      this.socket?.off('new_notification', callback);
    };
  }

  onNewApplication(callback: (data: any) => void): () => void {
    if (!this.socket) return () => {};
    this.socket.off('new_application');
    this.socket.on('new_application', callback);
    return () => {
      this.socket?.off('new_application', callback);
    };
  }

  onApplicationUpdate(callback: (data: any) => void): () => void {
    if (!this.socket) return () => {};
    this.socket.off('application_update');
    this.socket.on('application_update', callback);
    return () => {
      this.socket?.off('application_update', callback);
    };
  }

  onProfileImageUpdated(callback: (data: { profileImage: string; cacheBuster: number }) => void): () => void {
    if (!this.socket) return () => {};
    this.socket.off('profile_image_updated');
    this.socket.on('profile_image_updated', callback);
    return () => {
      this.socket?.off('profile_image_updated', callback);
    };
  }

  onProfileUpdated(callback: (data: any) => void): () => void {
    if (!this.socket) return () => {};
    this.socket.off('profile_updated');
    this.socket.on('profile_updated', callback);
    return () => {
      this.socket?.off('profile_updated', callback);
    };
  }

  ngOnDestroy(): void {
    this.disconnect();
    this.destroy$.next();
    this.destroy$.complete();
  }
}
