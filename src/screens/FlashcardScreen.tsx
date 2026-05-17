import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Alert,
  Animated,
  Dimensions,
  Easing,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Card } from "../components/Card";
import { PrimaryButton } from "../components/PrimaryButton";
import { useData } from "../context/DataContext";
import type { RootStackParamList } from "../navigation/types";
import { useTheme } from "../utils/theme";

type Props = NativeStackScreenProps<RootStackParamList, "Flashcard">;

const { width: SCREEN_W } = Dimensions.get("window");
const CARD_W = Math.min(360, SCREEN_W - 32);
// Dẹp bỏ chiều cao CARD_H cố định để thẻ tự động co giãn theo nội dung

export function FlashcardScreen({ navigation, route }: Props) {
  const { topicCode } = route.params;
  const { getItemsByTopic, setKnown, isKnown } = useData();
  const theme = useTheme();
  const items = useMemo(
    () => getItemsByTopic(topicCode),
    [getItemsByTopic, topicCode],
  );

  const [index, setIndex] = useState(0);
  const current = items[index];

  const flip = useRef(new Animated.Value(0)).current; // 0..180

  useEffect(() => {
    flip.setValue(0);
    setIndex(0);
  }, [topicCode]);

  useEffect(() => {
    flip.setValue(0);
  }, [flip, index]);

  const frontRotate = flip.interpolate({
    inputRange: [0, 180],
    outputRange: ["0deg", "180deg"],
  });
  const backRotate = flip.interpolate({
    inputRange: [0, 180],
    outputRange: ["180deg", "360deg"],
  });

  const toggleFlip = () => {
    flip.stopAnimation((v) => {
      const target = v > 90 ? 0 : 180;
      Animated.timing(flip, {
        toValue: target,
        duration: 120,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start();
    });
  };

  const onMark = (known: boolean) => {
    if (!current) return;
    setKnown(current.id, known);
    if (index + 1 >= items.length) {
      Alert.alert("Hoàn thành", "Bạn đã xem hết flashcard trong chủ đề này.", [
        { text: "OK", onPress: () => navigation.goBack() },
      ]);
      return;
    }
    setIndex((i) => i + 1);
  };

  if (!items.length) {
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
            <Text style={[styles.emptyTitle, { color: theme.colors.text }]}>
              Chủ đề chưa có từ
            </Text>
            <Text style={[styles.emptyDesc, { color: theme.colors.subtext }]}>
              Hãy import dữ liệu trước.
            </Text>
          </Card>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: theme.colors.background }]}
      edges={["left", "right", "bottom"]}
    >
      <View
        style={[styles.container, { backgroundColor: theme.colors.background }]}
      >
        <View style={styles.topRow}>
          <Text style={[styles.counter, { color: theme.colors.text }]}>
            {index + 1}/{items.length}
          </Text>
          <Text
            style={[
              styles.badge,
              {
                color:
                  current && isKnown(current.id)
                    ? theme.isDark
                      ? "#101010"
                      : "#FFFFFF"
                    : theme.colors.text,
                borderColor:
                  current && isKnown(current.id)
                    ? theme.colors.success
                    : theme.colors.border,
                backgroundColor:
                  current && isKnown(current.id)
                    ? theme.colors.success
                    : theme.isDark
                      ? "rgba(255,255,255,0.06)"
                      : "rgba(0,0,0,0.03)",
              },
            ]}
          >
            {current && isKnown(current.id) ? "ĐÃ THUỘC" : "CHƯA THUỘC"}
          </Text>
        </View>

        <View style={{ height: 16 }} />

        <Pressable onPress={toggleFlip} style={{ alignItems: "center" }}>
          <View style={{ width: CARD_W }}>
            <Animated.View
              style={[
                styles.cardFace,
                {
                  transform: [{ rotateY: frontRotate }],
                  borderRadius: theme.radius.lg,
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.border,
                },
              ]}
            >
              {/* SỬ DỤNG SCROLLVIEW BÊN TRONG ĐỂ CHỐNG TRÀN CHỮ */}
              <ScrollView
                style={{ width: "100%" }}
                contentContainerStyle={styles.cardContent}
                showsVerticalScrollIndicator={false}
              >
                <Text style={[styles.jp, { color: theme.colors.text }]}>
                  {current.japanese}
                </Text>
                {Boolean(current.kanji?.trim()) && (
                  <Text style={[styles.kanji, { color: theme.colors.text }]}>
                    {current.kanji}
                  </Text>
                )}
              </ScrollView>
              <Text style={[styles.tapHint, { color: theme.colors.subtext }]}>
                Chạm để lật
              </Text>
            </Animated.View>

            <Animated.View
              style={[
                styles.cardFace,
                styles.cardBack,
                {
                  transform: [{ rotateY: backRotate }],
                  borderRadius: theme.radius.lg,
                  backgroundColor: theme.isDark ? "#101010" : "#1E1E1E",
                  borderColor: theme.isDark ? "#101010" : "#1E1E1E",
                },
              ]}
            >
              <ScrollView
                style={{ width: "100%" }}
                contentContainerStyle={styles.cardContent}
                showsVerticalScrollIndicator={false}
              >
                {Boolean(current.romaji?.trim()) && (
                  <Text
                    style={[
                      styles.romaji,
                      { color: theme.isDark ? theme.colors.text : "#E0E0E0" },
                    ]}
                  >
                    {current.romaji}
                  </Text>
                )}
                <Text
                  style={[
                    styles.vi,
                    { color: theme.isDark ? theme.colors.text : "#E0E0E0" },
                  ]}
                >
                  {current.vietnamese}
                </Text>
              </ScrollView>
              <Text style={[styles.tapHint, { color: theme.colors.subtext }]}>
                Chạm để lật
              </Text>
            </Animated.View>
          </View>
        </Pressable>

        {/* Khung chứa cụm 3 nút tự động căn giữa dọc khoảng trống còn lại */}
        <View style={styles.centeredActionsWrapper}>
          <View style={styles.actionsRow}>
            <View style={{ flex: 1 }}>
              <PrimaryButton
                title="Về trước"
                variant="ghost"
                disabled={index === 0}
                onPress={() => setIndex((i) => Math.max(0, i - 1))}
              />
            </View>
            <View style={{ flex: 1 }}>
              <PrimaryButton
                title="Chưa thuộc"
                variant="danger"
                onPress={() => onMark(false)}
              />
            </View>
            <View style={{ flex: 1 }}>
              <PrimaryButton
                title="Đã thuộc"
                variant="success"
                onPress={() => onMark(true)}
              />
            </View>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  container: { flex: 1, padding: 16 },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  counter: { fontSize: 14, fontWeight: "900" },
  badge: {
    fontSize: 12,
    fontWeight: "900",
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  cardFace: {
    position: "relative", // Chuyển sang relative để co giãn tự nhiên
    width: CARD_W,
    minHeight: 360, // Chiều cao tối thiểu, nhưng có thể dài ra
    borderWidth: 1,
    alignItems: "center",
    paddingVertical: 32, // Tăng padding dọc để an toàn cho content dài
    paddingHorizontal: 18,
    backfaceVisibility: "hidden",
  },
  cardBack: {
    position: "absolute", // Back face vẫn cần absolute
    top: 0,
    bottom: 0,
  },
  cardContent: {
    alignItems: "center",
    justifyContent: "center",
    flexGrow: 1, // Để content luôn căn giữa khi chữ ngắn
  },
  jp: { fontSize: 56, fontWeight: "900", textAlign: "center" },
  kanji: {
    marginTop: 10,
    fontSize: 32,
    fontWeight: "800",
    textAlign: "center",
  },
  romaji: { fontSize: 24, fontWeight: "800", textAlign: "center" },
  vi: { marginTop: 10, fontSize: 28, fontWeight: "900", textAlign: "center" },
  tapHint: { fontSize: 12, marginTop: 18 }, // Đẩy hint xuống dưới cùng ScrollView
  centeredActionsWrapper: { flex: 1, justifyContent: "center" },
  actionsRow: { flexDirection: "row", gap: 10 },
  emptyTitle: { fontSize: 16, fontWeight: "900" },
  emptyDesc: { marginTop: 6, fontSize: 14 },
});
