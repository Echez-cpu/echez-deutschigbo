import { TestBed } from '@angular/core/testing';
import { ErrorHandlerService } from './error-handler.service';
import { Router } from '@angular/router';

describe('ErrorHandlerService', () => {
  let service: ErrorHandlerService;
  let routerSpy: jasmine.SpyObj<Router>;

  beforeEach(() => {
    const spy = jasmine.createSpyObj('Router', ['navigate']);

    TestBed.configureTestingModule({
      providers: [
        ErrorHandlerService,
        { provide: Router, useValue: spy }
      ]
    });

    service = TestBed.inject(ErrorHandlerService);
    routerSpy = TestBed.inject(Router) as jasmine.SpyObj<Router>;
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should extract message from error object', () => {
    const error = new Error('Test error');
    const appError = service.handleError(error, 'Test context');
    
    expect(appError.message).toBe('Test error');
    expect(appError.context).toBe('Test context');
  });

  it('should handle string errors', () => {
    const appError = service.handleError('Simple error', 'Test');
    expect(appError.message).toBe('Simple error');
  });

  it('should redirect on authentication errors', () => {
    const error = { code: 'unauthenticated', message: 'Not logged in' };
    service.handleError(error, 'Auth test');
    
    expect(routerSpy.navigate).toHaveBeenCalledWith(['/auth/login']);
  });

  it('should identify recoverable errors', () => {
    expect(service.isRecoverable({ code: 'unavailable' })).toBe(true);
    expect(service.isRecoverable({ message: 'network error' })).toBe(true);
    expect(service.isRecoverable({ code: 'permission-denied' })).toBe(false);
  });

  it('should retry operations', async () => {
    let attemptCount = 0;
    const operation = jasmine.createSpy('operation').and.callFake(() => {
      attemptCount++;
      if (attemptCount < 3) {
        return Promise.reject(new Error('Temporary failure'));
      }
      return Promise.resolve('Success');
    });

    const result = await service.retryOperation(operation, 3, 'Test op');
    
    expect(result).toBe('Success');
    expect(attemptCount).toBe(3);
  });

  it('should throw after max retries', async () => {
    const operation = jasmine.createSpy('operation')
      .and.returnValue(Promise.reject(new Error('Permanent failure')));

    try {
      await service.retryOperation(operation, 2, 'Test op');
      fail('Should have thrown');
    } catch (error: any) {
      expect(error.message).toBe('Permanent failure');
    }
  });

  it('should store recent errors', () => {
    service.clearErrors();
    
    service.handleError('Error 1', 'Test 1');
    service.handleError('Error 2', 'Test 2');
    
    const errors = service.getRecentErrors(2);
    expect(errors.length).toBe(2);
    expect(errors[0].message).toBe('Error 1');
    expect(errors[1].message).toBe('Error 2');
  });

  it('should limit error log size', () => {
    service.clearErrors();
    
    // Add 150 errors
    for (let i = 0; i < 150; i++) {
      service.handleError(`Error ${i}`, 'Test');
    }
    
    const errors = service.getRecentErrors(200);
    expect(errors.length).toBeLessThanOrEqual(100);
  });
});
