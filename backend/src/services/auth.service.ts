import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';
import { IUser, IUserCreate, IUserLogin, IJwtPayload, UserRole } from '../types';
import DatabaseService from './database.service';

class AuthService {
  private prisma: PrismaClient;
  private readonly JWT_SECRET: string;
  private readonly JWT_EXPIRES_IN: string;
  private readonly BCRYPT_ROUNDS: number;

  constructor() {
    this.prisma = DatabaseService.getInstance().getPrismaClient();
    this.JWT_SECRET = process.env.JWT_SECRET || 'fallback-secret-key';
    this.JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';
    this.BCRYPT_ROUNDS = parseInt(process.env.BCRYPT_ROUNDS || '12');
  }

  /**
   * Hash a password using bcrypt
   */
  private async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, this.BCRYPT_ROUNDS);
  }

  /**
   * Compare a password with a hash
   */
  private async comparePassword(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash);
  }

  /**
   * Generate JWT token
   */
  private generateToken(payload: IJwtPayload): string {
    return jwt.sign(payload, this.JWT_SECRET, {
      expiresIn: this.JWT_EXPIRES_IN,
    });
  }

  /**
   * Verify JWT token
   */
  public verifyToken(token: string): IJwtPayload | null {
    try {
      return jwt.verify(token, this.JWT_SECRET) as IJwtPayload;
    } catch (error) {
      return null;
    }
  }

  /**
   * Register a new user
   */
  public async register(userData: IUserCreate): Promise<IUser> {
    const { email, username, password, firstName, lastName, role = UserRole.TEST_TAKER } = userData;

    // Check if user already exists
    const existingUser = await this.prisma.user.findFirst({
      where: {
        OR: [
          { email },
          { username }
        ]
      }
    });

    if (existingUser) {
      throw new Error('User with this email or username already exists');
    }

    // Hash password
    const hashedPassword = await this.hashPassword(password);

    // Create user
    const user = await this.prisma.user.create({
      data: {
        email,
        username,
        password: hashedPassword,
        firstName,
        lastName,
        role
      }
    });

    // Remove password from response
    const { password: _, ...userWithoutPassword } = user;
    return userWithoutPassword as IUser;
  }

  /**
   * Login user
   */
  public async login(loginData: IUserLogin): Promise<{ user: IUser; token: string }> {
    const { email, password } = loginData;

    // Find user by email
    const user = await this.prisma.user.findUnique({
      where: { email }
    });

    if (!user) {
      throw new Error('Invalid credentials');
    }

    if (!user.isActive) {
      throw new Error('Account is deactivated');
    }

    // Verify password
    const isPasswordValid = await this.comparePassword(password, user.password);
    if (!isPasswordValid) {
      throw new Error('Invalid credentials');
    }

    // Generate token
    const token = this.generateToken({
      userId: user.id,
      email: user.email,
      role: user.role
    });

    // Create session
    await this.prisma.session.create({
      data: {
        userId: user.id,
        token,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days
      }
    });

    // Remove password from response
    const { password: _, ...userWithoutPassword } = user;
    return {
      user: userWithoutPassword as IUser,
      token
    };
  }

  /**
   * Logout user
   */
  public async logout(token: string): Promise<void> {
    await this.prisma.session.deleteMany({
      where: { token }
    });
  }

  /**
   * Get user by ID
   */
  public async getUserById(userId: string): Promise<IUser | null> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId }
    });

    if (!user) return null;

    // Remove password from response
    const { password: _, ...userWithoutPassword } = user;
    return userWithoutPassword as IUser;
  }

  /**
   * Get user by token
   */
  public async getUserByToken(token: string): Promise<IUser | null> {
    const session = await this.prisma.session.findUnique({
      where: { token },
      include: { user: true }
    });

    if (!session || session.expiresAt < new Date()) {
      return null;
    }

    // Remove password from response
    const { password: _, ...userWithoutPassword } = session.user;
    return userWithoutPassword as IUser;
  }

  /**
   * Refresh token
   */
  public async refreshToken(token: string): Promise<string | null> {
    const session = await this.prisma.session.findUnique({
      where: { token },
      include: { user: true }
    });

    if (!session || session.expiresAt < new Date()) {
      return null;
    }

    // Generate new token
    const newToken = this.generateToken({
      userId: session.user.id,
      email: session.user.email,
      role: session.user.role
    });

    // Update session
    await this.prisma.session.update({
      where: { id: session.id },
      data: {
        token: newToken,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days
      }
    });

    return newToken;
  }

  /**
   * Change password
   */
  public async changePassword(userId: string, currentPassword: string, newPassword: string): Promise<void> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId }
    });

    if (!user) {
      throw new Error('User not found');
    }

    // Verify current password
    const isCurrentPasswordValid = await this.comparePassword(currentPassword, user.password);
    if (!isCurrentPasswordValid) {
      throw new Error('Current password is incorrect');
    }

    // Hash new password
    const hashedNewPassword = await this.hashPassword(newPassword);

    // Update password
    await this.prisma.user.update({
      where: { id: userId },
      data: { password: hashedNewPassword }
    });
  }

  /**
   * Clean expired sessions
   */
  public async cleanExpiredSessions(): Promise<void> {
    await this.prisma.session.deleteMany({
      where: {
        expiresAt: {
          lt: new Date()
        }
      }
    });
  }
}

export default AuthService;
