import { Ionicons } from '@expo/vector-icons';
import React, { useCallback, useState } from 'react';
import { Alert, Dimensions, ScrollView, StyleSheet, Text, View } from 'react-native';
import { api } from '../api/client';
import { formatPrice, ListingPhoto } from '../components/ListingCardView';
import { Avatar, Badge, Button, ErrorBox, Loading, Muted } from '../components/ui';
import { errorText, useI18n } from '../i18n';
import type { ScreenProps } from '../navigation/types';
import { colors, font, radius, space } from '../theme';
import { useLoader } from '../utils/useLoader';

export default function ListingDetailScreen({ navigation, route }: ScreenProps<'ListingDetail'>) {
  const { t } = useI18n();
  const { id } = route.params;
  const load = useCallback(() => api.listing(id), [id]);
  const { data: listing, setData, error, reload } = useLoader(load);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const width = Dimensions.get('window').width;

  if (error && !listing) return <ErrorBox message={errorText(t, error)} onRetry={reload} retryLabel={t('common.retry')} />;
  if (!listing) return <Loading />;

  const contact = async () => {
    setBusy(true);
    setActionError(null);
    try {
      const { conversationId } = await api.contactOwner(listing.id);
      navigation.navigate('Chat', { conversationId, title: listing.owner.name });
    } catch (e) {
      setActionError(errorText(t, e));
    } finally {
      setBusy(false);
    }
  };

  const toggleActive = async () => {
    try {
      await api.setListingActive(listing.id, !listing.active);
      setData({ ...listing, active: !listing.active });
    } catch (e) {
      setActionError(errorText(t, e));
    }
  };

  const remove = () =>
    Alert.alert(t('listings.deleteConfirm'), undefined, [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('common.delete'), style: 'destructive',
        onPress: async () => {
          try {
            await api.deleteListing(listing.id);
            navigation.goBack();
          } catch (e) {
            setActionError(errorText(t, e));
          }
        },
      },
    ]);

  return (
    <ScrollView style={{ backgroundColor: colors.bg }}>
      {listing.photoUrls.length > 0 ? (
        <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false}>
          {listing.photoUrls.map((u) => (
            <View key={u} style={{ width }}><ListingPhoto uri={u} height={260} /></View>
          ))}
        </ScrollView>
      ) : (
        <ListingPhoto height={200} />
      )}

      <View style={{ padding: space(5) }}>
        {listing.verified ? (
          <Badge label={t('listings.verified')} icon="shield-checkmark" />
        ) : (
          <View style={s.warn}>
            <Ionicons name="alert-circle" size={18} color={colors.coralDark} />
            <Text style={s.warnText}>{t('listings.notVerifiedHint')}</Text>
          </View>
        )}

        <Text style={s.title}>{listing.title}</Text>
        <Text style={s.price}>{formatPrice(listing.price)} {t('common.perMonth')}</Text>
        <Muted>
          {t(`enum.listingType.${listing.type}`)} · {t(`enum.district.${listing.district}`)} · {t('listings.rooms', { n: listing.rooms })}
        </Muted>
        {listing.address ? <Muted>{listing.address}</Muted> : null}
        {listing.nearUniversity ? <Muted>{t('listings.near', { place: listing.nearUniversity })}</Muted> : null}
        {listing.availableFrom ? <Muted>{t('listings.availableFrom', { date: listing.availableFrom })}</Muted> : null}

        {listing.description ? <Text style={s.description}>{listing.description}</Text> : null}

        <Text style={s.section}>{t('listings.postedBy')}</Text>
        <View style={s.owner}>
          <Avatar name={listing.owner.name} photoUrl={listing.owner.photoUrl} />
          <View style={{ marginLeft: space(3), flex: 1 }}>
            <Text style={s.ownerName}>{listing.owner.name}</Text>
            <Badge label={`${t('common.verifiedStudent')} · ${listing.owner.university}`} icon="shield-checkmark" />
          </View>
        </View>

        {actionError && <ErrorBox message={actionError} />}

        {listing.mine ? (
          <View style={{ gap: space(3) }}>
            <Button title={t('common.edit')} icon="create-outline" onPress={() => navigation.navigate('ListingForm', { id: listing.id })} />
            <Button title={listing.active ? t('listings.hide') : t('listings.show')} variant="secondary" onPress={toggleActive} />
            <Button title={t('common.delete')} variant="ghost" onPress={remove} />
          </View>
        ) : (
          <View style={{ gap: space(3) }}>
            <Button title={t('listings.contact')} icon="chatbubble-ellipses" onPress={contact} loading={busy} />
            <Button title={t('common.report')} variant="ghost" icon="flag-outline"
              onPress={() => navigation.navigate('Report', { listingId: listing.id, userId: listing.owner.id, name: listing.owner.name })} />
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  warn: {
    flexDirection: 'row', gap: space(2), backgroundColor: '#FDECEA', borderRadius: radius.md,
    padding: space(3), alignItems: 'flex-start',
  },
  warnText: { fontFamily: font.regular, flex: 1, color: colors.coralDark, fontSize: 13, lineHeight: 18 },
  title: { fontSize: 22, fontFamily: font.extrabold, color: colors.text, marginTop: space(3) },
  price: { fontSize: 22, fontFamily: font.extrabold, color: colors.purple, marginVertical: space(2) },
  description: { fontFamily: font.regular, fontSize: 15, color: colors.text, lineHeight: 22, marginTop: space(4) },
  section: { fontSize: 14, fontFamily: font.bold, color: colors.muted, textTransform: 'uppercase', marginTop: space(6), marginBottom: space(2) },
  owner: { flexDirection: 'row', alignItems: 'center', marginBottom: space(6) },
  ownerName: { fontSize: 17, fontFamily: font.bold, color: colors.text, marginBottom: 4 },
});
