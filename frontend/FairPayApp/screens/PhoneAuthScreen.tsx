import React, { useState } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { Text, TextInput, Button, Card, useTheme, Divider } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../types/navigation';
import { useAuth } from '../contexts/AuthContext';
import { apiService } from '../services/api';

type NavigationProp = StackNavigationProp<RootStackParamList, 'PhoneAuth'>;

const PhoneAuthScreen: React.FC = () => {
  const theme = useTheme();
  const navigation = useNavigation<NavigationProp>();
  const { login, googleSignIn } = useAuth();
  
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otp, setOtp] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isOtpSent, setIsOtpSent] = useState(false);

  const sendOTP = async () => {
    if (!phoneNumber || phoneNumber.length < 10) {
      Alert.alert('Error', 'Please enter a valid phone number');
      return;
    }

    setIsLoading(true);
    try {
      // Format phone number for API
      const formattedPhone = phoneNumber.startsWith('+') ? phoneNumber : `+91${phoneNumber}`;
      
      // Call backend API to send OTP
      const response = await apiService.sendOTP(formattedPhone);
      
      if (response.success) {
        setIsOtpSent(true);
        Alert.alert('Success', 'OTP sent successfully! Check your phone for the code.');
      } else {
        Alert.alert('Error', response.message || 'Failed to send OTP');
      }
    } catch (error) {
      console.error('Error sending OTP:', error);
      Alert.alert('Error', 'Failed to send OTP. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const verifyOTP = async () => {
    if (!otp || otp.length !== 6) {
      Alert.alert('Error', 'Please enter a valid 6-digit OTP');
      return;
    }

    setIsLoading(true);
    try {
      // Format phone number for API
      const formattedPhone = phoneNumber.startsWith('+') ? phoneNumber : `+91${phoneNumber}`;
      
      // Use auth context to login
      const success = await login(formattedPhone, otp);
      
      if (success) {
        // Navigation will be handled by the auth context
      } else {
        Alert.alert('Error', 'Invalid OTP. Please try again.');
      }
    } catch (error) {
      console.error('Error verifying OTP:', error);
      Alert.alert('Error', 'Failed to verify OTP. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const resendOTP = () => {
    setIsOtpSent(false);
    setOtp('');
    sendOTP();
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={styles.content}>
        <View style={styles.header}>
          <Text variant="displaySmall" style={[styles.title, { color: theme.colors.primary }]}>
            Phone Verification
          </Text>
          <Text variant="bodyLarge" style={[styles.subtitle, { color: theme.colors.onSurface }]}>
            Enter your phone number to receive an OTP
          </Text>
        </View>

        <Card style={[styles.card, { backgroundColor: theme.colors.surface }]}>
          <Card.Content style={styles.cardContent}>
            {!isOtpSent ? (
              <>
                <TextInput
                  label="Phone Number"
                  value={phoneNumber}
                  onChangeText={setPhoneNumber}
                  keyboardType="phone-pad"
                  style={styles.input}
                  mode="outlined"
                  placeholder="Enter your phone number"
                  left={<TextInput.Icon icon="phone" />}
                />
                <Button
                  mode="contained"
                  onPress={sendOTP}
                  loading={isLoading}
                  disabled={isLoading || !phoneNumber}
                  style={styles.button}
                >
                  Send OTP
                </Button>
                
                <Divider style={styles.divider} />
                
                <Button
                  mode="outlined"
                  onPress={googleSignIn}
                  disabled={isLoading}
                  style={styles.googleButton}
                  icon="google"
                >
                  Sign in with Google
                </Button>
              </>
            ) : (
              <>
                <Text variant="bodyMedium" style={[styles.phoneText, { color: theme.colors.onSurface }]}>
                  OTP sent to: {phoneNumber}
                </Text>
                <TextInput
                  label="Enter OTP"
                  value={otp}
                  onChangeText={setOtp}
                  keyboardType="number-pad"
                  style={styles.input}
                  mode="outlined"
                  placeholder="Enter 6-digit OTP"
                  maxLength={6}
                  left={<TextInput.Icon icon="lock" />}
                />
                <View style={styles.buttonRow}>
                  <Button
                    mode="contained"
                    onPress={verifyOTP}
                    loading={isLoading}
                    disabled={isLoading || !otp}
                    style={[styles.button, styles.verifyButton]}
                  >
                    Verify OTP
                  </Button>
                  <Button
                    mode="outlined"
                    onPress={resendOTP}
                    disabled={isLoading}
                    style={styles.button}
                  >
                    Resend
                  </Button>
                </View>
              </>
            )}
          </Card.Content>
        </Card>

        <View style={styles.footer}>
          <Text variant="bodySmall" style={[styles.footerText, { color: theme.colors.onSurfaceVariant }]}>
            By continuing, you agree to our Terms of Service and Privacy Policy
          </Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  title: {
    textAlign: 'center',
    marginBottom: 10,
    fontWeight: 'bold',
  },
  subtitle: {
    textAlign: 'center',
    opacity: 0.8,
  },
  card: {
    marginBottom: 20,
  },
  cardContent: {
    padding: 20,
  },
  input: {
    marginBottom: 20,
  },
  button: {
    marginTop: 10,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 10,
  },
  verifyButton: {
    flex: 1,
  },
  phoneText: {
    textAlign: 'center',
    marginBottom: 20,
    fontWeight: '600',
  },
  footer: {
    alignItems: 'center',
    marginTop: 20,
  },
  footerText: {
    textAlign: 'center',
    opacity: 0.7,
  },
  divider: {
    marginVertical: 20,
  },
  googleButton: {
    marginTop: 10,
  },
});

export default PhoneAuthScreen; 