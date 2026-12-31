import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '../../../../core/auth/auth.service';


@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './register.component.html',
  styleUrl: './register.component.css'
})
export class RegisterComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);

  loading = false;
  error = '';

  registerForm = this.fb.group({
    displayName: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    confirmPassword: ['', [Validators.required]]
  });

  async onSubmit() {
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }

    const { password, confirmPassword } = this.registerForm.value;
    if (password !== confirmPassword) {
      this.error = 'Passwörter stimmen nicht überein.';
      return;
    }

    this.loading = true;
    this.error = '';

    const { email, displayName } = this.registerForm.value;
    const result = await this.authService.signUp(email!, password!, displayName!);

    if (result.success) {
      // Navigation now happens in authService.signUp()
      this.loading = false;
    } else {
      this.error = this.getGermanErrorMessage(result.error);
      this.loading = false;
    }
  }

  async signUpWithGoogle() {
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
      case 'auth/email-already-in-use':
        return 'Diese E-Mail-Adresse wird bereits verwendet.';
      case 'auth/invalid-email':
        return 'Ungültige E-Mail-Adresse.';
      case 'auth/weak-password':
        return 'Passwort ist zu schwach. Verwende mindestens 6 Zeichen.';
      case 'auth/operation-not-allowed':
        return 'Registrierung ist derzeit nicht möglich.';
      default:
        return 'Registrierung fehlgeschlagen. Bitte versuche es erneut.';
    }
  }

  get displayNameControl() {
    return this.registerForm.get('displayName');
  }

  get emailControl() {
    return this.registerForm.get('email');
  }

  get passwordControl() {
    return this.registerForm.get('password');
  }

  get confirmPasswordControl() {
    return this.registerForm.get('confirmPassword');
  }
}
