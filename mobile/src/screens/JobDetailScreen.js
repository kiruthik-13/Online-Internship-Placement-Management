import React, { useEffect, useState } from "react";
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Alert, ActivityIndicator } from "react-native";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";

export default function JobDetailScreen({ route }) {
  const { id } = route.params;
  const { user } = useAuth();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);

  useEffect(() => {
    api.get(`/jobs/${id}`).then((res) => setJob(res.data.job)).finally(() => setLoading(false));
  }, [id]);

  const apply = async () => {
    setApplying(true);
    try {
      await api.post("/applications", { jobId: id });
      Alert.alert("Success", "Application submitted.");
    } catch (e) {
      Alert.alert("Could not apply", e.response?.data?.message || "Try again");
    } finally { setApplying(false); }
  };

  if (loading) return <View style={styles.center}><ActivityIndicator size="large" color="#1d4ed8" /></View>;
  if (!job) return <View style={styles.center}><Text>Job not found.</Text></View>;

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 16 }}>
      <Text style={styles.company}>{job.companyName}</Text>
      <Text style={styles.title}>{job.title}</Text>
      <Text style={styles.meta}>{job.location || "N/A"} · {job.mode} · {job.type}</Text>
      <Text style={styles.meta}>Deadline: {new Date(job.deadline).toLocaleDateString()}</Text>
      <Text style={styles.section}>Description</Text>
      <Text style={styles.body}>{job.description}</Text>
      <Text style={styles.section}>Skills</Text>
      <Text style={styles.body}>{(job.skillsRequired || []).join(", ") || "Not specified"}</Text>
      {user?.role === "student" && job.status === "open" && (
        <TouchableOpacity style={styles.btn} onPress={apply} disabled={applying}>
          <Text style={styles.btnText}>{applying ? "Submitting..." : "Apply Now"}</Text>
        </TouchableOpacity>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f3f6fb" },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  company: { color: "#6b7280", fontWeight: "600" },
  title: { fontSize: 24, fontWeight: "700", color: "#1f2937", marginVertical: 4 },
  meta: { color: "#6b7280", marginTop: 4 },
  section: { marginTop: 16, fontWeight: "700", color: "#1f2937", fontSize: 16 },
  body: { color: "#374151", marginTop: 6, lineHeight: 20 },
  btn: { backgroundColor: "#1d4ed8", padding: 14, borderRadius: 8, alignItems: "center", marginTop: 24 },
  btnText: { color: "#fff", fontWeight: "700" },
});
