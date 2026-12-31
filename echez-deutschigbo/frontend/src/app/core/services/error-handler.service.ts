import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';

export interface AppError {
  message: string;
  code?: string;
  context?: string;
  originalError?: any;
  timestamp: Date;
}

@Injectable({
  providedIn: 'root'
})
export class ErrorHandlerService {
  private router = inject(Router);
  private errorLog: AppError[] = [];

  /**
   * Handle errors with context and user-friendly messages
   */
  handleError(error: any, context: string = 'Unknown'): AppError {
    const appError: AppError = {
      message: this.extractMessage(error),
      code: this.extractCode(error),
      context,
      originalError: error,
      timestamp: new Date()
    };

    // Log to console in development
    if (!this.isProduction()) {
      console.error(`[${context}]`, appError);
    }

    // Store for analytics/debugging
    this.errorLog.push(appError);
    if (this.errorLog.length > 100) {
      this.errorLog.shift(); // Keep only last 100 errors
    }

    // Handle specific error types
    this.handleSpecificError(appError);

    return appError;
  }

  /**
   * Retry async operations with exponential backoff
   */
  async retryOperation<T>(
    operation: () => Promise<T>,
    maxRetries: number = 3,
    context: string = 'Operation'
  ): Promise<T> {
    let lastError: any;
    
    for (let attempt = 0; attempt < maxRetries; attempt++) {
      try {
        return await operation();
      } catch (error) {
        lastError = error;
        
        if (attempt < maxRetries - 1) {
          // Exponential backoff: 1s, 2s, 4s
          const delay = Math.pow(2, attempt) * 1000;
          console.log(`${context} failed (attempt ${attempt + 1}/${maxRetries}). Retrying in ${delay}ms...`);
          await this.sleep(delay);
        }
      }
    }

    // All retries failed
    throw this.handleError(lastError, `${context} (after ${maxRetries} retries)`);
  }

  /**
   * Check if error is recoverable (network errors, timeouts)
   */
  isRecoverable(error: any): boolean {
    const recoverableCodes = [
      'unavailable',
      'deadline-exceeded',
      'resource-exhausted',
      'cancelled'
    ];

    return !!(
      (error?.code && recoverableCodes.includes(error.code)) ||
      error?.message?.includes('network') ||
      error?.message?.includes('timeout')
    );
  }

  /**
   * Get recent errors for debugging
   */
  getRecentErrors(count: number = 10): AppError[] {
    return this.errorLog.slice(-count);
  }

  /**
   * Clear error log
   */
  clearErrors(): void {
    this.errorLog = [];
  }

  private extractMessage(error: any): string {
    if (typeof error === 'string') return error;
    if (error?.message) return error.message;
    if (error?.error?.message) return error.error.message;
    return 'An unexpected error occurred';
  }

  private extractCode(error: any): string | undefined {
    return error?.code || error?.error?.code;
  }

  private handleSpecificError(appError: AppError): void {
    // Handle authentication errors
    if (appError.code === 'permission-denied' || appError.code === 'unauthenticated') {
      console.warn('Authentication error detected, redirecting to login...');
      this.router.navigate(['/auth/login']);
      return;
    }

    // Handle network errors
    if (appError.message.includes('network') || appError.code === 'unavailable') {
      console.warn('Network error detected. Please check your connection.');
      return;
    }
  }

  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  private isProduction(): boolean {
    return false; // TODO: Use environment.production
  }
}
