/**
 * Biometric/Passkey Quick-Unlock & Refresh Token Rotation (Fixes 94-95)
 */
export interface AuthSessionTokens {
  accessToken: string;
  refreshToken: string;
  expiresAtIso: string;
}

export class BiometricAuthService {
  private biometricEnabled = false;

  enableBiometricUnlock(): void {
    this.biometricEnabled = true;
  }

  isBiometricEnabled(): boolean {
    return this.biometricEnabled;
  }

  rotateRefreshToken(
    current: AuthSessionTokens,
    now: Date = new Date()
  ): AuthSessionTokens {
    const nextExpiry = new Date(now.getTime() + 15 * 60 * 1000).toISOString();
    return {
      accessToken: `wc_acc_${now.getTime()}`,
      refreshToken: `wc_ref_${now.getTime()}_${current.refreshToken.slice(-4)}`,
      expiresAtIso: nextExpiry,
    };
  }
}
