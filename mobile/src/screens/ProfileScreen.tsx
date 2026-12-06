import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { api } from '../api/client';
import { useAuth } from '../auth/AuthContext';
import { Avatar, Badge, Button, Card, Chip, ConfirmModal, ErrorBox, Label, Muted, Screen } from '../components/ui';
import { errorText, LANGS, useI18n } from '../i18n';
import type { RootStackParamList } from '../navigation/types';
import { colors, font, space } from '../theme';

function Row({ icon, label, onPress }: { icon: keyof typeof Ionicons.glyphMap; label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [s.row, pressed && { opacity: 0.7 }]} accessibilityRole="button">
      <Ionicons name={icon} size={22} color={colors.purple} />
      <Text style={s.rowText}>{label}</Text>
      <Ionicons name="chevron-forward" size={18} color={colors.muted} />
    </Pressable>
  );
}

export default function ProfileScreen() {
  const { t, lang, setLang } = useI18n();
  const { me, signOut } = useAuth();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  if (!me) return null;

  const deleteAccount = async () => {
    setDeleting(true);
    try {
      await api.deleteAccount();
      await signOut();
    } catch (e) {
      setConfirmDelete(false);
      setError(errorText(t, e));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Screen>
      <View style={s.header}>
        <Avatar name={me.name} photoUrl={me.photoUrl} size={72} />
        <View style={{ marginLeft: space(4), flex: 1 }}>
          <Text style={s.name}>{me.name}{me.age ? `, ${me.age}` : ''}</Text>
          <Badge label={`${t('common.verifiedStudent')} · ${me.university}`} icon="shield-checkmark" />
          <Muted style={{ marginTop: 4 }}>{me.email}</Muted>
        </View>
      </View>

      <Card>
        <Row icon="person-outline" label={t('profile.editBasics')} onPress={() => navigation.navigate('Basics', { mode: 'edit' })} />
        <Row icon="options-outline" label={t('profile.editLifestyle')} onPress={() => navigation.navigate('Lifestyle', { mode: 'edit' })} />
        <Row icon="home-outline" label={t('profile.myListings')} onPress={() => navigation.navigate('MyListings')} />
        <Row icon="ban-outline" label={t('profile.blocked')} onPress={() => navigation.navigate('Blocked')} />
      </Card>

      <Label>{t('profile.language')}</Label>
      <View style={{ flexDirection: 'row', gap: space(2), marginBottom: space(5) }}>
        {LANGS.map((l) => (
          <Chip key={l.code} label={l.label} selected={lang === l.code} onPress={() => setLang(l.code)} />
        ))}
      </View>

      <View style={s.privacy}>
        <Ionicons name="lock-closed" size={16} color={colors.purple} />
        <Text style={s.privacyText}>{t('profile.privacy')}</Text>
      </View>

      <Button title={t('profile.signOut')} variant="secondary" onPress={signOut} style={{ marginBottom: space(3) }} />
      {error && <ErrorBox message={error} />}
      <Button title={t('profile.deleteAccount')} variant="ghost" icon="trash-outline" onPress={() => setConfirmDelete(true)} />

      <ConfirmModal
        visible={confirmDelete}
        icon="trash-outline"
        title={t('profile.deleteAccount')}
        message={t('profile.deleteConfirm')}
        confirmLabel={t('common.delete')}
        cancelLabel={t('common.cancel')}
        busy={deleting}
        onConfirm={deleteAccount}
        onCancel={() => setConfirmDelete(false)}
      />
    </Screen>
  );
}

const s = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: space(5) },
  name: { fontSize: 22, fontFamily: font.extrabold, color: colors.text, marginBottom: 4 },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: space(3), gap: space(3) },
  rowText: { fontFamily: font.medium, flex: 1, fontSize: 16, color: colors.text },
  privacy: {
    flexDirection: 'row', gap: space(2), backgroundColor: colors.lavender, borderRadius: 12,
    padding: space(3), marginBottom: space(5),
  },
  privacyText: { fontFamily: font.regular, flex: 1, color: colors.navy, fontSize: 13, lineHeight: 18 },
});
