import React, { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import api from "../api/client";
import { colors, cardShadow } from "../theme";

export default function NotificationsScreen({ navigation }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async (refresh = false) => {
    if (refresh) setRefreshing(true);
    try {
      const res = await api.get("/notifications");
      setItems(res.data.notifications || []);
    } catch (e) {
      Alert.alert("Could not load notifications", e.response?.data?.message || "Try again.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const markRead = async (id) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      setItems((current) => current.map((n) => (n._id === id ? { ...n, read: true } : n)));
    } catch (e) {
      Alert.alert("Action failed", e.response?.data?.message || "Try again.");
    }
  };

  const markAll = async () => {
    try {
      await api.patch("/notifications/read-all");
      setItems((current) => current.map((n) => ({ ...n, read: true })));
    } catch (e) {
      Alert.alert("Action failed", e.response?.data?.message || "Try again.");
    }
  };

  const openLink = (item) => {
    const link = item.link || "";
    const recruiterMatch = link.match(/^\/recruiter\/jobs\/([^/]+)\/applications/);
    if (recruiterMatch) return navigation.navigate("JobApplicants", { jobId: recruiterMatch[1], title: item.title });
    if (link.startsWith("/student/applications")) return navigation.navigate("Applications");
    if (link.startsWith("/student/profile")) return navigation.navigate("Profile");
    if (link.startsWith("/jobs")) return navigation.navigate("Jobs");
    if (link.startsWith("/admin")) return Alert.alert("Admin", "Open the web dashboard to use admin tools.");
    return null;
  };

  const unread = items.filter((n) => !n.read).length;

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <FlatList
      style={styles.container}
      contentContainerStyle={styles.content}
      data={items}
      keyExtractor={(item) => item._id}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(true)} colors={[colors.primary]} />}
      ListHeaderComponent={
        unread > 0 ? (
          <View style={styles.summaryRow}>
            <Text style={styles.summary}>{unread} unread</Text>
            <TouchableOpacity style={styles.markAllBtn} onPress={markAll}>
              <Text style={styles.markAllText}>Mark all read</Text>
            </TouchableOpacity>
          </View>
        ) : null
      }
      ListEmptyComponent={
        <View style={styles.empty}>
          <Text style={styles.emptyTitle}>No notifications</Text>
          <Text style={styles.emptyText}>Updates about your applications will appear here.</Text>
        </View>
      }
      renderItem={({ item }) => (
        <TouchableOpacity
          style={[styles.card, !item.read && styles.unreadCard]}
          activeOpacity={0.85}
          onPress={() => {
            if (!item.read) markRead(item._id);
            openLink(item);
          }}
        >
          <View style={styles.cardHead}>
            <Text style={styles.title}>{item.title}</Text>
            {!item.read && <View style={styles.dot} />}
          </View>
          <Text style={styles.message}>{item.message}</Text>
          <Text style={styles.date}>{new Date(item.createdAt).toLocaleString()}</Text>
        </TouchableOpacity>
      )}
    />
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16, paddingBottom: 32, flexGrow: 1 },
  center: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: colors.bg },
  summaryRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 12 },
  summary: { color: colors.muted, fontSize: 13, fontWeight: "600" },
  markAllBtn: { borderWidth: 1, borderColor: colors.border, backgroundColor: "#fff", paddingVertical: 7, paddingHorizontal: 12, borderRadius: 8 },
  markAllText: { color: colors.text, fontSize: 12, fontWeight: "600" },
  card: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 12, padding: 16, marginBottom: 10, ...cardShadow },
  unreadCard: { borderColor: "#cfe6df", backgroundColor: "#fbfefd" },
  cardHead: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 10 },
  title: { flex: 1, fontSize: 15, fontWeight: "700", color: colors.text },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.primary },
  message: { color: colors.muted, fontSize: 13, lineHeight: 19, marginTop: 6 },
  date: { color: colors.muted, fontSize: 11, marginTop: 8 },
  empty: { flex: 1, alignItems: "center", justifyContent: "center", padding: 30 },
  emptyTitle: { fontSize: 17, fontWeight: "700", color: colors.text, marginBottom: 6 },
  emptyText: { color: colors.muted, textAlign: "center", lineHeight: 20 },
});
