import React from "react";
import { StyleSheet, View } from "react-native";

import { useTheme } from "../utils/theme";

export function ProgressBar({ progress, height = 8 }: { progress: number; height?: number }) {
  const theme = useTheme();
  const pct = Math.max(0, Math.min(1, progress));
  return (
    <View
      style={[
        styles.track,
        {
          height,
          borderRadius: theme.radius.pill,
          backgroundColor: theme.isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)",
        },
      ]}
    >
      <View
        style={[
          styles.fill,
          { width: `${pct * 100}%`, borderRadius: theme.radius.pill, backgroundColor: theme.colors.primary },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    overflow: "hidden",
  },
  fill: {
    height: "100%",
  },
});

