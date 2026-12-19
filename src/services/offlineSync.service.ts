/**
 * Offline-First Broker Field Sync Queue (AEG-046 / AEG-048)
 * Queues viewing feedback mutations in low-signal DH2 villas and replays them to :5001
 * with deterministic idempotency keys and bounded retry limits.
 */

export const OFFLINE_SYNC_MAX_RETRIES = 5;

export interface QueuedMutation {
  id: string;
  idempotencyKey: string;
  endpoint: string;
  method: 'POST' | 'PATCH';
  payload: Record<string, unknown>;
  createdAtIso: string;
  attempts: number;
}

export type TransportFn = (
  endpoint: string,
  method: 'POST' | 'PATCH',
  payload: Record<string, unknown>,
  idempotencyKey?: string,
) => Promise<boolean>;

export class OfflineSyncService {
  private queue: QueuedMutation[] = [];

  public enqueue(
    endpoint: string,
    method: 'POST' | 'PATCH',
    payload: Record<string, unknown>,
  ): QueuedMutation {
    const id = `mut_${Date.now()}_${this.queue.length + 1}`;
    const item: QueuedMutation = {
      id,
      idempotencyKey: `idem_${id}`,
      endpoint,
      method,
      payload,
      createdAtIso: new Date().toISOString(),
      attempts: 0,
    };
    this.queue.push(item);
    return item;
  }

  public getPendingCount(): number {
    return this.queue.length;
  }

  public getPendingMutations(): readonly QueuedMutation[] {
    return [...this.queue];
  }

  public async flush(transport: TransportFn): Promise<{ synced: number; remaining: number }> {
    const remaining: QueuedMutation[] = [];
    let synced = 0;

    for (const item of this.queue) {
      const ok = await transport(item.endpoint, item.method, item.payload, item.idempotencyKey);
      if (ok) {
        synced += 1;
      } else if (item.attempts + 1 < OFFLINE_SYNC_MAX_RETRIES) {
        remaining.push({ ...item, attempts: item.attempts + 1 });
      }
    }

    this.queue = remaining;
    return { synced, remaining: this.queue.length };
  }
}

export const offlineSyncService = new OfflineSyncService();
