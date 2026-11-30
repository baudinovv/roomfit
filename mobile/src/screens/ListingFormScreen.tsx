import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { api } from '../api/client';
import { DISTRICTS, District, ListingType } from '../api/types';
import { Button, ErrorBox, Field, Label, Loading, Muted, OptionGroup, Screen } from '../components/ui';
import { fileUrl } from '../config';
import { errorText, useI18n } from '../i18n';
import type { ScreenProps } from '../navigation/types';
import { colors, radius, space } from '../theme';
import { pickAndUploadImage } from '../utils/images';

const TYPES: ListingType[] = ['ROOM', 'APARTMENT'];
const MAX_PHOTOS = 8;

export default function ListingFormScreen({ navigation, route }: ScreenProps<'ListingForm'>) {
  const { t } = useI18n();
  const editId = route.params?.id;

  const [loading, setLoading] = useState(!!editId);
  const [title, setTitle] = useState('');
  const [type, setType] = useState<ListingType>('ROOM');
  const [district, setDistrict] = useState<District | null>(null);
  const [address, setAddress] = useState('');
  const [nearUniversity, setNearUniversity] = useState('');
  const [price, setPrice] = useState('');
  const [rooms, setRooms] = useState('2');
  const [availableFrom, setAvailableFrom] = useState('');
  const [description, setDescription] = useState('');
  const [photos, setPhotos] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!editId) return;
    api.listing(editId)
      .then((l) => {
        setTitle(l.title);
        setType(l.type);
        setDistrict(l.district);
        setAddress(l.address ?? '');
        setNearUniversity(l.nearUniversity ?? '');
        setPrice(String(l.price));
        setRooms(String(l.rooms));
        setAvailableFrom(l.availableFrom ?? '');
        setDescription(l.description ?? '');
        setPhotos(l.photoUrls);
      })
      .catch((e) => setError(errorText(t, e)))
      .finally(() => setLoading(false));
  }, [editId, t]);

  const dateOk = availableFrom === '' || /^\d{4}-\d{2}-\d{2}$/.test(availableFrom);
  const valid = title.trim().length > 0 && !!district && Number(price) > 0 && Number(rooms) >= 1 && dateOk;

  const addPhoto = async () => {
    setUploading(true);
    try {
      const url = await pickAndUploadImage();
      if (url) setPhotos((p) => [...p, url]);
    } catch (e) {
      setError(errorText(t, e));
    } finally {
      setUploading(false);
    }
  };

  const save = async () => {
    if (!district) return;
    setBusy(true);
    setError(null);
    const form = {
      title: title.trim(), type, district, address: address.trim(), nearUniversity: nearUniversity.trim(),
      price: Number(price), rooms: Number(rooms), availableFrom: availableFrom || null,
      description: description.trim(), photoUrls: photos,
    };
    try {
      const saved = editId ? await api.updateListing(editId, form) : await api.createListing(form);
      navigation.replace('ListingDetail', { id: saved.id });
    } catch (e) {
      setError(errorText(t, e));
      setBusy(false);
    }
  };

  if (loading) return <Loading />;

  return (
    <Screen>
      {editId ? <Muted style={{ marginBottom: space(4) }}>{t('listings.form.reverify')}</Muted> : null}

      <Field label={t('listings.form.title')} value={title} onChangeText={setTitle} maxLength={100}
        placeholder={t('listings.form.titlePlaceholder')} />

      <Label>{t('listings.form.type')}</Label>
      <OptionGroup options={TYPES} value={type} onChange={setType} labelOf={(v) => t(`enum.listingType.${v}`)} />
      <View style={{ height: space(4) }} />

      <Label>{t('listings.form.district')}</Label>
      <OptionGroup options={DISTRICTS} value={district} onChange={setDistrict} labelOf={(v) => t(`enum.district.${v}`)} />
      <View style={{ height: space(4) }} />

      <Field label={t('listings.form.address')} value={address} onChangeText={setAddress} maxLength={200} />
      <Field label={t('listings.form.nearUniversity')} value={nearUniversity} onChangeText={setNearUniversity}
        placeholder={t('listings.form.nearPlaceholder')} maxLength={100} />
      <View style={{ flexDirection: 'row', gap: space(3) }}>
        <View style={{ flex: 2 }}>
          <Field label={t('listings.form.price')} value={price}
            onChangeText={(v) => setPrice(v.replace(/\D/g, '').slice(0, 7))} keyboardType="number-pad" />
        </View>
        <View style={{ flex: 1 }}>
          <Field label={t('listings.form.rooms')} value={rooms}
            onChangeText={(v) => setRooms(v.replace(/\D/g, '').slice(0, 2))} keyboardType="number-pad" />
        </View>
      </View>
      <Field label={t('listings.form.availableFrom')} value={availableFrom} onChangeText={setAvailableFrom}
        placeholder="2027-01-15" maxLength={10} />
      <Field label={t('listings.form.description')} value={description} onChangeText={setDescription}
        multiline maxLength={2000} />

      <Label>{t('listings.form.photos')}</Label>
      <ScrollView horizontal contentContainerStyle={{ gap: space(2), paddingBottom: space(4) }}>
        {photos.map((p) => (
          <View key={p}>
            <Image source={{ uri: fileUrl(p) }} style={s.thumb} />
            <Pressable style={s.remove} onPress={() => setPhotos((list) => list.filter((x) => x !== p))}
              accessibilityRole="button" accessibilityLabel={t('common.delete')}>
              <Ionicons name="close" size={16} color={colors.white} />
            </Pressable>
          </View>
        ))}
        {photos.length < MAX_PHOTOS && (
          <Pressable style={[s.thumb, s.add]} onPress={addPhoto} disabled={uploading}
            accessibilityRole="button" accessibilityLabel={t('listings.form.addPhoto')}>
            <Ionicons name={uploading ? 'hourglass-outline' : 'camera-outline'} size={28} color={colors.purple} />
          </Pressable>
        )}
      </ScrollView>

      {error && <ErrorBox message={error} />}
      <Button title={editId ? t('common.save') : t('listings.form.publish')} onPress={save} loading={busy}
        disabled={!valid || uploading} />
      <View style={{ height: space(8) }} />
    </Screen>
  );
}

const s = StyleSheet.create({
  thumb: { width: 96, height: 96, borderRadius: radius.md },
  add: {
    backgroundColor: colors.lavender, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: colors.border, borderStyle: 'dashed',
  },
  remove: {
    position: 'absolute', top: 4, right: 4, width: 24, height: 24, borderRadius: 12,
    backgroundColor: 'rgba(31,27,58,0.7)', alignItems: 'center', justifyContent: 'center',
  },
});
