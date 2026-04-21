import React, { useState, useEffect, useRef } from 'react';
import {
  StyleSheet, Text, View, ScrollView, TouchableOpacity,
  SafeAreaView, StatusBar, ActivityIndicator, Animated, Dimensions
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { getToken } from '../../utils/auth';

const API_BASE = "https://server-core-1-1.onrender.com/api/v1";
const { width, height } = Dimensions.get('window');

export default function DashboardScreen({ navigation }) {
  const [assets, setAssets] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [viewMode, setViewMode] = useState('map');
  const [selectedAsset, setSelectedAsset] = useState(null);
  const pulseAnim = useRef(new Animated.Value(1)).current;

  // --- 1. DATA POLLING ---
  useEffect(() => {
    const fetchAssets = async () => {
      try {
        const token = await getToken();
        const response = await fetch(`${API_BASE}/assets`, {
          method: 'GET',
          headers: { 'Authorization': `Bearer ${token}` },
        });
        const data = await response.json();
        
        // Filter for water assets and default to The Battery area
        const waterAssets = data.filter(a => a.industry === 'water').map(a => ({
          ...a,
          lat: a.lat || 33.8907,
          lng: a.lng || -84.4690
        }));
        
        setAssets(waterAssets);
        setIsLoading(false);
      } catch (e) {
        console.error("Polling error:", e);
        setIsLoading(false);
      }
    };

    const interval = setInterval(fetchAssets, 2000);
    fetchAssets();
    return () => clearInterval(interval);
  }, []);

  // --- 2. PULSE ANIMATION ---
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.3, duration: 1000, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 1000, useNativeDriver: true })
      ])
    ).start();
  }, []);

  if (isLoading) return (
    <View style={styles.centered}><ActivityIndicator size="large" color="#007AFF" /></View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      
      {/* HEADER */}
      <View style={styles.header}>
        <View>
          <Text style={styles.brand}>LEVEL<Text style={styles.subBrand}>ONE</Text></Text>
          <Text style={styles.headerSubtitle}>{viewMode === 'map' ? 'Native Command' : 'Telemetry List'}</Text>
        </View>
        <TouchableOpacity 
          style={styles.iconButton} 
          onPress={() => setViewMode(viewMode === 'map' ? 'list' : 'map')}
        >
          <Ionicons name={viewMode === 'map' ? "list" : "map"} size={22} color="#007AFF" />
        </TouchableOpacity>
      </View>

      {viewMode === 'map' ? (
        <View style={styles.flexOne}>
          <MapView
            provider={PROVIDER_GOOGLE}
            style={styles.map}
            initialRegion={{
              latitude: 33.8907,
              longitude: -84.4690,
              latitudeDelta: 0.04,
              longitudeDelta: 0.04,
            }}
            customMapStyle={silverMapStyle}
            onPress={() => setSelectedAsset(null)}
          >
            {assets.map((asset) => (
              <Marker
                key={asset.id}
                coordinate={{ latitude: asset.lat, longitude: asset.lng }}
                onPress={() => setSelectedAsset(asset)}
              >
                <View style={styles.markerContainer}>
                  <Animated.View style={[styles.pulse, { transform: [{ scale: pulseAnim }] }]} />
                  <View style={[styles.dot, { backgroundColor: asset.status === 'OPERATIONAL' ? '#27ae60' : '#c0392b' }]} />
                </View>
              </Marker>
            ))}
          </MapView>

          {/* DYNAMIC OVERLAY CARD */}
          {selectedAsset && (
            <View style={styles.overlayCard}>
              <Text style={styles.cardTitle}>{selectedAsset.name}</Text>
              <Text style={styles.cardValue}>{selectedAsset.pressure.toFixed(1)} PSI</Text>
              <TouchableOpacity style={styles.viewBtn} onPress={() => setViewMode('list')}>
                <Text style={styles.viewBtnText}>VIEW FULL SPECS</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.listPadding}>
          {assets.map((asset) => (
            <View key={asset.id} style={styles.listCard}>
              <View>
                <Text style={styles.listName}>{asset.name}</Text>
                <Text style={styles.listStatus}>{asset.status}</Text>
              </View>
              <Text style={styles.listValue}>{asset.pressure.toFixed(1)} PSI</Text>
            </View>
          ))}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const silverMapStyle = [
  { "elementType": "geometry", "stylers": [{ "color": "#f5f5f5" }] },
  { "featureType": "water", "stylers": [{ "color": "#e9e9e9" }] },
  { "featureType": "poi", "stylers": [{ "visibility": "off" }] },
  { "featureType": "transit", "stylers": [{ "visibility": "off" }] }
];

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  flexOne: { flex: 1 },
  header: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    padding: 20, 
    borderBottomWidth: 1, 
    borderBottomColor: '#F2F2F7',
    alignItems: 'center' 
  },
  brand: { fontSize: 24, fontWeight: '900', color: '#1C1C1E' },
  subBrand: { color: '#007AFF' },
  headerSubtitle: { fontSize: 10, fontWeight: '800', color: '#AEAEB2', textTransform: 'uppercase' },
  iconButton: { padding: 8, backgroundColor: '#F0F7FF', borderRadius: 10 },
  map: { width: width, height: '100%' },
  
  markerContainer: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  pulse: { position: 'absolute', width: 24, height: 24, borderRadius: 12, backgroundColor: 'rgba(0, 122, 255, 0.2)' },
  dot: { width: 12, height: 12, borderRadius: 6, borderWidth: 2, borderColor: '#FFF', elevation: 4 },
  
  overlayCard: { 
    position: 'absolute', 
    bottom: 40, 
    left: 20, 
    right: 20, 
    backgroundColor: '#FFF', 
    padding: 20, 
    borderRadius: 24, 
    shadowOpacity: 0.1, 
    shadowRadius: 15, 
    elevation: 5 
  },
  cardTitle: { fontSize: 18, fontWeight: '800' },
  cardValue: { fontSize: 14, color: '#8E8E93', marginTop: 4 },
  viewBtn: { marginTop: 15, backgroundColor: '#007AFF', padding: 12, borderRadius: 12, alignItems: 'center' },
  viewBtnText: { color: '#FFF', fontWeight: '800', fontSize: 12 },

  listPadding: { padding: 16 },
  listCard: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    backgroundColor: '#F2F2F7', 
    padding: 20, 
    borderRadius: 20, 
    marginBottom: 12 
  },
  listName: { fontSize: 16, fontWeight: '700' },
  listStatus: { fontSize: 10, color: '#8E8E93', fontWeight: '800', marginTop: 2 },
  listValue: { fontSize: 22, fontWeight: '900' }
});