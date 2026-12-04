import { t } from "@lingui/core/macro";
import type { ImperativeRouter, NativeStackNavigationOptions } from "expo-router";
import { Pressable, View } from "react-native";
import { iosAtLeast } from "../../../lib/native/native-controls";
import { NativeSymbol } from "../../native/native-symbol";

export function openInvite(router: ImperativeRouter) {
  router.push("/invite");
}

/**
 * A chat header's right side: New session button, plus group settings or invite gift.
 */
export function threadHeaderRight({
  inGroup,
  readOnly,
  color,
  onGroupSettings,
  onInvite,
  onNewSession,
}: {
  inGroup: boolean;
  readOnly: boolean;
  color: string;
  onGroupSettings: () => void;
  /** Opens the invite sheet; absent when the account cannot invite. */
  onInvite?: () => void;
  onNewSession?: () => void;
}): NativeStackNavigationOptions {
  const secondaryLabel = inGroup ? t`Group settings` : t`Invite a friend`;
  const onSecondaryPress = inGroup ? onGroupSettings : onInvite;
  if (readOnly || (!onSecondaryPress && !onNewSession)) {
    return { headerRight: undefined, unstable_headerRightItems: undefined };
  }
  const items: Array<{
    type: "button";
    label: string;
    accessibilityLabel: string;
    icon: { type: "sfSymbol"; name: string };
    onPress: () => void;
  }> = [];
  if (onNewSession) {
    items.push({
      type: "button" as const,
      label: t`New session`,
      accessibilityLabel: t`New session`,
      icon: { type: "sfSymbol" as const, name: "plus.bubble" },
      onPress: onNewSession,
    });
  }
  if (onSecondaryPress) {
    items.push({
      type: "button" as const,
      label: secondaryLabel,
      accessibilityLabel: secondaryLabel,
      icon: { type: "sfSymbol" as const, name: inGroup ? "gearshape" : "gift" },
      onPress: onSecondaryPress,
    });
  }
  return {
    ...(iosAtLeast(26)
      ? { unstable_headerRightItems: () => items }
      : { unstable_headerRightItems: undefined }),
    headerRight: () => (
      <View style={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
        {onNewSession ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t`New session`}
            hitSlop={8}
            onPress={onNewSession}
          >
            <NativeSymbol
              ios="plus.bubble"
              android="add-circle-outline"
              size={22}
              color={color}
            />
          </Pressable>
        ) : null}
        {onSecondaryPress ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={secondaryLabel}
            hitSlop={8}
            onPress={onSecondaryPress}
          >
            <NativeSymbol
              ios={inGroup ? "gearshape" : "gift"}
              android={inGroup ? "settings-outline" : "gift-outline"}
              size={21}
              color={color}
            />
          </Pressable>
        ) : null}
      </View>
    ),
  };
}
