import React from 'react';
import { FlatList, Text, View } from 'react-native';
import { api } from '../api/client';
import { Avatar, Button, Empty, ErrorBox, Loading } from '../components/ui';
import { errorText, useI18n } from '../i18n';
import { colors, font, space } from '../theme';
import { useLoader } from '../utils/useLoader';

export default function BlockedScreen() {
  const { t } = useI18n();
  const { data, setData, error, reload } = useLoader(api.blocked);

  if (!data && !error) return <Loading />;

  const unblock = async (id: number) => {
    await api.unblock(id);
    setData((list) => list?.filter((u) => u.id !== id) ?? null);
  };

  return (
    <FlatList
      style={{ backgroundColor: colors.bg }}
      contentContainerStyle={{ padding: space(4), flexGrow: 1 }}
      data={data ?? []}
      keyExtractor={(u) => String(u.id)}
      ListHeaderComponent={error ? <ErrorBox message={errorText(t, error)} onRetry={reload} retryLabel={t("common.retry")} /> : undefined}
      ListEmptyComponent={error ? undefined : <Empty icon="happy-outline" title={t('profile.noBlocked')} />}
      renderItem={({ item }) => (
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: space(3) }}>
          <Avatar name={item.name} photoUrl={item.photoUrl} size={40} />
          <Text style={{ fontFamily: font.regular, flex: 1, marginLeft: space(3), fontSize: 16, color: colors.text }}>{item.name}</Text>
          <Button title={t('common.unblock')} variant="secondary" onPress={() => unblock(item.id)} />
        </View>
      )}
    />
  );
}
