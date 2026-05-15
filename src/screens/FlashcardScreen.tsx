import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { Alert, Animated, Dimensions, Easing, Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Card } from "../components/Card";
import { PrimaryButton } from "../components/PrimaryButton";
import { useData } from "../context/DataContext";
import type { RootStackParamList } from "../navigation/types";
import { useTheme } from "../utils/theme";

type Props = NativeStackScreenProps<RootStackParamList, "Flashcard">;

const { width: SCREEN_W } = Dimensions.get("window");
const CARD_W = Math.min(360, SCREEN_W - 32);
const CARD_H = 360;

export function FlashcardScreen({ navigation, route }: Props) {
  const { topicCode } = route.params;
  const { getItemsByTopic, setKnown, isKnown } = useData();
  const theme = useTheme();
  const items = useMemo(() => getItemsByTopic(topicCode), [getItemsByTopic, topicCode]);

  const [index, setIndex] = useState(0);
  const current = items[index];

  const flip = useRef(new Animated.Value(0)).current; // 0..180

  useEffect(() => {
    flip.setValue(0);
    setIndex(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [topicCode]);

  useEffect(() => {
    flip.setValue(0);
  }, [flip, index]);

  const frontRotate = flip.interpolate({ inputRange: [0, 180], outputRange: ["0deg", "180deg"] });
  const backRotate = flip.interpolate({ inputRange: [0, 180], outputRange: ["180deg", "360deg"] });

  const toggleFlip = () => {
    // Allow rapid taps by interrupting the current animation and toggling based on the current value.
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
      <SafeAreaView style={[styles.safe, { backgroundColor: theme.colors.background }]} edges={["left", "right", "bottom"]}>
        <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
          <Card>
            <Text style={[styles.emptyTitle, { color: theme.colors.text }]}>Chủ đề chưa có từ</Text>
            <Text style={[styles.emptyDesc, { color: theme.colors.subtext }]}>Hãy import dữ liệu trước.</Text>
          </Card>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.colors.background }]} edges={["left", "right", "bottom"]}>
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <View style={styles.topRow}>
          <Text style={[styles.counter, { color: theme.colors.text }]}>
            {index + 1}/{items.length}
          </Text>
          <Text
            style={[
              styles.badge,
              {
                color: current && isKnown(current.id) ? (theme.isDark ? "#101010" : "#FFFFFF") : theme.colors.text,
                borderColor: current && isKnown(current.id) ? theme.colors.success : theme.colors.border,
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
              <Text style={[styles.jp, { color: theme.colors.text }]}>{current.japanese}</Text>
              {Boolean(current.kanji?.trim()) && <Text style={[styles.kanji, { color: theme.colors.text }]}>{current.kanji}</Text>}
              <Text style={[styles.tapHint, { color: theme.colors.subtext }]}>Chạm để lật</Text>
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
              {Boolean(current.romaji?.trim()) && <Text style={[styles.romaji, { color: theme.isDark ? theme.colors.text : "#E0E0E0" }]}>{current.romaji}</Text>}
              <Text style={[styles.vi, { color: theme.isDark ? theme.colors.text : "#E0E0E0" }]}>{current.vietnamese}</Text>
              <Text style={[styles.tapHint, { color: theme.colors.subtext }]}>Chạm để lật</Text>
            </Animated.View>
          </View>
        </Pressable>

        <View style={{ flex: 1 }} />

        <View style={styles.actionsRow}>
          <View style={{ flex: 1 }}>
            <PrimaryButton title="Chưa thuộc" variant="danger" onPress={() => onMark(false)} />
          </View>
          <View style={{ flex: 1 }}>
            <PrimaryButton title="Đã thuộc" variant="success" onPress={() => onMark(true)} />
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  container: { flex: 1, padding: 16 },
  topRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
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
    alignItems: "center",
    justifyContent: "center",
    padding: 18,
    backfaceVisibility: "hidden",
  },
  cardBack: {},
  jp: { fontSize: 56, fontWeight: "900", textAlign: "center" },
  kanji: { marginTop: 10, fontSize: 32, fontWeight: "800", textAlign: "center" },
  romaji: { fontSize: 24, fontWeight: "800", textAlign: "center" },
  vi: { marginTop: 10, fontSize: 28, fontWeight: "900", textAlign: "center" },
  tapHint: { position: "absolute", bottom: 14, fontSize: 12 },
  actionsRow: { flexDirection: "row", gap: 12, paddingBottom: 6 },
  emptyTitle: { fontSize: 16, fontWeight: "900" },
  emptyDesc: { marginTop: 6, fontSize: 14 },
});

