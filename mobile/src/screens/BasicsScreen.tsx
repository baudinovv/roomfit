import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { api } from '../api/client';
import type { Gender, RoommateGender } from '../api/types';
import { useAuth } from '../auth/AuthContext';
import { Avatar, Badge, Button, ErrorBox, Field, Label, Muted, OptionGroup, Screen } from '../components/ui';
import { errorText, useI18n } from '../i18n';
import type { ScreenProps } from '../navigation/types';
import { colors, space } from '../theme';
import { pickAndUploadImage } from '../utils/images';

const GENDERS: Gender[] = ['FEMALE', 'MALE'];
const ROOMMATE_GENDERS: RoommateGender[] = ['SAME', 'ANY'];

export default function BasicsScreen({ navigation, route }: ScreenProps<'Basics'>) {
  const { t } = useI18n();
  const { me, setMe } = useAuth();
  const onboarding = route.params?.mode !== 'edit';

  const [name, setName] = useState(me?.name ?? '');
  const [age, setAge] = useState(me?.age ? String(me.age) : '');
  const [gender, setGender] = useState<Gender | null>(me?.gender ?? null);
  const [roommateGender, setRoommateGender] = useState<RoommateGender>(me?.roommateGender ?? 'ANY');
  const [bio, setBio] = useState(me?.bio ?? '');
  const [photoUrl, setPhotoUrl] = useState<string | null>(me?.photoUrl ?? null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const ageNum = Number(age);
  const valid = name.trim().length > 0 && ageNum >= 16 && ageNum <= 60 && gender !== null;

  const pickPhoto = async () => {
    try {
      const url = await pickAndUploadImage([1, 1]);
      if (url) setPhotoUrl(url);
    } catch (e) {
      setError(errorText(t, e));
    }
  };

  const save = async () => {
    if (!gender) return;
    setBusy(true);
    setError(null);
    try {
      const updated = await api.updateBasics({
        name: name.trim(), age: ageNum, gender, roommateGender, bio: bio.trim() || null, photoUrl,
      });
      // In onboarding the navigator drops this screen once basics exist and shows Lifestyle.
      if (!onboarding) navigation.goBack();
      setMe(updated);
    } catch (e) {
      setError(errorText(t, e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen>
      <Muted style={{ marginBottom: space(4) }}>{t('basics.subtitle')}</Muted>
      {me && <Badge label={`${t('common.verifiedStudent')} · ${me.university}`} icon="shield-checkmark" />}

      <View style={{ flexDirection: 'row', alignItems: 'center', marginVertical: space(5), gap: space(4) }}>
        <Pressable onPress={pickPhoto} accessibilityRole="button" accessibilityLabel={t('basics.addPhoto')}>
          <Avatar name={name || '?'} photoUrl={photoUrl} size={72} />
        </Pressable>
        <Button title={t('basics.addPhoto')} variant="secondary" icon="camera" onPress={pickPhoto} />
      </View>

      <Field label={t('basics.name')} value={name} onChangeText={setName} maxLength={40} autoComplete="given-name" />
      <Field label={t('basics.age')} value={age} onChangeText={(v) => setAge(v.replace(/\D/g, '').slice(0, 2))}
        keyboardType="number-pad" />

      <Label>{t('basics.gender')}</Label>
      <OptionGroup options={GENDERS} value={gender} onChange={setGender} labelOf={(g) => t(`enum.gender.${g}`)} />
      <View style={{ height: space(4) }} />

      <Label>{t('basics.roommateGender')}</Label>
      <OptionGroup options={ROOMMATE_GENDERS} value={roommateGender} onChange={setRoommateGender}
        labelOf={(g) => t(`enum.roommateGender.${g}`)} />
      <View style={{ height: space(4) }} />

      <Field label={t('basics.bio')} value={bio} onChangeText={setBio} placeholder={t('basics.bioPlaceholder')}
        multiline maxLength={500} />

      {error && <ErrorBox message={error} />}
      <Button title={onboarding ? t('common.continue') : t('common.save')} onPress={save} loading={busy}
        disabled={!valid} />
      <View style={{ height: space(8) }} />
      <Muted style={{ color: colors.muted, textAlign: 'center' }}>{me?.email}</Muted>
    </Screen>
  );
}
