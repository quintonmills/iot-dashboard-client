import React from 'react';
import { StyleSheet, Text, View, SafeAreaView, ScrollView } from 'react-native';
import { Fuel, Battery, Signal, AlertTriangle } from 'lucide-react-native';

const TankCard = ({ name, gallons, percent, battery, signal }) => (
  <View style={styles.card}>
    <View style={styles.cardHeader}>
      <Text style={styles.tankName}>{name}</Text>
      <View style={[styles.statusBadge, { backgroundColor: percent < 20 ? '#fee2e2' : '#dcfce7' }]}>
        <Text style={{ color: percent < 20 ? '#991b1b' : '#166534', fontWeight: 'bold' }}>
          {percent}%
        </Text>
      </View>
    </View>

    <View style={styles.volumeContainer}>
      <Text style={styles.gallonText}>{gallons.toLocaleString()}</Text>
      <Text style={styles.unitText}> Gallons</Text>
    </View>

    {/* Simple Progress Bar */}
    <View style={styles.progressTrack}>
      <View style={[styles.progressBar, { width: `${percent}%`, backgroundColor: percent < 20 ? '#ef4444' : '#3b82f6' }]} />
    </View>

    <View style={styles.footer}>
      <View style={styles.meta}>
        <Battery size={16} color="#666" />
        <Text style={styles.metaText}>{battery}v</Text>
      </View>
      <View style={styles.meta}>
        <Signal size={16} color="#666" />
        <Text style={styles.metaText}>{signal} dBm</Text>
      </View>
    </View>
  </View>
);

export default function App() {
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <Text style={styles.header}>Asset Monitor</Text>
        
        {/* Example: The A&A Asphalt "Red Tank" */}
        <TankCard 
          name="A&A - Main Shop (Red)" 
          gallons={842} 
          percent={84} 
          battery={3.9} 
          signal={-72} 
        />

        {/* Example: The Gibbs Landscape Poly Tank */}
        <TankCard 
          name="Gibbs - Smyrna Yard" 
          gallons={45} 
          percent={12} 
          battery={3.6} 
          signal={-88} 
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  scrollContainer: { padding: 20 },
  header: { fontSize: 24, fontWeight: 'bold', marginBottom: 20, color: '#1e293b' },
  card: { 
    backgroundColor: '#fff', 
    borderRadius: 16, 
    padding: 20, 
    marginBottom: 15,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  tankName: { fontSize: 16, fontWeight: '600', color: '#475569' },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  volumeContainer: { flexDirection: 'row', alignItems: 'baseline', marginVertical: 15 },
  gallonText: { fontSize: 36, fontWeight: 'bold', color: '#0f172a' },
  unitText: { fontSize: 18, color: '#64748b' },
  progressTrack: { height: 8, backgroundColor: '#f1f5f9', borderRadius: 4, overflow: 'hidden' },
  progressBar: { height: '100%' },
  footer: { flexDirection: 'row', marginTop: 15, borderTopWidth: 1, borderTopColor: '#f1f5f9', paddingTop: 12 },
  meta: { flexDirection: 'row', alignItems: 'center', marginRight: 20 },
  metaText: { marginLeft: 5, color: '#64748b', fontSize: 12 }
});