import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useMemo, useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Card } from "../components/Card";
import { EditNameModal } from "../components/EditNameModal";
import { PrimaryButton } from "../components/PrimaryButton";
import { useData } from "../context/DataContext";
import type { RootStackParamList } from "../navigation/types";
import { useTheme } from "../utils/theme";

type Props = NativeStackScreenProps<RootStackParamList, "ManageGroups">;

export function ManageGroupsScreen({ navigation }: Props) {
  const { groups, topics, createGroup, renameGroup, deleteGroup, setTopicGroup, getTopicDisplayName } = useData();
  const theme = useTheme();
  const [createVisible, setCreateVisible] = useState(false);
  const [renameTarget, setRenameTarget] = useState<{ id: string; name: string } | null>(null);

  const topicCodes = useMemo(() => topics.map((t) => t.topicCode), [topics]);
  const assigned = useMemo(() => {
    const m = new Map<string, string>(); // topicCode -> groupId
    for (const g of groups) for (const code of g.topicCodes) m.set(code, g.id);
    return m;
  }, [groups]);

  const ungrouped = useMemo(
    () => topicCodes.filter((c) => !assigned.has(c)).sort((a, b) => getTopicDisplayName(a).localeCompare(getTopicDisplayName(b))),
    [topicCodes, assigned, getTopicDisplayName]
  );

  const onDelete = (groupId: string, name: string) => {
    Alert.alert("Xóa nhóm?", `Nhóm: ${name}\nCác chủ đề trong nhóm sẽ trở về 'chưa nhóm'.`, [
      { text: "Hủy", style: "cancel" },
      { text: "Xóa", style: "destructive", onPress: () => deleteGroup(groupId) },
    ]);
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.colors.background }]} edges={["left", "right", "bottom"]}>
      <ScrollView contentContainerStyle={[styles.container, { backgroundColor: theme.colors.background }]}>
        <View style={styles.headerRow}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.title, { color: theme.colors.text }]}>Nhóm chủ đề</Text>
            <Text style={[styles.subtitle, { color: theme.colors.subtext }]}>Tạo nhóm và gom các chủ đề vào đúng nhóm.</Text>
          </View>
          <View style={{ width: 130 }}>
            <PrimaryButton title="Tạo nhóm" onPress={() => setCreateVisible(true)} />
          </View>
        </View>

        {groups.map((g) => (
          <Card key={g.id}>
            <View style={styles.groupHeader}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.groupName, { color: theme.colors.text }]}>{g.name}</Text>
                <Text style={[styles.groupMeta, { color: theme.colors.subtext }]}>{g.topicCodes.length} chủ đề</Text>
              </View>
              <View style={{ width: 92 }}>
                <PrimaryButton title="Sửa" variant="ghost" onPress={() => setRenameTarget({ id: g.id, name: g.name })} />
              </View>
              <View style={{ width: 92 }}>
                <PrimaryButton title="Xóa" variant="danger" onPress={() => onDelete(g.id, g.name)} />
              </View>
            </View>

            <View style={{ height: 10 }} />

            {topicCodes.length === 0 ? (
              <Text style={[styles.muted, { color: theme.colors.subtext }]}>Chưa có chủ đề nào.</Text>
            ) : (
              <View style={styles.topicList}>
                {topicCodes
                  .slice()
                  .sort((a, b) => getTopicDisplayName(a).localeCompare(getTopicDisplayName(b)))
                  .map((code) => {
                    const inThis = assigned.get(code) === g.id;
                    return (
                      <Pressable
                        key={code}
                        onPress={() => setTopicGroup(code, inThis ? null : g.id)}
                        style={[
                          styles.topicRow,
                          {
                            borderRadius: theme.radius.pill,
                            borderColor: inThis ? theme.colors.primary : theme.colors.border,
                            backgroundColor: inThis ? theme.colors.primary : theme.colors.surface,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.topicText,
                            { color: inThis ? (theme.isDark ? "#101010" : "#FFFFFF") : theme.colors.text },
                          ]}
                        >
                          {getTopicDisplayName(code)}
                        </Text>
                        <Text
                          style={[
                            styles.topicCode,
                            { color: inThis ? (theme.isDark ? "#101010" : "#FFFFFF") : theme.colors.subtext },
                          ]}
                        >
                          ({code})
                        </Text>
                      </Pressable>
                    );
                  })}
              </View>
            )}
          </Card>
        ))}

        <Card>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Chủ đề chưa nhóm</Text>
          <Text style={[styles.sectionDesc, { color: theme.colors.subtext }]}>
            Nhấn vào nhóm ở trên để gán chủ đề vào nhóm.
          </Text>
          <View style={{ height: 10 }} />
          {ungrouped.length === 0 ? (
            <Text style={[styles.muted, { color: theme.colors.subtext }]}>Không còn chủ đề chưa nhóm.</Text>
          ) : (
            ungrouped.map((code) => (
              <View key={code} style={styles.ungroupedRow}>
                <Text style={[styles.ungroupedText, { color: theme.colors.text }]}>{getTopicDisplayName(code)}</Text>
                <Text style={[styles.ungroupedCode, { color: theme.colors.subtext }]}>({code})</Text>
              </View>
            ))
          )}
          <View style={{ height: 10 }} />
          <PrimaryButton title="Xong" variant="ghost" onPress={() => navigation.goBack()} />
        </Card>
      </ScrollView>

      <EditNameModal
        visible={createVisible}
        title="Tạo nhóm mới"
        placeholder="Tên nhóm (vd: N5 - Từ vựng)"
        confirmText="Tạo"
        onClose={() => setCreateVisible(false)}
        onConfirm={(v) => {
          createGroup(v);
          setCreateVisible(false);
        }}
      />

      <EditNameModal
        visible={Boolean(renameTarget)}
        title="Đổi tên nhóm"
        initialValue={renameTarget?.name ?? ""}
        placeholder="Tên nhóm"
        onClose={() => setRenameTarget(null)}
        onConfirm={(v) => {
          if (renameTarget) renameGroup(renameTarget.id, v);
          setRenameTarget(null);
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  container: { padding: 16, gap: 12, paddingBottom: 28 },
  headerRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  title: { fontSize: 22, fontWeight: "900" },
  subtitle: { marginTop: 4, fontSize: 13, lineHeight: 18 },
  groupHeader: { flexDirection: "row", alignItems: "center", gap: 10 },
  groupName: { fontSize: 16, fontWeight: "900" },
  groupMeta: { marginTop: 4, fontSize: 12 },
  topicList: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  topicRow: {
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 8,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  topicText: { fontSize: 13, fontWeight: "800" },
  topicCode: { fontSize: 12 },
  sectionTitle: { fontSize: 15, fontWeight: "900" },
  sectionDesc: { marginTop: 6, fontSize: 13, lineHeight: 18 },
  muted: { fontSize: 13 },
  ungroupedRow: { flexDirection: "row", gap: 6, paddingVertical: 6 },
  ungroupedText: { fontSize: 13, fontWeight: "800" },
  ungroupedCode: { fontSize: 13 },
});

