import React, { useState, useEffect, useRef } from 'react';
import {
  StyleSheet, Text, View, ScrollView, TouchableOpacity,
  SafeAreaView, StatusBar, ActivityIndicator, Animated, Dimensions
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { getToken } from '../../utils/auth';

const { width, height } = Dimensions.get('window');
const API_BASE = "https://server-core-1-1.onrender.com/api/v1";

export default function DashboardScreen({ navigation }) {
  const [assets, setAssets] = useState([]); 
  const [isLoading, setIsLoading] = useState(true);
  const [viewMode, setViewMode] = useState('map');
  const [selectedAsset, setSelectedAsset] = useState(null);
  const pulseAnim = useRef(new Animated.Value(1)).current;

  const fetchAssets = async () => {
    try {
      const token = await getToken();
      const response = await fetch(`${API_BASE}/assets`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      const data = await response.json();
      
      const mappedData = data.map(asset => {
        // Pilot Site Mapping
        if (asset.id === 'water-01' || asset.id === 'node-1') {
          return { ...asset, name: 'Battery Way Tower', lat: 33.672007, lng: -84.441447, industry: 'water', threshold: 35 };
        }
        if (asset.id === '1' || asset.id === 'node-2') {
          return { 
            ...asset, 
            name: 'South Commerce Park', 
            lat: 33.63592667301946, 
            lng: -84.4936550304795, 
            industry: 'water',
            type: 'SignalFire RANGER',
            threshold: 40 
          };
        }
        return { ...asset, threshold: 30 };
      });

      setAssets(mappedData);
    } catch (error) {
      console.error("Dashboard Fetch Error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAssets();
    const interval = setInterval(fetchAssets, 5000); 
    
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.4, duration: 1200, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 1200, useNativeDriver: true })
      ])
    ).start();

    return () => clearInterval(interval);
  }, []);

  const getStatusColor = (node) => {
    if (!node.pressure || node.pressure < node.threshold) return '#c0392b';
    return '#27ae60';
  };

  if (isLoading && assets.length === 0) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      
      {/* BRAND HEADER */}
      <View style={styles.header}>
        <View>
          <Text style={styles.brand}>LEVEL<Text style={styles.subBrand}>ONE</Text></Text>
          <Text style={styles.headerSubtitle}>Regional Command • East Point</Text>
        </View>
        <TouchableOpacity style={styles.iconButton} onPress={() => setViewMode(viewMode === 'map' ? 'list' : 'map')}>
          <Ionicons name={viewMode === 'map' ? "list" : "map"} size={22} color="#007AFF" />
        </TouchableOpacity>
      </View>

      {viewMode === 'map' ? (
        <View style={styles.flexOne}>
          <MapView
            provider={PROVIDER_GOOGLE}
            style={styles.map}
            initialRegion={{
              latitude: 33.6540,
              longitude: -84.4675,
              latitudeDelta: 0.12, 
              longitudeDelta: 0.12,
            }}
            customMapStyle={silverMapStyle}
          >
            {assets.map((node) => (
              <Marker
                key={node.id}
                coordinate={{ latitude: node.lat, longitude: node.lng }}
                onPress={() => setSelectedAsset(node)}
                tracksViewChanges={false} 
              >
                <View style={styles.markerContainer}>
                  <Animated.View style={[
                    styles.pulse, 
                    { 
                      transform: [{ scale: pulseAnim }], 
                      backgroundColor: node.pressure < node.threshold ? 'rgba(192, 57, 43, 0.3)' : 'rgba(39, 174, 96, 0.3)' 
                    }
                  ]} />
                  <View style={[styles.dot, { backgroundColor: getStatusColor(node) }]} />
                </View>
              </Marker>
            ))}
          </MapView>

          {/* REFORMATTED OVERLAY CARD */}
          {selectedAsset && (
            <View style={styles.overlayCard}>
              <View style={styles.indicator} />
              
              <View style={styles.cardHeaderRow}>
                <View style={styles.cardTextGroup}>
                  <Text style={styles.cardTitle}>{selectedAsset.name}</Text>
                  <Text style={styles.cardValue}>{selectedAsset.status} • {selectedAsset.type}</Text>
                </View>
                <View style={styles.cardStatGroup}>
                  <Text style={styles.statLabel}>CURRENT</Text>
                  <Text style={[styles.statValue, { color: getStatusColor(selectedAsset) }]}>
                    {selectedAsset.pressure?.toFixed(1)} <Text style={styles.statUnit}>PSI</Text>
                  </Text>
                </View>
              </View>

              <View style={styles.previewGraphContainer}>
                <Text style={styles.previewLabel}>24H TREND (PREVIEW)</Text>
                <View style={styles.previewBarRow}>
                  {[35, 45, 42, 30, 44, 48, 50, 40].map((val, i) => (
                    <View key={i} style={[styles.previewBar, { height: (val / 60) * 35 }]} />
                  ))}
                </View>
              </View>
              
              <TouchableOpacity 
                style={styles.mainActionBtn}
                onPress={() => navigation.navigate('Telemetry', { nodeId: selectedAsset.id })}
              >
                <Text style={styles.mainActionBtnText}>VIEW FULL HISTORICAL DATA</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.listPadding}>
          {assets.map((node) => (
            <View key={node.id} style={styles.listCard}>
              <View style={styles.listHeader}>
                <View>
                  <Text style={styles.listName}>{node.name}</Text>
                  <Text style={styles.listNodeId}>NODE ID: {node.id.toUpperCase()}</Text>
                </View>
                <View style={[styles.statusBadge, { backgroundColor: node.pressure < node.threshold ? '#FFEBEE' : '#E8F5E9' }]}>
                  <Text style={[styles.statusText, { color: node.pressure < node.threshold ? '#C62828' : '#2E7D32' }]}>
                    {node.pressure < node.threshold ? 'ALERT' : 'STABLE'}
                  </Text>
                </View>
              </View>

              <View style={styles.progressContainer}>
                <View style={styles.progressLabelRow}>
                  <Text style={styles.progressLabel}>System Pressure</Text>
                  <Text style={styles.progressValue}>
                    {node.pressure?.toFixed(1) || "0.0"} PSI
                  </Text>
                </View>
                <View style={styles.progressBarBg}>
                  <View style={[
                    styles.progressBarFill, 
                    { 
                      width: `${(node.pressure / 80) * 100}%`, 
                      backgroundColor: getStatusColor(node) 
                    }
                  ]} />
                </View>
              </View>
              
              <TouchableOpacity 
                style={styles.listActionBtn}
                onPress={() => navigation.navigate('Telemetry', { nodeId: node.id })}
              >
                <Text style={styles.listActionText}>OPEN TELEMETRY DASHBOARD</Text>
                <Ionicons name="arrow-forward" size={16} color="#007AFF" />
              </TouchableOpacity>
            </View>
          ))}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const silverMapStyle = [
  { "elementType": "geometry", "stylers": [{ "color": "#f5f5f5" }] },
  { "featureType": "water", "stylers": [{ "color": "#d4d4d4" }] },
  { "featureType": "poi", "stylers": [{ "visibility": "off" }] },
  { "featureType": "road", "elementType": "geometry", "stylers": [{ "color": "#ffffff" }] },
  { "featureType": "transit", "stylers": [{ "visibility": "off" }] }
];

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  flexOne: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', padding: 20, borderBottomWidth: 1, borderBottomColor: '#F2F2F7', alignItems: 'center' },
  brand: { fontSize: 24, fontWeight: '900', color: '#1C1C1E', letterSpacing: -1 },
  subBrand: { color: '#007AFF' },
  headerSubtitle: { fontSize: 10, fontWeight: '800', color: '#AEAEB2', textTransform: 'uppercase' },
  iconButton: { padding: 8, backgroundColor: '#F0F7FF', borderRadius: 10 },
  map: { width: width, height: height },
  
  markerContainer: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  pulse: { position: 'absolute', width: 34, height: 34, borderRadius: 17 },
  dot: { width: 14, height: 14, borderRadius: 7, borderWidth: 2, borderColor: '#FFF', elevation: 4 },
  
  overlayCard: { 
    position: 'absolute', 
    bottom: 34, 
    left: 16, 
    right: 16, 
    backgroundColor: '#FFF', 
    padding: 24, 
    borderRadius: 32, 
    shadowColor: '#000',
    shadowOpacity: 0.1, 
    shadowRadius: 15, 
    elevation: 10 
  },
  indicator: { width: 36, height: 4, backgroundColor: '#E5E5EA', borderRadius: 2, alignSelf: 'center', marginBottom: 20 },
  cardHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  cardTitle: { fontSize: 20, fontWeight: '900', color: '#1C1C1E', letterSpacing: -0.5 },
  cardValue: { fontSize: 11, color: '#AEAEB2', fontWeight: '700', marginTop: 4, textTransform: 'uppercase' },
  
  cardStatGroup: { alignItems: 'flex-end' },
  statLabel: { fontSize: 9, fontWeight: '800', color: '#AEAEB2', letterSpacing: 0.5 },
  statValue: { fontSize: 22, fontWeight: '900', letterSpacing: -1 },
  statUnit: { fontSize: 12, color: '#AEAEB2', fontWeight: '600' },

  previewGraphContainer: { marginTop: 25, marginBottom: 25 },
  previewLabel: { fontSize: 9, fontWeight: '800', color: '#AEAEB2', marginBottom: 12 },
  previewBarRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', height: 40 },
  previewBar: { width: (width - 120) / 8, backgroundColor: '#F2F2F7', borderRadius: 6 },

  mainActionBtn: { 
    backgroundColor: '#1C1C1E', 
    paddingVertical: 18, 
    borderRadius: 18, 
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 4 }
  },
  mainActionBtnText: { color: '#FFF', fontWeight: '900', fontSize: 12, letterSpacing: 1 },

  listPadding: { padding: 16 },
  listCard: { backgroundColor: '#FFF', padding: 24, borderRadius: 32, marginBottom: 16, borderWidth: 1, borderColor: '#F2F2F7' },
  listHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 },
  listName: { fontSize: 18, fontWeight: '800', color: '#1C1C1E' },
  listNodeId: { fontSize: 11, color: '#AEAEB2', fontWeight: '700', marginTop: 2 },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  statusText: { fontSize: 10, fontWeight: '800' },
  progressContainer: { marginBottom: 20 },
  progressLabelRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  progressLabel: { fontSize: 12, color: '#8E8E93', fontWeight: '600' },
  progressValue: { fontSize: 13, fontWeight: '800', color: '#1C1C1E' },
  progressBarBg: { height: 8, backgroundColor: '#F2F2F7', borderRadius: 4, overflow: 'hidden' },
  progressBarFill: { height: '100%', borderRadius: 4 },
  listActionBtn: { backgroundColor: '#F0F7FF', padding: 16, borderRadius: 16, flexDirection: 'row', justifyContent: 'center', alignItems: 'center' },
  listActionText: { color: '#007AFF', fontWeight: '900', fontSize: 11, letterSpacing: 0.5, marginRight: 8 }
});