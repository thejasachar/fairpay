import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { Text, Card, Button, useTheme, ProgressBar, IconButton } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../types/navigation';
import { storage, StorageKeys } from '../services/storage';

type NavigationProp = StackNavigationProp<RootStackParamList, 'ContractConsent'>;

const ContractConsentScreen: React.FC = () => {
  const theme = useTheme();
  const navigation = useNavigation<NavigationProp>();
  
  const [isPlaying, setIsPlaying] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [hasAccepted, setHasAccepted] = useState(false);
  const [audioProgress, setAudioProgress] = useState(0);

  const contractTerms = `
    FAIRPAY WORKER AGREEMENT

    1. SERVICE PROVISION
    You agree to provide services as a worker through the FairPay platform in accordance with the job requirements and company policies.

    2. PAYMENT TERMS
    - Payment will be processed weekly or upon job completion
    - Minimum wage compliance as per local regulations
    - Overtime compensation for hours worked beyond standard schedule
    - Payment protection through FairPay's secure payment system

    3. WORKPLACE SAFETY
    - You have the right to a safe working environment
    - Report any safety concerns immediately
    - Refuse unsafe work without penalty
    - Access to safety equipment and training

    4. NON-DISCRIMINATION
    - Equal opportunity regardless of caste, religion, gender, or background
    - Zero tolerance for harassment or discrimination
    - Fair treatment in all workplace interactions

    5. GRIEVANCE REDRESSAL
    - 24/7 support through the app
    - Voice-based complaint filing
    - Escalation to labor authorities if needed
    - Protection against retaliation

    6. DATA PRIVACY
    - Your personal information is protected
    - Location data used only for job matching
    - Voice recordings stored securely
    - Right to data deletion upon request

    7. TERMINATION
    - 30-day notice for contract termination
    - Immediate termination for safety violations
    - Exit interview and feedback collection

    By accepting this agreement, you acknowledge that you have read, understood, and agree to these terms and conditions.
  `;

  const handlePlayAudio = () => {
    setIsPlaying(true);
    // Simulate audio playback progress
    const interval = setInterval(() => {
      setAudioProgress(prev => {
        if (prev >= 1) {
          setIsPlaying(false);
          clearInterval(interval);
          return 0;
        }
        return prev + 0.01;
      });
    }, 100);
  };

  const handleStopAudio = () => {
    setIsPlaying(false);
    setAudioProgress(0);
  };

  const handleStartRecording = () => {
    setIsRecording(true);
    Alert.alert('Recording', 'Please say "I accept" to confirm your agreement');
    
    // Simulate recording for 5 seconds
    setTimeout(() => {
      setIsRecording(false);
      handleVoiceAcceptance();
    }, 5000);
  };

  const handleVoiceAcceptance = () => {
    // In a real app, you would process the voice input here
    // For demo purposes, we'll simulate successful acceptance
    setHasAccepted(true);
    Alert.alert('Success', 'Voice acceptance recorded! You have agreed to the terms.');
  };

  const handleAccept = async () => {
    try {
      await storage.setItem(StorageKeys.CONTRACT_ACCEPTED, true);
      navigation.replace('KYCVerification');
    } catch (error) {
      console.error('Error saving contract acceptance:', error);
      Alert.alert('Error', 'Failed to save acceptance. Please try again.');
    }
  };

  const handleDecline = () => {
    Alert.alert(
      'Decline Agreement',
      'You must accept the terms to continue using FairPay. Would you like to review the terms again?',
      [
        { text: 'Review Again', style: 'cancel' },
        { text: 'Exit App', onPress: () => {
          // In a real app, you might want to exit the app or go back to language selection
          navigation.navigate('LanguageSelection');
        }},
      ]
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={styles.header}>
        <Text variant="displaySmall" style={[styles.title, { color: theme.colors.primary }]}>
          📋 Contract & Consent
        </Text>
        <Text variant="bodyLarge" style={[styles.subtitle, { color: theme.colors.onSurface }]}>
          Please read and accept the FairPay Worker Agreement
        </Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <Card style={[styles.card, { backgroundColor: theme.colors.surface }]}>
          <Card.Content>
            <View style={styles.audioSection}>
              <Text variant="titleMedium" style={[styles.sectionTitle, { color: theme.colors.onSurface }]}>
                🔊 Listen to Terms (Audio)
              </Text>
              <View style={styles.audioControls}>
                <IconButton
                  icon={isPlaying ? "stop" : "play"}
                  size={30}
                  onPress={isPlaying ? handleStopAudio : handlePlayAudio}
                  style={[styles.audioButton, { backgroundColor: theme.colors.primary }]}
                  iconColor="white"
                />
                {isPlaying && (
                  <ProgressBar progress={audioProgress} style={styles.progressBar} />
                )}
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.textSection}>
              <Text variant="titleMedium" style={[styles.sectionTitle, { color: theme.colors.onSurface }]}>
                📖 Read Terms (Text)
              </Text>
              <ScrollView style={styles.termsContainer}>
                <Text variant="bodyMedium" style={[styles.termsText, { color: theme.colors.onSurface }]}>
                  {contractTerms}
                </Text>
              </ScrollView>
            </View>

            <View style={styles.divider} />

            <View style={styles.voiceSection}>
              <Text variant="titleMedium" style={[styles.sectionTitle, { color: theme.colors.onSurface }]}>
                🎤 Voice Acceptance
              </Text>
              <Text variant="bodySmall" style={[styles.voiceInstructions, { color: theme.colors.onSurfaceVariant }]}>
                Tap the microphone and say "I accept" to agree to the terms
              </Text>
              <View style={styles.voiceControls}>
                <IconButton
                  icon={isRecording ? "stop" : "microphone"}
                  size={40}
                  onPress={handleStartRecording}
                  disabled={isRecording}
                  style={[
                    styles.voiceButton,
                    { 
                      backgroundColor: isRecording ? theme.colors.error : theme.colors.secondary,
                    }
                  ]}
                  iconColor="white"
                />
                {isRecording && (
                  <Text variant="bodySmall" style={[styles.recordingText, { color: theme.colors.error }]}>
                    Recording... Say "I accept"
                  </Text>
                )}
                {hasAccepted && (
                  <Text variant="bodySmall" style={[styles.acceptedText, { color: theme.colors.success }]}>
                    ✅ Voice acceptance recorded
                  </Text>
                )}
              </View>
            </View>
          </Card.Content>
        </Card>
      </ScrollView>

      <View style={styles.footer}>
        <View style={styles.buttonRow}>
          <Button
            mode="outlined"
            onPress={handleDecline}
            style={styles.button}
            textColor={theme.colors.error}
          >
            Decline
          </Button>
          <Button
            mode="contained"
            onPress={handleAccept}
            disabled={!hasAccepted}
            style={[styles.button, styles.acceptButton]}
          >
            Accept & Continue
          </Button>
        </View>
        <Text variant="bodySmall" style={[styles.footerText, { color: theme.colors.onSurfaceVariant }]}>
          By accepting, you agree to the terms and conditions of the FairPay Worker Agreement
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: 20,
    paddingTop: 40,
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
  content: {
    flex: 1,
    padding: 20,
  },
  card: {
    marginBottom: 20,
  },
  audioSection: {
    marginBottom: 20,
  },
  sectionTitle: {
    marginBottom: 15,
    fontWeight: '600',
  },
  audioControls: {
    alignItems: 'center',
  },
  audioButton: {
    marginBottom: 10,
  },
  progressBar: {
    width: '100%',
    height: 4,
  },
  divider: {
    height: 1,
    backgroundColor: '#E0E0E0',
    marginVertical: 20,
  },
  textSection: {
    marginBottom: 20,
  },
  termsContainer: {
    maxHeight: 200,
  },
  termsText: {
    lineHeight: 20,
  },
  voiceSection: {
    marginBottom: 20,
  },
  voiceInstructions: {
    marginBottom: 15,
    textAlign: 'center',
  },
  voiceControls: {
    alignItems: 'center',
  },
  voiceButton: {
    marginBottom: 10,
  },
  recordingText: {
    fontWeight: '600',
  },
  acceptedText: {
    fontWeight: '600',
  },
  footer: {
    padding: 20,
    paddingBottom: 30,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 15,
  },
  button: {
    flex: 1,
  },
  acceptButton: {
    flex: 2,
  },
  footerText: {
    textAlign: 'center',
    opacity: 0.7,
  },
});

export default ContractConsentScreen; 