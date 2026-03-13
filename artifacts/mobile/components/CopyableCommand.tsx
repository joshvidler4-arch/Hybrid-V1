import { Feather } from "@expo/vector-icons";
import * as Clipboard from "expo-clipboard";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import Colors from "@/constants/colors";

type Props = {
  command: string;
  label?: string;
  note?: string;
};

const C = Colors.dark;

export function CopyableCommand({ command, label, note }: Props) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await Clipboard.setStringAsync(command);
    if (Platform.OS !== "web") {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <View style={styles.wrapper}>
      {label && <Text style={styles.label}>{label}</Text>}
      <Pressable
        onPress={handleCopy}
        style={({ pressed }) => [styles.container, pressed && styles.pressed]}
      >
        <Text style={styles.command} selectable>
          {command}
        </Text>
        <View style={[styles.copyBtn, copied && styles.copyBtnActive]}>
          <Feather
            name={copied ? "check" : "copy"}
            size={14}
            color={copied ? C.tint : C.textMuted}
          />
        </View>
      </Pressable>
      {note && <Text style={styles.note}>{note}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: 6,
    marginBottom: 12,
  },
  label: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
    color: Colors.dark.textMuted,
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  container: {
    backgroundColor: C.codeBlock,
    borderWidth: 1,
    borderColor: C.codeBorder,
    borderRadius: 8,
    padding: 12,
    paddingRight: 44,
    flexDirection: "row",
    alignItems: "flex-start",
    position: "relative",
  },
  pressed: {
    opacity: 0.85,
    borderColor: C.tint + "40",
  },
  command: {
    fontFamily: Platform.select({ ios: "Menlo", android: "monospace", default: "monospace" }),
    fontSize: 13,
    color: C.tint,
    flex: 1,
    lineHeight: 20,
  },
  copyBtn: {
    position: "absolute",
    right: 10,
    top: 10,
    width: 28,
    height: 28,
    borderRadius: 6,
    backgroundColor: C.border,
    alignItems: "center",
    justifyContent: "center",
  },
  copyBtnActive: {
    backgroundColor: C.highlight,
    borderWidth: 1,
    borderColor: C.tint + "40",
  },
  note: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: C.textMuted,
    fontStyle: "italic",
  },
});
