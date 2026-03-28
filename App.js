import React, { useState } from 'react';
import { 
  StyleSheet, Text, View, ScrollView, TouchableOpacity, 
  SafeAreaView, StatusBar, Alert 
} from 'react-native';

const INITIAL_ASSETS = [
  {
    id: '1',
    name: 'Lombardo - Mobile Cube',
    type: 'Trailer #104',
    gallons: 120,
    maxGallons: 1000,
    status: 'LOW LEVEL',
    lastDrop: 'N/A',
  },
  {
    id: '2',
    name: 'A&A Asphalt - Main',
    type: 'Stationary Shop Tank',
    gallons: 420,
    maxGallons: 500,
    status: 'OPERATIONAL',
    lastDrop: 'Mar 25: +300 GAL (Verified)',
  }
];

export default function App() {
  const [assets, setAssets] = useState(INITIAL_ASSETS);
  const [isDemoRunning, setIsDemoRunning] = useState(false);
  const [logs, setLogs] = useState(["System Ready - Monitoring active..."]);

  // --- VENDOR VALIDATION DEMO (Daylight Optimized) ---
  const simulateVendorDrop = () => {
    if (isDemoRunning) return;
    setIsDemoRunning(true);
    setLogs(prev => ["Vendor detected: Fueling in progress...", ...prev]);

    let currentFill = 120;
    const interval = setInterval(() => {
      currentFill += 40;
      setAssets(prev => prev.map(asset => 
        asset.id === '1' ? { ...asset, gallons: currentFill, status: 'RECEIVING' } : asset
      ));

      if (currentFill >= 800) {
        clearInterval(interval);
        setIsDemoRunning(false);
        setAssets(prev => prev.map(asset => 
          asset.id === '1' ? { ...asset, status: 'VERIFIED', lastDrop: 'Mar 28: +680 GAL (Match)' } : asset
        ));
        setLogs(prev => ["✅ DROP VALIDATED: 680 Gallons received.", ...prev]);
        Alert.alert("Drop Verified", "Invoice matches actual tank intake.");
      }
    }, 800);
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'VERIFIED': return '#27ae60';
      case 'LOW LEVEL': return '#c0392b';
      case 'RECEIVING': return '#f39c12';
      default: return '#7f8c8d';
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      
      <View style={styles.header}>
        <Text style={styles.brand}>LEVELONE</Text>
        <Text style={styles.subBrand}>INVENTORY AUDIT | SCOREKINGS LLC</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {assets.map((asset) => (
          <TouchableOpacity 
            key={asset.id} 
            onLongPress={asset.id === '1' ? simulateVendorDrop : null}
            style={[styles.card, asset.status === 'LOW LEVEL' ? styles.alertBorder : null]}
          >
            <View style={styles.cardHeader}>
              <View>
                <Text style={styles.assetName}>{asset.name}</Text>
                <Text style={styles.assetType}>{asset.type}</Text>
              </View>
              {/* COMPACT BADGE - REVERTED TO PREVIOUS STYLE */}
              <View style={[styles.badge, { backgroundColor: getStatusColor(asset.status) }]}>
                <Text style={styles.badgeText}>{asset.status}</Text>
              </View>
            </View>

            <View style={styles.mainStat}>
              <Text style={styles.statValue}>{asset.gallons}</Text>
              <Text style={styles.unit}>GAL</Text>
            </View>
            
            <View style={styles.gaugeContainer}>
               <View style={[styles.gaugeFill, { 
                 width: `${(asset.gallons/asset.maxGallons)*100}%`, 
                 backgroundColor: getStatusColor(asset.status) 
               }]} />
            </View>

            <View style={styles.footerRow}>
              <Text style={styles.footerLabel}>AUDIT STATUS</Text>
              <Text style={styles.footerValue}>{asset.lastDrop}</Text>
            </View>
          </TouchableOpacity>
        ))}

        <Text style={styles.logTitle}>REAL-TIME AUDIT LOG</Text>
        <View style={styles.logBox}>
          {logs.map((log, i) => (
            <Text key={i} style={styles.logLine}> {log}</Text>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F2F2F7' },
  header: { padding: 20, backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderBottomColor: '#D1D1D6' },
  brand: { color: '#007AFF', fontSize: 20, fontWeight: '900', letterSpacing: 1 },
  subBrand: { color: '#8E8E93', fontSize: 10, fontWeight: '600', marginTop: 2 },
  scrollContent: { padding: 16 },
  card: { backgroundColor: '#FFFFFF', borderRadius: 12, padding: 16, marginBottom: 16, 
          shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 3, elevation: 2 },
  alertBorder: { borderLeftWidth: 4, borderLeftColor: '#c0392b' },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 },
  assetName: { color: '#1C1C1E', fontSize: 15, fontWeight: '700' },
  assetType: { color: '#8E8E93', fontSize: 11, marginTop: 1 },
  badge: { paddingHorizontal: 6, paddingVertical: 3, borderRadius: 4 }, // Reverted to micro-style
  badgeText: { color: '#FFF', fontSize: 9, fontWeight: '900' }, // Reverted to micro-style
  mainStat: { flexDirection: 'row', alignItems: 'baseline', marginVertical: 8 },
  statValue: { color: '#1C1C1E', fontSize: 38, fontWeight: '900' },
  unit: { fontSize: 13, color: '#8E8E93', marginLeft: 4, fontWeight: '700' },
  gaugeContainer: { height: 8, backgroundColor: '#E5E5EA', borderRadius: 4, marginBottom: 12, overflow: 'hidden' },
  gaugeFill: { height: '100%' },
  footerRow: { borderTopWidth: 1, borderTopColor: '#F2F2F7', paddingTop: 8 },
  footerLabel: { color: '#8E8E93', fontSize: 9, fontWeight: '800' },
  footerValue: { color: '#1C1C1E', fontSize: 12, fontWeight: '600', marginTop: 1 },
  logTitle: { color: '#8E8E93', fontSize: 11, fontWeight: '800', marginVertical: 8, marginLeft: 4 },
  logBox: { backgroundColor: '#E5E5EA', borderRadius: 8, padding: 12 },
  logLine: { color: '#1C1C1E', fontSize: 12, fontWeight: '500', marginBottom: 4 }
});