import { Injectable, signal, computed } from '@angular/core';

interface LoadingState {
  [key: string]: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class LoadingService {
  // Global loading states
  private loadingStates = signal<LoadingState>({});
  
  // Computed signals for common operations
  isGlobalLoading = computed(() => 
    Object.values(this.loadingStates()).some(loading => loading)
  );

  /**
   * Set loading state for a specific operation
   */
  setLoading(key: string, isLoading: boolean): void {
    this.loadingStates.update(states => ({
      ...states,
      [key]: isLoading
    }));
  }

  /**
   * Check if specific operation is loading
   */
  isLoading(key: string): boolean {
    return this.loadingStates()[key] || false;
  }

  /**
   * Create a computed signal for a specific loading key
   */
  getLoadingSignal(key: string) {
    return computed(() => this.loadingStates()[key] || false);
  }

  /**
   * Wrap an async operation with loading state
   */
  async withLoading<T>(
    key: string,
    operation: () => Promise<T>
  ): Promise<T> {
    this.setLoading(key, true);
    try {
      return await operation();
    } finally {
      this.setLoading(key, false);
    }
  }

  /**
   * Clear all loading states
   */
  clearAll(): void {
    this.loadingStates.set({});
  }

  /**
   * Clear specific loading state
   */
  clear(key: string): void {
    this.loadingStates.update(states => {
      const newStates = { ...states };
      delete newStates[key];
      return newStates;
    });
  }
}
