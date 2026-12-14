import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { OfflineViewingRecord, SyncStatus } from '../../domain/fieldCompanion.fp';

interface ViewingQueueItemProps {
  record: OfflineViewingRecord;
  onLindaFollowUp: (record: OfflineViewingRecord) => Promise<void>;
}

function getBadgeStyle(status: SyncStatus) {
  switch (status) {
    case 'SYNCED':
      return { bg: '#DCFCE7', text: '#166534', label: 'SYNCED' };
    case 'SYNCING':
      return { bg: '#DBEAFE', text: '#1E40AF', label: 'SYNCING' };
    case 'FAILED':
      return { bg: '#FEE2E2', text: '#991B1B', label: 'FAILED' };
    case 'PENDING_SYNC':
    default:
      return { bg: '#FEF3C7', text: '#92400E', label: 'PENDING_SYNC' };
  }
}

export function ViewingQueueItem({
  record,
  onLindaFollowUp,
}: ViewingQueueItemProps) {
  const badge = getBadgeStyle(record.syncStatus);

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <Text style={styles.communityText}>{record.privacyMaskedCommunity}</Text>
        <View style={[styles.badge, { backgroundColor: badge.bg }]}>
          <Text style={[styles.badgeText, { color: badge.text }]}>
            {badge.label}
          </Text>
        </View>
      </View>

      <Text style={styles.metaText}>
        {record.propertyType} • {record.budgetTier}
      </Text>
      <Text style={styles.clientText}>
        {record.clientName} ({record.maskedPhone}) • {record.outcome}
      </Text>

      {record.sanitizedNotes ? (
        <Text style={styles.notesText}>{record.sanitizedNotes}</Text>
      ) : null}

      {record.lastError ? (
        <Text style={styles.errorText}>Last sync error: {record.lastError}</Text>
      ) : null}

      <TouchableOpacity
        style={styles.lindaButton}
        onPress={() => onLindaFollowUp(record)}
      >
        <Text style={styles.lindaButtonText}>WhatsApp Linda Follow-Up</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  communityText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
    flex: 1,
    marginRight: 8,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  metaText: {
    fontSize: 13,
    color: '#334155',
    fontWeight: '600',
    marginBottom: 4,
  },
  clientText: {
    fontSize: 12,
    color: '#475569',
    marginBottom: 6,
  },
  notesText: {
    fontSize: 12,
    color: '#0F172A',
    backgroundColor: '#F8FAFC',
    padding: 8,
    borderRadius: 6,
    marginBottom: 8,
  },
  errorText: {
    fontSize: 11,
    color: '#E31E24',
    marginBottom: 8,
  },
  lindaButton: {
    backgroundColor: '#0F172A',
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: 'center',
  },
  lindaButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
});
