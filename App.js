import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, Text, View, ScrollView, TouchableOpacity, 
  SafeAreaView, StatusBar, Alert, ActivityIndicator 
} from 'react-native';

// CURRENT NETWORK IP
const API_BASE = "http://10.0.0.217:3001/api/v1";

export default function App() {
  const [assets, setAssets] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [logs, setLogs] = useState(["System Ready - Monitoring active..."]);
  const [lastStatus, setLastStatus] = useState('');

  useEffect(() => {
    const fetchAssets = async () => {
      try {
        const response = await fetch(`${API_BASE}/assets`);
        const data = await response.json();
        setAssets(data);
        
        // --- SMART LOGGING ---
        // Only trigger the emoji log when the server switches to 'VERIFIED'
        if (data[0].status === 'VERIFIED' && lastStatus !== 'VERIFIED') {
            setLogs(prev => ["✅ DROP VALIDATED: 680 Gallons matched.", ...prev]);
            setLastStatus('VERIFIED');
        }
        
        if (isLoading) setIsLoading(false);
      } catch (error) {
        console.error("Telemetry Link Error");
      }
    };
    const interval = setInterval(fetchAssets, 500); 
    fetchAssets();
    return () => clearInterval(interval);
  }, [lastStatus]);

  const handleLongPress = async (asset) => {
    if (asset.id !== '1') return;

    const isFull = asset.status === 'VERIFIED' || asset.gallons >= 800;
    const endpoint = isFull ? "/simulate/reset" : "/simulate/vendor-drop";
    
    if (isFull) {
        setLogs(prev => ["♻️ System Reset to Baseline.", ...prev]);
        setLastStatus('LOW LEVEL');
    } else {
        // Professional log for the start of the action
        setLogs(prev => ["🚀 Gradual Fuel Drop Started...", ...prev]);
        setLastStatus('RECEIVING');
    }
    
    try {
      await fetch(`${API_BASE}${endpoint}`, { method: 'POST' });
    } catch (error) {
      Alert.alert("Link Error", "Backend unreachable.");
    }
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'VERIFIED': return '#27ae60';
      case 'LOW LEVEL': return '#c0392b';
      case 'RECEIVING': return '#f39c12';
      default: return '#7f8c8d';
    }
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Syncing Telemetry...</Text>
      </View>
    );
  }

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
            onLongPress={() => handleLongPress(asset)}
            style={[styles.card, asset.status === 'LOW LEVEL' ? styles.alertBorder : null]}
          >
            <View style={styles.cardHeader}>
              <View>
                <Text style={styles.assetName}>{asset.name}</Text>
                <Text style={styles.assetType}>{asset.type}</Text>
              </View>
              <View style={[styles.badge, { backgroundColor: getStatusColor(asset.status) }]}>
                <Text style={styles.badgeText}>{asset.status}</Text>
              </View>
            </View>

            <View style={styles.mainStat}>
              <Text style={styles.statValue}>{Math.round(asset.gallons)}</Text>
              <Text style={styles.unit}>GAL</Text>
            </View>
            
            <View style={styles.gaugeContainer}>
               <View style={[styles.gaugeFill, { 
                 width: `${(asset.gallons/asset.maxGallons)*100}%`, 
                 backgroundColor: getStatusColor(asset.status) 
               }]} />
            </View>

            <View style={styles.footerRow}>
               <View style={{flexDirection: 'row', justifyContent: 'space-between'}}>
                <Text style={styles.footerLabel}>AUDIT STATUS</Text>
                <Text style={styles.footerLabel}>NODE: 811-{asset.id}</Text>
              </View>
              <Text style={styles.footerValue}>{asset.lastDrop}</Text>
            </View>
          </TouchableOpacity>
        ))}

        <Text style={styles.logTitle}>REAL-TIME AUDIT LOG</Text>
        
        <View style={styles.logBox}>
          <ScrollView nestedScrollEnabled={true} style={{ height: 120 }}>
            {logs.map((log, i) => (
              <Text key={i} style={styles.logLine}> {log}</Text>
            ))}
          </ScrollView>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F2F2F7' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 12, color: '#8E8E93', fontWeight: '600' },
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
  badge: { paddingHorizontal: 6, paddingVertical: 3, borderRadius: 4 },
  badgeText: { color: '#FFF', fontSize: 9, fontWeight: '900' },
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