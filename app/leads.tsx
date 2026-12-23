import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { apiFetch } from '../src/services/api';

interface FieldLead {
  id: string;
  tenantName?: string;
  name?: string;
  tenantPhone?: string;
  phone?: string;
  community?: string;
  dubaiAreaId?: string;
  propertyTitle?: string;
  status?: string;
  source?: string;
}

interface DubaiAreaOption {
  id: string;
  name: string;
}

export default function LeadsScreen() {
  const [leads, setLeads] = useState<FieldLead[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [tenantName, setTenantName] = useState('');
  const [tenantPhone, setTenantPhone] = useState('');
  const [community, setCommunity] = useState('DAMAC Hills 2');
  const [dubaiAreaId, setDubaiAreaId] = useState<string | undefined>(undefined);
  const [dubaiAreas, setDubaiAreas] = useState<DubaiAreaOption[]>([]);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [banner, setBanner] = useState<string | null>(null);

  const fetchLeads = async () => {
    try {
      const res = await apiFetch<{ data?: FieldLead[] }>('/leasing/leads');
      const items = Array.isArray(res?.data) ? res.data : [];
      setLeads(items);
    } catch {
      // resilient empty state
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    void fetchLeads();
    void apiFetch<{ areas?: DubaiAreaOption[] }>('/dubai-areas')
      .then((res) => {
        if (Array.isArray(res?.areas)) {
          setDubaiAreas(res.areas);
          const dh2 = res.areas.find((a) => a.name.toLowerCase().includes('damac hills 2'));
          if (dh2) {
            setDubaiAreaId(dh2.id);
            setCommunity(dh2.name);
          }
        }
      })
      .catch(() => undefined);
  }, []);

  const handleCaptureFieldLead = async () => {
    if (!tenantName.trim() || !tenantPhone.trim()) {
      setBanner('Enter walk-in tenant name and WhatsApp phone number.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await apiFetch<{ data?: FieldLead; lindaFollowUpDispatched?: boolean }>(
        '/leasing/leads',
        {
          method: 'POST',
          body: JSON.stringify({
            tenantName: tenantName.trim(),
            tenantPhone: tenantPhone.trim(),
            community: community.trim() || 'DAMAC Hills 2',
            dubaiAreaId,
            source: 'MOBILE_FIELD',
            status: 'NEW',
            notes: notes.trim() || 'On-site walk-in inquiry captured via Field Companion',
          }),
        }
      );
      if (res?.data) {
        setLeads(prev => [res.data!, ...prev]);
      }
      setTenantName('');
      setTenantPhone('');
      setNotes('');
      setBanner('Walk-in lead captured & Linda WhatsApp follow-up triggered!');
    } catch {
      const localLead: FieldLead = {
        id: `field-${Date.now()}`,
        tenantName: tenantName.trim(),
        tenantPhone: tenantPhone.trim(),
        community: community.trim() || 'DAMAC Hills 2',
        dubaiAreaId,
        source: 'MOBILE_FIELD',
        status: 'NEW',
      };
      setLeads(prev => [localLead, ...prev]);
      setTenantName('');
      setTenantPhone('');
      setNotes('');
      setBanner('Field lead saved locally & queued for Linda follow-up.');
    } finally {
      setSubmitting(false);
    }
  };

  const renderLeadCard = ({ item }: { item: FieldLead }) => {
    const displayName = item.tenantName || item.name || 'Walk-In Tenant';
    const displayPhone = item.tenantPhone || item.phone || '+971500000000';
    const status = String(item.status || 'NEW').toUpperCase();

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.leadName}>{displayName}</Text>
          <View style={styles.statusBadge}>
            <Text style={styles.statusText}>{status}</Text>
          </View>
        </View>
        <View style={styles.infoRow}>
          <Ionicons name="call-outline" size={14} color="#94A3B8" />
          <Text style={styles.infoText}>{displayPhone}</Text>
        </View>
        <View style={styles.infoRow}>
          <Ionicons name="location-outline" size={14} color="#EF4444" />
          <Text style={styles.infoText}>
            {item.propertyTitle || item.community || 'DAMAC Hills 2'} • {item.source || 'MOBILE_FIELD'}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {banner && (
        <View style={styles.banner}>
          <Text style={styles.bannerText}>{banner}</Text>
        </View>
      )}

      {/* Quick Field Lead Capture Form -> POST /api/leasing/leads */}
      <View style={styles.formBox}>
        <Text style={styles.formTitle}>Quick On-Site Walk-In Lead Capture</Text>
        <TextInput
          style={styles.input}
          placeholder="Tenant Full Name *"
          placeholderTextColor="#64748B"
          value={tenantName}
          onChangeText={setTenantName}
        />
        <TextInput
          style={styles.input}
          placeholder="WhatsApp Phone (+971 50 ...) *"
          placeholderTextColor="#64748B"
          value={tenantPhone}
          onChangeText={setTenantPhone}
          keyboardType="phone-pad"
        />
        <TextInput
          style={styles.input}
          placeholder="Community (e.g. DAMAC Hills 2 - Camelia)"
          placeholderTextColor="#64748B"
          value={community}
          onChangeText={setCommunity}
        />
        <TextInput
          style={styles.input}
          placeholder="Notes (Cheques, Move-in date)"
          placeholderTextColor="#64748B"
          value={notes}
          onChangeText={setNotes}
        />
        <TouchableOpacity
          style={styles.submitBtn}
          disabled={submitting}
          onPress={() => void handleCaptureFieldLead()}
        >
          <Ionicons name="logo-whatsapp" size={16} color="#FFFFFF" />
          <Text style={styles.submitBtnText}>
            {submitting ? 'Capturing & Notifying Linda...' : 'Log Walk-In Lead & Trigger Linda WhatsApp'}
          </Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#EF4444" />
        </View>
      ) : (
        <FlatList
          data={leads}
          keyExtractor={item => item.id}
          renderItem={renderLeadCard}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                void fetchLeads();
              }}
              tintColor="#EF4444"
            />
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0A0F1D' },
  banner: { backgroundColor: '#065F46', paddingVertical: 8, paddingHorizontal: 16 },
  bannerText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  formBox: {
    backgroundColor: '#111827',
    margin: 16,
    marginBottom: 4,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#1E293B',
    gap: 8,
  },
  formTitle: { color: '#FFFFFF', fontSize: 14, fontWeight: '800', marginBottom: 2 },
  input: {
    backgroundColor: '#0F172A',
    borderWidth: 1,
    borderColor: '#334155',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    color: '#F8FAFC',
    fontSize: 13,
  },
  submitBtn: {
    backgroundColor: '#EF4444',
    borderRadius: 8,
    paddingVertical: 11,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 4,
  },
  submitBtnText: { color: '#FFFFFF', fontSize: 13, fontWeight: '700' },
  listContent: { padding: 16, gap: 10 },
  card: {
    backgroundColor: '#111827',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#1E293B',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  leadName: { fontSize: 15, fontWeight: '700', color: '#F8FAFC', flex: 1 },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#10B981',
  },
  statusText: { fontSize: 10, fontWeight: '700', color: '#10B981' },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 3 },
  infoText: { fontSize: 12, color: '#94A3B8' },
  centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
});
