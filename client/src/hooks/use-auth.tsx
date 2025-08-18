import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { useLocation } from "wouter";
import { apiRequest } from "@/lib/queryClient";

interface User {
  id: string;
  username: string;
  name: string;
  role: string;
}

interface AuthContextType {
  users: User[] | null;
  isAuthenticated: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [users, setUsers] = useState<User[] | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [, setLocation] = useLocation();

  useEffect(() => {
    // Check for existing session
    const savedAuth = localStorage.getItem('financeapp_auth');
    if (savedAuth) {
      try {
        const { users: savedUsers, timestamp } = JSON.parse(savedAuth);
        // Check if session is less than 24 hours old
        if (Date.now() - timestamp < 24 * 60 * 60 * 1000) {
          setUsers(savedUsers);
          setIsAuthenticated(true);
        } else {
          localStorage.removeItem('financeapp_auth');
        }
      } catch (error) {
        localStorage.removeItem('financeapp_auth');
      }
    }
  }, []);

  const login = async (username: string, password: string) => {
    try {
      const response = await apiRequest('POST', '/api/auth/login', {
        username,
        password
      });
      
      const data = await response.json();
      
      if (data.success && data.users) {
        setUsers(data.users);
        setIsAuthenticated(true);
        
        // Save to localStorage with timestamp
        localStorage.setItem('financeapp_auth', JSON.stringify({
          users: data.users,
          timestamp: Date.now()
        }));
        
        setLocation('/');
      } else {
        throw new Error('Login failed');
      }
    } catch (error) {
      throw error;
    }
  };

  const logout = () => {
    setUsers(null);
    setIsAuthenticated(false);
    localStorage.removeItem('financeapp_auth');
    setLocation('/login');
  };

  return (
    <AuthContext.Provider value={{ users, isAuthenticated, login, logout }}>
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
