import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Href, useRouter } from 'expo-router';
import { useTheme } from '../../src/contexts/ThemeContext';
import { useLanguage } from '../../src/contexts/LanguageContext';
import { useCurrency } from '../../src/contexts/CurrencyContext';
import { redactSensitivePropertyFields } from '../../src/utils/privacyMask.fp';

interface AkoyaListing {
  id: string;
  cluster: 'Vardon' | 'Albizia' | 'Victoria' | 'Amazonia';
  titleEn: string;
  titleAr: string;
  priceAed: number;
  bedrooms: number;
  doorNumber: string;
  plotNumber: string;
  ownerPhone: string;
}

const SAMPLE_LISTINGS: AkoyaListing[] = [
  {
    id: 'dh2-vardon-101',
    cluster: 'Vardon',
    titleEn: '3BR Townhouse — Vardon Cluster',
    titleAr: 'تاون هاوس 3 غرف — مجمع فاردون',
    priceAed: 1650000,
    bedrooms: 3,
    doorNumber: 'V-14',
    plotNumber: 'PL-9921',
    ownerPhone: '+971501234567',
  },
  {
    id: 'dh2-albizia-204',
    cluster: 'Albizia',
    titleEn: '4BR Villa — Albizia Cluster',
    titleAr: 'فيلا 4 غرف — مجمع ألبيزيا',
    priceAed: 2250000,
    bedrooms: 4,
    doorNumber: 'A-22',
    plotNumber: 'PL-4410',
    ownerPhone: '+971509876543',
  },
];

const CLUSTERS = ['All', 'Vardon', 'Albizia', 'Victoria', 'Amazonia'] as const;

export default function PropertiesTabScreen(): React.JSX.Element {
  const router = useRouter();
  const { palette } = useTheme();
  const { t, isRTL } = useLanguage();
  const { formatFromAed } = useCurrency();
  const [selectedCluster, setSelectedCluster] = useState<string>('All');

  const filtered = SAMPLE_LISTINGS.filter(
    (item) => selectedCluster === 'All' || item.cluster === selectedCluster,
  );

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: palette.background }]}
      contentContainerStyle={styles.content}
    >
      <Text style={[styles.heading, { color: palette.text, textAlign: isRTL ? 'right' : 'left' }]}>
        {t('DAMAC Hills 2 / Akoya Explorer', 'مستكشف داماك هيلز 2 / أكويا')}
      </Text>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterRow}>
        {CLUSTERS.map((cluster) => {
          const active = selectedCluster === cluster;
          return (
            <TouchableOpacity
              key={cluster}
              onPress={() => setSelectedCluster(cluster)}
              style={[
                styles.chip,
                {
                  backgroundColor: active ? palette.primary : palette.surface,
                  borderColor: palette.border,
                },
              ]}
            >
              <Text style={{ color: active ? '#FFFFFF' : palette.text, fontWeight: '600' }}>
                {cluster}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {filtered.map((item) => {
        const masked = redactSensitivePropertyFields(
          {
            doorNumber: item.doorNumber,
            plotNumber: item.plotNumber,
            ownerPhone: item.ownerPhone,
          },
          false,
        );

        return (
          <TouchableOpacity
            key={item.id}
            onPress={() => router.push(`/properties/${item.id}` as Href)}
            style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.border }]}
          >
            <Text style={[styles.cardTitle, { color: palette.text }]}>
              {isRTL ? item.titleAr : item.titleEn}
            </Text>
            <Text style={[styles.price, { color: palette.primary }]}>
              {formatFromAed(item.priceAed)}
            </Text>
            <Text style={[styles.meta, { color: palette.textMuted }]}>
              {t('Unit', 'الوحدة')}: {masked.doorNumber} • {t('Owner', 'المالك')}: {masked.ownerPhone}
            </Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, gap: 12 },
  heading: { fontSize: 22, fontWeight: '700', marginBottom: 4 },
  filterRow: { flexDirection: 'row', marginBottom: 8 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    marginRight: 8,
  },
  card: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    gap: 6,
  },
  cardTitle: { fontSize: 16, fontWeight: '700' },
  price: { fontSize: 18, fontWeight: '800' },
  meta: { fontSize: 12 },
});
