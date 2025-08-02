import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { Provider as PaperProvider } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { View, ActivityIndicator } from 'react-native';

// Import contexts
import { ThemeProvider, useTheme } from './contexts/ThemeContext';
import { AuthProvider, useAuth } from './contexts/AuthContext';

// Import screens
import LanguageSelectionScreen from './screens/LanguageSelectionScreen';
import PhoneAuthScreen from './screens/PhoneAuthScreen';
import ProfileCreationScreen from './screens/ProfileCreationScreen';
import MainNavigator from './navigation/MainNavigator';

// Import theme and types
import { lightTheme, darkTheme } from './constants/theme';
import { RootStackParamList } from './types/navigation';

const Stack = createStackNavigator<RootStackParamList>();

function AppContent() {
  const { theme, isDarkMode } = useTheme();
  const { isAuthenticated, isLoading, user } = useAuth();

  // Show loading screen while checking auth status
  if (isLoading) {
    return (
      <SafeAreaProvider>
        <PaperProvider theme={theme}>
          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
            <ActivityIndicator size="large" />
          </View>
        </PaperProvider>
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <PaperProvider theme={theme}>
        <NavigationContainer>
          <Stack.Navigator
            screenOptions={{
              headerShown: false,
              cardStyle: { backgroundColor: theme.colors.background },
            }}
          >
            {!isAuthenticated ? (
              // Auth screens
              <>
                <Stack.Screen 
                  name="LanguageSelection" 
                  component={LanguageSelectionScreen}
                  options={{ gestureEnabled: false }}
                />
                <Stack.Screen 
                  name="PhoneAuth" 
                  component={PhoneAuthScreen}
                  options={{ gestureEnabled: false }}
                />
                <Stack.Screen 
                  name="ProfileCreation" 
                  component={ProfileCreationScreen}
                  options={{ gestureEnabled: false }}
                />
              </>
            ) : (
              // Main app screens
              <Stack.Screen 
                name="MainApp" 
                component={MainNavigator}
                options={{ gestureEnabled: false }}
              />
            )}
          </Stack.Navigator>
        </NavigationContainer>
      </PaperProvider>
    </SafeAreaProvider>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </ThemeProvider>
  );
}
