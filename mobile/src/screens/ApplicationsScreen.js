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
import { colors, cardShadow, formatDate, statusStyles } from "../theme";

export default function ApplicationsScreen({ navigation }) {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async (refresh = false) => {
    if (refresh) setRefreshing(true);
    setError("");
    try {
      const res = await api.get("/applications/my");
      setApplications(res.data.applications || []);
    } catch (e) {
      setError(e.response?.data?.message || "Could not load applications.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const withdraw = (id) => {
    Alert.alert("Withdraw application", "Remove this application from the recruiter's list?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Withdraw",
        style: "destructive",
        onPress: async () => {
          try {
            await api.patch(`/applications/${id}/withdraw`);
            load();
          } catch (e) {
            Alert.alert("Could not withdraw", e.response?.data?.message || "Try again.");
          }
        },
      },
    ]);
  };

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
      data={applications}
      keyExtractor={(item) => item._id}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(true)} colors={[colors.primary]} />}
      ListHeaderComponent={error ? <Text style={styles.error}>{error}</Text> : null}
      ListEmptyComponent={
        <View style={styles.empty}>
          <Text style={styles.emptyTitle}>No applications yet</Text>
          <Text style={styles.emptyText}>Browse open opportunities and apply to get started.</Text>
          <TouchableOpacity style={styles.primaryBtn} onPress={() => navigation.navigate("Jobs")}>
            <Text style={styles.primaryBtnText}>Browse jobs</Text>
          </TouchableOpacity>
        </View>
      }
      renderItem={({ item }) => {
        const palette = statusStyles(item.status);
        const canWithdraw = !["Selected", "Rejected", "Withdrawn"].includes(item.status);
        return (
          <View style={styles.card}>
            <View style={styles.cardHead}>
              <Text style={styles.title}>{item.job?.title || "Job removed"}</Text>
              <View style={[styles.pill, { backgroundColor: palette.backgroundColor }]}>
                <Text style={[styles.pillText, { color: palette.color }]}>{item.status}</Text>
              </View>
            </View>
            <Text style={styles.meta}>{item.job?.companyName || "Company N/A"}</Text>
            <Text style={styles.meta}>
              {[item.job?.type, item.job?.location].filter(Boolean).join(" · ") || "Details unavailable"}
            </Text>
            <Text style={styles.date}>Applied on {formatDate(item.createdAt)}</Text>
            <View style={styles.actions}>
              {item.job?._id && (
                <TouchableOpacity style={styles.secondaryBtn} onPress={() => navigation.navigate("JobDetail", { id: item.job._id })}>
                  <Text style={styles.secondaryBtnText}>View job</Text>
                </TouchableOpacity>
              )}
              {canWithdraw && (
                <TouchableOpacity style={styles.dangerBtn} onPress={() => withdraw(item._id)}>
                  <Text style={styles.dangerBtnText}>Withdraw</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16, paddingBottom: 32, flexGrow: 1 },
  center: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: colors.bg },
  error: { backgroundColor: colors.dangerSoft, color: colors.danger, padding: 12, borderRadius: 8, marginBottom: 12 },
  card: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 12, padding: 16, marginBottom: 12, ...cardShadow },
  cardHead: { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", gap: 10 },
  title: { flex: 1, fontSize: 16, fontWeight: "700", color: colors.text },
  pill: { borderRadius: 999, paddingVertical: 3, paddingHorizontal: 10 },
  pillText: { fontSize: 11, fontWeight: "700" },
  meta: { color: colors.muted, fontSize: 13, marginTop: 4 },
  date: { color: colors.muted, fontSize: 12, marginTop: 8 },
  actions: { flexDirection: "row", gap: 10, marginTop: 14 },
  primaryBtn: { backgroundColor: colors.primary, paddingVertical: 12, paddingHorizontal: 20, borderRadius: 9, alignSelf: "flex-start" },
  primaryBtnText: { color: "#fff", fontWeight: "700" },
  secondaryBtn: { borderWidth: 1, borderColor: colors.border, backgroundColor: "#fff", paddingVertical: 8, paddingHorizontal: 14, borderRadius: 8 },
  secondaryBtnText: { color: colors.text, fontWeight: "600", fontSize: 13 },
  dangerBtn: { borderWidth: 1, borderColor: "#f2d6d3", backgroundColor: "#fff5f4", paddingVertical: 8, paddingHorizontal: 14, borderRadius: 8 },
  dangerBtnText: { color: colors.danger, fontWeight: "600", fontSize: 13 },
  empty: { flex: 1, alignItems: "center", justifyContent: "center", padding: 30 },
  emptyTitle: { fontSize: 17, fontWeight: "700", color: colors.text, marginBottom: 6 },
  emptyText: { color: colors.muted, textAlign: "center", marginBottom: 16, lineHeight: 20 },
});
