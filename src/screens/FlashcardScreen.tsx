import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Alert,
  Animated,
  Dimensions,
  Easing,
  Pressable,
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
// Cho phép thẻ dài hơn chiều ngang (tỷ lệ 1 : 1.3) để chứa chữ thoải mái hơn trước khi co nhỏ
const CARD_H = CARD_W * 1.3;

export function FlashcardScreen({ navigation, route }: Props) {
  const { topicCode } = route.params;
  const mode = (route.params as any)?.mode;
  const { getItemsByTopic, setKnown, isKnown, knownIds, getTopicDisplayName } =
    useData();
  const theme = useTheme();

  const initialKnownIds = useRef(knownIds).current;
  const topicName = getTopicDisplayName(topicCode);

  const items = useMemo(() => {
    const all = getItemsByTopic(topicCode);
    if (mode === "unlearned") {
      return all.filter((it) => !initialKnownIds[it.id]);
    }
    if (mode === "learned") {
      return all.filter((it) => initialKnownIds[it.id]);
    }
    return all;
  }, [getItemsByTopic, topicCode, mode, initialKnownIds]);

  const [index, setIndex] = useState(0);
  const current = items[index];

  const flip = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    flip.setValue(0);
    setIndex(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
      Alert.alert(
        "Hoàn thành",
        "Bạn đã xem hết flashcard trong danh sách này.",
        [{ text: "OK", onPress: () => navigation.goBack() }],
      );
      return;
    }
    setIndex((i) => i + 1);
  };

  const onPrev = () => {
    setIndex((i) => Math.max(0, i - 1));
  };

  if (!items.length) {
    let emptyTitle = "Chủ đề chưa có từ";
    let emptyDesc = "Hãy import dữ liệu trước.";
    if (mode === "unlearned") {
      emptyTitle = "Tuyệt vời!";
      emptyDesc = "Chủ đề này không còn từ nào chưa thuộc.";
    } else if (mode === "learned") {
      emptyTitle = "Rất tiếc";
      emptyDesc = "Bạn chưa thuộc từ nào trong chủ đề này để ôn tập.";
    }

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
              {emptyTitle}
            </Text>
            <Text style={[styles.emptyDesc, { color: theme.colors.subtext }]}>
              {emptyDesc}
            </Text>
            <View style={{ height: 16 }} />
            <PrimaryButton
              title="Quay lại"
              variant="ghost"
              onPress={() => navigation.goBack()}
            />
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
        {/* TIÊU ĐỀ TRANG & TÊN CHỦ ĐỀ */}
        <View style={styles.pageHeader}>
          <Text style={[styles.pageTitle, { color: theme.colors.text }]}>
            Flashcard
          </Text>
          <Text style={[styles.pageSubtitle, { color: theme.colors.primary }]}>
            {topicName}
          </Text>
        </View>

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

        <View style={{ height: 20 }} />

        <Pressable onPress={toggleFlip} style={{ alignItems: "center" }}>
          <View style={{ width: CARD_W, height: CARD_H }}>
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
              <View style={styles.cardContent}>
                <Text
                  style={[styles.jp, { color: theme.colors.text }]}
                  adjustsFontSizeToFit
                  numberOfLines={4}
                  minimumFontScale={0.4}
                >
                  {current.japanese}
                </Text>

                {Boolean(current.kanji?.trim()) && (
                  <Text
                    style={[styles.kanji, { color: theme.colors.text }]}
                    adjustsFontSizeToFit
                    numberOfLines={3}
                    minimumFontScale={0.5}
                  >
                    {current.kanji}
                  </Text>
                )}
              </View>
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
              <View style={styles.cardContent}>
                {Boolean(current.romaji?.trim()) && (
                  <Text
                    style={[
                      styles.romaji,
                      { color: theme.isDark ? theme.colors.text : "#E0E0E0" },
                    ]}
                    adjustsFontSizeToFit
                    numberOfLines={3}
                    minimumFontScale={0.5}
                  >
                    {current.romaji}
                  </Text>
                )}
                <Text
                  style={[
                    styles.vi,
                    { color: theme.isDark ? theme.colors.text : "#E0E0E0" },
                  ]}
                  adjustsFontSizeToFit
                  numberOfLines={6}
                  minimumFontScale={0.4}
                >
                  {current.vietnamese}
                </Text>
              </View>
              <Text style={[styles.tapHint, { color: theme.colors.subtext }]}>
                Chạm để lật
              </Text>
            </Animated.View>
          </View>
        </Pressable>

        <View style={styles.bottomNavArea}>
          <View style={styles.actionsRow}>
            <View style={{ flex: 1 }}>
              <PrimaryButton
                title="Thẻ trước"
                size="sm"
                variant="ghost"
                onPress={onPrev}
                disabled={index === 0}
              />
            </View>
            <View style={{ flex: 1 }}>
              <PrimaryButton
                title="Chưa thuộc"
                size="sm"
                variant="danger"
                onPress={() => onMark(false)}
              />
            </View>
            <View style={{ flex: 1 }}>
              <PrimaryButton
                title="Đã thuộc"
                size="sm"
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
  pageHeader: { marginBottom: 16, alignItems: "center" },
  pageTitle: { fontSize: 24, fontWeight: "900", letterSpacing: 0.5 },
  pageSubtitle: {
    fontSize: 16,
    fontWeight: "800",
    marginTop: 4,
    textAlign: "center",
  },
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
    position: "absolute",
    width: CARD_W,
    height: CARD_H,
    borderWidth: 1,
    padding: 28,
    backfaceVisibility: "hidden",
  },
  cardBack: {},
  cardContent: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    width: "100%",
    marginBottom: 20, // Chừa chỗ cho dòng chữ "Chạm để lật"
  },
  jp: { fontSize: 46, fontWeight: "900", textAlign: "center" },
  kanji: {
    marginTop: 12,
    fontSize: 28,
    fontWeight: "800",
    textAlign: "center",
  },
  romaji: {
    fontSize: 22,
    fontWeight: "800",
    textAlign: "center",
    marginBottom: 12,
  },
  vi: { fontSize: 26, fontWeight: "900", textAlign: "center" },
  tapHint: {
    position: "absolute",
    bottom: 14,
    alignSelf: "center",
    fontSize: 12,
  },
  bottomNavArea: {
    flex: 1,
    justifyContent: "center",
  },
  actionsRow: {
    flexDirection: "row",
    gap: 8,
    paddingHorizontal: 4,
  },
  emptyTitle: { fontSize: 18, fontWeight: "900" },
  emptyDesc: { marginTop: 6, fontSize: 14, lineHeight: 22 },
});
