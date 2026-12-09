import React, { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Linking,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import api from "../api/client";
import { colors, cardShadow, formatDate, statusStyles } from "../theme";

const STATUSES = ["Applied", "Under Review", "Shortlisted", "Interview Scheduled", "Selected", "Rejected"];

export default function JobApplicantsScreen({ route }) {
  const { jobId } = route.params;
  const [data, setData] = useState({ applications: [], job: null });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async (refresh = false) => {
    if (refresh) setRefreshing(true);
    try {
      const res = await api.get(`/applications/job/${jobId}`);
      setData({ applications: res.data.applications || [], job: res.data.job });
    } catch (e) {
      Alert.alert("Could not load applicants", e.response?.data?.message || "Try again.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [jobId]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const update = async (application, status) => {
    try {
      await api.patch(`/applications/${application._id}/status`, { status });
      setData((current) => ({
        ...current,
        applications: current.applications.map((a) => (a._id === application._id ? { ...a, status } : a)),
      }));
    } catch (e) {
      Alert.alert("Could not update", e.response?.data?.message || "Try again.");
    }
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
      data={data.applications}
      keyExtractor={(item) => item._id}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(true)} colors={[colors.primary]} />}
      ListHeaderComponent={
        <View style={styles.header}>
          <Text style={styles.headerTitle}>{data.job ? data.job.title : "Applicants"}</Text>
          <Text style={styles.headerMeta}>
            {data.job ? data.job.companyName : ""} · {data.applications.length} applicant{data.applications.length === 1 ? "" : "s"}
          </Text>
        </View>
      }
      ListEmptyComponent={
        <View style={styles.empty}>
          <Text style={styles.emptyTitle}>No applications yet</Text>
          <Text style={styles.emptyText}>Students who apply to this role will appear here.</Text>
        </View>
      }
      renderItem={({ item }) => {
        const palette = statusStyles(item.status);
        return (
          <View style={styles.card}>
            <View style={styles.cardHead}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>
                  {(item.student?.name || "?").split(" ").filter(Boolean).slice(0, 2).map((p) => p[0]).join("").toUpperCase()}
                </Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.name}>{item.student?.name || "Student"}</Text>
                <Text style={styles.meta}>{item.student?.email}</Text>
              </View>
              <View style={[styles.pill, { backgroundColor: palette.backgroundColor }]}>
                <Text style={[styles.pillText, { color: palette.color }]}>{item.status}</Text>
              </View>
            </View>

            <Text style={styles.date}>Applied {formatDate(item.createdAt)}</Text>
            {item.coverNote ? <Text style={styles.coverNote}>{item.coverNote}</Text> : null}
            {item.resumeUrl ? (
              <TouchableOpacity onPress={() => Linking.openURL(item.resumeUrl)}>
                <Text style={styles.link}>View resume</Text>
              </TouchableOpacity>
            ) : null}

            <Text style={styles.statusLabel}>Update status</Text>
            <View style={styles.statusChips}>
              {STATUSES.map((status) => (
                <TouchableOpacity
                  key={status}
                  style={[styles.statusChip, item.status === status && styles.statusChipActive]}
                  onPress={() => update(item, status)}
                >
                  <Text style={[styles.statusChipText, item.status === status && styles.statusChipTextActive]}>
                    {status}
                  </Text>
                </TouchableOpacity>
              ))}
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
  header: { marginBottom: 14 },
  headerTitle: { fontSize: 18, fontWeight: "800", color: colors.text },
  headerMeta: { color: colors.muted, fontSize: 13, marginTop: 3 },
  card: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 12, padding: 16, marginBottom: 12, ...cardShadow },
  cardHead: { flexDirection: "row", alignItems: "center", gap: 10 },
  avatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.primarySoft, alignItems: "center", justifyContent: "center" },
  avatarText: { color: colors.primaryDark, fontWeight: "800", fontSize: 12 },
  name: { fontSize: 15, fontWeight: "700", color: colors.text },
  meta: { color: colors.muted, fontSize: 12, marginTop: 2 },
  pill: { borderRadius: 999, paddingVertical: 3, paddingHorizontal: 9 },
  pillText: { fontSize: 10, fontWeight: "700" },
  date: { color: colors.muted, fontSize: 12, marginTop: 10 },
  coverNote: { color: colors.text, fontSize: 13, lineHeight: 19, marginTop: 8, backgroundColor: "#f8fafb", borderRadius: 8, padding: 10 },
  link: { color: colors.primary, fontWeight: "600", fontSize: 13, marginTop: 10 },
  statusLabel: { marginTop: 14, marginBottom: 8, fontSize: 12, fontWeight: "700", color: colors.muted, textTransform: "uppercase", letterSpacing: 0.4 },
  statusChips: { flexDirection: "row", flexWrap: "wrap", gap: 7 },
  statusChip: { borderWidth: 1, borderColor: colors.border, backgroundColor: "#fff", paddingVertical: 6, paddingHorizontal: 10, borderRadius: 999 },
  statusChipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  statusChipText: { fontSize: 11, color: colors.muted, fontWeight: "600" },
  statusChipTextActive: { color: "#fff" },
  empty: { flex: 1, alignItems: "center", justifyContent: "center", padding: 30 },
  emptyTitle: { fontSize: 17, fontWeight: "700", color: colors.text, marginBottom: 6 },
  emptyText: { color: colors.muted, textAlign: "center", lineHeight: 20 },
});
