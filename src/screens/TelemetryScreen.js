import React, { useState, useEffect, useCallback } from 'react';
import { 
  StyleSheet, Text, View, SafeAreaView, TouchableOpacity, 
  ScrollView, Dimensions, ActivityIndicator, StatusBar 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getToken } from '../../utils/auth'; 

const { width } = Dimensions.get('window');
const API_BASE_URL = "https://server-core-1-1.onrender.com/api/v1";

export default function TelemetryScreen({ route, navigation }) {
  const { nodeId, industry = 'water' } = route.params; 
  const [loading, setLoading] = useState(true);
  const [telemetry, setTelemetry] = useState({
    current: { pressure_psi: 0, battery_voltage: 0, rssi: 0 },
    trend: []
  });

  // Dynamic Theme Configuration
  const isFuel = industry === 'fuel';
  const theme = {
    primary: isFuel ? '#F39C12' : '#007AFF', // Amber for Fuel, Blue for Water
    secondary: isFuel ? '#FEF9E7' : '#F0F7FF',
    label: isFuel ? 'LIVE FUEL LEVEL' : 'LIVE SYSTEM PRESSURE',
    unit: isFuel ? '%' : 'PSI',
    chartIcon: isFuel ? 'beaker-outline' : 'stats-chart'
  };

  const fetchTelemetry = useCallback(async () => {
    try {
      const token = await getToken();

      const response = await fetch(`${API_BASE_URL}/assets/${nodeId}/telemetry`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (response.ok) {
        const data = await response.json();


        setTelemetry({
          current: data.current || { pressure_psi: 0, battery_voltage: 0, rssi: 0 },
          trend: data.trend || []
        });


      }
    } catch (error) {
      console.error("❌ Polling Error:", error);
    } finally {
      setLoading(false);
    }
  }, [nodeId]);

  useEffect(() => {
    fetchTelemetry();


    const pollInterval = setInterval(fetchTelemetry, 3000);

    return () => clearInterval(pollInterval);
  }, [fetchTelemetry]);


  const calculateStats = () => {
    const trend = telemetry.trend;
    if (!trend || trend.length === 0) return { avg: "0.0", peak: "0.0", min: "0.0" };

    const sum = trend.reduce((a, b) => a + b, 0);
    return { 
      avg: (sum / trend.length).toFixed(1), 
      peak: Math.max(...trend).toFixed(1), 
      min: Math.min(...trend).toFixed(1) 
    };
  };

  const stats = calculateStats();

  if (loading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color={theme.primary} />
        <Text style={styles.loaderText}>CONNECTING TO NODE...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />

      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={[styles.backButton, { backgroundColor: theme.secondary }]}>
          <Ionicons name="chevron-back" size={24} color={theme.primary} />
        </TouchableOpacity>
        
        <View style={styles.headerCenter}>
          <Text style={styles.brand}>LEVEL<Text style={{ color: theme.primary }}>ONE</Text></Text>
          <Text style={styles.headerSubtitle}>{industry} • UUID: {nodeId.substring(0, 8).toUpperCase()}</Text>
        </View>

        <TouchableOpacity style={styles.settingsButton}>
          <Ionicons name="options-outline" size={22} color={theme.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        
        {/* BIG GAUGE */}
        <View style={styles.gaugeContainer}>
          <Text style={styles.label}>{theme.label}</Text>
          <Text style={styles.bigValue}>
            {parseFloat(telemetry.current?.pressure_psi || 0).toFixed(1)}
            <Text style={styles.unit}> {theme.unit}</Text>
          </Text>
          <View style={styles.statusRow}>
            <View style={styles.liveDot} />
            <Text style={styles.statusText}>ENCRYPTED LINK ACTIVE</Text>
          </View>
        </View>

        {/* TREND CARD */}
        <View style={styles.graphCard}>
          <View style={styles.graphHeader}>
            <View>
              <Text style={styles.graphTitle}>24-Hour Trend</Text>
              <Text style={styles.graphSub}>Recent Telemetry Packets</Text>
            </View>
            <Ionicons name={theme.chartIcon} size={20} color={theme.primary} />
          </View>
          
          <View style={styles.chartArea}>
            {telemetry.trend.length > 0 ? (
              telemetry.trend.map((val, i) => (
                <View key={i} style={styles.barContainer}>
                  <View style={[styles.bar, { backgroundColor: theme.primary, height: Math.min((val / 100) * 150, 150) }]} />
                </View>
              ))
            ) : (
              <Text style={styles.noDataText}>Awaiting Historical Data...</Text>
            )}
          </View>
          
          <View style={styles.legend}>
            <View>
              <Text style={styles.legendLabel}>AVERAGE</Text>
              <Text style={styles.legendValue}>{stats.avg} {theme.unit}</Text>
            </View>
            <View style={styles.vDivider} />
            <View>
              <Text style={styles.legendLabel}>PEAK</Text>
              <Text style={styles.legendValue}>{stats.peak} {theme.unit}</Text>
            </View>
            <View style={styles.vDivider} />
            <View>
              <Text style={styles.legendLabel}>MIN</Text>
              <Text style={styles.legendValue}>{stats.min} {theme.unit}</Text>
            </View>
          </View>
        </View>

        {/* DIAGNOSTICS CARD */}
        <View style={styles.detailsCard}>
          <View style={styles.detailsHeader}>
            <Text style={styles.detailsTitle}>HARDWARE DIAGNOSTICS</Text>
            <Ionicons name="hardware-chip-outline" size={16} color="#AEAEB2" />
          </View>
          
          <View style={styles.detailRow}>
            <Text style={styles.detailKey}>Battery</Text>
            <View style={styles.row}>
                <Ionicons name="battery-full" size={14} color="#34C759" style={{marginRight: 5}}/>
                <Text style={styles.detailVal}>{telemetry.current?.battery_voltage || '0.0'}V</Text>
            </View>
          </View>
          
          <View style={styles.divider} />
          
          <View style={styles.detailRow}>
            <Text style={styles.detailKey}>Signal Strength</Text>
            <Text style={styles.detailVal}>{telemetry.current?.rssi || '--'} dBm</Text>
          </View>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  loader: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#FFF' },
  loaderText: { marginTop: 12, fontSize: 10, fontWeight: '800', color: '#AEAEB2', letterSpacing: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: '#F2F2F7' },
  backButton: { padding: 8, borderRadius: 10 },
  settingsButton: { padding: 8, backgroundColor: '#F2F2F7', borderRadius: 10 },
  headerCenter: { alignItems: 'center' },
  brand: { fontSize: 18, fontWeight: '900', color: '#1C1C1E', letterSpacing: -0.5 },

  headerSubtitle: { fontSize: 9, fontWeight: '800', color: '#AEAEB2', textTransform: 'uppercase', marginTop: 2 },
  scrollContent: { paddingBottom: 40 },
  gaugeContainer: { alignItems: 'center', paddingVertical: 40 },
  label: { fontSize: 10, fontWeight: '800', color: '#8E8E93', letterSpacing: 1, marginBottom: 10 },
  bigValue: { fontSize: 72, fontWeight: '900', color: '#1C1C1E', letterSpacing: -2 },
  unit: { fontSize: 24, color: '#AEAEB2', fontWeight: '400' },
  statusRow: { flexDirection: 'row', alignItems: 'center', marginTop: 10 },
  liveDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#34C759', marginRight: 8 },
  statusText: { fontSize: 9, fontWeight: '700', color: '#34C759', letterSpacing: 0.5 },
  graphCard: { backgroundColor: '#FFF', marginHorizontal: 16, padding: 24, borderRadius: 32, borderWidth: 1, borderColor: '#F2F2F7' },
  graphHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 25 },
  graphTitle: { fontSize: 16, fontWeight: '800', color: '#1C1C1E' },
  graphSub: { fontSize: 11, color: '#AEAEB2' },
  chartArea: { height: 180, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', borderBottomWidth: 1, borderBottomColor: '#F2F2F7', paddingBottom: 10 },
  noDataText: { width: '100%', textAlign: 'center', color: '#AEAEB2', fontSize: 12 },
  barContainer: { alignItems: 'center', flex: 1 },
  bar: { width: 8, borderRadius: 4, opacity: 0.8 },
  legend: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 20 },
  vDivider: { width: 1, height: 20, backgroundColor: '#F2F2F7' },
  legendLabel: { fontSize: 8, fontWeight: '800', color: '#AEAEB2' },
  legendValue: { fontSize: 13, fontWeight: '800', color: '#1C1C1E' },
  detailsCard: { backgroundColor: '#1C1C1E', margin: 16, padding: 24, borderRadius: 32 },
  detailsHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  detailsTitle: { color: '#FFF', fontSize: 11, fontWeight: '900' },
  detailRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  detailKey: { color: '#8E8E93', fontSize: 13 },
  detailVal: { color: '#FFF', fontSize: 13, fontWeight: '700' },
  divider: { height: 1, backgroundColor: '#2C2C2E', marginVertical: 15 },
  row: { flexDirection: 'row', alignItems: 'center' }
});
