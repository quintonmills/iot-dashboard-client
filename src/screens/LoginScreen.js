
import React, { useState } from 'react';
import { 
  StyleSheet, Text, View, TextInput, TouchableOpacity, 
  SafeAreaView, KeyboardAvoidingView, Platform, Alert, ActivityIndicator 
} from 'react-native';
import { saveToken, removeToken } from '../../utils/auth';

// 💡 Corrected API base matching your backend router (/api/v1/auth/login)
const API_BASE = "https://server-core-1-1.onrender.com/api/v1"; 
// Note: If using Android Emulator, change localhost to "http://10.0.2.2:3001/api/v1"
// Note: If using a live remote server, change back to "https://server-core-1-1.onrender.com/api/v1"

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert("Required", "Please enter your credentials.");
      return;
    }

    setLoading(true);

    try {
      // 1. Clear any stale or malformed tokens first to prevent 403 authorization clashes
      await removeToken();

      const response = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (response.ok && data.token) {
        // 2. Store the fresh JWT securely
        await saveToken(data.token); 
        
        // 3. Clear navigation history and jump to Dashboard
        navigation.reset({
          index: 0,
          routes: [{ name: 'Dashboard' }],
        });
      } else {
        Alert.alert("Access Denied", data.error || "Invalid username or password.");
      }
    } catch (error) {
      console.error("Login Link Error:", error);
      Alert.alert("Link Error", "Unable to reach the authentication server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView 
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.inner}
      >
        <View style={styles.headerArea}>
          <Text style={styles.logoText}>LEVEL<Text style={{color: '#1C1C1E'}}>ONE</Text></Text>
          <Text style={styles.tagline}>ENTERPRISE TELEMETRY AUDIT</Text>
        </View>

        <View style={styles.form}>
          <Text style={styles.label}>USERNAME / EMAIL</Text>
          <TextInput 
            style={styles.input}
            placeholder="email"
            placeholderTextColor="#C7C7CC"
            autoCapitalize="none"
            value={email}
            onChangeText={setEmail}
          />

          <Text style={styles.label}>PASSWORD</Text>
          <TextInput 
            style={styles.input}
            placeholder="••••••••"
            placeholderTextColor="#C7C7CC"
            secureTextEntry={true}
            value={password}
            onChangeText={setPassword}
          />

          <TouchableOpacity 
            style={[styles.button, loading && styles.buttonDisabled]} 
            onPress={handleLogin}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#FFF" />
            ) : (
              <Text style={styles.buttonText}>Authorize Session</Text>
            )}
          </TouchableOpacity>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>LEVELONE ENGINE</Text>
          <Text style={styles.versionText}>SECURE NODE ACCESS | v1.0.5</Text>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  inner: { flex: 1, paddingHorizontal: 32, justifyContent: 'center' },
  headerArea: { alignItems: 'center', marginBottom: 48 },
  logoText: { fontSize: 34, fontWeight: '900', color: '#007AFF', letterSpacing: 2 },
  tagline: { fontSize: 10, color: '#8E8E93', fontWeight: '800', marginTop: 4, letterSpacing: 1 },
  form: { width: '100%' },
  label: { fontSize: 11, fontWeight: '800', color: '#8E8E93', marginBottom: 8, marginLeft: 4 },
  input: { 
    backgroundColor: '#F2F2F7', padding: 18, borderRadius: 14, 
    fontSize: 16, color: '#1C1C1E', marginBottom: 20 
  },
  button: { 
    backgroundColor: '#007AFF', padding: 20, borderRadius: 14, 
    alignItems: 'center', marginTop: 12, shadowColor: "#007AFF",
    shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 8, elevation: 4
  },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: '#FFF', fontSize: 16, fontWeight: '700', letterSpacing: 0.5 },
  footer: { position: 'absolute', bottom: 50, left: 0, right: 0, alignItems: 'center' },
  footerText: { color: '#D1D1D6', fontSize: 10, fontWeight: '900', letterSpacing: 1.5 },
  versionText: { color: '#E5E5EA', fontSize: 9, marginTop: 4, fontWeight: '600' }
});

