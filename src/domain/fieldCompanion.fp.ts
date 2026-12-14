/**
 * Pure Functional Domain for DAMAC Hills 2 Field Companion
 * Strictly adheres to AEG-042 (< 350 lines), AEG-046 (OOP/FP split), and AEG-043-P (Privacy Masking).
 */

export const DH2_CLUSTERS = [
  'Akoya Oxygen',
  'Albizia',
  'Amargo',
  'Aster',
  'Avencia',
  'Basswood',
  'Centaury',
  'Claret',
  'Coursetia',
  'Juniper',
  'Mimosa',
  'Odora',
  'Pacifica',
  'Primrose',
  'Sanctuary',
  'Sycamore',
  'Trixis',
  'Vardon',
  'Victoria',
  'Viridis',
  'Zinnia',
] as const;

export type Dh2Cluster = (typeof DH2_CLUSTERS)[number];

export const DH2_PROPERTY_TYPES = [
  'Townhouse (3BR)',
  'Townhouse (4BR)',
  'Villa (4BR)',
  'Villa (5BR+)',
  'Apartment (Studio)',
  'Apartment (1BR)',
  'Apartment (2BR)',
] as const;

export type Dh2PropertyType = (typeof DH2_PROPERTY_TYPES)[number];

export const AED_BUDGET_TIERS = [
  'Under AED 1.2M',
  'AED 1.2M - 1.8M',
  'AED 1.8M - 2.5M',
  'AED 2.5M+',
  'Rent: AED 65K - 95K/yr',
  'Rent: AED 95K - 140K/yr',
  'Rent: AED 140K+/yr',
] as const;

export type AedBudgetTier = (typeof AED_BUDGET_TIERS)[number];

export type ViewingOutcome =
  | 'HIGH_INTEREST'
  | 'FOLLOW_UP_NEEDED'
  | 'OFFER_READY'
  | 'NOT_A_FIT';

export type SyncStatus = 'PENDING_SYNC' | 'SYNCING' | 'SYNCED' | 'FAILED';

export interface ViewingInput {
  cluster: string;
  propertyType: string;
  clientName: string;
  clientPhone: string;
  budgetTier: string;
  outcome: ViewingOutcome;
  notes?: string;
  unitReference?: string;
  ownerContact?: string;
}

export interface OfflineViewingRecord {
  id: string;
  idempotencyKey: string;
  cluster: Dh2Cluster;
  propertyType: Dh2PropertyType;
  clientName: string;
  maskedPhone: string;
  budgetTier: AedBudgetTier;
  outcome: ViewingOutcome;
  sanitizedNotes: string;
  privacyMaskedCommunity: string;
  syncStatus: SyncStatus;
  retryCount: number;
  createdAtIso: string;
  updatedAtIso: string;
  lastError?: string;
}

export interface LindaFollowUpPayload {
  idempotencyKey: string;
  viewingId: string;
  recipientName: string;
  maskedPhone: string;
  community: string;
  propertyType: Dh2PropertyType;
  budgetTier: AedBudgetTier;
  messageBody: string;
  waMeDeepLink: string;
}

const UNIT_DOOR_PLOT_REGEX =
  /\b(?:unit|villa|apt|apartment|plot|door|house|no\.?)\s*#?\s*[a-z0-9-]{1,10}\b/gi;
const PHONE_IN_TEXT_REGEX = /(?:\+?\d[\d\s-]{6,}\d)/g;
const EMAIL_IN_TEXT_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;

export function isValidDh2Cluster(value: string): value is Dh2Cluster {
  return (DH2_CLUSTERS as readonly string[]).includes(value.trim());
}

export function isValidDh2PropertyType(value: string): value is Dh2PropertyType {
  return (DH2_PROPERTY_TYPES as readonly string[]).includes(value.trim());
}

export function isValidBudgetTier(value: string): value is AedBudgetTier {
  return (AED_BUDGET_TIERS as readonly string[]).includes(value.trim());
}

/**
 * AEG-043-P: Masks phone numbers, preserving only country/prefix + last 2 digits.
 */
export function maskPhoneNumber(rawPhone: string): string {
  const digits = rawPhone.replace(/\D/g, '');
  if (digits.length < 4) {
    return '***';
  }
  const prefix = digits.slice(0, Math.min(3, digits.length - 2));
  const suffix = digits.slice(-2);
  const maskedLen = Math.max(2, digits.length - prefix.length - suffix.length);
  return `+${prefix}${'*'.repeat(maskedLen)}${suffix}`;
}

/**
 * AEG-043-P: Strips exact unit/door/plot numbers, phone numbers, and emails from free-text notes.
 */
export function sanitizeViewingNotes(rawNotes?: string): string {
  if (!rawNotes) {
    return '';
  }
  return rawNotes
    .replace(UNIT_DOOR_PLOT_REGEX, '[UNIT MASKED]')
    .replace(PHONE_IN_TEXT_REGEX, '[CONTACT MASKED]')
    .replace(EMAIL_IN_TEXT_REGEX, '[EMAIL MASKED]')
    .trim();
}

/**
 * Generates a deterministic idempotency key for offline viewing deduplication.
 */
export function buildViewingIdempotencyKey(
  cluster: Dh2Cluster,
  propertyType: Dh2PropertyType,
  maskedPhone: string,
  createdAtIso: string,
): string {
  const dateBucket = createdAtIso.slice(0, 16); // minute-level bucket
  const raw = `dh2|${cluster}|${propertyType}|${maskedPhone}|${dateBucket}`;
  let hash = 2166136261;
  for (let i = 0; i < raw.length; i += 1) {
    hash ^= raw.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `vw_${(hash >>> 0).toString(16).padStart(8, '0')}`;
}

/**
 * Creates a validated, AEG-043-P compliant offline viewing record.
 */
export function createOfflineViewingRecord(
  input: ViewingInput,
  nowIso: string = new Date().toISOString(),
): OfflineViewingRecord {
  const cluster = input.cluster.trim();
  if (!isValidDh2Cluster(cluster)) {
    throw new Error(`Invalid DAMAC Hills 2 cluster: ${input.cluster}`);
  }

  const propertyType = input.propertyType.trim();
  if (!isValidDh2PropertyType(propertyType)) {
    throw new Error(`Invalid property type: ${input.propertyType}`);
  }

  const budgetTier = input.budgetTier.trim();
  if (!isValidBudgetTier(budgetTier)) {
    throw new Error(`Invalid AED budget tier: ${input.budgetTier}`);
  }

  const clientName = input.clientName.trim();
  if (!clientName) {
    throw new Error('Client name is required');
  }

  const maskedPhone = maskPhoneNumber(input.clientPhone);
  const sanitizedNotes = sanitizeViewingNotes(input.notes);
  const idempotencyKey = buildViewingIdempotencyKey(
    cluster,
    propertyType,
    maskedPhone,
    nowIso,
  );

  return {
    id: `${idempotencyKey}_${Math.random().toString(36).slice(2, 7)}`,
    idempotencyKey,
    cluster,
    propertyType,
    clientName,
    maskedPhone,
    budgetTier,
    outcome: input.outcome,
    sanitizedNotes,
    privacyMaskedCommunity: `DAMAC Hills 2 — ${cluster}`,
    syncStatus: 'PENDING_SYNC',
    retryCount: 0,
    createdAtIso: nowIso,
    updatedAtIso: nowIso,
  };
}

/**
 * Pure state transition for offline viewing sync queue.
 */
export function transitionViewingSyncStatus(
  record: OfflineViewingRecord,
  nextStatus: SyncStatus,
  nowIso: string = new Date().toISOString(),
  errorMessage?: string,
): OfflineViewingRecord {
  const validTransitions: Record<SyncStatus, readonly SyncStatus[]> = {
    PENDING_SYNC: ['SYNCING', 'FAILED'],
    SYNCING: ['SYNCED', 'FAILED'],
    FAILED: ['SYNCING', 'PENDING_SYNC'],
    SYNCED: ['SYNCED'],
  };

  if (!validTransitions[record.syncStatus].includes(nextStatus)) {
    throw new Error(
      `Invalid sync transition from ${record.syncStatus} to ${nextStatus}`,
    );
  }

  return {
    ...record,
    syncStatus: nextStatus,
    retryCount: nextStatus === 'FAILED' ? record.retryCount + 1 : record.retryCount,
    updatedAtIso: nowIso,
    lastError: nextStatus === 'FAILED' ? errorMessage ?? 'Sync failed' : undefined,
  };
}

/**
 * Deduplicates viewing records by idempotencyKey, keeping the most recently updated entry.
 */
export function deduplicateViewingQueue(
  records: readonly OfflineViewingRecord[],
): OfflineViewingRecord[] {
  const byKey = new Map<string, OfflineViewingRecord>();
  for (const record of records) {
    const existing = byKey.get(record.idempotencyKey);
    if (!existing || record.updatedAtIso >= existing.updatedAtIso) {
      byKey.set(record.idempotencyKey, record);
    }
  }
  return Array.from(byKey.values()).sort((a, b) =>
    b.createdAtIso.localeCompare(a.createdAtIso),
  );
}

/**
 * Formats a compliant, personalized WhatsApp Linda follow-up payload (AEG-043-P safe).
 */
export function buildLindaFollowUpPayload(
  record: OfflineViewingRecord,
  rawPhoneForDeepLink?: string,
): LindaFollowUpPayload {
  const firstName = record.clientName.split(/\s+/)[0] || 'there';
  const messageBody = [
    `Hi ${firstName}, this is Linda from White Caves Real Estate.`,
    `Thank you for viewing the ${record.propertyType} in ${record.privacyMaskedCommunity} (${record.budgetTier}) today.`,
    `Would you like me to share comparable options in ${record.cluster} or arrange a second viewing?`,
  ].join(' ');

  const digits = (rawPhoneForDeepLink ?? '').replace(/\D/g, '');
  const encoded = encodeURIComponent(messageBody);
  const waMeDeepLink = digits
    ? `https://wa.me/${digits}?text=${encoded}`
    : `https://wa.me/?text=${encoded}`;

  return {
    idempotencyKey: `linda_${record.idempotencyKey}`,
    viewingId: record.id,
    recipientName: record.clientName,
    maskedPhone: record.maskedPhone,
    community: record.privacyMaskedCommunity,
    propertyType: record.propertyType,
    budgetTier: record.budgetTier,
    messageBody,
    waMeDeepLink,
  };
}
