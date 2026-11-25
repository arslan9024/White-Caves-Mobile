import { Stack } from 'expo-router';
import React from 'react';
import { AuthProvider } from '../src/context/AuthContext';

export default function RootLayout() {
  return (
    <AuthProvider>
      <Stack
        screenOptions={{
          headerStyle: {
            backgroundColor: '#0F172A',
          },
          headerTintColor: '#F8FAFC',
          headerTitleStyle: {
            fontWeight: 'bold',
          },
        }}
      >
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="login" options={{ title: 'Staff Sign In', headerBackVisible: false }} />
        <Stack.Screen name="viewings" options={{ title: "Today's Field Viewings" }} />
        <Stack.Screen name="leads" options={{ title: 'Quick Field Lead Capture & Pipeline' }} />
        <Stack.Screen name="properties" options={{ title: 'Sanitized Rental Inventory' }} />
        <Stack.Screen name="linda" options={{ title: 'Linda WhatsApp Fleet & Triage' }} />
      </Stack>
    </AuthProvider>
  );
}
