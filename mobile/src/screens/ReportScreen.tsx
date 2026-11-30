import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { api } from '../api/client';
import type { ReportReason } from '../api/types';
import { Button, ErrorBox, Field, Label, Muted, OptionGroup, Screen } from '../components/ui';
import { errorText, useI18n } from '../i18n';
import type { ScreenProps } from '../navigation/types';
import { colors, font, space } from '../theme';

const REASONS: ReportReason[] = ['FAKE_PROFILE', 'FAKE_LISTING', 'SCAM', 'HARASSMENT', 'UNSAFE', 'OTHER'];

export default function ReportScreen({ navigation, route }: ScreenProps<'Report'>) {
  const { t } = useI18n();
  const { userId, listingId, name } = route.params;
  const [reason, setReason] = useState<ReportReason | null>(null);
  const [comment, setComment] = useState('');
  const [alsoBlock, setAlsoBlock] = useState(false);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    if (!reason) return;
    setBusy(true);
    setError(null);
    try {
      await api.report({ userId, listingId, reason, comment: comment.trim() || undefined });
      if (alsoBlock && userId) await api.block(userId);
      setSent(true);
    } catch (e) {
      setError(errorText(t, e));
    } finally {
      setBusy(false);
    }
  };

  if (sent) {
    return (
      <Screen>
        <View style={{ alignItems: 'center', marginTop: space(10) }}>
          <Ionicons name="checkmark-circle" size={64} color={colors.teal} />
          <Text style={{ fontFamily: font.regular, fontSize: 17, color: colors.text, textAlign: 'center', marginVertical: space(5) }}>
            {t('report.sent')}
          </Text>
          <Button title={t('common.done')} onPress={() => (alsoBlock ? navigation.popToTop() : navigation.goBack())} />
        </View>
      </Screen>
    );
  }

  return (
    <Screen>
      {name ? <Muted style={{ marginBottom: space(4) }}>{name}</Muted> : null}
      <Label>{t('report.reason')}</Label>
      <OptionGroup options={REASONS} value={reason} onChange={setReason} labelOf={(r) => t(`enum.reportReason.${r}`)} />
      <View style={{ height: space(5) }} />
      <Field label={t('report.comment')} value={comment} onChangeText={setComment} multiline maxLength={1000} />
      {userId ? (
        <Pressable onPress={() => setAlsoBlock(!alsoBlock)} accessibilityRole="checkbox"
          accessibilityState={{ checked: alsoBlock }}
          style={{ flexDirection: 'row', alignItems: 'center', gap: space(3), marginBottom: space(5) }}>
          <Ionicons name={alsoBlock ? 'checkbox' : 'square-outline'} size={24} color={colors.purple} />
          <Text style={{ color: colors.text, flex: 1 }}>{t('report.blockToo')}</Text>
        </Pressable>
      ) : null}
      {error && <ErrorBox message={error} />}
      <Button title={t('report.send')} variant="danger" onPress={submit} loading={busy} disabled={!reason} />
    </Screen>
  );
}
