/**
 * Month Cache Manager for Habit Data
 * 
 * Provides efficient preloading and caching of habit log data for the 12-month range,
 * minimizing re-renders and avoiding data refetching on swipe navigation.
 */

interface CachedMonthData {
  month: string; // Format: "2026-02"
  data: Map<string, boolean>; // habitId|date -> completed status
  timestamp: number; // When this cache was created
}

class MonthCacheManager {
  private cache: Map<string, CachedMonthData> = new Map();
  private readonly MAX_CACHE_SIZE = 13; // 12 months + current
  private readonly CACHE_TTL = 10 * 60 * 1000; // 10 minutes

  /**
   * Get cached data for a month, or null if not cached
   */
  getMonthCache(month: string): Map<string, boolean> | null {
    const cached = this.cache.get(month);
    
    if (!cached) {
      return null;
    }

    // Check if cache has expired
    if (Date.now() - cached.timestamp > this.CACHE_TTL) {
      this.cache.delete(month);
      return null;
    }

    return cached.data;
  }

  /**
   * Set cached data for a month
   */
  setMonthCache(month: string, data: Map<string, boolean>): void {
    // Implement simple LRU eviction if cache is full
    if (this.cache.size >= this.MAX_CACHE_SIZE) {
      const firstKey = this.cache.keys().next().value;
      if (firstKey) {
        this.cache.delete(firstKey);
      }
    }

    this.cache.set(month, {
      month,
      data: new Map(data),
      timestamp: Date.now(),
    });
  }

  /**
   * Invalidate cache for a specific month
   */
  invalidateMonth(month: string): void {
    this.cache.delete(month);
  }

  /**
   * Clear all cached data
   */
  clear(): void {
    this.cache.clear();
  }

  /**
   * Get cache statistics
   */
  getStats(): { size: number; months: string[] } {
    return {
      size: this.cache.size,
      months: Array.from(this.cache.keys()),
    };
  }
}

// Singleton instance
let cacheManager: MonthCacheManager | null = null;

export function getMonthCacheManager(): MonthCacheManager {
  if (!cacheManager) {
    cacheManager = new MonthCacheManager();
  }
  return cacheManager;
}

/**
 * Build a cache key from habit ID and date
 */
export function getCacheKey(habitId: string, date: string): string {
  return `${habitId}|${date}`;
}

/**
 * Extract dates from a set of cache keys
 * Useful for preloading adjacent months
 */
export function extractDatesFromCacheKeys(keys: string[]): string[] {
  return keys
    .map((key) => key.split('|')[1])
    .filter((date) => date && date.match(/^\d{4}-\d{2}-\d{2}$/));
}

/**
 * Create a preload key for adjacent months
 * This can be used to signal that data should be preloaded
 */
export interface PreloadRequest {
  month: string;
  priority: 'high' | 'normal' | 'low';
}

/**
 * Queue manager for preloading adjacent months
 */
class PreloadQueue {
  private queue: Map<string, PreloadRequest> = new Map();

  /**
   * Add a month to preload queue
   */
  enqueue(month: string, priority: 'high' | 'normal' | 'low' = 'normal'): void {
    const existing = this.queue.get(month);
    
    // Only update if new priority is higher
    if (!existing || this.priorityValue(priority) > this.priorityValue(existing.priority)) {
      this.queue.set(month, { month, priority });
    }
  }

  /**
   * Get next item from queue
   */
  dequeue(): PreloadRequest | null {
    if (this.queue.size === 0) return null;

    // Get highest priority item
    let highestPriority: 'high' | 'normal' | 'low' = 'low';
    let targetMonth: string | null = null;

    for (const [month, request] of this.queue.entries()) {
      if (this.priorityValue(request.priority) > this.priorityValue(highestPriority)) {
        highestPriority = request.priority;
        targetMonth = month;
      }
    }

    if (targetMonth) {
      this.queue.delete(targetMonth);
      return { month: targetMonth, priority: highestPriority as 'high' | 'normal' | 'low' };
    }

    return null;
  }

  /**
   * Check if queue has pending items
   */
  hasPending(): boolean {
    return this.queue.size > 0;
  }

  /**
   * Clear the queue
   */
  clear(): void {
    this.queue.clear();
  }

  /**
   * Convert priority to numeric value for comparison
   */
  private priorityValue(priority: 'high' | 'normal' | 'low'): number {
    switch (priority) {
      case 'high':
        return 3;
      case 'normal':
        return 2;
      case 'low':
        return 1;
    }
  }
}

let preloadQueue: PreloadQueue | null = null;

export function getPreloadQueue(): PreloadQueue {
  if (!preloadQueue) {
    preloadQueue = new PreloadQueue();
  }
  return preloadQueue;
}

/**
 * Batch update cache with habit logs
 * Optimized for bulk insertions
 */
export function batchUpdateCache(
  habitId: string,
  logs: Array<{ date: string; completed: boolean }>,
  monthStr: string
): Map<string, boolean> {
  const manager = getMonthCacheManager();
  const cacheMap = new Map<string, boolean>();

  for (const log of logs) {
    const key = getCacheKey(habitId, log.date);
    cacheMap.set(key, log.completed);
  }

  manager.setMonthCache(monthStr, cacheMap);
  return cacheMap;
}

/**
 * Get or create cache for a month
 * Returns a promise for async loading capability
 */
export async function getOrCreateMonthCache(
  habitId: string,
  monthStr: string,
  logsLoader: (habitId: string, month: string) => Promise<Array<{ date: string; completed: boolean }>>
): Promise<Map<string, boolean>> {
  const manager = getMonthCacheManager();
  
  // Check if already cached
  const cached = manager.getMonthCache(monthStr);
  if (cached) {
    return cached;
  }

  // Load data
  const logs = await logsLoader(habitId, monthStr);
  
  // Cache it
  return batchUpdateCache(habitId, logs, monthStr);
}
