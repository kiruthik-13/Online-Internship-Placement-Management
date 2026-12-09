export const colors = {
  primary: "#1f6a5a",
  primaryDark: "#185447",
  primarySoft: "#e8f3f0",
  bg: "#f7f8fa",
  surface: "#ffffff",
  text: "#1f2d3d",
  muted: "#5f6f7e",
  border: "#e3e8ee",
  danger: "#b83d2f",
  dangerSoft: "#fdebea",
  success: "#1e7a4c",
  successSoft: "#eaf6ef",
  warning: "#8a5a00",
  warningSoft: "#fff4d6",
};

export const statusStyles = (status) => {
  if (status === "Selected") return { backgroundColor: colors.successSoft, color: colors.success };
  if (status === "Rejected" || status === "Withdrawn") return { backgroundColor: colors.dangerSoft, color: colors.danger };
  if (status === "Shortlisted" || status === "Interview Scheduled") return { backgroundColor: colors.primarySoft, color: colors.primaryDark };
  if (status === "Under Review") return { backgroundColor: colors.warningSoft, color: colors.warning };
  return { backgroundColor: "#f2f4f6", color: colors.muted };
};

export const formatDate = (value) => {
  if (!value) return "—";
  return new Date(value).toLocaleDateString();
};

export const cardShadow = {
  shadowColor: "#1f2d3d",
  shadowOpacity: 0.05,
  shadowRadius: 8,
  shadowOffset: { width: 0, height: 2 },
  elevation: 1,
};
