import React from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { Text, Card, Button, useTheme, Appbar, IconButton } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../contexts/AuthContext';

const HomeScreen = () => {
  const theme = useTheme();
  const navigation = useNavigation();
  const { user, logout } = useAuth();

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Appbar.Header style={[styles.header, { backgroundColor: theme.colors.surface }]}>
        <Appbar.Content title="FairPay" subtitle="Voice-First Job Platform" />
        <IconButton
          icon="account-circle"
          size={32}
          onPress={() => navigation.navigate('Profile' as never)}
        />
      </Appbar.Header>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <Card style={[styles.welcomeCard, { backgroundColor: theme.colors.primaryContainer }]}>
          <Card.Content>
            <Text variant="headlineSmall" style={{ color: theme.colors.onPrimaryContainer }}>
              Welcome back, {user?.name || 'User'}!
            </Text>
            <Text variant="bodyMedium" style={{ color: theme.colors.onPrimaryContainer, marginTop: 4 }}>
              Ready to find your next opportunity?
            </Text>
          </Card.Content>
        </Card>

        <View style={styles.statsContainer}>
          <Text variant="titleMedium" style={[styles.sectionTitle, { color: theme.colors.onSurface }]}>
            Your Dashboard
          </Text>
          
          <View style={styles.statsGrid}>
            <Card style={[styles.statCard, { backgroundColor: theme.colors.surface }]}>
              <Card.Content>
                <Text variant="headlineMedium" style={{ color: theme.colors.primary }}>
                  12
                </Text>
                <Text variant="bodySmall" style={{ color: theme.colors.onSurface }}>
                  Applications
                </Text>
              </Card.Content>
            </Card>

            <Card style={[styles.statCard, { backgroundColor: theme.colors.surface }]}>
              <Card.Content>
                <Text variant="headlineMedium" style={{ color: theme.colors.primary }}>
                  45
                </Text>
                <Text variant="bodySmall" style={{ color: theme.colors.onSurface }}>
                  Active Jobs
                </Text>
              </Card.Content>
            </Card>

            <Card style={[styles.statCard, { backgroundColor: theme.colors.surface }]}>
              <Card.Content>
                <Text variant="headlineMedium" style={{ color: theme.colors.primary }}>
                  ₹{user?.walletBalance || 0}
                </Text>
                <Text variant="bodySmall" style={{ color: theme.colors.onSurface }}>
                  Wallet Balance
                </Text>
              </Card.Content>
            </Card>

            <Card style={[styles.statCard, { backgroundColor: theme.colors.surface }]}>
              <Card.Content>
                <Text variant="headlineMedium" style={{ color: theme.colors.primary }}>
                  {user?.profileCompletion || 0}%
                </Text>
                <Text variant="bodySmall" style={{ color: theme.colors.onSurface }}>
                  Profile Complete
                </Text>
              </Card.Content>
            </Card>
          </View>
        </View>

        <View style={styles.quickActionsContainer}>
          <Text variant="titleMedium" style={[styles.sectionTitle, { color: theme.colors.onSurface }]}>
            Quick Actions
          </Text>
          
          <View style={styles.quickActionsGrid}>
            <Button
              mode="contained"
              onPress={() => navigation.navigate('Jobs' as never)}
              style={styles.quickActionButton}
              icon="briefcase"
            >
              Find Jobs
            </Button>

            <Button
              mode="contained"
              onPress={() => navigation.navigate('Applications' as never)}
              style={styles.quickActionButton}
              icon="file-document"
            >
              Applications
            </Button>

            <Button
              mode="contained"
              onPress={() => navigation.navigate('Wallet' as never)}
              style={styles.quickActionButton}
              icon="wallet"
            >
              Wallet
            </Button>

            <Button
              mode="contained"
              onPress={() => navigation.navigate('Profile' as never)}
              style={styles.quickActionButton}
              icon="account-cog"
            >
              Profile
            </Button>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    elevation: 0,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.1)',
  },
  scrollView: {
    flex: 1,
    padding: 16,
  },
  welcomeCard: {
    marginBottom: 24,
    elevation: 2,
  },
  statsContainer: {
    marginBottom: 24,
  },
  sectionTitle: {
    marginBottom: 16,
    fontWeight: '600',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statCard: {
    width: '48%',
    marginBottom: 12,
    elevation: 2,
  },
  quickActionsContainer: {
    marginBottom: 24,
  },
  quickActionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  quickActionButton: {
    width: '48%',
    marginBottom: 12,
  },
});

export default HomeScreen; 