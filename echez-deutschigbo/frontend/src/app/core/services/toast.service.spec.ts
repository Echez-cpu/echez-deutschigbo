import { TestBed } from '@angular/core/testing';
import { ToastService } from './toast.service';

describe('ToastService', () => {
  let service: ToastService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ToastService]
    });
    service = TestBed.inject(ToastService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should show success toast', () => {
    service.success('Success message');
    expect(service.toasts().length).toBe(1);
    expect(service.toasts()[0].type).toBe('success');
    expect(service.toasts()[0].message).toBe('Success message');
  });

  it('should show error toast', () => {
    service.error('Error message');
    expect(service.toasts().length).toBe(1);
    expect(service.toasts()[0].type).toBe('error');
    expect(service.toasts()[0].message).toBe('Error message');
  });

  it('should show warning toast', () => {
    service.warning('Warning message');
    expect(service.toasts().length).toBe(1);
    expect(service.toasts()[0].type).toBe('warning');
    expect(service.toasts()[0].message).toBe('Warning message');
  });

  it('should show info toast', () => {
    service.info('Info message');
    expect(service.toasts().length).toBe(1);
    expect(service.toasts()[0].type).toBe('info');
    expect(service.toasts()[0].message).toBe('Info message');
  });

  it('should remove toast by id', () => {
    service.success('Message 1');
    service.success('Message 2');
    
    const toastId = service.toasts()[0].id;
    service.remove(toastId);
    
    expect(service.toasts().length).toBe(1);
    expect(service.toasts()[0].message).toBe('Message 2');
  });

  it('should clear all toasts', () => {
    service.success('Message 1');
    service.error('Message 2');
    service.warning('Message 3');
    
    service.clearAll();
    
    expect(service.toasts().length).toBe(0);
  });

  it('should auto-remove toast after duration', (done) => {
    service.success('Auto remove', 100);
    
    expect(service.toasts().length).toBe(1);
    
    setTimeout(() => {
      expect(service.toasts().length).toBe(0);
      done();
    }, 150);
  });
});
