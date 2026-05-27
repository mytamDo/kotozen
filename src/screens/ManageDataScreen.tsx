import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import * as Clipboard from "expo-clipboard"; // Thêm thư viện Copy
import React, { useMemo, useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Share,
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
import {
  CSVImportError,
  exportDataToCSV,
  importDataFromCSV,
} from "../utils/csv";
import { useTheme } from "../utils/theme";

type Props = NativeStackScreenProps<RootStackParamList, "ManageData">;

export function ManageDataScreen({ navigation }: Props) {
  const {
    importAppendFromCSV,
    importOverwriteFromCSV,
    clearAll,
    vocab,
    knownIds,
  } = useData();
  const theme = useTheme();
  const [csv, setCsv] = useState("");
  const [exportVisible, setExportVisible] = useState(false);
  const [exportFilter, setExportFilter] = useState<"all" | "done" | "notdone">(
    "all",
  );

  const stats = useMemo(() => ({ total: vocab.length }), [vocab.length]);
  const exportItems = useMemo(() => {
    if (exportFilter === "all") return vocab;
    if (exportFilter === "done")
      return vocab.filter((v) => Boolean(knownIds[v.id]));
    return vocab.filter((v) => !knownIds[v.id]);
  }, [vocab, knownIds, exportFilter]);

  const exportCSV = useMemo(
    () => exportDataToCSV(exportItems, { includeHeader: true }),
    [exportItems],
  );

  const exportFileName = useMemo(() => {
    const dt = new Date();
    const yyyy = dt.getFullYear().toString();
    const mm = (dt.getMonth() + 1).toString().padStart(2, "0");
    const dd = dt.getDate().toString().padStart(2, "0");
    const hh = dt.getHours().toString().padStart(2, "0");
    const mi = dt.getMinutes().toString().padStart(2, "0");
    const tag =
      exportFilter === "all"
        ? "all"
        : exportFilter === "done"
          ? "done"
          : "notdone";
    return `Kotozen_${yyyy}${mm}${dd}_${hh}${mi}_${tag}.csv`;
  }, [exportFilter]);

  const validate = (text: string) => {
    try {
      const { items } = importDataFromCSV(text);
      return { ok: true as const, count: items.length };
    } catch (e) {
      return { ok: false as const, error: e };
    }
  };

  const onImportOverwrite = () => {
    const result = validate(csv);
    if (!result.ok) {
      const msg =
        result.error instanceof CSVImportError
          ? result.error.message
          : "CSV format không hợp lệ.";
      Alert.alert("Import thất bại", msg);
      return;
    }
    Alert.alert(
      "Xác nhận ghi đè",
      `Bạn sẽ ghi đè toàn bộ dữ liệu hiện tại.\nSố từ import: ${result.count}.`,
      [
        { text: "Hủy", style: "cancel" },
        {
          text: "Ghi đè",
          style: "destructive",
          onPress: () => {
            importOverwriteFromCSV(csv);
            navigation.goBack();
          },
        },
      ],
    );
  };

  const onImportAppend = () => {
    const result = validate(csv);
    if (!result.ok) {
      const msg =
        result.error instanceof CSVImportError
          ? result.error.message
          : "CSV format không hợp lệ.";
      Alert.alert("Import thất bại", msg);
      return;
    }
    importAppendFromCSV(csv);
    Alert.alert("Thành công", `Đã import thêm ${result.count} từ.`);
  };

  const onClearAll = () => {
    Alert.alert("Xóa toàn bộ dữ liệu?", "Hành động này không thể hoàn tác.", [
      { text: "Hủy", style: "cancel" },
      { text: "Xóa", style: "destructive", onPress: () => clearAll() },
    ]);
  };

  const onShareExport = async () => {
    try {
      await Share.share({ message: `${exportFileName}\n\n${exportCSV}` });
    } catch {
      // ignore
    }
  };

  // Hàm xử lý Copy
  const onCopyExport = async () => {
    try {
      await Clipboard.setStringAsync(exportCSV);
      Alert.alert("Thành công", "Đã copy dữ liệu CSV vào bộ nhớ tạm!");
    } catch (e) {
      Alert.alert("Lỗi", "Không thể copy dữ liệu.");
    }
  };

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: theme.colors.background }]}
      edges={["left", "right", "bottom"]}
    >
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={[
            styles.container,
            { backgroundColor: theme.colors.background },
          ]}
          keyboardShouldPersistTaps="handled"
        >
          <Card>
            <Text style={[styles.h1, { color: theme.colors.text }]}>
              Dán CSV
            </Text>
            <Text style={[styles.p, { color: theme.colors.subtext }]}>
              Định dạng mỗi dòng:
              {"\n"}Mã_Chủ_Đề ; ID ; Tiếng_Nhật ; Kanji ; Romaji ; Tiếng_Việt
              {"\n"}Ví dụ: thoiGian;501;きょう;今日;kyou;Hôm nay
            </Text>
            <View style={{ height: 12 }} />
            <TextInput
              value={csv}
              onChangeText={setCsv}
              placeholder="Dán CSV vào đây..."
              placeholderTextColor={theme.colors.subtext}
              style={[
                styles.input,
                {
                  borderRadius: theme.radius.lg,
                  borderColor: theme.colors.border,
                  color: theme.colors.text,
                  backgroundColor: theme.isDark
                    ? "rgba(255,255,255,0.04)"
                    : "rgba(0,0,0,0.03)",
                },
              ]}
              multiline
              textAlignVertical="top"
              scrollEnabled={true} // Bật tính năng cuộn cho TextInput
              autoCapitalize="none"
              autoCorrect={false}
            />
            <View style={{ height: 12 }} />
            <View style={styles.row}>
              <View style={{ flex: 1 }}>
                <PrimaryButton
                  title="Ghi đè"
                  variant="danger"
                  onPress={onImportOverwrite}
                />
              </View>
              <View style={{ flex: 1 }}>
                <PrimaryButton title="Bổ sung" onPress={onImportAppend} />
              </View>
            </View>
          </Card>

          <Card>
            <Text style={[styles.h2, { color: theme.colors.text }]}>
              Dữ liệu hiện tại
            </Text>
            <Text style={[styles.p, { color: theme.colors.subtext }]}>
              Tổng số từ: {stats.total}
            </Text>
            <View style={{ height: 10 }} />
            <PrimaryButton
              title="Xuất CSV"
              variant="ghost"
              onPress={() => setExportVisible(true)}
            />
            <View style={{ height: 10 }} />
            <PrimaryButton
              title="Clear All"
              variant="danger"
              onPress={onClearAll}
            />
          </Card>
        </ScrollView>
      </KeyboardAvoidingView>

      <Modal
        visible={exportVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setExportVisible(false)}
      >
        <View
          style={[
            styles.backdrop,
            {
              backgroundColor: theme.isDark
                ? "rgba(0,0,0,0.55)"
                : "rgba(17,24,39,0.35)",
            },
          ]}
        >
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => setExportVisible(false)}
          />
          <Card style={{ zIndex: 2 }}>
            <Text style={[styles.h2, { color: theme.colors.text }]}>
              CSV hiện tại
            </Text>
            <Text style={[styles.p, { color: theme.colors.subtext }]}>
              Bạn có thể share ra ngoài, chỉnh sửa rồi paste lại vào ô import.
            </Text>
            <View style={{ height: 10 }} />

            <Text
              style={[styles.p, { color: theme.colors.subtext, marginTop: 0 }]}
            >
              Bộ lọc
            </Text>
            <View style={styles.row}>
              <View style={{ flex: 1 }}>
                <PrimaryButton
                  title="Tất cả"
                  size="sm"
                  variant={exportFilter === "all" ? "primary" : "ghost"}
                  onPress={() => setExportFilter("all")}
                />
              </View>
              <View style={{ flex: 1 }}>
                <PrimaryButton
                  title="Đã thuộc"
                  size="sm"
                  variant={exportFilter === "done" ? "primary" : "ghost"}
                  onPress={() => setExportFilter("done")}
                />
              </View>
              <View style={{ flex: 1 }}>
                <PrimaryButton
                  title="Chưa thuộc"
                  size="sm"
                  variant={exportFilter === "notdone" ? "primary" : "ghost"}
                  onPress={() => setExportFilter("notdone")}
                />
              </View>
            </View>

            <Text
              style={[styles.p, { color: theme.colors.subtext, marginTop: 10 }]}
            >
              Tên file: {exportFileName}
            </Text>
            <View style={{ height: 10 }} />
            <TextInput
              value={exportCSV}
              editable={false}
              multiline
              textAlignVertical="top"
              scrollEnabled={true} // Bật cuộn
              style={[
                styles.exportBox,
                {
                  borderRadius: theme.radius.lg,
                  borderColor: theme.colors.border,
                  color: theme.colors.text,
                  backgroundColor: theme.isDark
                    ? "rgba(255,255,255,0.04)"
                    : "rgba(0,0,0,0.03)",
                },
              ]}
            />
            <View style={{ height: 10 }} />
            <View style={styles.row}>
              <View style={{ flex: 1 }}>
                <PrimaryButton
                  title="Đóng"
                  variant="ghost"
                  onPress={() => setExportVisible(false)}
                />
              </View>
              {/* Bổ sung nút Copy ở giữa */}
              <View style={{ flex: 1 }}>
                <PrimaryButton
                  title="Copy"
                  variant="ghost"
                  onPress={onCopyExport}
                />
              </View>
              <View style={{ flex: 1 }}>
                <PrimaryButton title="Share" onPress={onShareExport} />
              </View>
            </View>
          </Card>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  container: { padding: 16, gap: 12, paddingBottom: 28 },
  h1: { fontSize: 18, fontWeight: "900" },
  h2: { fontSize: 16, fontWeight: "900" },
  p: { marginTop: 6, fontSize: 13, lineHeight: 18 },
  input: {
    height: 220, // Đổi từ minHeight thành height cố định
    borderWidth: 1,
    padding: 12,
    fontSize: 14,
  },
  row: { flexDirection: "row", gap: 10 },
  backdrop: { flex: 1, justifyContent: "center", padding: 16 },
  exportBox: { height: 300, borderWidth: 1, padding: 12, fontSize: 13 },
});
