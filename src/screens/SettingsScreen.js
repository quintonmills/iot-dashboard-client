import React, { useState } from 'react';
import { 
  StyleSheet, Text, View, ScrollView, TouchableOpacity, 
  Linking, SafeAreaView, Alert, Modal, TextInput, KeyboardAvoidingView, Platform
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { removeToken } from '../../utils/auth';

export default function SettingsScreen({ navigation }) {
  const [modalVisible, setModalVisible] = useState(false);
  const [minPSI, setMinPSI] = useState('20');
  const [maxPSI, setMaxPSI] = useState('78');

  const openLink = (url) => {
    Linking.openURL(url).catch(() => 
      Alert.alert("Error", "Could not open the legal page.")
    );
  };

  const handleSaveCalibration = () => {
    // In a real scenario, you'd trigger your POST /api/v1/assets/01/calibration here
    Alert.alert(
      "Calibration Updated", 
      `Battery Way Tower set to:\nMin: ${minPSI} PSI\nMax: ${maxPSI} PSI`
    );
    setModalVisible(false);
  };

  const handleLogout = () => {
    Alert.alert("Sign Out", "Log out of East Point Water Portal?", [
      { text: "Cancel", style: "cancel" },
      { 
        text: "Logout", 
        style: "destructive",
        onPress: async () => {
          try {
            await removeToken();
            navigation.reset({ index: 0, routes: [{ name: 'Login' }] });
          } catch (e) {
            Alert.alert("Error", "Failed to clear secure session.");
          }
        } 
      }
    ]);
  };

  const SettingItem = ({ icon, title, subtitle, onPress, color = "#1C1C1E" }) => (
    <TouchableOpacity style={styles.item} onPress={onPress}>
      <View style={styles.itemLeft}>
        <View style={[styles.iconContainer, { backgroundColor: color + '15' }]}>
          <Ionicons name={icon} size={20} color={color} />
        </View>
        <View style={{ marginLeft: 12 }}>
          <Text style={[styles.itemText, { color }]}>{title}</Text>
          {subtitle && <Text style={styles.itemSubtitle}>{subtitle}</Text>}
        </View>
      </View>
      <Ionicons name="chevron-forward" size={18} color="#C7C7CC" />
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView>
        <Text style={styles.sectionTitle}>HARDWARE & NODES</Text>
        <View style={styles.group}>
          <SettingItem 
            icon="hardware-chip-outline" 
            title="Active Hardware Inventory" 
            subtitle="1 Node Configured"
            color="#007AFF" 
            onPress={() => Alert.alert(
              "Hardware Details", 
              "Node 01: SignalFire RANGER\nLocation: Battery Way Water Tower\nStatus: Online via LTE-M"
            )}
          />
          <SettingItem 
            icon="git-network-outline" 
            title="Threshold Calibration" 
            subtitle={`Current Limit: ${maxPSI} PSI`}
            color="#007AFF" 
            onPress={() => setModalVisible(true)}
          />
        </View>

        <Text style={styles.sectionTitle}>COMPLIANCE & AUDIT</Text>
        <View style={styles.group}>
          <SettingItem icon="document-text-outline" title="Terms of Service" onPress={() => openLink("https://github.com/quintonmills/LevelOne-Legal/blob/main/TOS.md")} />
          <SettingItem icon="lock-closed-outline" title="Privacy Policy" onPress={() => openLink("https://github.com/quintonmills/LevelOne-Legal/blob/main/PRIVACY.md")} />
        </View>

        <Text style={styles.sectionTitle}>SESSION</Text>
        <View style={styles.group}>
          <SettingItem icon="log-out-outline" title="Log Out" color="#c0392b" onPress={handleLogout} />
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>EAST POINT WATER PORTAL v1.1.0</Text>
          <Text style={styles.footerSubText}>POWERED BY LEVELONE | SCOREKINGS LLC</Text>
        </View>
      </ScrollView>

      {/* --- CALIBRATION MODAL --- */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <KeyboardAvoidingView 
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.modalOverlay}
        >
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Node Calibration</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close-circle" size={24} color="#C7C7CC" />
              </TouchableOpacity>
            </View>

            <Text style={styles.modalLabel}>Emergency Low (Min PSI)</Text>
            <TextInput 
              style={styles.modalInput} 
              value={minPSI}
              onChangeText={setMinPSI}
              keyboardType="numeric"
              placeholder="e.g. 20"
            />

            <Text style={styles.modalLabel}>Emergency High (Max PSI)</Text>
            <TextInput 
              style={styles.modalInput} 
              value={maxPSI}
              onChangeText={setMaxPSI}
              keyboardType="numeric"
              placeholder="e.g. 78"
            />

            <TouchableOpacity style={styles.saveButton} onPress={handleSaveCalibration}>
              <Text style={styles.saveButtonText}>Apply Changes</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F2F2F7' },
  sectionTitle: { fontSize: 13, color: '#8E8E93', marginHorizontal: 16, marginTop: 24, marginBottom: 8, fontWeight: '600' },
  group: { backgroundColor: '#FFF', borderTopWidth: 0.5, borderBottomWidth: 0.5, borderColor: '#D1D1D6' },
  item: { 
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingVertical: 12, paddingHorizontal: 16, borderBottomWidth: 0.5, borderBottomColor: '#F2F2F7' 
  },
  itemLeft: { flexDirection: 'row', alignItems: 'center' },
  iconContainer: { padding: 8, borderRadius: 8 },
  itemText: { fontSize: 16, fontWeight: '500' },
  itemSubtitle: { fontSize: 12, color: '#8E8E93', marginTop: 1 },
  footer: { marginTop: 40, paddingBottom: 40, alignItems: 'center' },
  footerText: { fontSize: 11, color: '#C7C7CC', fontWeight: '800', letterSpacing: 1 },
  footerSubText: { fontSize: 9, color: '#C7C7CC', marginTop: 4, fontWeight: '600' },
  
  // Modal Styles
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#FFF', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 24, paddingBottom: 40 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  modalTitle: { fontSize: 20, fontWeight: '800', color: '#1C1C1E' },
  modalLabel: { fontSize: 14, color: '#8E8E93', fontWeight: '600', marginBottom: 8 },
  modalInput: { backgroundColor: '#F2F2F7', borderRadius: 10, padding: 12, fontSize: 18, fontWeight: '600', marginBottom: 20 },
  saveButton: { backgroundColor: '#007AFF', borderRadius: 12, padding: 16, alignItems: 'center' },
  saveButtonText: { color: '#FFF', fontSize: 16, fontWeight: '700' }
});