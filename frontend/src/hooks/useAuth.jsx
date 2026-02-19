import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authService } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    initializeAuth();
  }, []);

  const initializeAuth = useCallback(() => {
    try {
      const storedUser = authService.getUser();
      if (storedUser) {
        setUser(storedUser);
        setIsAuthenticated(true);
      }
    } catch (error) {
      console.error('Error initializing auth:', error);
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    } finally {
      setLoading(false);
    }
  }, []);

  const login = useCallback(async (email, password) => {
    try {
      const response = await authService.login(email, password);
      const userData = response.data?.data?.user || null;
      if (userData) {
        localStorage.setItem('user', JSON.stringify(userData));
      }
      setUser(userData);
      setIsAuthenticated(true);
      return response.data;
    } catch (error) {
      if (error.code === 'NETWORK_ERROR' || error.message?.includes('Network Error')) {
        throw new Error('Сервер недоступний. Спробуйте пізніше.');
      }
      throw error;
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      localStorage.removeItem('user');
      setUser(null);
      setIsAuthenticated(false);
    }
  }, []);

  const register = useCallback(async (name, email, password, role, facultyId, groupName) => {
    try {
      const response = await authService.register(name, email, password, role, facultyId, groupName);
      const userData = response.data?.data?.user || null;
      if (userData) {
        localStorage.setItem('user', JSON.stringify(userData));
      }
      setUser(userData);
      setIsAuthenticated(true);
      return response.data;
    } catch (error) {
      throw error;
    }
  }, []);

  const isAdmin = useCallback(() => user?.role === 'admin', [user]);
  const isTeacher = useCallback(() => user?.role === 'teacher', [user]);
  const isStudent = useCallback(() => user?.role === 'student', [user]);

  const value = {
    user,
    loading,
    isAuthenticated,
    login,
    logout,
    register,
    isAdmin,
    isTeacher,
    isStudent
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
