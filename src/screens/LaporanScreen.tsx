// [file name]: LaporanScreen.tsx
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import {
    Dimensions,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';

const { width, height } = Dimensions.get('window');

interface RouteParams {
  from?: 'saldoKas' | 'project';
  focusedProject?: any; // Untuk data project spesifik
}

const LaporanScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute();
  const params = route.params as RouteParams;

  // Tentukan judul dan konten berdasarkan asal navigasi
  const getHeaderTitle = () => {
    if (params?.from === 'saldoKas') {
      return 'Laporan Saldo Kas';
    } else if (params?.from === 'project') {
      return 'Laporan Project';
    }
    return 'Pilih Jenis Laporan';
  };

  const getHeaderSubtitle = () => {
    if (params?.from === 'saldoKas') {
      return 'Detail Laporan Saldo Kas';
    } else if (params?.from === 'project') {
      return 'Detail Laporan Project';
    }
    return 'Laporan Keuangan';
  };

  const handleSaldoKasPress = () => {
    // Navigasi ke laporan saldo kas dengan parameter yang sesuai
    if (params?.from === 'saldoKas') {
      navigation.navigate('LaporanSaldoKas', { 
        from: 'saldoKas',
        isSpecificReport: true 
      });
    } else if (params?.from === 'project') {
      navigation.navigate('LaporanSaldoKas');
    } else {
      navigation.navigate('LaporanSaldoKas');
    }
  };

  const handleProjectPress = () => {
    // Navigasi ke laporan project dengan parameter yang sesuai
    if (params?.from === 'project') {
      navigation.navigate('LaporanProject', { 
        focusedProject: params.focusedProject,
        from: 'project',
        isSpecificReport: true 
      });
    } else if (params?.from === 'saldoKas') {
      navigation.navigate('LaporanProject');
    } else {
      navigation.navigate('LaporanProject');
    }
  };

  const shouldShowSelection = !params?.from;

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
          <Text style={styles.headerSmall}>{getHeaderSubtitle()}</Text>
          <Text style={styles.headerTitle}>{getHeaderTitle()}</Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.menuContainer}>
          {/* Jika tidak ada konteks spesifik, tampilkan kedua pilihan */}
          {shouldShowSelection ? (
            <>
              {/* Laporan Saldo Kas Card */}
              <TouchableOpacity 
                style={styles.menuCard}
                onPress={handleSaldoKasPress}
                activeOpacity={0.8}
              >
                <LinearGradient 
                  colors={['#5C3EFF', '#6C56F0']} 
                  style={styles.menuCardGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                >
                  <View style={styles.menuIcon}>
                    <Ionicons name="wallet" size={32} color="#FFF" />
                  </View>
                  <View style={styles.menuText}>
                    <Text style={styles.menuTitle}>Laporan Saldo Kas</Text>
                    <Text style={styles.menuDescription}>
                      Lihat ringkasan dan detail transaksi saldo kas
                    </Text>
                  </View>
                  <Ionicons name="chevron-forward" size={24} color="#FFF" />
                </LinearGradient>
              </TouchableOpacity>

              {/* Laporan Project Card */}
              <TouchableOpacity 
                style={styles.menuCard}
                onPress={handleProjectPress}
                activeOpacity={0.8}
              >
                <LinearGradient 
                  colors={['#5C3EFF', '#6C56F0']} 
                  style={styles.menuCardGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                >
                  <View style={styles.menuIcon}>
                    <Ionicons name="business" size={32} color="#FFF" />
                  </View>
                  <View style={styles.menuText}>
                    <Text style={styles.menuTitle}>Laporan Project</Text>
                    <Text style={styles.menuDescription}>
                      Lihat ringkasan dan detail transaksi semua project
                    </Text>
                  </View>
                  <Ionicons name="chevron-forward" size={24} color="#FFF" />
                </LinearGradient>
              </TouchableOpacity>
            </>
          ) : (
            /* Jika ada konteks spesifik, tampilkan hanya satu pilihan yang relevan */
            <>
              {params?.from === 'saldoKas' && (
                <TouchableOpacity 
                  style={styles.menuCard}
                  onPress={handleSaldoKasPress}
                  activeOpacity={0.8}
                >
                  <LinearGradient 
                    colors={['#5C3EFF', '#6C56F0']} 
                    style={styles.menuCardGradient}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                  >
                    <View style={styles.menuIcon}>
                      <Ionicons name="wallet" size={32} color="#FFF" />
                    </View>
                    <View style={styles.menuText}>
                      <Text style={styles.menuTitle}>Laporan Saldo Kas</Text>
                      <Text style={styles.menuDescription}>
                        Lihat ringkasan dan detail transaksi saldo kas Anda
                      </Text>
                    </View>
                    <Ionicons name="chevron-forward" size={24} color="#FFF" />
                  </LinearGradient>
                </TouchableOpacity>
              )}

              {params?.from === 'project' && (
                <TouchableOpacity 
                  style={styles.menuCard}
                  onPress={handleProjectPress}
                  activeOpacity={0.8}
                >
                  <LinearGradient 
                    colors={['#5C3EFF', '#6C56F0']} 
                    style={styles.menuCardGradient}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                  >
                    <View style={styles.menuIcon}>
                      <Ionicons name="business" size={32} color="#FFF" />
                    </View>
                    <View style={styles.menuText}>
                      <Text style={styles.menuTitle}>Laporan Project</Text>
                      <Text style={styles.menuDescription}>
                        Lihat ringkasan dan detail transaksi project Anda
                      </Text>
                    </View>
                    <Ionicons name="chevron-forward" size={24} color="#FFF" />
                  </LinearGradient>
                </TouchableOpacity>
              )}
            </>
          )}
        </View>
        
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
    fontSize: 13,
    fontWeight: '500',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: '#0A0A0A',
  },
  menuContainer: {
    padding: 20,
    gap: 16,
  },
  menuCard: {
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
  },
  menuCardGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
  },
  menuIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  menuText: {
    flex: 1,
  },
  menuTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#FFF',
    marginBottom: 4,
  },
  menuDescription: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.8)',
    lineHeight: 16,
  },
  infoSection: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E7ECF3',
    marginTop: 8,
  },
  infoIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F0F2FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  infoText: {
    flex: 1,
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#333',
    marginBottom: 2,
  },
  infoDescription: {
    fontSize: 12,
    color: '#666',
    lineHeight: 16,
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

export default LaporanScreen;