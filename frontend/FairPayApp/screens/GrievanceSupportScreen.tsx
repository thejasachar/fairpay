import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Alert, FlatList } from 'react-native';
import { Text, Card, Button, useTheme, IconButton, Chip, TextInput, Searchbar } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../types/navigation';
import { storage, StorageKeys } from '../services/storage';
import RNPickerSelect from 'react-native-picker-select';

type NavigationProp = StackNavigationProp<RootStackParamList, 'GrievanceSupport'>;

interface Complaint {
  id: string;
  type: string;
  title: string;
  description: string;
  status: 'pending' | 'in-progress' | 'resolved' | 'closed';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  createdAt: string;
  voiceNote?: string;
}

const GrievanceSupportScreen: React.FC = () => {
  const theme = useTheme();
  const navigation = useNavigation<NavigationProp>();
  
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [selectedType, setSelectedType] = useState('');
  const [complaintTitle, setComplaintTitle] = useState('');
  const [complaintDescription, setComplaintDescription] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [showNewComplaint, setShowNewComplaint] = useState(false);

  const complaintTypes = [
    { label: 'Payment Issues', value: 'payment' },
    { label: 'Workplace Safety', value: 'safety' },
    { label: 'Harassment/Discrimination', value: 'harassment' },
    { label: 'Job Assignment', value: 'assignment' },
    { label: 'Working Conditions', value: 'conditions' },
    { label: 'Contract Disputes', value: 'contract' },
    { label: 'Technical Support', value: 'technical' },
    { label: 'Other', value: 'other' },
  ];

  const priorityLevels = [
    { label: 'Low', value: 'low' },
    { label: 'Medium', value: 'medium' },
    { label: 'High', value: 'high' },
    { label: 'Urgent', value: 'urgent' },
  ];

  const mockComplaints: Complaint[] = [
    {
      id: '1',
      type: 'payment',
      title: 'Delayed Payment',
      description: 'Payment for last week\'s work has not been credited yet.',
      status: 'in-progress',
      priority: 'high',
      createdAt: '2 hours ago',
    },
    {
      id: '2',
      type: 'safety',
      title: 'Safety Equipment Missing',
      description: 'Required safety equipment not provided at construction site.',
      status: 'pending',
      priority: 'urgent',
      createdAt: '1 day ago',
    },
    {
      id: '3',
      type: 'harassment',
      title: 'Discriminatory Behavior',
      description: 'Facing discrimination based on caste at workplace.',
      status: 'resolved',
      priority: 'high',
      createdAt: '3 days ago',
    },
  ];

  const handleStartRecording = () => {
    setIsRecording(true);
    setRecordingTime(0);
    
    // Simulate recording timer
    const interval = setInterval(() => {
      setRecordingTime(prev => {
        if (prev >= 60) { // Max 60 seconds
          handleStopRecording();
          clearInterval(interval);
          return 60;
        }
        return prev + 1;
      });
    }, 1000);
  };

  const handleStopRecording = () => {
    setIsRecording(false);
    Alert.alert('Voice Note Saved', 'Your voice complaint has been recorded and saved.');
  };

  const handleSubmitComplaint = () => {
    if (!selectedType || !complaintTitle || !complaintDescription) {
      Alert.alert('Error', 'Please fill in all required fields.');
      return;
    }

    const newComplaint: Complaint = {
      id: Date.now().toString(),
      type: selectedType,
      title: complaintTitle,
      description: complaintDescription,
      status: 'pending',
      priority: 'medium',
      createdAt: 'Just now',
    };

    setComplaints(prev => [newComplaint, ...prev]);
    setShowNewComplaint(false);
    setSelectedType('');
    setComplaintTitle('');
    setComplaintDescription('');
    
    Alert.alert('Success', 'Your complaint has been submitted successfully.');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return theme.colors.warning;
      case 'in-progress':
        return theme.colors.primary;
      case 'resolved':
        return theme.colors.success;
      case 'closed':
        return theme.colors.onSurfaceVariant;
      default:
        return theme.colors.onSurfaceVariant;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent':
        return theme.colors.error;
      case 'high':
        return theme.colors.warning;
      case 'medium':
        return theme.colors.primary;
      case 'low':
        return theme.colors.success;
      default:
        return theme.colors.onSurfaceVariant;
    }
  };

  const renderComplaintCard = ({ item }: { item: Complaint }) => (
    <Card style={[styles.complaintCard, { backgroundColor: theme.colors.surface }]}>
      <Card.Content>
        <View style={styles.complaintHeader}>
          <View style={styles.complaintTitleContainer}>
            <Text variant="titleMedium" style={[styles.complaintTitle, { color: theme.colors.onSurface }]}>
              {item.title}
            </Text>
            <Chip
              mode="outlined"
              style={[styles.statusChip, { borderColor: getStatusColor(item.status) }]}
              textStyle={{ color: getStatusColor(item.status) }}
            >
              {item.status}
            </Chip>
          </View>
          <Chip
            mode="outlined"
            style={[styles.priorityChip, { borderColor: getPriorityColor(item.priority) }]}
            textStyle={{ color: getPriorityColor(item.priority) }}
          >
            {item.priority}
          </Chip>
        </View>

        <Text variant="bodyMedium" style={[styles.complaintDescription, { color: theme.colors.onSurfaceVariant }]}>
          {item.description}
        </Text>

        <View style={styles.complaintFooter}>
          <Text variant="bodySmall" style={[styles.complaintType, { color: theme.colors.primary }]}>
            {complaintTypes.find(t => t.value === item.type)?.label}
          </Text>
          <Text variant="bodySmall" style={[styles.complaintDate, { color: theme.colors.onSurfaceVariant }]}>
            📅 {item.createdAt}
          </Text>
        </View>

        {item.voiceNote && (
          <View style={styles.voiceNoteContainer}>
            <IconButton icon="play" size={20} />
            <Text variant="bodySmall" style={[styles.voiceNoteText, { color: theme.colors.primary }]}>
              Voice note available
            </Text>
          </View>
        )}
      </Card.Content>
    </Card>
  );

  const filteredComplaints = complaints.filter(complaint =>
    complaint.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    complaint.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
    complaintTypes.find(t => t.value === complaint.type)?.label?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={styles.header}>
        <Text variant="headlineMedium" style={[styles.title, { color: theme.colors.primary }]}>
          🆘 Grievance Support
        </Text>
        <Text variant="bodyMedium" style={[styles.subtitle, { color: theme.colors.onSurface }]}>
          24/7 voice-based complaint filing
        </Text>
      </View>

      <View style={styles.searchContainer}>
        <Searchbar
          placeholder="Search complaints..."
          onChangeText={setSearchQuery}
          value={searchQuery}
          style={styles.searchBar}
        />
      </View>

      <View style={styles.statsContainer}>
        <Text variant="bodyMedium" style={[styles.statsText, { color: theme.colors.onSurface }]}>
          📊 {filteredComplaints.length} complaints • {filteredComplaints.filter(c => c.status === 'pending').length} pending
        </Text>
      </View>

      <FlatList
        data={filteredComplaints}
        renderItem={renderComplaintCard}
        keyExtractor={(item) => item.id}
        style={styles.complaintsList}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.complaintsListContent}
        ListEmptyComponent={
          <Card style={[styles.emptyCard, { backgroundColor: theme.colors.surface }]}>
            <Card.Content style={styles.emptyContent}>
              <Text variant="titleMedium" style={[styles.emptyTitle, { color: theme.colors.onSurface }]}>
                No complaints found
              </Text>
              <Text variant="bodyMedium" style={[styles.emptyDescription, { color: theme.colors.onSurfaceVariant }]}>
                Tap the microphone button below to file a new complaint
              </Text>
            </Card.Content>
          </Card>
        }
      />

      {showNewComplaint && (
        <Card style={[styles.newComplaintCard, { backgroundColor: theme.colors.surface }]}>
          <Card.Content>
            <Text variant="titleMedium" style={[styles.newComplaintTitle, { color: theme.colors.onSurface }]}>
              File New Complaint
            </Text>
            
            <Text variant="bodyMedium" style={[styles.fieldLabel, { color: theme.colors.onSurface }]}>
              Complaint Type *
            </Text>
            <RNPickerSelect
              value={selectedType}
              onValueChange={setSelectedType}
              items={complaintTypes}
              style={pickerSelectStyles}
              placeholder={{ label: 'Select complaint type', value: null }}
            />

            <TextInput
              label="Complaint Title *"
              value={complaintTitle}
              onChangeText={setComplaintTitle}
              style={styles.input}
              mode="outlined"
              placeholder="Brief title of your complaint"
            />

            <TextInput
              label="Description *"
              value={complaintDescription}
              onChangeText={setComplaintDescription}
              style={styles.input}
              mode="outlined"
              placeholder="Detailed description of your complaint"
              multiline
              numberOfLines={3}
            />

            <View style={styles.voiceSection}>
              <Text variant="bodyMedium" style={[styles.fieldLabel, { color: theme.colors.onSurface }]}>
                Voice Note (Optional)
              </Text>
              <View style={styles.voiceControls}>
                <IconButton
                  icon={isRecording ? "stop" : "microphone"}
                  size={40}
                  onPress={isRecording ? handleStopRecording : handleStartRecording}
                  style={[
                    styles.voiceButton,
                    { backgroundColor: isRecording ? theme.colors.error : theme.colors.secondary }
                  ]}
                  iconColor="white"
                />
                {isRecording && (
                  <Text variant="bodySmall" style={[styles.recordingText, { color: theme.colors.error }]}>
                    Recording... {recordingTime}s
                  </Text>
                )}
              </View>
            </View>

            <View style={styles.buttonRow}>
              <Button
                mode="outlined"
                onPress={() => setShowNewComplaint(false)}
                style={styles.button}
              >
                Cancel
              </Button>
              <Button
                mode="contained"
                onPress={handleSubmitComplaint}
                style={[styles.button, styles.submitButton]}
              >
                Submit Complaint
              </Button>
            </View>
          </Card.Content>
        </Card>
      )}

      <View style={styles.fabContainer}>
        <Button
          mode="contained"
          onPress={() => setShowNewComplaint(!showNewComplaint)}
          style={[styles.fab, { backgroundColor: theme.colors.primary }]}
          icon="plus"
        >
          {showNewComplaint ? 'Cancel' : 'New Complaint'}
        </Button>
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
    fontWeight: 'bold',
    marginBottom: 5,
  },
  subtitle: {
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
  complaintsList: {
    flex: 1,
  },
  complaintsListContent: {
    padding: 20,
  },
  complaintCard: {
    marginBottom: 15,
    elevation: 2,
  },
  complaintHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  complaintTitleContainer: {
    flex: 1,
    marginRight: 10,
  },
  complaintTitle: {
    fontWeight: 'bold',
    marginBottom: 5,
  },
  statusChip: {
    alignSelf: 'flex-start',
  },
  priorityChip: {
    alignSelf: 'flex-start',
  },
  complaintDescription: {
    marginBottom: 15,
    lineHeight: 18,
  },
  complaintFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  complaintType: {
    fontWeight: '600',
  },
  complaintDate: {
    opacity: 0.7,
  },
  voiceNoteContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
  },
  voiceNoteText: {
    marginLeft: 5,
  },
  emptyCard: {
    marginTop: 50,
  },
  emptyContent: {
    alignItems: 'center',
    padding: 40,
  },
  emptyTitle: {
    marginBottom: 10,
    fontWeight: '600',
  },
  emptyDescription: {
    textAlign: 'center',
    opacity: 0.8,
  },
  newComplaintCard: {
    margin: 20,
    elevation: 4,
  },
  newComplaintTitle: {
    marginBottom: 20,
    fontWeight: '600',
  },
  fieldLabel: {
    marginBottom: 8,
    fontWeight: '600',
  },
  input: {
    marginBottom: 15,
  },
  voiceSection: {
    marginBottom: 20,
  },
  voiceControls: {
    alignItems: 'center',
    marginTop: 10,
  },
  voiceButton: {
    marginBottom: 10,
  },
  recordingText: {
    fontWeight: '600',
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 10,
  },
  button: {
    flex: 1,
  },
  submitButton: {
    flex: 2,
  },
  fabContainer: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    left: 20,
  },
  fab: {
    width: '100%',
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
    marginBottom: 15,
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
    marginBottom: 15,
  },
});

export default GrievanceSupportScreen; 