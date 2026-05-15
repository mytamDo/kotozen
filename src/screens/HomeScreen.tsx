import { Feather } from "@expo/vector-icons";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useEffect, useMemo, useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Card } from "../components/Card";
import { GroupSelector } from "../components/GroupSelector";
import { ProgressBar } from "../components/ProgressBar";
import { TopicCard } from "../components/TopicCard";
import { useData } from "../context/DataContext";
import { useSettings } from "../context/SettingsContext";
import type { RootStackParamList } from "../navigation/types";
import { useTheme } from "../utils/theme";

type Props = NativeStackScreenProps<RootStackParamList, "Home">;

function parseISOToLocalMidnight(iso: string): Date {
  const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return new Date(2026, 6, 1, 0, 0, 0);
  const yyyy = Number(m[1]);
  const mm = Number(m[2]);
  const dd = Number(m[3]);
  return new Date(yyyy, mm - 1, dd, 0, 0, 0);
}

function daysUntil(target: Date, now: Date) {
  const startOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    0,
    0,
    0,
    0,
  );
  const startOfTarget = new Date(
    target.getFullYear(),
    target.getMonth(),
    target.getDate(),
    0,
    0,
    0,
    0,
  );
  const diffMs = startOfTarget.getTime() - startOfToday.getTime();
  return Math.ceil(diffMs / (24 * 60 * 60 * 1000));
}

export function HomeScreen({ navigation }: Props) {
  const { topics, hydrated, groups, getTopicDisplayName } = useData();
  const theme = useTheme();
  const settings = useSettings();
  const [now, setNow] = useState(() => new Date());
  const [selectedGroupId, setSelectedGroupId] = useState<string>("__all__");

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 60 * 1000);
    return () => clearInterval(t);
  }, []);

  const targetDate = parseISOToLocalMidnight(settings.countdownTargetISO);
  const countdownDays = daysUntil(targetDate, now);

  const grouped = useMemo(() => {
    const assigned = new Map<string, string>(); // topicCode -> groupId
    for (const g of groups)
      for (const code of g.topicCodes) assigned.set(code, g.id);

    const ungrouped = topics.filter((t) => !assigned.has(t.topicCode));
    const byGroup = groups
      .map((g) => ({
        groupId: g.id,
        groupName: g.name,
        topics: topics
          .filter((t) => assigned.get(t.topicCode) === g.id)
          .slice()
          .sort((a, b) => a.displayName.localeCompare(b.displayName)),
      }))
      .slice()
      .sort((a, b) => a.groupName.localeCompare(b.groupName));

    const filteredTopics =
      selectedGroupId === "__all__"
        ? topics
        : selectedGroupId === "__ungrouped__"
          ? ungrouped
          : (byGroup.find((g) => g.groupId === selectedGroupId)?.topics ?? []);

    const total = filteredTopics.reduce((acc, t) => acc + t.total, 0);
    const known = filteredTopics.reduce((acc, t) => acc + t.known, 0);
    const progress = total > 0 ? known / total : 0;

    return { byGroup, ungrouped, filteredTopics, total, known, progress };
  }, [groups, topics, selectedGroupId]);

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: theme.colors.background }]}
      edges={["left", "right", "bottom"]}
    >
      <View
        style={[styles.container, { backgroundColor: theme.colors.background }]}
      >
        <View style={styles.headerRow}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.title, { color: theme.colors.text }]}>
              Kotozen
            </Text>
            <Text style={[styles.subtitle, { color: theme.colors.subtext }]}>
              {hydrated ? "Chọn một chủ đề để học." : "Đang tải dữ liệu..."}
            </Text>
          </View>
          <View style={styles.headerIcons}>
            <Pressable
              onPress={() => navigation.navigate("Settings")}
              style={({ pressed }) => [
                styles.iconBtn,
                {
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.border,
                  opacity: pressed ? 0.85 : 1,
                },
              ]}
              accessibilityRole="button"
              accessibilityLabel="Cài đặt"
            >
              <Feather name="settings" size={18} color={theme.colors.text} />
            </Pressable>
            <Pressable
              onPress={() => navigation.navigate("ManageGroups")}
              style={({ pressed }) => [
                styles.iconBtn,
                {
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.border,
                  opacity: pressed ? 0.85 : 1,
                },
              ]}
              accessibilityRole="button"
              accessibilityLabel="Quản lý nhóm"
            >
              <Feather name="folder" size={18} color={theme.colors.text} />
            </Pressable>
            <Pressable
              onPress={() => navigation.navigate("ManageData")}
              style={({ pressed }) => [
                styles.iconBtn,
                {
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.border,
                  opacity: pressed ? 0.85 : 1,
                },
              ]}
              accessibilityRole="button"
              accessibilityLabel="Quản lý dữ liệu"
            >
              <Feather name="database" size={18} color={theme.colors.text} />
            </Pressable>
          </View>
        </View>

        <FlatList
          data={[{ key: "single" }]}
          keyExtractor={(x) => x.key}
          contentContainerStyle={{ paddingBottom: 24 }}
          renderItem={() => (
            <View style={{ gap: 12 }}>
              <Card>
                <Text
                  style={[styles.jlptTitle, { color: theme.colors.subtext }]}
                >
                  {settings.countdownTitle}
                </Text>
                <Text style={[styles.jlptValue, { color: theme.colors.text }]}>
                  {countdownDays >= 0
                    ? `${countdownDays} ngày`
                    : `${Math.abs(countdownDays)} ngày (đã qua)`}
                </Text>
                <Text
                  style={[styles.jlptHint, { color: theme.colors.subtext }]}
                >
                  Tính theo thời gian trên máy • Mốc:{" "}
                  {settings.countdownTargetISO}
                </Text>
              </Card>

              <Card>
                <Text
                  style={[styles.sectionTitle, { color: theme.colors.text }]}
                >
                  Nhóm
                </Text>
                <Text
                  style={[styles.sectionDesc, { color: theme.colors.subtext }]}
                >
                  Chọn nhóm để lọc nhanh • {grouped.total} từ • Đã thuộc{" "}
                  {grouped.known}
                </Text>
                <View style={{ height: theme.spacing.sm }} />

                <GroupSelector
                  mode={settings.groupSelectorMode}
                  value={selectedGroupId}
                  onChange={setSelectedGroupId}
                  groups={groups
                    .slice()
                    .sort((a, b) => a.name.localeCompare(b.name))
                    .map((g) => ({ id: g.id, label: g.name }))}
                />

                <View style={{ height: theme.spacing.sm }} />
                <ProgressBar progress={grouped.progress} height={7} />
              </Card>

              {topics.length === 0 ? (
                <Card>
                  <Text
                    style={[styles.emptyTitle, { color: theme.colors.text }]}
                  >
                    Chưa có dữ liệu
                  </Text>
                  <Text
                    style={[styles.emptyDesc, { color: theme.colors.subtext }]}
                  >
                    Vào {'"'}Quản lý data{'"'} để dán CSV và import.
                  </Text>
                </Card>
              ) : (
                <>
                  <View style={{ gap: 12 }}>
                    {grouped.filteredTopics
                      .slice()
                      .sort((a, b) =>
                        getTopicDisplayName(a.topicCode).localeCompare(
                          getTopicDisplayName(b.topicCode),
                        ),
                      )
                      .map((t) => (
                        <TopicCard
                          key={t.topicCode}
                          topic={t}
                          onOpen={() =>
                            navigation.navigate("TopicDetail", {
                              topicCode: t.topicCode,
                            })
                          }
                          onFlashcard={() =>
                            navigation.navigate("Flashcard", {
                              topicCode: t.topicCode,
                            })
                          }
                          onQuiz={() =>
                            navigation.navigate("Quiz", {
                              topicCode: t.topicCode,
                            })
                          }
                        />
                      ))}
                  </View>
                </>
              )}
            </View>
          )}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  container: { flex: 1, padding: 16, gap: 14 },
  headerRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  title: { fontSize: 26, fontWeight: "900", letterSpacing: 0.2 },
  subtitle: { marginTop: 4, fontSize: 13 },
  headerIcons: { flexDirection: "row", gap: 10 },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyTitle: { fontSize: 16, fontWeight: "900" },
  emptyDesc: { marginTop: 6, fontSize: 14, lineHeight: 20 },
  jlptTitle: { fontSize: 12, fontWeight: "900", letterSpacing: 0.3 },
  jlptValue: {
    marginTop: 8,
    fontSize: 32,
    fontWeight: "900",
    letterSpacing: 0.2,
  },
  jlptHint: { marginTop: 8, fontSize: 12 },
  sectionTitle: { fontSize: 16, fontWeight: "900" },
  sectionDesc: { marginTop: 4, fontSize: 13, lineHeight: 18 },
});
