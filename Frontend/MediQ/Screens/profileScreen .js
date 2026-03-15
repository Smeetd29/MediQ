// ─── Screens/profileScreen.js ─────────────────────────────────────────────────
import React, { useEffect, useState, useRef, useCallback } from "react";
import {
  View, Text, StyleSheet, SafeAreaView, TouchableOpacity,
  ScrollView, Animated, StatusBar, ActivityIndicator, Alert,
} from "react-native";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import OrganicBackground from "./components/OrganicBackground";
import { GREEN, GREEN_10, GREEN_20, GREEN_DARK, BG, TEXT, MUTED, BASE_URL } from "../theme";

// ── Initials from username ────────────────────────────────────────────────────
const getInitials = (name = "") =>
  name.split(" ").slice(0, 2).map(p => p[0]?.toUpperCase() ?? "").join("") || "?";

// ── Info row ──────────────────────────────────────────────────────────────────
function InfoRow({ icon, label, value }) {
  return (
    <View style={styles.infoRow}>
      <View style={styles.infoIcon}>
        <Ionicons name={icon} size={16} color={GREEN} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.infoLabel}>{label}</Text>
        <Text style={styles.infoValue}>{value || "—"}</Text>
      </View>
    </View>
  );
}

// ── Token status card ─────────────────────────────────────────────────────────
function TokenStatusCard({ token, navigation }) {
  if (!token) return null;

  const isServing = token.status === "SERVING";

  return (
    <TouchableOpacity
      activeOpacity={0.88}
      onPress={() => navigation.navigate("activeToken", {
        doctorId:           token.doctor_id,
        doctorName:         token.doctor_name,
        specialty:          token.department,
        initialTokenNumber: token.token_number,
      })}
    >
      <LinearGradient
        colors={isServing ? ["#f59e0b", "#d97706"] : [GREEN, GREEN_DARK]}
        style={styles.tokenCard}
        start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
      >
        {/* Highlight blob */}
        <View style={styles.tokenCardBlob} />

        <View style={{ flex: 1 }}>
          <Text style={styles.tokenCardLabel}>
            {isServing ? "🔔 You're being called!" : "⏳ Active Appointment"}
          </Text>
          <Text style={styles.tokenCardDoctor}>Dr. {token.doctor_name}</Text>
          <Text style={styles.tokenCardDept}>{token.department}</Text>
        </View>

        <View style={styles.tokenNumberWrap}>
          <Text style={styles.tokenNumberLabel}>TOKEN</Text>
          <Text style={styles.tokenNumberValue}>#{token.token_number}</Text>
          <View style={styles.tokenStatusPill}>
            <Text style={styles.tokenStatusText}>{token.status}</Text>
          </View>
        </View>

        <View style={styles.tokenCardArrow}>
          <Ionicons name="arrow-forward" size={16} color="#fff" />
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );
}

// ── Main screen ───────────────────────────────────────────────────────────────
export default function ProfileScreen({ navigation }) {
  const [user, setUser]         = useState(null);
  const [token, setToken]       = useState(null);  // active queue token
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState(null);

  const fadeAnim  = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(24)).current;

  // ── Fetch user details from backend ────────────────────────────────────────
  // GET /api/users/me/ → { id, username, email, is_admin }
  const fetchUser = useCallback(async () => {
    try {
      const accessToken = await AsyncStorage.getItem("access");
      if (!accessToken) { navigation.replace("Login"); return; }

      const res = await axios.get(`${BASE_URL}/api/users/me/`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      setUser(res.data);
      setError(null);
    } catch (e) {
      console.log("fetchUser error:", e.response?.data || e.message);
      setError("Could not load profile.");
    }
  }, []);

  // ── Fetch active token across all doctors ──────────────────────────────────
  // We call /api/queues/active-token/ — a new lightweight endpoint (see below)
  // Falls back gracefully if not found
  const fetchActiveToken = useCallback(async () => {
    try {
      const accessToken = await AsyncStorage.getItem("access");
      if (!accessToken) return;

      const res = await axios.get(`${BASE_URL}/api/queues/active-token/`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      // Returns { token_number, status, doctor_id, doctor_name, department } or { message }
      if (res.data?.token_number) {
        setToken(res.data);
      } else {
        setToken(null);
      }
    } catch {
      setToken(null); // no active token — that's fine
    }
  }, []);

  useEffect(() => {
    Promise.all([fetchUser(), fetchActiveToken()]).finally(() => {
      setLoading(false);
      Animated.parallel([
        Animated.timing(fadeAnim,  { toValue: 1, duration: 500, useNativeDriver: true }),
        Animated.spring(slideAnim, { toValue: 0, tension: 60, friction: 9, useNativeDriver: true }),
      ]).start();
    });
  }, []);

  // ── Logout ─────────────────────────────────────────────────────────────────
  const handleLogout = () => {
    Alert.alert("Logout", "Are you sure you want to logout?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Logout", style: "destructive", onPress: async () => {
          await AsyncStorage.removeItem("access");
          await AsyncStorage.removeItem("refresh");
          navigation.reset({ index: 0, routes: [{ name: "Login" }] });
        },
      },
    ]);
  };

  const anim = {
    opacity: fadeAnim,
    transform: [{ translateY: slideAnim }],
  };

  if (loading) {
    return (
      <View style={styles.screen}>
        <OrganicBackground />
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={GREEN} />
          <Text style={{ color: MUTED, marginTop: 10 }}>Loading profile...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="dark-content" backgroundColor={BG} />
      <OrganicBackground />
      <SafeAreaView style={{ flex: 1, marginTop: 20 }}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 48 }}>

          {/* ── Header bar ── */}
          <Animated.View style={[styles.headerBar, anim]}>
            <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
              <Ionicons name="arrow-back" size={20} color={GREEN} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>My Profile</Text>
            {user?.is_admin && (
              <TouchableOpacity style={styles.adminBtn}
                onPress={() => navigation.navigate("login2")}>
                <MaterialCommunityIcons name="shield-account-outline" size={18} color={GREEN} />
                <Text style={styles.adminBtnText}>Admin</Text>
              </TouchableOpacity>
            )}
          </Animated.View>

          {/* ── Avatar + name banner ── */}
          <Animated.View style={anim}>
            <LinearGradient colors={[GREEN, GREEN_DARK]} style={styles.avatarBanner}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
              <View style={styles.avatarCircle}>
                <Text style={styles.avatarText}>
                  {getInitials(user?.username || "")}
                </Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.bannerName}>{user?.username || "User"}</Text>
                <Text style={styles.bannerEmail}>{user?.email || "No email set"}</Text>
                {user?.is_admin && (
                  <View style={styles.adminBadge}>
                    <MaterialCommunityIcons name="shield-check" size={12} color={GREEN} />
                    <Text style={styles.adminBadgeText}>Admin / Doctor</Text>
                  </View>
                )}
              </View>
            </LinearGradient>
          </Animated.View>

          {/* ── Active token card ── */}
          <Animated.View style={[{ paddingHorizontal: 20, marginBottom: 16 }, anim]}>
            {token ? (
              <>
                <Text style={styles.sectionTitle}>Current Status</Text>
                <TokenStatusCard token={token} navigation={navigation} />
              </>
            ) : (
              <>
                <Text style={styles.sectionTitle}>Current Status</Text>
                <View style={styles.noTokenCard}>
                  <MaterialCommunityIcons name="ticket-outline" size={32} color={MUTED} />
                  <Text style={styles.noTokenText}>No active appointment</Text>
                  <Text style={styles.noTokenSub}>Book a slot from the home screen</Text>
                </View>
              </>
            )}
          </Animated.View>

          {/* ── Personal info ── */}
          <Animated.View style={[styles.card, { marginHorizontal: 20, marginBottom: 16 }, anim]}>
            <Text style={styles.cardTitle}>Account Info</Text>
            <InfoRow icon="person-outline"    label="Username" value={user?.username} />
            <InfoRow icon="mail-outline"      label="Email"    value={user?.email} />
            {/*  */}
            <InfoRow
              icon="shield-checkmark-outline"
              label="Account Type"
              value={user?.is_admin ? "Admin / Doctor" : "Patient"}
            />
          </Animated.View>

          {/* ── Actions ── */}
          <Animated.View style={[{ paddingHorizontal: 20, gap: 12 }, anim]}>
            <Text style={styles.sectionTitle}>Actions</Text>

            {/* View current queue status */}
            {token && (
              <TouchableOpacity style={styles.actionCard} activeOpacity={0.85}
                onPress={() => navigation.navigate("activeToken", {
                  doctorId:           token.doctor_id,
                  doctorName:         token.doctor_name,
                  specialty:          token.department,
                  initialTokenNumber: token.token_number,
                })}>
                <View style={[styles.actionIcon, { backgroundColor: GREEN_10 }]}>
                  <Ionicons name="time-outline" size={20} color={GREEN} />
                </View>
                <Text style={styles.actionText}>View Queue Status</Text>
                <Ionicons name="chevron-forward" size={18} color={MUTED} />
              </TouchableOpacity>
            )}

            {/* Admin panel — only if is_admin */}
            {user?.is_admin && (
              <TouchableOpacity style={styles.actionCard} activeOpacity={0.85}
                onPress={() => navigation.navigate("login2")}>
                <View style={[styles.actionIcon, { backgroundColor: "rgba(99,102,241,0.10)" }]}>
                  <MaterialCommunityIcons name="view-dashboard-outline" size={20} color="#6366f1" />
                </View>
                <Text style={styles.actionText}>Admin Dashboard</Text>
                <Ionicons name="chevron-forward" size={18} color={MUTED} />
              </TouchableOpacity>
            )}

            {/* Logout */}
            <TouchableOpacity style={styles.actionCard} activeOpacity={0.85} onPress={handleLogout}>
              <View style={[styles.actionIcon, { backgroundColor: "rgba(239,68,68,0.10)" }]}>
                <Ionicons name="log-out-outline" size={20} color="#ef4444" />
              </View>
              <Text style={[styles.actionText, { color: "#ef4444" }]}>Logout</Text>
              <Ionicons name="chevron-forward" size={18} color="#ef4444" />
            </TouchableOpacity>
          </Animated.View>

        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen:              { flex: 1, backgroundColor: BG },
  centered:            { flex: 1, justifyContent: "center", alignItems: "center" },
  // Header bar
  headerBar:           { flexDirection: "row", alignItems: "center", paddingHorizontal: 20, paddingTop: 14, paddingBottom: 10, gap: 12 },
  backBtn:             { width: 40, height: 40, borderRadius: 20, backgroundColor: "rgba(255,255,255,0.85)", borderWidth: 1, borderColor: GREEN_20, justifyContent: "center", alignItems: "center" },
  headerTitle:         { flex: 1, fontSize: 20, fontWeight: "800", color: TEXT },
  adminBtn:            { flexDirection: "row", alignItems: "center", gap: 5, backgroundColor: GREEN_10, borderWidth: 1, borderColor: GREEN_20, paddingHorizontal: 12, paddingVertical: 7, borderRadius: 20 },
  adminBtnText:        { fontSize: 12, color: GREEN, fontWeight: "700" },
  // Avatar banner
  avatarBanner:        { flexDirection: "row", alignItems: "center", marginHorizontal: 20, marginBottom: 20, borderRadius: 24, padding: 20, gap: 16, overflow: "hidden" },
  avatarCircle:        { width: 64, height: 64, borderRadius: 32, backgroundColor: "rgba(255,255,255,0.25)", justifyContent: "center", alignItems: "center" },
  avatarText:          { fontSize: 24, fontWeight: "900", color: "#fff" },
  bannerName:          { fontSize: 20, fontWeight: "800", color: "#fff" },
  bannerEmail:         { fontSize: 13, color: "rgba(255,255,255,0.80)", marginTop: 3 },
  adminBadge:          { flexDirection: "row", alignItems: "center", gap: 4, backgroundColor: "#fff", paddingHorizontal: 8, paddingVertical: 3, borderRadius: 20, marginTop: 8, alignSelf: "flex-start" },
  adminBadgeText:      { fontSize: 11, color: GREEN, fontWeight: "700" },
  // Section title
  sectionTitle:        { fontSize: 14, fontWeight: "700", color: TEXT, marginBottom: 10 },
  // Active token card
  tokenCard:           { borderRadius: 20, padding: 18, flexDirection: "row", alignItems: "center", gap: 14, overflow: "hidden" },
  tokenCardBlob:       { position: "absolute", top: -30, right: -20, width: 120, height: 120, borderRadius: 60, backgroundColor: "rgba(255,255,255,0.08)" },
  tokenCardLabel:      { fontSize: 12, color: "rgba(255,255,255,0.85)", marginBottom: 4 },
  tokenCardDoctor:     { fontSize: 16, fontWeight: "800", color: "#fff" },
  tokenCardDept:       { fontSize: 12, color: "rgba(255,255,255,0.80)", marginTop: 2 },
  tokenNumberWrap:     { alignItems: "center", gap: 4 },
  tokenNumberLabel:    { fontSize: 9, color: "rgba(255,255,255,0.75)", fontWeight: "700", letterSpacing: 1.5 },
  tokenNumberValue:    { fontSize: 28, fontWeight: "900", color: "#fff" },
  tokenStatusPill:     { backgroundColor: "rgba(255,255,255,0.25)", paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10 },
  tokenStatusText:     { fontSize: 10, color: "#fff", fontWeight: "700" },
  tokenCardArrow:      { width: 28, height: 28, borderRadius: 14, backgroundColor: "rgba(255,255,255,0.20)", justifyContent: "center", alignItems: "center" },
  // No token
  noTokenCard:         { backgroundColor: "rgba(255,255,255,0.85)", borderRadius: 18, padding: 24, alignItems: "center", gap: 6, borderWidth: 1, borderColor: "rgba(15,155,110,0.10)" },
  noTokenText:         { fontSize: 15, fontWeight: "700", color: TEXT },
  noTokenSub:          { fontSize: 12, color: MUTED },
  // Info card
  card:                { backgroundColor: "rgba(255,255,255,0.88)", borderRadius: 20, padding: 18, borderWidth: 1, borderColor: "rgba(15,155,110,0.10)", shadowColor: GREEN, shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.07, shadowRadius: 8, elevation: 2 },
  cardTitle:           { fontSize: 15, fontWeight: "800", color: TEXT, marginBottom: 14 },
  infoRow:             { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: "rgba(15,155,110,0.06)" },
  infoIcon:            { width: 32, height: 32, borderRadius: 10, backgroundColor: GREEN_10, justifyContent: "center", alignItems: "center" },
  infoLabel:           { fontSize: 11, color: MUTED, fontWeight: "600" },
  infoValue:           { fontSize: 14, fontWeight: "700", color: TEXT, marginTop: 1 },
  // Actions
  actionCard:          { flexDirection: "row", alignItems: "center", backgroundColor: "rgba(255,255,255,0.88)", borderRadius: 16, padding: 16, gap: 14, borderWidth: 1, borderColor: "rgba(15,155,110,0.08)" },
  actionIcon:          { width: 40, height: 40, borderRadius: 12, justifyContent: "center", alignItems: "center" },
  actionText:          { flex: 1, fontSize: 15, fontWeight: "600", color: TEXT },
});