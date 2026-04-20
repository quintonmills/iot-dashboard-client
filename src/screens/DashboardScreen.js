import React, { useState, useEffect, useRef } from 'react';
import {
  StyleSheet, Text, View, ScrollView, TouchableOpacity,
  SafeAreaView, StatusBar, Alert, ActivityIndicator, Animated
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Notifications from 'expo-notifications';
import { getToken, removeToken } from '../../utils/auth';
import { registerForPushNotificationsAsync } from '../services/NotificationManager';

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
  const [logs, setLogs] = useState(["📡 System Live - Monitoring HaaS Nodes..."]);

  // We'll use a map of animated values to handle multiple gauges independently
  const animatedWidths = useRef({}).current;
  const statusTracker = useRef('');

  useEffect(() => {
    const setupNotifications = async () => {
      try {
        const authToken = await getToken();
        const expoPushToken = await registerForPushNotificationsAsync();
        if (expoPushToken && authToken) {
          await fetch(`${API_BASE}/users/push-token`, {
            method: 'POST',
            headers: { 
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${authToken}` 
            },
            body: JSON.stringify({ token: expoPushToken }),
          });
        }
      } catch (error) {
        console.log("Push Registration Error:", error);
      }
    };
    setupNotifications();
  }, []);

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

        if (response.status === 401) {
          await removeToken();
          navigation.reset({ index: 0, routes: [{ name: 'Login' }] });
          return;
        }

        const data = await response.json();
        
        if (isMounted && data && Array.isArray(data)) {
          setAssets(data);
          
          // Update animations for each asset
          data.forEach(asset => {
            if (!animatedWidths[asset.id]) {
              animatedWidths[asset.id] = new Animated.Value(0);
            }

            // Industry-specific fill calculation
            let fillLevel = 0;
            if (asset.industry === 'water') {
              fillLevel = asset.levelFeet / 80; // Based on your 80ft base
            } else {
              fillLevel = asset.gallons / asset.maxGallons;
            }
            
            Animated.timing(animatedWidths[asset.id], {
              toValue: Math.max(0.05, Math.min(1, fillLevel)),
              duration: 800, 
              useNativeDriver: false, 
            }).start();
          });

          // Log handling for the primary asset
          const currentStatus = data[0]?.status;
          if (currentStatus && currentStatus !== statusTracker.current) {
            if (currentStatus === 'VERIFIED') setLogs(prev => ["✅ DROP VALIDATED: Audit Complete.", ...prev]);
            else if (currentStatus === 'CRITICAL LOW') setLogs(prev => ["🚨 ALERT: Water Level Critical.", ...prev]);
            else if (currentStatus === 'LOW LEVEL') setLogs(prev => ["⚠️ ALERT: Fuel Inventory Low.", ...prev]);
            statusTracker.current = currentStatus;
          }
          if (isLoading) setIsLoading(false);
        }
      } catch (error) {
        if (isMounted) setIsLoading(false);
      }
    };

    const interval = setInterval(fetchAssets, 2000); // 2s polling is safer for Render free tier
    fetchAssets();
    return () => { isMounted = false; clearInterval(interval); };
  }, [navigation]);

  const handleLongPress = async (asset) => {
    if (asset.industry !== 'fuel') return; // Simulation only for fuel right now
    const isFull = asset.status === 'VERIFIED' || asset.gallons >= 800;
    const endpoint = isFull ? "/simulate/reset" : "/simulate/vendor-drop";

    try {
      const token = await getToken();
      await fetch(`${API_BASE}${endpoint}`, { 
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
    } catch (error) {
      Alert.alert("Link Error", "Backend unreachable.");
    }
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'VERIFIED': return '#27ae60';
      case 'CRITICAL LOW':
      case 'LOW LEVEL': return '#c0392b';
      case 'OVERFLOW RISK':
      case 'RECEIVING': return '#f39c12';
      case 'OPERATIONAL': return '#007AFF';
      default: return '#007AFF';
    }
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Syncing HaaS Telemetry...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <View style={styles.header}>
        <View>
          <Text style={styles.brand}>LEVELONE</Text>
          <Text style={styles.subBrand}>HaaS PLATFORM | SCOREKINGS LLC</Text>
        </View>
        <TouchableOpacity onPress={() => navigation.navigate('Settings')}>
          <Ionicons name="settings-outline" size={24} color="#007AFF" />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {assets.map((asset) => {
          const isWater = asset.industry === 'water';
          const displayFlex = animatedWidths[asset.id] || new Animated.Value(0.05);

          return (
            <TouchableOpacity 
              key={asset.id} 
              onLongPress={() => handleLongPress(asset)}
              delayLongPress={500}
              style={[styles.card, (asset.status.includes('LOW') || asset.status.includes('CRITICAL')) ? styles.alertBorder : null]}
            >
              <View style={styles.cardHeader}>
                <View>
                  <Text style={styles.assetName}>{asset.name}</Text>
                  <Text style={styles.assetType}>{asset.type} • {isWater ? 'PSI NODE' : 'ULTRASONIC'}</Text>
                </View>
                <View style={[styles.badge, { backgroundColor: getStatusColor(asset.status) }]}>
                  <Text style={styles.badgeText}>{asset.status}</Text>
                </View>
              </View>

              <View style={styles.mainStat}>
                <Text style={styles.statValue}>
                  {isWater ? asset.levelFeet.toFixed(1) : Math.round(asset.gallons)}
                </Text>
                <Text style={styles.unit}>{isWater ? 'FT' : 'GAL'}</Text>
                
                {isWater && (
                  <View style={{marginLeft: 'auto', alignItems: 'flex-end'}}>
                    <Text style={styles.secondaryStat}>{asset.pressure.toFixed(1)} PSI</Text>
                  </View>
                )}
              </View>
              
              <View style={styles.gaugeContainer}>
                 <Animated.View style={[styles.gaugeFill, { 
                   flex: displayFlex, 
                   backgroundColor: getStatusColor(asset.status) 
                 }]} />
                 <Animated.View style={{ flex: Animated.subtract(1, displayFlex) }} />
              </View>

              <View style={styles.footerRow}>
                 <View style={{flexDirection: 'row', justifyContent: 'space-between'}}>
                  <Text style={styles.footerLabel}>{isWater ? 'HYDROSTATIC HEAD' : 'AUDIT STATUS'}</Text>
                  <Text style={styles.footerLabel}>NODE: {asset.id}</Text>
                </View>
                <Text style={styles.footerValue}>{isWater ? `Current Head Pressure: ${asset.pressure} PSI` : (asset.lastDrop || 'No recent activity')}</Text>
              </View>
            </TouchableOpacity>
          );
        })}

        <Text style={styles.logTitle}>PLATFORM EVENT LOG</Text>
        <View style={styles.logBox}>
          {logs.slice(0, 5).map((log, i) => (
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
  secondaryStat: { color: '#8E8E93', fontSize: 18, fontWeight: '700' },
  unit: { fontSize: 13, color: '#8E8E93', marginLeft: 4, fontWeight: '700' },
  gaugeContainer: { height: 10, backgroundColor: '#E5E5EA', borderRadius: 5, marginBottom: 12, overflow: 'hidden', flexDirection: 'row' },
  gaugeFill: { height: '100%' },
  footerRow: { borderTopWidth: 1, borderTopColor: '#F2F2F7', paddingTop: 8 },
  footerLabel: { color: '#8E8E93', fontSize: 9, fontWeight: '800' },
  footerValue: { color: '#1C1C1E', fontSize: 12, fontWeight: '600', marginTop: 1 },
  logTitle: { color: '#8E8E93', fontSize: 11, fontWeight: '800', marginVertical: 8, marginLeft: 4 },
  logBox: { backgroundColor: '#E5E5EA', borderRadius: 8, padding: 12 },
  logLine: { color: '#1C1C1E', fontSize: 12, fontWeight: '500', marginBottom: 4 }
});