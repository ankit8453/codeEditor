import { Request, Response } from 'express';
import { z } from 'zod';
import AuthService from '../services/auth.service';
import { IApiResponse, IUser, IUserCreate, IUserLogin } from '../types';

class AuthController {
  private authService: AuthService;

  constructor() {
    this.authService = new AuthService();
  }

  // Validation schemas
  private registerSchema = z.object({
    email: z.string().email('Invalid email format'),
    username: z.string().min(3, 'Username must be at least 3 characters').max(30, 'Username must be less than 30 characters'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    firstName: z.string().optional(),
    lastName: z.string().optional(),
    role: z.enum(['ADMIN', 'TEST_TAKER']).optional()
  });

  private loginSchema = z.object({
    email: z.string().email('Invalid email format'),
    password: z.string().min(1, 'Password is required')
  });

  private changePasswordSchema = z.object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: z.string().min(6, 'New password must be at least 6 characters')
  });

  /**
   * Register a new user
   */
  public register = async (req: Request, res: Response): Promise<void> => {
    try {
      // Validate request body
      const validatedData = this.registerSchema.parse(req.body);
      
      // Register user
      const user = await this.authService.register(validatedData);
      
      const response: IApiResponse<IUser> = {
        success: true,
        message: 'User registered successfully',
        data: user
      };
      
      res.status(201).json(response);
    } catch (error) {
      if (error instanceof z.ZodError) {
        const response: IApiResponse = {
          success: false,
          message: 'Validation failed',
          error: error.errors.map(e => e.message).join(', ')
        };
        res.status(400).json(response);
        return;
      }

      const response: IApiResponse = {
        success: false,
        message: 'Registration failed',
        error: error instanceof Error ? error.message : 'Unknown error'
      };
      
      res.status(500).json(response);
    }
  };

  /**
   * Login user
   */
  public login = async (req: Request, res: Response): Promise<void> => {
    try {
      // Validate request body
      const validatedData = this.loginSchema.parse(req.body);
      
      // Login user
      const result = await this.authService.login(validatedData);
      
      const response: IApiResponse<{ user: IUser; token: string }> = {
        success: true,
        message: 'Login successful',
        data: result
      };
      
      res.status(200).json(response);
    } catch (error) {
      if (error instanceof z.ZodError) {
        const response: IApiResponse = {
          success: false,
          message: 'Validation failed',
          error: error.errors.map(e => e.message).join(', ')
        };
        res.status(400).json(response);
        return;
      }

      const response: IApiResponse = {
        success: false,
        message: 'Login failed',
        error: error instanceof Error ? error.message : 'Invalid credentials'
      };
      
      res.status(401).json(response);
    }
  };

  /**
   * Logout user
   */
  public logout = async (req: Request, res: Response): Promise<void> => {
    try {
      const token = req.headers.authorization?.replace('Bearer ', '');
      
      if (!token) {
        const response: IApiResponse = {
          success: false,
          message: 'No token provided',
          error: 'Authorization header is required'
        };
        res.status(401).json(response);
        return;
      }
      
      // Logout user
      await this.authService.logout(token);
      
      const response: IApiResponse = {
        success: true,
        message: 'Logout successful'
      };
      
      res.status(200).json(response);
    } catch (error) {
      const response: IApiResponse = {
        success: false,
        message: 'Logout failed',
        error: error instanceof Error ? error.message : 'Unknown error'
      };
      
      res.status(500).json(response);
    }
  };

  /**
   * Get current user profile
   */
  public getProfile = async (req: Request, res: Response): Promise<void> => {
    try {
      const token = req.headers.authorization?.replace('Bearer ', '');
      
      if (!token) {
        const response: IApiResponse = {
          success: false,
          message: 'No token provided',
          error: 'Authorization header is required'
        };
        res.status(401).json(response);
        return;
      }
      
      // Get user by token
      const user = await this.authService.getUserByToken(token);
      
      if (!user) {
        const response: IApiResponse = {
          success: false,
          message: 'Invalid or expired token',
          error: 'Please login again'
        };
        res.status(401).json(response);
        return;
      }
      
      const response: IApiResponse<IUser> = {
        success: true,
        message: 'Profile retrieved successfully',
        data: user
      };
      
      res.status(200).json(response);
    } catch (error) {
      const response: IApiResponse = {
        success: false,
        message: 'Failed to get profile',
        error: error instanceof Error ? error.message : 'Unknown error'
      };
      
      res.status(500).json(response);
    }
  };

  /**
   * Change password
   */
  public changePassword = async (req: Request, res: Response): Promise<void> => {
    try {
      const token = req.headers.authorization?.replace('Bearer ', '');
      
      if (!token) {
        const response: IApiResponse = {
          success: false,
          message: 'No token provided',
          error: 'Authorization header is required'
        };
        res.status(401).json(response);
        return;
      }
      
      // Get user by token
      const user = await this.authService.getUserByToken(token);
      
      if (!user) {
        const response: IApiResponse = {
          success: false,
          message: 'Invalid or expired token',
          error: 'Please login again'
        };
        res.status(401).json(response);
        return;
      }
      
      // Validate request body
      const validatedData = this.changePasswordSchema.parse(req.body);
      
      // Change password
      await this.authService.changePassword(user.id, validatedData.currentPassword, validatedData.newPassword);
      
      const response: IApiResponse = {
        success: true,
        message: 'Password changed successfully'
      };
      
      res.status(200).json(response);
    } catch (error) {
      if (error instanceof z.ZodError) {
        const response: IApiResponse = {
          success: false,
          message: 'Validation failed',
          error: error.errors.map(e => e.message).join(', ')
        };
        res.status(400).json(response);
        return;
      }

      const response: IApiResponse = {
        success: false,
        message: 'Failed to change password',
        error: error instanceof Error ? error.message : 'Unknown error'
      };
      
      res.status(500).json(response);
    }
  };

  /**
   * Refresh token
   */
  public refreshToken = async (req: Request, res: Response): Promise<void> => {
    try {
      const token = req.headers.authorization?.replace('Bearer ', '');
      
      if (!token) {
        const response: IApiResponse = {
          success: false,
          message: 'No token provided',
          error: 'Authorization header is required'
        };
        res.status(401).json(response);
        return;
      }
      
      // Refresh token
      const newToken = await this.authService.refreshToken(token);
      
      if (!newToken) {
        const response: IApiResponse = {
          success: false,
          message: 'Token refresh failed',
          error: 'Invalid or expired token'
        };
        res.status(401).json(response);
        return;
      }
      
      const response: IApiResponse<{ token: string }> = {
        success: true,
        message: 'Token refreshed successfully',
        data: { token: newToken }
      };
      
      res.status(200).json(response);
    } catch (error) {
      const response: IApiResponse = {
        success: false,
        message: 'Token refresh failed',
        error: error instanceof Error ? error.message : 'Unknown error'
      };
      
      res.status(500).json(response);
    }
  };
}

export default AuthController;
