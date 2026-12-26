import React, { forwardRef, useState } from 'react';
import { StyleSheet, Text, TextInput, TextInputProps, TextStyle, View } from 'react-native';

import { AppIcon, AppIcons, AppRadius, AppSize, AppSpace, colors, text } from '../../theme';
import { IconButton } from './Buttons';

/** The label above a form field. */
export function FieldLabel({ children }: { children: string }) {
  return <Text style={[text.titleSmall, { marginBottom: AppSpace.x2 }]}>{children}</Text>;
}

/** A form error under a field or at the end of a step: icon plus text, never red alone. */
export function InlineError({ children }: { children: string }) {
  const Icon = AppIcons.error;
  return (
    <View style={styles.errorRow} accessibilityLiveRegion="polite">
      <Icon size={AppSize.iconSm + 2} color={colors.emergency} style={{ marginTop: 1 }} />
      <Text style={[text.bodyMedium, styles.errorText]}>{children}</Text>
    </View>
  );
}

export type AppTextFieldProps = Omit<TextInputProps, 'style' | 'onChange'> & {
  label?: string;
  icon?: AppIcon;
  /** Shows a clear button while there is text. */
  clearable?: boolean;
  onCleared?: () => void;
  errorText?: string | null;
  helperText?: string;
  /** Overrides the text style, e.g. spaced digits for a code. */
  inputStyle?: TextStyle;
  suffix?: React.ReactNode;
  enabled?: boolean;
  multiline?: boolean;
  minLines?: number;
};

/**
 * A soft filled text field with no border until focused. Optional label
 * above, optional leading icon, and a clear button when `clearable`.
 */
export const AppTextField = forwardRef<TextInput, AppTextFieldProps>(function AppTextField(
  { label, icon: Icon, clearable, onCleared, errorText, helperText, inputStyle, suffix, enabled = true, multiline, minLines, value, onChangeText, maxLength, ...rest },
  ref,
) {
  const [focused, setFocused] = useState(false);
  const borderColor = errorText ? colors.emergency : focused ? colors.primaryInk : colors.cardBorder;
  const showClear = clearable && (value?.length ?? 0) > 0;
  const showCounter = maxLength != null && maxLength >= 50 && (value?.length ?? 0) >= maxLength * 0.8;
  const minHeight = multiline ? Math.max(AppSize.field, (minLines ?? 3) * 22 + 2 * AppSpace.x4) : AppSize.field;

  return (
    <View>
      {label ? <FieldLabel>{label}</FieldLabel> : null}
      <View
        style={[
          styles.field,
          { borderColor, minHeight, backgroundColor: enabled ? colors.surfaceMuted : colors.surfacePressed },
          multiline ? styles.fieldMultiline : null,
        ]}>
        {Icon ? <Icon size={AppSize.icon} color={colors.textTertiary} style={styles.leading} /> : null}
        <TextInput
          ref={ref}
          {...rest}
          value={value}
          onChangeText={onChangeText}
          maxLength={maxLength}
          editable={enabled}
          multiline={multiline}
          textAlignVertical={multiline ? 'top' : 'center'}
          placeholderTextColor={colors.textTertiary}
          selectionColor={colors.primary}
          cursorColor={colors.primary}
          onFocus={(e) => {
            setFocused(true);
            rest.onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            rest.onBlur?.(e);
          }}
          style={[text.bodyLarge, styles.input, Icon ? null : { paddingLeft: AppSpace.x4 }, inputStyle]}
        />
        {suffix ??
          (showClear ? (
            <IconButton
              icon={AppIcons.close}
              size={AppSize.icon}
              color={colors.textTertiary}
              label="Clear"
              onPress={() => {
                onChangeText?.('');
                onCleared?.();
              }}
            />
          ) : null)}
      </View>
      {errorText ? (
        <Text style={[text.bodySmall, styles.helper, { color: colors.emergency }]}>{errorText}</Text>
      ) : helperText ? (
        <Text style={[text.bodySmall, styles.helper]}>{helperText}</Text>
      ) : null}
      {showCounter ? (
        <Text style={[text.bodySmall, styles.counter]}>
          {value?.length ?? 0}/{maxLength}
        </Text>
      ) : null}
    </View>
  );
});

const styles = StyleSheet.create({
  errorRow: { flexDirection: 'row', alignItems: 'flex-start', paddingTop: AppSpace.x3 },
  errorText: { color: colors.emergency, marginLeft: AppSpace.x2, flex: 1 },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: AppRadius.control,
    borderWidth: 1,
  },
  fieldMultiline: { alignItems: 'flex-start' },
  leading: { marginLeft: AppSpace.x4, marginRight: AppSpace.x3 },
  input: {
    flex: 1,
    paddingRight: AppSpace.x4,
    paddingVertical: AppSpace.x3,
    minHeight: AppSize.field - 3,
  },
  helper: { color: colors.textTertiary, marginTop: AppSpace.x1, marginHorizontal: AppSpace.x3 },
  counter: { color: colors.textTertiary, marginTop: AppSpace.x1, textAlign: 'right' },
});
