import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { MatchCard, MatchPoint } from '../api/types';
import { useI18n } from '../i18n';
import { colors, font, radius, space, type } from '../theme';
import { Avatar, Badge } from './ui';

const ENUM_FIELDS = new Set(['sleep', 'guests', 'cleanliness', 'noise', 'smoking', 'pets']);

const FIELD_ICONS: Record<string, keyof typeof Ionicons.glyphMap> = {
  budget: 'wallet-outline',
  district: 'location-outline',
  sleep: 'moon-outline',
  guests: 'people-outline',
  cleanliness: 'sparkles-outline',
  noise: 'musical-notes-outline',
  smoking: 'flame-outline',
  pets: 'paw-outline',
  university: 'school-outline',
};

/** Renders a match point using the translated answers of both students. */
export function usePointText() {
  const { t } = useI18n();
  const value = (field: string, raw: string) => {
    if (ENUM_FIELDS.has(field)) return t(`enum.${field}.${raw}`);
    if (field === 'district') return raw.split(',').map((d) => t(`enum.district.${d}`)).join(', ');
    if (field === 'budget') return raw.split('-').map((n) => Number(n).toLocaleString('ru-RU')).join('–');
    return raw;
  };
  return (p: MatchPoint, otherName: string, kind: 'reason' | 'conflict') =>
    t(`match.${kind}.${p.code}`, { mine: value(p.field, p.mine), theirs: value(p.field, p.theirs), name: otherName });
}

/** The scrollable body of one match: who, why you fit, where conflicts may appear, and the rating. */
export default function MatchCardView({ match, onRate, onReport }: {
  match: MatchCard;
  onRate: (rating: number) => void;
  onReport: () => void;
}) {
  const { t } = useI18n();
  const pointText = usePointText();
  const { user, reasons, conflicts, status, myRating } = match;
  const serious = conflicts.filter((c) => c.severity === 'HIGH').length;

  return (
    <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
      <View style={s.card}>
        {/* Who */}
        <View style={s.header}>
          <Avatar name={user.name} photoUrl={user.photoUrl} size={64} />
          <View style={{ flex: 1, marginLeft: space(4) }}>
            <Text style={type.h1}>{user.name}{user.age ? `, ${user.age}` : ''}</Text>
            <View style={s.metaRow}>
              <Badge label={t('common.verifiedStudent')} icon="shield-checkmark" />
              <Text style={s.university} numberOfLines={1}>{user.university}</Text>
            </View>
          </View>
          <Pressable onPress={onReport} hitSlop={12} accessibilityRole="button" accessibilityLabel={t('common.report')}
            style={s.flag}>
            <Ionicons name="flag-outline" size={18} color={colors.muted} />
          </Pressable>
        </View>

        {status === 'THEY_WANT_INTRO' && (
          <View style={s.wants}>
            <Ionicons name="hand-left" size={16} color={colors.navy} />
            <Text style={s.wantsText}>{t('match.theyWant', { name: user.name })}</Text>
          </View>
        )}

        {user.bio ? <Text style={[type.body, { marginTop: space(4) }]}>{user.bio}</Text> : null}

        {/* At a glance */}
        <View style={s.summary}>
          <View style={[s.summaryItem, { backgroundColor: '#E3F5F0' }]}>
            <Text style={[s.summaryNum, { color: colors.tealDark }]}>{reasons.length}</Text>
            <Text style={[s.summaryLabel, { color: colors.tealDark }]}>{t('match.statReasons')}</Text>
          </View>
          <View style={[s.summaryItem, { backgroundColor: conflicts.length ? '#FDECEA' : colors.white }]}>
            <Text style={[s.summaryNum, { color: conflicts.length ? colors.coralDark : colors.muted }]}>{conflicts.length}</Text>
            <Text style={[s.summaryLabel, { color: conflicts.length ? colors.coralDark : colors.muted }]}>
              {t('match.statConflicts')}{serious ? ` · ${t('match.statSerious', { n: serious })}` : ''}
            </Text>
          </View>
        </View>

        {/* Why you match */}
        <Text style={[type.eyebrow, s.section, { color: colors.tealDark }]}>{t('match.why')}</Text>
        {reasons.map((p) => (
          <View key={p.code} style={s.point}>
            <View style={[s.pointIcon, { backgroundColor: '#E3F5F0' }]}>
              <Ionicons name={FIELD_ICONS[p.field] ?? 'checkmark'} size={16} color={colors.tealDark} />
            </View>
            <Text style={s.pointText}>{pointText(p, user.name, 'reason')}</Text>
          </View>
        ))}

        {/* Potential conflicts */}
        <Text style={[type.eyebrow, s.section, { color: colors.coralDark }]}>{t('match.conflicts')}</Text>
        {conflicts.length === 0 ? (
          <Text style={[type.body, { color: colors.muted }]}>{t('match.noConflicts')}</Text>
        ) : (
          conflicts.map((p) => (
            <View key={p.code} style={s.point}>
              <View style={[s.pointIcon, { backgroundColor: p.severity === 'HIGH' ? '#FDECEA' : '#FFF4DB' }]}>
                <Ionicons name={FIELD_ICONS[p.field] ?? 'alert'} size={16}
                  color={p.severity === 'HIGH' ? colors.coralDark : '#9A6A00'} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={s.pointText}>{pointText(p, user.name, 'conflict')}</Text>
                <Text style={[s.severity, { color: p.severity === 'HIGH' ? colors.coralDark : colors.muted }]}>
                  {t(p.severity === 'HIGH' ? 'match.high' : 'match.low')}
                </Text>
              </View>
            </View>
          ))
        )}
      </View>

      {/* Was this explanation useful? */}
      <View style={s.rating}>
        <Text style={s.ratingLabel}>{myRating ? t('match.rated') : t('match.rateQuestion')}</Text>
        <View style={s.ratingRow}>
          {[1, 2, 3, 4, 5].map((n) => {
            const on = myRating != null && n <= myRating;
            return (
              <Pressable key={n} onPress={() => onRate(n)} hitSlop={4} accessibilityRole="button"
                accessibilityLabel={`${n} / 5`} accessibilityState={{ selected: myRating === n }}>
                <Ionicons name={on ? 'star' : 'star-outline'} size={30} color={on ? colors.yellow : colors.lavenderDeep} />
              </Pressable>
            );
          })}
        </View>
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  content: { paddingHorizontal: space(5), paddingBottom: space(6) },
  card: { backgroundColor: colors.lavender, borderRadius: 24, padding: space(5) },
  header: { flexDirection: 'row', alignItems: 'center' },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: space(2), marginTop: space(1), flexWrap: 'wrap' },
  university: { fontFamily: font.semibold, fontSize: 13, color: colors.muted, flexShrink: 1 },
  flag: {
    width: 36, height: 36, borderRadius: 18, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center',
    alignSelf: 'flex-start',
  },
  wants: {
    flexDirection: 'row', alignItems: 'center', gap: space(2), backgroundColor: colors.yellow,
    borderRadius: radius.pill, paddingHorizontal: space(4), paddingVertical: space(2), marginTop: space(4),
    alignSelf: 'flex-start',
  },
  wantsText: { fontFamily: font.bold, color: colors.navy, fontSize: 14 },
  summary: { flexDirection: 'row', gap: space(3), marginTop: space(5) },
  summaryItem: { flex: 1, borderRadius: radius.md, paddingVertical: space(3), paddingHorizontal: space(4) },
  summaryNum: { fontFamily: font.extrabold, fontSize: 26, lineHeight: 30 },
  summaryLabel: { fontFamily: font.semibold, fontSize: 13 },
  section: { marginTop: space(6), marginBottom: space(3) },
  point: {
    flexDirection: 'row', alignItems: 'center', gap: space(3), backgroundColor: colors.white,
    borderRadius: radius.md, padding: space(3), marginBottom: space(2),
  },
  pointIcon: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  pointText: { flex: 1, fontFamily: font.medium, fontSize: 15, lineHeight: 21, color: colors.text },
  severity: { fontFamily: font.semibold, fontSize: 12, marginTop: 2 },
  rating: {
    alignItems: 'center', marginTop: space(4), padding: space(4), borderRadius: radius.lg,
    borderWidth: 1.5, borderColor: colors.lavender,
  },
  ratingLabel: { fontFamily: font.semibold, fontSize: 14, color: colors.navy, marginBottom: space(2) },
  ratingRow: { flexDirection: 'row', gap: space(2) },
});
