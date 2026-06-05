import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="signup-container">
      <div class="max-w-2xl mx-auto">
        <div class="signup-card">
          <div class="card-header">
            <i class="fas fa-user-plus"></i>
            <h1>إنشاء حساب جديد</h1>
          </div>

          <form (ngSubmit)="onSubmit()" class="signup-form" novalidate>
            <div class="form-grid">
              <!-- البريد الإلكتروني -->
              <div class="input-group" [class.has-error]="fieldErrors['email']">
                <i class="fas fa-envelope"></i>
                <input [(ngModel)]="form.email" name="email" type="email"
                       placeholder="البريد الإلكتروني (example@gmail.com)"
                       class="form-input" (blur)="validateField('email')">
                <span class="field-error" *ngIf="fieldErrors['email']">
                  {{ fieldErrors['email'] }}
                </span>
              </div>

              <!-- كلمة المرور -->
              <div class="input-group" [class.has-error]="fieldErrors['password']">
                <i class="fas fa-key"></i>
                <input [(ngModel)]="form.password" name="password"
                       [type]="showPassword ? 'text' : 'password'"
                       placeholder="كلمة المرور (8 أحرف + أرقام)"
                       class="form-input" (blur)="validateField('password')">
                <button type="button" class="toggle-password" (click)="showPassword = !showPassword">
                  <i [class]="showPassword ? 'fas fa-eye-slash' : 'fas fa-eye'"></i>
                </button>
                <span class="field-error" *ngIf="fieldErrors['password']">
                  {{ fieldErrors['password'] }}
                </span>
              </div>

              <!-- الاسم -->
              <div class="input-group" [class.has-error]="fieldErrors['name']">
                <i class="fas fa-user"></i>
                <input [(ngModel)]="form.name" name="name"
                       placeholder="الاسم الكامل" class="form-input"
                       (blur)="validateField('name')">
                <span class="field-error" *ngIf="fieldErrors['name']">
                  {{ fieldErrors['name'] }}
                </span>
              </div>

              <!-- العمر -->
              <div class="input-group" [class.has-error]="fieldErrors['age']">
                <i class="fas fa-birthday-cake"></i>
                <input [(ngModel)]="form.age" name="age" type="number"
                       placeholder="العمر (15-80)" class="form-input" min="15" max="80"
                       (blur)="validateField('age')">
                <span class="field-error" *ngIf="fieldErrors['age']">
                  {{ fieldErrors['age'] }}
                </span>
              </div>

              <!-- المحافظة -->
              <div class="input-group" [class.has-error]="fieldErrors['governorate']">
                <i class="fas fa-map-marker-alt"></i>
                <div class="select-wrapper">
                  <select [(ngModel)]="form.governorate" name="governorate"
                          class="form-input form-select"
                          (change)="onGovernorateChange(); validateField('governorate')">
                    <option value="">اختر المحافظة</option>
                    <option *ngFor="let gov of governorates" [value]="gov">{{ gov }}</option>
                  </select>
                </div>
                <span class="field-error" *ngIf="fieldErrors['governorate']">
                  {{ fieldErrors['governorate'] }}
                </span>
              </div>

              <!-- المدينة -->
              <div class="input-group" [class.has-error]="fieldErrors['city']">
                <i class="fas fa-city"></i>
                <div class="select-wrapper">
                  <select [(ngModel)]="form.city" name="city"
                          class="form-input form-select"
                          [disabled]="!form.governorate"
                          (change)="validateField('city')">
                    <option value="">اختر المدينة</option>
                    <option *ngFor="let city of cities" [value]="city">{{ city }}</option>
                  </select>
                </div>
                <span class="field-error" *ngIf="fieldErrors['city']">
                  {{ fieldErrors['city'] }}
                </span>
              </div>
            </div>

            <!-- نوع الحساب -->
            <div class="role-section">
              <label class="role-label">
                <i class="fas fa-user-tag"></i>
                نوع الحساب
              </label>
              <div class="role-options">
                <label class="role-option" [class.selected]="form.role === 'job_seeker'">
                  <input type="radio" [(ngModel)]="form.role" name="role" value="job_seeker">
                  <i class="fas fa-search"></i>
                  <span>باحث عن عمل</span>
                </label>
                <label class="role-option" [class.selected]="form.role === 'shop_owner'">
                  <input type="radio" [(ngModel)]="form.role" name="role" value="shop_owner">
                  <i class="fas fa-store"></i>
                  <span>صاحب محل</span>
                </label>
              </div>
            </div>

            <!-- حقول إضافية للباحث -->
            <div *ngIf="form.role === 'job_seeker'" class="extra-fields">
              <div class="input-group">
                <i class="fas fa-briefcase"></i>
                <input [(ngModel)]="form.work_experience" name="work_experience"
                       placeholder="الخبرة المهنية (اختياري)" class="form-input">
              </div>
              <div class="input-group">
                <i class="fas fa-tags"></i>
                <input [(ngModel)]="form.desired_job_type" name="desired_job_type"
                       placeholder="نوع الوظيفة المرغوبة (اختياري)" class="form-input">
              </div>
            </div>

            <!-- حقل صاحب المحل -->
            <div *ngIf="form.role === 'shop_owner'" class="extra-fields">
              <div class="input-group" [class.has-error]="fieldErrors['shop_name']">
                <i class="fas fa-store"></i>
                <input [(ngModel)]="form.shop_name" name="shop_name"
                       placeholder="اسم المحل" class="form-input"
                       (blur)="validateField('shop_name')">
                <span class="field-error" *ngIf="fieldErrors['shop_name']">
                  {{ fieldErrors['shop_name'] }}
                </span>
              </div>
            </div>

            <!-- زر الإرسال -->
            <button type="submit" [disabled]="loading" class="submit-btn">
              <i class="fas fa-spinner fa-spin" *ngIf="loading"></i>
              <i class="fas fa-user-plus" *ngIf="!loading"></i>
              {{ loading ? 'جاري الإنشاء...' : 'إنشاء الحساب' }}
            </button>

            <!-- رسالة خطأ -->
            <div *ngIf="error" class="error-message">
              <i class="fas fa-exclamation-triangle"></i>
              {{ error }}
            </div>

            <!-- رابط تسجيل الدخول -->
            <p class="login-prompt">
              لديك حساب؟
              <a routerLink="/login" class="login-link">تسجيل الدخول</a>
            </p>
          </form>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .signup-container {
      min-height: 100vh;
      padding: 3rem 1rem;
      direction: rtl;
      background: linear-gradient(to bottom, #F9FAFB, #E0F2FE);
      font-family: 'Tajawal', system-ui, sans-serif;
      display: flex;
      align-items: center;
    }
    .signup-card {
      background: white;
      border-radius: 1.5rem;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.08);
      border: 1px solid #E5E7EB;
      overflow: hidden;
      width: 100%;
    }
    .card-header {
      text-align: center;
      padding: 2rem 1.5rem 1.5rem;
      border-bottom: 1px solid #E5E7EB;
    }
    .card-header i { font-size: 2.5rem; color: #0EA5E9; margin-bottom: 1rem; display: block; }
    .card-header h1 { font-size: 2.25rem; font-weight: 800; color: #1F2937; margin: 0; }
    .signup-form { padding: 2rem; }
    .form-grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: 1.25rem;
      margin-bottom: 1.5rem;
    }
    @media (min-width: 768px) { .form-grid { grid-template-columns: 1fr 1fr; } }
    .input-group { position: relative; }
    .input-group > i:first-child {
      position: absolute;
      right: 1rem;
      top: 1rem;
      color: #0EA5E9;
      font-size: 1.125rem;
      z-index: 10;
      pointer-events: none;
    }
    .form-input {
      width: 100%;
      padding: 0.875rem 3rem 0.875rem 1rem;
      border-radius: 0.875rem;
      border: 1.5px solid #D1D5DB;
      background: #FAFAFA;
      font-size: 1rem;
      font-family: inherit;
      transition: all 0.25s ease;
      box-sizing: border-box;
    }
    .form-input:focus {
      outline: none;
      border-color: #0EA5E9;
      background: white;
      box-shadow: 0 0 0 3px rgba(14, 165, 233, 0.1);
    }
    .has-error .form-input {
      border-color: #EF4444;
      background: #FFF5F5;
    }
    .has-error .form-input:focus {
      box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.1);
    }
    .field-error {
      display: block;
      color: #EF4444;
      font-size: 0.8125rem;
      margin-top: 0.375rem;
      padding-right: 0.25rem;
    }
    .select-wrapper { position: relative; }
    .form-select {
      appearance: none;
      cursor: pointer;
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%230EA5E9'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'/%3E%3C/svg%3E");
      background-repeat: no-repeat;
      background-position: left 1rem center;
      background-size: 1rem;
      padding-left: 2.5rem;
    }
    .form-select:disabled { opacity: 0.5; cursor: not-allowed; }
    .toggle-password {
      position: absolute;
      left: 1rem;
      top: 0.875rem;
      background: none;
      border: none;
      color: #9CA3AF;
      cursor: pointer;
      padding: 0;
      font-size: 1rem;
    }
    .toggle-password:hover { color: #0EA5E9; }
    .role-section { margin: 1.5rem 0; }
    .role-label {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      font-weight: 700;
      color: #374151;
      margin-bottom: 1rem;
      font-size: 1.0625rem;
    }
    .role-options { display: flex; gap: 1rem; flex-wrap: wrap; }
    .role-option {
      flex: 1;
      min-width: 140px;
      display: flex;
      align-items: center;
      gap: 0.75rem;
      cursor: pointer;
      padding: 1rem 1.25rem;
      border-radius: 1rem;
      background: #F8FAFC;
      border: 2px solid #E5E7EB;
      transition: all 0.25s ease;
      font-size: 1rem;
      font-weight: 500;
    }
    .role-option:hover { background: #E0F2FE; border-color: #B2DDFA; }
    .role-option.selected {
      background: #E0F2FE;
      border-color: #0EA5E9;
      color: #0284C7;
      font-weight: 700;
    }
    .role-option input[type="radio"] { display: none; }
    .extra-fields {
      display: grid;
      gap: 1.25rem;
      margin-top: 1rem;
      animation: fadeIn 0.3s ease-out;
    }
    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(8px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .submit-btn {
      width: 100%;
      margin-top: 1.5rem;
      background: #0EA5E9;
      color: white;
      font-weight: 700;
      font-size: 1.125rem;
      padding: 1rem;
      border-radius: 1rem;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.75rem;
      transition: all 0.3s ease;
      border: none;
      cursor: pointer;
      font-family: inherit;
    }
    .submit-btn:hover:not(:disabled) {
      background: #0284C7;
      transform: translateY(-2px);
      box-shadow: 0 8px 20px rgba(14, 165, 233, 0.3);
    }
    .submit-btn:disabled { opacity: 0.6; cursor: not-allowed; }
    .error-message {
      text-align: center;
      background: #FEE2E2;
      color: #DC2626;
      padding: 1rem;
      border-radius: 1rem;
      margin-top: 1rem;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
      font-weight: 600;
    }
    .login-prompt {
      text-align: center;
      margin-top: 1.5rem;
      color: #6B7280;
      font-size: 1rem;
    }
    .login-link { color: #0EA5E9; font-weight: 700; text-decoration: underline; }
    .login-link:hover { color: #0284C7; }
    @media (max-width: 640px) {
      .signup-container { padding: 1.5rem 1rem; align-items: flex-start; }
      .card-header { padding: 1.5rem 1rem; }
      .card-header h1 { font-size: 1.875rem; }
      .signup-form { padding: 1.5rem; }
      .role-options { flex-direction: column; }
    }
  `]
})
export class SignupComponent {
  form = {
    email: '',
    password: '',
    role: 'job_seeker' as 'job_seeker' | 'shop_owner',
    name: '',
    age: null as number | null,
    governorate: '',
    city: '',
    work_experience: '',
    desired_job_type: '',
    shop_name: ''
  };

  showPassword = false;
  loading = false;
  error = '';
  fieldErrors: { [key: string]: string } = {};

  governorates = [
    'القاهرة', 'الجيزة', 'الإسكندرية', 'الدقهلية', 'الشرقية', 'البحيرة',
    'الغربية', 'المنوفية', 'القليوبية', 'كفر الشيخ', 'الفيوم', 'بني سويف',
    'المنيا', 'أسيوط', 'سوهاج', 'قنا', 'أسوان', 'الأقصر', 'البحر الأحمر',
    'الوادي الجديد', 'مرسى مطروح', 'شمال سيناء', 'جنوب سيناء',
    'الإسماعيلية', 'بورسعيد', 'السويس', 'دمياط'
  ];

  cities: string[] = [];

  private citiesMap: { [key: string]: string[] } = {
    'القاهرة': ['مدينة نصر', 'المطرية', 'حلوان', 'المعادي', 'شبرا', 'الزيتون', 'عين شمس', 'وسط البلد', 'مصر الجديدة', 'الزمالك', 'حدائق القبة', 'روض الفرج', 'الساحل', 'بولاق'],
    'الجيزة': ['الهرم', 'فيصل', '6 أكتوبر', 'الشيخ زايد', 'الدقي', 'المهندسين', 'إمبابة', 'بولاق الدكرور', 'الوراق'],
    'الإسكندرية': ['محرم بك', 'سموحة', 'العجمي', 'ميامي', 'الرمل', 'المنتزه', 'سيدي بشر', 'العصافرة', 'باكوس', 'كفر عبده'],
    'الدقهلية': ['المنصورة', 'ميت غمر', 'طلخا', 'دكرنس', 'بلقاس', 'شربين', 'السنبلاوين'],
    'الشرقية': ['الزقازيق', 'منيا القمح', 'بلبيس', 'فاقوس', 'أبو كبير', 'العاشر من رمضان'],
    'البحيرة': ['دمنهور', 'كفر الدوار', 'رشيد', 'إدكو', 'أبو المطامير', 'المحمودية'],
    'الغربية': ['طنطا', 'المحلة الكبرى', 'كفر الزيات', 'زفتى', 'السنطة', 'بسيون', 'قطور'],
    'المنوفية': ['شبين الكوم', 'منوف', 'قويسنا', 'الباجور', 'أشمون', 'السادات', 'بركة السبع'],
    'القليوبية': ['بنها', 'قليوب', 'القناطر الخيرية', 'شبرا الخيمة', 'العبور', 'الخانكة', 'طوخ'],
    'كفر الشيخ': ['كفر الشيخ', 'دسوق', 'فوه', 'بلطيم', 'سيدي سالم', 'الرياض', 'بيلا'],
    'الفيوم': ['الفيوم', 'سنورس', 'إطسا', 'يوسف الصديق', 'طامية'],
    'بني سويف': ['بني سويف', 'الواسطى', 'ناصر', 'سمسطا', 'ببا', 'الفشن'],
    'المنيا': ['المنيا', 'ملوي', 'دير مواس', 'مطاي', 'سمالوط', 'بني مزار', 'أبو قرقاص'],
    'أسيوط': ['أسيوط', 'ديروط', 'القوصية', 'منفلوط', 'أبنوب', 'أبو تيج'],
    'سوهاج': ['سوهاج', 'جرجا', 'طما', 'أخميم', 'البلينا', 'طهطا'],
    'قنا': ['قنا', 'نجع حمادي', 'دشنا', 'الوقف', 'قفط', 'نقادة', 'قوص'],
    'أسوان': ['أسوان', 'إدفو', 'كوم أمبو', 'دراو', 'نصر النوبة'],
    'الأقصر': ['الأقصر', 'إسنا', 'أرمنت', 'الزينية'],
    'البحر الأحمر': ['الغردقة', 'رأس غارب', 'سفاجا', 'القصير', 'مرسى علم'],
    'الوادي الجديد': ['الخارجة', 'الداخلة', 'الفرافرة'],
    'مرسى مطروح': ['مرسى مطروح', 'سيوة', 'الحمام', 'العلمين'],
    'شمال سيناء': ['العريش', 'الشيخ زويد', 'رفح', 'بئر العبد'],
    'جنوب سيناء': ['شرم الشيخ', 'دهب', 'نويبع', 'طابا', 'سانت كاترين', 'رأس سدر'],
    'الإسماعيلية': ['الإسماعيلية', 'فايد', 'القنطرة شرق', 'القنطرة غرب'],
    'بورسعيد': ['بورسعيد', 'بورفؤاد'],
    'السويس': ['السويس', 'الجناين', 'الأربعين', 'فيصل'],
    'دمياط': ['دمياط', 'رأس البر', 'فارسكور', 'كفر البطيخ', 'الزرقا']
  };

  constructor(
    private api: ApiService,
    private authService: AuthService,
    private router: Router
  ) {}

  onGovernorateChange(): void {
    this.form.city = '';
    this.cities = this.citiesMap[this.form.governorate] || [];
  }

  validateField(field: string): void {
    delete this.fieldErrors[field];

    switch (field) {
      case 'email':
        if (!this.form.email) {
          this.fieldErrors['email'] = 'البريد الإلكتروني مطلوب';
        } else if (!this.isValidEmail(this.form.email)) {
          this.fieldErrors['email'] = 'يرجى إدخال بريد إلكتروني حقيقي وصحيح';
        }
        break;

      case 'password':
        if (!this.form.password) {
          this.fieldErrors['password'] = 'كلمة المرور مطلوبة';
        } else if (this.form.password.length < 8) {
          this.fieldErrors['password'] = 'كلمة المرور يجب أن تكون 8 أحرف على الأقل';
        } else if (!/[a-zA-Z]/.test(this.form.password)) {
          this.fieldErrors['password'] = 'كلمة المرور يجب أن تحتوي على حروف';
        } else if (!/[0-9]/.test(this.form.password)) {
          this.fieldErrors['password'] = 'كلمة المرور يجب أن تحتوي على أرقام';
        }
        break;

      case 'name':
        if (!this.form.name || this.form.name.trim().length < 2) {
          this.fieldErrors['name'] = 'الاسم يجب أن يكون حرفين على الأقل';
        } else if (this.form.name.trim().length > 60) {
          this.fieldErrors['name'] = 'الاسم طويل جداً';
        } else if (/^(.)\1{2,}$/.test(this.form.name.trim())) {
          this.fieldErrors['name'] = 'يرجى إدخال اسم حقيقي';
        }
        break;

      case 'age':
        const age = Number(this.form.age);
        if (!this.form.age) {
          this.fieldErrors['age'] = 'العمر مطلوب';
        } else if (isNaN(age) || age < 15 || age > 80) {
          this.fieldErrors['age'] = 'يرجى إدخال عمر صحيح بين 15 و 80 سنة';
        }
        break;

      case 'governorate':
        if (!this.form.governorate) {
          this.fieldErrors['governorate'] = 'يرجى اختيار المحافظة';
        }
        break;

      case 'city':
        if (!this.form.city) {
          this.fieldErrors['city'] = 'يرجى اختيار المدينة';
        }
        break;

      case 'shop_name':
        if (this.form.role === 'shop_owner' && (!this.form.shop_name || this.form.shop_name.trim().length < 2)) {
          this.fieldErrors['shop_name'] = 'اسم المحل مطلوب (حرفين على الأقل)';
        }
        break;
    }
  }

  private isValidEmail(email: string): boolean {
    const regex = /^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/;
    if (!regex.test(email)) return false;
    const fakeDomains = ['test.com', 'example.com', 'fake.com', 'aaa.com', 'abc.com', 'xyz.com', 'mailinator.com', 'yopmail.com', 'temp.com'];
    const domain = email.split('@')[1]?.toLowerCase();
    return !fakeDomains.includes(domain);
  }

  private validateAll(): boolean {
    const fields = ['email', 'password', 'name', 'age', 'governorate', 'city'];
    if (this.form.role === 'shop_owner') fields.push('shop_name');
    fields.forEach(f => this.validateField(f));
    return Object.keys(this.fieldErrors).length === 0;
  }

  onSubmit(): void {
    this.error = '';
    if (!this.validateAll()) return;

    this.loading = true;
    this.api.signup(this.form).subscribe({
      next: (res) => {
        this.authService.setUser(res.user, res.token);
        this.loading = false;
        this.router.navigate([res.user.role === 'shop_owner' ? '/owner-dashboard' : '/seeker-dashboard']);
      },
      error: (err) => {
        this.loading = false;
        this.error = err.error?.msg || 'خطأ في إنشاء الحساب، حاول مرة أخرى';
      }
    });
  }
}
