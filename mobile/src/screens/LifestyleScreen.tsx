import React, { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import { api } from '../api/client';
import {
  Cleanliness, DISTRICTS, District, Guests, Noise, Pets, SleepSchedule, Smoking,
} from '../api/types';
import { useAuth } from '../auth/AuthContext';
import {
  Button, Card, DarkBar, ErrorBox, Field, Muted, MultiOptionGroup, OptionGroup, Screen,
} from '../components/ui';
import { errorText, useI18n } from '../i18n';
import type { ScreenProps } from '../navigation/types';
import { colors, font, space, type } from '../theme';

const SLEEP: SleepSchedule[] = ['EARLY', 'MIDDLE', 'LATE'];
const GUESTS: Guests[] = ['RARELY', 'SOMETIMES', 'OFTEN'];
const CLEAN: Cleanliness[] = ['RELAXED', 'AVERAGE', 'VERY_TIDY'];
const SMOKING: Smoking[] = ['NON_SMOKER', 'OUTSIDE_ONLY', 'SMOKER'];
const NOISE: Noise[] = ['QUIET', 'MODERATE', 'LIVELY'];
const PETS: Pets[] = ['NO_PETS', 'OK_WITH_PETS', 'HAS_PET'];

export default function LifestyleScreen({ navigation, route }: ScreenProps<'Lifestyle'>) {
  const { t } = useI18n();
  const { me, setMe } = useAuth();
  const ls = me?.lifestyle;
  const editing = route.params?.mode === 'edit';

  const [budgetMin, setBudgetMin] = useState(ls ? String(ls.budgetMin) : '');
  const [budgetMax, setBudgetMax] = useState(ls ? String(ls.budgetMax) : '');
  const [districts, setDistricts] = useState<District[]>(ls?.districts ?? []);
  const [sleep, setSleep] = useState<SleepSchedule | null>(ls?.sleep ?? null);
  const [guests, setGuests] = useState<Guests | null>(ls?.guests ?? null);
  const [cleanliness, setCleanliness] = useState<Cleanliness | null>(ls?.cleanliness ?? null);
  const [smoking, setSmoking] = useState<Smoking | null>(ls?.smoking ?? null);
  const [noise, setNoise] = useState<Noise | null>(ls?.noise ?? null);
  const [pets, setPets] = useState<Pets | null>(ls?.pets ?? null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const min = Number(budgetMin);
  const max = Number(budgetMax);
  const valid = budgetMin !== '' && budgetMax !== '' && min <= max && max > 0
    && !!sleep && !!guests && !!cleanliness && !!smoking && !!noise && !!pets;

  const save = async () => {
    if (!sleep || !guests || !cleanliness || !smoking || !noise || !pets) return;
    setBusy(true);
    setError(null);
    try {
      const updated = await api.updateLifestyle({
        budgetMin: min, budgetMax: max, districts, sleep, guests, cleanliness, smoking, noise, pets,
      });
      // In onboarding, a complete profile makes the navigator switch to the main tabs.
      if (editing) navigation.goBack();
      setMe(updated);
    } catch (e) {
      setError(errorText(t, e));
      setBusy(false);
    }
  };

  const digits = (v: string) => v.replace(/\D/g, '').slice(0, 7);

  const answered = [
    budgetMin !== '' && budgetMax !== '' && min <= max, true, !!sleep, !!guests, !!cleanliness, !!smoking, !!noise, !!pets,
  ];
  const doneCount = answered.filter(Boolean).length;


  return (
    <Screen>
      <Muted style={{ marginBottom: space(3) }}>{t('lifestyle.subtitle')}</Muted>
      <View style={q.progressRow}>
        <View style={q.track}><View style={[q.fill, { width: `${(doneCount / 8) * 100}%` }]} /></View>
        <Text style={q.progressText}>{doneCount} / 8</Text>
      </View>

      <Question n={1} done={answered[0]} title={t('lifestyle.budget')}>
        <View style={{ flexDirection: 'row', gap: space(3) }}>
          <View style={{ flex: 1 }}>
            <Field placeholder={t('lifestyle.from')} accessibilityLabel={t('lifestyle.from')} value={budgetMin}
              onChangeText={(v) => setBudgetMin(digits(v))} keyboardType="number-pad" />
          </View>
          <View style={{ flex: 1 }}>
            <Field placeholder={t('lifestyle.to')} accessibilityLabel={t('lifestyle.to')} value={budgetMax}
              onChangeText={(v) => setBudgetMax(digits(v))} keyboardType="number-pad" />
          </View>
        </View>
        {budgetMin !== '' && budgetMax !== '' && min > max && <ErrorBox message={t('errors.BUDGET_RANGE')} />}
      </Question>

      <Question n={2} done={answered[1]} title={t('lifestyle.districts')} hint={t('lifestyle.districtsHint')}>
        <MultiOptionGroup options={DISTRICTS} values={districts} onChange={setDistricts}
          labelOf={(d) => t(`enum.district.${d}`)} />
      </Question>
      <Question n={3} done={answered[2]} title={t('lifestyle.sleep')}>
        <OptionGroup options={SLEEP} value={sleep} onChange={setSleep} labelOf={(v) => t(`enum.sleep.${v}`)} />
      </Question>
      <Question n={4} done={answered[3]} title={t('lifestyle.guests')}>
        <OptionGroup options={GUESTS} value={guests} onChange={setGuests} labelOf={(v) => t(`enum.guests.${v}`)} />
      </Question>
      <Question n={5} done={answered[4]} title={t('lifestyle.cleanliness')}>
        <OptionGroup options={CLEAN} value={cleanliness} onChange={setCleanliness}
          labelOf={(v) => t(`enum.cleanliness.${v}`)} />
      </Question>
      <Question n={6} done={answered[5]} title={t('lifestyle.smoking')}>
        <OptionGroup options={SMOKING} value={smoking} onChange={setSmoking} labelOf={(v) => t(`enum.smoking.${v}`)} />
      </Question>
      <Question n={7} done={answered[6]} title={t('lifestyle.noise')}>
        <OptionGroup options={NOISE} value={noise} onChange={setNoise} labelOf={(v) => t(`enum.noise.${v}`)} />
      </Question>
      <Question n={8} done={answered[7]} title={t('lifestyle.pets')}>
        <OptionGroup options={PETS} value={pets} onChange={setPets} labelOf={(v) => t(`enum.pets.${v}`)} />
      </Question>

      <View style={{ marginBottom: space(4) }}>
        <DarkBar icon="shield-checkmark">{t('lifestyle.note')}</DarkBar>
      </View>
      {error && <ErrorBox message={error} />}
      <Button title={editing ? t('common.save') : t('lifestyle.finish')} onPress={save} loading={busy}
        disabled={!valid} size="lg" icon={editing ? undefined : 'people'} />
      <View style={{ height: space(8) }} />
    </Screen>
  );
}

const q = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: space(3), marginBottom: space(3) },
  num: {
    width: 26, height: 26, borderRadius: 13, backgroundColor: colors.lavender,
    alignItems: 'center', justifyContent: 'center',
  },
  numDone: { backgroundColor: colors.tealDark },
  numText: { fontFamily: font.bold, fontSize: 13, color: colors.purple },
  progressRow: { flexDirection: 'row', alignItems: 'center', gap: space(3), marginBottom: space(5) },
  track: { flex: 1, height: 8, borderRadius: 4, backgroundColor: colors.lavender, overflow: 'hidden' },
  fill: { height: 8, borderRadius: 4, backgroundColor: colors.purple },
  progressText: { fontFamily: font.bold, fontSize: 13, color: colors.navy },
});

function Question({ n, done, title, hint, children }: {
  n: number; done: boolean; title: string; hint?: string; children: React.ReactNode;
}) {
  return (
    <Card tone="white" style={{ padding: space(4) }}>
      <View style={q.head}>
        <View style={[q.num, done && q.numDone]}>
          {done ? <Ionicons name="checkmark" size={14} color={colors.white} /> : <Text style={q.numText}>{n}</Text>}
        </View>
        <Text style={[type.h3, { flex: 1 }]}>{title.replace(/^\d+\.\s*/, '')}</Text>
      </View>
      {hint ? <Text style={[type.small, { marginBottom: space(3) }]}>{hint}</Text> : null}
      {children}
    </Card>
  );
}
