import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import {
  ActivityIndicator, Image, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, TextInputProps, TextStyle, View,
  ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { fileUrl } from '../config';
import { colors, font, radius, space, type } from '../theme';

type IconName = keyof typeof Ionicons.glyphMap;

export function Screen({ children, scroll = true, padded = true, bg = colors.bg }: {
  children: React.ReactNode; scroll?: boolean; padded?: boolean; bg?: string;
}) {
  const inner = <View style={padded ? styles.padded : undefined}>{children}</View>;
  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: bg }]} edges={['left', 'right', 'bottom']}>
      {scroll ? <ScrollView keyboardShouldPersistTaps="handled">{inner}</ScrollView> : inner}
    </SafeAreaView>
  );
}

/** The RoomFit house: coral roof over a purple tile with two people, as on the slides. */
export function Logo({ size = 40, withName, dark }: { size?: number; withName?: boolean; dark?: boolean }) {
  const roof = size * 0.5;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center' }} accessibilityLabel="RoomFit">
      <View style={{ width: size, alignItems: 'center' }}>
        <View style={{
          width: 0, height: 0, borderLeftWidth: roof, borderRightWidth: roof, borderBottomWidth: size * 0.3,
          borderLeftColor: 'transparent', borderRightColor: 'transparent', borderBottomColor: colors.coral,
        }} />
        <View style={{
          width: size * 0.78, height: size * 0.6, backgroundColor: colors.purple, borderRadius: size * 0.12,
          marginTop: -1, alignItems: 'center', justifyContent: 'center',
        }}>
          <Ionicons name="people" size={size * 0.42} color={colors.white} />
        </View>
      </View>
      {withName && (
        <Text style={{ fontFamily: font.extrabold, fontSize: size * 0.62, color: dark ? colors.white : colors.navy, marginLeft: size * 0.25 }}>
          RoomFit
        </Text>
      )}
    </View>
  );
}

export function Title({ children, style }: { children: React.ReactNode; style?: TextStyle }) {
  return <Text style={[type.h1, { marginBottom: space(2) }, style]} accessibilityRole="header">{children}</Text>;
}

export function Muted({ children, style }: { children: React.ReactNode; style?: TextStyle | TextStyle[] }) {
  return <Text style={[type.body, { color: colors.muted }, style]}>{children}</Text>;
}

export function Label({ children }: { children: React.ReactNode }) {
  return <Text style={[type.label, { marginBottom: space(2) }]}>{children}</Text>;
}

/** Lavender label with purple caps, like "PROBLEM" at the top of each slide. */
export function Tag({ label, style }: { label: string; style?: ViewStyle }) {
  return (
    <View style={[styles.tag, style]}>
      <Text style={[type.eyebrow, { color: colors.purple }]}>{label}</Text>
    </View>
  );
}

/** Solid pill with white text, like "verified student" or "SOLUTION" on the slides. */
export function Badge({ label, color = colors.tealDark, textColor = colors.white, icon, caps }: {
  label: string; color?: string; textColor?: string; icon?: IconName; caps?: boolean;
}) {
  return (
    <View style={[styles.badge, { backgroundColor: color }]}>
      {icon && <Ionicons name={icon} size={13} color={textColor} style={{ marginRight: 4 }} />}
      <Text style={[caps ? type.eyebrow : styles.badgeText, { color: textColor }]} numberOfLines={1}>{label}</Text>
    </View>
  );
}

/** Dark bar for the key line of a screen, like the formula bars on the slides. */
export function DarkBar({ children, icon }: { children: React.ReactNode; icon?: IconName }) {
  return (
    <View style={styles.darkBar}>
      {icon && <Ionicons name={icon} size={18} color={colors.yellow} />}
      <Text style={[type.bodyMedium, { color: colors.white, flex: 1, fontSize: 14, lineHeight: 20 }]}>{children}</Text>
    </View>
  );
}

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'light';

export function Button({ title, onPress, variant = 'primary', loading, disabled, icon, style, size = 'md' }: {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  loading?: boolean;
  disabled?: boolean;
  icon?: IconName;
  style?: ViewStyle;
  size?: 'md' | 'lg';
}) {
  const isDisabled = disabled || loading;
  const fg = {
    primary: colors.white, danger: colors.white, secondary: colors.navy, ghost: colors.purple, light: colors.navy,
  }[variant];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!isDisabled }}
      onPress={onPress}
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.button,
        size === 'lg' && { minHeight: 56 },
        styles[variant],
        pressed && { opacity: 0.85, transform: [{ scale: 0.98 }] },
        isDisabled && { opacity: 0.45 },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={fg} />
      ) : (
        <View style={styles.row}>
          {icon && <Ionicons name={icon} size={19} color={fg} style={{ marginRight: 8 }} />}
          <Text style={[styles.buttonText, { color: fg }]} numberOfLines={1}>{title}</Text>
        </View>
      )}
    </Pressable>
  );
}

export function Field({ label, hint, ...props }: TextInputProps & { label?: string; hint?: string }) {
  const [focused, setFocused] = React.useState(false);
  return (
    <View style={{ marginBottom: space(4) }}>
      {label && <Label>{label}</Label>}
      <TextInput
        placeholderTextColor="#8A86A6"
        accessibilityLabel={label}
        {...props}
        onFocus={(e) => { setFocused(true); props.onFocus?.(e); }}
        onBlur={(e) => { setFocused(false); props.onBlur?.(e); }}
        style={[
          styles.input,
          focused && { borderColor: colors.purple, backgroundColor: colors.white },
          props.multiline && { minHeight: 104, textAlignVertical: 'top' },
          props.style,
        ]}
      />
      {hint && <Text style={[type.small, { marginTop: space(1) }]}>{hint}</Text>}
    </View>
  );
}

export function Chip({ label, selected, onPress, icon }: {
  label: string; selected?: boolean; onPress?: () => void; icon?: IconName;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: !!selected }}
      onPress={onPress}
      style={({ pressed }) => [styles.chip, selected && styles.chipSelected, pressed && { opacity: 0.8 }]}
    >
      {selected && !icon && <Ionicons name="checkmark" size={15} color={colors.white} style={{ marginRight: 4 }} />}
      {icon && <Ionicons name={icon} size={15} color={selected ? colors.white : colors.purple} style={{ marginRight: 4 }} />}
      <Text style={[styles.chipText, selected && { color: colors.white }]}>{label}</Text>
    </Pressable>
  );
}

/** Single choice from a list of enum values. */
export function OptionGroup<T extends string>({ options, value, onChange, labelOf }: {
  options: readonly T[]; value: T | null | undefined; onChange: (v: T) => void; labelOf: (v: T) => string;
}) {
  return (
    <View style={styles.wrap}>
      {options.map((o) => (
        <Chip key={o} label={labelOf(o)} selected={value === o} onPress={() => onChange(o)} />
      ))}
    </View>
  );
}

/** Multiple choice. */
export function MultiOptionGroup<T extends string>({ options, values, onChange, labelOf }: {
  options: readonly T[]; values: T[]; onChange: (v: T[]) => void; labelOf: (v: T) => string;
}) {
  return (
    <View style={styles.wrap}>
      {options.map((o) => {
        const on = values.includes(o);
        return (
          <Chip key={o} label={labelOf(o)} selected={on}
            onPress={() => onChange(on ? values.filter((v) => v !== o) : [...values, o])} />
        );
      })}
    </View>
  );
}

export function Card({ children, style, tone = 'lavender' }: {
  children: React.ReactNode; style?: ViewStyle | ViewStyle[]; tone?: 'lavender' | 'white';
}) {
  return <View style={[styles.card, tone === 'white' && styles.cardWhite, style]}>{children}</View>;
}

const AVATAR_COLORS = [colors.purple, colors.tealDark, colors.coralDark, colors.navy];

export function Avatar({ name, photoUrl, size = 48 }: { name?: string | null; photoUrl?: string | null; size?: number }) {
  const uri = fileUrl(photoUrl);
  if (uri) {
    return <Image source={{ uri }} style={{ width: size, height: size, borderRadius: size / 2 }} accessibilityIgnoresInvertColors />;
  }
  const n = (name ?? '?').trim();
  const bg = AVATAR_COLORS[[...n].reduce((a, c) => a + c.charCodeAt(0), 0) % AVATAR_COLORS.length];
  return (
    <View style={[styles.avatar, { width: size, height: size, borderRadius: size / 2, backgroundColor: bg }]}>
      <Text style={{ color: colors.white, fontFamily: font.bold, fontSize: size * 0.4 }}>
        {n.charAt(0).toUpperCase() || '?'}
      </Text>
    </View>
  );
}

export function Loading() {
  return (
    <View style={[styles.center, { backgroundColor: colors.bg }]}>
      <ActivityIndicator size="large" color={colors.purple} />
    </View>
  );
}

export function ErrorBox({ message, onRetry, retryLabel }: { message: string; onRetry?: () => void; retryLabel?: string }) {
  return (
    <View style={styles.errorBox} accessibilityRole="alert">
      <Ionicons name="alert-circle" size={18} color={colors.coralDark} />
      <View style={{ flex: 1 }}>
        <Text style={[type.body, { color: colors.coralDark, fontSize: 14 }]}>{message}</Text>
        {onRetry && (
          <Pressable onPress={onRetry} accessibilityRole="button" style={{ marginTop: space(1) }}>
            <Text style={[type.label, { color: colors.purple, fontSize: 14 }]}>{retryLabel ?? 'Retry'}</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

export function Empty({ icon, title, hint, action }: {
  icon: IconName; title: string; hint?: string; action?: React.ReactNode;
}) {
  return (
    <View style={[styles.center, { padding: space(8) }]}>
      <View style={styles.emptyIcon}>
        <Ionicons name={icon} size={36} color={colors.purple} />
      </View>
      <Text style={[type.h2, { textAlign: 'center', marginTop: space(4) }]}>{title}</Text>
      {hint && <Muted style={{ textAlign: 'center', marginTop: space(2) }}>{hint}</Muted>}
      {action && <View style={{ marginTop: space(5), alignSelf: 'stretch' }}>{action}</View>}
    </View>
  );
}

export const styles = StyleSheet.create({
  screen: { flex: 1 },
  padded: { padding: space(5) },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center' },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: space(2) },
  tag: {
    alignSelf: 'flex-start', backgroundColor: colors.lavender, borderRadius: radius.pill,
    paddingHorizontal: space(3), paddingVertical: space(1) + 2,
  },
  button: {
    minHeight: 50, borderRadius: radius.pill, paddingHorizontal: space(6),
    alignItems: 'center', justifyContent: 'center',
  },
  primary: { backgroundColor: colors.purple },
  secondary: { backgroundColor: colors.white, borderWidth: 1.5, borderColor: colors.lavenderDeep },
  light: { backgroundColor: colors.white },
  ghost: { backgroundColor: 'transparent' },
  danger: { backgroundColor: colors.danger },
  buttonText: { fontFamily: font.bold, fontSize: 16 },
  input: {
    backgroundColor: colors.lavender, borderWidth: 1.5, borderColor: colors.lavender, borderRadius: radius.md,
    paddingHorizontal: space(4), paddingVertical: space(3) + 2, fontSize: 16, color: colors.text,
    fontFamily: font.regular,
  },
  chip: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: space(4), paddingVertical: space(2) + 2, borderRadius: radius.pill,
    backgroundColor: colors.lavender, minHeight: 42,
  },
  chipSelected: { backgroundColor: colors.purple },
  chipText: { color: colors.navy, fontSize: 14, fontFamily: font.semibold },
  card: { backgroundColor: colors.card, borderRadius: radius.lg, padding: space(5), marginBottom: space(4) },
  cardWhite: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border },
  badge: {
    flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start',
    paddingHorizontal: space(3), paddingVertical: 4, borderRadius: radius.pill,
  },
  badgeText: { fontSize: 13, fontFamily: font.semibold },
  darkBar: {
    flexDirection: 'row', alignItems: 'center', gap: space(3), backgroundColor: colors.navy,
    borderRadius: radius.md, paddingHorizontal: space(4), paddingVertical: space(3),
  },
  avatar: { alignItems: 'center', justifyContent: 'center' },
  errorBox: {
    flexDirection: 'row', gap: space(2), backgroundColor: '#FDECEA', borderRadius: radius.md,
    padding: space(3), marginBottom: space(4),
  },
  emptyIcon: {
    width: 80, height: 80, borderRadius: 40, backgroundColor: colors.lavender,
    alignItems: 'center', justifyContent: 'center',
  },
});

/** In-app confirmation dialog: works the same on iOS, Android and web (Alert.alert is a no-op on web). */
export function ConfirmModal({ visible, title, message, confirmLabel, cancelLabel, onConfirm, onCancel, busy, icon = 'warning' }: {
  visible: boolean;
  title: string;
  message?: string;
  confirmLabel: string;
  cancelLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
  busy?: boolean;
  icon?: IconName;
}) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <View style={modal.backdrop}>
        <View style={modal.box} accessibilityRole="alert">
          <View style={modal.icon}>
            <Ionicons name={icon} size={28} color={colors.coralDark} />
          </View>
          <Text style={[type.h2, { textAlign: 'center', marginTop: space(3) }]}>{title}</Text>
          {message ? <Muted style={{ textAlign: 'center', marginTop: space(2) }}>{message}</Muted> : null}
          <Button title={confirmLabel} variant="danger" onPress={onConfirm} loading={busy} style={{ marginTop: space(5) }} />
          <Button title={cancelLabel} variant="secondary" onPress={onCancel} style={{ marginTop: space(2) }} />
        </View>
      </View>
    </Modal>
  );
}

const modal = StyleSheet.create({
  backdrop: {
    flex: 1, backgroundColor: 'rgba(31,27,58,0.55)', alignItems: 'center', justifyContent: 'center', padding: space(6),
  },
  box: { backgroundColor: colors.white, borderRadius: 24, padding: space(6), width: '100%', maxWidth: 380 },
  icon: {
    width: 56, height: 56, borderRadius: 28, backgroundColor: '#FDECEA', alignSelf: 'center',
    alignItems: 'center', justifyContent: 'center',
  },
});
