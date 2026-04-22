import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, Text, View, SafeAreaView, TouchableOpacity, 
  ScrollView, Dimensions, ActivityIndicator, StatusBar 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

export default function TelemetryScreen({ route, navigation }) {
  const { nodeId } = route.params;
  const [loading, setLoading] = useState(true);

  // Mock data for the 24h trend until your SignalFire/Tekelek DB is live
  const mockTrend = [42, 44, 45, 43, 40, 38, 37, 39, 42, 45, 46, 44];

  useEffect(() => {
    // Simulate API fetch delay for a "professional" feel
    setTimeout(() => setLoading(false), 800);
  }, []);

  if (loading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loaderText}>RETRIEVING FIELD DATA...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />

      {/* BRANDED HEADER: Matches Dashboard Consistency */}
      <View style={styles.header}>
        <TouchableOpacity 
          onPress={() => navigation.goBack()} 
          style={styles.backButton}
        >
          <Ionicons name="chevron-back" size={24} color="#007AFF" />
        </TouchableOpacity>
        
        <View style={styles.headerCenter}>
          <Text style={styles.brand}>LEVEL<Text style={styles.subBrand}>ONE</Text></Text>
          <Text style={styles.headerSubtitle}>NODE: {nodeId.toUpperCase()}</Text>
        </View>

        <TouchableOpacity style={styles.settingsButton}>
          <Ionicons name="options-outline" size={22} color="#007AFF" />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        
        {/* LIVE GAUGE: The "Money" Shot */}
        <View style={styles.gaugeContainer}>
          <Text style={styles.label}>LIVE SYSTEM PRESSURE</Text>
          <Text style={styles.bigValue}>44.2<Text style={styles.unit}> PSI</Text></Text>
          <View style={styles.statusRow}>
            <View style={styles.liveDot} />
            <Text style={styles.statusText}>ENCRYPTED CONNECTION ACTIVE</Text>
          </View>
        </View>

        {/* HISTORICAL TREND CARD */}
        <View style={styles.graphCard}>
          <View style={styles.graphHeader}>
            <View>
              <Text style={styles.graphTitle}>24-Hour Trend</Text>
              <Text style={styles.graphSub}>Statistical performance overlay</Text>
            </View>
            <Ionicons name="stats-chart" size={20} color="#007AFF" />
          </View>
          
          <View style={styles.chartArea}>
            {mockTrend.map((val, i) => (
              <View key={i} style={styles.barContainer}>
                <View style={[styles.bar, { height: (val / 60) * 150 }]} />
                <Text style={styles.barLabel}>{i*2}h</Text>
              </View>
            ))}
          </View>
          
          <View style={styles.legend}>
            <View>
              <Text style={styles.legendLabel}>AVERAGE</Text>
              <Text style={styles.legendValue}>42.1 PSI</Text>
            </View>
            <View style={styles.vDivider} />
            <View>
              <Text style={styles.legendLabel}>PEAK</Text>
              <Text style={styles.legendValue}>46.0 PSI</Text>
            </View>
            <View style={styles.vDivider} />
            <View>
              <Text style={styles.legendLabel}>MIN</Text>
              <Text style={styles.legendValue}>37.0 PSI</Text>
            </View>
          </View>
        </View>

        {/* HARDWARE SPECS: Black Card style for contrast */}
        <View style={styles.detailsCard}>
          <View style={styles.detailsHeader}>
            <Text style={styles.detailsTitle}>HARDWARE DIAGNOSTICS</Text>
            <Ionicons name="hardware-chip-outline" size={16} color="#AEAEB2" />
          </View>
          
          <View style={styles.detailRow}>
            <Text style={styles.detailKey}>Interface</Text>
            <Text style={styles.detailVal}>SignalFire Ranger</Text>
          </View>
          
          <View style={styles.divider} />
          
          <View style={styles.detailRow}>
            <Text style={styles.detailKey}>Battery</Text>
            <View style={styles.row}>
                <Ionicons name="battery-full" size={14} color="#34C759" style={{marginRight: 5}}/>
                <Text style={styles.detailVal}>3.6V (92%)</Text>
            </View>
          </View>
          
          <View style={styles.divider} />
          
          <View style={styles.detailRow}>
            <Text style={styles.detailKey}>Uplink RSSI</Text>
            <Text style={styles.detailVal}>-88 dBm</Text>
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
  
  // Header Styles
  header: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    paddingHorizontal: 20, 
    paddingVertical: 15,
    borderBottomWidth: 1, 
    borderBottomColor: '#F2F2F7' 
  },
  backButton: { padding: 8, backgroundColor: '#F0F7FF', borderRadius: 10 },
  settingsButton: { padding: 8, backgroundColor: '#F2F2F7', borderRadius: 10 },
  headerCenter: { alignItems: 'center' },
  brand: { fontSize: 18, fontWeight: '900', color: '#1C1C1E', letterSpacing: -0.5 },
  subBrand: { color: '#007AFF' },
  headerSubtitle: { fontSize: 9, fontWeight: '800', color: '#AEAEB2', textTransform: 'uppercase', marginTop: 2 },
  
  scrollContent: { paddingBottom: 40 },

  // Gauge Styles
  gaugeContainer: { alignItems: 'center', paddingVertical: 40 },
  label: { fontSize: 10, fontWeight: '800', color: '#8E8E93', letterSpacing: 1, marginBottom: 10 },
  bigValue: { fontSize: 72, fontWeight: '900', color: '#1C1C1E', letterSpacing: -2 },
  unit: { fontSize: 24, color: '#AEAEB2', fontWeight: '400' },
  statusRow: { flexDirection: 'row', alignItems: 'center', marginTop: 10 },
  liveDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#34C759', marginRight: 8 },
  statusText: { fontSize: 9, fontWeight: '700', color: '#34C759', letterSpacing: 0.5 },

  // Graph Styles
  graphCard: { 
    backgroundColor: '#FFF', 
    marginHorizontal: 16, 
    padding: 24, 
    borderRadius: 32, 
    borderWidth: 1, 
    borderColor: '#F2F2F7',
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowRadius: 10
  },
  graphHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 25 },
  graphTitle: { fontSize: 16, fontWeight: '800', color: '#1C1C1E' },
  graphSub: { fontSize: 11, color: '#AEAEB2', fontWeight: '500', marginTop: 2 },
  chartArea: { 
    height: 180, 
    flexDirection: 'row', 
    alignItems: 'flex-end', 
    justifyContent: 'space-between', 
    borderBottomWidth: 1, 
    borderBottomColor: '#F2F2F7', 
    paddingBottom: 10 
  },
  barContainer: { alignItems: 'center' },
  bar: { width: 14, backgroundColor: '#007AFF', borderRadius: 7, opacity: 0.8 },
  barLabel: { fontSize: 8, color: '#AEAEB2', marginTop: 8, fontWeight: '700' },
  
  // Legend Styles
  legend: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 20, paddingHorizontal: 5 },
  vDivider: { width: 1, height: 20, backgroundColor: '#F2F2F7', alignSelf: 'center' },
  legendLabel: { fontSize: 8, fontWeight: '800', color: '#AEAEB2', marginBottom: 4 },
  legendValue: { fontSize: 13, fontWeight: '800', color: '#1C1C1E' },

  // Detail Card (The Dark Mode card)
  detailsCard: { backgroundColor: '#1C1C1E', margin: 16, padding: 24, borderRadius: 32 },
  detailsHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  detailsTitle: { color: '#FFF', fontSize: 11, fontWeight: '900', letterSpacing: 1 },
  detailRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  detailKey: { color: '#8E8E93', fontSize: 13, fontWeight: '600' },
  detailVal: { color: '#FFF', fontSize: 13, fontWeight: '700' },
  divider: { height: 1, backgroundColor: '#2C2C2E', marginVertical: 15 },
  row: { flexDirection: 'row', alignItems: 'center' }
});