import React, { useState } from 'react';
import { Linking, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useTheme } from '../../src/contexts/ThemeContext';
import { useLanguage } from '../../src/contexts/LanguageContext';
import { useCurrency } from '../../src/contexts/CurrencyContext';
import { authSessionService } from '../../src/services/authSession.service';
import { redactSensitivePropertyFields } from '../../src/utils/privacyMask.fp';

export default function PropertyDetailScreen(): React.JSX.Element {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { palette } = useTheme();
  const { t } = useLanguage();
  const { formatFromAed } = useCurrency();
  const [statusMessage, setStatusMessage] = useState<string>('');

  const masked = redactSensitivePropertyFields(
    {
      doorNumber: 'V-14',
      plotNumber: 'PL-9921',
      dewaPremiseNo: 'DEWA-88123',
      ownerPhone: '+971501234567',
    },
    false,
  );

  const handleBookViewing = async (): Promise<void> => {
    try {
      await authSessionService.authorizedFetch('/api/viewings', {
        method: 'POST',
        body: JSON.stringify({ propertyId: id, source: 'mobile-app' }),
      });
      setStatusMessage(t('Viewing request submitted.', 'تم إرسال طلب المعاينة.'));
    } catch {
      setStatusMessage(t('Unable to reach server.', 'تعذر الاتصال بالخادم.'));
    }
  };

  const handleWhatsAppLinda = async (): Promise<void> => {
    try {
      await authSessionService.authorizedFetch('/api/leads', {
        method: 'POST',
        body: JSON.stringify({ propertyId: id, channel: 'whatsapp-linda' }),
      });
    } finally {
      const url = `https://wa.me/971505110636?text=${encodeURIComponent(
        `Hi Linda, I am interested in property ${id ?? ''}`,
      )}`;
      await Linking.openURL(url);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: palette.background }]}>
      <Text style={[styles.title, { color: palette.text }]}>
        {t('Property Details', 'تفاصيل العقار')} ({id})
      </Text>
      <Text style={[styles.price, { color: palette.primary }]}>{formatFromAed(1650000)}</Text>
      <Text style={[styles.meta, { color: palette.textMuted }]}>
        {t('Door', 'الباب')}: {masked.doorNumber} | {t('Plot', 'الأرض')}: {masked.plotNumber}
      </Text>
      <Text style={[styles.meta, { color: palette.textMuted }]}>
        {t('DEWA', 'ديوا')}: {masked.dewaPremiseNo} | {t('Owner', 'المالك')}: {masked.ownerPhone}
      </Text>

      <TouchableOpacity
        onPress={handleBookViewing}
        style={[styles.button, { backgroundColor: palette.primary }]}
      >
        <Text style={styles.buttonText}>{t('Book Viewing', 'احجز معاينة')}</Text>
      </TouchableOpacity>

      <TouchableOpacity
        onPress={handleWhatsAppLinda}
        style={[styles.button, { backgroundColor: palette.accent }]}
      >
        <Text style={styles.buttonText}>{t('WhatsApp Linda', 'واتساب ليندا')}</Text>
      </TouchableOpacity>

      {statusMessage ? (
        <Text style={[styles.status, { color: palette.text }]}>{statusMessage}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, gap: 12 },
  title: { fontSize: 22, fontWeight: '700' },
  price: { fontSize: 24, fontWeight: '800' },
  meta: { fontSize: 13 },
  button: { padding: 14, borderRadius: 10, alignItems: 'center', marginTop: 6 },
  buttonText: { color: '#FFFFFF', fontWeight: '700', fontSize: 16 },
  status: { marginTop: 8, fontSize: 14, fontWeight: '600' },
});
