import React, { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useAuth } from "../context/AuthContext";
import { colors } from "../theme";

export default function RegisterScreen({ navigation }) {
  const { register } = useAuth();
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "student" });
  const [loading, setLoading] = useState(false);
  const set = (key, value) => setForm((current) => ({ ...current, [key]: value }));

  const onSubmit = async () => {
    if (!form.name.trim() || !form.email.trim() || form.password.length < 6) {
      Alert.alert("Check your details", "Enter your name, email, and a password of at least 6 characters.");
      return;
    }
    setLoading(true);
    try {
      await register({ ...form, name: form.name.trim(), email: form.email.trim() });
    } catch (e) {
      Alert.alert("Registration failed", e.response?.data?.message || "Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>Create your account</Text>
        <Text style={styles.subtitle}>Join as a student or recruiter.</Text>

        <View style={styles.card}>
          <Text style={styles.label}>Full name</Text>
          <TextInput style={styles.input} placeholder="Your full name" placeholderTextColor="#9aa8b5" value={form.name} onChangeText={(v) => set("name", v)} />
          <Text style={styles.label}>Email</Text>
          <TextInput style={styles.input} placeholder="you@example.com" placeholderTextColor="#9aa8b5" autoCapitalize="none" keyboardType="email-address" value={form.email} onChangeText={(v) => set("email", v)} />
          <Text style={styles.label}>Password</Text>
          <TextInput style={styles.input} placeholder="At least 6 characters" placeholderTextColor="#9aa8b5" secureTextEntry value={form.password} onChangeText={(v) => set("password", v)} />

          <Text style={styles.label}>I am a</Text>
          <View style={styles.row}>
            {["student", "recruiter"].map((role) => (
              <TouchableOpacity
                key={role}
                style={[styles.chip, form.role === role && styles.chipActive]}
                onPress={() => set("role", role)}
              >
                <Text style={[styles.chipText, form.role === role && styles.chipTextActive]}>{role}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity style={[styles.btn, loading && { opacity: 0.65 }]} onPress={onSubmit} disabled={loading}>
            <Text style={styles.btnText}>{loading ? "Creating account..." : "Create account"}</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity onPress={() => navigation.navigate("Login")}>
          <Text style={styles.link}>Already have an account? Sign in</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.bg },
  container: { flexGrow: 1, padding: 24, justifyContent: "center" },
  title: { fontSize: 26, fontWeight: "800", color: colors.text, letterSpacing: -0.3 },
  subtitle: { color: colors.muted, fontSize: 14, marginTop: 4, marginBottom: 20 },
  card: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 14, padding: 20 },
  label: { fontSize: 13, fontWeight: "600", color: colors.text, marginBottom: 6 },
  input: { backgroundColor: "#fff", borderWidth: 1, borderColor: "#ccd6e0", borderRadius: 9, paddingHorizontal: 12, paddingVertical: 12, marginBottom: 14, fontSize: 14, color: colors.text },
  row: { flexDirection: "row", gap: 8, marginBottom: 16 },
  chip: { flex: 1, paddingVertical: 9, borderRadius: 999, backgroundColor: "#eef1f4", alignItems: "center" },
  chipActive: { backgroundColor: colors.primary },
  chipText: { color: colors.muted, fontWeight: "600", textTransform: "capitalize", fontSize: 13 },
  chipTextActive: { color: "#fff" },
  btn: { backgroundColor: colors.primary, padding: 14, borderRadius: 9, alignItems: "center" },
  btnText: { color: "#fff", fontWeight: "700" },
  link: { color: colors.primary, marginTop: 18, textAlign: "center", fontWeight: "600" },
});
