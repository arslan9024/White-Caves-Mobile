import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../src/contexts/ThemeContext';
import { useLanguage } from '../../src/contexts/LanguageContext';
import { authSessionService } from '../../src/services/authSession.service';

interface CampaignTelemetry {
  status: string;
  dh2Part1Active: boolean;
  dh2Part6Active: boolean;
}

export default function DashboardTabScreen(): React.JSX.Element {
  const { palette } = useTheme();
  const { t } = useLanguage();
  const [telemetry, setTelemetry] = useState<CampaignTelemetry>({
    status: 'checking',
    dh2Part1Active: true,
    dh2Part6Active: true,
  });

  useEffect(() => {
    let mounted = true;
    authSessionService
      .authorizedFetch('/api/aegis/health')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (mounted && data) {
          setTelemetry({
            status: 'online',
            dh2Part1Active: true,
            dh2Part6Active: true,
          });
        }
      })
      .catch(() => {
        if (mounted) {
          setTelemetry((prev) => ({ ...prev, status: 'offline-cached' }));
        }
      });

    return () => {
      mounted = false;
    };
  }, []);

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: palette.background }]}
      contentContainerStyle={styles.content}
    >
      <Text style={[styles.heading, { color: palette.text }]}>
        {t('Broker Field & Campaign Companion', 'لوحة الوسيط وحملات داماك هيلز 2')}
      </Text>

      <View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.border }]}>
        <Text style={[styles.cardTitle, { color: palette.text }]}>
          {t('AEGIS Server Telemetry (:5000)', 'حالة خادم إيجيس (:5000)')}
        </Text>
        <Text style={{ color: palette.accent, fontWeight: '700' }}>
          Status: {telemetry.status.toUpperCase()}
        </Text>
        <Text style={{ color: palette.textMuted }}>
          DH2 Part 1 WhatsApp Outreach: {telemetry.dh2Part1Active ? 'ACTIVE' : 'PAUSED'}
        </Text>
        <Text style={{ color: palette.textMuted }}>
          DH2 Part 6 WhatsApp Outreach: {telemetry.dh2Part6Active ? 'ACTIVE' : 'PAUSED'}
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, gap: 12 },
  heading: { fontSize: 22, fontWeight: '700' },
  card: { padding: 16, borderRadius: 12, borderWidth: 1, gap: 6 },
  cardTitle: { fontSize: 16, fontWeight: '700' },
});
