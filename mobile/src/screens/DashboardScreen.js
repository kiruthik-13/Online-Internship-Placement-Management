import React, { useCallback, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { useAuth } from "../context/AuthContext";
import api from "../api/client";
import { colors, cardShadow } from "../theme";

const studentActions = [
  { icon: "💼", label: "Browse jobs", desc: "Find internships and job openings.", screen: "Jobs", params: undefined },
  { icon: "📄", label: "My applications", desc: "Track the status of every application.", screen: "Applications" },
  { icon: "👤", label: "My profile & resume", desc: "Keep your details up to date.", screen: "Profile" },
  { icon: "🔔", label: "Notifications", desc: "See updates about your applications.", screen: "Notifications" },
];

const recruiterActions = [
  { icon: "➕", label: "Post a new role", desc: "Create a job or internship opening.", screen: "PostJob" },
  { icon: "🗂️", label: "My job postings", desc: "Manage roles and review applicants.", screen: "RecruiterJobs" },
  { icon: "💼", label: "Browse jobs", desc: "See what other companies are posting.", screen: "Jobs" },
  { icon: "🔔", label: "Notifications", desc: "See new application activity.", screen: "Notifications" },
];

export default function DashboardScreen({ navigation }) {
  const { user, logout } = useAuth();
  const [summary, setSummary] = useState({ primary: 0, secondary: 0, unread: 0 });
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      (async () => {
        setLoading(true);
        try {
          const requests = [api.get("/notifications")];
          if (user?.role === "student") requests.push(api.get("/applications/my"));
          if (user?.role === "recruiter") requests.push(api.get("/jobs/mine"));
          if (user?.role === "admin") requests.push(api.get("/admin/stats"));

          const results = await Promise.allSettled(requests);
          if (!active) return;

          const notifications = results[0].status === "fulfilled" ? results[0].value.data.notifications || [] : [];
          const unread = notifications.filter((n) => !n.read).length;
          let primary = 0;
          let secondary = 0;

          if (user?.role === "student" && results[1]?.status === "fulfilled") {
            const apps = results[1].value.data.applications || [];
            primary = apps.length;
            secondary = apps.filter((a) => !["Selected", "Rejected", "Withdrawn"].includes(a.status)).length;
          }
          if (user?.role === "recruiter" && results[1]?.status === "fulfilled") {
            const jobs = results[1].value.data.jobs || [];
            primary = jobs.length;
            secondary = jobs.filter((j) => j.status === "open").length;
          }
          if (user?.role === "admin" && results[1]?.status === "fulfilled") {
            const stats = results[1].value.data.stats || {};
            primary = stats.applications || 0;
            secondary = stats.selected || 0;
          }

          setSummary({ primary, secondary, unread });
        } finally {
          if (active) setLoading(false);
        }
      })();
      return () => { active = false; };
    }, [user?.role])
  );

  const actions = user?.role === "recruiter" ? recruiterActions : studentActions;
  const firstName = user?.name?.split(" ")[0] || "there";
  const roleLabel = user?.role === "admin" ? "Placement officer" : user?.role;

  const statCards = user?.role === "student"
    ? [
        { label: "Applications", value: summary.primary },
        { label: "In progress", value: summary.secondary },
        { label: "Unread", value: summary.unread },
      ]
    : user?.role === "recruiter"
      ? [
          { label: "Postings", value: summary.primary },
          { label: "Open roles", value: summary.secondary },
          { label: "Unread", value: summary.unread },
        ]
      : [
          { label: "Applications", value: summary.primary },
          { label: "Selected", value: summary.secondary },
          { label: "Unread", value: summary.unread },
        ];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.banner}>
        <View style={styles.bannerTop}>
          <View style={{ flex: 1 }}>
            <Text style={styles.roleLabel}>{roleLabel} account</Text>
            <Text style={styles.greeting}>Welcome back, {firstName}.</Text>
            <Text style={styles.bannerText}>Here&apos;s what you can do from your phone.</Text>
          </View>
          <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
            <Text style={styles.logoutText}>Log out</Text>
          </TouchableOpacity>
        </View>
      </View>

      {loading ? (
        <ActivityIndicator style={{ marginTop: 20 }} color={colors.primary} />
      ) : (
        <View style={styles.statsRow}>
          {statCards.map((s) => (
            <View key={s.label} style={styles.statCard}>
              <Text style={styles.statValue}>{s.value}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </View>
          ))}
        </View>
      )}

      {user?.role === "admin" && (
        <View style={styles.adminNote}>
          <Text style={styles.adminNoteTitle}>Admin tools</Text>
          <Text style={styles.adminNoteText}>
            User management, job moderation, and reports are available in the web dashboard.
          </Text>
        </View>
      )}

      <Text style={styles.sectionTitle}>Quick actions</Text>
      <View style={styles.actions}>
        {actions.map((action) => (
          <TouchableOpacity
            key={action.label}
            style={styles.actionCard}
            onPress={() => navigation.navigate(action.screen, action.params)}
          >
            <Text style={styles.actionIcon}>{action.icon}</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.actionTitle}>{action.label}</Text>
              <Text style={styles.actionDesc}>{action.desc}</Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16, paddingBottom: 32 },
  banner: { backgroundColor: colors.primary, borderRadius: 16, padding: 20, ...cardShadow },
  bannerTop: { flexDirection: "row", alignItems: "flex-start", gap: 12 },
  roleLabel: { color: "rgba(255,255,255,0.75)", fontSize: 12, fontWeight: "600", textTransform: "capitalize", marginBottom: 4 },
  greeting: { color: "#fff", fontSize: 22, fontWeight: "800", lineHeight: 28 },
  bannerText: { color: "rgba(255,255,255,0.85)", marginTop: 6, fontSize: 13 },
  logoutBtn: { borderWidth: 1, borderColor: "rgba(255,255,255,0.4)", backgroundColor: "rgba(255,255,255,0.14)", paddingVertical: 7, paddingHorizontal: 12, borderRadius: 8 },
  logoutText: { color: "#fff", fontWeight: "600", fontSize: 12 },
  statsRow: { flexDirection: "row", gap: 10, marginTop: 14 },
  statCard: { flex: 1, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 12, padding: 14, ...cardShadow },
  statValue: { fontSize: 22, fontWeight: "800", color: colors.primary },
  statLabel: { color: colors.muted, fontSize: 12, marginTop: 3 },
  adminNote: { marginTop: 16, backgroundColor: colors.primarySoft, borderRadius: 12, padding: 16 },
  adminNoteTitle: { fontWeight: "700", color: colors.primaryDark, marginBottom: 4 },
  adminNoteText: { color: colors.primaryDark, fontSize: 13, lineHeight: 19 },
  sectionTitle: { marginTop: 24, marginBottom: 10, fontSize: 16, fontWeight: "700", color: colors.text },
  actions: { gap: 10 },
  actionCard: { flexDirection: "row", gap: 12, alignItems: "center", backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 12, padding: 16, ...cardShadow },
  actionIcon: { fontSize: 22, width: 30, textAlign: "center" },
  actionTitle: { fontSize: 15, fontWeight: "700", color: colors.text },
  actionDesc: { color: colors.muted, fontSize: 12, marginTop: 2, lineHeight: 17 },
});
