import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Badge, Button, Logo } from '../components/ui';
import { LANGS, useI18n } from '../i18n';
import type { ScreenProps } from '../navigation/types';
import { colors, font, radius, space, type } from '../theme';

/** The match card mock-up from the cover slide. */
function MatchMock() {
  const { t } = useI18n();
  return (
    <View style={s.phone} accessible accessibilityLabel={t('match.why')}>
      <View style={s.phoneInner}>
        <Text style={[type.h3, { fontSize: 19 }]}>Aruzhan, 21</Text>
        <View style={{ marginTop: space(1) }}><Badge label={t('common.verifiedStudent')} /></View>
        <Text style={[type.eyebrow, { color: colors.tealDark, marginTop: space(3) }]}>{t('match.why')}</Text>
        <Text style={s.mockLine}>{t('match.reason.SAME_SLEEP', { mine: t('enum.sleep.MIDDLE') })}</Text>
        <Text style={s.mockLine}>{t('match.reason.BOTH_NON_SMOKERS')}</Text>
        <Text style={[type.eyebrow, { color: colors.coralDark, marginTop: space(3) }]}>{t('match.conflicts')}</Text>
        <Text style={s.mockLine}>
          {t('match.conflict.GUESTS_DIFFERS', { mine: t('enum.guests.RARELY'), theirs: t('enum.guests.OFTEN'), name: 'Aruzhan' })}
        </Text>
        <View style={{ flexDirection: 'row', gap: space(2), marginTop: space(3) }}>
          <View style={[s.mockBtn, { backgroundColor: colors.purple }]}>
            <Text style={[s.mockBtnText, { color: colors.white }]}>{t('match.introduce')}</Text>
          </View>
          <View style={[s.mockBtn, { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border }]}>
            <Text style={s.mockBtnText}>{t('match.skip')}</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

export default function WelcomeScreen({ navigation }: ScreenProps<'Welcome'>) {
  const { t, lang, setLang } = useI18n();
  const [consent, setConsent] = useState(false);

  const rows: [string, string, string, string][] = [
    [t('welcome.pill1'), colors.purple, colors.white, t('welcome.point1')],
    [t('welcome.pill2'), colors.tealDark, colors.white, t('welcome.point2')],
    [t('welcome.pill3'), colors.yellow, colors.navy, t('welcome.point3')],
  ];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.navy }} edges={['top']}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={{ paddingTop: space(6) }}>
        <View style={{ paddingHorizontal: space(6) }}>
          <View style={s.topRow}>
            <Logo size={40} withName dark />
            <View style={{ flexDirection: 'row', gap: space(1) }}>
              {LANGS.map((l) => (
                <Pressable key={l.code} onPress={() => setLang(l.code)} accessibilityRole="button"
                  accessibilityState={{ selected: lang === l.code }} accessibilityLabel={l.label}
                  style={[s.lang, lang === l.code && s.langOn]}>
                  <Text style={[s.langText, lang === l.code && { color: colors.navy }]}>{l.code.toUpperCase()}</Text>
                </Pressable>
              ))}
            </View>
          </View>

          <Text style={[type.hero, { color: colors.white, marginTop: space(8) }]}>{t('welcome.tagline')}</Text>

          <MatchMock />

          {rows.map(([pill, bg, fg, text]) => (
            <View key={pill} style={s.row}>
              <View style={[s.pill, { backgroundColor: bg }]}>
                <Text style={[type.eyebrow, { color: fg }]}>{pill}</Text>
              </View>
              <Text style={s.rowText}>{text}</Text>
            </View>
          ))}
        </View>

        {/* Consent sheet */}
        <View style={s.sheet}>
          <Text style={[type.h2, { marginBottom: space(3) }]}>{t('consent.title')}</Text>
          {(['item1', 'item2', 'item3', 'item4'] as const).map((k, i) => (
            <View key={k} style={s.consentItem}>
              <Ionicons name={['eye-off-outline', 'people-outline', 'lock-closed-outline', 'trash-outline'][i] as never}
                size={18} color={colors.purple} />
              <Text style={[type.body, { flex: 1, fontSize: 14, lineHeight: 20, color: colors.muted }]}>{t(`consent.${k}`)}</Text>
            </View>
          ))}
          <Pressable
            style={[s.checkRow, consent && { borderColor: colors.purple }]}
            onPress={() => setConsent(!consent)}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: consent }}
          >
            <Ionicons name={consent ? 'checkbox' : 'square-outline'} size={26} color={colors.purple} />
            <Text style={[type.label, { flex: 1, fontSize: 14 }]}>{t('consent.agree')}</Text>
          </Pressable>

          <Button title={t('welcome.start')} size="lg" disabled={!consent} icon="arrow-forward"
            onPress={() => navigation.navigate('Email', { consent })} />
          <SafeAreaView edges={['bottom']} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  lang: { paddingHorizontal: space(2), paddingVertical: space(1), borderRadius: radius.pill },
  langOn: { backgroundColor: colors.white },
  langText: { fontFamily: font.bold, fontSize: 12, color: colors.onDark },
  phone: {
    borderWidth: 3, borderColor: colors.white, borderRadius: 32, padding: space(2),
    marginVertical: space(8), marginHorizontal: space(4),
  },
  phoneInner: { backgroundColor: colors.lavender, borderRadius: 24, padding: space(5) },
  mockLine: { fontFamily: font.regular, fontSize: 14, lineHeight: 20, color: colors.text, marginTop: 2 },
  mockBtn: { flex: 1, borderRadius: radius.pill, paddingVertical: space(2), alignItems: 'center' },
  mockBtnText: { fontFamily: font.bold, fontSize: 13, color: colors.navy },
  row: {
    flexDirection: 'row', alignItems: 'center', gap: space(3), backgroundColor: colors.navySoft,
    borderRadius: radius.md, padding: space(3), marginBottom: space(3),
  },
  pill: { borderRadius: radius.pill, paddingVertical: space(1) + 2, width: 104, alignItems: 'center' },
  rowText: { flex: 1, fontFamily: font.regular, fontSize: 14, lineHeight: 20, color: colors.white },
  sheet: {
    backgroundColor: colors.white, borderTopLeftRadius: 28, borderTopRightRadius: 28,
    padding: space(6), marginTop: space(6),
  },
  consentItem: { flexDirection: 'row', gap: space(3), marginBottom: space(3) },
  checkRow: {
    flexDirection: 'row', alignItems: 'center', gap: space(3), marginVertical: space(4),
    borderWidth: 1.5, borderColor: colors.lavenderDeep, borderRadius: radius.md, padding: space(3),
  },
});
