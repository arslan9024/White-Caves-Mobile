/**
 * fieldCompanion.fp.ts — Offline-ready Field Companion logic for DAMAC Hills 2 agents.
 * Supports logging property viewings, checking Trakheesi status, and queuing WhatsApp Linda follow-ups.
 * AEG-042 (<350 lines) | AEG-046 (OOP/FP)
 */

export interface OfflineViewingLog {
  id: string;
  propertyId: string;
  cluster: string;
  clientName: string;
  clientPhone: string;
  viewedAtIso: string;
  notes: string;
  synced: boolean;
}

export interface LindaFollowUpPayload {
  viewingId: string;
  recipientPhone: string;
  template: 'DH2_VIEWING_FOLLOWUP';
  cluster: string;
}

export function createOfflineViewingLog(input: {
  propertyId: string;
  cluster: string;
  clientName: string;
  clientPhone: string;
  notes?: string;
  now?: Date;
}): OfflineViewingLog {
  const now = input.now ?? new Date();
  return {
    id: `view-${now.getTime()}-${Math.random().toString(36).slice(2, 7)}`,
    propertyId: input.propertyId.trim(),
    cluster: input.cluster.trim(),
    clientName: input.clientName.trim(),
    clientPhone: input.clientPhone.trim(),
    viewedAtIso: now.toISOString(),
    notes: (input.notes ?? '').trim(),
    synced: false,
  };
}

export function isTrakheesiPermitActive(
  permitNo?: string | null,
  expiryIso?: string | null,
  now: Date = new Date(),
): boolean {
  if (!permitNo || !permitNo.trim() || !expiryIso) return false;
  const expiry = new Date(expiryIso);
  return !Number.isNaN(expiry.getTime()) && expiry.getTime() > now.getTime();
}

export function buildLindaFollowUp(log: OfflineViewingLog): LindaFollowUpPayload {
  return {
    viewingId: log.id,
    recipientPhone: log.clientPhone,
    template: 'DH2_VIEWING_FOLLOWUP',
    cluster: log.cluster,
  };
}
