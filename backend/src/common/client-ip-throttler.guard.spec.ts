import { describe, expect, it } from 'vitest';
import { clientIp } from './client-ip-throttler.guard.js';

describe('clientIp', () => {
  it('uses the first forwarded address', () => {
    const req = {
      headers: { 'x-forwarded-for': '203.0.113.7, 76.76.21.1' },
      ip: '10.0.0.1',
    };
    expect(clientIp(req)).toBe('203.0.113.7');
  });

  it('falls back to the connection address', () => {
    expect(clientIp({ headers: {}, ip: '10.0.0.1' })).toBe('10.0.0.1');
  });
});
