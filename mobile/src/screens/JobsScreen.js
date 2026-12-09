import React, { useCallback, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import api from "../api/client";
import { colors, cardShadow, formatDate } from "../theme";

const TYPES = [
  { label: "All", value: "" },
  { label: "Internships", value: "internship" },
  { label: "Jobs", value: "job" },
];

export default function JobsScreen({ navigation }) {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [type, setType] = useState("");

  const load = useCallback(async ({ refresh = false, search = "", selectedType = "" } = {}) => {
    if (refresh) setRefreshing(true);
    setError("");
    try {
      const params = {};
      if (search.trim()) params.q = search.trim();
      if (selectedType) params.type = selectedType;
      const res = await api.get("/jobs", { params });
      setJobs(res.data.jobs || []);
    } catch (e) {
      setError(e.response?.data?.message || "Could not load opportunities.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { load({ search: query, selectedType: type }); }, [load]));

  const onType = (value) => {
    setType(value);
    load({ search: query, selectedType: value });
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
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load({ refresh: true, search: query, selectedType: type })} colors={[colors.primary]} />}
      ListHeaderComponent={
        <View>
          <View style={styles.searchRow}>
            <TextInput
              style={styles.searchInput}
              value={query}
              onChangeText={setQuery}
              placeholder="Search title, company, or skill..."
              placeholderTextColor="#9aa8b5"
              returnKeyType="search"
              onSubmitEditing={() => load({ search: query, selectedType: type })}
            />
            <TouchableOpacity style={styles.searchBtn} onPress={() => load({ search: query, selectedType: type })}>
              <Text style={styles.searchBtnText}>Search</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.chips}>
            {TYPES.map((option) => (
              <TouchableOpacity
                key={option.label}
                style={[styles.chip, type === option.value && styles.chipActive]}
                onPress={() => onType(option.value)}
              >
                <Text style={[styles.chipText, type === option.value && styles.chipTextActive]}>{option.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
          {error ? <Text style={styles.error}>{error}</Text> : null}
        </View>
      }
      ListEmptyComponent={
        <View style={styles.empty}>
          <Text style={styles.emptyTitle}>No opportunities found</Text>
          <Text style={styles.emptyText}>Try a different search or filter.</Text>
        </View>
      }
      renderItem={({ item }) => (
        <TouchableOpacity style={styles.card} onPress={() => navigation.navigate("JobDetail", { id: item._id })}>
          <View style={styles.cardHead}>
            <Text style={styles.title}>{item.title}</Text>
            <View style={styles.typePill}>
              <Text style={styles.typePillText}>{item.type}</Text>
            </View>
          </View>
          <Text style={styles.company}>{item.companyName}</Text>
          <Text style={styles.meta}>
            {[item.location || "Location not specified", item.mode].filter(Boolean).join(" · ")}
          </Text>
          {(item.skillsRequired || []).length > 0 && (
            <View style={styles.skills}>
              {item.skillsRequired.slice(0, 4).map((skill) => (
                <View key={skill} style={styles.skill}>
                  <Text style={styles.skillText}>{skill}</Text>
                </View>
              ))}
            </View>
          )}
          <Text style={styles.deadline}>Apply by {formatDate(item.deadline)}</Text>
        </TouchableOpacity>
      )}
    />
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16, paddingBottom: 32, flexGrow: 1 },
  center: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: colors.bg },
  searchRow: { flexDirection: "row", gap: 8, marginBottom: 10 },
  searchInput: { flex: 1, backgroundColor: colors.surface, borderWidth: 1, borderColor: "#ccd6e0", borderRadius: 9, paddingHorizontal: 12, paddingVertical: 10, fontSize: 14, color: colors.text },
  searchBtn: { backgroundColor: colors.primary, borderRadius: 9, paddingHorizontal: 16, justifyContent: "center" },
  searchBtnText: { color: "#fff", fontWeight: "700", fontSize: 13 },
  chips: { flexDirection: "row", gap: 8, marginBottom: 14 },
  chip: { paddingVertical: 7, paddingHorizontal: 14, borderRadius: 999, backgroundColor: "#eef1f4" },
  chipActive: { backgroundColor: colors.primary },
  chipText: { color: colors.muted, fontSize: 12, fontWeight: "600" },
  chipTextActive: { color: "#fff" },
  error: { backgroundColor: colors.dangerSoft, color: colors.danger, padding: 12, borderRadius: 8, marginBottom: 12 },
  card: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 12, padding: 16, marginBottom: 12, ...cardShadow },
  cardHead: { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", gap: 10 },
  title: { flex: 1, fontSize: 16, fontWeight: "700", color: colors.text },
  typePill: { backgroundColor: colors.primarySoft, borderRadius: 999, paddingVertical: 3, paddingHorizontal: 10 },
  typePillText: { color: colors.primaryDark, fontSize: 11, fontWeight: "700", textTransform: "capitalize" },
  company: { color: colors.muted, fontSize: 13, fontWeight: "600", marginTop: 5 },
  meta: { color: colors.muted, fontSize: 12, marginTop: 4 },
  skills: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 10 },
  skill: { backgroundColor: "#f2f4f6", borderRadius: 999, paddingVertical: 3, paddingHorizontal: 9 },
  skillText: { color: colors.muted, fontSize: 11, fontWeight: "600" },
  deadline: { color: colors.muted, fontSize: 12, marginTop: 12 },
  empty: { flex: 1, alignItems: "center", justifyContent: "center", padding: 30 },
  emptyTitle: { fontSize: 17, fontWeight: "700", color: colors.text, marginBottom: 6 },
  emptyText: { color: colors.muted, textAlign: "center", lineHeight: 20 },
});
