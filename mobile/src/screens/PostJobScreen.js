import React, { useState } from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import api from "../api/client";
import { colors, cardShadow } from "../theme";

const empty = {
  companyName: "",
  title: "",
  description: "",
  type: "internship",
  location: "",
  mode: "onsite",
  salaryOrStipend: "",
  skillsRequired: "",
  minCgpa: "",
  departments: "",
  graduationYear: "",
  deadline: "",
};

function Field({ label, value, onChangeText, placeholder, multiline, keyboardType }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={[styles.input, multiline && styles.textarea]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#9aa8b5"
        multiline={multiline}
        numberOfLines={multiline ? 5 : 1}
        keyboardType={keyboardType}
        autoCapitalize="none"
      />
    </View>
  );
}

function ChipGroup({ label, options, value, onChange }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.chips}>
        {options.map((option) => (
          <TouchableOpacity
            key={option}
            style={[styles.chip, value === option && styles.chipActive]}
            onPress={() => onChange(option)}
          >
            <Text style={[styles.chipText, value === option && styles.chipTextActive]}>{option}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

export default function PostJobScreen({ navigation }) {
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);

  const set = (key, value) => setForm((current) => ({ ...current, [key]: value }));

  const submit = async () => {
    if (!form.companyName.trim() || !form.title.trim() || !form.description.trim() || !form.deadline.trim()) {
      Alert.alert("Missing details", "Company, title, description, and deadline are required.");
      return;
    }

    setSaving(true);
    try {
      await api.post("/jobs", {
        companyName: form.companyName,
        title: form.title,
        description: form.description,
        type: form.type,
        location: form.location,
        mode: form.mode,
        salaryOrStipend: form.salaryOrStipend,
        skillsRequired: form.skillsRequired,
        deadline: form.deadline,
        eligibility: {
          minCgpa: form.minCgpa,
          departments: form.departments,
          graduationYear: form.graduationYear,
        },
      });
      Alert.alert("Posted", "Your opportunity is now live.", [
        { text: "OK", onPress: () => navigation.goBack() },
      ]);
      setForm(empty);
    } catch (e) {
      Alert.alert("Could not post", e.response?.data?.message || "Check the details and try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <View style={styles.infoCard}>
        <Text style={styles.infoTitle}>Create an opportunity</Text>
        <Text style={styles.infoText}>Students will see this posting as soon as it is submitted.</Text>
      </View>

      <Field label="Company" value={form.companyName} onChangeText={(v) => set("companyName", v)} placeholder="Company name" />
      <Field label="Title" value={form.title} onChangeText={(v) => set("title", v)} placeholder="e.g. Frontend Developer Intern" />
      <ChipGroup label="Type" options={["internship", "job"]} value={form.type} onChange={(v) => set("type", v)} />
      <ChipGroup label="Mode" options={["onsite", "remote", "hybrid"]} value={form.mode} onChange={(v) => set("mode", v)} />
      <Field label="Location" value={form.location} onChangeText={(v) => set("location", v)} placeholder="City or Remote" />
      <Field label="Stipend / salary" value={form.salaryOrStipend} onChangeText={(v) => set("salaryOrStipend", v)} placeholder="e.g. ₹25,000 / month" />
      <Field label="Deadline (YYYY-MM-DD)" value={form.deadline} onChangeText={(v) => set("deadline", v)} placeholder="2027-01-31" />
      <View style={styles.row}>
        <View style={{ flex: 1 }}>
          <Field label="Min CGPA" value={form.minCgpa} onChangeText={(v) => set("minCgpa", v)} placeholder="e.g. 7.0" keyboardType="decimal-pad" />
        </View>
        <View style={{ flex: 1 }}>
          <Field label="Graduation year" value={form.graduationYear} onChangeText={(v) => set("graduationYear", v)} placeholder="e.g. 2027" keyboardType="number-pad" />
        </View>
      </View>
      <Field label="Eligible departments" value={form.departments} onChangeText={(v) => set("departments", v)} placeholder="CSE, IT" />
      <Field label="Skills (comma separated)" value={form.skillsRequired} onChangeText={(v) => set("skillsRequired", v)} placeholder="React, Node.js" />
      <Field label="Description" value={form.description} onChangeText={(v) => set("description", v)} placeholder="Describe the role and responsibilities..." multiline />

      <TouchableOpacity style={[styles.primaryBtn, saving && { opacity: 0.65 }]} onPress={submit} disabled={saving}>
        <Text style={styles.primaryBtnText}>{saving ? "Posting..." : "Post opportunity"}</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16, paddingBottom: 40 },
  infoCard: { backgroundColor: colors.primarySoft, borderRadius: 12, padding: 16, marginBottom: 18 },
  infoTitle: { color: colors.primaryDark, fontWeight: "700", fontSize: 15, marginBottom: 4 },
  infoText: { color: colors.primaryDark, fontSize: 13, lineHeight: 19 },
  field: { marginBottom: 12 },
  label: { fontSize: 13, fontWeight: "600", color: colors.text, marginBottom: 6 },
  input: { backgroundColor: colors.surface, borderWidth: 1, borderColor: "#ccd6e0", borderRadius: 9, paddingHorizontal: 12, paddingVertical: 11, fontSize: 14, color: colors.text },
  textarea: { minHeight: 110, textAlignVertical: "top" },
  row: { flexDirection: "row", gap: 10 },
  chips: { flexDirection: "row", gap: 8, flexWrap: "wrap" },
  chip: { paddingVertical: 8, paddingHorizontal: 14, borderRadius: 999, backgroundColor: "#eef1f4" },
  chipActive: { backgroundColor: colors.primary },
  chipText: { color: colors.muted, fontWeight: "600", fontSize: 13, textTransform: "capitalize" },
  chipTextActive: { color: "#fff" },
  primaryBtn: { backgroundColor: colors.primary, padding: 14, borderRadius: 9, alignItems: "center", marginTop: 12 },
  primaryBtnText: { color: "#fff", fontWeight: "700" },
});
