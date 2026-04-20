import React, { useState, useEffect, useRef } from 'react';
import {
  StyleSheet, Text, View, ScrollView, TouchableOpacity,
  SafeAreaView, StatusBar, ActivityIndicator, Animated, Easing
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getToken } from '../../utils/auth';

const API_BASE = "https://server-core-1-1.onrender.com/api/v1";

export default function DashboardScreen({ navigation }) {
  const [assets, setAssets] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const pulseAnim = useRef(new Animated.Value(1)).current;

  // Start a continuous pulse animation for alerts
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.2, duration: 800, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 800, useNativeDriver: true })
      ])
    ).start();
  }, []);

  useEffect(() => {
    let isMounted = true;
    const fetchAssets = async () => {
      try {
        const token = await getToken();
        const response = await fetch(`${API_BASE}/assets`, {
          method: 'GET',
          headers: { 'Authorization': `Bearer ${token}` },
        });
        const data = await response.json();
        if (isMounted) {
          setAssets(data.filter(a => a.industry === 'water'));
          setIsLoading(false);
        }
      } catch (e) {
        if (isMounted) setIsLoading(false);
      }
    };

    const interval = setInterval(fetchAssets, 2000);
    fetchAssets();
    return () => { isMounted = false; clearInterval(interval); };
  }, []);

  const getStatusTheme = (status) => {
    switch(status) {
      case 'CRITICAL LOW': return { color: '#c0392b', icon: 'alert-circle' };
      case 'OVERFLOW RISK': return { color: '#f39c12', icon: 'warning' };
      default: return { color: '#27ae60', icon: 'checkmark-circle' };
    }
  };

  if (isLoading) return (
    <View style={styles.centered}><ActivityIndicator size="large" color="#007AFF" /></View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.header}>
        <Text style={styles.brand}>EAST POINT <Text style={styles.subBrand}>LIVE</Text></Text>
        <TouchableOpacity onPress={() => navigation.navigate('Settings')}>
          <Ionicons name="cog-outline" size={26} color="#1C1C1E" />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={{ padding: 16 }}>
        {assets.map((asset) => {
          const theme = getStatusTheme(asset.status);
          const isAlert = asset.status !== 'OPERATIONAL';

          return (
            <View key={asset.id} style={[styles.card, isAlert && { borderColor: theme.color, borderLightWidth: 2 }]}>
              <View style={styles.cardHeader}>
                <View>
                  <Text style={styles.assetName}>{asset.name}</Text>
                  <Text style={styles.nodeId}>NODE: {asset.id} • RANGER SERIES</Text>
                </View>
                {isAlert && (
                  <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
                    <Ionicons name={theme.icon} size={24} color={theme.color} />
                  </Animated.View>
                )}
              </View>

              <View style={styles.dataGrid}>
                <View style={styles.dataPoint}>
                  <Text style={styles.dataLabel}>PRESSURE</Text>
                  <Text style={[styles.dataValue, isAlert && { color: theme.color }]}>
                    {asset.pressure.toFixed(1)} <Text style={styles.dataUnit}>PSI</Text>
                  </Text>
                </View>
                <View style={styles.divider} />
                <View style={styles.dataPoint}>
                  <Text style={styles.dataLabel}>LEVEL</Text>
                  <Text style={styles.dataValue}>
                    {asset.levelFeet.toFixed(1)} <Text style={styles.dataUnit}>FT</Text>
                  </Text>
                </View>
              </View>

              {/* Threshold indicator bar */}
              <View style={styles.track}>
                <View style={[styles.fill, { 
                  width: `${Math.min((asset.pressure / 85) * 100, 100)}%`, 
                  backgroundColor: theme.color 
                }]} />
              </View>

              <View style={styles.cardFooter}>
                <Text style={styles.footerText}>CALIBRATION: {asset.thresholds?.minPSI}-{asset.thresholds?.maxPSI} PSI</Text>
                <Text style={styles.footerText}>STATUS: {asset.status}</Text>
              </View>
            </View>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F2F2F7' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { flexDirection: 'row', justifyContent: 'space-between', padding: 20, backgroundColor: '#FFF', alignItems: 'center' },
  brand: { fontSize: 22, fontWeight: '900', color: '#1C1C1E' },
  subBrand: { color: '#007AFF' },
  card: { backgroundColor: '#FFF', borderRadius: 20, padding: 20, marginBottom: 16, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 10, elevation: 2 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  assetName: { fontSize: 18, fontWeight: '800', color: '#1C1C1E' },
  nodeId: { fontSize: 10, color: '#8E8E93', fontWeight: '600', marginTop: 2 },
  dataGrid: { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', marginBottom: 20 },
  dataPoint: { alignItems: 'center' },
  dataLabel: { fontSize: 10, fontWeight: '700', color: '#8E8E93', marginBottom: 4 },
  dataValue: { fontSize: 28, fontWeight: '900', color: '#1C1C1E' },
  dataUnit: { fontSize: 12, fontWeight: '600', color: '#8E8E93' },
  divider: { width: 1, height: 30, backgroundColor: '#E5E5EA' },
  track: { height: 8, backgroundColor: '#E5E5EA', borderRadius: 4, overflow: 'hidden' },
  fill: { height: '100%' },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 15, borderTopWidth: 0.5, borderTopColor: '#F2F2F7', paddingTop: 10 },
  footerText: { fontSize: 9, fontWeight: '700', color: '#C7C7CC' }
});