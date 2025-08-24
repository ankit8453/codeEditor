import React from 'react';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { IUser, IAuthState } from '@/types';
import { authService } from '@/services/authService';
import { toast } from 'react-hot-toast';

interface AuthStore extends IAuthState {
  // Actions
  login: (email: string, password: string) => Promise<boolean>;
  register: (userData: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    role?: 'ADMIN' | 'TEST_TAKER';
  }) => Promise<boolean>;
  logout: () => void;
  updateProfile: (userData: Partial<IUser>) => void;
  refreshToken: () => Promise<void>;
  clearError: () => void;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      // Initial state
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      // Actions
      login: async (email: string, password: string) => {
        try {
          set({ isLoading: true, error: null });

          const response = await authService.login(email, password);

          if (response.success && response.data) {
            const { user, token } = response.data;

            set({
              user,
              token,
              isAuthenticated: true,
              isLoading: false,
              error: null,
            });

            // Store token in localStorage
            localStorage.setItem('token', token);

            toast.success('Login successful!');
            return true;
          } else {
            set({
              isLoading: false,
              error: response.message || 'Login failed',
            });

            toast.error(response.message || 'Login failed');
            return false;
          }
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : 'Login failed';
          set({
            isLoading: false,
            error: errorMessage,
          });

          toast.error(errorMessage);
          return false;
        }
      },

      register: async (userData) => {
        try {
          set({ isLoading: true, error: null });

          const response = await authService.register(userData);

          if (response.success && response.data) {
            const { user, token } = response.data;

            set({
              user,
              token,
              isAuthenticated: true,
              isLoading: false,
              error: null,
            });

            // Store token in localStorage
            localStorage.setItem('token', token);

            toast.success('Registration successful!');
            return true;
          } else {
            set({
              isLoading: false,
              error: response.message || 'Registration failed',
            });

            toast.error(response.message || 'Registration failed');
            return false;
          }
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : 'Registration failed';
          set({
            isLoading: false,
            error: errorMessage,
          });

          toast.error(errorMessage);
          return false;
        }
      },

      logout: async () => {
        try {
          const { token } = get();
          
          if (token) {
            // Call logout API to invalidate token on server
            await authService.logout(token);
          }
        } catch (error) {
          console.error('Logout API error:', error);
        } finally {
          // Clear state regardless of API call success
          set({
            user: null,
            token: null,
            isAuthenticated: false,
            isLoading: false,
          });
          
          // Clear localStorage
          localStorage.removeItem('token');
          
          toast.success('Logged out successfully');
        }
      },

      updateProfile: (userData: Partial<IUser>) => {
        const { user } = get();
        if (user) {
          set({
            user: { ...user, ...userData },
          });
        }
      },

      refreshToken: async () => {
        try {
          const { token } = get();
          
          if (!token) {
            throw new Error('No token to refresh');
          }
          
          const response = await authService.refreshToken(token);
          
          if (response.success && response.data) {
            const newToken = response.data.token;
            
            set({
              token: newToken,
            });
            
            // Update localStorage
            localStorage.setItem('token', newToken);
          } else {
            throw new Error('Token refresh failed');
          }
        } catch (error) {
          console.error('Token refresh error:', error);
          // If refresh fails, logout the user
          get().logout();
        }
      },

      clearError: () => {
        set({ isLoading: false });
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);

// Initialize auth state from localStorage on app start
export const initializeAuth = () => {
  const token = localStorage.getItem('token');
  if (token) {
    useAuthStore.setState({ token, isAuthenticated: true });
    
    // Verify token and get user profile
    authService.getProfile(token)
      .then(response => {
        if (response.success && response.data) {
          useAuthStore.setState({ user: response.data });
        } else {
          // Invalid token, clear state
          useAuthStore.getState().logout();
        }
      })
      .catch(() => {
        // Error getting profile, clear state
        useAuthStore.getState().logout();
      });
  }
};

// Export auth context provider
export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  React.useEffect(() => {
    initializeAuth();
  }, []);

  return <>{children}</>;
};
