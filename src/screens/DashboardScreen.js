import React, { useState, useEffect, useRef } from 'react';
import {
  StyleSheet, Text, View, ScrollView, TouchableOpacity,
  SafeAreaView, StatusBar, ActivityIndicator, Animated, Dimensions, Clipboard
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { getToken } from '../../utils/auth';

const { width, height } = Dimensions.get('window');

// 💡 NETWORK FIX: Change this if using Android Emulator (10.0.2.2) or a physical device (your machine's local IP)
const API_BASE = "https://server-core-1-1.onrender.com/api/v1";

export default function DashboardScreen({ navigation }) {
  const [assets, setAssets] = useState([]); 
  const [isLoading, setIsLoading] = useState(true);
  const [industry, setIndustry] = useState('water');
  const [viewMode, setViewMode] = useState('map');
  const [selectedAsset, setSelectedAsset] = useState(null);

  // Animation Refs
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const borderPulse = useRef(new Animated.Value(0)).current;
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
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      if (Array.isArray(data) && data.length > 0) {
        setIndustry(data[0].industry || 'water');
        
        const processed = data.map(asset => {
          const current = parseFloat(asset.pressure_psi) || 0;
          const threshold = parseFloat(asset.alert_threshold_low) || 35;
          const lat = parseFloat(asset.lat);
          const lng = parseFloat(asset.lng);
          
          // GALLON CONVERSION: 1,000g calibration
          const gallons = (current / 100) * 1000;
          
          // PREDICTIVE ACCURACY: Calculate runway based on current telemetry
          const runway = asset.days_runway || (current / 18).toFixed(1);

          return {
            ...asset,
            lat,
            lng,
            pressure: current,
            threshold: threshold,
            gallons: gallons,
            runway: runway,
            isCritical: current <= threshold
          };
        }).filter(asset => typeof asset.lat === 'number' && !isNaN(asset.lat) && typeof asset.lng === 'number' && !isNaN(asset.lng));

        setAssets(isFuel ? processed.sort((a,b) => a.pressure - b.pressure) : processed);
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
    
    // Water Map Pulse (Native Driver)
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.3, duration: 1000, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 1000, useNativeDriver: true })
      ])
    ).start();

    // Fuel Border Pulse (1200ms Neon-Red Pulse)
    Animated.loop(
      Animated.sequence([
        Animated.timing(borderPulse, { toValue: 1, duration: 1200, useNativeDriver: false }),
        Animated.timing(borderPulse, { toValue: 0, duration: 1200, useNativeDriver: false })
      ])
    ).start();

    return () => clearInterval(interval);
  }, []);

  const copyManifest = (node) => {
    // REFUEL MANIFEST EXPORT LOGIC
    const topOff = 1000 - node.gallons;
    const manifest = `REFUEL MANIFEST\n----------------\nTank Name: ${node.name}\nCurrent Level: ${node.gallons.toFixed(0)}g\nRequired Top-off: ~${topOff.toFixed(0)}g\nStatus: ${node.isCritical ? 'LOW STOCK' : 'STABLE'}`;
    Clipboard.setString(manifest);
    alert("Refuel Manifest copied to clipboard!");
  };

  const getStatusColor = (node) => (node.pressure <= node.threshold ? '#E74C3C' : '#2ECC71');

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
            style={[styles.iconButton, { backgroundColor: '#F0F7FF' }]} 
            onPress={() => setViewMode(viewMode === 'map' ? 'list' : 'map')}
          >
            <Ionicons name={viewMode === 'map' ? "layers" : "map"} size={20} color={themeColor} />
          </TouchableOpacity>
        )}
      </View>

      {isFuel ? (
        /* FUEL INDUSTRY: ADAPTIVE LOGISTICS DASHBOARD */
        <ScrollView contentContainerStyle={styles.listPadding}>
          <View style={styles.fleetHeader}>
            <Text style={styles.fleetVal}>~4.2 DAYS</Text>
            <Text style={styles.fleetSub}>AVG FLEET RUNWAY</Text>
          </View>

          {/* DYNAMIC LAYOUT SWITCHING */}
          {assets.length < 3 ? (
            /* HERO MODE (1-2 Tanks) - Scales to avoid "ghosting" or empty grid slots */
            assets.map((node) => {
              // VISUAL PULSE FEEDBACK (Neon-Red Pulse for critical levels)
              const borderCol = borderPulse.interpolate({
                inputRange: [0, 1],
                outputRange: ['#F2F2F7', node.isCritical ? '#E74C3C' : '#F2F2F7']
              });

              return (
                <Animated.View key={node.id} style={[styles.heroCard, { borderColor: borderCol, borderWidth: 2 }]}>
                  <View style={styles.heroMain}>
                    <View style={styles.tankGraphicContainer}>
                      <View style={[styles.liquidLevel, { height: `${node.pressure}%`, backgroundColor: node.isCritical ? '#E74C3C' : themeColor }]} />
                    </View>
                    <View style={styles.heroData}>
                      <Text style={styles.heroRunway}>{node.runway} DAYS</Text>
                      <Text style={styles.heroRunwaySub}>RUNWAY REMAINING</Text>
                      <Text style={styles.heroGallons}>{node.gallons.toFixed(0)} Gallons / 1000g</Text>
                    </View>
                  </View>
                  <Text style={styles.heroName}>{node.name}</Text>
                  <View style={styles.heroActions}>
                    <TouchableOpacity style={styles.heroDispatchBtn} onPress={() => copyManifest(node)}>
                      <Text style={styles.heroDispatchText}>COPY MANIFEST</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.heroDetailsBtn} onPress={() => navigation.navigate('Telemetry', { nodeId: node.id, industry: industry })}>
                      <Text style={styles.heroDetailsText}>SENSORS</Text>
                    </TouchableOpacity>
                  </View>
                </Animated.View>
              );
            })
          ) : (
            /* MATRIX MODE (3+ Tanks) */
            <View style={styles.grid}>
              {assets.map((node) => (
                <TouchableOpacity 
                  key={node.id} 
                  style={[styles.matrixCard, { borderLeftColor: node.isCritical ? '#E74C3C' : themeColor }]}
                  onPress={() => navigation.navigate('Telemetry', { nodeId: node.id, industry: industry })}
                >
                  <Text style={styles.matrixRunway}>{node.runway}d</Text>
                  <Text style={styles.matrixName} numberOfLines={1}>{node.name}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </ScrollView>
      ) : (
        /* WATER INDUSTRY: ORIGINAL MAP/LIST DASHBOARD */
        viewMode === 'list' ? (
          <ScrollView contentContainerStyle={styles.listPadding}>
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
              initialRegion={{ latitude: 33.6540, longitude: -84.4675, latitudeDelta: 0.1, longitudeDelta: 0.1 }}
              customMapStyle={silverMapStyle}
            >
              {assets.map((node) => (
                <Marker
                  key={node.id}
                  coordinate={{ latitude: node.lat, longitude: node.lng }}
                  onPress={() => setSelectedAsset(node)}
                >
                  <View style={styles.markerContainer}>
                    <Animated.View style={[styles.pulse, { transform: [{ scale: pulseAnim }], backgroundColor: getStatusColor(node) + '40' }]} />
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
        )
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
  listCard: { flexDirection: 'row', backgroundColor: '#F9F9F9', padding: 20, borderRadius: 16, marginBottom: 12, alignItems: 'center' },
  listMain: { flex: 1 },
  listName: { fontSize: 16, fontWeight: '700' },
  listData: { fontSize: 12, color: '#8E8E93', marginTop: 4 },
  statusIndicator: { width: 8, height: 8, borderRadius: 4 },
  fleetHeader: { backgroundColor: '#1C1C1E', padding: 25, borderRadius: 24, marginBottom: 20, alignItems: 'center' },
  fleetVal: { color: '#FFF', fontSize: 32, fontWeight: '900' },
  fleetSub: { color: '#8E8E93', fontSize: 10, fontWeight: '700', marginTop: 5 },
  heroCard: { backgroundColor: '#FFF', borderRadius: 24, padding: 20, marginBottom: 20, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 10, elevation: 2 },
  heroMain: { flexDirection: 'row', alignItems: 'center', marginBottom: 15 },
  tankGraphicContainer: { width: 10, height: 60, backgroundColor: '#F2F2F7', borderRadius: 5, overflow: 'hidden', marginRight: 20 },
  liquidLevel: { width: '100%', position: 'absolute', bottom: 0 },
  heroData: { flex: 1 },
  heroRunway: { fontSize: 28, fontWeight: '900', color: '#1C1C1E' },
  heroRunwaySub: { fontSize: 10, fontWeight: '700', color: '#AEAEB2' },
  heroGallons: { fontSize: 12, fontWeight: '600', color: '#8E8E93', marginTop: 4 },
  heroName: { fontSize: 16, fontWeight: '800', color: '#1C1C1E', marginBottom: 15 },
  heroActions: { flexDirection: 'row', gap: 8 },
  heroDispatchBtn: { flex: 1.5, backgroundColor: '#1C1C1E', padding: 12, borderRadius: 10, alignItems: 'center' },
  heroDispatchText: { color: '#FFF', fontSize: 10, fontWeight: '900' },
  heroDetailsBtn: { flex: 1, backgroundColor: '#F2F2F7', padding: 12, borderRadius: 10, alignItems: 'center' },
  heroDetailsText: { color: '#1C1C1E', fontSize: 10, fontWeight: '800' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  matrixCard: { width: '48%', backgroundColor: '#F9F9F9', padding: 15, borderRadius: 16, marginBottom: 15, borderLeftWidth: 4 },
  matrixRunway: { fontSize: 16, fontWeight: '900' },
  matrixName: { fontSize: 9, fontWeight: '600', color: '#AEAEB2', marginTop: 4 }
});