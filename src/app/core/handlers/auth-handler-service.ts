import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable } from 'rxjs';
import { AuthService, ConfigStateService } from '@abp/ng.core'; // افترضت أنها تابعة لـ ABP framework بناءً على المسميات

@Injectable({
  providedIn: 'root'
})
export class AuthHandlerService {
  // ⬅️ إدارة حالة الخطأ باستخدام BehaviorSubject
  private errorMessageSubject = new BehaviorSubject<string>('');
  errorMessage$: Observable<string> = this.errorMessageSubject.asObservable();

  constructor(
    private http: HttpClient,
    private router: Router,
    private authService: AuthService,
    private configState: ConfigStateService
  ) { }

  /**
   * تسجيل الدخول
   */
  // داخل AuthHandlerService
  login(username: string, password: string, rememberMe = true): Promise<any> {
    const cleanUsername = username ? username.trim() : username;
    const parameters = {
      username: cleanUsername, // استخدام النسخة المنظفة   
      password: password,
      grant_type: 'password',
      client_id: 'TECH_App',
      scope: 'offline_access TECH'
    };

    const headers = new HttpHeaders({ 'Content-Type': 'application/x-www-form-urlencoded' });

    // أضف return هنا لكي نتمكن من استخدام .then() و .finally() في الكومبوننت
    return this.authService.loginUsingGrant('password', parameters, headers)
      .then((token: any) => {
        if (token?.access_token) {
          this.saveTokens(token);
          this.errorMessageSubject.next('');
          this.authService.init();
          this.router.navigate(['/']);
        }
        return token;
      })
      .catch(err => {
        this.handleError(err);
        throw err; // مهم جداً عمل throw عشان الـ Component يحس إن فيه error حصل
      });
  }

  /**
   * تسجيل الخروج
   */
  logout(): void {
    this.clearTokens();
    this.router.navigateByUrl('/account/login');
  }

  /**
   * جلب التوكن
   */
  getAccessToken(): string | null {
    return localStorage.getItem('access_token');
  }

  // ── Private Helper Methods ──────────────────────────────────────────────────

  private saveTokens(token: any): void {
    localStorage.setItem('access_token', token.access_token);
    localStorage.setItem('refresh_token', token.refresh_token);
    localStorage.setItem('expires_in', token.expires_in);
  }

  private clearTokens(): void {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('expires_in');
  }

  private handleError(err: any): void {
    console.error('❌ Login failed', err);
    let message = 'Login failed, please try again';

    if (err.status === 400) {
      message = err.error?.error_description || 'اسم المستخدم أو كلمة المرور غير صحيحة';
    } else if (err.status === 0) {
      message = 'تعذر الاتصال بالسيرفر، تأكد من اتصالك بالإنترنت';
    } else if (err.status === 500) {
      message = 'خطأ داخلي في السيرفر، يرجى المحاولة لاحقاً';
    }

    this.errorMessageSubject.next(message);
  }
}