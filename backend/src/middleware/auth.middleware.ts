import { Request, Response, NextFunction } from 'express';
import AuthService from '../services/auth.service';
import { IRequestWithUser, UserRole } from '../types';

class AuthMiddleware {
  private authService: AuthService;

  constructor() {
    this.authService = new AuthService();
  }

  /**
   * Verify JWT token and add user to request
   */
  public authenticate = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const token = req.headers.authorization?.replace('Bearer ', '');

      if (!token) {
        res.status(401).json({
          success: false,
          message: 'Access denied. No token provided.',
          error: 'Authorization header is required'
        });
        return;
      }

      // Verify token and get user
      const user = await this.authService.getUserByToken(token);

      if (!user) {
        res.status(401).json({
          success: false,
          message: 'Invalid or expired token',
          error: 'Please login again'
        });
        return;
      }

      // Add user to request object
      (req as IRequestWithUser).user = user;
      next();
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Authentication failed',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  };

  /**
   * Check if user has required role
   */
  public requireRole = (requiredRole: UserRole) => {
    return (req: Request, res: Response, next: NextFunction): void => {
      const user = (req as IRequestWithUser).user;

      if (!user) {
        res.status(401).json({
          success: false,
          message: 'Authentication required',
          error: 'User not authenticated'
        });
        return;
      }

      if (user.role !== requiredRole && user.role !== UserRole.ADMIN) {
        res.status(403).json({
          success: false,
          message: 'Access denied',
          error: `Role ${requiredRole} is required`
        });
        return;
      }

      next();
    };
  };

  /**
   * Check if user is admin
   */
  public requireAdmin = (req: Request, res: Response, next: NextFunction): void => {
    const user = (req as IRequestWithUser).user;

    if (!user) {
      res.status(401).json({
        success: false,
        message: 'Authentication required',
        error: 'User not authenticated'
      });
      return;
    }

    if (user.role !== UserRole.ADMIN) {
      res.status(403).json({
        success: false,
        message: 'Access denied',
        error: 'Admin role is required'
      });
      return;
    }

    next();
  };

  /**
   * Check if user is authenticated (optional)
   */
  public optionalAuth = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const token = req.headers.authorization?.replace('Bearer ', '');

      if (token) {
        const user = await this.authService.getUserByToken(token);
        if (user) {
          (req as IRequestWithUser).user = user;
        }
      }

      next();
    } catch (error) {
      // Continue without authentication
      next();
    }
  };

  /**
   * Check if user owns the resource or is admin
   */
  public requireOwnership = (resourceUserIdField: string = 'userId') => {
    return (req: Request, res: Response, next: NextFunction): void => {
      const user = (req as IRequestWithUser).user;
      const resourceUserId = req.params[resourceUserIdField] || req.body[resourceUserIdField];

      if (!user) {
        res.status(401).json({
          success: false,
          message: 'Authentication required',
          error: 'User not authenticated'
        });
        return;
      }

      if (user.role === UserRole.ADMIN) {
        next();
        return;
      }

      if (user.id !== resourceUserId) {
        res.status(403).json({
          success: false,
          message: 'Access denied',
          error: 'You can only access your own resources'
        });
        return;
      }

      next();
    };
  };

  /**
   * Rate limiting middleware
   */
  public rateLimit = (maxRequests: number = 100, windowMs: number = 900000) => {
    const requests = new Map<string, { count: number; resetTime: number }>();

    return (req: Request, res: Response, next: NextFunction): void => {
      const ip = req.ip || req.connection.remoteAddress || 'unknown';
      const now = Date.now();

      // Clean up expired entries
      for (const [key, value] of requests.entries()) {
        if (value.resetTime < now) {
          requests.delete(key);
        }
      }

      const requestData = requests.get(ip);

      if (!requestData || requestData.resetTime < now) {
        requests.set(ip, {
          count: 1,
          resetTime: now + windowMs
        });
        next();
        return;
      }

      if (requestData.count >= maxRequests) {
        res.status(429).json({
          success: false,
          message: 'Too many requests',
          error: `Rate limit exceeded. Maximum ${maxRequests} requests per ${windowMs / 1000} seconds.`
        });
        return;
      }

      requestData.count++;
      next();
    };
  };
}

export default AuthMiddleware;
