import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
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
  const { getItemsByTopic, vocab, setKnown } = useData();
  const theme = useTheme();

  const topicItems = useMemo(
    () => getItemsByTopic(topicCode),
    [getItemsByTopic, topicCode],
  );
  const allItems = vocab;

  const [questionIndex, setQuestionIndex] = useState(0);
  const [items, setItems] = useState<QuizItem[]>([]);

  const TOTAL_QUESTIONS = Math.min(12, Math.max(5, topicItems.length));
  const didInitRef = useRef(false);

  useEffect(() => {
    // Khóa cơ chế tạo câu hỏi để tránh re-render trùng lặp khi chạy setKnown
    if (didInitRef.current) return;
    try {
      const next: QuizItem[] = [];
      for (let i = 0; i < TOTAL_QUESTIONS; i++) {
        const q = buildQuizQuestion({ topicItems, allItems });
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
  }, [TOTAL_QUESTIONS, topicCode, topicItems, allItems]);

  const current = items[questionIndex];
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

    setItems((prev) =>
      prev.map((it, idx) =>
        idx === questionIndex && it.ok ? { ...it, a: nextAnswer } : it,
      ),
    );
  };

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
              Không thể bắt đầu quiz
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

        {/* Khung chứa cụm điều hướng tự động căn giữa dọc khoảng trống còn lại */}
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
                    setKnown(current.q.correctId, true);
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
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  counter: { fontSize: 14, fontWeight: "900" },
  score: { fontSize: 14, fontWeight: "900" },
  promptLabel: { fontSize: 12, fontWeight: "900", letterSpacing: 0.2 },
  prompt: { marginTop: 8, fontSize: 22, fontWeight: "900" },
  options: { gap: 16 }, // Tăng khoảng cách giữa các đáp án từ 10 lên 16
  option: { borderWidth: 1, paddingVertical: 16, paddingHorizontal: 12 }, // Tăng padding dọc để thoáng chữ
  optionText: { fontSize: 16, fontWeight: "800" },
  helper: { fontSize: 13, marginTop: 6 },
  centeredNavWrapper: { flex: 1, justifyContent: "center" }, // Cấu trúc container mới giúp căn giữa dọc tự động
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
});
