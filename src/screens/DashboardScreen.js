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
  const [industry, setIndustry] = useState('water'); // Default to water
  const [viewMode, setViewMode] = useState('map');
  const [selectedAsset, setSelectedAsset] = useState(null);
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const mapRef = useRef(null);

  // Industry Configuration
  const isFuel = industry === 'fuel';
  const themeColor = isFuel ? '#F39C12' : '#007AFF';
  const unitLabel = isFuel ? '%' : 'PSI';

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
      
      // In a real scenario, the industry type would come from your login/JWT payload
      // For now, we derive it from the first asset or a default
      if (Array.isArray(data) && data.length > 0) {
        setIndustry(data[0].industry || 'water');
        
        const validatedData = data.map(asset => ({
          ...asset,
          lat: parseFloat(asset.lat),
          lng: parseFloat(asset.lng),
          pressure: parseFloat(asset.pressure_psi || 0),
          threshold: parseFloat(asset.alert_threshold_low || 35)
        })).filter(asset => isFuel ? true : (!isNaN(asset.lat) && !isNaN(asset.lng)));

        setAssets(validatedData);
      }
    } catch (error) {
      console.error("Critical Dashboard Sync Error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAssets();
    const interval = setInterval(fetchAssets, 10000); 
    
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.3, duration: 1000, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 1000, useNativeDriver: true })
      ])
    ).start();

    return () => clearInterval(interval);
  }, []);

  const getStatusColor = (node) => (node.pressure < node.threshold ? '#E74C3C' : '#2ECC71');

  if (isLoading && assets.length === 0) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={themeColor} />
        <Text style={styles.loadingText}>ESTABLISHING CORE LINK...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      
      <View style={styles.header}>
        <View>
          <Text style={styles.brand}>LEVEL<Text style={{color: themeColor}}>ONE</Text></Text>
          <Text style={styles.headerSubtitle}>
            {isFuel ? 'Fuel Logistics' : 'Water Authority'} • Command
          </Text>
        </View>
        
        {!isFuel && (
          <TouchableOpacity 
            style={[styles.iconButton, { backgroundColor: isFuel ? '#FFF9F0' : '#F0F7FF' }]} 
            onPress={() => setViewMode(viewMode === 'map' ? 'list' : 'map')}
          >
            <Ionicons name={viewMode === 'map' ? "layers" : "map"} size={20} color={themeColor} />
          </TouchableOpacity>
        )}
      </View>

      {/* Conditional Rendering: Fuel gets List Only, Water gets Map Toggle */}
      {isFuel || viewMode === 'list' ? (
        <ScrollView contentContainerStyle={styles.listPadding}>
          {isFuel && (
            <View style={styles.lotInfoCard}>
              <Text style={styles.lotTitle}>Facility Lot Assets</Text>
              <Text style={styles.lotSub}>Local hardware monitoring active</Text>
            </View>
          )}
          
          {assets.map((node) => (
            <TouchableOpacity 
              key={node.id} 
              style={styles.listCard}
              onPress={() => navigation.navigate('Telemetry', { nodeId: node.id, industry: industry })}
            >
              <View style={styles.listMain}>
                <Text style={styles.listName}>{node.name}</Text>
                <Text style={styles.listData}>
                  {node.pressure.toFixed(1)} {unitLabel} • THRESHOLD: {node.threshold}
                </Text>
              </View>
              <View style={[styles.statusIndicator, { backgroundColor: getStatusColor(node) }]} />
            </TouchableOpacity>
          ))}
        </ScrollView>
      ) : (
        <View style={styles.flexOne}>
          <MapView
            ref={mapRef}
            provider={PROVIDER_GOOGLE}
            style={styles.map}
            initialRegion={{
              latitude: 33.6540,
              longitude: -84.4675,
              latitudeDelta: 0.1,
              longitudeDelta: 0.1,
            }}
            customMapStyle={silverMapStyle}
          >
            {assets.map((node) => (
              <Marker
                key={node.id}
                coordinate={{ latitude: node.lat, longitude: node.lng }}
                onPress={() => setSelectedAsset(node)}
              >
                <View style={styles.markerContainer}>
                  <Animated.View style={[
                    styles.pulse, 
                    { 
                      transform: [{ scale: pulseAnim }], 
                      backgroundColor: getStatusColor(node) + '40'
                    }
                  ]} />
                  <View style={[styles.dot, { backgroundColor: getStatusColor(node) }]} />
                </View>
              </Marker>
            ))}
          </MapView>

          {selectedAsset && (
            <View style={styles.overlayCard}>
              <View style={styles.cardHeader}>
                <View>
                  <Text style={styles.cardTitle}>{selectedAsset.name}</Text>
                  <Text style={styles.cardSub}>{selectedAsset.id.toUpperCase()}</Text>
                </View>
                <View style={styles.statBox}>
                  <Text style={[styles.statValue, { color: getStatusColor(selectedAsset) }]}>
                    {selectedAsset.pressure.toFixed(1)}
                  </Text>
                  <Text style={styles.statUnit}>{unitLabel}</Text>
                </View>
              </View>
              
              <TouchableOpacity 
                style={styles.primaryBtn}
                onPress={() => navigation.navigate('Telemetry', { nodeId: selectedAsset.id, industry: industry })}
              >
                <Text style={styles.primaryBtnText}>ANALYZE NODE TELEMETRY</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      )}
    </SafeAreaView>
  );
}

const silverMapStyle = [
  { "elementType": "geometry", "stylers": [{ "color": "#f5f5f5" }] },
  { "featureType": "road", "elementType": "geometry", "stylers": [{ "color": "#ffffff" }] },
  { "featureType": "poi", "stylers": [{ "visibility": "off" }] }
];

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 15, fontSize: 10, fontWeight: '800', letterSpacing: 2, color: '#8E8E93' },
  flexOne: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', padding: 20, alignItems: 'center', borderBottomWidth: 1, borderBottomColor: '#F2F2F7' },
  brand: { fontSize: 22, fontWeight: '900', letterSpacing: -1 },
  headerSubtitle: { fontSize: 9, fontWeight: '700', color: '#AEAEB2', textTransform: 'uppercase' },
  iconButton: { padding: 8, borderRadius: 8 },
  map: { width: width, height: height },
  markerContainer: { width: 30, height: 30, alignItems: 'center', justifyContent: 'center' },
  pulse: { position: 'absolute', width: 24, height: 24, borderRadius: 12 },
  dot: { width: 10, height: 10, borderRadius: 5, borderWidth: 2, borderColor: '#FFF' },
  overlayCard: { position: 'absolute', bottom: 30, left: 20, right: 20, backgroundColor: '#FFF', padding: 25, borderRadius: 24, shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 10, elevation: 5 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  cardTitle: { fontSize: 18, fontWeight: '800' },
  cardSub: { fontSize: 10, color: '#AEAEB2', fontWeight: '600' },
  statBox: { alignItems: 'flex-end' },
  statValue: { fontSize: 28, fontWeight: '900' },
  statUnit: { fontSize: 10, color: '#AEAEB2', fontWeight: '700' },
  primaryBtn: { backgroundColor: '#1C1C1E', padding: 18, borderRadius: 12, alignItems: 'center' },
  primaryBtnText: { color: '#FFF', fontWeight: '800', fontSize: 12, letterSpacing: 1 },
  listPadding: { padding: 20 },
  lotInfoCard: { marginBottom: 20, padding: 10 },
  lotTitle: { fontSize: 18, fontWeight: '800', color: '#1C1C1E' },
  lotSub: { fontSize: 12, color: '#AEAEB2' },
  listCard: { flexDirection: 'row', backgroundColor: '#F9F9F9', padding: 20, borderRadius: 16, marginBottom: 12, alignItems: 'center' },
  listMain: { flex: 1 },
  listName: { fontSize: 16, fontWeight: '700' },
  listData: { fontSize: 12, color: '#8E8E93', marginTop: 4 },
  statusIndicator: { width: 8, height: 8, borderRadius: 4 },
  emptyState: { alignItems: 'center', marginTop: 100 },
  emptyText: { marginTop: 20, color: '#8E8E93', textAlign: 'center', fontSize: 14 }
});