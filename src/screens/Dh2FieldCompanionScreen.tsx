import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Linking,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  createOfflineViewingRecord,
  OfflineViewingRecord,
  ViewingInput,
} from '../domain/fieldCompanion.fp';
import { ViewingSyncService } from '../services/viewingSync.service';
import { ViewingLoggerForm } from '../components/fieldCompanion/ViewingLoggerForm';
import { ViewingQueueItem } from '../components/fieldCompanion/ViewingQueueItem';

export function Dh2FieldCompanionScreen() {
  const syncService = useMemo(() => new ViewingSyncService(), []);
  const [queue, setQueue] = useState<OfflineViewingRecord[]>([]);
  const [syncing, setSyncing] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const loadInitialQueue = useCallback(async () => {
    const records = await syncService.loadQueue();
    setQueue(records);
  }, [syncService]);

  useEffect(() => {
    void loadInitialQueue();
  }, [loadInitialQueue]);

  const handleLogViewing = async (input: ViewingInput) => {
    const record = createOfflineViewingRecord(input);
    const updated = await syncService.enqueueViewing(record);
    setQueue(updated);
    setStatusMessage(`Saved offline: ${record.privacyMaskedCommunity}`);
  };

  const handleSyncNow = async () => {
    setSyncing(true);
    setStatusMessage(null);
    try {
      const result = await syncService.syncPendingViewings();
      setQueue(result.records);
      setStatusMessage(
        `Sync complete: ${result.syncedCount} synced, ${result.failedCount} failed.`,
      );
    } finally {
      setSyncing(false);
    }
  };

  const handleLindaFollowUp = async (record: OfflineViewingRecord) => {
    const result = await syncService.sendLindaFollowUp(record);
    if (result.sentViaApi) {
      setStatusMessage(`Linda follow-up queued for ${record.clientName}.`);
      return;
    }
    setStatusMessage(
      `API offline (${result.error ?? 'unreachable'}). Opening WhatsApp deep link...`,
    );
    await Linking.openURL(result.payload.waMeDeepLink);
  };

  const pendingCount = queue.filter((r) => r.syncStatus !== 'SYNCED').length;

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>DH2 Field Companion</Text>
          <Text style={styles.headerSubtitle}>
            Offline-First • {pendingCount} Pending Sync
          </Text>
        </View>
        <TouchableOpacity
          style={[styles.syncButton, syncing && styles.syncButtonDisabled]}
          onPress={handleSyncNow}
          disabled={syncing}
        >
          <Text style={styles.syncButtonText}>
            {syncing ? 'Syncing...' : 'Sync Now'}
          </Text>
        </TouchableOpacity>
      </View>

      {statusMessage ? (
        <View style={styles.banner}>
          <Text style={styles.bannerText}>{statusMessage}</Text>
        </View>
      ) : null}

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <ViewingLoggerForm onSubmit={handleLogViewing} />

        <Text style={styles.queueTitle}>
          Viewing Queue ({queue.length})
        </Text>
        {queue.length === 0 ? (
          <Text style={styles.emptyText}>
            No viewings logged yet. Log a DAMAC Hills 2 viewing above.
          </Text>
        ) : (
          queue.map((record) => (
            <ViewingQueueItem
              key={record.id}
              record={record}
              onLindaFollowUp={handleLindaFollowUp}
            />
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  header: {
    backgroundColor: '#0F172A',
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
  },
  headerSubtitle: {
    color: '#CBD5E1',
    fontSize: 12,
    marginTop: 2,
  },
  syncButton: {
    backgroundColor: '#E31E24',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  syncButtonDisabled: {
    opacity: 0.6,
  },
  syncButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  banner: {
    backgroundColor: '#0F172A',
    borderTopWidth: 1,
    borderTopColor: '#334155',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  bannerText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '500',
  },
  scrollContent: {
    padding: 16,
  },
  queueTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 10,
  },
  emptyText: {
    fontSize: 13,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 12,
  },
});
