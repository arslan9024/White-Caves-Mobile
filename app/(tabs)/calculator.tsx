import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useTheme } from '../../src/contexts/ThemeContext';
import { useLanguage } from '../../src/contexts/LanguageContext';
import { useCurrency } from '../../src/contexts/CurrencyContext';
import {
  calculatePurchaseBreakdown,
  calculateRentalYield,
  generatePdcSchedule,
} from '../../src/utils/realEstateMath.fp';

export default function CalculatorTabScreen(): React.JSX.Element {
  const { palette } = useTheme();
  const { t } = useLanguage();
  const { formatFromAed } = useCurrency();

  const [priceInput, setPriceInput] = useState('1650000');
  const [rentInput, setRentInput] = useState('115000');
  const [cheques, setCheques] = useState(4);

  const price = Number(priceInput) || 0;
  const rent = Number(rentInput) || 0;

  const purchase = calculatePurchaseBreakdown(price);
  const yieldSummary = calculateRentalYield(price, rent, 6500);
  const pdcSchedule = generatePdcSchedule(rent, cheques);

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: palette.background }]}
      contentContainerStyle={styles.content}
    >
      <Text style={[styles.heading, { color: palette.text }]}>
        {t('PDC Cheque & ROI Calculator', 'حاسبة الشيكات والعائد الاستثماري')}
      </Text>

      <Text style={[styles.label, { color: palette.textMuted }]}>
        {t('Property Price (AED)', 'سعر العقار (درهم)')}
      </Text>
      <TextInput
        value={priceInput}
        onChangeText={setPriceInput}
        keyboardType="numeric"
        style={[styles.input, { color: palette.text, borderColor: palette.border }]}
      />

      <Text style={[styles.label, { color: palette.textMuted }]}>
        {t('Annual Rent (AED)', 'الإيجار السنوي (درهم)')}
      </Text>
      <TextInput
        value={rentInput}
        onChangeText={setRentInput}
        keyboardType="numeric"
        style={[styles.input, { color: palette.text, borderColor: palette.border }]}
      />

      <View style={styles.chequeRow}>
        {[1, 2, 4, 6, 12].map((count) => (
          <TouchableOpacity
            key={count}
            onPress={() => setCheques(count)}
            style={[
              styles.chip,
              {
                backgroundColor: cheques === count ? palette.primary : palette.surface,
                borderColor: palette.border,
              },
            ]}
          >
            <Text style={{ color: cheques === count ? '#FFFFFF' : palette.text }}>
              {count} {t('Chq', 'شيك')}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.border }]}>
        <Text style={[styles.cardTitle, { color: palette.text }]}>
          {t('DLD & Closing Costs', 'رسوم دائرة الأراضي والإغلاق')}
        </Text>
        <Text style={{ color: palette.textMuted }}>
          DLD (4%): {formatFromAed(purchase.dldFeeAed)}
        </Text>
        <Text style={{ color: palette.textMuted }}>
          Agency (2%): {formatFromAed(purchase.agencyCommissionAed)}
        </Text>
        <Text style={{ color: palette.textMuted }}>
          FTA VAT (5%): {formatFromAed(purchase.agencyVatAed)}
        </Text>
        <Text style={[styles.highlight, { color: palette.primary }]}>
          Gross Yield: {yieldSummary.grossYieldPercent}% | Net: {yieldSummary.netYieldPercent}%
        </Text>
      </View>

      <View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.border }]}>
        <Text style={[styles.cardTitle, { color: palette.text }]}>
          {t('PDC Installment Schedule', 'جدول الشيكات المؤجلة')}
        </Text>
        {pdcSchedule.map((item) => (
          <Text key={item.chequeNumber} style={{ color: palette.textMuted }}>
            #{item.chequeNumber} (Month {item.dueMonthOffset}): {formatFromAed(item.amountAed)}
          </Text>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, gap: 10 },
  heading: { fontSize: 22, fontWeight: '700' },
  label: { fontSize: 13, fontWeight: '600' },
  input: { borderWidth: 1, borderRadius: 8, padding: 10, fontSize: 16 },
  chequeRow: { flexDirection: 'row', gap: 8, marginVertical: 6 },
  chip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 16, borderWidth: 1 },
  card: { padding: 14, borderRadius: 12, borderWidth: 1, gap: 4 },
  cardTitle: { fontSize: 16, fontWeight: '700', marginBottom: 4 },
  highlight: { fontSize: 15, fontWeight: '700', marginTop: 4 },
});
