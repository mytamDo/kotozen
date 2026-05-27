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

  // STATE REVIEW MODE: 0 = Bình thường, 1 = Ôn Lỗi Sai, 2 = Ôn Đã Thuộc
  const [reviewMode, setReviewMode] = useState<number>(0);

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 60 * 1000);
    return () => clearInterval(t);
  }, []);

  const targetDate = parseISOToLocalMidnight(settings.countdownTargetISO);
  const countdownDays = daysUntil(targetDate, now);

  const grouped = useMemo(() => {
    const assigned = new Map<string, string>();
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
    const progress =
      filteredTopics.length > 0
        ? filteredTopics.reduce((acc, t) => acc + t.progress, 0) /
          filteredTopics.length
        : 0;

    return { byGroup, ungrouped, filteredTopics, total, known, progress };
  }, [groups, topics, selectedGroupId]);

  // UI Setup cho nút Target dựa theo chế độ
  const targetColor =
    reviewMode === 1
      ? "#FF9800"
      : reviewMode === 2
        ? "#4CAF50"
        : theme.colors.text;
  const targetBg =
    reviewMode === 1
      ? theme.isDark
        ? "rgba(255,152,0,0.15)"
        : "#FFF3E0"
      : reviewMode === 2
        ? theme.isDark
          ? "rgba(76,175,80,0.15)"
          : "#E8F5E9"
        : theme.colors.surface;
  const targetBorder =
    reviewMode === 1
      ? "#FF9800"
      : reviewMode === 2
        ? "#4CAF50"
        : theme.colors.border;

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
            <Text
              style={[
                styles.subtitle,
                {
                  color:
                    reviewMode === 1
                      ? "#FF9800"
                      : reviewMode === 2
                        ? "#4CAF50"
                        : theme.colors.subtext,
                  fontWeight: reviewMode !== 0 ? "800" : "400",
                },
              ]}
            >
              {reviewMode === 1
                ? "🎯 Chế độ ÔN LỖI SAI"
                : reviewMode === 2
                  ? "✅ Chế độ ÔN ĐÃ THUỘC"
                  : hydrated
                    ? "️️🥋️👊 Chọn chủ đề để học"
                    : "Đang tải dữ liệu..."}
            </Text>
          </View>
          <View style={styles.headerIcons}>
            {/* CÔNG TẮC 3 TRẠNG THÁI */}
            <Pressable
              onPress={() => setReviewMode((prev) => (prev + 1) % 3)}
              style={({ pressed }) => [
                styles.iconBtn,
                {
                  backgroundColor: targetBg,
                  borderColor: targetBorder,
                  opacity: pressed ? 0.85 : 1,
                },
              ]}
              accessibilityRole="button"
            >
              <Feather name="target" size={18} color={targetColor} />
            </Pressable>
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
                <Text
                  style={{
                    fontSize: 11,
                    color: theme.colors.subtext,
                    marginTop: 4,
                    textAlign: "right",
                  }}
                >
                  50% FC + 50% Quiz
                </Text>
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
                <View style={{ gap: 12 }}>
                  {grouped.filteredTopics
                    .slice()
                    .sort((a, b) =>
                      getTopicDisplayName(a.topicCode).localeCompare(
                        getTopicDisplayName(b.topicCode),
                      ),
                    )
                    .map((t) => (
                      <View key={t.topicCode} style={{ gap: 6 }}>
                        <TopicCard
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

                        {/* MODE 1: HỌC TỪ CHƯA THUỘC & CÂU SAI */}
                        {reviewMode === 1 && (
                          <View style={styles.reviewBtnRow}>
                            <Pressable
                              style={[
                                styles.miniReviewBtn,
                                {
                                  backgroundColor: theme.isDark
                                    ? "rgba(255,152,0,0.15)"
                                    : "#FFF3E0",
                                  borderColor: "#FFB74D",
                                },
                              ]}
                              onPress={() =>
                                navigation.navigate("Flashcard" as any, {
                                  topicCode: t.topicCode,
                                  mode: "unlearned",
                                })
                              }
                            >
                              <Feather
                                name="book-open"
                                size={13}
                                color="#E65100"
                              />
                              <Text
                                style={[
                                  styles.miniReviewText,
                                  { color: "#E65100" },
                                ]}
                              >
                                Từ chưa thuộc
                              </Text>
                            </Pressable>

                            <Pressable
                              style={[
                                styles.miniReviewBtn,
                                {
                                  backgroundColor: theme.isDark
                                    ? "rgba(244,67,54,0.15)"
                                    : "#FFEBEE",
                                  borderColor: "#EF9A9A",
                                },
                              ]}
                              onPress={() =>
                                navigation.navigate("Quiz" as any, {
                                  topicCode: t.topicCode,
                                  mode: "wrong",
                                })
                              }
                            >
                              <Feather
                                name="alert-triangle"
                                size={13}
                                color="#C62828"
                              />
                              <Text
                                style={[
                                  styles.miniReviewText,
                                  { color: "#C62828" },
                                ]}
                              >
                                Câu Quiz sai
                              </Text>
                            </Pressable>
                          </View>
                        )}

                        {/* MODE 2: ÔN TỪ ĐÃ THUỘC & CÂU ĐÚNG */}
                        {reviewMode === 2 && (
                          <View style={styles.reviewBtnRow}>
                            <Pressable
                              style={[
                                styles.miniReviewBtn,
                                {
                                  backgroundColor: theme.isDark
                                    ? "rgba(76,175,80,0.15)"
                                    : "#E8F5E9",
                                  borderColor: "#81C784",
                                },
                              ]}
                              onPress={() =>
                                navigation.navigate("Flashcard" as any, {
                                  topicCode: t.topicCode,
                                  mode: "learned",
                                })
                              }
                            >
                              <Feather
                                name="check-circle"
                                size={13}
                                color="#2E7D32"
                              />
                              <Text
                                style={[
                                  styles.miniReviewText,
                                  { color: "#2E7D32" },
                                ]}
                              >
                                Ôn từ đã thuộc
                              </Text>
                            </Pressable>

                            <Pressable
                              style={[
                                styles.miniReviewBtn,
                                {
                                  backgroundColor: theme.isDark
                                    ? "rgba(76,175,80,0.15)"
                                    : "#E8F5E9",
                                  borderColor: "#81C784",
                                },
                              ]}
                              onPress={() =>
                                navigation.navigate("Quiz" as any, {
                                  topicCode: t.topicCode,
                                  mode: "correct",
                                })
                              }
                            >
                              <Feather name="award" size={13} color="#2E7D32" />
                              <Text
                                style={[
                                  styles.miniReviewText,
                                  { color: "#2E7D32" },
                                ]}
                              >
                                Ôn Quiz đúng
                              </Text>
                            </Pressable>
                          </View>
                        )}
                      </View>
                    ))}
                </View>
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
  headerIcons: { flexDirection: "row", gap: 8 },
  iconBtn: {
    width: 38,
    height: 38,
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

  reviewBtnRow: {
    flexDirection: "row",
    gap: 10,
    paddingHorizontal: 4,
    marginBottom: 8,
  },
  miniReviewBtn: {
    flex: 1,
    flexDirection: "row",
    height: 36,
    borderWidth: 1,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  miniReviewText: { fontSize: 13, fontWeight: "800" },
});
