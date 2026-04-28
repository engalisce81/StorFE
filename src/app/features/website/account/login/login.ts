import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthHandlerService } from '../../../../core/handlers/auth-handler-service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login implements OnInit {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  public authHandler = inject(AuthHandlerService);

  loading = false;
  showPassword = false;

  form: FormGroup = this.fb.group({
    username: ['', [Validators.required]],
    password: ['', [Validators.required, Validators.minLength(4)]],
    rememberMe: [false],
  });

  ngOnInit(): void {
    // إذا كان هناك توكن مخزن، وجهه للرئيسية فوراً
    if (this.authHandler.getAccessToken()) {
      this.router.navigate(['/']);
    }
  }

  onSubmit(): void {
  if (this.form.invalid) {
    this.form.markAllAsTouched();
    return;
  }

  this.loading = true; // ابدأ التحميل
  const { username, password, rememberMe } = this.form.value;

  this.authHandler.login(username, password, rememberMe)
    .then(() => {
      // في حالة النجاح، التوجيه يتم داخل السيرفيس
      // لا داعي لإيقاف الـ loading هنا لأن الصفحة ستتغير أو تعمل reload
    })
    .catch(() => {
      // في حالة الفشل (Error القادم من الداتابيز)
      this.loading = false; // وقف التحميل فوراً أول ما يرجع الرد
    })
    .finally(() => {
      // للتأكيد إضافياً: أي رد ينهي التحميل
      this.loading = false;
    });
}

  togglePassword(): void {
    this.showPassword = !this.showPassword;
  }

  isInvalid(field: string): boolean {
    const c = this.form.get(field);
    return !!(c?.invalid && c.touched);
  }

  getError(field: string): string {
    const c = this.form.get(field);
    if (!c?.errors || !c.touched) return '';
    if (c.errors['required']) return 'هذا الحقل مطلوب';
    if (c.errors['minlength']) return `أقل عدد أحرف ${c.errors['minlength'].requiredLength}`;
    return '';
  }
}