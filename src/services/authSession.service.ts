import * as SecureStore from 'expo-secure-store';

export type WhiteCavesRole =
  | 'MD'
  | 'COO'
  | 'DIRECTOR'
  | 'MANAGER'
  | 'ASSISTANT_MANAGER'
  | 'SUPERVISOR'
  | 'TEAM_LEADER'
  | 'SENIOR_BROKER'
  | 'BROKER'
  | 'JUNIOR_BROKER'
  | 'LEASING_AGENT'
  | 'ADMIN'
  | 'FINANCE_CONTROLLER'
  | 'COMPLIANCE_OFFICER'
  | 'MARKETING_LEAD'
  | 'CONVEYANCER'
  | 'PROPERTY_MANAGER'
  | 'INSPECTOR'
  | 'CONCIERGE'
  | 'TELEMARKETER'
  | 'PARTNER'
  | 'LANDLORD'
  | 'PUBLIC_CLIENT';

export interface AuthSessionPayload {
  token: string;
  userId: string;
  role: WhiteCavesRole;
  fullName: string;
}

const SESSION_KEY = 'white_caves_auth_session_v1';
const BROKER_PRIVILEGED_ROLES = new Set<WhiteCavesRole>([
  'MD',
  'COO',
  'DIRECTOR',
  'MANAGER',
  'ASSISTANT_MANAGER',
  'SUPERVISOR',
  'TEAM_LEADER',
  'SENIOR_BROKER',
  'BROKER',
  'JUNIOR_BROKER',
  'LEASING_AGENT',
  'ADMIN',
  'FINANCE_CONTROLLER',
  'COMPLIANCE_OFFICER',
]);

export class AuthSessionService {
  private readonly baseUrl: string;

  constructor(baseUrl = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:5000') {
    this.baseUrl = baseUrl.replace(/\/$/, '');
  }

  public async saveSession(session: AuthSessionPayload): Promise<void> {
    await SecureStore.setItemAsync(SESSION_KEY, JSON.stringify(session));
  }

  public async getSession(): Promise<AuthSessionPayload | null> {
    const raw = await SecureStore.getItemAsync(SESSION_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as AuthSessionPayload;
    } catch {
      return null;
    }
  }

  public async clearSession(): Promise<void> {
    await SecureStore.deleteItemAsync(SESSION_KEY);
  }

  public isBrokerOrAdmin(role?: WhiteCavesRole | null): boolean {
    return role ? BROKER_PRIVILEGED_ROLES.has(role) : false;
  }

  public async authorizedFetch(path: string, init: RequestInit = {}): Promise<Response> {
    const session = await this.getSession();
    const headers = new Headers(init.headers);
    headers.set('Content-Type', 'application/json');
    if (session?.token) {
      headers.set('Authorization', `Bearer ${session.token}`);
    }
    return fetch(`${this.baseUrl}${path}`, { ...init, headers });
  }
}

export const authSessionService = new AuthSessionService();
