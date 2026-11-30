import React, { useState } from 'react';
import { api } from '../api/client';
import { useAuth } from '../auth/AuthContext';
import { Badge, Button, ErrorBox, Field, Muted, Screen, Title } from '../components/ui';
import { errorText, useI18n } from '../i18n';
import type { ScreenProps } from '../navigation/types';
import { colors, space } from '../theme';

export default function CodeScreen({ navigation, route }: ScreenProps<'Code'>) {
  const { t } = useI18n();
  const { signIn } = useAuth();
  const { email, consent } = route.params;
  const [devCode, setDevCode] = useState(route.params.devCode ?? null);
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const verify = async () => {
    setBusy(true);
    setError(null);
    try {
      const res = await api.verify(email, code, consent);
      await signIn(res.token, res.user); // the navigator switches to onboarding or main
    } catch (e) {
      setError(errorText(t, e));
      setBusy(false);
    }
  };

  const resend = async () => {
    setError(null);
    try {
      const res = await api.requestCode(email);
      setDevCode(res.devCode);
    } catch (e) {
      setError(errorText(t, e));
    }
  };

  return (
    <Screen>
      <Title>{t('auth.codeTitle')}</Title>
      <Muted style={{ marginBottom: space(4) }}>{t('auth.codeSentTo', { email })}</Muted>
      {devCode && (
        <Badge label={t('auth.devCode', { code: devCode })} color={colors.purple} icon="information-circle" />
      )}
      <Field
        value={code}
        onChangeText={(v) => setCode(v.replace(/\D/g, '').slice(0, 6))}
        placeholder="000000"
        keyboardType="number-pad"
        autoComplete="one-time-code"
        textContentType="oneTimeCode"
        style={{ fontSize: 28, letterSpacing: 8, textAlign: 'center', marginTop: space(4) }}
        onSubmitEditing={verify}
      />
      {error && <ErrorBox message={error} />}
      <Button title={t('auth.verify')} onPress={verify} loading={busy} disabled={code.length !== 6} />
      <Button title={t('auth.resend')} variant="ghost" onPress={resend} style={{ marginTop: space(2) }} />
      <Button title={t('auth.changeEmail')} variant="ghost" onPress={() => navigation.goBack()} />
    </Screen>
  );
}
