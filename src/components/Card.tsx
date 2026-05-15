import React from "react";
import { Platform, StyleSheet, View, ViewProps } from "react-native";

import { useTheme } from "../utils/theme";

export function Card(props: ViewProps) {
  const theme = useTheme();
  return (
    <View
      {...props}
      style={[
        styles.card,
        {
          borderRadius: theme.radius.lg,
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
          padding: theme.spacing.md,
          shadowColor: theme.colors.shadow,
        },
        props.style,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    ...Platform.select({
      ios: {
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 1,
        shadowRadius: 16,
      },
      android: { elevation: 1 },
      default: {},
    }),
  },
});

