import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";
import { colors, cardShadow } from "../theme";

const empty = {
  phone: "",
  location: "",
  department: "",
  cgpa: "",
  graduationYear: "",
  skills: "",
  certifications: "",
  linkedIn: "",
  github: "",
  resumeUrl: "",
};

function Field({ label, value, onChangeText, placeholder, keyboardType }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#9aa8b5"
        keyboardType={keyboardType}
        autoCapitalize="none"
      />
    </View>
  );
}

export default function ProfileScreen() {
  const { user } = useAuth();
  const [form, setForm] = useState(empty);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    api.get("/students/profile")
      .then((res) => {
        const p = res.data.profile || {};
        setForm({
          phone: p.phone || "",
          location: p.location || "",
          department: p.department || "",
          cgpa: p.cgpa || "",
          graduationYear: p.graduationYear || "",
          skills: (p.skills || []).join(", "),
          certifications: (p.certifications || []).join(", "),
          linkedIn: p.linkedIn || "",
          github: p.github || "",
          resumeUrl: p.resumeUrl || "",
        });
      })
      .catch((e) => setError(e.response?.data?.message || "Could not load profile."))
      .finally(() => setLoading(false));
  }, []);

  const set = (key, value) => setForm((current) => ({ ...current, [key]: value }));

  const save = async () => {
    setSaving(true);
    setError("");
    setNotice("");
    try {
      await api.put("/students/profile", form);
      setNotice("Profile saved.");
    } catch (e) {
      setError(e.response?.data?.message || "Could not save profile.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (user?.role !== "student") {
    return (
      <View style={styles.center}>
        <Text style={styles.muted}>Student profiles are only available for student accounts.</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <View style={styles.headerCard}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {(user?.name || "?").split(" ").filter(Boolean).slice(0, 2).map((p) => p[0]).join("").toUpperCase()}
          </Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.name}>{user?.name}</Text>
          <Text style={styles.muted}>{user?.email}</Text>
        </View>
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}
      {notice ? <Text style={styles.notice}>{notice}</Text> : null}

      <Text style={styles.sectionTitle}>Personal details</Text>
      <Field label="Phone" value={form.phone} onChangeText={(v) => set("phone", v)} placeholder="Contact number" keyboardType="phone-pad" />
      <Field label="Location" value={form.location} onChangeText={(v) => set("location", v)} placeholder="City" />
      <Field label="Department" value={form.department} onChangeText={(v) => set("department", v)} placeholder="e.g. CSE" />
      <View style={styles.row}>
        <View style={{ flex: 1 }}>
          <Field label="CGPA" value={form.cgpa} onChangeText={(v) => set("cgpa", v)} placeholder="e.g. 8.5" keyboardType="decimal-pad" />
        </View>
        <View style={{ flex: 1 }}>
          <Field label="Graduation year" value={form.graduationYear} onChangeText={(v) => set("graduationYear", v)} placeholder="e.g. 2027" keyboardType="number-pad" />
        </View>
      </View>
      <Field label="LinkedIn" value={form.linkedIn} onChangeText={(v) => set("linkedIn", v)} placeholder="https://linkedin.com/in/..." />
      <Field label="GitHub" value={form.github} onChangeText={(v) => set("github", v)} placeholder="https://github.com/..." />
      <Field label="Skills (comma separated)" value={form.skills} onChangeText={(v) => set("skills", v)} placeholder="React, Node.js, MongoDB" />
      <Field label="Certifications (comma separated)" value={form.certifications} onChangeText={(v) => set("certifications", v)} placeholder="AWS CCP, ..." />

      <Text style={styles.sectionTitle}>Resume</Text>
      <View style={styles.resumeCard}>
        <Text style={styles.muted}>
          {form.resumeUrl
            ? "Your resume is uploaded and attached to applications automatically."
            : "No resume uploaded yet. Upload one from the web app to attach it to applications."}
        </Text>
        {form.resumeUrl ? (
          <TouchableOpacity style={styles.secondaryBtn} onPress={() => Linking.openURL(form.resumeUrl)}>
            <Text style={styles.secondaryBtnText}>View resume</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={styles.secondaryBtn} onPress={() => Alert.alert("Upload on web", "Open the web app to upload your resume.")}>
            <Text style={styles.secondaryBtnText}>How to upload</Text>
          </TouchableOpacity>
        )}
      </View>

      <TouchableOpacity style={[styles.primaryBtn, saving && { opacity: 0.65 }]} onPress={save} disabled={saving}>
        <Text style={styles.primaryBtnText}>{saving ? "Saving..." : "Save profile"}</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16, paddingBottom: 40 },
  center: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: colors.bg, padding: 24 },
  headerCard: { flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 12, padding: 16, ...cardShadow },
  avatar: { width: 48, height: 48, borderRadius: 24, backgroundColor: colors.primarySoft, alignItems: "center", justifyContent: "center" },
  avatarText: { color: colors.primaryDark, fontWeight: "800" },
  name: { fontSize: 17, fontWeight: "700", color: colors.text },
  muted: { color: colors.muted, fontSize: 13, lineHeight: 19 },
  error: { backgroundColor: colors.dangerSoft, color: colors.danger, padding: 12, borderRadius: 8, marginTop: 12 },
  notice: { backgroundColor: colors.successSoft, color: colors.success, padding: 12, borderRadius: 8, marginTop: 12 },
  sectionTitle: { marginTop: 22, marginBottom: 10, fontSize: 16, fontWeight: "700", color: colors.text },
  field: { marginBottom: 12 },
  label: { fontSize: 13, fontWeight: "600", color: colors.text, marginBottom: 6 },
  input: { backgroundColor: colors.surface, borderWidth: 1, borderColor: "#ccd6e0", borderRadius: 9, paddingHorizontal: 12, paddingVertical: 11, fontSize: 14, color: colors.text },
  row: { flexDirection: "row", gap: 10 },
  resumeCard: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 12, padding: 16, gap: 12, ...cardShadow },
  primaryBtn: { backgroundColor: colors.primary, padding: 14, borderRadius: 9, alignItems: "center", marginTop: 24 },
  primaryBtnText: { color: "#fff", fontWeight: "700" },
  secondaryBtn: { alignSelf: "flex-start", borderWidth: 1, borderColor: colors.border, backgroundColor: "#fff", paddingVertical: 8, paddingHorizontal: 14, borderRadius: 8 },
  secondaryBtnText: { color: colors.text, fontWeight: "600", fontSize: 13 },
});
