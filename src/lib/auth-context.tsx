'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { Profile, UserRole } from '@/types';
import { DEMO_USERS } from './seed-data';

interface AuthContextType {
  user: Profile | null;
  role: UserRole | null;
  isLoading: boolean;
  login: (email: string, pass: string) => Promise<{ success: boolean; message?: string }>;
  logout: () => Promise<void>;
  register: (email: string, pass: string, fullName: string) => Promise<{ success: boolean; message?: string }>;
  updateProfile: (updates: { full_name?: string; avatar_url?: string; password?: string }) => Promise<{ success: boolean; message?: string }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const AUTH_STORAGE_KEY = 'ebook_current_user_v1';
const COOKIE_NAME = 'ebook_session_role';

// Helper to set cookie for middleware checking
function setRoleCookie(role: string | null) {
  if (typeof document === 'undefined') return;
  if (!role) {
    document.cookie = `${COOKIE_NAME}=; path=/; max-age=0; SameSite=Lax`;
  } else {
    // 7 days cookie
    document.cookie = `${COOKIE_NAME}=${role}; path=/; max-age=604800; SameSite=Lax`;
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<Profile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(AUTH_STORAGE_KEY);
      if (stored) {
        const parsed: Profile = JSON.parse(stored);
        setUser(parsed);
        setRoleCookie(parsed.role);
      }
    } catch (e) {
      console.error('Failed to parse user from localStorage', e);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const login = async (email: string, pass: string): Promise<{ success: boolean; message?: string }> => {
    setIsLoading(true);
    try {
      // Simulate network response
      await new Promise(r => setTimeout(r, 400));

      const cleanEmail = email.trim().toLowerCase();

      // Check admin credentials
      if (cleanEmail === 'admin@demo.com' && pass === 'Admin@123') {
        const adminUser = DEMO_USERS[0];
        setUser(adminUser);
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(adminUser));
        setRoleCookie(adminUser.role);
        return { success: true };
      }

      // Check demo user credentials
      if (cleanEmail === 'user@demo.com' && pass === 'User@123') {
        const standardUser = DEMO_USERS[1];
        setUser(standardUser);
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(standardUser));
        setRoleCookie(standardUser.role);
        return { success: true };
      }

      // Check custom registered users from localStorage
      let customUsers: Profile[] = [];
      try {
        const raw = localStorage.getItem('ebook_users_v1');
        if (raw) customUsers = JSON.parse(raw);
      } catch {}

      const found = customUsers.find(u => u.email.toLowerCase() === cleanEmail);
      if (found) {
        if (found.is_banned) {
          return { success: false, message: 'Tài khoản của bạn đã bị khóa bởi quản trị viên.' };
        }
        setUser(found);
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(found));
        setRoleCookie(found.role);
        return { success: true };
      }

      return { success: false, message: 'Email hoặc mật khẩu không chính xác.' };
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    setUser(null);
    localStorage.removeItem(AUTH_STORAGE_KEY);
    setRoleCookie(null);
  };

  const register = async (email: string, pass: string, fullName: string): Promise<{ success: boolean; message?: string }> => {
    setIsLoading(true);
    try {
      await new Promise(r => setTimeout(r, 400));
      const cleanEmail = email.trim().toLowerCase();

      if (pass.length < 6) {
        return { success: false, message: 'Mật khẩu phải từ 6 ký tự trở lên' };
      }

      let customUsers: Profile[] = [...DEMO_USERS];
      try {
        const raw = localStorage.getItem('ebook_users_v1');
        if (raw) customUsers = JSON.parse(raw);
      } catch {}

      if (customUsers.some(u => u.email.toLowerCase() === cleanEmail)) {
        return { success: false, message: 'Email này đã được đăng ký tài khoản.' };
      }

      const newUser: Profile = {
        id: 'usr-' + Date.now(),
        email: cleanEmail,
        full_name: fullName.trim() || cleanEmail.split('@')[0],
        avatar_url: `https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150`,
        role: 'user',
        is_banned: false,
        created_at: new Date().toISOString(),
      };

      customUsers.push(newUser);
      localStorage.setItem('ebook_users_v1', JSON.stringify(customUsers));

      // Auto login
      setUser(newUser);
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(newUser));
      setRoleCookie(newUser.role);

      return { success: true };
    } finally {
      setIsLoading(false);
    }
  };

  const updateProfile = async (updates: { full_name?: string; avatar_url?: string; password?: string }) => {
    if (!user) return { success: false, message: 'Chưa đăng nhập' };

    const updatedUser: Profile = {
      ...user,
      full_name: updates.full_name?.trim() || user.full_name,
      avatar_url: updates.avatar_url?.trim() || user.avatar_url,
    };

    setUser(updatedUser);
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(updatedUser));

    // Update in users list
    try {
      const raw = localStorage.getItem('ebook_users_v1');
      if (raw) {
        let usersList: Profile[] = JSON.parse(raw);
        const idx = usersList.findIndex(u => u.id === user.id);
        if (idx >= 0) {
          usersList[idx] = updatedUser;
          localStorage.setItem('ebook_users_v1', JSON.stringify(usersList));
        }
      }
    } catch {}

    return { success: true };
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        role: user?.role || null,
        isLoading,
        login,
        logout,
        register,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
