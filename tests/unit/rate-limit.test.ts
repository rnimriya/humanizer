import { describe, it, expect, vi, beforeEach } from 'vitest';
import { rateLimitDemo } from '../../lib/api/rate-limit';

// Mock Upstash Redis
vi.mock('@upstash/redis', () => {
  return {
    Redis: vi.fn().mockImplementation(() => ({
      pipeline: () => ({
        incr: () => ({
          expire: () => ({
            exec: vi.fn().mockResolvedValue([1, 'OK'])
          })
        })
      })
    }))
  };
});

describe('Rate Limiter', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should allow request under limits', async () => {
    const result = await rateLimitDemo('127.0.0.1');
    expect(result.allowed).toBe(true);
    expect(result.limit).toBe(3);
  });
});
