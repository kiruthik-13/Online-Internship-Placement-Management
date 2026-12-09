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

export default function RecruiterJobsScreen({ navigation }) {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async (refresh = false) => {
    if (refresh) setRefreshing(true);
    setError("");
    try {
      const res = await api.get("/jobs/mine");
      setJobs(res.data.jobs || []);
    } catch (e) {
      setError(e.response?.data?.message || "Could not load postings.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const remove = (job) => {
    Alert.alert("Delete posting", `Delete "${job.title}"? This cannot be undone.`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await api.delete(`/jobs/${job._id}`);
            setJobs((current) => current.filter((j) => j._id !== job._id));
          } catch (e) {
            Alert.alert("Could not delete", e.response?.data?.message || "Try again.");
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
      data={jobs}
      keyExtractor={(item) => item._id}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(true)} colors={[colors.primary]} />}
      ListHeaderComponent={
        <View>
          <TouchableOpacity style={styles.primaryBtn} onPress={() => navigation.navigate("PostJob")}>
            <Text style={styles.primaryBtnText}>+ Post a new opportunity</Text>
          </TouchableOpacity>
          {error ? <Text style={styles.error}>{error}</Text> : null}
        </View>
      }
      ListEmptyComponent={
        <View style={styles.empty}>
          <Text style={styles.emptyTitle}>No postings yet</Text>
          <Text style={styles.emptyText}>Post your first role to start receiving applications.</Text>
        </View>
      }
      renderItem={({ item }) => {
        const palette = statusStyles(item.status === "open" ? "Selected" : "Rejected");
        return (
          <View style={styles.card}>
            <View style={styles.cardHead}>
              <Text style={styles.title}>{item.title}</Text>
              <View style={[styles.pill, { backgroundColor: palette.backgroundColor }]}>
                <Text style={[styles.pillText, { color: palette.color }]}>{item.status}</Text>
              </View>
            </View>
            <Text style={styles.meta}>{item.companyName}</Text>
            <Text style={styles.meta}>
              {[item.type, item.mode, item.location].filter(Boolean).join(" · ")}
            </Text>
            <Text style={styles.date}>Deadline {formatDate(item.deadline)}</Text>
            <View style={styles.actions}>
              <TouchableOpacity
                style={styles.secondaryBtn}
                onPress={() => navigation.navigate("JobApplicants", { jobId: item._id })}
              >
                <Text style={styles.secondaryBtnText}>View applicants</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.dangerBtn} onPress={() => remove(item)}>
                <Text style={styles.dangerBtnText}>Delete</Text>
              </TouchableOpacity>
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
  primaryBtn: { backgroundColor: colors.primary, padding: 14, borderRadius: 9, alignItems: "center", marginBottom: 14 },
  primaryBtnText: { color: "#fff", fontWeight: "700" },
  error: { backgroundColor: colors.dangerSoft, color: colors.danger, padding: 12, borderRadius: 8, marginBottom: 12 },
  card: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 12, padding: 16, marginBottom: 12, ...cardShadow },
  cardHead: { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", gap: 10 },
  title: { flex: 1, fontSize: 16, fontWeight: "700", color: colors.text },
  pill: { borderRadius: 999, paddingVertical: 3, paddingHorizontal: 10 },
  pillText: { fontSize: 11, fontWeight: "700", textTransform: "capitalize" },
  meta: { color: colors.muted, fontSize: 13, marginTop: 4 },
  date: { color: colors.muted, fontSize: 12, marginTop: 8 },
  actions: { flexDirection: "row", gap: 10, marginTop: 14 },
  secondaryBtn: { borderWidth: 1, borderColor: colors.border, backgroundColor: "#fff", paddingVertical: 8, paddingHorizontal: 14, borderRadius: 8 },
  secondaryBtnText: { color: colors.text, fontWeight: "600", fontSize: 13 },
  dangerBtn: { borderWidth: 1, borderColor: "#f2d6d3", backgroundColor: "#fff5f4", paddingVertical: 8, paddingHorizontal: 14, borderRadius: 8 },
  dangerBtnText: { color: colors.danger, fontWeight: "600", fontSize: 13 },
  empty: { flex: 1, alignItems: "center", justifyContent: "center", padding: 30 },
  emptyTitle: { fontSize: 17, fontWeight: "700", color: colors.text, marginBottom: 6 },
  emptyText: { color: colors.muted, textAlign: "center", lineHeight: 20 },
});
