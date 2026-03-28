import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, Text, View, ScrollView, TouchableOpacity, 
  SafeAreaView, StatusBar, Alert, Animated 
} from 'react-native';

const INITIAL_ASSETS = [
  {
    id: '1',
    name: 'Lombardo - Mobile Cube',
    type: 'Trailer #104',
    gallons: 120, // Start low for the "Drop" demo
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

  // --- THE VENDOR VALIDATION DEMO ---
  const simulateVendorDrop = () => {
    if (isDemoRunning) return;
    setIsDemoRunning(true);
    
    setLogs(prev => ["Vendor detected: Fueling in progress...", ...prev]);

    let currentFill = 120;
    const interval = setInterval(() => {
      currentFill += 40; // Simulate rapid filling
      
      setAssets(prev => prev.map(asset => {
        if (asset.id === '1') {
          return { ...asset, gallons: currentFill, status: 'RECEIVING FUEL' };
        }
        return asset;
      }));

      if (currentFill >= 800) {
        clearInterval(interval);
        setIsDemoRunning(false);
        setAssets(prev => prev.map(asset => 
          asset.id === '1' ? { ...asset, status: 'VERIFIED', lastDrop: 'Mar 28: +680 GAL (Match)' } : asset
        ));
        setLogs(prev => ["✅ DROP VALIDATED: 680 Gallons received. Invoice Match.", ...prev]);
        Alert.alert("Vendor Validation Complete", "The system confirmed the exact gallons added matches the vendor meter.");
      }
    }, 800);
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      <View style={styles.header}>
        <Text style={styles.brand}>LEVELONE</Text>
        <Text style={styles.subBrand}>INVENTORY AUDIT | SCOREKINGS LLC</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {assets.map((asset) => (
          <TouchableOpacity 
            key={asset.id} 
            onLongPress={asset.id === '1' ? simulateVendorDrop : null}
            style={[styles.card, asset.status === 'VERIFIED' ? styles.successBorder : null]}
          >
            <View style={styles.cardHeader}>
              <Text style={styles.assetName}>{asset.name}</Text>
              <View style={[styles.badge, { backgroundColor: asset.status === 'VERIFIED' ? '#2ecc71' : '#e67e22' }]}>
                <Text style={styles.badgeText}>{asset.status}</Text>
              </View>
            </View>

            <Text style={styles.statValue}>{asset.gallons} <Text style={styles.unit}>GAL</Text></Text>
            
            <View style={styles.gaugeContainer}>
               <View style={[styles.gaugeFill, { width: `${(asset.gallons/asset.maxGallons)*100}%` }]} />
            </View>

            <View style={styles.footerRow}>
              <Text style={styles.footerLabel}>LAST VALIDATED DROP:</Text>
              <Text style={styles.footerValue}>{asset.lastDrop}</Text>
            </View>
          </TouchableOpacity>
        ))}

        <Text style={styles.logTitle}>SYSTEM AUDIT LOG</Text>
        <View style={styles.logBox}>
          {logs.map((log, i) => (
            <Text key={i} style={styles.logLine}>• {log}</Text>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0A0A0A' },
  header: { padding: 20, backgroundColor: '#111', borderBottomWidth: 1, borderBottomColor: '#222' },
  brand: { color: '#00D1FF', fontSize: 22, fontWeight: '900', letterSpacing: 2 },
  subBrand: { color: '#666', fontSize: 10, marginTop: 4 },
  scrollContent: { padding: 15 },
  card: { backgroundColor: '#151515', borderRadius: 12, padding: 20, marginBottom: 15, borderWide: 1, borderColor: '#222' },
  successBorder: { borderColor: '#2ecc71', borderWidth: 1.5 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 15 },
  assetName: { color: '#FFF', fontSize: 16, fontWeight: '700' },
  badge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4 },
  badgeText: { color: '#FFF', fontSize: 9, fontWeight: '900' },
  statValue: { color: '#FFF', fontSize: 36, fontWeight: '900' },
  unit: { fontSize: 16, color: '#00D1FF' },
  gaugeContainer: { height: 8, backgroundColor: '#222', borderRadius: 4, marginVertical: 15, overflow: 'hidden' },
  gaugeFill: { height: '100%', backgroundColor: '#00D1FF' },
  footerRow: { borderTopWidth: 1, borderTopColor: '#222', paddingTop: 10, marginTop: 5 },
  footerLabel: { color: '#555', fontSize: 10, fontWeight: 'bold' },
  footerValue: { color: '#AAA', fontSize: 12, marginTop: 2 },
  logTitle: { color: '#666', fontSize: 12, fontWeight: 'bold', marginTop: 10, marginBottom: 10 },
  logBox: { backgroundColor: '#111', borderRadius: 8, padding: 15 },
  logLine: { color: '#00D1FF', fontSize: 12, marginBottom: 5, fontFamily: 'Courier' }
});