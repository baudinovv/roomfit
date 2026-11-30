import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useRef, useState } from 'react';
import {
  FlatList, Pressable, RefreshControl, ScrollView, StyleSheet, Text, useWindowDimensions, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { api } from '../api/client';
import type { MatchCard } from '../api/types';
import MatchCardView from '../components/MatchCardView';
import { Button, Empty, ErrorBox, Loading, Logo } from '../components/ui';
import { errorText, useI18n } from '../i18n';
import type { RootStackParamList } from '../navigation/types';
import { colors, font, radius, space, type } from '../theme';
import { useLoader } from '../utils/useLoader';

export default function MatchesScreen() {
  const { t } = useI18n();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { width } = useWindowDimensions();
  const { data, setData, error, refreshing, reload } = useLoader(api.matches);
  const [index, setIndex] = useState(0);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const listRef = useRef<FlatList<MatchCard>>(null);

  const matches = data ?? [];
  const current = matches[Math.min(index, matches.length - 1)];

  const onViewable = useRef(({ viewableItems }: { viewableItems: { index?: number | null }[] }) => {
    if (viewableItems[0]?.index != null) setIndex(viewableItems[0].index);
  }).current;

  const goTo = (i: number) => {
    if (i < 0 || i >= matches.length) return;
    listRef.current?.scrollToIndex({ index: i, animated: true });
    setIndex(i);
  };

  const update = (userId: number, patch: Partial<MatchCard>) =>
    setData((list) => list?.map((m) => (m.user.id === userId ? { ...m, ...patch } : m)) ?? null);

  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    setActionError(null);
    try {
      await fn();
    } catch (e) {
      setActionError(errorText(t, e));
    } finally {
      setBusy(false);
    }
  };

  const intro = (m: MatchCard) =>
    run(async () => {
      const res = await api.intro(m.user.id);
      update(m.user.id, { status: res.status, conversationId: res.conversationId });
      if (res.status === 'CONNECTED' && res.conversationId) {
        navigation.navigate('Chat', { conversationId: res.conversationId, title: m.user.name });
      } else {
        setTimeout(() => goTo(index + 1), 700);
      }
    });

  // The skipped card disappears and the next one slides into the same position.
  const skip = (m: MatchCard) =>
    run(async () => {
      await api.skip(m.user.id);
      setData((list) => list?.filter((x) => x.user.id !== m.user.id) ?? null);
      setIndex((i) => Math.max(0, Math.min(i, matches.length - 2)));
    });

  const rate = (m: MatchCard, rating: number) =>
    run(async () => {
      await api.rate(m.user.id, rating);
      update(m.user.id, { myRating: rating });
    });

  if (!data && !error) return <Loading />;

  const header = (
    <View style={s.header}>
      <View style={s.titleRow}>
        <Logo size={30} />
        <Text style={[type.h1, { flex: 1, marginLeft: space(3) }]}>{t('match.title')}</Text>
        {matches.length > 0 && (
          <View style={s.counter}>
            <Pressable onPress={() => goTo(index - 1)} disabled={index === 0} hitSlop={8}
              accessibilityRole="button" accessibilityLabel={t('common.back')}>
              <Ionicons name="chevron-back" size={20} color={index === 0 ? colors.lavenderDeep : colors.purple} />
            </Pressable>
            <Text style={s.counterText}>{t('match.counter', { i: index + 1, n: matches.length })}</Text>
            <Pressable onPress={() => goTo(index + 1)} disabled={index >= matches.length - 1} hitSlop={8}
              accessibilityRole="button" accessibilityLabel={t('match.next')}>
              <Ionicons name="chevron-forward" size={20}
                color={index >= matches.length - 1 ? colors.lavenderDeep : colors.purple} />
            </Pressable>
          </View>
        )}
      </View>
      <View style={s.disclaimer}>
        <Ionicons name="information-circle-outline" size={15} color={colors.muted} />
        <Text style={s.disclaimerText}>{t('match.disclaimer')}</Text>
      </View>
      {matches.length > 1 && (
        <View style={s.dots}>
          {matches.slice(0, 12).map((m, i) => (
            <View key={m.user.id} style={[s.dot, i === index && s.dotActive]} />
          ))}
        </View>
      )}
      {error ? <ErrorBox message={errorText(t, error)} onRetry={reload} retryLabel={t('common.retry')} /> : null}
      {actionError ? <ErrorBox message={actionError} /> : null}
    </View>
  );

  if (matches.length === 0) {
    return (
      <SafeAreaView style={s.screen} edges={['top']}>
        <ScrollView contentContainerStyle={{ flexGrow: 1 }}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={reload} tintColor={colors.purple} />}>
          {header}
          {!error && (
            <Empty icon="people-outline" title={t('match.empty')} hint={t('match.emptyHint')}
              action={<Button title={t('match.editAnswers')} variant="secondary" icon="options-outline"
                onPress={() => navigation.navigate('Lifestyle', { mode: 'edit' })} />} />
          )}
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.screen} edges={['top']}>
      {header}

      <FlatList
        ref={listRef}
        data={matches}
        keyExtractor={(m) => String(m.user.id)}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onViewableItemsChanged={onViewable}
        viewabilityConfig={{ itemVisiblePercentThreshold: 60 }}
        getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
        style={{ flex: 1 }}
        renderItem={({ item }) => (
          <View style={{ width }}>
            <MatchCardView
              match={item}
              onRate={(r) => rate(item, r)}
              onReport={() => navigation.navigate('Report', { userId: item.user.id, name: item.user.name })}
            />
          </View>
        )}
      />

      {/* Actions for the card on screen */}
      {current && (
        <View style={s.actions}>
          {current.status === 'CONNECTED' ? (
            <Button title={t('match.openChat')} icon="chatbubbles" size="lg" style={{ flex: 1 }}
              onPress={() => current.conversationId &&
                navigation.navigate('Chat', { conversationId: current.conversationId, title: current.user.name })} />
          ) : current.status === 'INTRO_SENT' ? (
            <View style={s.sent}>
              <Ionicons name="time-outline" size={20} color={colors.purple} />
              <Text style={s.sentText}>{t('match.introSent', { name: current.user.name })}</Text>
            </View>
          ) : (
            <>
              <Pressable onPress={() => skip(current)} disabled={busy} style={({ pressed }) => [s.skip, pressed && { opacity: 0.7 }]}
                accessibilityRole="button" accessibilityLabel={t('match.skip')}>
                <Ionicons name="close" size={26} color={colors.navy} />
              </Pressable>
              <Button title={t('match.introduce')} icon="people" size="lg" style={{ flex: 1 }}
                onPress={() => intro(current)} loading={busy} />
            </>
          )}
        </View>
      )}
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  header: { paddingHorizontal: space(5), paddingTop: space(3), paddingBottom: space(3) },
  titleRow: { flexDirection: 'row', alignItems: 'center' },
  counter: {
    flexDirection: 'row', alignItems: 'center', gap: space(1), backgroundColor: colors.lavender,
    borderRadius: radius.pill, paddingHorizontal: space(2), paddingVertical: space(1),
  },
  counterText: { fontFamily: font.bold, fontSize: 14, color: colors.navy, minWidth: 44, textAlign: 'center' },
  disclaimer: { flexDirection: 'row', alignItems: 'center', gap: space(1), marginTop: space(2) },
  disclaimerText: { flex: 1, fontFamily: font.regular, fontSize: 12, lineHeight: 16, color: colors.muted },
  dots: { flexDirection: 'row', gap: 6, marginTop: space(3) },
  dot: { flex: 1, height: 4, borderRadius: 2, backgroundColor: colors.lavender },
  dotActive: { backgroundColor: colors.purple },
  actions: {
    flexDirection: 'row', alignItems: 'center', gap: space(3), paddingHorizontal: space(5),
    paddingVertical: space(3), borderTopWidth: 1, borderTopColor: colors.lavender, backgroundColor: colors.white,
  },
  skip: {
    width: 56, height: 56, borderRadius: 28, borderWidth: 1.5, borderColor: colors.lavenderDeep,
    alignItems: 'center', justifyContent: 'center', backgroundColor: colors.white,
  },
  sent: {
    flex: 1, flexDirection: 'row', alignItems: 'center', gap: space(2), minHeight: 56,
    backgroundColor: colors.lavender, borderRadius: radius.pill, paddingHorizontal: space(5),
  },
  sentText: { flex: 1, fontFamily: font.semibold, fontSize: 14, color: colors.purple },
});
