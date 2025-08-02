import { useState, useEffect } from 'react';
import { useColorScheme } from 'react-native';
import { lightTheme, darkTheme, AppTheme } from '../constants/theme';
import { storage, StorageKeys } from '../services/storage';

export const useTheme = () => {
  const systemColorScheme = useColorScheme();
  const [isDarkMode, setIsDarkMode] = useState<boolean>(systemColorScheme === 'dark');
  const [theme, setTheme] = useState<AppTheme>(isDarkMode ? darkTheme : lightTheme);

  useEffect(() => {
    loadThemePreference();
  }, []);

  const loadThemePreference = async () => {
    const savedTheme = await storage.getItem<string>(StorageKeys.THEME);
    if (savedTheme) {
      const isDark = savedTheme === 'dark';
      setIsDarkMode(isDark);
      setTheme(isDark ? darkTheme : lightTheme);
    } else {
      // Use system preference if no saved preference
      const isDark = systemColorScheme === 'dark';
      setIsDarkMode(isDark);
      setTheme(isDark ? darkTheme : lightTheme);
    }
  };

  const toggleTheme = async () => {
    const newIsDarkMode = !isDarkMode;
    setIsDarkMode(newIsDarkMode);
    setTheme(newIsDarkMode ? darkTheme : lightTheme);
    await storage.setItem(StorageKeys.THEME, newIsDarkMode ? 'dark' : 'light');
  };

  const setThemeMode = async (mode: 'light' | 'dark' | 'system') => {
    let newIsDarkMode: boolean;
    
    if (mode === 'system') {
      newIsDarkMode = systemColorScheme === 'dark';
    } else {
      newIsDarkMode = mode === 'dark';
    }
    
    setIsDarkMode(newIsDarkMode);
    setTheme(newIsDarkMode ? darkTheme : lightTheme);
    await storage.setItem(StorageKeys.THEME, mode);
  };

  return {
    theme,
    isDarkMode,
    toggleTheme,
    setThemeMode,
  };
}; 