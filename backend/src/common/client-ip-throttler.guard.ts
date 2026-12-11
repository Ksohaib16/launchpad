import { Injectable } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';
import type { Request } from 'express';

// The first address in X-Forwarded-For, or the connection's address.
export function clientIp(req: Pick<Request, 'headers' | 'ip'>) {
  const forwarded = req.headers['x-forwarded-for'];
  const first = typeof forwarded === 'string' ? forwarded.split(',')[0] : '';
  return first.trim() || req.ip || 'unknown';
}

// Requests reach the API through Vercel and Azure, so the connection's address
// is a proxy. Counting by the visitor's address keeps one limit per visitor.
@Injectable()
export class ClientIpThrottlerGuard extends ThrottlerGuard {
  protected getTracker(req: Request) {
    return Promise.resolve(clientIp(req));
  }
}
