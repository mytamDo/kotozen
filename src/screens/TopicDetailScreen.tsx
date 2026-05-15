import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useState } from "react";
import { Alert, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Card } from "../components/Card";
import { EditNameModal } from "../components/EditNameModal";
import { PrimaryButton } from "../components/PrimaryButton";
import { useData } from "../context/DataContext";
import type { RootStackParamList } from "../navigation/types";
import { useTheme } from "../utils/theme";

type Props = NativeStackScreenProps<RootStackParamList, "TopicDetail">;

export function TopicDetailScreen({ navigation, route }: Props) {
  const { topicCode } = route.params;
  const { getKnownCountByTopic, resetTopicProgress, getTopicDisplayName, renameTopic } = useData();
  const theme = useTheme();
  const stats = getKnownCountByTopic(topicCode);
  const [renameVisible, setRenameVisible] = useState(false);
  const displayName = getTopicDisplayName(topicCode);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.colors.background }]} edges={["left", "right", "bottom"]}>
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <Card>
          <View style={styles.titleRow}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.title, { color: theme.colors.text }]}>{displayName}</Text>
              {displayName !== topicCode && <Text style={[styles.codeSub, { color: theme.colors.subtext }]}>({topicCode})</Text>}
            </View>
            <View style={{ width: 120 }}>
              <PrimaryButton title="Đổi tên" variant="ghost" onPress={() => setRenameVisible(true)} />
            </View>
          </View>
          <Text style={[styles.meta, { color: theme.colors.subtext }]}>
            {stats.known}/{stats.total} đã thuộc • {Math.round(stats.progress * 100)}%
          </Text>
        </Card>

        <View style={{ height: 8 }} />

        <PrimaryButton title="Học với Flashcard" onPress={() => navigation.navigate("Flashcard", { topicCode })} />
        <PrimaryButton title="Kiểm tra Quizz" variant="ghost" onPress={() => navigation.navigate("Quiz", { topicCode })} />

        <View style={{ height: 18 }} />

        <Card>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Tiến độ</Text>
          <Text style={[styles.sectionDesc, { color: theme.colors.subtext }]}>
            Reset sẽ đưa toàn bộ từ trong chủ đề về trạng thái {"\""}Chưa thuộc{"\""}.
          </Text>
          <View style={{ height: 10 }} />
          <PrimaryButton
            title="Reset Tiến độ"
            variant="danger"
            onPress={() =>
              Alert.alert("Reset tiến độ?", `Chủ đề: ${topicCode}`, [
                { text: "Hủy", style: "cancel" },
                { text: "Reset", style: "destructive", onPress: () => resetTopicProgress(topicCode) },
              ])
            }
          />
        </Card>
      </View>

      <EditNameModal
        visible={renameVisible}
        title="Đổi tên chủ đề"
        initialValue={displayName === topicCode ? "" : displayName}
        placeholder='Tên hiển thị (vd: "Thời gian")'
        confirmText="Lưu"
        onClose={() => setRenameVisible(false)}
        onConfirm={(v) => {
          renameTopic(topicCode, v);
          setRenameVisible(false);
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  container: { flex: 1, padding: 16, gap: 10 },
  titleRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  title: { fontSize: 20, fontWeight: "900" },
  codeSub: { marginTop: 2, fontSize: 12 },
  meta: { marginTop: 6, fontSize: 13 },
  sectionTitle: { fontSize: 16, fontWeight: "900" },
  sectionDesc: { marginTop: 6, fontSize: 13, lineHeight: 18 },
});

