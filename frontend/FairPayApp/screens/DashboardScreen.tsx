import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, FlatList, Alert } from 'react-native';
import { Text, Card, Button, Chip, FAB, useTheme, Searchbar } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../types/navigation';
import { storage, StorageKeys } from '../services/storage';

type NavigationProp = StackNavigationProp<RootStackParamList, 'Dashboard'>;

interface Job {
  id: string;
  title: string;
  company: string;
  location: string;
  salary: string;
  type: string;
  skills: string[];
  description: string;
  postedDate: string;
  distance?: number;
}

const DashboardScreen: React.FC = () => {
  const theme = useTheme();
  const navigation = useNavigation<NavigationProp>();
  
  const [jobs, setJobs] = useState<Job[]>([]);
  const [filteredJobs, setFilteredJobs] = useState<Job[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [userProfile, setUserProfile] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Mock job data
  const mockJobs: Job[] = [
    {
      id: '1',
      title: 'Construction Worker',
      company: 'ABC Construction Co.',
      location: 'Mumbai, Maharashtra',
      salary: '₹15,000 - ₹25,000/month',
      type: 'Full-time',
      skills: ['Construction', 'Heavy Lifting'],
      description: 'Looking for experienced construction workers for a residential project.',
      postedDate: '2 hours ago',
      distance: 2.5,
    },
    {
      id: '2',
      title: 'Plumber',
      company: 'City Plumbing Services',
      location: 'Delhi, NCR',
      salary: '₹12,000 - ₹20,000/month',
      type: 'Contract',
      skills: ['Plumbing', 'Repair'],
      description: 'Urgent requirement for skilled plumber for commercial projects.',
      postedDate: '1 day ago',
      distance: 5.2,
    },
    {
      id: '3',
      title: 'Electrician',
      company: 'Power Solutions Ltd.',
      location: 'Bangalore, Karnataka',
      salary: '₹18,000 - ₹30,000/month',
      type: 'Full-time',
      skills: ['Electrical', 'Installation'],
      description: 'Experienced electrician needed for industrial wiring projects.',
      postedDate: '3 days ago',
      distance: 8.1,
    },
    {
      id: '4',
      title: 'Carpenter',
      company: 'Woodcraft Industries',
      location: 'Chennai, Tamil Nadu',
      salary: '₹14,000 - ₹22,000/month',
      type: 'Part-time',
      skills: ['Carpentry', 'Woodworking'],
      description: 'Skilled carpenter required for furniture making workshop.',
      postedDate: '1 week ago',
      distance: 12.3,
    },
    {
      id: '5',
      title: 'Painter',
      company: 'ColorPro Painters',
      location: 'Pune, Maharashtra',
      salary: '₹10,000 - ₹18,000/month',
      type: 'Temporary',
      skills: ['Painting', 'Surface Preparation'],
      description: 'House painters needed for residential painting projects.',
      postedDate: '2 weeks ago',
      distance: 15.7,
    },
  ];

  useEffect(() => {
    loadUserProfile();
    setJobs(mockJobs);
    setFilteredJobs(mockJobs);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    filterJobs();
  }, [searchQuery, jobs]);

  const loadUserProfile = async () => {
    try {
      const profile = await storage.getItem(StorageKeys.USER_PROFILE);
      setUserProfile(profile);
    } catch (error) {
      console.error('Error loading user profile:', error);
    }
  };

  const filterJobs = () => {
    let filtered = jobs;
    
    if (searchQuery) {
      filtered = filtered.filter(job =>
        job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        job.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
        job.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
        job.skills.some(skill => skill.toLowerCase().includes(searchQuery.toLowerCase()))
      );
    }

    // Filter by user's skills if available
    if (userProfile?.skills?.length > 0) {
      filtered = filtered.sort((a, b) => {
        const aMatchCount = a.skills.filter(skill => userProfile.skills.includes(skill)).length;
        const bMatchCount = b.skills.filter(skill => userProfile.skills.includes(skill)).length;
        return bMatchCount - aMatchCount;
      });
    }

    setFilteredJobs(filtered);
  };

  const handleJobPress = (job: Job) => {
    navigation.navigate('JobDetails', { jobId: job.id });
  };

  const handleVoiceSummary = () => {
    const summary = `You have ${filteredJobs.length} matching jobs available. ${
      filteredJobs.length > 0 
        ? `Top match is ${filteredJobs[0].title} at ${filteredJobs[0].company} with salary ${filteredJobs[0].salary}.`
        : 'No jobs match your current criteria.'
    }`;
    
    Alert.alert('Voice Summary', summary);
  };

  const handleApplyViaVoice = (job: Job) => {
    Alert.alert(
      'Apply via Voice',
      `Would you like to apply for ${job.title} using voice commands?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Apply', onPress: () => {
          Alert.alert('Success', `Voice application sent for ${job.title}!`);
        }},
      ]
    );
  };

  const renderJobCard = ({ item }: { item: Job }) => (
    <Card style={[styles.jobCard, { backgroundColor: theme.colors.surface }]} onPress={() => handleJobPress(item)}>
      <Card.Content>
        <View style={styles.jobHeader}>
          <View style={styles.jobTitleContainer}>
            <Text variant="titleMedium" style={[styles.jobTitle, { color: theme.colors.onSurface }]}>
              {item.title}
            </Text>
            <Chip mode="outlined" style={styles.jobTypeChip}>
              {item.type}
            </Chip>
          </View>
          <Text variant="bodySmall" style={[styles.companyName, { color: theme.colors.primary }]}>
            {item.company}
          </Text>
        </View>

        <View style={styles.jobDetails}>
          <Text variant="bodyMedium" style={[styles.location, { color: theme.colors.onSurface }]}>
            📍 {item.location}
          </Text>
          <Text variant="bodyMedium" style={[styles.salary, { color: theme.colors.success }]}>
            💰 {item.salary}
          </Text>
          {item.distance && (
            <Text variant="bodySmall" style={[styles.distance, { color: theme.colors.onSurfaceVariant }]}>
              📏 {item.distance} km away
            </Text>
          )}
        </View>

        <View style={styles.skillsContainer}>
          {item.skills.map((skill, index) => (
            <Chip key={index} mode="outlined" style={styles.skillChip} textStyle={{ fontSize: 12 }}>
              {skill}
            </Chip>
          ))}
        </View>

        <Text variant="bodySmall" style={[styles.description, { color: theme.colors.onSurfaceVariant }]}>
          {item.description}
        </Text>

        <View style={styles.jobFooter}>
          <Text variant="bodySmall" style={[styles.postedDate, { color: theme.colors.onSurfaceVariant }]}>
            📅 {item.postedDate}
          </Text>
          <Button
            mode="contained"
            onPress={() => handleApplyViaVoice(item)}
            style={styles.applyButton}
            icon="microphone"
          >
            Apply via Voice
          </Button>
        </View>
      </Card.Content>
    </Card>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={styles.header}>
        <Text variant="headlineMedium" style={[styles.title, { color: theme.colors.primary }]}>
          🎯 Job Dashboard
        </Text>
        {userProfile && (
          <Text variant="bodyMedium" style={[styles.welcomeText, { color: theme.colors.onSurface }]}>
            Welcome back, {userProfile.name}!
          </Text>
        )}
      </View>

      <View style={styles.searchContainer}>
        <Searchbar
          placeholder="Search jobs, skills, or location..."
          onChangeText={setSearchQuery}
          value={searchQuery}
          style={styles.searchBar}
        />
      </View>

      <View style={styles.statsContainer}>
        <Text variant="bodyMedium" style={[styles.statsText, { color: theme.colors.onSurface }]}>
          📊 {filteredJobs.length} jobs found
          {userProfile?.location && ` near ${userProfile.location}`}
        </Text>
      </View>

      <FlatList
        data={filteredJobs}
        renderItem={renderJobCard}
        keyExtractor={(item) => item.id}
        style={styles.jobsList}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.jobsListContent}
      />

      <FAB
        icon="microphone"
        style={[styles.fab, { backgroundColor: theme.colors.primary }]}
        onPress={handleVoiceSummary}
        label="Voice Summary"
      />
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
    fontWeight: 'bold',
    marginBottom: 5,
  },
  welcomeText: {
    opacity: 0.8,
  },
  searchContainer: {
    paddingHorizontal: 20,
    marginBottom: 15,
  },
  searchBar: {
    elevation: 2,
  },
  statsContainer: {
    paddingHorizontal: 20,
    marginBottom: 10,
  },
  statsText: {
    fontWeight: '600',
  },
  jobsList: {
    flex: 1,
  },
  jobsListContent: {
    padding: 20,
  },
  jobCard: {
    marginBottom: 15,
    elevation: 2,
  },
  jobHeader: {
    marginBottom: 10,
  },
  jobTitleContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  },
  jobTitle: {
    fontWeight: 'bold',
    flex: 1,
  },
  jobTypeChip: {
    marginLeft: 10,
  },
  companyName: {
    fontWeight: '600',
  },
  jobDetails: {
    marginBottom: 10,
  },
  location: {
    marginBottom: 5,
  },
  salary: {
    marginBottom: 5,
    fontWeight: '600',
  },
  distance: {
    marginBottom: 10,
  },
  skillsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 5,
    marginBottom: 10,
  },
  skillChip: {
    marginBottom: 5,
  },
  description: {
    marginBottom: 15,
    lineHeight: 18,
  },
  jobFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  postedDate: {
    flex: 1,
  },
  applyButton: {
    marginLeft: 10,
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
  },
});

export default DashboardScreen; 