import React, { createContext, useContext, useState, useEffect } from 'react';
import { api, clearAuthTokens, getRefreshToken } from '../api/apiClient';

export interface User {
  id: string;
  email: string;
  name: string;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (user: User) => void;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
  showAuthPrompt: boolean;
  promptAuthModal: (featureName?: string) => void;
  closeAuthModal: () => void;
  featureAttempted: string | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showAuthPrompt, setShowAuthPrompt] = useState(false);
  const [featureAttempted, setFeatureAttempted] = useState<string | null>(null);

  const checkAuth = async () => {
    try {
      const res = await api.get('/auth/me');
      setUser(res.data.user);
    } catch {
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    checkAuth();

    const handleSessionExpired = () => {
      clearAuthTokens();
      setUser(null);
    };

    window.addEventListener('serene:session-expired', handleSessionExpired);
    return () => window.removeEventListener('serene:session-expired', handleSessionExpired);
  }, []);

  const login = (newUser: User) => {
    setUser(newUser);
    setShowAuthPrompt(false);
    setFeatureAttempted(null);
  };

  const logout = async () => {
    try {
      const refreshToken = getRefreshToken();
      await api.post('/auth/logout', { refreshToken });
    } catch {
      // Ignore network errors on logout
    } finally {
      clearAuthTokens();
      setUser(null);
    }
  };

  const promptAuthModal = (featureName?: string) => {
    setFeatureAttempted(featureName || 'this gentle space');
    setShowAuthPrompt(true);
  };

  const closeAuthModal = () => {
    setShowAuthPrompt(false);
    setFeatureAttempted(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        login,
        logout,
        checkAuth,
        showAuthPrompt,
        promptAuthModal,
        closeAuthModal,
        featureAttempted
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
