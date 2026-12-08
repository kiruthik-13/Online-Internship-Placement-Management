import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ScrollView } from "react-native";
import { useAuth } from "../context/AuthContext";

export default function RegisterScreen({ navigation }) {
  const { register } = useAuth();
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "student" });
  const [loading, setLoading] = useState(false);
  const set = (k, v) => setForm({ ...form, [k]: v });

  const onSubmit = async () => {
    setLoading(true);
    try {
      await register({ ...form, email: form.email.trim() });
    } catch (e) {
      Alert.alert("Registration failed", e.response?.data?.message || "Try again");
    } finally { setLoading(false); }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Create account</Text>
      <TextInput style={styles.input} placeholder="Full name" value={form.name} onChangeText={(v)=>set("name",v)} />
      <TextInput style={styles.input} placeholder="Email" autoCapitalize="none" value={form.email} onChangeText={(v)=>set("email",v)} />
      <TextInput style={styles.input} placeholder="Password (min 6)" secureTextEntry value={form.password} onChangeText={(v)=>set("password",v)} />
      <Text style={styles.label}>Role</Text>
      <View style={styles.row}>
        {["student","recruiter"].map((r) => (
          <TouchableOpacity key={r} style={[styles.chip, form.role===r && styles.chipActive]} onPress={()=>set("role",r)}>
            <Text style={[styles.chipText, form.role===r && styles.chipTextActive]}>{r}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <TouchableOpacity style={styles.btn} onPress={onSubmit} disabled={loading}>
        <Text style={styles.btnText}>{loading ? "Creating..." : "Register"}</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => navigation.navigate("Login")}>
        <Text style={styles.link}>Have an account? Login</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: 24, justifyContent: "center", backgroundColor: "#f3f6fb" },
  title: { fontSize: 24, fontWeight: "700", color: "#1f2937", marginBottom: 16 },
  label: { color: "#374151", marginBottom: 8, fontWeight: "600" },
  input: { backgroundColor: "#fff", borderWidth: 1, borderColor: "#d1d5db", borderRadius: 8, padding: 12, marginBottom: 12 },
  row: { flexDirection: "row", gap: 10, marginBottom: 16 },
  chip: { paddingVertical: 8, paddingHorizontal: 16, borderRadius: 20, backgroundColor: "#e5e7eb" },
  chipActive: { backgroundColor: "#1d4ed8" },
  chipText: { color: "#374151", fontWeight: "600", textTransform: "capitalize" },
  chipTextActive: { color: "#fff" },
  btn: { backgroundColor: "#1d4ed8", padding: 14, borderRadius: 8, alignItems: "center", marginTop: 4 },
  btnText: { color: "#fff", fontWeight: "700" },
  link: { color: "#1d4ed8", marginTop: 16, textAlign: "center" },
});
