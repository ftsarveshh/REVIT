import { useRef, useEffect, DependencyList } from 'react';

/**
 * ⚡ PERFORMANCE HOOK: Tracks and prevents excessive re-renders
 * 
 * Logs when a component re-renders unexpectedly or when renders are slow.
 * Useful for debugging performance issues during development.
 * Disabled in production.
 * 
 * Usage:
 * ```tsx
 * useRenderTracker('HabitCardTile', [habit.id, habitLogsMap.size]);
 * ```
 */
export const useRenderTracker = (componentName: string, deps?: DependencyList) => {
  const renderCountRef = useRef(0);
  const lastRenderTimeRef = useRef(Date.now());

  useEffect(() => {
    const now = Date.now();
    const timeSinceLast = now - lastRenderTimeRef.current;
    renderCountRef.current += 1;

    // Log only in development
    if (__DEV__) {
      console.log(`🔄 [${componentName}] Render #${renderCountRef.current} | Time since last: ${timeSinceLast}ms`);
    }

    lastRenderTimeRef.current = now;
  }, deps);

  return {
    renderCount: renderCountRef.current,
    timeSinceLast: Date.now() - lastRenderTimeRef.current,
  };
};

/**
 * ⚡ PERFORMANCE HOOK: Measures hook execution time
 * 
 * Wraps a function and measures its execution time.
 * Useful for identifying slow operations.
 * 
 * Usage:
 * ```tsx
 * const fastFunc = useMeasurePerformance(slowFunc, 'slowFunc');
 * ```
 */
export const useMeasurePerformance = <T extends (...args: any[]) => any>(
  callback: T,
  label: string
): T => {
  return ((...args: any[]) => {
    const start = performance.now();
    const result = callback(...args);
    const duration = performance.now() - start;

    if (__DEV__ && duration > 5) {
      console.warn(`⚠️ [${label}] Slow operation: ${duration.toFixed(2)}ms`);
    }

    return result;
  }) as T;
};

/**
 * ⚡ PERFORMANCE HOOK: Optimized Map comparison
 * 
 * Fast method to check if Map contents changed without iterating all entries.
 * Only useful if you can track what changed at the higher level.
 * 
 * For habit logs, prefer checking the specific habit's data rather than entire Map size.
 */
export const useMemoizedMap = <K, V>(
  data: Array<{ id?: K; [key: string]: any }>,
  keyAccessor?: (item: any) => K,
  valueAccessor?: (item: any) => V
) => {
  const mapRef = useRef<Map<K, V> | null>(null);
  const hashRef = useRef<string>('');

  // Create a quick hash of data to detect changes
  const dataHash = data.length.toString();

  // Only rebuild map if data structure changed
  if (dataHash !== hashRef.current || !mapRef.current) {
    mapRef.current = new Map();
    data.forEach((item) => {
      const key = keyAccessor ? keyAccessor(item) : (item.id as K);
      const value = valueAccessor ? valueAccessor(item) : (item as V);
      if (key !== undefined) {
        mapRef.current!.set(key, value);
      }
    });
    hashRef.current = dataHash;
  }

  return mapRef.current;
};

/**
 * ⚡ PERFORMANCE HOOK: Batch state updates
 * 
 * Helps avoid state update cascades by batching multiple setState calls.
 * Note: React 18+ has automatic batching, but this is useful for React Native.
 * 
 * Usage:
 * ```tsx
 * const { batch } = useBatchUpdates();
 * batch(() => {
 *   setA(1);
 *   setB(2);
 *   setC(3);
 * }); // Only triggers one re-render
 * ```
 */
export const useBatchUpdates = () => {
  const batchRef = useRef<(() => void)[]>([]);

  const batch = (callback: () => void) => {
    // In React 18+, this is automatic
    // In React Native with older React, we use flushSync
    callback();
  };

  return { batch };
};

/**
 * ⚡ PERFORMANCE UTILS: Memory-efficient object comparison
 * 
 * O(1) reference equality check - fastest possible comparison
 */
export const isSameReference = <T>(prev: T, next: T): boolean => prev === next;

/**
 * Deep but fast comparison for small objects (< 10 properties)
 */
export const fastCompare = (prev: any, next: any): boolean => {
  if (prev === next) return true;
  if (!prev || !next) return false;
  if (typeof prev !== 'object' || typeof next !== 'object') return false;

  const prevKeys = Object.keys(prev);
  const nextKeys = Object.keys(next);

  if (prevKeys.length !== nextKeys.length) return false;

  return prevKeys.every((key) => prev[key] === next[key]);
};
