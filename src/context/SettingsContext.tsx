import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";

type ThemeMode = "system" | "light" | "dark";
type GroupSelectorMode = "chips" | "dropdown";

export type SettingsState = {
  themeMode: ThemeMode;
  countdownTitle: string;
  countdownTargetISO: string; // YYYY-MM-DD
  groupSelectorMode: GroupSelectorMode;
  primaryColor: string; // hex, e.g. #4DB6AC
};

type SettingsActions = {
  setThemeMode: (mode: ThemeMode) => void;
  setCountdownTitle: (title: string) => void;
  setCountdownTargetISO: (isoDate: string) => void;
  setGroupSelectorMode: (mode: GroupSelectorMode) => void;
  setPrimaryColor: (hex: string) => void;
  resetSettings: () => void;
};

type SettingsContextValue = SettingsState & SettingsActions;

const STORAGE_KEY = "kotozen:settings:v1";

const DEFAULTS: SettingsState = {
  themeMode: "system",
  countdownTitle: "JLPT Countdown",
  countdownTargetISO: "2026-07-01",
  groupSelectorMode: "chips",
  primaryColor: "#4DB6AC",
};

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<SettingsState>(DEFAULTS);
  const didHydrateRef = useRef(false);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (!mounted) return;
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<SettingsState>;
          setState((prev) => ({ ...prev, ...sanitize(parsed) }));
        }
      } finally {
        if (mounted) didHydrateRef.current = true;
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!didHydrateRef.current) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state)).catch(() => {});
  }, [state]);

  const value = useMemo<SettingsContextValue>(
    () => ({
      ...state,
      setThemeMode: (themeMode) => setState((s) => ({ ...s, themeMode })),
      setCountdownTitle: (countdownTitle) => setState((s) => ({ ...s, countdownTitle })),
      setCountdownTargetISO: (countdownTargetISO) => setState((s) => ({ ...s, countdownTargetISO })),
      setGroupSelectorMode: (groupSelectorMode) => setState((s) => ({ ...s, groupSelectorMode })),
      setPrimaryColor: (primaryColor) => setState((s) => ({ ...s, primaryColor })),
      resetSettings: () => setState(DEFAULTS),
    }),
    [state]
  );

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error("useSettings must be used within SettingsProvider");
  return ctx;
}

function sanitize(input: Partial<SettingsState>): Partial<SettingsState> {
  const out: Partial<SettingsState> = {};
  if (input.themeMode === "system" || input.themeMode === "light" || input.themeMode === "dark") out.themeMode = input.themeMode;
  if (typeof input.countdownTitle === "string") out.countdownTitle = input.countdownTitle;
  if (typeof input.countdownTargetISO === "string" && /^\d{4}-\d{2}-\d{2}$/.test(input.countdownTargetISO))
    out.countdownTargetISO = input.countdownTargetISO;
  if (input.groupSelectorMode === "chips" || input.groupSelectorMode === "dropdown") out.groupSelectorMode = input.groupSelectorMode;
  if (typeof input.primaryColor === "string" && isHexColor(input.primaryColor)) out.primaryColor = normalizeHex(input.primaryColor);
  return out;
}

function isHexColor(s: string) {
  const v = s.trim();
  return /^#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})$/.test(v);
}

function normalizeHex(s: string) {
  const v = s.trim();
  if (/^#[0-9a-fA-F]{3}$/.test(v)) {
    const r = v[1];
    const g = v[2];
    const b = v[3];
    return `#${r}${r}${g}${g}${b}${b}`.toUpperCase();
  }
  return v.toUpperCase();
}

