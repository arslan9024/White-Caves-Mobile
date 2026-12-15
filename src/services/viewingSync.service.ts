import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  buildLindaFollowUpPayload,
  deduplicateViewingQueue,
  LindaFollowUpPayload,
  OfflineViewingRecord,
  transitionViewingSyncStatus,
} from '../domain/fieldCompanion.fp';

export interface StorageAdapter {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
}

export interface SyncBatchResult {
  syncedCount: number;
  failedCount: number;
  records: OfflineViewingRecord[];
}

export interface LindaFollowUpResult {
  sentViaApi: boolean;
  payload: LindaFollowUpPayload;
  error?: string;
}

const STORAGE_KEY_VIEWINGS = '@white_caves/dh2_offline_viewings_v1';
const DEFAULT_API_BASE_URL = 'https://api.whitecaves.ae';
const SYNC_TIMEOUT_MS = 5000;

export function getApiBaseUrl(): string {
  const envUrl =
    typeof process !== 'undefined' && process.env
      ? process.env.EXPO_PUBLIC_API_URL
      : undefined;
  return (envUrl && envUrl.trim()) || DEFAULT_API_BASE_URL;
}

async function fetchWithTimeout(
  url: string,
  options: RequestInit,
  timeoutMs: number = SYNC_TIMEOUT_MS,
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

export class ViewingSyncService {
  private readonly storage: StorageAdapter;
  private readonly apiBaseUrl: string;

  constructor(
    storage: StorageAdapter = AsyncStorage,
    apiBaseUrl: string = getApiBaseUrl(),
  ) {
    this.storage = storage;
    this.apiBaseUrl = apiBaseUrl.replace(/\/+$/, '');
  }

  async loadQueue(): Promise<OfflineViewingRecord[]> {
    const raw = await this.storage.getItem(STORAGE_KEY_VIEWINGS);
    if (!raw) {
      return [];
    }
    try {
      const parsed = JSON.parse(raw) as OfflineViewingRecord[];
      return Array.isArray(parsed) ? deduplicateViewingQueue(parsed) : [];
    } catch {
      return [];
    }
  }

  async saveQueue(records: readonly OfflineViewingRecord[]): Promise<OfflineViewingRecord[]> {
    const deduped = deduplicateViewingQueue(records);
    await this.storage.setItem(STORAGE_KEY_VIEWINGS, JSON.stringify(deduped));
    return deduped;
  }

  async enqueueViewing(record: OfflineViewingRecord): Promise<OfflineViewingRecord[]> {
    const current = await this.loadQueue();
    return this.saveQueue([record, ...current]);
  }

  async syncPendingViewings(): Promise<SyncBatchResult> {
    const queue = await this.loadQueue();
    const pending = queue.filter(
      (r) => r.syncStatus === 'PENDING_SYNC' || r.syncStatus === 'FAILED',
    );

    if (pending.length === 0) {
      return { syncedCount: 0, failedCount: 0, records: queue };
    }

    let updatedQueue = [...queue];
    let syncedCount = 0;
    let failedCount = 0;

    for (const item of pending) {
      const syncingItem = transitionViewingSyncStatus(item, 'SYNCING');
      updatedQueue = updatedQueue.map((r) =>
        r.id === item.id ? syncingItem : r,
      );

      try {
        const response = await fetchWithTimeout(`${this.apiBaseUrl}/api/viewings`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Idempotency-Key': item.idempotencyKey,
          },
          body: JSON.stringify({
            idempotencyKey: item.idempotencyKey,
            community: item.privacyMaskedCommunity,
            cluster: item.cluster,
            propertyType: item.propertyType,
            clientName: item.clientName,
            maskedPhone: item.maskedPhone,
            budgetTier: item.budgetTier,
            outcome: item.outcome,
            notes: item.sanitizedNotes,
            createdAtIso: item.createdAtIso,
          }),
        });

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        const syncedItem = transitionViewingSyncStatus(syncingItem, 'SYNCED');
        updatedQueue = updatedQueue.map((r) =>
          r.id === item.id ? syncedItem : r,
        );
        syncedCount += 1;
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Network error';
        const failedItem = transitionViewingSyncStatus(
          syncingItem,
          'FAILED',
          new Date().toISOString(),
          message,
        );
        updatedQueue = updatedQueue.map((r) =>
          r.id === item.id ? failedItem : r,
        );
        failedCount += 1;
      }
    }

    const saved = await this.saveQueue(updatedQueue);
    return { syncedCount, failedCount, records: saved };
  }

  async sendLindaFollowUp(
    record: OfflineViewingRecord,
    rawPhoneForDeepLink?: string,
  ): Promise<LindaFollowUpResult> {
    const payload = buildLindaFollowUpPayload(record, rawPhoneForDeepLink);
    try {
      const response = await fetchWithTimeout(
        `${this.apiBaseUrl}/api/whatsapp/linda/followup`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Idempotency-Key': payload.idempotencyKey,
          },
          body: JSON.stringify(payload),
        },
      );

      if (!response.ok) {
        return {
          sentViaApi: false,
          payload,
          error: `HTTP ${response.status}`,
        };
      }

      return { sentViaApi: true, payload };
    } catch (err) {
      return {
        sentViaApi: false,
        payload,
        error: err instanceof Error ? err.message : 'Offline',
      };
    }
  }
}
