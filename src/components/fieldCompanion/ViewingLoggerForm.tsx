import React, { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  AED_BUDGET_TIERS,
  DH2_CLUSTERS,
  DH2_PROPERTY_TYPES,
  ViewingInput,
  ViewingOutcome,
} from '../../domain/fieldCompanion.fp';

interface ViewingLoggerFormProps {
  onSubmit: (input: ViewingInput) => Promise<void>;
}

const OUTCOME_OPTIONS: readonly { label: string; value: ViewingOutcome }[] = [
  { label: 'High Interest', value: 'HIGH_INTEREST' },
  { label: 'Follow-Up', value: 'FOLLOW_UP_NEEDED' },
  { label: 'Offer Ready', value: 'OFFER_READY' },
  { label: 'Not a Fit', value: 'NOT_A_FIT' },
];

export function ViewingLoggerForm({ onSubmit }: ViewingLoggerFormProps) {
  const [cluster, setCluster] = useState<string>(DH2_CLUSTERS[0]);
  const [propertyType, setPropertyType] = useState<string>(DH2_PROPERTY_TYPES[0]);
  const [budgetTier, setBudgetTier] = useState<string>(AED_BUDGET_TIERS[1]);
  const [outcome, setOutcome] = useState<ViewingOutcome>('HIGH_INTEREST');
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSave = async () => {
    setError(null);
    if (!clientName.trim() || !clientPhone.trim()) {
      setError('Client name and phone are required.');
      return;
    }
    setSubmitting(true);
    try {
      await onSubmit({
        cluster,
        propertyType,
        budgetTier,
        outcome,
        clientName,
        clientPhone,
        notes,
      });
      setClientName('');
      setClientPhone('');
      setNotes('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to log viewing');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={styles.card}>
      <Text style={styles.sectionTitle}>Quick Viewing Logger</Text>

      <Text style={styles.label}>DAMAC Hills 2 Cluster</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipRow}>
        {DH2_CLUSTERS.map((item) => (
          <TouchableOpacity
            key={item}
            onPress={() => setCluster(item)}
            style={[styles.chip, cluster === item && styles.chipActive]}
          >
            <Text style={[styles.chipText, cluster === item && styles.chipTextActive]}>
              {item}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <Text style={styles.label}>Property Type</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipRow}>
        {DH2_PROPERTY_TYPES.map((item) => (
          <TouchableOpacity
            key={item}
            onPress={() => setPropertyType(item)}
            style={[styles.chip, propertyType === item && styles.chipActive]}
          >
            <Text style={[styles.chipText, propertyType === item && styles.chipTextActive]}>
              {item}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <Text style={styles.label}>AED Budget Tier</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipRow}>
        {AED_BUDGET_TIERS.map((item) => (
          <TouchableOpacity
            key={item}
            onPress={() => setBudgetTier(item)}
            style={[styles.chip, budgetTier === item && styles.chipActive]}
          >
            <Text style={[styles.chipText, budgetTier === item && styles.chipTextActive]}>
              {item}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <Text style={styles.label}>Viewing Outcome</Text>
      <View style={styles.outcomeRow}>
        {OUTCOME_OPTIONS.map((opt) => (
          <TouchableOpacity
            key={opt.value}
            onPress={() => setOutcome(opt.value)}
            style={[styles.chip, outcome === opt.value && styles.chipActive]}
          >
            <Text style={[styles.chipText, outcome === opt.value && styles.chipTextActive]}>
              {opt.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <TextInput
        style={styles.input}
        placeholder="Client Name (e.g. Tariq Al Mansoor)"
        placeholderTextColor="#64748B"
        value={clientName}
        onChangeText={setClientName}
      />
      <TextInput
        style={styles.input}
        placeholder="Client Phone (+971 50 ...)"
        placeholderTextColor="#64748B"
        keyboardType="phone-pad"
        value={clientPhone}
        onChangeText={setClientPhone}
      />
      <TextInput
        style={[styles.input, styles.notesInput]}
        placeholder="Viewing notes (exact unit/door numbers auto-masked)"
        placeholderTextColor="#64748B"
        multiline
        value={notes}
        onChangeText={setNotes}
      />

      {error ? <Text style={styles.errorText}>{error}</Text> : null}

      <TouchableOpacity
        style={[styles.submitButton, submitting && styles.submitDisabled]}
        onPress={handleSave}
        disabled={submitting}
      >
        <Text style={styles.submitText}>
          {submitting ? 'Saving Offline...' : 'Log Viewing Offline'}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 12,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: '#475569',
    marginBottom: 6,
    marginTop: 4,
  },
  chipRow: {
    flexDirection: 'row',
    marginBottom: 10,
  },
  outcomeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 10,
  },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#F1F5F9',
    marginRight: 6,
    marginBottom: 4,
  },
  chipActive: {
    backgroundColor: '#0F172A',
  },
  chipText: {
    fontSize: 12,
    color: '#0F172A',
    fontWeight: '500',
  },
  chipTextActive: {
    color: '#FFFFFF',
  },
  input: {
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#0F172A',
    marginBottom: 10,
    backgroundColor: '#FFFFFF',
  },
  notesInput: {
    minHeight: 64,
    textAlignVertical: 'top',
  },
  errorText: {
    color: '#E31E24',
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 8,
  },
  submitButton: {
    backgroundColor: '#E31E24',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
  },
  submitDisabled: {
    opacity: 0.6,
  },
  submitText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
});
