import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React from 'react';
import { FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { api } from '../api/client';
import { Avatar, Empty, ErrorBox, Loading } from '../components/ui';
import { errorText, useI18n } from '../i18n';
import type { RootStackParamList } from '../navigation/types';
import { colors, font, space } from '../theme';
import { useLoader } from '../utils/useLoader';

function shortTime(iso: string) {
  const d = new Date(iso);
  const now = new Date();
  return d.toDateString() === now.toDateString()
    ? d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : d.toLocaleDateString([], { day: 'numeric', month: 'short' });
}

export default function ChatsScreen() {
  const { t } = useI18n();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { data, error, refreshing, reload } = useLoader(api.conversations);

  if (!data && !error) return <Loading />;

  return (
    <FlatList
      style={{ backgroundColor: colors.bg }}
      contentContainerStyle={{ flexGrow: 1 }}
      data={data ?? []}
      keyExtractor={(c) => String(c.id)}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={reload} tintColor={colors.purple} />}
      ListHeaderComponent={error ? (
        <View style={{ padding: space(4) }}>
          <ErrorBox message={errorText(t, error)} onRetry={reload} retryLabel={t('common.retry')} />
        </View>
      ) : undefined}
      ListEmptyComponent={error ? undefined : <Empty icon="chatbubbles-outline" title={t('chats.empty')} hint={t('chats.emptyHint')} />}
      ItemSeparatorComponent={() => <View style={s.sep} />}
      renderItem={({ item }) => (
        <Pressable
          style={({ pressed }) => [s.row, pressed && { backgroundColor: colors.lavender }]}
          onPress={() => navigation.navigate('Chat', { conversationId: item.id, title: item.other.name })}
          accessibilityRole="button"
        >
          <Avatar name={item.other.name} photoUrl={item.other.photoUrl} />
          <View style={{ flex: 1, marginLeft: space(3) }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={s.name}>{item.other.name}</Text>
              <Text style={s.time}>{shortTime(item.lastMessageAt)}</Text>
            </View>
            {item.listing ? <Text style={s.listing} numberOfLines={1}>{t('chats.about', { title: item.listing.title })}</Text> : null}
            <Text style={s.preview} numberOfLines={1}>
              {item.lastMessage ? `${item.lastFromMe ? t('chats.you') : ''}${item.lastMessage}` : item.other.university}
            </Text>
          </View>
        </Pressable>
      )}
    />
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', padding: space(4), backgroundColor: colors.white },
  sep: { height: 1, backgroundColor: colors.border, marginLeft: space(4) + 48 + space(3) },
  name: { fontSize: 16, fontFamily: font.bold, color: colors.text },
  time: { fontFamily: font.regular, fontSize: 12, color: colors.muted },
  listing: { fontFamily: font.regular, fontSize: 12, color: colors.purple, marginTop: 2 },
  preview: { fontFamily: font.regular, fontSize: 14, color: colors.muted, marginTop: 2 },
});
