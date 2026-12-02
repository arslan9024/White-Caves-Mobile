import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useTheme } from '../../src/contexts/ThemeContext';
import { useLanguage } from '../../src/contexts/LanguageContext';
import { authSessionService } from '../../src/services/authSession.service';
import { offlineSyncService } from '../../src/services/offlineSync.service';

export default function FieldTabScreen(): React.JSX.Element {
  const { palette } = useTheme();
  const { t } = useLanguage();
  const [healthStatus, setHealthStatus] = useState<'online' | 'offline'>('offline');
  const [pendingCount, setPendingCount] = useState<number>(offlineSyncService.getPendingCount());

  useEffect(() => {
    let mounted = true;
    authSessionService
      .authorizedFetch('/api/aegis/health')
      .then((res) => {
        if (mounted && res.ok) setHealthStatus('online');
      })
      .catch(() => {
        if (mounted) setHealthStatus('offline');
      });
    return () => {
      mounted = false;
    };
  }, []);

  const handleQueueSampleFeedback = (): void => {
    offlineSyncService.enqueue('/api/viewings', 'POST', {
      propertyId: 'dh2-vardon-101',
      feedback: 'Villa inspected in low-signal zone',
    });
    setPendingCount(offlineSyncService.getPendingCount());
  };

  const handleSyncNow = async (): Promise<void> => {
    await offlineSyncService.flush(async (endpoint, method, payload) => {
      try {
        const res = await authSessionService.authorizedFetch(endpoint, {
          method,
          body: JSON.stringify(payload),
        });
        return res.ok;
      } catch {
        return false;
      }
    });
    setPendingCount(offlineSyncService.getPendingCount());
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: palette.background }]}
      contentContainerStyle={styles.content}
    >
      <Text style={[styles.heading, { color: palette.text }]}>
        {t('Offline Broker Field Companion', 'رفيق الوسيط الميداني')}
      </Text>

      <View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.border }]}>
        <Text style={[styles.cardTitle, { color: palette.text }]}>
          {t('Server & DH2 Campaign Monitor', 'حالة الخادم وحملات داماك هيلز 2')}
        </Text>
        <Text style={{ color: palette.accent, fontWeight: '700' }}>
          API (:5000): {healthStatus.toUpperCase()}
        </Text>
        <Text style={{ color: palette.textMuted }}>DH2 Part 1 & Part 6 WhatsApp: ACTIVE</Text>
        <Text style={{ color: palette.textMuted }}>
          {t('Queued Offline Mutations', 'العمليات المعلقة')}: {pendingCount}
        </Text>
      </View>

      <TouchableOpacity
        onPress={handleQueueSampleFeedback}
        style={[styles.button, { backgroundColor: palette.primary }]}
      >
        <Text style={styles.buttonText}>{t('Log Offline Viewing', 'تسجيل معاينة بدون إنترنت')}</Text>
      </TouchableOpacity>

      <TouchableOpacity
        onPress={handleSyncNow}
        style={[styles.button, { backgroundColor: palette.accent }]}
      >
        <Text style={styles.buttonText}>{t('Sync Queued Mutations', 'مزامنة العمليات المعلقة')}</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, gap: 12 },
  heading: { fontSize: 22, fontWeight: '700' },
  card: { padding: 16, borderRadius: 12, borderWidth: 1, gap: 6 },
  cardTitle: { fontSize: 16, fontWeight: '700' },
  button: { padding: 14, borderRadius: 10, alignItems: 'center' },
  buttonText: { color: '#FFFFFF', fontWeight: '700' },
});
