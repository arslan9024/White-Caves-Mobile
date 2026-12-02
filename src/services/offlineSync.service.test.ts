import { describe, expect, it } from 'vitest';
import { OfflineSyncService } from './offlineSync.service';

describe('OfflineSyncService', () => {
  it('queues mutations and replays them when connectivity returns', async () => {
    const service = new OfflineSyncService();
    service.enqueue('/api/viewings', 'POST', { propertyId: 'dh2-vardon-101', notes: 'Client liked garden' });
    service.enqueue('/api/leads', 'POST', { propertyId: 'dh2-albizia-204', status: 'hot' });

    expect(service.getPendingCount()).toBe(2);

    const firstAttempt = await service.flush(async (endpoint) => endpoint === '/api/viewings');
    expect(firstAttempt).toEqual({ synced: 1, remaining: 1 });

    const secondAttempt = await service.flush(async () => true);
    expect(secondAttempt).toEqual({ synced: 1, remaining: 0 });
  });
});
