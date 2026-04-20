import React, { useState, useEffect, useRef } from 'react';
import {
  StyleSheet, Text, View, ScrollView, TouchableOpacity,
  SafeAreaView, StatusBar, Alert, ActivityIndicator, Animated
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Notifications from 'expo-notifications';
import { getToken, removeToken } from '../../utils/auth';

const API_BASE = "https://server-core-1-1.onrender.com/api/v1";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export default function DashboardScreen({ navigation }) {
  const [assets, setAssets] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [logs, setLogs] = useState(["📡 System Live - Monitoring East Point Infrastructure..."]);

  // Dynamic mapping for multiple gauges
  const animatedWidths = useRef({}).current;
  const statusTracker = useRef({});

  useEffect(() => {
    let isMounted = true;
    const fetchAssets = async () => {
      try {
        const token = await getToken();
        if (!token) {
          navigation.reset({ index: 0, routes: [{ name: 'Login' }] });
          return;
        }

        const response = await fetch(`${API_BASE}/assets`, {
          method: 'GET',
          headers: { 'Authorization': `Bearer ${token}` },
        });

        const data = await response.json();
        
        if (isMounted && data && Array.isArray(data)) {
          // Filter for only water assets for this portal
          const waterAssets = data.filter(a => a.industry === 'water');
          setAssets(waterAssets);
          
          waterAssets.forEach(asset => {
            if (!animatedWidths[asset.id]) {
              animatedWidths[asset.id] = new Animated.Value(0);
            }

            // Fill based on 80ft base height
            const fillLevel = asset.levelFeet / 80;
            
            Animated.timing(animatedWidths[asset.id], {
              toValue: Math.max(0.05, Math.min(1, fillLevel)),
              duration: 800, 
              useNativeDriver: false, 
            }).start();

            // Handle logging per-asset
            if (asset.status !== statusTracker.current[asset.id]) {
               if (asset.status === 'CRITICAL LOW') {
                 setLogs(prev => [`🚨 ALERT: ${asset.name} below 17ft.`, ...prev]);
               }
               statusTracker.current[asset.id] = asset.status;
            }
          });
          
          if (isLoading) setIsLoading(false);
        }
      } catch (error) {
        if (isMounted) setIsLoading(false);
      }
    };

    const interval = setInterval(fetchAssets, 2000);
    fetchAssets();
    return () => { isMounted = false; clearInterval(interval); };
  }, [navigation]);

  const getStatusColor = (status) => {
    switch(status) {
      case 'CRITICAL LOW': return '#c0392b';
      case 'OVERFLOW RISK': return '#f39c12';
      case 'OPERATIONAL': return '#27ae60';
      default: return '#007AFF';
    }
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Syncing East Point Telemetry...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <View style={styles.header}>
        <View>
          <Text style={styles.brand}>EAST POINT</Text>
          <Text style={styles.subBrand}>WATER AUTHORITY PORTAL</Text>
        </View>
        <TouchableOpacity onPress={() => navigation.navigate('Settings')}>
          <Ionicons name="options-outline" size={24} color="#007AFF" />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.sectionTitle}>ACTIVE INFRASTRUCTURE</Text>
        
        {assets.map((asset) => (
          <View key={asset.id} style={[styles.card, asset.status === 'CRITICAL LOW' ? styles.alertBorder : null]}>
            <View style={styles.cardHeader}>
              <View>
                <Text style={styles.assetName}>{asset.name}</Text>
                <Text style={styles.assetType}>SignalFire RANGER • Node {asset.id}</Text>
              </View>
              <View style={[styles.badge, { backgroundColor: getStatusColor(asset.status) }]}>
                <Text style={styles.badgeText}>{asset.status}</Text>
              </View>
            </View>

            <View style={styles.statsRow}>
              <View style={styles.mainStat}>
                <Text style={styles.statValue}>{asset.levelFeet.toFixed(1)}</Text>
                <Text style={styles.unit}>FT</Text>
              </View>
              <View style={styles.divider} />
              <View style={styles.mainStat}>
                <Text style={styles.statValue}>{asset.pressure.toFixed(1)}</Text>
                <Text style={styles.unit}>PSI</Text>
              </View>
            </View>
            
            <View style={styles.gaugeContainer}>
               <Animated.View style={[styles.gaugeFill, { 
                 flex: animatedWidths[asset.id] || 0.05, 
                 backgroundColor: getStatusColor(asset.status) 
               }]} />
               <Animated.View style={{ flex: Animated.subtract(1, animatedWidths[asset.id] || 0.05) }} />
            </View>

            <View style={styles.footerRow}>
              <Text style={styles.footerLabel}>LAST UPDATE: LIVE</Text>
              <Text style={styles.footerLabel}>THRESHOLD: 78 PSI MAX</Text>
            </View>
          </View>
        ))}

        <Text style={styles.logTitle}>INCIDENT & EVENT LOG</Text>
        <View style={styles.logBox}>
          {logs.slice(0, 4).map((log, i) => (
            <Text key={i} style={styles.logLine}> {log}</Text>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F2F2F7' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 12, color: '#8E8E93', fontWeight: '600' },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    padding: 20, backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderBottomColor: '#D1D1D6'
  },
  brand: { color: '#1C1C1E', fontSize: 20, fontWeight: '900', letterSpacing: 1 },
  subBrand: { color: '#007AFF', fontSize: 10, fontWeight: '800', marginTop: 2 },
  sectionTitle: { fontSize: 12, color: '#8E8E93', fontWeight: '700', marginBottom: 12, marginLeft: 4 },
  scrollContent: { padding: 16 },
  card: { backgroundColor: '#FFFFFF', borderRadius: 16, padding: 16, marginBottom: 20,
    shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 3 },
  alertBorder: { borderLeftWidth: 5, borderLeftColor: '#c0392b' },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 15 },
  assetName: { color: '#1C1C1E', fontSize: 17, fontWeight: '800' },
  assetType: { color: '#8E8E93', fontSize: 11, marginTop: 2 },
  badge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  badgeText: { color: '#FFF', fontSize: 10, fontWeight: '900' },
  statsRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', marginVertical: 10 },
  mainStat: { alignItems: 'center' },
  divider: { height: 30, width: 1, backgroundColor: '#E5E5EA' },
  statValue: { color: '#1C1C1E', fontSize: 32, fontWeight: '900' },
  unit: { fontSize: 12, color: '#8E8E93', fontWeight: '700', marginTop: -4 },
  gaugeContainer: { height: 12, backgroundColor: '#E5E5EA', borderRadius: 6, marginVertical: 15, overflow: 'hidden', flexDirection: 'row' },
  gaugeFill: { height: '100%' },
  footerRow: { flexDirection: 'row', justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: '#F2F2F7', paddingTop: 10 },
  footerLabel: { color: '#8E8E93', fontSize: 10, fontWeight: '800' },
  logTitle: { color: '#8E8E93', fontSize: 11, fontWeight: '800', marginVertical: 8, marginLeft: 4 },
  logBox: { backgroundColor: '#1C1C1E', borderRadius: 12, padding: 16 },
  logLine: { color: '#27ae60', fontSize: 12, fontWeight: '600', marginBottom: 6, fontFamily: 'Courier' }
});