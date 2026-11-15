import React from 'react';
import {
  Image,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../src/context/AuthContext';
import { ArrowRight, Building2, Shield, User } from 'lucide-react-native';

export default function WelcomeScreen() {
  const router = useRouter();
  const { user } = useAuth();

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      <View style={styles.content}>
        {/* Top Logo / Hero Branding */}
        <View style={styles.heroSection}>
          <View style={styles.logoBadge}>
            <Image
              source={require('../assets/icon.png')}
              style={styles.logo}
              resizeMode="contain"
            />
          </View>
          <Text style={styles.title}>WHITE CAVES</Text>
          <Text style={styles.tagline}>LUXURY REAL ESTATE • DUBAI</Text>
          <View style={styles.accentLine} />
        </View>

        {/* Welcome Message */}
        <View style={styles.messageBox}>
          <Text style={styles.welcomeHeading}>Welcome to Your Mobile Portal</Text>
          <Text style={styles.welcomeSubtext}>
            Access high-end listings, client leads, and real-time operations across
            the White Caves luxury ecosystem.
          </Text>

          {user ? (
            <View style={styles.loggedInBanner}>
              <User size={18} color="#EF4444" />
              <Text style={styles.loggedInText}>Signed in as: {user.name || user.email}</Text>
            </View>
          ) : null}
        </View>

        {/* Action Buttons */}
        <View style={styles.actionContainer}>
          {user ? (
            <>
              <TouchableOpacity
                style={styles.primaryBtn}
                onPress={() => router.push('/properties')}
                activeOpacity={0.85}
              >
                <Building2 size={20} color="#FFFFFF" style={styles.btnIcon} />
                <Text style={styles.primaryBtnText}>Explore Properties</Text>
                <ArrowRight size={18} color="#FFFFFF" />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.secondaryBtn}
                onPress={() => router.push('/leads')}
                activeOpacity={0.85}
              >
                <Shield size={18} color="#EF4444" style={styles.btnIcon} />
                <Text style={styles.secondaryBtnText}>View My Leads</Text>
              </TouchableOpacity>
            </>
          ) : (
            <>
              <TouchableOpacity
                style={styles.primaryBtn}
                onPress={() => router.push('/login')}
                activeOpacity={0.85}
              >
                <Text style={styles.primaryBtnText}>Sign In</Text>
                <ArrowRight size={18} color="#FFFFFF" />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.secondaryBtn}
                onPress={() => router.push('/signup')}
                activeOpacity={0.85}
              >
                <Text style={styles.secondaryBtnText}>Create Account</Text>
              </TouchableOpacity>
            </>
          )}
        </View>

        {/* Footer statutory notice */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Licensed by RERA & Dubai Land Department (DLD)
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  content: {
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingTop: 48,
    paddingBottom: 24,
  },
  heroSection: {
    alignItems: 'center',
    marginTop: 20,
  },
  logoBadge: {
    width: 96,
    height: 96,
    borderRadius: 24,
    backgroundColor: '#1E293B',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.3)',
    marginBottom: 20,
    shadowColor: '#EF4444',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 8,
  },
  logo: {
    width: 64,
    height: 64,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 3,
  },
  tagline: {
    fontSize: 12,
    color: '#94A3B8',
    letterSpacing: 2,
    marginTop: 6,
    fontWeight: '600',
  },
  accentLine: {
    width: 48,
    height: 3,
    backgroundColor: '#EF4444',
    borderRadius: 2,
    marginTop: 16,
  },
  messageBox: {
    backgroundColor: 'rgba(30, 41, 59, 0.7)',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  welcomeHeading: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 8,
    textAlign: 'center',
  },
  welcomeSubtext: {
    fontSize: 14,
    color: '#94A3B8',
    lineHeight: 20,
    textAlign: 'center',
  },
  loggedInBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 14,
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.3)',
  },
  loggedInText: {
    color: '#F87171',
    fontSize: 13,
    fontWeight: '600',
  },
  actionContainer: {
    gap: 12,
    marginTop: 20,
  },
  primaryBtn: {
    backgroundColor: '#EF4444',
    height: 54,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    shadowColor: '#EF4444',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  secondaryBtn: {
    backgroundColor: 'rgba(30, 41, 59, 0.8)',
    height: 54,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
  },
  secondaryBtnText: {
    color: '#E2E8F0',
    fontSize: 16,
    fontWeight: '600',
  },
  btnIcon: {
    marginRight: 4,
  },
  footer: {
    alignItems: 'center',
    paddingTop: 16,
  },
  footerText: {
    fontSize: 11,
    color: '#64748B',
    letterSpacing: 0.5,
  },
});
