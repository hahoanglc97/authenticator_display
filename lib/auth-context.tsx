"use client";
import React, { createContext, useContext, useState, useEffect } from 'react';

interface AuthContextType {
  isAuthenticated: boolean;
  login: (email: string, password: string) => boolean;
  logout: () => void;
  user: { email: string } | null;
  isLoading: boolean;
  sessionTimeRemaining: number;
  refreshSession: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Fixed account credentials
const FIXED_CREDENTIALS = {
  email: "admin@gmail.com",
  password: "admin"
};

// Session configuration
const SESSION_DURATION = 30 * 60 * 1000; // 30 minutes
const WARNING_THRESHOLD = 5 * 60 * 1000; // Show warning 5 minutes before expiry

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState<{ email: string } | null>(null);
  const [sessionTimeRemaining, setSessionTimeRemaining] = useState(0);

  // Check if session is valid
  const isSessionValid = (authData: any): boolean => {
    if (!authData.timestamp) return false;
    const now = Date.now();
    const sessionAge = now - authData.timestamp;
    return sessionAge < SESSION_DURATION;
  };

  // Calculate remaining session time
  const calculateTimeRemaining = (timestamp: number): number => {
    const now = Date.now();
    const elapsed = now - timestamp;
    const remaining = SESSION_DURATION - elapsed;
    return Math.max(0, remaining);
  };

  // Check if user is already logged in on mount
  useEffect(() => {
    setIsLoading(true);
    const stored = localStorage.getItem('nurui_auth');
    
    if (stored) {
      try {
        const authData = JSON.parse(stored);
        
        if (isSessionValid(authData)) {
          setIsAuthenticated(true);
          setUser(authData.user);
          setSessionTimeRemaining(calculateTimeRemaining(authData.timestamp));
        } else {
          // Session expired, clean up
          localStorage.removeItem('nurui_auth');
          console.log('Session expired, please login again');
        }
      } catch (error) {
        console.error('Error parsing auth data:', error);
        localStorage.removeItem('nurui_auth');
      }
    }
    
    setIsLoading(false);
  }, []);

  // Session timer - update remaining time every second
  useEffect(() => {
    if (!isAuthenticated) return;

    const interval = setInterval(() => {
      const stored = localStorage.getItem('nurui_auth');
      if (stored) {
        try {
          const authData = JSON.parse(stored);
          const remaining = calculateTimeRemaining(authData.timestamp);
          
          if (remaining <= 0) {
            // Session expired
            logout();
            alert('Your session has expired. Please login again.');
          } else {
            setSessionTimeRemaining(remaining);
            
            // Show warning when session is about to expire
            if (remaining <= WARNING_THRESHOLD && remaining > WARNING_THRESHOLD - 1000) {
              console.warn(`Session will expire in ${Math.ceil(remaining / 60000)} minutes`);
            }
          }
        } catch (error) {
          console.error('Error checking session:', error);
          logout();
        }
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [isAuthenticated]);

  const login = (email: string, password: string): boolean => {
    if (email === FIXED_CREDENTIALS.email && password === FIXED_CREDENTIALS.password) {
      const authData = { 
        user: { email }, 
        timestamp: Date.now(),
        sessionId: Math.random().toString(36).substr(2, 9) // Simple session ID
      };
      localStorage.setItem('nurui_auth', JSON.stringify(authData));
      setIsAuthenticated(true);
      setUser({ email });
      setSessionTimeRemaining(SESSION_DURATION);
      console.log('Login successful, session duration:', SESSION_DURATION / 60000, 'minutes');
      return true;
    }
    return false;
  };

  const logout = () => {
    localStorage.removeItem('nurui_auth');
    setIsAuthenticated(false);
    setUser(null);
    setSessionTimeRemaining(0);
    console.log('Logged out successfully');
  };

  // Refresh/extend current session
  const refreshSession = () => {
    if (isAuthenticated && user) {
      const authData = { 
        user, 
        timestamp: Date.now(),
        sessionId: Math.random().toString(36).substr(2, 9)
      };
      localStorage.setItem('nurui_auth', JSON.stringify(authData));
      setSessionTimeRemaining(SESSION_DURATION);
      console.log('Session refreshed');
    }
  };

  return (
    <AuthContext.Provider value={{ 
      isAuthenticated, 
      login, 
      logout, 
      user, 
      isLoading, 
      sessionTimeRemaining, 
      refreshSession 
    }}>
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
