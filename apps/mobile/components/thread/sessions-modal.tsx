import { useLingui } from "@lingui/react/macro";
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useMobileTokens } from "../../lib/native/native";
import { NativeSymbol } from "../native/native-symbol";

export interface MobileThreadSession {
  id: string;
  title: string;
  startSeq: number;
  endSeq: number;
  summary?: string | null;
  createdAt: string;
}

export function SessionsModal({
  visible,
  onClose,
  loading,
  creating,
  deletingId,
  sessionStartSeq,
  nextMessageSeq,
  sessions,
  selectedSessionId,
  onSelectSession,
  onNewSession,
  onDeleteSession,
}: {
  visible: boolean;
  onClose: () => void;
  loading: boolean;
  creating: boolean;
  deletingId: string | null;
  sessionStartSeq: number;
  nextMessageSeq: number;
  sessions: MobileThreadSession[];
  selectedSessionId: string | null;
  onSelectSession: (sessionId: string | null) => void;
  onNewSession: () => void;
  onDeleteSession: (sessionId: string) => void;
}) {
  const tokens = useMobileTokens();
  const { t } = useLingui();
  const currentCount = Math.max(0, nextMessageSeq - sessionStartSeq);
  const pastSessions = [...sessions].reverse();

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <SafeAreaView style={[styles.root, { backgroundColor: tokens.background }]}>
        <View style={[styles.header, { borderBottomColor: tokens.border }]}>
          <Text style={[styles.headerTitle, { color: tokens.foreground }]}>{t`Sessions`}</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t`Close`}
            hitSlop={10}
            onPress={onClose}
            style={styles.closeBtn}
          >
            <NativeSymbol ios="xmark" android="close" size={20} color={tokens.mutedForeground} />
          </Pressable>
        </View>

        <View style={styles.newWrap}>
          <Pressable
            accessibilityRole="button"
            disabled={creating}
            onPress={onNewSession}
            style={({ pressed }) => [
              styles.newBtn,
              {
                backgroundColor: tokens.primary,
                opacity: creating ? 0.6 : pressed ? 0.85 : 1,
              },
            ]}
          >
            {creating ? (
              <ActivityIndicator size="small" color={tokens.primaryForeground} />
            ) : (
              <NativeSymbol
                ios="plus"
                android="add"
                size={18}
                color={tokens.primaryForeground}
              />
            )}
            <Text style={[styles.newBtnText, { color: tokens.primaryForeground }]}>
              {t`New session`}
            </Text>
          </Pressable>
        </View>

        <ScrollView contentContainerStyle={styles.listContent}>
          <Text style={[styles.sectionLabel, { color: tokens.mutedForeground }]}>{t`ACTIVE`}</Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              onSelectSession(null);
              onClose();
            }}
            style={[
              styles.row,
              {
                backgroundColor:
                  selectedSessionId === null ? tokens.secondary : tokens.card,
                borderColor: tokens.border,
              },
            ]}
          >
            <View style={styles.rowLeft}>
              <View style={styles.activeDot} />
              <Text style={[styles.rowTitle, { color: tokens.foreground }]}>
                {t`Current session`}
              </Text>
            </View>
            <Text style={[styles.countBadge, { color: tokens.mutedForeground }]}>
              {currentCount}
            </Text>
          </Pressable>

          <Text
            style={[
              styles.sectionLabel,
              { color: tokens.mutedForeground, marginTop: 20 },
            ]}
          >
            {t`HISTORY`}
          </Text>

          {loading && pastSessions.length === 0 ? (
            <ActivityIndicator style={{ marginTop: 16 }} color={tokens.mutedForeground} />
          ) : pastSessions.length === 0 ? (
            <Text style={[styles.emptyText, { color: tokens.mutedForeground }]}>
              {t`No previous sessions yet.`}
            </Text>
          ) : (
            pastSessions.map((session, index) => {
              const count = Math.max(0, session.endSeq - session.startSeq);
              const active = selectedSessionId === session.id;
              const deleting = deletingId === session.id;
              const title =
                session.title && session.title !== "Session"
                  ? session.title
                  : t`Session ${pastSessions.length - index}`;
              return (
                <View
                  key={session.id}
                  style={[
                    styles.row,
                    {
                      backgroundColor: active ? tokens.secondary : tokens.card,
                      borderColor: tokens.border,
                    },
                  ]}
                >
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => {
                      onSelectSession(session.id);
                      onClose();
                    }}
                    style={styles.historyTap}
                  >
                    <Text
                      numberOfLines={1}
                      style={[styles.rowTitle, { color: tokens.foreground }]}
                    >
                      {title}
                    </Text>
                    <Text style={[styles.rowDate, { color: tokens.mutedForeground }]}>
                      {formatSessionTime(session.createdAt)} · {count}
                    </Text>
                  </Pressable>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={t`Delete session`}
                    hitSlop={10}
                    disabled={deleting}
                    onPress={() => onDeleteSession(session.id)}
                    style={{ opacity: deleting ? 0.4 : 1, padding: 6 }}
                  >
                    <NativeSymbol
                      ios="trash"
                      android="trash-outline"
                      size={18}
                      color={tokens.mutedForeground}
                    />
                  </Pressable>
                </View>
              );
            })
          )}
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

function formatSessionTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  headerTitle: { fontSize: 18, fontWeight: "600" },
  closeBtn: { padding: 4 },
  newWrap: { paddingHorizontal: 16, paddingTop: 14, paddingBottom: 6 },
  newBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 12,
    borderRadius: 12,
  },
  newBtnText: { fontSize: 15, fontWeight: "600" },
  listContent: { padding: 16, gap: 8 },
  sectionLabel: {
    fontSize: 11,
    fontWeight: "600",
    letterSpacing: 0.6,
    marginBottom: 4,
    paddingHorizontal: 4,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  rowLeft: { flexDirection: "row", alignItems: "center", gap: 10, flex: 1 },
  activeDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#10B981",
  },
  historyTap: { flex: 1, gap: 2, paddingRight: 8 },
  rowTitle: { fontSize: 15, fontWeight: "500" },
  rowDate: { fontSize: 12 },
  countBadge: { fontSize: 13, fontWeight: "500" },
  emptyText: { fontSize: 14, paddingHorizontal: 4, paddingVertical: 8 },
});
