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

export default function LoginScreen({ navigation }) {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async () => {
    if (!email.trim() || !password) {
      Alert.alert("Missing details", "Enter your email and password.");
      return;
    }
    setLoading(true);
    try {
      await login(email.trim(), password);
    } catch (e) {
      Alert.alert("Login failed", e.response?.data?.message || "Check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.brandMark}>
          <Text style={styles.brandMarkText}>P</Text>
        </View>
        <Text style={styles.title}>PlaceHub</Text>
        <Text style={styles.subtitle}>Sign in to manage your internships and placements.</Text>

        <View style={styles.card}>
          <Text style={styles.label}>Email</Text>
          <TextInput
            style={styles.input}
            placeholder="you@example.com"
            placeholderTextColor="#9aa8b5"
            autoCapitalize="none"
            keyboardType="email-address"
            value={email}
            onChangeText={setEmail}
          />
          <Text style={styles.label}>Password</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter your password"
            placeholderTextColor="#9aa8b5"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
            onSubmitEditing={onSubmit}
          />
          <TouchableOpacity style={[styles.btn, loading && { opacity: 0.65 }]} onPress={onSubmit} disabled={loading}>
            <Text style={styles.btnText}>{loading ? "Signing in..." : "Sign in"}</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity onPress={() => navigation.navigate("Register")}>
          <Text style={styles.link}>No account? Create one</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.bg },
  container: { flexGrow: 1, padding: 24, justifyContent: "center" },
  brandMark: { width: 46, height: 46, borderRadius: 12, backgroundColor: colors.primary, alignItems: "center", justifyContent: "center", marginBottom: 14 },
  brandMarkText: { color: "#fff", fontWeight: "800", fontSize: 20 },
  title: { fontSize: 28, fontWeight: "800", color: colors.text, letterSpacing: -0.4 },
  subtitle: { color: colors.muted, fontSize: 14, marginTop: 4, marginBottom: 22, lineHeight: 20 },
  card: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 14, padding: 20 },
  label: { fontSize: 13, fontWeight: "600", color: colors.text, marginBottom: 6 },
  input: { backgroundColor: "#fff", borderWidth: 1, borderColor: "#ccd6e0", borderRadius: 9, paddingHorizontal: 12, paddingVertical: 12, marginBottom: 14, fontSize: 14, color: colors.text },
  btn: { backgroundColor: colors.primary, padding: 14, borderRadius: 9, alignItems: "center", marginTop: 4 },
  btnText: { color: "#fff", fontWeight: "700" },
  link: { color: colors.primary, marginTop: 18, textAlign: "center", fontWeight: "600" },
});
