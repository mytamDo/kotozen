import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Alert,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Card } from "../components/Card";
import { PrimaryButton } from "../components/PrimaryButton";
import { useData } from "../context/DataContext";
import type { RootStackParamList } from "../navigation/types";
import { buildQuizQuestion } from "../utils/quiz";
import { useTheme } from "../utils/theme";

type Props = NativeStackScreenProps<RootStackParamList, "Quiz">;

type AnswerState =
  | { status: "idle" }
  | { status: "correct"; selectedId: string }
  | { status: "wrong"; selectedId: string; correctId: string };

type QuizItem =
  | { ok: true; q: ReturnType<typeof buildQuizQuestion>; a: AnswerState }
  | { ok: false; error: string };

export function QuizScreen({ navigation, route }: Props) {
  const { topicCode } = route.params;
  const mode = (route.params as any)?.mode;

  const dataCtx = useData();
  const theme = useTheme();

  const [isStarted, setIsStarted] = useState(false);
  const [quizLength, setQuizLength] = useState("10");
  const [useAllItems, setUseAllItems] = useState(false);

  const topicName = dataCtx.getTopicDisplayName(topicCode);

  const topicItems = useMemo(() => {
    const all = dataCtx.getItemsByTopic(topicCode);
    return all;
  }, [dataCtx.getItemsByTopic, topicCode]);

  const initialWrongIds = useRef(dataCtx.quizWrongIds).current;
  const initialCorrectIds = useRef(dataCtx.quizCorrectIds).current;

  const finalTopicItems = useMemo(() => {
    if (mode === "wrong") {
      return topicItems.filter((it) => initialWrongIds[it.id]);
    }
    if (mode === "correct") {
      return topicItems.filter((it) => initialCorrectIds[it.id]);
    }
    return topicItems;
  }, [topicItems, mode, initialWrongIds, initialCorrectIds]);

  const allItems = dataCtx.vocab;

  const [questionIndex, setQuestionIndex] = useState(0);
  const [items, setItems] = useState<QuizItem[]>([]);

  const didInitRef = useRef(false);

  useEffect(() => {
    if (!isStarted) return;
    if (didInitRef.current) return;

    if (mode === "wrong" && finalTopicItems.length === 0) {
      setItems([
        {
          ok: false,
          error:
            "Tuyệt vời! Bạn không có lỗi sai nào cần ôn tập trong chủ đề này.",
        },
      ]);
      didInitRef.current = true;
      return;
    }
    if (mode === "correct" && finalTopicItems.length === 0) {
      setItems([
        {
          ok: false,
          error:
            "Bạn chưa làm đúng câu nào trong chủ đề này để tiến hành ôn luyện.",
        },
      ]);
      didInitRef.current = true;
      return;
    }

    try {
      const targetCount = useAllItems
        ? finalTopicItems.length
        : parseInt(quizLength, 10) || 10;

      const next: QuizItem[] = [];
      const usedIds: string[] = [];

      for (let i = 0; i < targetCount; i++) {
        const q = buildQuizQuestion({
          topicItems: finalTopicItems,
          allItems,
          excludeIds: usedIds,
        });

        usedIds.push(q.correctId);
        next.push({ ok: true, q, a: { status: "idle" } });
      }
      setItems(next);
      setQuestionIndex(0);
      didInitRef.current = true;
    } catch (e) {
      setItems([
        {
          ok: false,
          error: e instanceof Error ? e.message : "Không thể tạo câu hỏi.",
        },
      ]);
      setQuestionIndex(0);
    }
  }, [isStarted, finalTopicItems, allItems, mode, useAllItems, quizLength]);

  const current = items[questionIndex];
  const TOTAL_QUESTIONS = items.length;

  const correctCount = useMemo(() => {
    let c = 0;
    for (const it of items) if (it.ok && it.a.status === "correct") c++;
    return c;
  }, [items]);

  const finish = () => {
    navigation.replace("Result", {
      topicCode,
      correct: correctCount,
      total: TOTAL_QUESTIONS,
    });
  };

  const onSelect = (id: string) => {
    if (!current) return;
    if (!current.ok) {
      Alert.alert("Không thể làm quiz", current.error);
      return;
    }
    if (current.a.status !== "idle") return;

    const isCorrect = id === current.q.correctId;
    const nextAnswer: AnswerState = isCorrect
      ? { status: "correct", selectedId: id }
      : { status: "wrong", selectedId: id, correctId: current.q.correctId };

    dataCtx.setQuizResult(current.q.correctId, isCorrect);

    setItems((prev) =>
      prev.map((it, idx) =>
        idx === questionIndex && it.ok ? { ...it, a: nextAnswer } : it,
      ),
    );
  };

  if (!isStarted) {
    return (
      <SafeAreaView
        style={[styles.safe, { backgroundColor: theme.colors.background }]}
        edges={["left", "right", "bottom"]}
      >
        <View
          style={[
            styles.container,
            {
              backgroundColor: theme.colors.background,
              justifyContent: "center",
            },
          ]}
        >
          <Card>
            <Text style={[styles.configTitle, { color: theme.colors.text }]}>
              🎯 Cấu hình lượt học
            </Text>
            <Text
              style={{
                color: theme.colors.subtext,
                marginBottom: 20,
                fontWeight: "600",
                textAlign: "center",
              }}
            >
              Chủ đề: {topicName} ({finalTopicItems.length} từ khả dụng)
            </Text>

            <View style={{ gap: 14, marginBottom: 24 }}>
              <Pressable
                style={[
                  styles.configOption,
                  {
                    borderColor: !useAllItems
                      ? theme.colors.primary
                      : theme.colors.border,
                    backgroundColor: !useAllItems
                      ? theme.isDark
                        ? "rgba(128,203,196,0.08)"
                        : "rgba(77,182,172,0.06)"
                      : theme.colors.surface,
                    borderRadius: theme.radius.md,
                  },
                ]}
                onPress={() => setUseAllItems(false)}
              >
                <Text
                  style={{
                    color: theme.colors.text,
                    fontWeight: "800",
                    marginBottom: 8,
                  }}
                >
                  Giới hạn số câu hỏi:
                </Text>
                <TextInput
                  style={[
                    styles.textInput,
                    {
                      borderColor: theme.colors.border,
                      color: theme.colors.text,
                      backgroundColor: theme.colors.background,
                    },
                  ]}
                  keyboardType="number-pad"
                  value={quizLength}
                  onChangeText={setQuizLength}
                  editable={!useAllItems}
                  placeholder="Nhập số câu (Mặc định: 10)"
                />
              </Pressable>

              <Pressable
                style={[
                  styles.configOption,
                  {
                    borderColor: useAllItems
                      ? theme.colors.primary
                      : theme.colors.border,
                    backgroundColor: useAllItems
                      ? theme.isDark
                        ? "rgba(128,203,196,0.08)"
                        : "rgba(77,182,172,0.06)"
                      : theme.colors.surface,
                    borderRadius: theme.radius.md,
                    paddingVertical: 18,
                  },
                ]}
                onPress={() => setUseAllItems(true)}
              >
                <Text
                  style={{
                    color: theme.colors.text,
                    fontWeight: "900",
                    textAlign: "center",
                  }}
                >
                  ✨ Làm toàn bộ từ vựng
                </Text>
                <Text
                  style={{
                    color: theme.colors.subtext,
                    fontSize: 12,
                    textAlign: "center",
                    marginTop: 4,
                    fontWeight: "600",
                  }}
                >
                  (Học không giới hạn cả {finalTopicItems.length} câu)
                </Text>
              </Pressable>
            </View>

            <View style={{ flexDirection: "row", gap: 12 }}>
              <View style={{ flex: 1 }}>
                <PrimaryButton
                  title="Quay lại"
                  variant="ghost"
                  onPress={() => navigation.goBack()}
                />
              </View>
              <View style={{ flex: 1 }}>
                <PrimaryButton
                  title="Bắt đầu"
                  onPress={() => {
                    if (!useAllItems) {
                      const count = parseInt(quizLength, 10);
                      if (!quizLength || isNaN(count) || count <= 0) {
                        Alert.alert(
                          "Thông báo",
                          "Vui lòng nhập số câu hỏi hợp lệ lớn hơn 0.",
                        );
                        return;
                      }
                    }
                    setIsStarted(true);
                  }}
                />
              </View>
            </View>
          </Card>
        </View>
      </SafeAreaView>
    );
  }

  if (isStarted && TOTAL_QUESTIONS === 0) {
    return (
      <SafeAreaView
        style={[styles.safe, { backgroundColor: theme.colors.background }]}
        edges={["left", "right", "bottom"]}
      >
        <View
          style={[
            styles.container,
            { backgroundColor: theme.colors.background },
            { justifyContent: "center", alignItems: "center" },
          ]}
        >
          <Text style={{ color: theme.colors.text, fontWeight: "700" }}>
            Đang khởi tạo danh sách câu hỏi...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!current || !current.ok) {
    return (
      <SafeAreaView
        style={[styles.safe, { backgroundColor: theme.colors.background }]}
        edges={["left", "right", "bottom"]}
      >
        <View
          style={[
            styles.container,
            { backgroundColor: theme.colors.background },
          ]}
        >
          <Card>
            <Text style={[styles.title, { color: theme.colors.text }]}>
              {mode === "wrong" || mode === "correct"
                ? "Thông báo"
                : "Không thể bắt đầu quiz"}
            </Text>
            <Text style={[styles.desc, { color: theme.colors.subtext }]}>
              {current?.ok ? "" : (current?.error ?? "Không thể tạo câu hỏi.")}
            </Text>
            <View style={{ height: 10 }} />
            <Pressable
              style={[
                styles.backBtn,
                {
                  borderColor: theme.colors.border,
                  backgroundColor: theme.colors.surface,
                  borderRadius: theme.radius.md,
                },
              ]}
              onPress={() => navigation.goBack()}
            >
              <Text style={[styles.backText, { color: theme.colors.text }]}>
                Quay lại
              </Text>
            </Pressable>
          </Card>
        </View>
      </SafeAreaView>
    );
  }

  const answerState = current.a;
  const isLast = questionIndex + 1 >= TOTAL_QUESTIONS;

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: theme.colors.background }]}
      edges={["left", "right", "bottom"]}
    >
      <View
        style={[styles.container, { backgroundColor: theme.colors.background }]}
      >
        {/* TIÊU ĐỀ TRANG & TÊN CHỦ ĐỀ */}
        <View style={styles.pageHeader}>
          <Text style={[styles.pageTitle, { color: theme.colors.text }]}>
            Luyện tập Quiz
          </Text>
          <Text style={[styles.pageSubtitle, { color: theme.colors.primary }]}>
            {topicName}
          </Text>
        </View>

        <View style={styles.headerRow}>
          <Text style={[styles.counter, { color: theme.colors.text }]}>
            Câu {questionIndex + 1}/{TOTAL_QUESTIONS}
          </Text>
          <Text style={[styles.score, { color: theme.colors.text }]}>
            Điểm: {correctCount}
          </Text>
        </View>

        <Card>
          <Text style={[styles.promptLabel, { color: theme.colors.subtext }]}>
            Nghĩa tiếng Việt
          </Text>
          <Text style={[styles.prompt, { color: theme.colors.text }]}>
            {current.q.promptVietnamese}
          </Text>
        </Card>

        <View style={{ height: 12 }} />

        <View style={styles.options}>
          {current.q.options.map((opt) => {
            const visual = getOptionStyle(
              theme,
              answerState,
              opt.id,
              current.q.correctId,
            );
            return (
              <Pressable
                key={opt.id}
                onPress={() => onSelect(opt.id)}
                style={({ pressed }) => [
                  styles.option,
                  {
                    borderColor: visual.border,
                    backgroundColor: visual.bg,
                    opacity: pressed ? 0.92 : 1,
                    borderRadius: theme.radius.md,
                  },
                ]}
              >
                <Text style={[styles.optionText, { color: visual.text }]}>
                  {opt.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {answerState.status === "wrong" && (
          <Text style={[styles.helper, { color: theme.colors.subtext }]}>
            Đáp án đúng được tô xanh.
          </Text>
        )}
        {answerState.status === "correct" && (
          <Text style={[styles.helper, { color: theme.colors.subtext }]}>
            Chính xác.
          </Text>
        )}

        <View style={styles.centeredNavWrapper}>
          <View style={styles.navRow}>
            <View style={{ flex: 1 }}>
              <PrimaryButton
                title="Câu trước"
                size="sm"
                variant="ghost"
                disabled={questionIndex === 0}
                onPress={() => setQuestionIndex((i) => Math.max(0, i - 1))}
              />
            </View>
            <View style={{ flex: 1 }}>
              <PrimaryButton
                title="Chọn lại"
                size="sm"
                variant="ghost"
                disabled={answerState.status === "idle"}
                onPress={() =>
                  setItems((prev) =>
                    prev.map((it, idx) =>
                      idx === questionIndex && it.ok
                        ? { ...it, a: { status: "idle" } }
                        : it,
                    ),
                  )
                }
              />
            </View>
            <View style={{ flex: 1 }}>
              <PrimaryButton
                title={isLast ? "Hoàn tất" : "Câu sau"}
                size="sm"
                onPress={() => {
                  if (answerState.status === "idle") {
                    Alert.alert(
                      "Chưa chọn đáp án",
                      "Hãy chọn một đáp án, hoặc bấm “Chọn lại” nếu cần.",
                    );
                    return;
                  }
                  if (answerState.status === "correct")
                    dataCtx.setKnown(current.q.correctId, true);
                  if (isLast) finish();
                  else
                    setQuestionIndex((i) =>
                      Math.min(TOTAL_QUESTIONS - 1, i + 1),
                    );
                }}
              />
            </View>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

function getOptionStyle(
  theme: ReturnType<typeof useTheme>,
  state: AnswerState,
  optionId: string,
  correctId: string,
) {
  if (state.status === "idle")
    return {
      bg: theme.colors.surface,
      border: theme.colors.border,
      text: theme.colors.text,
    };

  if (optionId === correctId)
    return {
      bg: theme.isDark ? "rgba(128,203,196,0.16)" : "rgba(77,182,172,0.14)",
      border: theme.colors.primary,
      text: theme.colors.text,
    };

  if (state.status === "wrong" && optionId === state.selectedId) {
    return {
      bg: theme.isDark ? "rgba(239,154,154,0.14)" : "rgba(229,115,115,0.14)",
      border: theme.colors.danger,
      text: theme.colors.text,
    };
  }
  if (state.status === "correct" && optionId === state.selectedId) {
    return {
      bg: theme.isDark ? "rgba(128,203,196,0.16)" : "rgba(77,182,172,0.14)",
      border: theme.colors.primary,
      text: theme.colors.text,
    };
  }

  return {
    bg: theme.colors.surface,
    border: theme.colors.border,
    text: theme.colors.subtext,
  };
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  container: { flex: 1, padding: 16, gap: 12 },
  pageHeader: { marginBottom: 4, alignItems: "center" },
  pageTitle: { fontSize: 24, fontWeight: "900", letterSpacing: 0.5 },
  pageSubtitle: {
    fontSize: 16,
    fontWeight: "800",
    marginTop: 4,
    textAlign: "center",
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  counter: { fontSize: 14, fontWeight: "900" },
  score: { fontSize: 14, fontWeight: "900" },
  promptLabel: { fontSize: 12, fontWeight: "900", letterSpacing: 0.2 },
  prompt: { marginTop: 8, fontSize: 22, fontWeight: "900" },
  options: { gap: 16 },
  option: { borderWidth: 1, paddingVertical: 16, paddingHorizontal: 12 },
  optionText: { fontSize: 16, fontWeight: "800" },
  helper: { fontSize: 13, marginTop: 6 },
  centeredNavWrapper: { flex: 1, justifyContent: "center" },
  navRow: { flexDirection: "row", gap: 10 },
  title: { fontSize: 16, fontWeight: "900" },
  desc: { marginTop: 6, fontSize: 14, lineHeight: 20 },
  backBtn: {
    height: 46,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  backText: { fontSize: 15, fontWeight: "800" },
  configTitle: {
    fontSize: 20,
    fontWeight: "900",
    marginBottom: 8,
    textAlign: "center",
  },
  configOption: { borderWidth: 1, padding: 14, gap: 4 },
  textInput: {
    borderWidth: 1,
    padding: 10,
    borderRadius: 8,
    fontWeight: "700",
    textAlign: "center",
    fontSize: 15,
  },
});
