import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Text, Card, Button, useTheme } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../types/navigation';
import { availableLanguages, Language } from '../constants/languages';
import { storage, StorageKeys } from '../services/storage';

type NavigationProp = StackNavigationProp<RootStackParamList, 'LanguageSelection'>;

const LanguageSelectionScreen: React.FC = () => {
  const theme = useTheme();
  const navigation = useNavigation<NavigationProp>();

  const handleLanguageSelect = async (language: Language) => {
    try {
      await storage.setItem(StorageKeys.LANGUAGE, language.code);
      // Navigate to phone auth screen
      navigation.replace('PhoneAuth');
    } catch (error) {
      console.error('Error saving language preference:', error);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text variant="displaySmall" style={[styles.title, { color: theme.colors.primary }]}>
            🌍 Welcome to FairPay
          </Text>
          <Text variant="bodyLarge" style={[styles.subtitle, { color: theme.colors.onSurface }]}>
            Choose your preferred language to get started
          </Text>
        </View>

        <View style={styles.languageGrid}>
          {availableLanguages.map((language) => (
            <Card
              key={language.code}
              style={[styles.languageCard, { backgroundColor: theme.colors.surface }]}
              onPress={() => handleLanguageSelect(language)}
            >
              <Card.Content style={styles.cardContent}>
                <Text variant="headlineMedium" style={styles.flag}>
                  {language.flag}
                </Text>
                <Text variant="titleMedium" style={[styles.languageName, { color: theme.colors.onSurface }]}>
                  {language.nativeName}
                </Text>
                <Text variant="bodySmall" style={[styles.languageEnglish, { color: theme.colors.onSurfaceVariant }]}>
                  {language.name}
                </Text>
              </Card.Content>
            </Card>
          ))}
        </View>

        <View style={styles.footer}>
          <Text variant="bodySmall" style={[styles.footerText, { color: theme.colors.onSurfaceVariant }]}>
            You can change this language later in settings
          </Text>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    padding: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
    marginTop: 20,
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
  languageGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 15,
  },
  languageCard: {
    width: '48%',
    marginBottom: 15,
    elevation: 2,
  },
  cardContent: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  flag: {
    marginBottom: 8,
  },
  languageName: {
    textAlign: 'center',
    fontWeight: '600',
    marginBottom: 4,
  },
  languageEnglish: {
    textAlign: 'center',
  },
  footer: {
    marginTop: 30,
    alignItems: 'center',
  },
  footerText: {
    textAlign: 'center',
    opacity: 0.7,
  },
});

export default LanguageSelectionScreen; 