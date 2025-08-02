import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { Text, TextInput, Button, Card, ProgressBar, Chip, useTheme } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../types/navigation';
import { storage, StorageKeys } from '../services/storage';
import { useAuth } from '../contexts/AuthContext';
import RNPickerSelect from 'react-native-picker-select';

type NavigationProp = StackNavigationProp<RootStackParamList, 'ProfileCreation'>;

interface ProfileData {
  name: string;
  skills: string[];
  jobType: string;
  location: string;
  availability: string;
  experience: string;
  education: string;
}

const ProfileCreationScreen: React.FC = () => {
  const theme = useTheme();
  const navigation = useNavigation<NavigationProp>();
  const { user } = useAuth();
  
  const [currentStep, setCurrentStep] = useState(0);
  const [profileData, setProfileData] = useState<ProfileData>({
    name: '',
    skills: [],
    jobType: '',
    location: '',
    availability: '',
    experience: '',
    education: '',
  });

  // Check if user already has a complete profile
  useEffect(() => {
    if (user && user.profileCompletion >= 80) {
      // User has a complete profile, navigate to main app
      navigation.replace('MainApp');
    }
  }, [user, navigation]);

  const steps = [
    { title: 'Basic Info', key: 'basic' },
    { title: 'Skills', key: 'skills' },
    { title: 'Job Preferences', key: 'preferences' },
    { title: 'Location & Availability', key: 'location' },
    { title: 'Experience & Education', key: 'experience' },
  ];

  const jobTypes = [
    { label: 'Full-time', value: 'full-time' },
    { label: 'Part-time', value: 'part-time' },
    { label: 'Contract', value: 'contract' },
    { label: 'Freelance', value: 'freelance' },
    { label: 'Temporary', value: 'temporary' },
  ];

  const availabilityOptions = [
    { label: 'Immediately Available', value: 'immediate' },
    { label: 'Available in 1 week', value: '1-week' },
    { label: 'Available in 2 weeks', value: '2-weeks' },
    { label: 'Available in 1 month', value: '1-month' },
    { label: 'Flexible', value: 'flexible' },
  ];

  const skillOptions = [
    'Construction', 'Plumbing', 'Electrical', 'Carpentry', 'Painting',
    'Cleaning', 'Cooking', 'Driving', 'Gardening', 'Welding',
    'Machinery Operation', 'Quality Control', 'Supervision', 'Teaching',
    'Healthcare', 'Retail', 'Customer Service', 'Data Entry', 'IT Support'
  ];

  const progress = (currentStep + 1) / steps.length;

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      handleSubmit();
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = async () => {
    try {
      await storage.setItem(StorageKeys.USER_PROFILE, profileData);
      navigation.replace('MainApp');
    } catch (error) {
      console.error('Error saving profile:', error);
      Alert.alert('Error', 'Failed to save profile. Please try again.');
    }
  };

  const toggleSkill = (skill: string) => {
    setProfileData(prev => ({
      ...prev,
      skills: prev.skills.includes(skill)
        ? prev.skills.filter(s => s !== skill)
        : [...prev.skills, skill]
    }));
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 0: // Basic Info
        return (
          <View>
            <TextInput
              label="Full Name"
              value={profileData.name}
              onChangeText={(text) => setProfileData(prev => ({ ...prev, name: text }))}
              style={styles.input}
              mode="outlined"
              placeholder="Enter your full name"
              left={<TextInput.Icon icon="account" />}
            />
          </View>
        );

      case 1: // Skills
        return (
          <View>
            <Text variant="bodyMedium" style={[styles.sectionTitle, { color: theme.colors.onSurface }]}>
              Select your skills (tap to select/deselect)
            </Text>
            <View style={styles.skillsContainer}>
              {skillOptions.map((skill) => (
                <Chip
                  key={skill}
                  selected={profileData.skills.includes(skill)}
                  onPress={() => toggleSkill(skill)}
                  style={styles.skillChip}
                  mode="outlined"
                >
                  {skill}
                </Chip>
              ))}
            </View>
          </View>
        );

      case 2: // Job Preferences
        return (
          <View>
            <Text variant="bodyMedium" style={[styles.sectionTitle, { color: theme.colors.onSurface }]}>
              Preferred Job Type
            </Text>
            <RNPickerSelect
              value={profileData.jobType}
              onValueChange={(value) => setProfileData(prev => ({ ...prev, jobType: value }))}
              items={jobTypes}
              style={pickerSelectStyles}
              placeholder={{ label: 'Select job type', value: null }}
            />
          </View>
        );

      case 3: // Location & Availability
        return (
          <View>
            <TextInput
              label="Location"
              value={profileData.location}
              onChangeText={(text) => setProfileData(prev => ({ ...prev, location: text }))}
              style={styles.input}
              mode="outlined"
              placeholder="Enter your city/location"
              left={<TextInput.Icon icon="map-marker" />}
            />
            <Text variant="bodyMedium" style={[styles.sectionTitle, { color: theme.colors.onSurface }]}>
              Availability
            </Text>
            <RNPickerSelect
              value={profileData.availability}
              onValueChange={(value) => setProfileData(prev => ({ ...prev, availability: value }))}
              items={availabilityOptions}
              style={pickerSelectStyles}
              placeholder={{ label: 'Select availability', value: null }}
            />
          </View>
        );

      case 4: // Experience & Education
        return (
          <View>
            <TextInput
              label="Years of Experience"
              value={profileData.experience}
              onChangeText={(text) => setProfileData(prev => ({ ...prev, experience: text }))}
              style={styles.input}
              mode="outlined"
              placeholder="e.g., 5 years"
              left={<TextInput.Icon icon="briefcase" />}
            />
            <TextInput
              label="Education"
              value={profileData.education}
              onChangeText={(text) => setProfileData(prev => ({ ...prev, education: text }))}
              style={styles.input}
              mode="outlined"
              placeholder="e.g., High School, Diploma, Degree"
              left={<TextInput.Icon icon="school" />}
            />
          </View>
        );

      default:
        return null;
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={styles.header}>
        <Text variant="displaySmall" style={[styles.title, { color: theme.colors.primary }]}>
          Create Your Profile
        </Text>
        <Text variant="bodyLarge" style={[styles.subtitle, { color: theme.colors.onSurface }]}>
          Step {currentStep + 1} of {steps.length}: {steps[currentStep].title}
        </Text>
        <ProgressBar progress={progress} style={styles.progressBar} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <Card style={[styles.card, { backgroundColor: theme.colors.surface }]}>
          <Card.Content style={styles.cardContent}>
            {renderStepContent()}
          </Card.Content>
        </Card>
      </ScrollView>

      <View style={styles.footer}>
        <View style={styles.buttonRow}>
          {currentStep > 0 && (
            <Button
              mode="outlined"
              onPress={handleBack}
              style={styles.button}
            >
              Back
            </Button>
          )}
          <Button
            mode="contained"
            onPress={handleNext}
            style={[styles.button, styles.nextButton]}
          >
            {currentStep === steps.length - 1 ? 'Complete Profile' : 'Next'}
          </Button>
        </View>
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
  card: {
    marginBottom: 20,
  },
  cardContent: {
    padding: 20,
  },
  input: {
    marginBottom: 20,
  },
  sectionTitle: {
    marginBottom: 15,
    fontWeight: '600',
  },
  skillsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  skillChip: {
    marginBottom: 10,
  },
  footer: {
    padding: 20,
    paddingBottom: 30,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 10,
  },
  button: {
    flex: 1,
  },
  nextButton: {
    flex: 2,
  },
});

const pickerSelectStyles = StyleSheet.create({
  inputIOS: {
    fontSize: 16,
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: 'gray',
    borderRadius: 4,
    color: 'black',
    paddingRight: 30,
  },
  inputAndroid: {
    fontSize: 16,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderWidth: 0.5,
    borderColor: 'purple',
    borderRadius: 8,
    color: 'black',
    paddingRight: 30,
  },
});

export default ProfileCreationScreen; 