import {CommonModule} from '@angular/common';
import {Component, computed, signal} from '@angular/core';
import {FormBuilder, ReactiveFormsModule, Validators} from '@angular/forms';
import {Router, RouterLink} from '@angular/router';
import {ButtonModule} from 'primeng/button';
import {InputTextModule} from 'primeng/inputtext';
import {AuthService} from '../../shared/auth/services/auth.service';
import {ApiUsersService} from '../../shared/api/api.users.service';

@Component({
    selector: 'app-page-auth',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, RouterLink, ButtonModule, InputTextModule],
    templateUrl: './page-auth.component.html',
    styleUrl: './page-auth.component.css',
})
export class PageAuthComponent {
    loading = signal(false);
    errorMessage = signal<string | null>(null);
    rememberMe = signal(false);
    passwordVisible = signal(false);
    registerPasswordVisible = signal(false);
    confirmPasswordVisible = signal(false);
    mode = computed<'login' | 'register' | 'reset'>(() => {
        if (this.router.url.includes('/register')) {
            return 'register';
        }
        if (this.router.url.includes('/reset-password')) {
            return 'reset';
        }
        return 'login';
    });

    form = this.fb.group({
        email: ['', [Validators.required, Validators.email]],
        password: ['', [Validators.required, Validators.minLength(6)]],
        confirmPassword: [''],
        username: ['', [Validators.minLength(3), Validators.maxLength(40)]],
        firstName: [''],
        lastName: [''],
        locale: ['en'],
        termsAccepted: [false],
        marketingOptIn: [false],
    });

    constructor(
        private readonly fb: FormBuilder,
        private readonly authService: AuthService,
        private readonly apiUsersService: ApiUsersService,
        private readonly router: Router
    ) {}

    togglePasswordVisibility(): void {
        this.passwordVisible.update((visible) => !visible);
    }

    toggleRegisterPasswordVisibility(): void {
        this.registerPasswordVisible.update((visible) => !visible);
    }

    toggleConfirmPasswordVisibility(): void {
        this.confirmPasswordVisible.update((visible) => !visible);
    }

    async submit(): Promise<void> {
        const email = this.form.controls.email.value ?? '';
        const password = this.form.controls.password.value ?? '';
        const confirmPassword = this.form.controls.confirmPassword.value ?? '';
        const username = this.form.controls.username.value?.trim() ?? '';
        const firstName = this.form.controls.firstName.value?.trim() ?? '';
        const lastName = this.form.controls.lastName.value?.trim() ?? '';
        const locale = this.form.controls.locale.value?.trim() || 'en';
        const termsAccepted = !!this.form.controls.termsAccepted.value;
        const marketingOptIn = !!this.form.controls.marketingOptIn.value;

        if (this.mode() === 'reset') {
            this.form.controls.email.markAsTouched();
            if (this.form.controls.email.invalid) {
                return;
            }
        } else if (this.form.invalid) {
            this.form.markAllAsTouched();
            return;
        }

        if (this.mode() === 'register') {
            if (!username || !firstName || !lastName || !confirmPassword || !termsAccepted) {
                this.form.controls.username.markAsTouched();
                this.form.controls.firstName.markAsTouched();
                this.form.controls.lastName.markAsTouched();
                this.form.controls.confirmPassword.markAsTouched();
                this.form.controls.termsAccepted.markAsTouched();
                this.errorMessage.set('Please complete all required fields.');
                return;
            }

            if (password !== confirmPassword) {
                this.form.controls.confirmPassword.markAsTouched();
                this.errorMessage.set('Password and confirm password must match.');
                return;
            }
        }

        this.loading.set(true);
        this.errorMessage.set(null);

        try {
            if (this.mode() === 'register') {
                await this.authService.signUp(email, password, {
                    username,
                    firstName,
                    lastName,
                    locale,
                    termsAcceptedAt: new Date().toISOString(),
                    marketingOptIn,
                });
            } else if (this.mode() === 'reset') {
                await this.authService.resetPassword(email);
                this.errorMessage.set('Password reset email sent. Check your inbox.');
                return;
            } else {
                await this.authService.signIn(email, password);
            }

            const isLogged = await this.authService.isLoggedIn();
            if (!isLogged) {
                this.errorMessage.set('Revisa tu correo para confirmar la cuenta antes de iniciar sesion.');
                return;
            }

            this.apiUsersService.getMe().subscribe({
                next: (user) => {
                    this.authService.setApiUser(user);
                    this.router.navigateByUrl('/');
                },
                error: () => {
                    this.router.navigateByUrl('/');
                },
            });
        } catch (error: any) {
            this.errorMessage.set(error?.message ?? 'No se pudo completar la autenticacion.');
        } finally {
            this.loading.set(false);
        }
    }
}
