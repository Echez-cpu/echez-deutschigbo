import { TestBed } from '@angular/core/testing';
import { LoadingService } from './loading.service';

describe('LoadingService', () => {
  let service: LoadingService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [LoadingService]
    });
    service = TestBed.inject(LoadingService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should set and get loading state', () => {
    service.setLoading('test-operation', true);
    expect(service.isLoading('test-operation')).toBe(true);

    service.setLoading('test-operation', false);
    expect(service.isLoading('test-operation')).toBe(false);
  });

  it('should return false for unknown loading key', () => {
    expect(service.isLoading('unknown-key')).toBe(false);
  });

  it('should detect global loading', () => {
    expect(service.isGlobalLoading()).toBe(false);

    service.setLoading('op1', true);
    expect(service.isGlobalLoading()).toBe(true);

    service.setLoading('op2', true);
    expect(service.isGlobalLoading()).toBe(true);

    service.setLoading('op1', false);
    expect(service.isGlobalLoading()).toBe(true); // op2 still loading

    service.setLoading('op2', false);
    expect(service.isGlobalLoading()).toBe(false);
  });

  it('should wrap async operations with loading', async () => {
    const operation = jasmine.createSpy('operation')
      .and.returnValue(Promise.resolve('result'));

    expect(service.isLoading('test')).toBe(false);

    const promise = service.withLoading('test', operation);
    expect(service.isLoading('test')).toBe(true);

    const result = await promise;
    expect(result).toBe('result');
    expect(service.isLoading('test')).toBe(false);
  });

  it('should clear loading even if operation fails', async () => {
    const operation = jasmine.createSpy('operation')
      .and.returnValue(Promise.reject(new Error('Failed')));

    try {
      await service.withLoading('test', operation);
      fail('Should have thrown');
    } catch (error) {
      expect(service.isLoading('test')).toBe(false);
    }
  });

  it('should clear all loading states', () => {
    service.setLoading('op1', true);
    service.setLoading('op2', true);
    service.setLoading('op3', true);

    service.clearAll();

    expect(service.isLoading('op1')).toBe(false);
    expect(service.isLoading('op2')).toBe(false);
    expect(service.isLoading('op3')).toBe(false);
  });

  it('should clear specific loading state', () => {
    service.setLoading('op1', true);
    service.setLoading('op2', true);

    service.clear('op1');

    expect(service.isLoading('op1')).toBe(false);
    expect(service.isLoading('op2')).toBe(true);
  });
});
