import React, { useEffect, useState } from "react";
import { View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator } from "react-native";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";

export default function JobsScreen({ navigation }) {
  const { user, logout } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/jobs").then((res) => setJobs(res.data.jobs || [])).finally(() => setLoading(false));
  }, []);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.hello}>Hi, {user?.name}</Text>
          <Text style={styles.sub}>Open opportunities</Text>
        </View>
        <TouchableOpacity onPress={logout}><Text style={styles.logout}>Logout</Text></TouchableOpacity>
      </View>
      {loading ? <ActivityIndicator size="large" color="#1d4ed8" /> : (
        <FlatList
          data={jobs}
          keyExtractor={(item) => item._id}
          ListEmptyComponent={<Text style={styles.sub}>No jobs found.</Text>}
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.card} onPress={() => navigation.navigate("JobDetail", { id: item._id })}>
              <Text style={styles.cardTitle}>{item.title}</Text>
              <Text style={styles.sub}>{item.companyName} · {item.type} · {item.mode}</Text>
              <Text style={styles.meta}>{item.location || "N/A"} · Deadline {new Date(item.deadline).toLocaleDateString()}</Text>
            </TouchableOpacity>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: "#f3f6fb" },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 },
  hello: { fontSize: 20, fontWeight: "700", color: "#1f2937" },
  sub: { color: "#6b7280", marginTop: 2 },
  logout: { color: "#b91c1c", fontWeight: "600" },
  card: { backgroundColor: "#fff", padding: 14, borderRadius: 10, marginBottom: 10, borderWidth: 1, borderColor: "#e5e7eb" },
  cardTitle: { fontSize: 16, fontWeight: "700", color: "#1f2937" },
  meta: { color: "#6b7280", marginTop: 6, fontSize: 12 },
});
