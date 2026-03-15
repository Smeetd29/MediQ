// ─── Screens/TokenSwapScreen.js ──────────────────────────────────────────────
import React, { useEffect, useState, useRef, useCallback } from "react";
import {
  View, Text, StyleSheet, SafeAreaView, FlatList, TouchableOpacity,
  Animated, StatusBar, Alert, ActivityIndicator, RefreshControl,
} from "react-native";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import OrganicBackground from "./components/OrganicBackground";
import { GREEN, GREEN_10, GREEN_20, GREEN_DARK, BG, TEXT, MUTED, BASE_URL } from "../theme";

/* ── Tab pill ─────────────────────────────────────────────────────────────── */
function Tab({ label, active, onPress, badge }) {
  return (
    <TouchableOpacity style={[styles.tab, active && styles.tabActive]} onPress={onPress} activeOpacity={0.8}>
      <Text style={[styles.tabText, active && styles.tabTextActive]}>{label}</Text>
      {badge > 0 && (
        <View style={styles.tabBadge}><Text style={styles.tabBadgeText}>{badge}</Text></View>
      )}
    </TouchableOpacity>
  );
}

/* ── Nearby token card ────────────────────────────────────────────────────── */
function NearbyCard({ item, myToken, onRequest, index }) {
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.spring(anim, { toValue:1, delay:index*60, tension:55, friction:8, useNativeDriver:true }).start();
  }, []);
  const isAhead = item.token_number < myToken;
  const diff    = Math.abs(myToken - item.token_number);
  return (
    <Animated.View style={{ opacity:anim, transform:[{ translateY:anim.interpolate({ inputRange:[0,1], outputRange:[16,0] }) }] }}>
      <View style={styles.nearbyCard}>
        <LinearGradient
          colors={isAhead ? [GREEN, GREEN_DARK] : ["#94a3b8","#64748b"]}
          style={styles.nearbyBadge} start={{x:0,y:0}} end={{x:1,y:1}}>
          <Text style={styles.nearbyBadgeText}>#{item.token_number}</Text>
        </LinearGradient>
        <View style={{ flex:1 }}>
          <Text style={styles.nearbyUser}>{item.username}</Text>
          <Text style={styles.nearbyMeta}>
            {isAhead ? `${diff} position${diff>1?"s":""} ahead` : `${diff} position${diff>1?"s":""} behind`}
          </Text>
        </View>
        <TouchableOpacity style={styles.requestBtn}
          onPress={() => onRequest(item.token_number)} activeOpacity={0.85}>
          <MaterialCommunityIcons name="swap-horizontal" size={15} color="#fff" />
          <Text style={styles.requestText}>Swap</Text>
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
}

/* ── Swap request card ────────────────────────────────────────────────────── */
function SwapCard({ item, onAccept, onReject, myToken, index }) {
  const anim = useRef(new Animated.Value(0)).current;
  const [secondsLeft, setSecondsLeft] = useState(0);
  useEffect(() => {
    Animated.spring(anim, { toValue:1, delay:index*60, tension:55, friction:8, useNativeDriver:true }).start();
    if (item.status === "PENDING" && item.expires_at) {
      const tick = () => setSecondsLeft(Math.max(0, Math.round((new Date(item.expires_at) - new Date()) / 1000)));
      tick();
      const t = setInterval(tick, 1000);
      return () => clearInterval(t);
    }
  }, []);
  const isIncoming = item.to_token === myToken;
  const COLOR = { PENDING:"#f59e0b", ACCEPTED:GREEN, REJECTED:"#ef4444", EXPIRED:"#94a3b8" };
  const sc = COLOR[item.status];
  return (
    <Animated.View style={{ opacity:anim, transform:[{ translateY:anim.interpolate({ inputRange:[0,1], outputRange:[16,0] }) }] }}>
      <View style={[styles.swapCard, isIncoming && styles.swapCardHL]}>
        {/* Token swap arrow row */}
        <View style={styles.swapTop}>
          <View style={styles.swapTokens}>
            <View style={styles.tokenPill}><Text style={styles.tokenPillText}>#{item.from_token}</Text></View>
            <MaterialCommunityIcons name="arrow-right" size={18} color={GREEN} />
            <View style={styles.tokenPill}><Text style={styles.tokenPillText}>#{item.to_token}</Text></View>
          </View>
          <View style={[styles.statusBadge, { backgroundColor:sc+"22", borderColor:sc+"55" }]}>
            <Text style={[styles.statusBadgeText, { color:sc }]}>{item.status}</Text>
          </View>
        </View>
        <Text style={styles.swapMeta}>{isIncoming ? "📩 Incoming request" : "📤 Your request"}</Text>
        {item.status==="PENDING" && secondsLeft > 0 &&
          <Text style={styles.timerText}>⏱ Expires in {secondsLeft}s</Text>}
        {item.status==="PENDING" && secondsLeft === 0 && item.expires_at &&
          <Text style={[styles.timerText, { color:"#94a3b8" }]}>Expired</Text>}
        {isIncoming && item.status==="PENDING" && secondsLeft > 0 && (
          <View style={styles.swapActions}>
            <TouchableOpacity style={styles.acceptBtn} onPress={() => onAccept(item.swap_id)} activeOpacity={0.85}>
              <LinearGradient colors={[GREEN, GREEN_DARK]} style={styles.acceptGrad} start={{x:0,y:0}} end={{x:1,y:0}}>
                <Ionicons name="checkmark" size={16} color="#fff" />
                <Text style={styles.acceptText}>Accept</Text>
              </LinearGradient>
            </TouchableOpacity>
            <TouchableOpacity style={styles.rejectBtn} onPress={() => onReject(item.swap_id)} activeOpacity={0.85}>
              <Ionicons name="close" size={16} color="#ef4444" />
              <Text style={styles.rejectText}>Reject</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </Animated.View>
  );
}

/* ── Main screen ──────────────────────────────────────────────────────────── */
export default function TokenSwapScreen({ navigation, route }) {
  const { doctorId, doctorName, specialty, myToken } = route.params || {};
  const [tab, setTab]             = useState("nearby");
  const [nearby, setNearby]       = useState([]);
  const [swaps, setSwaps]         = useState([]);
  const [loading, setLoading]     = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const headerAnim = useRef(new Animated.Value(0)).current;

  const fetchAll = useCallback(async () => {
    try {
      const token = await AsyncStorage.getItem("access");
      const h = { Authorization:`Bearer ${token}` };
      const [nRes, sRes] = await Promise.all([
        axios.get(`${BASE_URL}/api/swaps/nearby/?doctor_id=${doctorId}`, { headers:h }),
        axios.get(`${BASE_URL}/api/swaps/my/`, { headers:h }),
      ]);
      setNearby(nRes.data);
      setSwaps(sRes.data);
    } catch {}
    finally { setLoading(false); }
  }, [doctorId]);

  useEffect(() => {
    Animated.spring(headerAnim, { toValue:1, tension:60, friction:9, useNativeDriver:true }).start();
    fetchAll();
    const interval = setInterval(fetchAll, 10000);
    return () => clearInterval(interval);
  }, []);

  const handleRefresh = async () => { setRefreshing(true); await fetchAll(); setRefreshing(false); };

  const handleRequest = (targetToken) => {
    Alert.alert("Request Swap", `Swap your token #${myToken} with token #${targetToken}?`, [
      { text:"Cancel", style:"cancel" },
      { text:"Send Request", onPress: async () => {
        try {
          const token = await AsyncStorage.getItem("access");
          await axios.post(`${BASE_URL}/api/swaps/request/`,
            { doctor_id:doctorId, target_token:targetToken },
            { headers:{ Authorization:`Bearer ${token}` } });
          Alert.alert("Sent!", "Swap request sent. Waiting for response.");
          setTab("requests");
          fetchAll();
        } catch (e) {
          Alert.alert("Error", e.response?.data?.error || "Could not send request.");
        }
      }},
    ]);
  };

  const handleAccept = async (swapId) => {
    try {
      const token = await AsyncStorage.getItem("access");
      await axios.post(`${BASE_URL}/api/swaps/accept/`, { swap_id:swapId },
        { headers:{ Authorization:`Bearer ${token}` } });
      Alert.alert("Swapped!", "Token swap successful!", [
        { text:"View Token", onPress:() => navigation.navigate("activeToken", { doctorId, doctorName, specialty }) },
      ]);
      fetchAll();
    } catch (e) { Alert.alert("Error", e.response?.data?.error || "Could not accept."); }
  };

  const handleReject = async (swapId) => {
    try {
      const token = await AsyncStorage.getItem("access");
      await axios.post(`${BASE_URL}/api/swaps/reject/`, { swap_id:swapId },
        { headers:{ Authorization:`Bearer ${token}` } });
      fetchAll();
    } catch { Alert.alert("Error","Could not reject swap."); }
  };

  const pendingCount = swaps.filter(s => s.status==="PENDING").length;
  const hStyle = {
    opacity:headerAnim,
    transform:[{ translateY:headerAnim.interpolate({ inputRange:[0,1], outputRange:[-16,0] }) }],
  };

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="dark-content" backgroundColor={BG} />
      <OrganicBackground />
      <SafeAreaView style={{ flex:1, marginTop:20 }}>

        {/* Header */}
        <Animated.View style={[styles.header, hStyle]}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={20} color={GREEN} />
          </TouchableOpacity>
          <View style={{ flex:1 }}>
            <Text style={styles.headerTitle}>Token Swap</Text>
            <Text style={styles.headerSub}>Your token: <Text style={{ color:GREEN, fontWeight:"800" }}>#{myToken}</Text> · Dr. {doctorName}</Text>
          </View>
          <TouchableOpacity style={styles.refreshBtn} onPress={fetchAll}>
            <Ionicons name="refresh-outline" size={18} color={GREEN} />
          </TouchableOpacity>
        </Animated.View>

        {/* Info banner */}
        <Animated.View style={[styles.infoBanner, hStyle]}>
          <MaterialCommunityIcons name="information-outline" size={20} color={GREEN} />
          <Text style={styles.infoText}>
            Request a position swap with another patient. Requests expire in 2 minutes.
          </Text>
        </Animated.View>

        {/* Tabs */}
        <Animated.View style={[styles.tabs, hStyle]}>
          <Tab label="Nearby Tokens" active={tab==="nearby"} onPress={() => setTab("nearby")} />
          <Tab label="My Requests"   active={tab==="requests"} onPress={() => setTab("requests")} badge={pendingCount} />
        </Animated.View>

        {loading && (
          <View style={styles.centered}>
            <ActivityIndicator size="large" color={GREEN} />
          </View>
        )}

        {/* Nearby tab */}
        {!loading && tab==="nearby" && (
          <FlatList
            data={nearby}
            keyExtractor={item => String(item.token_number)}
            renderItem={({ item, index }) =>
              <NearbyCard item={item} myToken={myToken} onRequest={handleRequest} index={index} />}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={GREEN} />}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal:20, paddingBottom:40 }}
            ListEmptyComponent={
              <View style={styles.empty}>
                <MaterialCommunityIcons name="account-group-outline" size={52} color="#cbd5e1" />
                <Text style={styles.emptyTitle}>No Nearby Patients</Text>
                <Text style={styles.emptySub}>No other patients in this queue right now.</Text>
              </View>
            }
          />
        )}

        {/* Requests tab */}
        {!loading && tab==="requests" && (
          <FlatList
            data={swaps}
            keyExtractor={item => String(item.swap_id)}
            renderItem={({ item, index }) =>
              <SwapCard item={item} onAccept={handleAccept} onReject={handleReject} myToken={myToken} index={index} />}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={GREEN} />}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal:20, paddingBottom:40 }}
            ListEmptyComponent={
              <View style={styles.empty}>
                <MaterialCommunityIcons name="swap-horizontal" size={52} color="#cbd5e1" />
                <Text style={styles.emptyTitle}>No Swap Requests</Text>
                <Text style={styles.emptySub}>Go to Nearby Tokens to send a swap request.</Text>
              </View>
            }
          />
        )}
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
  infoBanner:       { flexDirection:"row", alignItems:"flex-start", gap:10, backgroundColor:GREEN_10, borderWidth:1, borderColor:GREEN_20, marginHorizontal:20, marginBottom:14, borderRadius:16, padding:14 },
  infoText:         { flex:1, fontSize:12, color:TEXT, lineHeight:18 },
  tabs:             { flexDirection:"row", marginHorizontal:20, marginBottom:14, backgroundColor:"rgba(255,255,255,0.75)", borderRadius:16, padding:4, gap:4, borderWidth:1, borderColor:"rgba(15,155,110,0.10)" },
  tab:              { flex:1, paddingVertical:10, borderRadius:12, alignItems:"center", flexDirection:"row", justifyContent:"center", gap:6 },
  tabActive:        { backgroundColor:GREEN },
  tabText:          { fontSize:13, fontWeight:"600", color:MUTED },
  tabTextActive:    { color:"#fff", fontWeight:"800" },
  tabBadge:         { backgroundColor:"#ef4444", width:18, height:18, borderRadius:9, justifyContent:"center", alignItems:"center" },
  tabBadgeText:     { color:"#fff", fontSize:10, fontWeight:"800" },
  centered:         { flex:1, justifyContent:"center", alignItems:"center", paddingVertical:60 },
  // Nearby card
  nearbyCard:       { backgroundColor:"rgba(255,255,255,0.88)", borderRadius:18, padding:16, marginBottom:10, flexDirection:"row", alignItems:"center", gap:12, borderWidth:1, borderColor:"rgba(15,155,110,0.10)", shadowColor:GREEN, shadowOffset:{width:0,height:3}, shadowOpacity:0.07, shadowRadius:8, elevation:2 },
  nearbyBadge:      { width:48, height:48, borderRadius:24, justifyContent:"center", alignItems:"center" },
  nearbyBadgeText:  { color:"#fff", fontWeight:"800", fontSize:14 },
  nearbyUser:       { fontSize:14, fontWeight:"700", color:TEXT },
  nearbyMeta:       { fontSize:11, color:MUTED, marginTop:2 },
  requestBtn:       { flexDirection:"row", alignItems:"center", gap:5, backgroundColor:GREEN, paddingHorizontal:14, paddingVertical:9, borderRadius:20 },
  requestText:      { color:"#fff", fontWeight:"700", fontSize:13 },
  // Swap card
  swapCard:         { backgroundColor:"rgba(255,255,255,0.88)", borderRadius:18, padding:16, marginBottom:10, borderWidth:1, borderColor:"rgba(15,155,110,0.10)", shadowColor:GREEN, shadowOffset:{width:0,height:3}, shadowOpacity:0.07, shadowRadius:8, elevation:2 },
  swapCardHL:       { borderColor:GREEN_20, backgroundColor:"rgba(15,155,110,0.04)" },
  swapTop:          { flexDirection:"row", alignItems:"center", justifyContent:"space-between", marginBottom:8 },
  swapTokens:       { flexDirection:"row", alignItems:"center", gap:8 },
  tokenPill:        { backgroundColor:GREEN_10, borderWidth:1, borderColor:GREEN_20, paddingHorizontal:12, paddingVertical:5, borderRadius:20 },
  tokenPillText:    { fontWeight:"800", color:GREEN, fontSize:14 },
  statusBadge:      { paddingHorizontal:10, paddingVertical:4, borderRadius:20, borderWidth:1 },
  statusBadgeText:  { fontSize:11, fontWeight:"700" },
  swapMeta:         { fontSize:12, color:MUTED, marginBottom:6 },
  timerText:        { fontSize:12, color:"#f59e0b", fontWeight:"600", marginBottom:8 },
  swapActions:      { flexDirection:"row", gap:10, marginTop:4 },
  acceptBtn:        { flex:1, borderRadius:14, overflow:"hidden" },
  acceptGrad:       { flexDirection:"row", alignItems:"center", justifyContent:"center", gap:6, paddingVertical:12 },
  acceptText:       { color:"#fff", fontWeight:"700", fontSize:14 },
  rejectBtn:        { flex:1, flexDirection:"row", alignItems:"center", justifyContent:"center", gap:6, paddingVertical:12, borderRadius:14, backgroundColor:"rgba(239,68,68,0.08)", borderWidth:1, borderColor:"rgba(239,68,68,0.20)" },
  rejectText:       { color:"#ef4444", fontWeight:"700", fontSize:14 },
  // Empty
  empty:            { alignItems:"center", paddingVertical:60, gap:10 },
  emptyTitle:       { fontSize:18, fontWeight:"700", color:TEXT, marginTop:8 },
  emptySub:         { color:MUTED, fontSize:13, textAlign:"center", paddingHorizontal:32 },
});