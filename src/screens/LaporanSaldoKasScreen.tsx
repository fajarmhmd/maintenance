// [file name]: LaporanSaldoKasScreen.tsx
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useCallback, useMemo, useState } from 'react';
import {
    Dimensions,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';

import { TransactionType } from '../navigation/AppNavigator';
import { getAllTransactions, getMasterSaldo } from './HomeScreen';

const { width, height } = Dimensions.get('window');

const formatRupiah = (amount: string | number) => {
  const s = typeof amount === 'number' ? String(amount) : (amount ?? '');
  const cleaned = s.toString().replace(/[^0-9]/g, '');
  if (!cleaned) return 'Rp. 0';
  const n = parseInt(cleaned, 10);
  return 'Rp. ' + n.toLocaleString('id-ID');
};

// Saldo Kas Transaction Item Component - DIPERBAIKI
const SaldoKasTransactionItem: React.FC<{ 
  transaction: TransactionType;
  onPress: (transaction: TransactionType) => void;
}> = ({ transaction, onPress }) => {
  const isPemasukan = transaction.type === 'pemasukan';
  const iconName = isPemasukan ? 'arrow-down-circle' : 'arrow-up-circle';
  const iconColor = isPemasukan ? '#2ECC71' : '#E74C3C';
  const bgColor = isPemasukan ? '#E8F5E9' : '#FFEBEE';

  return (
    <TouchableOpacity 
      style={styles.transactionItem}
      onPress={() => onPress(transaction)}
      activeOpacity={0.7}
    >
      <View style={[styles.transactionIcon, { backgroundColor: bgColor }]}>
        <Ionicons name={iconName} size={20} color={iconColor} />
      </View>
      
      <View style={styles.transactionInfo}>
        <Text style={styles.transactionName}>{transaction.name}</Text>
        <Text style={styles.transactionProject}>Saldo Kas</Text>
        <Text style={styles.transactionDate}>{transaction.date}</Text>
        {transaction.keterangan && (
          <Text style={styles.transactionDescription} numberOfLines={1}>
            {transaction.keterangan}
          </Text>
        )}
      </View>
      
      <View style={styles.transactionAmount}>
        <Text style={[styles.amountText, { color: iconColor }]}>
          {isPemasukan ? '+' : '-'} {formatRupiah(transaction.nominal)}
        </Text>
        <View style={[styles.typeBadge, { backgroundColor: bgColor }]}>
          <Text style={[styles.typeText, { color: iconColor }]}>
            {isPemasukan ? 'MASUK' : 'KELUAR'}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const LaporanSaldoKasScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const [filter, setFilter] = useState<'all' | 'pemasukan' | 'pengeluaran'>('all');

  const allTransactions = useMemo(() => {
    return getAllTransactions();
  }, []);

  // PERBAIKAN: Hanya ambil transaksi saldo kas
  const saldoKasData = useMemo(() => {
    console.log('📊 LaporanSaldoKas - Calculating saldo kas data');
    
    const saldoKasTransactions = allTransactions.filter((t: TransactionType) => 
      t.projectId === 'master-saldo' || t.projectName === "Master Saldo Kas"
    );

    const saldoKasPemasukan = saldoKasTransactions
      .filter((t: TransactionType) => t.type === 'pemasukan')
      .reduce((sum: number, t: TransactionType) => {
        const nominalValue = parseInt(t.nominal.replace(/[^0-9]/g, '') || '0', 10);
        return sum + nominalValue;
      }, 0);

    const saldoKasPengeluaran = saldoKasTransactions
      .filter((t: TransactionType) => t.type === 'pengeluaran')
      .reduce((sum: number, t: TransactionType) => {
        const nominalValue = parseInt(t.nominal.replace(/[^0-9]/g, '') || '0', 10);
        return sum + nominalValue;
      }, 0);

    const saldoKasTotal = saldoKasPemasukan - saldoKasPengeluaran;

    console.log('📊 LaporanSaldoKas - Saldo Kas Data:', {
      pemasukan: saldoKasPemasukan, 
      pengeluaran: saldoKasPengeluaran, 
      total: saldoKasTotal,
      transactionCount: saldoKasTransactions.length
    });

    return {
      pemasukan: saldoKasPemasukan,
      pengeluaran: saldoKasPengeluaran,
      total: saldoKasTotal,
      transactionCount: saldoKasTransactions.length,
      transactions: saldoKasTransactions
    };
  }, [allTransactions]);

  const filteredTransactions = filter === 'all' 
    ? saldoKasData.transactions 
    : saldoKasData.transactions.filter((t: TransactionType) => t.type === filter);

  // PERBAIKAN: Handler untuk klik transaksi - DIPERBAIKI
  const handleTransactionPress = useCallback((transaction: TransactionType) => {
    console.log('📱 LaporanSaldoKas - Transaction pressed:', transaction);
    
    // Navigasi ke TransactionDetail dengan data transaksi
    navigation.navigate("TransactionDetail", {
      type: transaction.type,
      transactions: [transaction], // Kirim sebagai array dengan satu transaksi
      projectName: "Saldo Kas", // Nama yang konsisten
      transactionData: transaction // Data tambahan jika diperlukan
    });
  }, [navigation]);

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="dark-content" backgroundColor="#F7F9FB" />
      
      <View style={styles.header}>
        <TouchableOpacity 
          onPress={() => navigation.goBack()} 
          style={styles.headerBack}
        >
          <Ionicons name="chevron-back" size={24} color="#222" />
        </TouchableOpacity>

        <View style={styles.headerTextWrap}>
          <Text style={styles.headerSmall}>Laporan Keuangan</Text>
          <Text style={styles.headerTitle}>Laporan Saldo Kas</Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Summary Cards */}
        <View style={styles.summaryContainer}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Ringkasan Saldo Kas</Text>
            <Text style={styles.transactionCount}>
              {saldoKasData.transactionCount} transaksi
            </Text>
          </View>
          
          <View style={styles.summaryCard}>
            <View style={[styles.summaryIcon, { backgroundColor: '#E8F5E9' }]}>
              <Ionicons name="arrow-down-circle" size={20} color="#2ECC71" />
            </View>
            <View style={styles.summaryText}>
              <Text style={styles.summaryLabel}>Total Pemasukan Saldo Kas</Text>
              <Text style={[styles.summaryAmount, { color: '#2ECC71' }]}>
                {formatRupiah(saldoKasData.pemasukan)}
              </Text>
              <Text style={styles.summaryDetail}>
                Dari semua transaksi pemasukan saldo kas
              </Text>
            </View>
          </View>

          <View style={styles.summaryCard}>
            <View style={[styles.summaryIcon, { backgroundColor: '#FFEBEE' }]}>
              <Ionicons name="arrow-up-circle" size={20} color="#E74C3C" />
            </View>
            <View style={styles.summaryText}>
              <Text style={styles.summaryLabel}>Total Pengeluaran Saldo Kas</Text>
              <Text style={[styles.summaryAmount, { color: '#E74C3C' }]}>
                {formatRupiah(saldoKasData.pengeluaran)}
              </Text>
              <Text style={styles.summaryDetail}>
                Dari semua transaksi pengeluaran saldo kas
              </Text>
            </View>
          </View>

          <View style={styles.summaryCard}>
            <View style={[styles.summaryIcon, { backgroundColor: '#E3F2FD' }]}>
              <Ionicons name="wallet" size={20} color="#2196F3" />
            </View>
            <View style={styles.summaryText}>
              <Text style={styles.summaryLabel}>Saldo Kas Akhir</Text>
              <Text style={[styles.summaryAmount, { 
                color: saldoKasData.total >= 0 ? '#2ECC71' : '#E74C3C' 
              }]}>
                {formatRupiah(saldoKasData.total)}
              </Text>
              <Text style={styles.summaryDetail}>
                Sama seperti di Dashboard Saldo Kas
              </Text>
            </View>
          </View>
        </View>

        {/* Filter Buttons */}
        <View style={styles.filterContainer}>
          <TouchableOpacity 
            style={[
              styles.filterButton,
              filter === 'all' && styles.filterButtonActive
            ]}
            onPress={() => setFilter('all')}
          >
            <Text style={[
              styles.filterText,
              filter === 'all' && styles.filterTextActive
            ]}>
              Semua
            </Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[
              styles.filterButton,
              filter === 'pemasukan' && styles.filterButtonActive
            ]}
            onPress={() => setFilter('pemasukan')}
          >
            <Text style={[
              styles.filterText,
              filter === 'pemasukan' && styles.filterTextActive
            ]}>
              Pemasukan
            </Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[
              styles.filterButton,
              filter === 'pengeluaran' && styles.filterButtonActive
            ]}
            onPress={() => setFilter('pengeluaran')}
          >
            <Text style={[
              styles.filterText,
              filter === 'pengeluaran' && styles.filterTextActive
            ]}>
              Pengeluaran
            </Text>
          </TouchableOpacity>
        </View>

        {/* Transactions List */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            Daftar Transaksi ({filteredTransactions.length})
          </Text>
        </View>

        {filteredTransactions.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="document-text-outline" size={60} color="#9AA4B2" />
            <Text style={styles.emptyTitle}>Tidak Ada Transaksi</Text>
            <Text style={styles.emptyDescription}>
              {filter === 'all' 
                ? 'Belum ada transaksi saldo kas.'
                : `Belum ada transaksi ${filter} saldo kas.`}
            </Text>
          </View>
        ) : (
          <View style={styles.transactionsList}>
            {filteredTransactions.map((transaction: TransactionType) => (
              <SaldoKasTransactionItem
                key={transaction.id}
                transaction={transaction}
                onPress={handleTransactionPress}
              />
            ))}
          </View>
        )}
        
        <View style={{ height: 100 }} />
      </ScrollView>

      <View style={styles.bottomNavigation}>
        <TouchableOpacity
          style={styles.homeButton}
          activeOpacity={0.9}
          onPress={() => navigation.navigate('Home')}
        >
          <LinearGradient 
            colors={['#5C3EFF', '#6C56F0']} 
            style={styles.homeButtonGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          >
            <Ionicons name="home" size={18} color="#FFF" />
            <Text style={styles.homeButtonText}>Dashboard Utama</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F7F9FB',
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 100,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 20,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E7ECF3',
  },
  headerBack: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 12,
  },
  headerTextWrap: {
    flex: 1,
    marginLeft: 12,
  },
  headerSmall: {
    color: '#666',
    fontSize: 12,
    fontWeight: '500',
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '900',
    color: '#0A0A0A',
  },
  summaryContainer: {
    padding: 20,
    gap: 12,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 2,
    paddingHorizontal: 10,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#333',
  },
  transactionCount: {
    fontSize: 12,
    color: '#666',
    fontWeight: '600',
  },
  summaryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    padding: 5,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E7ECF3',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  summaryIcon: {
    width: 38,
    height: 38,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
    marginLeft: 10,
  },
  summaryText: {
    flex: 1,
  },
  summaryLabel: {
    fontSize: 11,
    color: '#666',
    fontWeight: '500',
    marginBottom: 2,
  },
  summaryAmount: {
    fontSize: 13,
    fontWeight: '800',
  },
  summaryDetail: {
    fontSize: 10,
    color: '#999',
    marginTop: 2,
  },
  filterContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 20,
    gap: 8,
  },
  filterButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 6,
    backgroundColor: '#FFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E7ECF3',
    alignItems: 'center',
  },
  filterButtonActive: {
    backgroundColor: '#5C75F0',
    borderColor: '#5C75F0',
  },
  filterText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  filterTextActive: {
    color: '#FFF',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#666',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyDescription: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
    lineHeight: 20,
  },
  transactionsList: {
    padding: 20,
    gap: 8,
  },
  transactionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E7ECF3',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  transactionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  transactionInfo: {
    flex: 1,
  },
  transactionName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#333',
    marginBottom: 2,
  },
  transactionProject: {
    fontSize: 12,
    color: '#5C75F0',
    fontWeight: '600',
    marginBottom: 2,
  },
  transactionDate: {
    fontSize: 11,
    color: '#666',
    marginBottom: 2,
  },
  transactionDescription: {
    fontSize: 11,
    color: '#999',
  },
  transactionAmount: {
    alignItems: 'flex-end',
  },
  amountText: {
    fontSize: 14,
    fontWeight: '800',
    marginBottom: 4,
  },
  typeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  typeText: {
    fontSize: 10,
    fontWeight: '700',
  },
  bottomNavigation: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 20,
    backgroundColor: '#FFF',
    borderTopWidth: 1,
    borderTopColor: '#E7ECF3',
  },
  homeButton: {
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#5C3EFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  homeButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    gap: 8,
  },
  homeButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFF',
  },
});

export default LaporanSaldoKasScreen;