import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as AuthSession from 'expo-auth-session';
import * as Crypto from 'expo-crypto';
import * as WebBrowser from 'expo-web-browser';
import { apiService } from '../services/api';
import { storage } from '../services/storage';
import { StorageKeys } from '../services/storage';

// Complete the auth session
WebBrowser.maybeCompleteAuthSession();

interface User {
  _id: string;
  name: string;
  phoneNumber?: string;
  email?: string;
  language: string;
  isVerified: boolean;
  kycStatus: string;
  walletBalance: number;
  referralCode: string;
  skills: string[];
  jobPreferences: string[];
  availability: string;
  profileCompletion: number;
  googleId?: string;
  photoUrl?: string;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (phoneNumber: string, otp: string) => Promise<boolean>;
  googleSignIn: () => Promise<boolean>;
  logout: () => Promise<void>;
  checkAuthStatus: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Google OAuth configuration
  const discovery = {
    authorizationEndpoint: 'https://accounts.google.com/o/oauth2/v2/auth',
    tokenEndpoint: 'https://oauth2.googleapis.com/token',
    revocationEndpoint: 'https://oauth2.googleapis.com/revoke',
  };

  const [request, response, promptAsync] = AuthSession.useAuthRequest(
    {
      clientId: process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID || 'YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com',
      scopes: ['openid', 'profile', 'email'],
      redirectUri: AuthSession.makeRedirectUri({
        scheme: 'fairpay'
      }),
      responseType: AuthSession.ResponseType.IdToken,
    },
    discovery
  );

  // Check authentication status on app start
  useEffect(() => {
    checkAuthStatus();
  }, []);

  // Handle Google Sign-In response
  useEffect(() => {
    if (response?.type === 'success') {
      const { id_token } = response.params;
      handleGoogleSignIn(id_token);
    }
  }, [response]);

  const handleGoogleSignIn = async (idToken: string) => {
    try {
      setIsLoading(true);
      
      const response = await apiService.googleSignIn(idToken);
      
      if (response.success && response.data) {
        const { user, tokens } = response.data;
        
        // Save user data and token
        await storage.setItem(StorageKeys.USER_DATA, JSON.stringify(user));
        await storage.setItem(StorageKeys.AUTH_TOKEN, tokens.accessToken);
        
        // Ensure user object has all required properties
        const userWithDefaults: User = {
          _id: user._id,
          name: user.name || 'User',
          phoneNumber: user.phoneNumber,
          email: user.email,
          language: (user as any).language || 'en',
          isVerified: (user as any).isVerified || false,
          kycStatus: (user as any).kycStatus || 'pending',
          walletBalance: (user as any).walletBalance || 0,
          referralCode: (user as any).referralCode || '',
          skills: (user as any).skills || [],
          jobPreferences: (user as any).jobPreferences || [],
          availability: (user as any).availability || 'full-time',
          profileCompletion: (user as any).profileCompletion || 0,
          googleId: (user as any).googleId,
          photoUrl: (user as any).photoUrl
        };
        
        setUser(userWithDefaults);
        return true;
      } else {
        console.error('Google Sign-In failed:', response.message);
        return false;
      }
    } catch (error) {
      console.error('Google Sign-In error:', error);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const checkAuthStatus = async () => {
    try {
      setIsLoading(true);
      
      // Check if we have a stored token
      const token = await storage.getItem<string>(StorageKeys.AUTH_TOKEN);
      const userData = await storage.getItem<string>(StorageKeys.USER_DATA);
      
      if (token && userData) {
        // Verify token with backend
        const user = JSON.parse(userData);
        // Ensure user object has all required properties
        const userWithDefaults: User = {
          _id: user._id,
          name: user.name || 'User',
          phoneNumber: user.phoneNumber,
          email: user.email,
          language: user.language || 'en',
          isVerified: user.isVerified || false,
          kycStatus: user.kycStatus || 'pending',
          walletBalance: user.walletBalance || 0,
          referralCode: user.referralCode || '',
          skills: user.skills || [],
          jobPreferences: user.jobPreferences || [],
          availability: user.availability || 'full-time',
          profileCompletion: user.profileCompletion || 0,
          googleId: user.googleId,
          photoUrl: user.photoUrl
        };
        setUser(userWithDefaults);
      }
    } catch (error) {
      console.error('Auth status check error:', error);
      // Clear invalid data
      await storage.removeItem(StorageKeys.AUTH_TOKEN);
      await storage.removeItem(StorageKeys.USER_DATA);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (phoneNumber: string, otp: string): Promise<boolean> => {
    try {
      setIsLoading(true);
      
      const response = await apiService.verifyOTP(phoneNumber, otp);
      
      if (response.success && response.data) {
        const { user, tokens } = response.data;
        
        // Save user data and token
        await storage.setItem(StorageKeys.USER_DATA, JSON.stringify(user));
        await storage.setItem(StorageKeys.AUTH_TOKEN, tokens.accessToken);
        
        // Ensure user object has all required properties
        const userWithDefaults: User = {
          _id: user._id,
          name: user.name || 'User',
          phoneNumber: user.phoneNumber,
          email: user.email,
          language: (user as any).language || 'en',
          isVerified: (user as any).isVerified || false,
          kycStatus: (user as any).kycStatus || 'pending',
          walletBalance: (user as any).walletBalance || 0,
          referralCode: (user as any).referralCode || '',
          skills: (user as any).skills || [],
          jobPreferences: (user as any).jobPreferences || [],
          availability: (user as any).availability || 'full-time',
          profileCompletion: (user as any).profileCompletion || 0,
          googleId: (user as any).googleId,
          photoUrl: (user as any).photoUrl
        };
        
        setUser(userWithDefaults);
        return true;
      } else {
        console.error('Login failed:', response.message);
        return false;
      }
    } catch (error) {
      console.error('Login error:', error);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const googleSignIn = async (): Promise<boolean> => {
    try {
      const result = await promptAsync();
      return result.type === 'success';
    } catch (error) {
      console.error('Google Sign-In prompt error:', error);
      return false;
    }
  };

  const logout = async () => {
    try {
      // Call logout endpoint
      await apiService.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      // Clear local data
      await storage.removeItem(StorageKeys.AUTH_TOKEN);
      await storage.removeItem(StorageKeys.USER_DATA);
      setUser(null);
    }
  };

  const value: AuthContextType = {
    user,
    isLoading,
    isAuthenticated: !!user,
    login,
    googleSignIn,
    logout,
    checkAuthStatus,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}; 