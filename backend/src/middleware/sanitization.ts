import { Request, Response, NextFunction } from 'express';
import validator from 'validator';

interface SanitizationRules {
  [key: string]: {
    type: 'string' | 'email' | 'number' | 'boolean' | 'url';
    required?: boolean;
    maxLength?: number;
    minLength?: number;
    allowedValues?: any[];
  };
}

export const sanitizeAndValidate = (rules: SanitizationRules) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const sanitized: Record<string, any> = {};
    const errors: string[] = [];

    for (const [field, rule] of Object.entries(rules)) {
      const value = req.body[field];

      if (rule.required && (value === undefined || value === null || value === '')) {
        errors.push(`${field} is required`);
        continue;
      }

      if (value === undefined || value === null || value === '') {
        continue;
      }

      switch (rule.type) {
        case 'string':
          if (typeof value !== 'string') {
            errors.push(`${field} must be a string`);
            break;
          }
          
          let sanitizedString = validator.escape(value.trim());
          
          if (rule.maxLength && sanitizedString.length > rule.maxLength) {
            errors.push(`${field} must be less than ${rule.maxLength} characters`);
            break;
          }
          
          if (rule.minLength && sanitizedString.length < rule.minLength) {
            errors.push(`${field} must be at least ${rule.minLength} characters`);
            break;
          }
          
          if (rule.allowedValues && !rule.allowedValues.includes(sanitizedString)) {
            errors.push(`${field} must be one of: ${rule.allowedValues.join(', ')}`);
            break;
          }
          
          sanitized[field] = sanitizedString;
          break;

        case 'email':
          if (typeof value !== 'string') {
            errors.push(`${field} must be a string`);
            break;
          }
          
          const email = validator.normalizeEmail(value.trim());
          if (!email || !validator.isEmail(email)) {
            errors.push(`${field} must be a valid email address`);
            break;
          }
          
          sanitized[field] = email;
          break;

        case 'number':
          const num = Number(value);
          if (!Number.isFinite(num)) {
            errors.push(`${field} must be a valid number`);
            break;
          }
          
          sanitized[field] = num;
          break;

        case 'boolean':
          sanitized[field] = Boolean(value);
          break;

        case 'url':
          if (typeof value !== 'string') {
            errors.push(`${field} must be a string`);
            break;
          }
          
          if (!validator.isURL(value.trim(), { protocols: ['http', 'https'] })) {
            errors.push(`${field} must be a valid URL`);
            break;
          }
          
          sanitized[field] = value.trim();
          break;

        default:
          sanitized[field] = value;
      }
    }

    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors,
      });
    }

    req.body = sanitized;
    next();
  };
};

export const preventXSS = (req: Request, _res: Response, next: NextFunction) => {
  if (req.body) {
    req.body = sanitizeObject(req.body);
  }
  
  if (req.query) {
    req.query = sanitizeObject(req.query as Record<string, any>);
  }
  
  if (req.params) {
    req.params = sanitizeObject(req.params);
  }
  
  next();
};

const sanitizeObject = (obj: Record<string, any>): Record<string, any> => {
  const sanitized: Record<string, any> = {};
  
  for (const [key, value] of Object.entries(obj)) {
    if (typeof value === 'string') {
      sanitized[key] = validator.escape(value);
    } else if (Array.isArray(value)) {
      sanitized[key] = value.map(item => 
        typeof item === 'string' ? validator.escape(item) : item
      );
    } else if (typeof value === 'object' && value !== null) {
      sanitized[key] = sanitizeObject(value);
    } else {
      sanitized[key] = value;
    }
  }
  
  return sanitized;
};