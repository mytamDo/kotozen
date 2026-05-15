import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import type { TopicSummary } from "../types/data";
import { useTheme } from "../utils/theme";
import { Card } from "./Card";
import { PrimaryButton } from "./PrimaryButton";
import { ProgressBar } from "./ProgressBar";

export function TopicCard(props: {
  topic: TopicSummary;
  onOpen: () => void;
  onFlashcard: () => void;
  onQuiz: () => void;
}) {
  const { topic, onOpen, onFlashcard, onQuiz } = props;
  const theme = useTheme();

  return (
    <Pressable onPress={onOpen}>
      {({ pressed }) => (
        <Card style={[styles.card, { opacity: pressed ? 0.9 : 1 }]}>
          <View style={{ gap: theme.spacing.sm }}>
            <View style={{ gap: 2 }}>
              <Text style={[styles.title, { color: theme.colors.text }]} numberOfLines={1}>
                {topic.displayName}
              </Text>
              {topic.displayName !== topic.topicCode && (
                <Text style={[styles.code, { color: theme.colors.subtext }]} numberOfLines={1}>
                  {topic.topicCode}
                </Text>
              )}
            </View>

            <Text style={[styles.meta, { color: theme.colors.subtext }]}>
              {topic.total} từ • Đã thuộc {topic.known}
            </Text>

            <Text style={[styles.meta2, { color: theme.colors.subtext }]}>
              Cập nhật: {formatDateTime(topic.updatedAt)}
            </Text>

            <ProgressBar progress={topic.progress} height={7} />

            <View style={styles.row}>
              <View style={{ flex: 1 }}>
                <PrimaryButton
                  title="Flashcard"
                  size="sm"
                  variant="ghost"
                  onPress={onFlashcard}
                />
              </View>
              <View style={{ flex: 1 }}>
                <PrimaryButton
                  title="Quiz"
                  size="sm"
                  onPress={onQuiz}
                />
              </View>
            </View>
          </View>
        </Card>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    paddingVertical: 14,
  },
  title: { fontSize: 16, fontWeight: "900", letterSpacing: 0.2 },
  code: { fontSize: 12 },
  meta: { fontSize: 13, fontWeight: "600" },
  meta2: { fontSize: 12, fontWeight: "600" },
  row: { flexDirection: "row", gap: 10, marginTop: 4 },
});

function formatDateTime(ms: number) {
  const d = new Date(ms);
  const dd = d.getDate().toString().padStart(2, "0");
  const mm = (d.getMonth() + 1).toString().padStart(2, "0");
  const hh = d.getHours().toString().padStart(2, "0");
  const mi = d.getMinutes().toString().padStart(2, "0");
  return `${dd}/${mm} ${hh}:${mi}`;
}

