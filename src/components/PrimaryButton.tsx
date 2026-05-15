import React from "react";
import { Pressable, StyleSheet, Text, ViewStyle } from "react-native";

import { useTheme } from "../utils/theme";

export function PrimaryButton(props: {
  title: string;
  onPress: () => void;
  variant?: "primary" | "danger" | "success" | "ghost";
  style?: ViewStyle;
  disabled?: boolean;
  size?: "md" | "sm";
}) {
  const { title, onPress, variant = "primary", style, disabled, size = "md" } = props;
  const theme = useTheme();
  const palette = getPalette(theme, variant);
  const height = size === "sm" ? 40 : 52;

  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        {
          height,
          borderRadius: theme.radius.md,
          backgroundColor: palette.bg,
          borderColor: palette.border,
          opacity: disabled ? 0.5 : pressed ? 0.85 : 1,
        },
        style,
      ]}
    >
      <Text style={[styles.text, { color: palette.text, fontSize: size === "sm" ? 13 : 15 }]} numberOfLines={1}>
        {title}
      </Text>
    </Pressable>
  );
}

function getPalette(
  theme: ReturnType<typeof useTheme>,
  variant: "primary" | "danger" | "success" | "ghost"
) {
  switch (variant) {
    case "danger":
      return {
        bg: theme.isDark ? "rgba(239,154,154,0.10)" : "rgba(229,115,115,0.12)",
        text: theme.colors.danger,
        border: theme.isDark ? "rgba(239,154,154,0.35)" : "rgba(229,115,115,0.35)",
      };
    case "success":
      return {
        bg: theme.isDark ? "rgba(165,214,167,0.10)" : "rgba(102,187,106,0.12)",
        text: theme.colors.success,
        border: theme.isDark ? "rgba(165,214,167,0.35)" : "rgba(102,187,106,0.35)",
      };
    case "ghost":
      return { bg: theme.colors.surface, text: theme.colors.text, border: theme.colors.border };
    default:
      return { bg: theme.colors.primary, text: theme.isDark ? "#101010" : "#FFFFFF", border: theme.colors.primary };
  }
}

const styles = StyleSheet.create({
  base: {
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 14,
  },
  text: {
    fontWeight: "800",
    letterSpacing: 0.2,
  },
});

