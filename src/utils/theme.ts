import { useColorScheme } from "react-native";

import { useSettings } from "../context/SettingsContext";

export type Theme = {
  isDark: boolean;
  colors: {
    background: string;
    surface: string;
    primary: string;
    text: string;
    subtext: string;
    border: string;
    danger: string;
    success: string;
    shadow: string;
  };
  radius: {
    sm: number;
    md: number;
    lg: number;
    pill: number;
  };
  spacing: {
    xs: number;
    sm: number;
    md: number;
    lg: number;
    xl: number;
  };
};

export const LightTheme: Theme = {
  isDark: false,
  colors: {
    background: "#FBFBFC",
    surface: "#FFFFFF",
    primary: "#4DB6AC",
    text: "#424242",
    subtext: "#757575",
    border: "#EEEEEE",
    danger: "#E57373",
    success: "#66BB6A",
    shadow: "rgba(0,0,0,0.08)",
  },
  radius: { sm: 10, md: 12, lg: 16, pill: 999 },
  spacing: { xs: 6, sm: 10, md: 14, lg: 18, xl: 24 },
};

export const DarkTheme: Theme = {
  isDark: true,
  colors: {
    background: "#121212",
    surface: "#1E1E1E",
    primary: "#80CBC4",
    text: "#E0E0E0",
    subtext: "#9E9E9E",
    border: "#333333",
    danger: "#EF9A9A",
    success: "#A5D6A7",
    shadow: "rgba(0,0,0,0.35)",
  },
  radius: { sm: 10, md: 12, lg: 16, pill: 999 },
  spacing: { xs: 6, sm: 10, md: 14, lg: 18, xl: 24 },
};

export function useTheme(): Theme {
  const scheme = useColorScheme();
  const { themeMode, primaryColor } = useSettings();

  const resolved = themeMode === "system" ? scheme : themeMode;
  const base = resolved === "dark" ? DarkTheme : LightTheme;
  const primary = (primaryColor || base.colors.primary).trim();
  return {
    ...base,
    colors: {
      ...base.colors,
      primary,
    },
  };
}

