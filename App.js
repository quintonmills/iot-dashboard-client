import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

// Import your screens
import LoginScreen from './src/screens/LoginScreen';
import DashboardScreen from './src/screens/DashboardScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import TelemetryScreen from './src/screens/TelemetryScreen';

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      {/* Setting initialRouteName to "Login" ensures 
        users start at the auth gate.
      */}
      <Stack.Navigator initialRouteName="Login">
        
        <Stack.Screen 
          name="Login" 
          component={LoginScreen} 
          options={{ headerShown: false }} 
        />

        <Stack.Screen 
          name="Dashboard" 
          component={DashboardScreen} 
          options={{ headerShown: false }} 
        />

        <Stack.Screen 
          name="Settings" 
          component={SettingsScreen} 
          options={{ 
            headerTitle: 'System Settings',
            presentation: 'modal' // Makes it slide up on iOS
          }} 
        />
        <Stack.Screen 
  name="Telemetry" 
  component={TelemetryScreen} 
  options={{ headerShown: false }} 
/>

      </Stack.Navigator>
    </NavigationContainer>
  );
}