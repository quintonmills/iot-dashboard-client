import React from 'react';
import { 
  StyleSheet, Text, View, ScrollView, TouchableOpacity, 
  Linking, SafeAreaView, Alert 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { removeToken } from '../../utils/auth'; // Our JWT helper

export default function SettingsScreen({ navigation }) {
  
  const openLink = (url) => {
    Linking.openURL(url).catch(() => 
      Alert.alert("Error", "Could not open the legal page.")
    );
  };

  const handleLogout = () => {
    Alert.alert("Sign Out", "Are you sure you want to log out of LevelOne?", [
      { text: "Cancel", style: "cancel" },
      { 
        text: "Logout", 
        style: "destructive",
        onPress: async () => {
          try {
            await removeToken(); // Wipe the JWT from SecureStore
            // Reset the navigation stack to the Login screen
            navigation.reset({
              index: 0,
              routes: [{ name: 'Login' }],
            });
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
        <Text style={styles.sectionTitle}>SYSTEM CONFIGURATION</Text>
        <View style={styles.group}>
          <SettingItem 
            icon="hardware-chip-outline" 
            title="Node 811 Status" 
            subtitle="Industrial IoT Cluster"
            color="#007AFF" 
          />
          <SettingItem 
            icon="refresh-outline" 
            title="Sync Intervals" 
            subtitle="Currently set to 1000ms"
            color="#007AFF" 
          />
        </View>

        <Text style={styles.sectionTitle}>LEGAL & COMPLIANCE</Text>
        <View style={styles.group}>
          <SettingItem 
            icon="document-text-outline" 
            title="Terms of Service" 
            onPress={() => openLink("https://github.com/quintonmills/LevelOne-Legal/blob/main/TOS.md")} 
          />
          <SettingItem 
            icon="lock-closed-outline" 
            title="Privacy Policy" 
            onPress={() => openLink("https://github.com/quintonmills/LevelOne-Legal/blob/main/PRIVACY.md")} 
          />
          <SettingItem 
            icon="trash-outline" 
            title="Data Deletion Policy" 
            color="#c0392b"
            onPress={() => openLink("https://github.com/quintonmills/LevelOne-Legal/blob/main/DATA_DELETION.md")} 
          />
        </View>

        <Text style={styles.sectionTitle}>SESSION</Text>
        <View style={styles.group}>
          <SettingItem 
            icon="log-out-outline" 
            title="Log Out" 
            color="#c0392b" 
            onPress={handleLogout} 
          />
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>LEVELONE v1.0.5</Text>
          <Text style={styles.footerSubText}>OPERATED BY SCOREKINGS LLC</Text>
        </View>
      </ScrollView>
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
  footerSubText: { fontSize: 9, color: '#C7C7CC', marginTop: 4, fontWeight: '600' }
});