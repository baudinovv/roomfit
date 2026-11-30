import React from 'react';
import { FlatList, RefreshControl } from 'react-native';
import { api } from '../api/client';
import ListingCardView from '../components/ListingCardView';
import { Button, Empty, ErrorBox, Loading } from '../components/ui';
import { errorText, useI18n } from '../i18n';
import type { ScreenProps } from '../navigation/types';
import { colors, space } from '../theme';
import { useLoader } from '../utils/useLoader';

export default function MyListingsScreen({ navigation }: ScreenProps<'MyListings'>) {
  const { t } = useI18n();
  const { data, error, refreshing, reload } = useLoader(api.myListings);

  if (!data && !error) return <Loading />;

  return (
    <FlatList
      style={{ backgroundColor: colors.bg }}
      contentContainerStyle={{ padding: space(4), flexGrow: 1 }}
      data={data ?? []}
      keyExtractor={(l) => String(l.id)}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={reload} tintColor={colors.purple} />}
      ListHeaderComponent={
        <>
          <Button title={t('listings.add')} icon="add-circle" onPress={() => navigation.navigate('ListingForm', {})}
            style={{ marginBottom: space(4) }} />
          {error ? <ErrorBox message={errorText(t, error)} onRetry={reload} retryLabel={t('common.retry')} /> : null}
        </>
      }
      ListEmptyComponent={error ? undefined : <Empty icon="home-outline" title={t('listings.empty')} />}
      renderItem={({ item }) => (
        <ListingCardView listing={item} onPress={() => navigation.navigate('ListingDetail', { id: item.id })} />
      )}
    />
  );
}
