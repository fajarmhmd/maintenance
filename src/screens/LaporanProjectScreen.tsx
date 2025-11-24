// [file name]: LaporanProjectScreen.tsx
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
import { getAllTransactions, getMockProjectDB } from './HomeScreen';

const { width, height } = Dimensions.get('window');

const formatRupiah = (amount: string | number) => {
  const s = typeof amount === 'number' ? String(amount) : (amount ?? '');
  const cleaned = s.toString().replace(/[^0-9]/g, '');
  if (!cleaned) return 'Rp. 0';
  const n = parseInt(cleaned, 10);
  return 'Rp. ' + n.toLocaleString('id-ID');
};

// Project Transaction History Item Component
const ProjectTransactionItem: React.FC<{ 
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
        <Text style={styles.transactionProject}>{transaction.projectName}</Text>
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

// Project Summary Card Component
const ProjectSummaryCard: React.FC<{ 
  project: any;
  onPress: (project: any) => void;
}> = ({ project, onPress }) => {
  const totalPemasukan = project.transactions
    ?.filter((t: TransactionType) => t.type === 'pemasukan')
    .reduce((sum: number, t: TransactionType) => {
      const nominalValue = parseInt(t.nominal.replace(/[^0-9]/g, '') || '0', 10);
      return sum + nominalValue;
    }, 0) || 0;

  const totalPengeluaran = project.transactions
    ?.filter((t: TransactionType) => t.type === 'pengeluaran')
    .reduce((sum: number, t: TransactionType) => {
      const nominalValue = parseInt(t.nominal.replace(/[^0-9]/g, '') || '0', 10);
      return sum + nominalValue;
    }, 0) || 0;

  const totalSaldo = totalPemasukan - totalPengeluaran;

  return (
    <TouchableOpacity 
      style={styles.projectCard}
      onPress={() => onPress(project)}
      activeOpacity={0.8}
    >
      <View style={styles.projectHeader}>
        <View style={styles.projectIcon}>
          <Ionicons name="business" size={24} color="#5C75F0" />
        </View>
        <View style={styles.projectInfo}>
          <Text style={styles.projectName} numberOfLines={1}>
            {project.name}
          </Text>
          <Text style={styles.projectStatus}>
            Status: <Text style={[
              styles.statusText,
              { color: project.status === 'Selesai' ? '#4CAF50' : '#FF9800' }
            ]}>
              {project.status}
            </Text>
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color="#999" />
      </View>

      <View style={styles.projectStats}>
        <View style={styles.statItem}>
          <Text style={styles.statLabel}>Pemasukan</Text>
          <Text style={[styles.statValue, { color: '#2ECC71' }]}>
            {formatRupiah(totalPemasukan)}
          </Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statLabel}>Pengeluaran</Text>
          <Text style={[styles.statValue, { color: '#E74C3C' }]}>
            {formatRupiah(totalPengeluaran)}
          </Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statLabel}>Saldo</Text>
          <Text style={[styles.statValue, { 
            color: totalSaldo >= 0 ? '#2ECC71' : '#E74C3C' 
          }]}>
            {formatRupiah(totalSaldo)}
          </Text>
        </View>
      </View>

      <View style={styles.transactionCount}>
        <Ionicons name="document-text" size={12} color="#666" />
        <Text style={styles.transactionCountText}>
          {project.transactions?.length || 0} transaksi
        </Text>
      </View>
    </TouchableOpacity>
  );
};

const LaporanProjectScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const [filter, setFilter] = useState<'all' | 'pemasukan' | 'pengeluaran'>('all');
  const [selectedProject, setSelectedProject] = useState<any>(null);

  const allTransactions = useMemo(() => {
    return getAllTransactions();
  }, []);

  // PERBAIKAN: Hanya ambil data project
  const projectData = useMemo(() => {
    console.log('📊 LaporanProject - Calculating project data');
    
    const projects = getMockProjectDB().filter(p => p.id !== 'master-saldo');
    
    const projectsWithTransactions = projects.map(project => {
      const projectTransactions = allTransactions.filter((t: TransactionType) => 
        t.projectId === project.id
      );
      
      return {
        ...project,
        transactions: projectTransactions
      };
    });

    const projectTransactions = allTransactions.filter((t: TransactionType) => 
      t.projectId !== 'master-saldo' && t.projectName !== "Master Saldo Kas"
    );

    const projectPemasukan = projectTransactions
      .filter((t: TransactionType) => t.type === 'pemasukan')
      .reduce((sum: number, t: TransactionType) => {
        const nominalValue = parseInt(t.nominal.replace(/[^0-9]/g, '') || '0', 10);
        return sum + nominalValue;
      }, 0);

    const projectPengeluaran = projectTransactions
      .filter((t: TransactionType) => t.type === 'pengeluaran')
      .reduce((sum: number, t: TransactionType) => {
        const nominalValue = parseInt(t.nominal.replace(/[^0-9]/g, '') || '0', 10);
        return sum + nominalValue;
      }, 0);

    const projectTotal = projectPemasukan - projectPengeluaran;

    console.log('📊 LaporanProject - Project Data:', {
      pemasukan: projectPemasukan, 
      pengeluaran: projectPengeluaran, 
      total: projectTotal,
      projectCount: projectsWithTransactions.length,
      transactionCount: projectTransactions.length
    });

    return {
      pemasukan: projectPemasukan,
      pengeluaran: projectPengeluaran,
      total: projectTotal,
      projectCount: projectsWithTransactions.length,
      transactionCount: projectTransactions.length,
      projects: projectsWithTransactions
    };
  }, [allTransactions]);

  // Render detail project dengan transaksinya
  const renderProjectDetail = (project: any) => {
    const projectTransactions = project.transactions || [];
    const filteredTransactions = filter === 'all' 
      ? projectTransactions 
      : projectTransactions.filter((t: TransactionType) => t.type === filter);

    return (
      <View style={styles.projectDetailSection}>
        {/* Project Header */}
        <View style={styles.projectDetailHeader}>
          <TouchableOpacity 
            onPress={() => setSelectedProject(null)}
            style={styles.backButton}
          >
            <Ionicons name="chevron-back" size={24} color="#222" />
          </TouchableOpacity>
          <View style={styles.projectDetailInfo}>
            <Text style={styles.projectDetailName}>{project.name}</Text>
            <Text style={styles.projectDetailStatus}>
              Status: <Text style={[
                styles.statusText,
                { color: project.status === 'Selesai' ? '#4CAF50' : '#FF9800' }
              ]}>
                {project.status}
              </Text>
            </Text>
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
            Transaksi {project.name} ({filteredTransactions.length})
          </Text>
        </View>

        {filteredTransactions.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="document-text-outline" size={24} color="#9AA4B2" />
            <Text style={styles.emptyTitle}>Tidak Ada Transaksi</Text>
            <Text style={styles.emptyDescription}>
              {filter === 'all' 
                ? 'Belum ada transaksi untuk project ini.'
                : `Belum ada transaksi ${filter} untuk project ini.`}
            </Text>
          </View>
        ) : (
          <View style={styles.transactionsList}>
            {filteredTransactions.map((transaction: TransactionType) => (
              <ProjectTransactionItem
                key={transaction.id}
                transaction={transaction}
                onPress={handleTransactionPress}
              />
            ))}
          </View>
        )}
      </View>
    );
  };

  // Handler untuk klik transaksi
  const handleTransactionPress = useCallback((transaction: TransactionType) => {
    navigation.navigate("TransactionDetail", {
      type: transaction.type,
      transactions: [transaction],
      projectName: transaction.projectName,
    });
  }, [navigation]);

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="dark-content" backgroundColor="#F7F9FB" />
      
      {!selectedProject ? (
        <View style={styles.header}>
          <TouchableOpacity 
            onPress={() => navigation.goBack()} 
            style={styles.headerBack}
          >
            <Ionicons name="chevron-back" size={24} color="#222" />
          </TouchableOpacity>

          <View style={styles.headerTextWrap}>
            <Text style={styles.headerSmall}>Laporan Keuangan</Text>
            <Text style={styles.headerTitle}>Laporan Project</Text>
          </View>
        </View>
      ) : null}

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {selectedProject ? (
          renderProjectDetail(selectedProject)
        ) : (
          <>
            {/* Summary Cards */}
            <View style={styles.summaryContainer}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Ringkasan Semua Project</Text>
                <Text style={styles.projectCount}>
                  {projectData.projectCount} Project
                </Text>
              </View>
              
              <View style={styles.summaryCard}>
                <View style={[styles.summaryIcon, { backgroundColor: '#E8F5E9' }]}>
                  <Ionicons name="arrow-down-circle" size={24} color="#2ECC71" />
                </View>
                <View style={styles.summaryText}>
                  <Text style={styles.summaryLabel}>Total Pemasukan Project</Text>
                  <Text style={[styles.summaryAmount, { color: '#2ECC71' }]}>
                    {formatRupiah(projectData.pemasukan)}
                  </Text>
                  <Text style={styles.summaryDetail}>
                    Dari semua transaksi pemasukan project
                  </Text>
                </View>
              </View>

              <View style={styles.summaryCard}>
                <View style={[styles.summaryIcon, { backgroundColor: '#FFEBEE' }]}>
                  <Ionicons name="arrow-up-circle" size={24} color="#E74C3C" />
                </View>
                <View style={styles.summaryText}>
                  <Text style={styles.summaryLabel}>Total Pengeluaran Project</Text>
                  <Text style={[styles.summaryAmount, { color: '#E74C3C' }]}>
                    {formatRupiah(projectData.pengeluaran)}
                  </Text>
                  <Text style={styles.summaryDetail}>
                    {projectData.transactionCount} total transaksi
                  </Text>
                </View>
              </View>

              <View style={styles.summaryCard}>
                <View style={[styles.summaryIcon, { backgroundColor: '#E3F2FD' }]}>
                  <Ionicons name="wallet" size={24} color="#2196F3" />
                </View>
                <View style={styles.summaryText}>
                  <Text style={styles.summaryLabel}>Total Saldo Project</Text>
                  <Text style={[styles.summaryAmount, { 
                    color: projectData.total >= 0 ? '#2ECC71' : '#E74C3C' 
                  }]}>
                    {formatRupiah(projectData.total)}
                  </Text>
                  <Text style={styles.summaryDetail}>
                    Saldo akhir dari semua project
                  </Text>
                </View>
              </View>
            </View>

            {/* Project List */}
            <View style={styles.projectsSection}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Daftar Project</Text>
                <Text style={styles.projectCount}>
                  {projectData.projects.length} Project
                </Text>
              </View>

              {projectData.projects.length === 0 ? (
                <View style={styles.emptyState}>
                  <Ionicons name="business-outline" size={24} color="#9AA4B2" />
                  <Text style={styles.emptyTitle}>Belum Ada Project</Text>
                  <Text style={styles.emptyDescription}>
                    Buat project baru untuk melihat laporan keuangan per project
                  </Text>
                </View>
              ) : (
                projectData.projects.map((project) => (
                  <ProjectSummaryCard
                    key={project.id}
                    project={project}
                    onPress={setSelectedProject}
                  />
                ))
              )}
            </View>
          </>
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

// Styles untuk LaporanProjectScreen (sama seperti sebelumnya)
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
    marginBottom: 10,
    paddingHorizontal: 10,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#333',
  },
  projectCount: {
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
    marginBottom: 4,
  },
  summaryAmount: {
    fontSize: 11,
    fontWeight: '800',
  },
  summaryDetail: {
    fontSize: 10,
    color: '#999',
    marginTop: 2,
  },
  projectsSection: {
    padding: 20,
    gap: 10,
  },
  projectCard: {
    backgroundColor: '#FFF',
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E7ECF3',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  projectHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  projectIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F0F2FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  projectInfo: {
    flex: 1,
  },
  projectName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#333',
    marginBottom: 2,
  },
  projectStatus: {
    fontSize: 12,
    color: '#666',
  },
  statusText: {
    fontWeight: '700',
  },
  projectStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statLabel: {
    fontSize: 11,
    color: '#666',
    marginBottom: 4,
  },
  statValue: {
    fontSize: 12,
    fontWeight: '700',
  },
  transactionCount: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F7F9FB',
    gap: 4,
  },
  transactionCountText: {
    fontSize: 11,
    color: '#666',
    fontWeight: '500',
  },
  projectDetailSection: {
    padding: 20,
  },
  projectDetailHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    paddingTop: 35,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  projectDetailInfo: {
    flex: 1,
  },
  projectDetailName: {
    fontSize: 20,
    fontWeight: '800',
    color: '#333',
    marginBottom: 4,
  },
  projectDetailStatus: {
    fontSize: 12,
    color: '#666',
  },
  filterContainer: {
    flexDirection: 'row',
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
    backgroundColor: '#5C3EFF',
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
    gap: 8,
    // width: 320,
    // height: 220,
  },
  transactionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    padding: 15,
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
    shadowColor: '#2ECC71',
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

export default LaporanProjectScreen;