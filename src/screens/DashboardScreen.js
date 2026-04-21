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
        if (asset.id === 'water-01' || asset.id === 'node-1') {
          return { ...asset, name: 'Battery Way Tower', lat: 33.672007, lng: -84.441447, industry: 'water' };
        }
        if (asset.id === '1' || asset.id === 'node-2') {
          return { 
            ...asset, 
            name: 'South Commerce Park', 
            lat: 33.63592667301946, 
            lng: -84.4936550304795, 
            industry: 'water',
            type: 'SignalFire RANGER'
          };
        }
        return asset;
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
            // Center point adjusted and deltas increased to show both markers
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
                      backgroundColor: node.status === 'OPERATIONAL' ? 'rgba(39, 174, 96, 0.3)' : 'rgba(192, 57, 43, 0.3)' 
                    }
                  ]} />
                  <View style={[styles.dot, { backgroundColor: node.status === 'OPERATIONAL' ? '#27ae60' : '#c0392b' }]} />
                </View>
              </Marker>
            ))}
          </MapView>

          {selectedAsset && (
            <View style={styles.overlayCard}>
              <View style={styles.indicator} />
              <Text style={styles.cardTitle}>{selectedAsset.name}</Text>
              <Text style={styles.cardValue}>{selectedAsset.status} • {selectedAsset.type}</Text>
              
             <TouchableOpacity 
                style={styles.viewBtn}
                onPress={() => navigation.navigate('Telemetry', { nodeId: selectedAsset.id })}
              >
                <Text style={styles.viewBtnText}>SYSTEM TELEMETRY</Text>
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
                <View style={[styles.statusBadge, { backgroundColor: node.status === 'OPERATIONAL' ? '#E8F5E9' : '#FFEBEE' }]}>
                  <Text style={[styles.statusText, { color: node.status === 'OPERATIONAL' ? '#2E7D32' : '#C62828' }]}>{node.status}</Text>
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
                      backgroundColor: node.status === 'OPERATIONAL' ? '#007AFF' : '#C62828' 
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
  brand: { fontSize: 24, fontWeight: '900', color: '#1C1C1E' },
  subBrand: { color: '#007AFF' },
  headerSubtitle: { fontSize: 10, fontWeight: '800', color: '#AEAEB2', textTransform: 'uppercase' },
  iconButton: { padding: 8, backgroundColor: '#F0F7FF', borderRadius: 10 },
  map: { width: width, height: height },
  markerContainer: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  pulse: { position: 'absolute', width: 34, height: 34, borderRadius: 17 },
  dot: { width: 14, height: 14, borderRadius: 7, borderWidth: 2, borderColor: '#FFF', elevation: 4 },
  overlayCard: { position: 'absolute', bottom: 30, left: 15, right: 15, backgroundColor: '#FFF', padding: 24, borderRadius: 28, shadowOpacity: 0.1, shadowRadius: 20, elevation: 5 },
  indicator: { width: 36, height: 4, backgroundColor: '#E5E5EA', borderRadius: 2, alignSelf: 'center', marginBottom: 15 },
  cardTitle: { fontSize: 18, fontWeight: '800', color: '#1C1C1E' },
  cardValue: { fontSize: 12, color: '#8E8E93', fontWeight: '700', marginTop: 4, textTransform: 'uppercase' },
  viewBtn: { marginTop: 20, backgroundColor: '#007AFF', padding: 16, borderRadius: 16, alignItems: 'center' },
  viewBtnText: { color: '#FFF', fontWeight: '900', fontSize: 12, letterSpacing: 1 },
  listPadding: { padding: 16 },
  listCard: { backgroundColor: '#FFF', padding: 20, borderRadius: 28, marginBottom: 16, borderWidth: 1, borderColor: '#F2F2F7' },
  listHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 },
  listName: { fontSize: 17, fontWeight: '800', color: '#1C1C1E' },
  listNodeId: { fontSize: 11, color: '#AEAEB2', fontWeight: '700', marginTop: 2 },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  statusText: { fontSize: 10, fontWeight: '800' },
  progressContainer: { marginBottom: 20 },
  progressLabelRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  progressLabel: { fontSize: 12, color: '#8E8E93', fontWeight: '600' },
  progressValue: { fontSize: 13, fontWeight: '800', color: '#1C1C1E' },
  progressBarBg: { height: 8, backgroundColor: '#F2F2F7', borderRadius: 4, overflow: 'hidden' },
  progressBarFill: { height: '100%', borderRadius: 4 },
  listActionBtn: { backgroundColor: '#F0F7FF', padding: 16, borderRadius: 16, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: '#D0E6FF' },
  listActionText: { color: '#007AFF', fontWeight: '900', fontSize: 11, letterSpacing: 0.5, marginRight: 8 }
});