import React, { useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { useTheme } from "../utils/theme";

export type GroupOption = { id: string; label: string };
export type GroupSelectorMode = "chips" | "dropdown";

export function GroupSelector(props: {
  mode: GroupSelectorMode;
  value: string;
  onChange: (groupId: string) => void;
  groups: GroupOption[];
  special?: { allId?: string; ungroupedId?: string };
}) {
  const theme = useTheme();
  const { mode, value, onChange } = props;
  const allId = props.special?.allId ?? "__all__";
  const ungroupedId = props.special?.ungroupedId ?? "__ungrouped__";

  const options = useMemo<GroupOption[]>(
    () => [{ id: allId, label: "Tất cả" }, { id: ungroupedId, label: "Chưa nhóm" }, ...props.groups],
    [allId, ungroupedId, props.groups]
  );

  if (mode === "dropdown") {
    return <Dropdown value={value} onChange={onChange} options={options} />;
  }

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
      {options.map((opt) => (
        <Chip key={opt.id} label={opt.label} active={value === opt.id} onPress={() => onChange(opt.id)} />
      ))}
    </ScrollView>
  );

  function Chip(p: { label: string; active: boolean; onPress: () => void }) {
    return (
      <Pressable
        onPress={p.onPress}
        style={({ pressed }) => [
          styles.chip,
          {
            borderRadius: theme.radius.pill,
            borderColor: p.active ? theme.colors.primary : theme.colors.border,
            backgroundColor: p.active ? theme.colors.primary : theme.colors.surface,
            opacity: pressed ? 0.85 : 1,
          },
        ]}
      >
        <Text style={[styles.chipText, { color: p.active ? (theme.isDark ? "#101010" : "#FFFFFF") : theme.colors.text }]}>
          {p.label}
        </Text>
      </Pressable>
    );
  }
}

function Dropdown(props: { value: string; onChange: (id: string) => void; options: GroupOption[] }) {
  const theme = useTheme();
  const [expanded, setExpanded] = useState(false);

  const selected = props.options.find((o) => o.id === props.value) ?? props.options[0];

  return (
    <View style={{ gap: 8 }}>
      <Pressable
        onPress={() => setExpanded((e) => !e)}
        style={({ pressed }) => [
          styles.dropdownHeader,
          {
            borderRadius: theme.radius.md,
            borderColor: theme.colors.border,
            backgroundColor: theme.colors.surface,
            opacity: pressed ? 0.9 : 1,
          },
        ]}
      >
        <Text style={[styles.dropdownTitle, { color: theme.colors.subtext }]}>Nhóm đang chọn</Text>
        <Text style={[styles.dropdownValue, { color: theme.colors.text }]} numberOfLines={1}>
          {selected?.label ?? "-"}
        </Text>
        <Text style={[styles.dropdownHint, { color: theme.colors.subtext }]}>{expanded ? "Thu gọn" : "Mở rộng"}</Text>
      </Pressable>

      {expanded && (
        <View style={[styles.dropdownList, { borderColor: theme.colors.border, borderRadius: theme.radius.lg, backgroundColor: theme.colors.surface }]}>
          {props.options.map((opt) => {
            const active = opt.id === props.value;
            return (
              <Pressable
                key={opt.id}
                onPress={() => {
                  props.onChange(opt.id);
                  setExpanded(false);
                }}
                style={({ pressed }) => [
                  styles.dropdownItem,
                  {
                    backgroundColor: active
                      ? theme.isDark
                        ? "rgba(128,203,196,0.16)"
                        : "rgba(77,182,172,0.14)"
                      : "transparent",
                    opacity: pressed ? 0.9 : 1,
                  },
                ]}
              >
                <Text style={[styles.dropdownItemText, { color: theme.colors.text }]}>{opt.label}</Text>
                {active && <Text style={[styles.dropdownActiveMark, { color: theme.colors.primary }]}>●</Text>}
              </Pressable>
            );
          })}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  chips: { gap: 8, paddingRight: 8 },
  chip: { borderWidth: 1, paddingHorizontal: 12, paddingVertical: 9 },
  chipText: { fontSize: 13, fontWeight: "800" },
  dropdownHeader: { borderWidth: 1, padding: 12 },
  dropdownTitle: { fontSize: 12, fontWeight: "900", letterSpacing: 0.2 },
  dropdownValue: { marginTop: 4, fontSize: 15, fontWeight: "900" },
  dropdownHint: { marginTop: 6, fontSize: 12 },
  dropdownList: { borderWidth: 1, overflow: "hidden" },
  dropdownItem: { paddingHorizontal: 12, paddingVertical: 12, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  dropdownItemText: { fontSize: 14, fontWeight: "800" },
  dropdownActiveMark: { fontSize: 10 },
});

