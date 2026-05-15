import React, { useEffect, useState } from "react";
import { Modal, Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import { Card } from "./Card";
import { PrimaryButton } from "./PrimaryButton";
import { useTheme } from "../utils/theme";

export function EditNameModal(props: {
  visible: boolean;
  title: string;
  initialValue?: string;
  placeholder?: string;
  confirmText?: string;
  onClose: () => void;
  onConfirm: (value: string) => void;
}) {
  const { visible, title, initialValue = "", placeholder, confirmText = "Lưu", onClose, onConfirm } = props;
  const [value, setValue] = useState(initialValue);
  const theme = useTheme();

  useEffect(() => {
    if (visible) setValue(initialValue);
  }, [visible, initialValue]);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={[styles.backdrop, { backgroundColor: theme.isDark ? "rgba(0,0,0,0.55)" : "rgba(17,24,39,0.35)" }]}>
        <Card style={styles.sheet}>
          <Text style={[styles.title, { color: theme.colors.text }]}>{title}</Text>
          <TextInput
            value={value}
            onChangeText={setValue}
            placeholder={placeholder}
            placeholderTextColor={theme.colors.subtext}
            style={[
              styles.input,
              {
                borderRadius: theme.radius.md,
                borderColor: theme.colors.border,
                color: theme.colors.text,
                backgroundColor: theme.isDark ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.03)",
              },
            ]}
            autoCapitalize="none"
            autoCorrect={false}
          />
          <View style={{ height: 10 }} />
          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <PrimaryButton title="Hủy" variant="ghost" onPress={onClose} />
            </View>
            <View style={{ flex: 1 }}>
              <PrimaryButton title={confirmText} onPress={() => onConfirm(value)} />
            </View>
          </View>
        </Card>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: "center",
    padding: 16,
  },
  sheet: { zIndex: 2 },
  title: { fontSize: 16, fontWeight: "900" },
  input: {
    marginTop: 10,
    height: 48,
    borderWidth: 1,
    paddingHorizontal: 12,
    fontSize: 14,
  },
  row: { flexDirection: "row", gap: 10 },
});

