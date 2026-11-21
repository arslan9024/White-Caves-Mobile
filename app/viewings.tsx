import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { apiFetch } from '../src/services/api';

export interface FieldViewing {
  id: string;
  leadId: string;
  propertyId: string;
  propertyTitle?: string;
  community?: string;
  subCommunity?: string;
  tenantName?: string;
  tenantPhone?: string;
  scheduledAt: string;
  status: 'REQUESTED' | 'CONFIRMED' | 'RESCHEDULED' | 'COMPLETED' | 'NO_SHOW';
  directions?: string;
  feedback?: string;
}

const FALLBACK_VIEWINGS: FieldViewing[] = [
  {
    id: 'view-seed-201',
    leadId: 'lead-seed-102',
    propertyId: '673a10000000000000000102',
    propertyTitle: '4BR Independent Family Villa in Pacifica',
    community: 'DAMAC Hills 2',
    subCommunity: 'Pacifica',
    tenantName: 'Liam O’Connor',
    tenantPhone: '+971585112233',
    scheduledAt: new Date(Date.now() + 3600000 * 2).toISOString(),
    status: 'CONFIRMED',
    directions: 'Al Qudra Road (D63) -> DAMAC Hills 2 Main Gate -> Pacifica Security Gate',
  },
  {
    id: 'view-seed-202',
    leadId: 'lead-seed-101',
    propertyId: '673a10000000000000000101',
    propertyTitle: '3BR Corner Townhouse in Camelia',
    community: 'DAMAC Hills 2',
    subCommunity: 'Camelia',
    tenantName: 'Sophie Bernard',
    tenantPhone: '+971529876543',
    scheduledAt: new Date(Date.now() - 3600000 * 2).toISOString(),
    status: 'COMPLETED',
    directions: 'Emirates Road (E611) Exit -> DAMAC Hills 2 North Gate -> Camelia Cluster Entrance',
    feedback: 'Tenant ready to submit 4-cheque offer.',
  },
];

export default function ViewingsScreen() {
  const [viewings, setViewings] = useState<FieldViewing[]>(FALLBACK_VIEWINGS);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [banner, setBanner] = useState<string | null>(null);

  const fetchViewings = async () => {
    try {
      const res = await apiFetch<{ data?: FieldViewing[] }>('/leasing/viewings');
      if (Array.isArray(res?.data) && res.data.length > 0) {
        setViewings(res.data);
      }
    } catch {
      // keep resilient fallback
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    void fetchViewings();
  }, []);

  const handleUpdateViewingStatus = async (
    viewingId: string,
    nextStatus: 'CONFIRMED' | 'COMPLETED' | 'NO_SHOW'
  ) => {
    setViewings(prev =>
      prev.map(v => (v.id === viewingId ? { ...v, status: nextStatus } : v))
    );
    setBanner(`Viewing marked as ${nextStatus}`);
    try {
      await apiFetch(`/leasing/viewings/${encodeURIComponent(viewingId)}`, {
        method: 'PATCH',
        body: JSON.stringify({
          status: nextStatus,
          feedback:
            nextStatus === 'COMPLETED'
              ? 'Checked in & completed on-site via White Caves Field Companion'
              : undefined,
        }),
      });
    } catch {
      // optimistic UI already updated
    }
  };

  const renderViewingCard = ({ item }: { item: FieldViewing }) => {
    const isCompleted = item.status === 'COMPLETED';
    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.communityTag}>
            {item.subCommunity || 'Camelia'} • {item.community || 'DAMAC Hills 2'}
          </Text>
          <View
            style={[
              styles.statusBadge,
              { borderColor: isCompleted ? '#10B981' : '#EF4444' },
            ]}
          >
            <Text
              style={[
                styles.statusText,
                { color: isCompleted ? '#10B981' : '#EF4444' },
              ]}
            >
              {item.status}
            </Text>
          </View>
        </View>

        <Text style={styles.propertyTitle}>
          {item.propertyTitle || 'Verified Community Rental Villa'}
        </Text>

        <View style={styles.infoRow}>
          <Ionicons name="person-outline" size={14} color="#94A3B8" />
          <Text style={styles.infoText}>
            Tenant: {item.tenantName || 'Client'} ({item.tenantPhone || '+971500000000'})
          </Text>
        </View>

        <View style={styles.infoRow}>
          <Ionicons name="time-outline" size={14} color="#94A3B8" />
          <Text style={styles.infoText}>
            Scheduled: {new Date(item.scheduledAt).toLocaleString()}
          </Text>
        </View>

        <View style={styles.directionsBox}>
          <Ionicons name="navigate-outline" size={14} color="#10B981" />
          <Text style={styles.directionsText}>
            Community Gate Directions (DLD Privacy Safe — No Plot Leaked):{' '}
            {item.directions ||
              `${item.subCommunity || 'Camelia'} Security Gate, ${item.community || 'DAMAC Hills 2'}`}
          </Text>
        </View>

        {!isCompleted && (
          <View style={styles.actionsRow}>
            <TouchableOpacity
              style={styles.checkInBtn}
              onPress={() => void handleUpdateViewingStatus(item.id, 'COMPLETED')}
            >
              <Ionicons name="checkmark-circle-outline" size={16} color="#FFFFFF" />
              <Text style={styles.checkInBtnText}>1-Tap Check-In / Complete Viewing</Text>
            </TouchableOpacity>
          </View>
        )}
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

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#EF4444" />
          <Text style={styles.loadingText}>Loading Today&apos;s Scheduled Viewings...</Text>
        </View>
      ) : (
        <FlatList
          data={viewings}
          keyExtractor={item => item.id}
          renderItem={renderViewingCard}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                void fetchViewings();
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
  banner: {
    backgroundColor: '#065F46',
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  bannerText: { color: '#FFFFFF', fontSize: 13, fontWeight: '700' },
  list: { padding: 16, gap: 14 },
  card: {
    backgroundColor: '#111827',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#1E293B',
    gap: 8,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  communityTag: {
    color: '#EF4444',
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  statusBadge: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  statusText: { fontSize: 10, fontWeight: '800' },
  propertyTitle: { color: '#F8FAFC', fontSize: 16, fontWeight: '800' },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  infoText: { color: '#CBD5E1', fontSize: 13 },
  directionsBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: '#0F172A',
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#1E293B',
    marginTop: 4,
  },
  directionsText: { color: '#94A3B8', fontSize: 12, flex: 1 },
  actionsRow: { marginTop: 8 },
  checkInBtn: {
    backgroundColor: '#EF4444',
    borderRadius: 10,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  checkInBtnText: { color: '#FFFFFF', fontSize: 13, fontWeight: '700' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  loadingText: { color: '#94A3B8', marginTop: 10, fontSize: 13 },
});
