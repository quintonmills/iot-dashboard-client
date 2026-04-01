import React from 'react';
import { 
  StyleSheet, Text, View, ScrollView, TouchableOpacity, 
  Linking, SafeAreaView, Alert 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function SettingsScreen({ navigation }) {
  
  const openLink = (url) => {
    Linking.openURL(url).catch(() => 
      Alert.alert("Error", "Could not open the legal page. Please check your connection.")
    );
  };

  const handleLogout = () => {
    Alert.alert("Logout", "Are you sure you want to sign out?", [
      { text: "Cancel", style: "cancel" },
      { text: "Logout", onPress: () => console.log("User Logged Out"), style: "destructive" }
    ]);
  };

  const SettingItem = ({ icon, title, subtitle, onPress, color = "#1C1C1E" }) => (
    <TouchableOpacity style={styles.item} onPress={onPress}>
      <View style={styles.itemLeft}>
        <Ionicons name={icon} size={22} color={color} />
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
        <Text style={styles.sectionTitle}>LEGAL & COMPLIANCE</Text>
        <View style={styles.group}>
          <SettingItem 
            icon="document-text-outline" 
            title="Terms of Service" 
            onPress={() => openLink("https://github.com/bobbb-rgb/lo-legal/blob/main/TOS.md")} 
          />
          <SettingItem 
            icon="lock-closed-outline" 
            title="Privacy Policy" 
            onPress={() => openLink("https://github.com/bobbb-rgb/lo-legal/blob/main/PRIVACY.md")} 
          />
          <SettingItem 
            icon="trash-outline" 
            title="Data Deletion Policy" 
            subtitle="Request account removal"
            color="#c0392b"
            onPress={() => openLink("https://github.com/bobbb-rgb/lo-legal/blob/main/DATA_DELETION.md")} 
          />
        </View>

        <Text style={styles.sectionTitle}>SYSTEM INFORMATION</Text>
        <View style={styles.group}>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>App Version</Text>
            <Text style={styles.infoValue}>1.0.5 (Build 811)</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Organization</Text>
            <Text style={styles.infoValue}>ScoreKings LLC</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>ACCOUNT</Text>
        <View style={styles.group}>
          <SettingItem 
            icon="log-out-outline" 
            title="Log Out" 
            color="#c0392b" 
            onPress={handleLogout} 
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F2F2F7' },
  sectionTitle: { fontSize: 13, color: '#8E8E93', marginHorizontal: 16, marginTop: 20, marginBottom: 8, fontWeight: '600' },
  group: { backgroundColor: '#FFF', borderTopWidth: 0.5, borderBottomWidth: 0.5, borderColor: '#D1D1D6' },
  item: { 
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingVertical: 12, paddingHorizontal: 16, borderBottomWidth: 0.5, borderBottomColor: '#D1D1D6' 
  },
  itemLeft: { flexDirection: 'row', alignItems: 'center' },
  itemText: { fontSize: 16 },
  itemSubtitle: { fontSize: 12, color: '#8E8E93', marginTop: 2 },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', padding: 16, borderBottomWidth: 0.5, borderBottomColor: '#D1D1D6' },
  infoLabel: { fontSize: 16, color: '#1C1C1E' },
  infoValue: { fontSize: 16, color: '#8E8E93' }
});