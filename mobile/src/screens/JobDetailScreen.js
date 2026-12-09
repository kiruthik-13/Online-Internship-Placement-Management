import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";
import { colors, cardShadow, formatDate, statusStyles } from "../theme";

export default function JobDetailScreen({ route }) {
  const { id } = route.params;
  const { user } = useAuth();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [applying, setApplying] = useState(false);
  const [coverNote, setCoverNote] = useState("");

  useEffect(() => {
    api.get(`/jobs/${id}`)
      .then((res) => setJob(res.data.job))
      .catch((e) => setError(e.response?.data?.message || "Could not load this job."))
      .finally(() => setLoading(false));
  }, [id]);

  const apply = async () => {
    setApplying(true);
    try {
      await api.post("/applications", { jobId: id, coverNote });
      setCoverNote("");
      Alert.alert("Application submitted", "Your application has been sent to the recruiter.");
    } catch (e) {
      Alert.alert("Could not apply", e.response?.data?.message || "Try again.");
    } finally {
      setApplying(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!job) {
    return (
      <View style={styles.center}>
        <Text style={styles.muted}>{error || "Job not found."}</Text>
      </View>
    );
  }

  const palette = statusStyles(job.status === "open" ? "Selected" : "Rejected");
  const canApply = user?.role === "student" && job.status === "open";

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.headerCard}>
        <View style={styles.headerTop}>
          <Text style={styles.company}>{job.companyName}</Text>
          <View style={[styles.pill, { backgroundColor: palette.backgroundColor }]}>
            <Text style={[styles.pillText, { color: palette.color }]}>{job.status}</Text>
          </View>
        </View>
        <Text style={styles.title}>{job.title}</Text>
        <Text style={styles.meta}>
          {[job.location || "Location not specified", job.mode, job.type].filter(Boolean).join(" · ")}
        </Text>
        <View style={styles.summaryRow}>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>Stipend / salary</Text>
            <Text style={styles.summaryValue}>{job.salaryOrStipend || "Not specified"}</Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>Deadline</Text>
            <Text style={styles.summaryValue}>{formatDate(job.deadline)}</Text>
          </View>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.section}>About this role</Text>
        <Text style={styles.body}>{job.description}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.section}>Skills required</Text>
        <View style={styles.skills}>
          {(job.skillsRequired || []).length > 0 ? (
            (job.skillsRequired || []).map((skill) => (
              <View key={skill} style={styles.skill}>
                <Text style={styles.skillText}>{skill}</Text>
              </View>
            ))
          ) : (
            <Text style={styles.muted}>Not specified</Text>
          )}
        </View>

        <Text style={[styles.section, { marginTop: 16 }]}>Eligibility</Text>
        <Text style={styles.body}>Minimum CGPA: {job.eligibility?.minCgpa || "Any"}</Text>
        <Text style={styles.body}>Departments: {(job.eligibility?.departments || []).join(", ") || "Any"}</Text>
        <Text style={styles.body}>Graduation year: {job.eligibility?.graduationYear || "Any"}</Text>
      </View>

      {user?.role === "student" && (
        <View style={styles.card}>
          <Text style={styles.section}>Apply for this role</Text>
          {canApply ? (
            <>
              <Text style={styles.muted}>Your saved resume will be attached automatically.</Text>
              <TextInput
                style={styles.textarea}
                value={coverNote}
                onChangeText={setCoverNote}
                placeholder="Cover note (optional)"
                placeholderTextColor="#9aa8b5"
                multiline
                numberOfLines={4}
              />
              <TouchableOpacity style={[styles.primaryBtn, applying && { opacity: 0.65 }]} onPress={apply} disabled={applying}>
                <Text style={styles.primaryBtnText}>{applying ? "Submitting..." : "Apply now"}</Text>
              </TouchableOpacity>
            </>
          ) : (
            <Text style={styles.muted}>Applications are closed for this role.</Text>
          )}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16, paddingBottom: 36, gap: 12 },
  center: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: colors.bg, padding: 24 },
  headerCard: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 12, padding: 16, ...cardShadow },
  headerTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 10 },
  company: { color: colors.muted, fontSize: 13, fontWeight: "700" },
  pill: { borderRadius: 999, paddingVertical: 3, paddingHorizontal: 10 },
  pillText: { fontSize: 11, fontWeight: "700", textTransform: "capitalize" },
  title: { fontSize: 22, fontWeight: "800", color: colors.text, marginTop: 6, lineHeight: 28 },
  meta: { color: colors.muted, fontSize: 13, marginTop: 6 },
  summaryRow: { flexDirection: "row", gap: 10, marginTop: 14 },
  summaryItem: { flex: 1, backgroundColor: "#fbfcfd", borderWidth: 1, borderColor: colors.border, borderRadius: 10, padding: 12 },
  summaryLabel: { color: colors.muted, fontSize: 10, fontWeight: "700", textTransform: "uppercase", letterSpacing: 0.3 },
  summaryValue: { color: colors.text, fontSize: 14, fontWeight: "700", marginTop: 4 },
  card: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 12, padding: 16, ...cardShadow },
  section: { fontSize: 15, fontWeight: "700", color: colors.text, marginBottom: 8 },
  body: { color: colors.muted, fontSize: 13, lineHeight: 20, marginBottom: 4 },
  muted: { color: colors.muted, fontSize: 13, lineHeight: 19 },
  skills: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  skill: { backgroundColor: "#f2f4f6", borderRadius: 999, paddingVertical: 4, paddingHorizontal: 10 },
  skillText: { color: colors.muted, fontSize: 11, fontWeight: "600" },
  textarea: { backgroundColor: "#fff", borderWidth: 1, borderColor: "#ccd6e0", borderRadius: 9, padding: 12, marginTop: 10, minHeight: 90, textAlignVertical: "top", color: colors.text },
  primaryBtn: { backgroundColor: colors.primary, padding: 14, borderRadius: 9, alignItems: "center", marginTop: 12 },
  primaryBtnText: { color: "#fff", fontWeight: "700" },
});
