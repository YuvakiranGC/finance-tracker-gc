import { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import logger from '../utils/logger.js';

interface CSRFRequest extends Request {
  csrfToken?: () => string;
  session?: any;
}

const generateCSRFToken = (): string => {
  return crypto.randomBytes(32).toString('hex');
};

const CSRF_HEADER_NAME = 'x-csrf-token';
const CSRF_COOKIE_NAME = 'csrf-token';

export const csrfProtection = () => {
  return (req: CSRFRequest, res: Response, next: NextFunction) => {
    const isStateMutatingMethod = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method);
    
    if (!isStateMutatingMethod) {
      const token = generateCSRFToken();
      
      res.cookie(CSRF_COOKIE_NAME, token, {
        httpOnly: false, // Client needs to read this
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 24 * 60 * 60 * 1000, // 24 hours
      });
      
      req.csrfToken = () => token;
      return next();
    }

    const tokenFromHeader = req.get(CSRF_HEADER_NAME);
    const tokenFromCookie = req.cookies?.[CSRF_COOKIE_NAME];

    if (!tokenFromHeader || !tokenFromCookie) {
      logger.warn('CSRF token missing', {
        ip: req.ip,
        userAgent: req.get('User-Agent'),
        path: req.path,
        method: req.method,
      });
      
      return res.status(403).json({
        success: false,
        message: 'CSRF token missing',
      });
    }

    if (tokenFromHeader !== tokenFromCookie) {
      logger.warn('CSRF token mismatch', {
        ip: req.ip,
        userAgent: req.get('User-Agent'),
        path: req.path,
        method: req.method,
      });
      
      return res.status(403).json({
        success: false,
        message: 'CSRF token invalid',
      });
    }

    next();
  };
};

export const getCSRFToken = (_req: Request, res: Response) => {
  const token = generateCSRFToken();
  
  res.cookie(CSRF_COOKIE_NAME, token, {
    httpOnly: false,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 24 * 60 * 60 * 1000,
  });
  
  res.json({
    success: true,
    csrfToken: token,
  });
};