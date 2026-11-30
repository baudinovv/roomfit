import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useLayoutEffect, useRef, useState } from 'react';
import {
  Alert, FlatList, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { api } from '../api/client';
import type { ChatMessage, ConversationDetail } from '../api/types';
import { ErrorBox } from '../components/ui';
import { errorText, useI18n } from '../i18n';
import type { ScreenProps } from '../navigation/types';
import { colors, font, radius, space } from '../theme';

const POLL_MS = 3000;

export default function ChatScreen({ navigation, route }: ScreenProps<'Chat'>) {
  const { t } = useI18n();
  const { conversationId } = route.params;
  const [detail, setDetail] = useState<ConversationDetail | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tipsOpen, setTipsOpen] = useState(true);
  const lastId = useRef(0);
  const listRef = useRef<FlatList<ChatMessage>>(null);

  const append = useCallback((incoming: ChatMessage[]) => {
    if (!incoming.length) return;
    setMessages((prev) => {
      const known = new Set(prev.map((m) => m.id));
      const fresh = incoming.filter((m) => !known.has(m.id));
      return fresh.length ? [...prev, ...fresh] : prev;
    });
    lastId.current = Math.max(lastId.current, ...incoming.map((m) => m.id));
  }, []);

  // Load details once, then poll for new messages while the screen is focused.
  useFocusEffect(
    useCallback(() => {
      let active = true;
      api.conversation(conversationId).then((d) => active && setDetail(d)).catch((e) => setError(errorText(t, e)));
      const poll = async () => {
        try {
          const fresh = await api.messages(conversationId, lastId.current);
          if (active) append(fresh);
        } catch (e) {
          if (active) setError(errorText(t, e));
        }
      };
      poll();
      const timer = setInterval(poll, POLL_MS);
      return () => {
        active = false;
        clearInterval(timer);
      };
    }, [conversationId, append, t]),
  );

  const openMenu = useCallback(() => {
    if (!detail) return;
    Alert.alert(detail.other.name, undefined, [
      { text: t('common.report'), onPress: () => navigation.navigate('Report', { userId: detail.other.id, name: detail.other.name }) },
      {
        text: t('common.block'), style: 'destructive',
        onPress: async () => {
          await api.block(detail.other.id);
          navigation.goBack();
        },
      },
      { text: t('common.cancel'), style: 'cancel' },
    ]);
  }, [detail, navigation, t]);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <Pressable onPress={openMenu} hitSlop={12} accessibilityRole="button" accessibilityLabel={t('common.report')}>
          <Ionicons name="ellipsis-horizontal-circle" size={26} color={colors.purple} />
        </Pressable>
      ),
    });
  }, [navigation, openMenu, t]);

  const send = async () => {
    const body = text.trim();
    if (!body) return;
    setSending(true);
    try {
      const msg = await api.send(conversationId, body);
      setText('');
      append([msg]);
    } catch (e) {
      setError(errorText(t, e));
    } finally {
      setSending(false);
    }
  };

  // Conversation starters come from the potential conflicts between both profiles.
  const tipFields = [...new Set((detail?.conflicts ?? []).map((c) => c.field))].filter((f) => f !== 'university');
  const tips = [...tipFields.map((f) => t(`chats.tip.${f}`)), t('chats.tip.general')];

  const header = (
    <View>
      <View style={s.safety}>
        <Ionicons name="shield-checkmark" size={18} color={colors.tealDark} />
        <View style={{ flex: 1 }}>
          <Text style={s.safetyTitle}>{t('chats.safetyTitle')}</Text>
          <Text style={s.safetyText}>{t('chats.safety')}</Text>
        </View>
      </View>
      {detail?.listing ? (
        <Pressable onPress={() => navigation.navigate('ListingDetail', { id: detail.listing!.id })} style={s.listing}>
          <Ionicons name="home" size={16} color={colors.purple} />
          <Text style={s.listingText} numberOfLines={1}>{t('chats.about', { title: detail.listing.title })}</Text>
        </Pressable>
      ) : null}
      <Pressable onPress={() => setTipsOpen(!tipsOpen)} style={s.tipsHeader} accessibilityRole="button">
        <Ionicons name="bulb" size={16} color={colors.navy} />
        <Text style={s.tipsTitle}>{t('chats.tipsTitle')}</Text>
        <Ionicons name={tipsOpen ? 'chevron-up' : 'chevron-down'} size={16} color={colors.navy} />
      </Pressable>
      {tipsOpen && tips.map((tip) => (
        <Pressable key={tip} onPress={() => setText(tip)} style={s.tip} accessibilityRole="button">
          <Text style={s.tipText}>{tip}</Text>
        </Pressable>
      ))}
      {error ? <ErrorBox message={error} /> : null}
    </View>
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={['bottom']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 100 : 0}>
        <FlatList
          ref={listRef}
          data={messages}
          keyExtractor={(m) => String(m.id)}
          contentContainerStyle={{ padding: space(4) }}
          ListHeaderComponent={header}
          onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: true })}
          renderItem={({ item }) => (
            <View style={[s.bubble, item.mine ? s.mine : s.theirs]}>
              <Text style={{ fontFamily: font.regular, color: item.mine ? colors.white : colors.text, fontSize: 15 }}>{item.text}</Text>
              <Text style={[s.time, item.mine && { color: '#DCD8FF' }]}>
                {new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </Text>
            </View>
          )}
        />
        <View style={s.composer}>
          <TextInput
            style={s.input}
            value={text}
            onChangeText={setText}
            placeholder={t('chats.placeholder')}
            placeholderTextColor={colors.muted}
            multiline
            maxLength={2000}
            accessibilityLabel={t('chats.placeholder')}
          />
          <Pressable onPress={send} disabled={sending || !text.trim()} style={[s.send, (!text.trim() || sending) && { opacity: 0.5 }]}
            accessibilityRole="button" accessibilityLabel={t('chats.send')}>
            <Ionicons name="send" size={20} color={colors.white} />
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safety: {
    flexDirection: 'row', gap: space(2), backgroundColor: '#E3F5F0', borderRadius: radius.md,
    padding: space(3), marginBottom: space(3),
  },
  safetyTitle: { fontFamily: font.bold, color: colors.tealDark, marginBottom: 2 },
  safetyText: { fontFamily: font.regular, color: colors.text, fontSize: 13, lineHeight: 18 },
  listing: {
    flexDirection: 'row', alignItems: 'center', gap: space(2), backgroundColor: colors.lavender,
    borderRadius: radius.md, padding: space(3), marginBottom: space(3),
  },
  listingText: { color: colors.purple, fontFamily: font.semibold, flex: 1 },
  tipsHeader: { flexDirection: 'row', alignItems: 'center', gap: space(2), paddingVertical: space(2) },
  tipsTitle: { flex: 1, fontFamily: font.bold, color: colors.navy },
  tip: {
    backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md,
    padding: space(3), marginBottom: space(2),
  },
  tipText: { fontFamily: font.regular, color: colors.text, fontSize: 14 },
  bubble: { maxWidth: '80%', borderRadius: radius.lg, padding: space(3), marginVertical: space(1) },
  mine: { alignSelf: 'flex-end', backgroundColor: colors.purple, borderBottomRightRadius: 4 },
  theirs: { alignSelf: 'flex-start', backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, borderBottomLeftRadius: 4 },
  time: { fontFamily: font.regular, fontSize: 11, color: colors.muted, marginTop: 4, alignSelf: 'flex-end' },
  composer: {
    flexDirection: 'row', alignItems: 'flex-end', padding: space(3), gap: space(2),
    backgroundColor: colors.white, borderTopWidth: 1, borderTopColor: colors.border,
  },
  input: {
    flex: 1, maxHeight: 120, minHeight: 44, backgroundColor: colors.bg, borderRadius: radius.lg,
    paddingHorizontal: space(4), paddingVertical: space(3), fontSize: 15, fontFamily: font.regular, color: colors.text,
  },
  send: {
    width: 44, height: 44, borderRadius: 22, backgroundColor: colors.purple,
    alignItems: 'center', justifyContent: 'center',
  },
});
