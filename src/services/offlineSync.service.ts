/**
 * Offline-First Broker Field Sync Queue (AEG-046)
 * Queues viewing feedback mutations in low-signal DH2 villas and replays them to :5000.
 */

export interface QueuedMutation {
  id: string;
  endpoint: string;
  method: 'POST' | 'PATCH';
  payload: Record<string, unknown>;
  createdAtIso: string;
}

export type TransportFn = (
  endpoint: string,
  method: 'POST' | 'PATCH',
  payload: Record<string, unknown>,
) => Promise<boolean>;

export class OfflineSyncService {
  private queue: QueuedMutation[] = [];

  public enqueue(
    endpoint: string,
    method: 'POST' | 'PATCH',
    payload: Record<string, unknown>,
  ): QueuedMutation {
    const item: QueuedMutation = {
      id: `mut_${Date.now()}_${this.queue.length + 1}`,
      endpoint,
      method,
      payload,
      createdAtIso: new Date().toISOString(),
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
      const ok = await transport(item.endpoint, item.method, item.payload);
      if (ok) {
        synced += 1;
      } else {
        remaining.push(item);
      }
    }

    this.queue = remaining;
    return { synced, remaining: this.queue.length };
  }
}

export const offlineSyncService = new OfflineSyncService();
