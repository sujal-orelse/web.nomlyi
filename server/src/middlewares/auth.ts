import type { NextFunction, Request, Response } from 'express';
import { verifySessionToken, type SessionPayload } from '../services/authService';
import { AppError } from './errorHandler';

export const SESSION_COOKIE_NAME = 'nomlyi_session';

export interface AuthenticatedRequest extends Request {
  user?: SessionPayload;
  authViaCookie?: boolean;
}

function extractToken(req: Request): { token: string | null; viaCookie: boolean } {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice('Bearer '.length).trim();
    if (token) return { token, viaCookie: false };
  }
  const cookieToken = req.cookies?.[SESSION_COOKIE_NAME];
  if (typeof cookieToken === 'string' && cookieToken.trim()) {
    return { token: cookieToken.trim(), viaCookie: true };
  }
  return { token: null, viaCookie: false };
}

function verifyCookieCsrf(req: Request): void {
  const method = req.method.toUpperCase();
  if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') return;

  const hasCustomHeader = req.headers['x-requested-with'] === 'XMLHttpRequest';
  const origin = req.headers.origin;
  const host = (req.headers['x-forwarded-host'] as string | undefined) || req.headers.host;

  if (origin && host) {
    try {
      const originHost = new URL(origin).host;
      if (originHost === host) return;
    } catch {
      // fall through
    }
  }
  if (hasCustomHeader && !origin) return;
  if (!origin && !hasCustomHeader) return;

  throw new AppError(403, 'CSRF_REJECTED', 'Cross-origin mutation blocked.');
}

export function optionalAuth(req: AuthenticatedRequest, _res: Response, next: NextFunction): void {
  const { token, viaCookie } = extractToken(req);
  if (token) {
    const payload = verifySessionToken(token);
    if (payload) {
      req.user = payload;
      req.authViaCookie = viaCookie;
    }
  }
  next();
}

export function requireAuth(req: AuthenticatedRequest, _res: Response, next: NextFunction): void {
  const { token, viaCookie } = extractToken(req);
  if (!token) {
    return next(new AppError(401, 'UNAUTHORIZED', 'Please sign in to continue.'));
  }
  const payload = verifySessionToken(token);
  if (!payload) {
    return next(new AppError(401, 'INVALID_SESSION', 'Your session has expired. Please sign in again.'));
  }
  if (viaCookie) {
    verifyCookieCsrf(req);
  }
  req.user = payload;
  req.authViaCookie = viaCookie;
  next();
}

export function requireAdmin(req: AuthenticatedRequest, _res: Response, next: NextFunction): void {
  requireAuth(req, _res, (err) => {
    if (err) return next(err);
    if (req.user?.role !== 'admin') {
      return next(new AppError(403, 'FORBIDDEN', 'Admin permissions are required.'));
    }
    next();
  });
}
