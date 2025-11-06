import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import axios from 'axios';

interface User {
  id: string;
  email: string;
  fullName: string;
  isDriver: boolean;
}

interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
}

interface AuthActions {
  login: (email: string, password: string) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => void;
  refreshAccessToken: () => Promise<void>;
  initializeAuth: () => void;
  updateProfile: (data: Partial<User>) => void;
}

interface RegisterData {
  email: string;
  password: string;
  fullName: string;
  phone?: string;
  isDriver?: boolean;
}

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api',
  withCredentials: true,
});

export const useAuthStore = create<AuthState & AuthActions>()(
  persist(
    (set, get) => ({
      // State
      user: null,
      accessToken: null,
      refreshToken: null,
      isLoading: false,
      isAuthenticated: false,

      // Actions
      login: async (email: string, password: string) => {
        set({ isLoading: true });

        try {
          const response = await api.post('/auth/login', { email, password });

          const { accessToken, refreshToken, user } = response.data;

          set({
            user,
            accessToken,
            refreshToken,
            isAuthenticated: true,
            isLoading: false,
          });

          // Set authorization header for future requests
          api.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
        } catch (error) {
          set({ isLoading: false });
          throw error;
        }
      },

      register: async (data: RegisterData) => {
        set({ isLoading: true });

        try {
          const response = await api.post('/auth/register', data);

          // Registration successful, but user needs to verify OTP
          set({ isLoading: false });
          return response.data;
        } catch (error) {
          set({ isLoading: false });
          throw error;
        }
      },

      logout: () => {
        set({
          user: null,
          accessToken: null,
          refreshToken: null,
          isAuthenticated: false,
        });

        // Remove authorization header
        delete api.defaults.headers.common['Authorization'];
      },

      refreshAccessToken: async () => {
        const { refreshToken } = get();

        if (!refreshToken) {
          throw new Error('No refresh token available');
        }

        try {
          const response = await api.post('/auth/refresh', { refreshToken });

          const { accessToken, refreshToken: newRefreshToken, user } = response.data;

          set({
            user,
            accessToken,
            refreshToken: newRefreshToken,
            isAuthenticated: true,
          });

          // Update authorization header
          api.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
        } catch (error) {
          // Refresh failed, logout user
          get().logout();
          throw error;
        }
      },

      initializeAuth: () => {
        const { accessToken, refreshToken, refreshAccessToken } = get();

        if (accessToken && refreshToken) {
          // Set authorization header
          api.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;

          // Verify token is still valid by making a request
          api.get('/auth/me')
            .then(() => {
              set({ isAuthenticated: true });
            })
            .catch(async (error) => {
              if (error.response?.status === 401) {
                // Token expired, try to refresh
                try {
                  await refreshAccessToken();
                } catch {
                  // Refresh failed, logout
                  get().logout();
                }
              } else {
                get().logout();
              }
            });
        }
      },

      updateProfile: (data: Partial<User>) => {
        const { user } = get();

        if (user) {
          set({
            user: { ...user, ...data },
          });
        }
      },
    }),
    {
      name: 'pick-pick-auth',
      partialize: (state) => ({
        user: state.user,
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
