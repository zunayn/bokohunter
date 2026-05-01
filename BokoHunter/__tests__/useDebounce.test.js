import { renderHook, act } from '@testing-library/react-native';
import { useDebounce } from '../src/hooks/debounceHook';

describe('useDebounce', () => {
  beforeEach(() => {
    jest.useFakeTimers(); // Take control of the system clock
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('does not update debouncedValue until the exact millisecond delay has passed', () => {
    const { result, rerender } = renderHook(
      ({ value, delay }) => useDebounce(value, delay),
      { initialProps: { value: 'initial', delay: 500 } }
    );

    // Baseline check
    expect(result.current).toBe('initial');

    // User types something new
    rerender({ value: 'updated', delay: 500 });
    
    // Immediately after typing, the value should NOT have changed yet
    expect(result.current).toBe('initial');

    // Fast-forward time to 499ms (1ms before it should trigger)
    act(() => {
      jest.advanceTimersByTime(499);
    });
    expect(result.current).toBe('initial');

    // Fast-forward the final 1ms
    act(() => {
      jest.advanceTimersByTime(1);
    });
    
    // NOW it should update
    expect(result.current).toBe('updated');
  });
});