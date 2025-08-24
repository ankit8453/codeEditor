import { IUser, IAuthResponse, IApiResponse } from '@/types';
import { apiClient } from './apiClient';

export interface ILoginData {
  email: string;
  password: string;
}

export interface IRegisterData {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role?: 'ADMIN' | 'TEST_TAKER';
}

export interface IProfileResponse {
  user: IUser;
}

export interface IRefreshTokenResponse {
  token: string;
}

class AuthService {
  private baseUrl = '/api/auth';

  async login(email: string, password: string): Promise<IApiResponse<IAuthResponse>> {
    try {
      const response = await apiClient.post(`${this.baseUrl}/login`, {
        email,
        password,
      });
      return response.data;
    } catch (error: any) {
      if (error.response?.data) {
        return error.response.data;
      }
      throw new Error('Login failed');
    }
  }

  async register(userData: IRegisterData): Promise<IApiResponse<IAuthResponse>> {
    try {
      const response = await apiClient.post(`${this.baseUrl}/register`, userData);
      return response.data;
    } catch (error: any) {
      if (error.response?.data) {
        return error.response.data;
      }
      throw new Error('Registration failed');
    }
  }

  async logout(token: string): Promise<IApiResponse<void>> {
    try {
      const response = await apiClient.post(
        `${this.baseUrl}/logout`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      return response.data;
    } catch (error: any) {
      if (error.response?.data) {
        return error.response.data;
      }
      throw new Error('Logout failed');
    }
  }

  async getProfile(token: string): Promise<IApiResponse<IProfileResponse>> {
    try {
      const response = await apiClient.get(`${this.baseUrl}/profile`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      return response.data;
    } catch (error: any) {
      if (error.response?.data) {
        return error.response.data;
      }
      throw new Error('Failed to get profile');
    }
  }

  async refreshToken(token: string): Promise<IApiResponse<IRefreshTokenResponse>> {
    try {
      const response = await apiClient.post(
        `${this.baseUrl}/refresh-token`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      return response.data;
    } catch (error: any) {
      if (error.response?.data) {
        return error.response.data;
      }
      throw new Error('Token refresh failed');
    }
  }

  async changePassword(
    token: string,
    currentPassword: string,
    newPassword: string
  ): Promise<IApiResponse<void>> {
    try {
      const response = await apiClient.post(
        `${this.baseUrl}/change-password`,
        {
          currentPassword,
          newPassword,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      return response.data;
    } catch (error: any) {
      if (error.response?.data) {
        return error.response.data;
      }
      throw new Error('Password change failed');
    }
  }
}

export const authService = new AuthService();
