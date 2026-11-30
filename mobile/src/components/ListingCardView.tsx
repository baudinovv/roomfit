import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import type { Listing } from '../api/types';
import { fileUrl } from '../config';
import { useI18n } from '../i18n';
import { colors, font, radius, space } from '../theme';
import { Badge } from './ui';

export function formatPrice(n: number) {
  return n.toLocaleString('ru-RU');
}

export function ListingPhoto({ uri, height = 160 }: { uri?: string; height?: number }) {
  if (uri) {
    return <Image source={{ uri: fileUrl(uri) }} style={{ width: '100%', height }} resizeMode="cover" />;
  }
  return (
    <View style={[s.placeholder, { height }]}>
      <Ionicons name="home-outline" size={40} color={colors.purple} />
    </View>
  );
}

export default function ListingCardView({ listing, onPress }: { listing: Listing; onPress: () => void }) {
  const { t } = useI18n();
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => [s.card, pressed && { opacity: 0.9 }]}>
      <ListingPhoto uri={listing.photoUrls[0]} />
      <View style={{ padding: space(4) }}>
        <View style={s.row}>
          {listing.verified ? (
            <Badge label={t('listings.verified')} icon="shield-checkmark" />
          ) : (
            <Badge label={t('listings.notVerified')} color={colors.muted} icon="help-circle-outline" />
          )}
          {!listing.active && <Badge label={t('listings.hidden')} color={colors.coralDark} />}
        </View>
        <Text style={s.title} numberOfLines={2}>{listing.title}</Text>
        <Text style={s.price}>
          {formatPrice(listing.price)} {t('common.perMonth')}
        </Text>
        <Text style={s.meta}>
          {t(`enum.listingType.${listing.type}`)} · {t(`enum.district.${listing.district}`)} · {t('listings.rooms', { n: listing.rooms })}
        </Text>
        {listing.nearUniversity ? <Text style={s.meta}>{t('listings.near', { place: listing.nearUniversity })}</Text> : null}
      </View>
    </Pressable>
  );
}

const s = StyleSheet.create({
  card: {
    backgroundColor: colors.card, borderRadius: radius.lg, overflow: 'hidden', marginBottom: space(4),
    borderWidth: 1, borderColor: colors.border,
  },
  placeholder: { width: '100%', backgroundColor: colors.lavender, alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', gap: space(2), marginBottom: space(2) },
  title: { fontSize: 17, fontFamily: font.bold, color: colors.text },
  price: { fontSize: 18, fontFamily: font.extrabold, color: colors.purple, marginVertical: space(1) },
  meta: { fontFamily: font.regular, color: colors.muted, fontSize: 14, marginTop: 2 },
});
