// ─── Screens/activeTokenScreen.js ────────────────────────────────────────────
import React, { useEffect, useState, useRef, useCallback } from "react";
import {
  View, Text, StyleSheet, SafeAreaView, TouchableOpacity,
  Animated, StatusBar, Easing, Alert, ScrollView, ActivityIndicator,
} from "react-native";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import OrganicBackground from "./components/OrganicBackground";
import { GREEN, GREEN_10, GREEN_20, GREEN_DARK, BG, TEXT, MUTED, BASE_URL } from "../theme";

/* ── Pulsing rings ────────────────────────────────────────────────────────── */
function PulsingRings() {
  const r1 = useRef(new Animated.Value(0)).current;
  const r2 = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const pulse = (a, delay) => Animated.loop(Animated.sequence([
      Animated.timing(a, { toValue:1, duration:1800, delay, easing:Easing.out(Easing.ease), useNativeDriver:true }),
      Animated.delay(200),
    ])).start();
    pulse(r1, 0); pulse(r2, 900);
  }, []);
  const ring = (a) => ({
    position:"absolute", width:110, height:110, borderRadius:55,
    borderWidth:1.5, borderColor:GREEN,
    transform:[{ scale:a.interpolate({ inputRange:[0,1], outputRange:[1,2.2] }) }],
    opacity:a.interpolate({ inputRange:[0,0.3,1], outputRange:[0,0.35,0] }),
  });
  return (
    <View style={{ position:"absolute", width:110, height:110, justifyContent:"center", alignItems:"center" }}>
      <Animated.View style={ring(r1)} />
      <Animated.View style={ring(r2)} />
    </View>
  );
}

/* ── Stat box ─────────────────────────────────────────────────────────────── */
function StatBox({ label, value, sub, icon, highlight, delay = 0 }) {
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.spring(anim, { toValue:1, delay, tension:60, friction:9, useNativeDriver:true }).start();
  }, []);
  return (
    <Animated.View style={[
      styles.statBox, highlight && styles.statBoxHL,
      { opacity:anim, transform:[{ scale:anim.interpolate({ inputRange:[0,1], outputRange:[0.85,1] }) }] },
    ]}>
      <MaterialCommunityIcons name={icon} size={20} color={highlight ? "#fff" : GREEN} style={{ marginBottom:6 }} />
      <Text style={[styles.statValue, highlight && { color:"#fff" }]}>{value}</Text>
      <Text style={[styles.statLabel, highlight && { color:"rgba(255,255,255,0.8)" }]}>{label}</Text>
      {sub ? <Text style={[styles.statSub, highlight && { color:"rgba(255,255,255,0.65)" }]}>{sub}</Text> : null}
    </Animated.View>
  );
}

/* ── Main screen ──────────────────────────────────────────────────────────── */
export default function ActiveTokenScreen({ navigation, route }) {
  const { doctorId, doctorName, specialty, initialTokenNumber } = route.params || {};

  const [myToken,      setMyToken]      = useState(initialTokenNumber ?? null);
  const [serving,      setServing]      = useState(null);
  const [ahead,        setAhead]        = useState(null);
  const [estWait,      setEstWait]      = useState(null);
  const [avgTime,      setAvgTime]      = useState(null);
  const [inQueue,      setInQueue]      = useState(null);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [fetchError,   setFetchError]   = useState(null);
  const [cancelling,   setCancelling]   = useState(false);

  const fadeAnim   = useRef(new Animated.Value(initialTokenNumber ? 1 : 0)).current;
  const intervalRef = useRef(null);

  // ── Fetch queue status ────────────────────────────────────────────────────
  const fetchStatus = useCallback(async () => {
    try {
      const accessToken = await AsyncStorage.getItem("access");
      if (!accessToken) { navigation.replace("Login"); return; }

      const res = await axios.get(
        `${BASE_URL}/api/queues/status/?doctor_id=${doctorId}`,
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );

      const d = res.data;

      // Backend returns {"message": "You are not in queue"} when token is cancelled/completed
      // This means cancel was successful — navigate home
      if (d.message && !d.your_token) {
        // Stop the interval so we don't keep hitting API
        if (intervalRef.current) clearInterval(intervalRef.current);
        return; // don't update state — we're about to leave
      }

      setMyToken(typeof d.your_token === "number" ? d.your_token : (initialTokenNumber ?? null));
      setServing(typeof d.currently_serving === "number" ? d.currently_serving : 0);
      setAhead(typeof d.people_ahead === "number" ? d.people_ahead : 0);
      setEstWait(typeof d.estimated_wait_minutes === "number" ? d.estimated_wait_minutes : 0);
      setAvgTime(typeof d.average_consultation_time === "number" ? d.average_consultation_time : 5);
      setInQueue(typeof d.total_in_queue === "number" ? d.total_in_queue : 0);
      setFetchError(null);

      Animated.timing(fadeAnim, { toValue:1, duration:400, useNativeDriver:true }).start();
    } catch (e) {
      console.log("fetchStatus error:", e.response?.data || e.message);
      setFetchError("Live data unavailable. Tap ↻ to retry.");
    } finally {
      setFetchLoading(false);
    }
  }, [doctorId]);

  useEffect(() => {
    fetchStatus();
    intervalRef.current = setInterval(fetchStatus, 15000);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, []);

  // ── Cancel token ──────────────────────────────────────────────────────────
  const handleCancel = () => {
    Alert.alert(
      "Cancel Appointment",
      "Are you sure you want to leave the queue? This cannot be undone.",
      [
        { text: "No, Keep It", style: "cancel" },
        {
          text: "Yes, Cancel",
          style: "destructive",
          onPress: async () => {
            setCancelling(true);
            try {
              const accessToken = await AsyncStorage.getItem("access");
              if (!accessToken) { navigation.replace("Login"); return; }

              const response = await axios.post(
                `${BASE_URL}/api/queues/cancel/`,
                { doctor_id: Number(doctorId) },
                { headers: { Authorization: `Bearer ${accessToken}` } }
              );

              console.log("Cancel success:", response.data);

              // Stop auto-refresh immediately
              if (intervalRef.current) clearInterval(intervalRef.current);

              // Navigate home — token is gone
              Alert.alert(
                "Cancelled ✓",
                "You have been removed from the queue.",
                [{ text: "OK", onPress: () => navigation.reset({
                  index: 0,
                  routes: [{ name: "home" }],
                })}]
              );
            } catch (e) {
              const errMsg = e.response?.data?.error || e.message || "Unknown error";
              console.log("Cancel error:", e.response?.status, e.response?.data);
              Alert.alert("Cancel Failed", `${errMsg}\n\nMake sure you are still in the queue.`);
            } finally {
              setCancelling(false);
            }
          },
        },
      ]
    );
  };

  // ── Display helpers ───────────────────────────────────────────────────────
  const tokenDisplay   = myToken  !== null ? `${myToken}`                       : "—";
  const servingDisplay = serving  !== null ? (serving === 0 ? "—" : `#${serving}`) : "…";
  const queueDisplay   = inQueue  !== null ? String(inQueue)                     : "…";
  const waitDisplay    = estWait  !== null
    ? (estWait === 0 ? "< 1m" : `${estWait}m`)   // show "< 1m" instead of "0m"
    : "…";
  const avgDisplay     = avgTime  !== null ? `${avgTime}m`                       : "…";

  const statusText =
    ahead === null ? "Fetching queue…"                              :
    ahead === 0    ? "You're next! 🎉"                             :
    `${ahead} patient${ahead > 1 ? "s" : ""} ahead of you`;

  const progressPct = (myToken && serving && serving > 0)
    ? Math.min(100, Math.max(5, (serving / myToken) * 100))
    : 5;

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="dark-content" backgroundColor={BG} />
      <OrganicBackground />
      <SafeAreaView style={{ flex:1, marginTop:20 }}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom:40 }}>

          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity style={styles.backBtn} onPress={() => navigation.navigate("home")}>
              <Ionicons name="home-outline" size={20} color={GREEN} />
            </TouchableOpacity>
            <View style={{ flex:1 }}>
              <Text style={styles.headerTitle}>Your Token</Text>
              <Text style={styles.headerSub}>Dr. {doctorName} · {specialty}</Text>
            </View>
            <TouchableOpacity style={styles.refreshBtn} onPress={fetchStatus}>
              <Ionicons name="refresh-outline" size={20} color={GREEN} />
            </TouchableOpacity>
          </View>

          {/* Full screen loader — only when no token number known yet */}
          {myToken == null && fetchLoading && (
            <View style={styles.centered}>
              <ActivityIndicator size="large" color={GREEN} />
              <Text style={styles.loadingText}>Fetching your token...</Text>
            </View>
          )}

          {/* Main content */}
          {myToken != null && (
            <Animated.View style={{ opacity: fadeAnim }}>

              {/* Token circle */}
              <View style={styles.tokenCenter}>
                <View style={styles.tokenWrap}>
                  <PulsingRings />
                  <LinearGradient colors={[GREEN, GREEN_DARK]} style={styles.tokenCircle}
                    start={{x:0,y:0}} end={{x:1,y:1}}>
                    <Text style={styles.tokenLabel}>YOUR TOKEN</Text>
                    <Text style={styles.tokenNumber}>{tokenDisplay}</Text>
                  </LinearGradient>
                </View>

                <View style={[styles.statusPill, ahead === 0 && styles.statusPillActive]}>
                  <View style={[styles.statusDot, ahead === 0 && { backgroundColor:"#fff" }]} />
                  <Text style={[styles.statusText, ahead === 0 && { color:"#fff" }]}>
                    {statusText}
                  </Text>
                </View>
              </View>

              {/* Stats */}
              <View style={styles.statsGrid}>
                <StatBox icon="account-clock-outline" label="Now Serving"    value={servingDisplay} highlight delay={0} />
                <StatBox icon="account-group-outline" label="Waiting"        value={queueDisplay}   sub="in queue" delay={60} />
                <StatBox icon="timer-outline"          label="Est. Wait"     value={waitDisplay}    sub="approx" delay={120} />
                <StatBox icon="clock-fast"             label="Avg / Patient" value={avgDisplay}     delay={180} />
              </View>

              {/* Fetch error banner */}
              {fetchError && (
                <View style={styles.errorBanner}>
                  <Ionicons name="wifi-outline" size={16} color="#d97706" />
                  <Text style={styles.errorBannerText}>{fetchError}</Text>
                </View>
              )}

              {/* Progress */}
              <View style={styles.progressCard}>
                <View style={styles.progressHeader}>
                  <Text style={styles.progressTitle}>Queue Progress</Text>
                  <Text style={styles.progressSub}>
                    {serving !== null && serving > 0
                      ? `Serving #${serving} → Your token ${tokenDisplay}`
                      : `Queue not started yet · Your token ${tokenDisplay}`}
                  </Text>
                </View>
                <View style={styles.progressTrack}>
                  <LinearGradient
                    colors={[GREEN, GREEN_DARK]}
                    style={[styles.progressFill, { width:`${progressPct}%` }]}
                    start={{x:0,y:0}} end={{x:1,y:0}}
                  />
                </View>
                <Text style={styles.progressFooter}>
                  {ahead !== null
                    ? ahead === 0
                      ? "You are the next patient 🎉"
                      : `${ahead} patient${ahead > 1 ? "s" : ""} before you`
                    : "Calculating..."}
                </Text>
              </View>

              {/* Actions */}
              <View style={styles.actions}>
                <TouchableOpacity activeOpacity={0.85}
                  onPress={() => navigation.navigate("swapToken", {
                    doctorId, doctorName, specialty, myToken,
                  })}>
                  <LinearGradient colors={[GREEN, GREEN_DARK]} style={styles.swapBtn}
                    start={{x:0,y:0}} end={{x:1,y:0}}>
                    <MaterialCommunityIcons name="swap-horizontal" size={22} color="#fff" />
                    <Text style={styles.swapText}>Request Token Swap</Text>
                  </LinearGradient>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.cancelBtn, cancelling && { opacity:0.6 }]}
                  activeOpacity={0.85}
                  disabled={cancelling}
                  onPress={handleCancel}>
                  {cancelling
                    ? <ActivityIndicator size="small" color="#ef4444" />
                    : <Ionicons name="close-circle-outline" size={20} color="#ef4444" />}
                  <Text style={styles.cancelText}>
                    {cancelling ? "Cancelling..." : "Cancel Appointment"}
                  </Text>
                </TouchableOpacity>
              </View>

              <Text style={styles.refreshNote}>⟳  Auto-refreshes every 15 seconds</Text>
            </Animated.View>
          )}

        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen:           { flex:1, backgroundColor:BG },
  header:           { flexDirection:"row", alignItems:"center", paddingHorizontal:20, paddingTop:14, paddingBottom:10, gap:12 },
  backBtn:          { width:40, height:40, borderRadius:20, backgroundColor:"rgba(255,255,255,0.85)", borderWidth:1, borderColor:GREEN_20, justifyContent:"center", alignItems:"center" },
  refreshBtn:       { width:40, height:40, borderRadius:20, backgroundColor:GREEN_10, borderWidth:1, borderColor:GREEN_20, justifyContent:"center", alignItems:"center" },
  headerTitle:      { fontSize:20, fontWeight:"800", color:TEXT },
  headerSub:        { fontSize:13, color:MUTED, marginTop:1 },
  centered:         { alignItems:"center", gap:12, paddingVertical:80 },
  loadingText:      { color:MUTED, fontSize:14, marginTop:8 },
  tokenCenter:      { alignItems:"center", paddingVertical:36 },
  tokenWrap:        { width:110, height:110, justifyContent:"center", alignItems:"center", marginBottom:20 },
  tokenCircle:      { width:110, height:110, borderRadius:55, justifyContent:"center", alignItems:"center" },
  tokenLabel:       { fontSize:9, color:"rgba(255,255,255,0.8)", fontWeight:"700", letterSpacing:1.5 },
  tokenNumber:      { fontSize:34, fontWeight:"900", color:"#fff" },
  statusPill:       { flexDirection:"row", alignItems:"center", gap:6, backgroundColor:GREEN_10, borderWidth:1, borderColor:GREEN_20, paddingHorizontal:18, paddingVertical:9, borderRadius:20 },
  statusPillActive: { backgroundColor:GREEN, borderColor:GREEN },
  statusDot:        { width:7, height:7, borderRadius:4, backgroundColor:GREEN },
  statusText:       { fontSize:14, fontWeight:"700", color:TEXT },
  statsGrid:        { flexDirection:"row", flexWrap:"wrap", paddingHorizontal:20, gap:12, marginBottom:16 },
  statBox:          { backgroundColor:"rgba(255,255,255,0.88)", borderRadius:18, padding:16, alignItems:"center", width:"47%", borderWidth:1, borderColor:"rgba(15,155,110,0.10)", shadowColor:GREEN, shadowOffset:{width:0,height:3}, shadowOpacity:0.07, shadowRadius:8, elevation:2 },
  statBoxHL:        { backgroundColor:GREEN, borderColor:GREEN },
  statValue:        { fontSize:22, fontWeight:"900", color:TEXT, marginBottom:2 },
  statLabel:        { fontSize:11, color:MUTED, fontWeight:"600", textAlign:"center" },
  statSub:          { fontSize:10, color:MUTED, marginTop:2 },
  errorBanner:      { flexDirection:"row", alignItems:"center", gap:8, backgroundColor:"rgba(245,158,11,0.12)", borderWidth:1, borderColor:"rgba(245,158,11,0.30)", marginHorizontal:20, marginBottom:12, borderRadius:14, padding:12 },
  errorBannerText:  { fontSize:12, color:"#92400e", flex:1 },
  progressCard:     { backgroundColor:"rgba(255,255,255,0.88)", borderRadius:18, padding:18, marginHorizontal:20, marginBottom:20, borderWidth:1, borderColor:"rgba(15,155,110,0.10)" },
  progressHeader:   { flexDirection:"row", justifyContent:"space-between", marginBottom:8, flexWrap:"wrap", gap:4 },
  progressTitle:    { fontSize:14, fontWeight:"700", color:TEXT },
  progressSub:      { fontSize:11, color:MUTED, maxWidth:"55%" },
  progressTrack:    { height:8, backgroundColor:"rgba(15,155,110,0.12)", borderRadius:4, overflow:"hidden", marginBottom:8 },
  progressFill:     { height:8, borderRadius:4 },
  progressFooter:   { fontSize:12, color:MUTED, textAlign:"center", marginTop:2 },
  actions:          { paddingHorizontal:20, gap:12, marginBottom:16 },
  swapBtn:          { borderRadius:16, flexDirection:"row", alignItems:"center", justifyContent:"center", gap:10, paddingVertical:16 },
  swapText:         { color:"#fff", fontWeight:"800", fontSize:16 },
  cancelBtn:        { flexDirection:"row", alignItems:"center", justifyContent:"center", gap:8, paddingVertical:14, borderRadius:16, backgroundColor:"rgba(239,68,68,0.08)", borderWidth:1, borderColor:"rgba(239,68,68,0.20)" },
  cancelText:       { color:"#ef4444", fontWeight:"700", fontSize:15 },
  refreshNote:      { textAlign:"center", color:MUTED, fontSize:11, paddingBottom:10 },
});