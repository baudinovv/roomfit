import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { FlatList, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { api, ListingFilters } from '../api/client';
import { DISTRICTS, District, ListingType } from '../api/types';
import ListingCardView from '../components/ListingCardView';
import { Button, Chip, Empty, ErrorBox, Field, Loading } from '../components/ui';
import { errorText, useI18n } from '../i18n';
import type { RootStackParamList } from '../navigation/types';
import { colors, space } from '../theme';
import { useLoader } from '../utils/useLoader';

const TYPES: ListingType[] = ['ROOM', 'APARTMENT'];

export default function ListingsScreen() {
  const { t } = useI18n();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [filters, setFilters] = useState<ListingFilters>({});
  const [maxPriceText, setMaxPriceText] = useState('');

  const load = useCallback(() => api.listings(filters), [filters]);
  const { data, error, refreshing, reload } = useLoader(load);

  const apply = (patch: Partial<ListingFilters>) => setFilters((f) => ({ ...f, ...patch }));

  // Reload when filters change (the first load happens on focus inside useLoader).
  const firstRun = useRef(true);
  useEffect(() => {
    if (firstRun.current) {
      firstRun.current = false;
      return;
    }
    reload();
  }, [filters, reload]);

  if (!data && !error) return <Loading />;

  const header = (
    <View>
      <Button title={t('listings.add')} icon="add-circle" onPress={() => navigation.navigate('ListingForm', {})}
        style={{ marginBottom: space(4) }} />
      <Field
        placeholder={t('listings.maxPrice')}
        accessibilityLabel={t('listings.maxPrice')}
        value={maxPriceText}
        onChangeText={(v) => setMaxPriceText(v.replace(/\D/g, '').slice(0, 7))}
        onEndEditing={() => apply({ maxPrice: maxPriceText ? Number(maxPriceText) : undefined })}
        keyboardType="number-pad"
        returnKeyType="search"
      />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.chips}>
        <Chip label={t('listings.verifiedOnly')} selected={!!filters.verifiedOnly}
          onPress={() => apply({ verifiedOnly: !filters.verifiedOnly })} />
        <Chip label={t('listings.anyType')} selected={!filters.type} onPress={() => apply({ type: undefined })} />
        {TYPES.map((ty) => (
          <Chip key={ty} label={t(`enum.listingType.${ty}`)} selected={filters.type === ty}
            onPress={() => apply({ type: ty })} />
        ))}
      </ScrollView>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.chips}>
        <Chip label={t('listings.anyDistrict')} selected={!filters.district}
          onPress={() => apply({ district: undefined })} />
        {DISTRICTS.map((d: District) => (
          <Chip key={d} label={t(`enum.district.${d}`)} selected={filters.district === d}
            onPress={() => apply({ district: d })} />
        ))}
      </ScrollView>
      {error ? <ErrorBox message={errorText(t, error)} onRetry={reload} retryLabel={t('common.retry')} /> : null}
    </View>
  );

  return (
    <FlatList
      style={{ backgroundColor: colors.bg }}
      contentContainerStyle={{ padding: space(4), flexGrow: 1 }}
      data={data ?? []}
      keyExtractor={(l) => String(l.id)}
      ListHeaderComponent={header}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={reload} tintColor={colors.purple} />}
      ListEmptyComponent={error ? undefined : <Empty icon="search-outline" title={t('listings.empty')} />}
      renderItem={({ item }) => (
        <ListingCardView listing={item} onPress={() => navigation.navigate('ListingDetail', { id: item.id })} />
      )}
    />
  );
}

const s = StyleSheet.create({
  chips: { gap: space(2), paddingBottom: space(3) },
});
