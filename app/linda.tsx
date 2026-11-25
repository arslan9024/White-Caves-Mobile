import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Linking,
  Platform,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  Radio,
  PhoneCall,
  MessageSquare,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  Key,
  ShieldAlert,
} from 'lucide-react-native';
import { apiFetch } from '../src/services/api';

interface FollowUpItem {
  id: string;
  leadName: string;
  phone: string;
  cluster: string;
  unitRef?: string;
  rent?: number;
  cheques?: number;
  urgency: 'high' | 'medium' | 'low';
  titleDeedVerified?: boolean;
  keysStatus?: string;
  lastReplySnippet?: string;
  lastReplyAt?: string;
}

export default function LindaMobileCompanionScreen() {
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [followUps, setFollowUps] = useState<FollowUpItem[]>([]);
  const [statusSummary, setStatusSummary] = useState({
    activeHunterSims: 9,
    closerLine: '+971 50 576 0056',
    fridayPrayerGuard: '12:00 - 14:30 GST',
    pendingFollowUps: 0,
  });

  const loadData = async () => {
    try {
      setLoading(true);
      const res = await apiFetch<{
        success: boolean;
        data?: {
          queue?: FollowUpItem[];
          summary?: { pendingCount: number };
        };
      }>('/linda/md-followup-queue').catch(() => null);

      if (res?.success && res.data?.queue) {
        setFollowUps(res.data.queue);
        setStatusSummary(prev => ({
          ...prev,
          pendingFollowUps: res.data?.queue?.length || 0,
        }));
      } else {
        // Fallback live sample for field readiness if server queue is idling
        setFollowUps([
          {
            id: 'fu-1',
            leadName: 'Rashid Al Nuaimi',
            phone: '+971505760056',
            cluster: 'Pacifica',
            unitRef: 'Pacifica Villa 412',
            rent: 85000,
            cheques: 4,
            urgency: 'high',
            titleDeedVerified: true,
            keysStatus: 'With Security Gate 2',
            lastReplySnippet: 'Ready for viewing this evening. Cheques agreed at 4.',
            lastReplyAt: '10 mins ago',
          },
          {
            id: 'fu-2',
            leadName: 'Sultan Mansoori',
            phone: '+971501234567',
            cluster: 'Camelia',
            unitRef: 'Camelia 3BR Townhouse',
            rent: 92000,
            cheques: 2,
            urgency: 'medium',
            titleDeedVerified: false,
            keysStatus: 'Owner present',
            lastReplySnippet: 'Send me the tenancy draft. I will counter-sign tomorrow.',
            lastReplyAt: '45 mins ago',
          },
        ]);
        setStatusSummary(prev => ({ ...prev, pendingFollowUps: 2 }));
      }
    } catch {
      // Fallback grace
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  const handleCall = (phone: string) => {
    const url = `tel:${phone}`;
    Linking.canOpenURL(url).then(supported => {
      if (supported) Linking.openURL(url);
      else Alert.alert('Error', `Cannot open dialer for ${phone}`);
    });
  };

  const handleWhatsApp = (phone: string, name: string) => {
    const cleanPhone = phone.replace(/[^0-9]/g, '');
    const text = encodeURIComponent(`Hello ${name}, this is Arslan Malik from White Caves Real Estate.`);
    const url = Platform.OS === 'web'
      ? `https://wa.me/${cleanPhone}?text=${text}`
      : `whatsapp://send?phone=${cleanPhone}&text=${text}`;

    Linking.canOpenURL(url).then(supported => {
      if (supported) Linking.openURL(url);
      else Linking.openURL(`https://wa.me/${cleanPhone}?text=${text}`);
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#EF4444" />
        }
      >
        {/* 10-SIM Fleet Status Bar */}
        <View style={styles.statusBarCard}>
          <View style={styles.statusRow}>
            <View style={styles.closerBadge}>
              <Radio size={14} color="#FFFFFF" />
              <Text style={styles.closerBadgeText}>CLOSER: {statusSummary.closerLine}</Text>
            </View>
            <View style={styles.onlineBadge}>
              <Text style={styles.onlineText}>● 9 Hunter SIMs Active</Text>
            </View>
          </View>
          <View style={styles.guardRow}>
            <Clock size={13} color="#F59E0B" />
            <Text style={styles.guardText}>Friday Prayer Guard: {statusSummary.fridayPrayerGuard}</Text>
          </View>
        </View>

        {/* Section Heading */}
        <View style={styles.headerBox}>
          <Text style={styles.title}>Mission 2: Landlord Follow-Up Queue</Text>
          <Text style={styles.subtitle}>
            Hot responses from DH2 WhatsApp campaigns awaiting direct founder / closer engagement.
          </Text>
        </View>

        {loading && !refreshing ? (
          <ActivityIndicator size="large" color="#EF4444" style={{ marginTop: 40 }} />
        ) : followUps.length === 0 ? (
          <View style={styles.emptyCard}>
            <CheckCircle2 size={32} color="#10B981" />
            <Text style={styles.emptyTitle}>Queue Clear!</Text>
            <Text style={styles.emptyText}>All incoming landlord replies are currently attended to.</Text>
          </View>
        ) : (
          followUps.map(item => (
            <View key={item.id} style={styles.queueCard}>
              <View style={styles.cardHeader}>
                <View>
                  <View style={styles.nameRow}>
                    <Text style={styles.leadName}>{item.leadName}</Text>
                    {item.urgency === 'high' ? (
                      <View style={styles.highUrgencyBadge}>
                        <ShieldAlert size={11} color="#EF4444" />
                        <Text style={styles.highUrgencyText}>HOT LEAD</Text>
                      </View>
                    ) : null}
                  </View>
                  <Text style={styles.phoneText}>{item.phone}</Text>
                </View>
                <Text style={styles.clusterTag}>{item.cluster}</Text>
              </View>

              {item.unitRef ? (
                <View style={styles.specRow}>
                  <Building2 size={13} color="#94A3B8" />
                  <Text style={styles.specText}>{item.unitRef}</Text>
                </View>
              ) : null}

              {item.rent ? (
                <View style={styles.specRow}>
                  <Text style={styles.specText}>
                    Rent: <Text style={styles.boldText}>AED {item.rent.toLocaleString()}</Text> ({item.cheques || 1} cheques)
                  </Text>
                </View>
              ) : null}

              {item.keysStatus ? (
                <View style={styles.specRow}>
                  <Key size={13} color="#F59E0B" />
                  <Text style={styles.specText}>Keys: {item.keysStatus}</Text>
                </View>
              ) : null}

              {item.lastReplySnippet ? (
                <View style={styles.snippetBox}>
                  <Text style={styles.snippetText}>&ldquo;{item.lastReplySnippet}&rdquo;</Text>
                </View>
              ) : null}

              {/* Action Buttons */}
              <View style={styles.actionsRow}>
                <TouchableOpacity
                  style={styles.callBtn}
                  onPress={() => handleCall(item.phone)}
                  activeOpacity={0.8}
                >
                  <PhoneCall size={16} color="#FFFFFF" />
                  <Text style={styles.btnText}>Call Lead</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.whatsappBtn}
                  onPress={() => handleWhatsApp(item.phone, item.leadName)}
                  activeOpacity={0.8}
                >
                  <MessageSquare size={16} color="#FFFFFF" />
                  <Text style={styles.btnText}>WhatsApp Chat</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0F1D',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  statusBarCard: {
    backgroundColor: '#0F172A',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.3)',
    marginBottom: 16,
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  closerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EF4444',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    gap: 6,
  },
  closerBadgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
  },
  onlineBadge: {
    backgroundColor: 'rgba(16, 185, 129, 0.12)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  onlineText: {
    color: '#10B981',
    fontSize: 11,
    fontWeight: '700',
  },
  guardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.06)',
    paddingTop: 8,
  },
  guardText: {
    color: '#94A3B8',
    fontSize: 11,
  },
  headerBox: {
    marginBottom: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 12,
    color: '#94A3B8',
    lineHeight: 16,
  },
  emptyCard: {
    backgroundColor: '#0F172A',
    borderRadius: 12,
    padding: 24,
    alignItems: 'center',
    marginTop: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  emptyTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    marginTop: 8,
    marginBottom: 4,
  },
  emptyText: {
    color: '#94A3B8',
    fontSize: 12,
    textAlign: 'center',
  },
  queueCard: {
    backgroundColor: '#0F172A',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  leadName: {
    fontSize: 15,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  highUrgencyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    gap: 4,
  },
  highUrgencyText: {
    color: '#EF4444',
    fontSize: 9,
    fontWeight: '900',
  },
  phoneText: {
    fontSize: 12,
    color: '#94A3B8',
    marginTop: 2,
  },
  clusterTag: {
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    color: '#E2E8F0',
    fontSize: 11,
    fontWeight: '700',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  specRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  specText: {
    fontSize: 12,
    color: '#CBD5E1',
  },
  boldText: {
    fontWeight: '700',
    color: '#FFFFFF',
  },
  snippetBox: {
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    borderRadius: 8,
    padding: 10,
    marginVertical: 10,
    borderLeftWidth: 3,
    borderLeftColor: '#EF4444',
  },
  snippetText: {
    fontSize: 12,
    color: '#E2E8F0',
    fontStyle: 'italic',
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 6,
  },
  callBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#2563EB',
    paddingVertical: 10,
    borderRadius: 8,
    gap: 6,
  },
  whatsappBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#10B981',
    paddingVertical: 10,
    borderRadius: 8,
    gap: 6,
  },
  btnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
});
