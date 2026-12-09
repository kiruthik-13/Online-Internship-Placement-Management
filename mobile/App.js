import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { ActivityIndicator, View } from "react-native";
import { AuthProvider, useAuth } from "./src/context/AuthContext";
import { colors } from "./src/theme";
import LoginScreen from "./src/screens/LoginScreen";
import RegisterScreen from "./src/screens/RegisterScreen";
import DashboardScreen from "./src/screens/DashboardScreen";
import JobsScreen from "./src/screens/JobsScreen";
import JobDetailScreen from "./src/screens/JobDetailScreen";
import ApplicationsScreen from "./src/screens/ApplicationsScreen";
import ProfileScreen from "./src/screens/ProfileScreen";
import NotificationsScreen from "./src/screens/NotificationsScreen";
import RecruiterJobsScreen from "./src/screens/RecruiterJobsScreen";
import PostJobScreen from "./src/screens/PostJobScreen";
import JobApplicantsScreen from "./src/screens/JobApplicantsScreen";

const Stack = createNativeStackNavigator();

function Root() {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: colors.bg }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.surface },
        headerTintColor: colors.text,
        headerTitleStyle: { fontWeight: "700" },
        contentStyle: { backgroundColor: colors.bg },
      }}
    >
      {!user ? (
        <>
          <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
          <Stack.Screen name="Register" component={RegisterScreen} options={{ title: "Create account" }} />
        </>
      ) : (
        <>
          <Stack.Screen name="Dashboard" component={DashboardScreen} options={{ title: "PlaceHub" }} />
          <Stack.Screen name="Jobs" component={JobsScreen} options={{ title: "Opportunities" }} />
          <Stack.Screen name="JobDetail" component={JobDetailScreen} options={{ title: "Job details" }} />
          <Stack.Screen name="Applications" component={ApplicationsScreen} options={{ title: "My applications" }} />
          <Stack.Screen name="Profile" component={ProfileScreen} options={{ title: "My profile" }} />
          <Stack.Screen name="Notifications" component={NotificationsScreen} options={{ title: "Notifications" }} />
          <Stack.Screen name="RecruiterJobs" component={RecruiterJobsScreen} options={{ title: "My job postings" }} />
          <Stack.Screen name="PostJob" component={PostJobScreen} options={{ title: "Post opportunity" }} />
          <Stack.Screen name="JobApplicants" component={JobApplicantsScreen} options={{ title: "Applicants" }} />
        </>
      )}
    </Stack.Navigator>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <NavigationContainer>
        <Root />
      </NavigationContainer>
    </AuthProvider>
  );
}
