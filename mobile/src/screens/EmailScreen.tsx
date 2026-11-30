import React, { useState } from 'react';
import { api } from '../api/client';
import { Button, ErrorBox, Field, Muted, Screen, Title } from '../components/ui';
import { errorText, useI18n } from '../i18n';
import type { ScreenProps } from '../navigation/types';
import { space } from '../theme';

export default function EmailScreen({ navigation, route }: ScreenProps<'Email'>) {
  const { t } = useI18n();
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    setBusy(true);
    setError(null);
    try {
      const clean = email.trim().toLowerCase();
      const res = await api.requestCode(clean);
      navigation.navigate('Code', { email: clean, consent: route.params.consent, devCode: res.devCode });
    } catch (e) {
      setError(errorText(t, e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen>
      <Title>{t('auth.emailTitle')}</Title>
      <Muted style={{ marginBottom: space(5) }}>{t('auth.emailHint')}</Muted>
      {error && <ErrorBox message={error} />}
      <Field
        value={email}
        onChangeText={setEmail}
        placeholder={t('auth.emailPlaceholder')}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        autoCorrect={false}
        onSubmitEditing={submit}
        returnKeyType="send"
      />
      <Button title={t('auth.sendCode')} onPress={submit} loading={busy} disabled={!email.includes('@')} />
    </Screen>
  );
}
