import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Alert, Image } from 'react-native';
import { Text, Card, Button, useTheme, ProgressBar, IconButton, Chip } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../types/navigation';
import { storage, StorageKeys } from '../services/storage';

type NavigationProp = StackNavigationProp<RootStackParamList, 'KYCVerification'>;

interface KYCStep {
  id: string;
  title: string;
  description: string;
  status: 'pending' | 'completed' | 'failed';
  icon: string;
}

const KYCVerificationScreen: React.FC = () => {
  const theme = useTheme();
  const navigation = useNavigation<NavigationProp>();
  
  const [kycSteps, setKycSteps] = useState<KYCStep[]>([
    {
      id: 'aadhaar',
      title: 'Aadhaar Verification',
      description: 'Verify your identity using Aadhaar number',
      status: 'pending',
      icon: 'card-account-details',
    },
    {
      id: 'face',
      title: 'Face Verification',
      description: 'Take a photo for face matching',
      status: 'pending',
      icon: 'face-recognition',
    },
    {
      id: 'address',
      title: 'Address Verification',
      description: 'Verify your residential address',
      status: 'pending',
      icon: 'map-marker',
    },
    {
      id: 'documents',
      title: 'Document Upload',
      description: 'Upload supporting documents',
      status: 'pending',
      icon: 'file-document',
    },
  ]);

  const [currentStep, setCurrentStep] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleDigiLockerConnect = async () => {
    setIsProcessing(true);
    
    try {
      // Simulate DigiLocker API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Update step status
      setKycSteps(prev => prev.map(step => 
        step.id === 'aadhaar' ? { ...step, status: 'completed' } : step
      ));
      
      setCurrentStep(1);
      Alert.alert('Success', 'Aadhaar verification completed via DigiLocker!');
    } catch (error) {
      Alert.alert('Error', 'Failed to connect with DigiLocker. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleFaceVerification = async () => {
    setIsProcessing(true);
    
    try {
      // Simulate face verification
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      setKycSteps(prev => prev.map(step => 
        step.id === 'face' ? { ...step, status: 'completed' } : step
      ));
      
      setCurrentStep(2);
      Alert.alert('Success', 'Face verification completed successfully!');
    } catch (error) {
      Alert.alert('Error', 'Face verification failed. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleAddressVerification = async () => {
    setIsProcessing(true);
    
    try {
      // Simulate address verification
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      setKycSteps(prev => prev.map(step => 
        step.id === 'address' ? { ...step, status: 'completed' } : step
      ));
      
      setCurrentStep(3);
      Alert.alert('Success', 'Address verification completed!');
    } catch (error) {
      Alert.alert('Error', 'Address verification failed. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDocumentUpload = async () => {
    setIsProcessing(true);
    
    try {
      // Simulate document upload
      await new Promise(resolve => setTimeout(resolve, 2500));
      
      setKycSteps(prev => prev.map(step => 
        step.id === 'documents' ? { ...step, status: 'completed' } : step
      ));
      
      Alert.alert('Success', 'All documents uploaded successfully!');
    } catch (error) {
      Alert.alert('Error', 'Document upload failed. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCompleteKYC = async () => {
    try {
      await storage.setItem(StorageKeys.KYC_STATUS, 'verified');
      navigation.replace('GrievanceSupport');
    } catch (error) {
      console.error('Error saving KYC status:', error);
      Alert.alert('Error', 'Failed to save KYC status. Please try again.');
    }
  };

  const getStepIcon = (step: KYCStep) => {
    switch (step.status) {
      case 'completed':
        return 'check-circle';
      case 'failed':
        return 'close-circle';
      default:
        return step.icon;
    }
  };

  const getStepColor = (step: KYCStep) => {
    switch (step.status) {
      case 'completed':
        return theme.colors.success;
      case 'failed':
        return theme.colors.error;
      default:
        return theme.colors.onSurfaceVariant;
    }
  };

  const renderCurrentStep = () => {
    const step = kycSteps[currentStep];
    
    switch (step.id) {
      case 'aadhaar':
        return (
          <View style={styles.stepContent}>
            <Text variant="titleMedium" style={[styles.stepTitle, { color: theme.colors.onSurface }]}>
              Connect with DigiLocker
            </Text>
            <Text variant="bodyMedium" style={[styles.stepDescription, { color: theme.colors.onSurfaceVariant }]}>
              Securely verify your Aadhaar details using DigiLocker API
            </Text>
            <Card style={[styles.digilockerCard, { backgroundColor: theme.colors.surface }]}>
              <Card.Content>
                <Text variant="bodyMedium" style={[styles.digilockerText, { color: theme.colors.onSurface }]}>
                  🔐 DigiLocker Integration
                </Text>
                <Text variant="bodySmall" style={[styles.digilockerDescription, { color: theme.colors.onSurfaceVariant }]}>
                  • Secure government-verified identity
                  • No manual document upload required
                  • Instant verification process
                  • Data privacy guaranteed
                </Text>
              </Card.Content>
            </Card>
            <Button
              mode="contained"
              onPress={handleDigiLockerConnect}
              loading={isProcessing}
              disabled={isProcessing}
              style={styles.stepButton}
              icon="account-check"
            >
              Connect DigiLocker
            </Button>
          </View>
        );

      case 'face':
        return (
          <View style={styles.stepContent}>
            <Text variant="titleMedium" style={[styles.stepTitle, { color: theme.colors.onSurface }]}>
              Face Verification
            </Text>
            <Text variant="bodyMedium" style={[styles.stepDescription, { color: theme.colors.onSurfaceVariant }]}>
              Take a clear photo for face matching with your Aadhaar
            </Text>
            <View style={styles.faceVerificationContainer}>
              <IconButton
                icon="camera"
                size={60}
                style={[styles.cameraButton, { backgroundColor: theme.colors.primary }]}
                iconColor="white"
              />
              <Text variant="bodySmall" style={[styles.cameraText, { color: theme.colors.onSurfaceVariant }]}>
                Tap to take photo
              </Text>
            </View>
            <Button
              mode="contained"
              onPress={handleFaceVerification}
              loading={isProcessing}
              disabled={isProcessing}
              style={styles.stepButton}
              icon="face-recognition"
            >
              Verify Face
            </Button>
          </View>
        );

      case 'address':
        return (
          <View style={styles.stepContent}>
            <Text variant="titleMedium" style={[styles.stepTitle, { color: theme.colors.onSurface }]}>
              Address Verification
            </Text>
            <Text variant="bodyMedium" style={[styles.stepDescription, { color: theme.colors.onSurfaceVariant }]}>
              Verify your current residential address
            </Text>
            <Card style={[styles.addressCard, { backgroundColor: theme.colors.surface }]}>
              <Card.Content>
                <Text variant="bodyMedium" style={[styles.addressText, { color: theme.colors.onSurface }]}>
                  📍 Address from Aadhaar
                </Text>
                <Text variant="bodySmall" style={[styles.addressDetails, { color: theme.colors.onSurfaceVariant }]}>
                  House No. 123, Street Name
                  City, State - PIN Code
                </Text>
              </Card.Content>
            </Card>
            <Button
              mode="contained"
              onPress={handleAddressVerification}
              loading={isProcessing}
              disabled={isProcessing}
              style={styles.stepButton}
              icon="map-marker-check"
            >
              Verify Address
            </Button>
          </View>
        );

      case 'documents':
        return (
          <View style={styles.stepContent}>
            <Text variant="titleMedium" style={[styles.stepTitle, { color: theme.colors.onSurface }]}>
              Additional Documents
            </Text>
            <Text variant="bodyMedium" style={[styles.stepDescription, { color: theme.colors.onSurfaceVariant }]}>
              Upload any additional supporting documents
            </Text>
            <View style={styles.documentOptions}>
              <Button
                mode="outlined"
                icon="camera"
                style={styles.documentButton}
              >
                Take Photo
              </Button>
              <Button
                mode="outlined"
                icon="file"
                style={styles.documentButton}
              >
                Choose File
              </Button>
            </View>
            <Button
              mode="contained"
              onPress={handleDocumentUpload}
              loading={isProcessing}
              disabled={isProcessing}
              style={styles.stepButton}
              icon="upload"
            >
              Upload Documents
            </Button>
          </View>
        );

      default:
        return null;
    }
  };

  const completedSteps = kycSteps.filter(step => step.status === 'completed').length;
  const progress = completedSteps / kycSteps.length;

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={styles.header}>
        <Text variant="displaySmall" style={[styles.title, { color: theme.colors.primary }]}>
          🆔 KYC Verification
        </Text>
        <Text variant="bodyLarge" style={[styles.subtitle, { color: theme.colors.onSurface }]}>
          Complete your identity verification
        </Text>
        <ProgressBar progress={progress} style={styles.progressBar} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.stepsContainer}>
          {kycSteps.map((step, index) => (
            <Card
              key={step.id}
              style={[
                styles.stepCard,
                { backgroundColor: theme.colors.surface },
                currentStep === index && styles.activeStepCard
              ]}
            >
              <Card.Content style={styles.stepCardContent}>
                <IconButton
                  icon={getStepIcon(step)}
                  size={24}
                  iconColor={getStepColor(step)}
                />
                <View style={styles.stepInfo}>
                  <Text variant="titleSmall" style={[styles.stepCardTitle, { color: theme.colors.onSurface }]}>
                    {step.title}
                  </Text>
                  <Text variant="bodySmall" style={[styles.stepCardDescription, { color: theme.colors.onSurfaceVariant }]}>
                    {step.description}
                  </Text>
                </View>
                {step.status === 'completed' && (
                  <Chip mode="outlined" style={styles.completedChip}>
                    ✓
                  </Chip>
                )}
              </Card.Content>
            </Card>
          ))}
        </View>

        <Card style={[styles.currentStepCard, { backgroundColor: theme.colors.surface }]}>
          <Card.Content>
            {renderCurrentStep()}
          </Card.Content>
        </Card>
      </ScrollView>

      {completedSteps === kycSteps.length && (
        <View style={styles.footer}>
          <Button
            mode="contained"
            onPress={handleCompleteKYC}
            style={styles.completeButton}
            icon="check-circle"
          >
            Complete KYC Verification
          </Button>
        </View>
      )}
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
    marginBottom: 20,
    opacity: 0.8,
  },
  progressBar: {
    height: 8,
    borderRadius: 4,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  stepsContainer: {
    marginBottom: 20,
  },
  stepCard: {
    marginBottom: 10,
  },
  activeStepCard: {
    borderWidth: 2,
    borderColor: '#2196F3',
  },
  stepCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stepInfo: {
    flex: 1,
    marginLeft: 10,
  },
  stepCardTitle: {
    fontWeight: '600',
  },
  stepCardDescription: {
    marginTop: 2,
  },
  completedChip: {
    marginLeft: 10,
  },
  currentStepCard: {
    marginBottom: 20,
  },
  stepContent: {
    alignItems: 'center',
  },
  stepTitle: {
    marginBottom: 10,
    fontWeight: '600',
  },
  stepDescription: {
    textAlign: 'center',
    marginBottom: 20,
  },
  digilockerCard: {
    width: '100%',
    marginBottom: 20,
  },
  digilockerText: {
    fontWeight: '600',
    marginBottom: 10,
  },
  digilockerDescription: {
    lineHeight: 18,
  },
  stepButton: {
    marginTop: 10,
  },
  faceVerificationContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  cameraButton: {
    marginBottom: 10,
  },
  cameraText: {
    textAlign: 'center',
  },
  addressCard: {
    width: '100%',
    marginBottom: 20,
  },
  addressText: {
    fontWeight: '600',
    marginBottom: 10,
  },
  addressDetails: {
    lineHeight: 18,
  },
  documentOptions: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 20,
  },
  documentButton: {
    flex: 1,
  },
  footer: {
    padding: 20,
    paddingBottom: 30,
  },
  completeButton: {
    width: '100%',
  },
});

export default KYCVerificationScreen; 