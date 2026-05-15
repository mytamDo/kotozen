import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useMemo, useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Card } from "../components/Card";
import { PrimaryButton } from "../components/PrimaryButton";
import { useSettings } from "../context/SettingsContext";
import type { RootStackParamList } from "../navigation/types";
import { useTheme } from "../utils/theme";

type Props = NativeStackScreenProps<RootStackParamList, "Settings">;

export function SettingsScreen({ navigation }: Props) {
  const theme = useTheme();
  const settings = useSettings();

  const [title, setTitle] = useState(settings.countdownTitle);
  const [dateText, setDateText] = useState(toVNDate(settings.countdownTargetISO)); // dd/mm/yyyy
  const [primaryText, setPrimaryText] = useState(settings.primaryColor);

  const themeOptions = useMemo(
    () => [
      { id: "system" as const, label: "Theo hệ thống" },
      { id: "light" as const, label: "Light" },
      { id: "dark" as const, label: "Dark" },
    ],
    []
  );

  const groupModeOptions = useMemo(
    () => [
      { id: "chips" as const, label: "Kéo ngang (Chips)" },
      { id: "dropdown" as const, label: "Xổ dọc mở rộng/thu gọn" },
    ],
    []
  );

  const saveCountdown = () => {
    const iso = parseVNDateToISO(dateText);
    if (!iso) {
      Alert.alert("Ngày không hợp lệ", "Nhập theo định dạng dd/mm/yyyy (vd: 01/07/2026).");
      return;
    }
    settings.setCountdownTitle(title.trim() || "Countdown");
    settings.setCountdownTargetISO(iso);
    Alert.alert("Đã lưu", "Countdown đã được cập nhật.");
  };

  const presetColors = useMemo(
    () => [
      "#4DB6AC",
      "#80CBC4",
      "#3F51B5",
      "#2196F3",
      "#9C27B0",
      "#E91E63",
      "#FF9800",
      "#4CAF50",
    ],
    []
  );

  const applyPrimary = (hex: string) => {
    const v = hex.trim();
    const ok = /^#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})$/.test(v);
    if (!ok) {
      Alert.alert("Mã màu không hợp lệ", "Nhập HEX dạng #RRGGBB (vd: #4DB6AC).");
      return;
    }
    settings.setPrimaryColor(v);
    setPrimaryText(v);
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.colors.background }]} edges={["left", "right", "bottom"]}>
      <ScrollView
        style={{ flex: 1, backgroundColor: theme.colors.background }}
        contentContainerStyle={[styles.container, { backgroundColor: theme.colors.background }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <Card>
          <Text style={[styles.h1, { color: theme.colors.text }]}>Giao diện</Text>
          <Text style={[styles.p, { color: theme.colors.subtext }]}>Chọn Light/Dark hoặc theo hệ thống.</Text>
          <View style={{ height: 10 }} />
          <View style={styles.row}>
            {themeOptions.map((o) => (
              <Segment
                key={o.id}
                label={o.label}
                active={settings.themeMode === o.id}
                onPress={() => settings.setThemeMode(o.id)}
              />
            ))}
          </View>
        </Card>

        <Card>
          <Text style={[styles.h1, { color: theme.colors.text }]}>Countdown</Text>
          <Text style={[styles.p, { color: theme.colors.subtext }]}>
            Đổi tiêu đề và ngày mốc (theo giờ máy).
          </Text>

          <View style={{ height: 12 }} />
          <Text style={[styles.label, { color: theme.colors.subtext }]}>Tiêu đề</Text>
          <TextInput
            value={title}
            onChangeText={setTitle}
            placeholder="Ví dụ: JLPT Countdown"
            placeholderTextColor={theme.colors.subtext}
            style={[
              styles.input,
              {
                borderColor: theme.colors.border,
                borderRadius: theme.radius.md,
                color: theme.colors.text,
                backgroundColor: theme.isDark ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.03)",
              },
            ]}
          />

          <View style={{ height: 10 }} />
          <Text style={[styles.label, { color: theme.colors.subtext }]}>Ngày mốc (dd/mm/yyyy)</Text>
          <TextInput
            value={dateText}
            onChangeText={setDateText}
            placeholder="01/07/2026"
            placeholderTextColor={theme.colors.subtext}
            keyboardType="numbers-and-punctuation"
            style={[
              styles.input,
              {
                borderColor: theme.colors.border,
                borderRadius: theme.radius.md,
                color: theme.colors.text,
                backgroundColor: theme.isDark ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.03)",
              },
            ]}
          />

          <View style={{ height: 12 }} />
          <PrimaryButton title="Lưu Countdown" onPress={saveCountdown} />
        </Card>

        <Card>
          <Text style={[styles.h1, { color: theme.colors.text }]}>Hiển thị nhóm</Text>
          <Text style={[styles.p, { color: theme.colors.subtext }]}>
            Chọn cách trình bày thanh chọn nhóm ở Home.
          </Text>
          <View style={{ height: 10 }} />
          <View style={styles.col}>
            {groupModeOptions.map((o) => (
              <Pressable
                key={o.id}
                onPress={() => settings.setGroupSelectorMode(o.id)}
                style={({ pressed }) => [
                  styles.optionRow,
                  {
                    borderColor: theme.colors.border,
                    backgroundColor: theme.colors.surface,
                    borderRadius: theme.radius.md,
                    opacity: pressed ? 0.9 : 1,
                  },
                ]}
              >
                <View style={{ flex: 1 }}>
                  <Text style={[styles.optionTitle, { color: theme.colors.text }]}>{o.label}</Text>
                </View>
                <Text style={[styles.optionMark, { color: settings.groupSelectorMode === o.id ? theme.colors.primary : theme.colors.subtext }]}>
                  {settings.groupSelectorMode === o.id ? "●" : "○"}
                </Text>
              </Pressable>
            ))}
          </View>
        </Card>

        <Card>
          <Text style={[styles.h1, { color: theme.colors.text }]}>Màu chủ đạo</Text>
          <Text style={[styles.p, { color: theme.colors.subtext }]}>Chọn nhanh hoặc nhập mã HEX.</Text>
          <View style={{ height: 10 }} />

          <View style={styles.colorGrid}>
            {presetColors.map((c) => (
              <Pressable
                key={c}
                onPress={() => applyPrimary(c)}
                style={({ pressed }) => [
                  styles.colorSwatch,
                  {
                    backgroundColor: c,
                    borderColor: settings.primaryColor.toUpperCase() === c.toUpperCase() ? theme.colors.text : theme.colors.border,
                    opacity: pressed ? 0.9 : 1,
                  },
                ]}
              />
            ))}
          </View>

          <View style={{ height: 10 }} />
          <Text style={[styles.label, { color: theme.colors.subtext }]}>Nhập mã (vd: #4DB6AC)</Text>
          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <TextInput
                value={primaryText}
                onChangeText={setPrimaryText}
                placeholder="#4DB6AC"
                placeholderTextColor={theme.colors.subtext}
                autoCapitalize="characters"
                autoCorrect={false}
                style={[
                  styles.input,
                  {
                    marginTop: 6,
                    borderColor: theme.colors.border,
                    borderRadius: theme.radius.md,
                    color: theme.colors.text,
                    backgroundColor: theme.isDark ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.03)",
                  },
                ]}
              />
            </View>
            <View style={{ width: 120, alignSelf: "flex-end" }}>
              <PrimaryButton title="Áp dụng" size="sm" onPress={() => applyPrimary(primaryText)} />
            </View>
          </View>
        </Card>

        <Card>
          <Text style={[styles.h1, { color: theme.colors.text }]}>Tác vụ</Text>
          <View style={{ height: 10 }} />
          <PrimaryButton title="Quản lý nhóm" variant="ghost" onPress={() => navigation.navigate("ManageGroups")} />
          <View style={{ height: 10 }} />
          <PrimaryButton title="Quản lý dữ liệu" variant="ghost" onPress={() => navigation.navigate("ManageData")} />
          <View style={{ height: 10 }} />
          <PrimaryButton
            title="Reset cài đặt"
            variant="danger"
            onPress={() =>
              Alert.alert("Reset cài đặt?", "Sẽ đưa về mặc định.", [
                { text: "Hủy", style: "cancel" },
                { text: "Reset", style: "destructive", onPress: () => settings.resetSettings() },
              ])
            }
          />
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

function Segment(props: { label: string; active: boolean; onPress: () => void }) {
  const theme = useTheme();
  return (
    <Pressable
      onPress={props.onPress}
      style={({ pressed }) => [
        styles.segment,
        {
          borderRadius: theme.radius.pill,
          borderColor: props.active ? theme.colors.primary : theme.colors.border,
          backgroundColor: props.active ? theme.colors.primary : theme.colors.surface,
          opacity: pressed ? 0.9 : 1,
        },
      ]}
    >
      <Text style={[styles.segmentText, { color: props.active ? (theme.isDark ? "#101010" : "#FFFFFF") : theme.colors.text }]}>
        {props.label}
      </Text>
    </Pressable>
  );
}

function parseVNDateToISO(text: string): string | null {
  const m = text.trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (!m) return null;
  const dd = Number(m[1]);
  const mm = Number(m[2]);
  const yyyy = Number(m[3]);
  if (!Number.isFinite(dd) || !Number.isFinite(mm) || !Number.isFinite(yyyy)) return null;
  if (yyyy < 1970 || mm < 1 || mm > 12 || dd < 1 || dd > 31) return null;
  const d = new Date(yyyy, mm - 1, dd, 0, 0, 0, 0);
  if (d.getFullYear() !== yyyy || d.getMonth() !== mm - 1 || d.getDate() !== dd) return null;
  return `${yyyy.toString().padStart(4, "0")}-${mm.toString().padStart(2, "0")}-${dd.toString().padStart(2, "0")}`;
}

function toVNDate(iso: string): string {
  const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return "01/07/2026";
  return `${m[3]}/${m[2]}/${m[1]}`;
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  container: { padding: 16, gap: 12, paddingBottom: 40 },
  h1: { fontSize: 16, fontWeight: "900" },
  p: { marginTop: 6, fontSize: 13, lineHeight: 18 },
  label: { fontSize: 12, fontWeight: "900", letterSpacing: 0.2 },
  input: { marginTop: 6, height: 46, borderWidth: 1, paddingHorizontal: 12, fontSize: 14 },
  row: { flexDirection: "row", gap: 8, flexWrap: "wrap" },
  col: { gap: 8 },
  segment: { borderWidth: 1, paddingHorizontal: 12, paddingVertical: 9 },
  segmentText: { fontSize: 13, fontWeight: "800" },
  optionRow: { borderWidth: 1, paddingHorizontal: 12, paddingVertical: 12, flexDirection: "row", alignItems: "center", gap: 10 },
  optionTitle: { fontSize: 14, fontWeight: "800" },
  optionMark: { fontSize: 12, fontWeight: "900" },
  colorGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  colorSwatch: { width: 34, height: 34, borderRadius: 10, borderWidth: 2 },
});

