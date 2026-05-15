import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Card } from "../components/Card";
import { PrimaryButton } from "../components/PrimaryButton";
import type { RootStackParamList } from "../navigation/types";
import { useTheme } from "../utils/theme";

type Props = NativeStackScreenProps<RootStackParamList, "Result">;

export function ResultScreen({ navigation, route }: Props) {
  const { correct, total, topicCode } = route.params;
  const theme = useTheme();
  const pct = total > 0 ? Math.round((correct / total) * 100) : 0;

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.colors.background }]} edges={["left", "right", "bottom"]}>
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <Card>
          <Text style={[styles.title, { color: theme.colors.text }]}>Kết quả</Text>
          <Text style={[styles.score, { color: theme.colors.text }]}>
            {correct}/{total} đúng • {pct}%
          </Text>
          <Text style={[styles.desc, { color: theme.colors.subtext }]}>Chủ đề: {topicCode}</Text>
        </Card>

        <PrimaryButton title="Làm lại Quiz" onPress={() => navigation.replace("Quiz", { topicCode })} />
        <PrimaryButton title="Về Chủ đề" variant="ghost" onPress={() => navigation.replace("TopicDetail", { topicCode })} />
        <PrimaryButton title="Về Home" variant="ghost" onPress={() => navigation.popToTop()} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  container: { flex: 1, padding: 16, gap: 12, justifyContent: "center" },
  title: { fontSize: 20, fontWeight: "900" },
  score: { marginTop: 10, fontSize: 18, fontWeight: "900" },
  desc: { marginTop: 6, fontSize: 13 },
});

