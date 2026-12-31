import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../../../core/auth/auth.service';


@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);

  loading = false;
  error = '';

  loginForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]]
  });

  async onSubmit() {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.loading = true;
    this.error = '';

    const { email, password } = this.loginForm.value;
    const result = await this.authService.signIn(email!, password!);

    if (result.success) {
      // Navigation happens in authService.signIn()
      this.loading = false;
    } else {
      this.error = this.getGermanErrorMessage(result.error);
      this.loading = false;
    }
  }

  async signInWithGoogle() {
    this.loading = true;
    this.error = '';

    const result = await this.authService.signInWithGoogle();

    if (result.success) {
      // Navigation happens in authService.signInWithGoogle()
      this.loading = false;
    } else {
      this.error = this.getGermanErrorMessage(result.error);
      this.loading = false;
    }
  }

  private getGermanErrorMessage(error: any): string {
    const errorCode = error?.code || error;
    
    switch (errorCode) {
      case 'auth/invalid-email':
        return 'Ungültige E-Mail-Adresse.';
      case 'auth/user-not-found':
        return 'Kein Benutzer mit dieser E-Mail gefunden.';
      case 'auth/wrong-password':
        return 'Falsches Passwort.';
      case 'auth/invalid-credential':
        return 'Ungültige Anmeldedaten.';
      case 'auth/too-many-requests':
        return 'Zu viele fehlgeschlagene Versuche. Bitte versuche es später erneut.';
      default:
        return 'Anmeldung fehlgeschlagen. Bitte versuche es erneut.';
    }
  }

  get emailControl() {
    return this.loginForm.get('email');
  }

  get passwordControl() {
    return this.loginForm.get('password');
  }
}
