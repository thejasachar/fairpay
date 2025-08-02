import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Alert, FlatList, Linking } from 'react-native';
import { Text, Card, Button, useTheme, IconButton, Chip, Divider } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../types/navigation';
import { storage, StorageKeys } from '../services/storage';

type NavigationProp = StackNavigationProp<RootStackParamList, 'Wallet'>;

interface Transaction {
  id: string;
  type: 'earning' | 'referral' | 'withdrawal' | 'bonus';
  amount: number;
  description: string;
  date: string;
  status: 'completed' | 'pending' | 'failed';
}

interface WalletData {
  totalBalance: number;
  availableBalance: number;
  pendingAmount: number;
  totalEarnings: number;
  referralEarnings: number;
  referralCode: string;
}

const WalletScreen: React.FC = () => {
  const theme = useTheme();
  const navigation = useNavigation<NavigationProp>();
  
  const [walletData, setWalletData] = useState<WalletData>({
    totalBalance: 0,
    availableBalance: 0,
    pendingAmount: 0,
    totalEarnings: 0,
    referralEarnings: 0,
    referralCode: 'FAIRPAY123',
  });

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const mockTransactions: Transaction[] = [
    {
      id: '1',
      type: 'earning',
      amount: 2500,
      description: 'Construction work - ABC Project',
      date: 'Today',
      status: 'completed',
    },
    {
      id: '2',
      type: 'referral',
      amount: 500,
      description: 'Referral bonus - New worker signup',
      date: 'Yesterday',
      status: 'completed',
    },
    {
      id: '3',
      type: 'withdrawal',
      amount: -1500,
      description: 'Bank transfer to HDFC Bank',
      date: '2 days ago',
      status: 'completed',
    },
    {
      id: '4',
      type: 'bonus',
      amount: 300,
      description: 'Safety compliance bonus',
      date: '1 week ago',
      status: 'completed',
    },
    {
      id: '5',
      type: 'earning',
      amount: 1800,
      description: 'Plumbing work - City Complex',
      date: '1 week ago',
      status: 'pending',
    },
  ];

  useEffect(() => {
    loadWalletData();
  }, []);

  const loadWalletData = async () => {
    try {
      // Simulate loading wallet data
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const totalEarnings = mockTransactions
        .filter(t => t.type === 'earning' && t.status === 'completed')
        .reduce((sum, t) => sum + t.amount, 0);
      
      const referralEarnings = mockTransactions
        .filter(t => t.type === 'referral' && t.status === 'completed')
        .reduce((sum, t) => sum + t.amount, 0);
      
      const pendingAmount = mockTransactions
        .filter(t => t.status === 'pending')
        .reduce((sum, t) => sum + Math.abs(t.amount), 0);
      
      const availableBalance = totalEarnings + referralEarnings - pendingAmount;
      
      setWalletData({
        totalBalance: availableBalance,
        availableBalance,
        pendingAmount,
        totalEarnings,
        referralEarnings,
        referralCode: 'FAIRPAY123',
      });
      
      setTransactions(mockTransactions);
      setIsLoading(false);
    } catch (error) {
      console.error('Error loading wallet data:', error);
      setIsLoading(false);
    }
  };

  const handleWithdraw = () => {
    Alert.alert(
      'Withdraw Funds',
      `Withdraw ₹${walletData.availableBalance} to your bank account?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Withdraw', onPress: () => {
          Alert.alert('Success', 'Withdrawal request submitted successfully!');
        }},
      ]
    );
  };

  const handleReferViaWhatsApp = () => {
    const message = `Join FairPay and earn together! 🚀\n\nUse my referral code: ${walletData.referralCode}\n\nDownload the app and start earning fair wages with voice-based job matching and grievance support.\n\n#FairPay #FairWages #VoiceFirst`;
    const whatsappUrl = `whatsapp://send?text=${encodeURIComponent(message)}`;
    
    Linking.canOpenURL(whatsappUrl).then(supported => {
      if (supported) {
        Linking.openURL(whatsappUrl);
      } else {
        Alert.alert('Error', 'WhatsApp is not installed on your device.');
      }
    });
  };

  const handleCopyReferralCode = () => {
    // In a real app, you would copy to clipboard
    Alert.alert('Copied!', `Referral code ${walletData.referralCode} copied to clipboard.`);
  };

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case 'earning':
        return 'cash';
      case 'referral':
        return 'account-multiple-plus';
      case 'withdrawal':
        return 'bank-transfer';
      case 'bonus':
        return 'gift';
      default:
        return 'cash';
    }
  };

  const getTransactionColor = (type: string) => {
    switch (type) {
      case 'earning':
      case 'referral':
      case 'bonus':
        return theme.colors.success;
      case 'withdrawal':
        return theme.colors.error;
      default:
        return theme.colors.onSurface;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return theme.colors.success;
      case 'pending':
        return theme.colors.warning;
      case 'failed':
        return theme.colors.error;
      default:
        return theme.colors.onSurfaceVariant;
    }
  };

  const renderTransactionCard = ({ item }: { item: Transaction }) => (
    <Card style={[styles.transactionCard, { backgroundColor: theme.colors.surface }]}>
      <Card.Content style={styles.transactionContent}>
        <View style={styles.transactionHeader}>
          <IconButton
            icon={getTransactionIcon(item.type)}
            size={24}
            iconColor={getTransactionColor(item.type)}
          />
          <View style={styles.transactionInfo}>
            <Text variant="titleSmall" style={[styles.transactionDescription, { color: theme.colors.onSurface }]}>
              {item.description}
            </Text>
            <Text variant="bodySmall" style={[styles.transactionDate, { color: theme.colors.onSurfaceVariant }]}>
              📅 {item.date}
            </Text>
          </View>
          <View style={styles.transactionAmount}>
            <Text variant="titleMedium" style={[styles.amountText, { color: getTransactionColor(item.type) }]}>
              {item.amount > 0 ? '+' : ''}₹{Math.abs(item.amount)}
            </Text>
            <Chip
              mode="outlined"
              style={[styles.statusChip, { borderColor: getStatusColor(item.status) }]}
              textStyle={{ color: getStatusColor(item.status), fontSize: 10 }}
            >
              {item.status}
            </Chip>
          </View>
        </View>
      </Card.Content>
    </Card>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={styles.header}>
        <Text variant="headlineMedium" style={[styles.title, { color: theme.colors.primary }]}>
          💰 FairPay Wallet
        </Text>
        <Text variant="bodyMedium" style={[styles.subtitle, { color: theme.colors.onSurface }]}>
          Your earnings and referral rewards
        </Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Balance Cards */}
        <View style={styles.balanceContainer}>
          <Card style={[styles.balanceCard, { backgroundColor: theme.colors.primary }]}>
            <Card.Content>
              <Text variant="titleMedium" style={[styles.balanceLabel, { color: 'white' }]}>
                Available Balance
              </Text>
              <Text variant="displaySmall" style={[styles.balanceAmount, { color: 'white' }]}>
                ₹{walletData.availableBalance.toLocaleString()}
              </Text>
              <Button
                mode="contained"
                onPress={handleWithdraw}
                style={[styles.withdrawButton, { backgroundColor: 'white' }]}
                textColor={theme.colors.primary}
                disabled={walletData.availableBalance <= 0}
              >
                Withdraw
              </Button>
            </Card.Content>
          </Card>

          <View style={styles.statsRow}>
            <Card style={[styles.statCard, { backgroundColor: theme.colors.surface }]}>
              <Card.Content>
                <Text variant="titleSmall" style={[styles.statLabel, { color: theme.colors.onSurface }]}>
                  Total Earnings
                </Text>
                <Text variant="titleLarge" style={[styles.statAmount, { color: theme.colors.success }]}>
                  ₹{walletData.totalEarnings.toLocaleString()}
                </Text>
              </Card.Content>
            </Card>

            <Card style={[styles.statCard, { backgroundColor: theme.colors.surface }]}>
              <Card.Content>
                <Text variant="titleSmall" style={[styles.statLabel, { color: theme.colors.onSurface }]}>
                  Pending
                </Text>
                <Text variant="titleLarge" style={[styles.statAmount, { color: theme.colors.warning }]}>
                  ₹{walletData.pendingAmount.toLocaleString()}
                </Text>
              </Card.Content>
            </Card>
          </View>
        </View>

        {/* Referral Section */}
        <Card style={[styles.referralCard, { backgroundColor: theme.colors.surface }]}>
          <Card.Content>
            <Text variant="titleMedium" style={[styles.referralTitle, { color: theme.colors.onSurface }]}>
              🎁 Refer & Earn
            </Text>
            <Text variant="bodyMedium" style={[styles.referralDescription, { color: theme.colors.onSurfaceVariant }]}>
              Share your referral code and earn ₹500 for each new worker who joins!
            </Text>
            
            <View style={styles.referralCodeContainer}>
              <Text variant="titleLarge" style={[styles.referralCode, { color: theme.colors.primary }]}>
                {walletData.referralCode}
              </Text>
              <IconButton
                icon="content-copy"
                size={24}
                onPress={handleCopyReferralCode}
                iconColor={theme.colors.primary}
              />
            </View>

            <View style={styles.referralStats}>
              <View style={styles.referralStat}>
                <Text variant="titleLarge" style={[styles.referralStatAmount, { color: theme.colors.success }]}>
                  ₹{walletData.referralEarnings}
                </Text>
                <Text variant="bodySmall" style={[styles.referralStatLabel, { color: theme.colors.onSurfaceVariant }]}>
                  Total Referral Earnings
                </Text>
              </View>
            </View>

            <View style={styles.referralButtons}>
              <Button
                mode="contained"
                onPress={handleReferViaWhatsApp}
                style={[styles.referralButton, { backgroundColor: '#25D366' }]}
                icon="whatsapp"
              >
                Share via WhatsApp
              </Button>
              <Button
                mode="outlined"
                onPress={() => Alert.alert('Coming Soon', 'More sharing options will be available soon!')}
                style={styles.referralButton}
                icon="share-variant"
              >
                Share via Other Apps
              </Button>
            </View>
          </Card.Content>
        </Card>

        {/* Transaction History */}
        <View style={styles.transactionSection}>
          <Text variant="titleMedium" style={[styles.sectionTitle, { color: theme.colors.onSurface }]}>
            📋 Transaction History
          </Text>
          <FlatList
            data={transactions}
            renderItem={renderTransactionCard}
            keyExtractor={(item) => item.id}
            scrollEnabled={false}
            showsVerticalScrollIndicator={false}
          />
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
  content: {
    flex: 1,
    padding: 20,
  },
  balanceContainer: {
    marginBottom: 20,
  },
  balanceCard: {
    marginBottom: 15,
  },
  balanceLabel: {
    marginBottom: 5,
    opacity: 0.9,
  },
  balanceAmount: {
    fontWeight: 'bold',
    marginBottom: 15,
  },
  withdrawButton: {
    alignSelf: 'flex-start',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  statCard: {
    flex: 1,
  },
  statLabel: {
    marginBottom: 5,
    opacity: 0.8,
  },
  statAmount: {
    fontWeight: 'bold',
  },
  referralCard: {
    marginBottom: 20,
  },
  referralTitle: {
    fontWeight: '600',
    marginBottom: 10,
  },
  referralDescription: {
    marginBottom: 20,
    lineHeight: 18,
  },
  referralCodeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F5F5F5',
    padding: 15,
    borderRadius: 8,
    marginBottom: 20,
  },
  referralCode: {
    fontWeight: 'bold',
    letterSpacing: 2,
  },
  referralStats: {
    marginBottom: 20,
  },
  referralStat: {
    alignItems: 'center',
  },
  referralStatAmount: {
    fontWeight: 'bold',
    marginBottom: 5,
  },
  referralStatLabel: {
    opacity: 0.8,
  },
  referralButtons: {
    gap: 10,
  },
  referralButton: {
    marginBottom: 5,
  },
  transactionSection: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontWeight: '600',
    marginBottom: 15,
  },
  transactionCard: {
    marginBottom: 10,
    elevation: 1,
  },
  transactionContent: {
    paddingVertical: 10,
  },
  transactionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  transactionInfo: {
    flex: 1,
    marginLeft: 10,
  },
  transactionDescription: {
    fontWeight: '600',
    marginBottom: 2,
  },
  transactionDate: {
    opacity: 0.7,
  },
  transactionAmount: {
    alignItems: 'flex-end',
  },
  amountText: {
    fontWeight: 'bold',
    marginBottom: 5,
  },
  statusChip: {
    height: 20,
  },
});

export default WalletScreen; 