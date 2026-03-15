// ─── Screens/Department/SelectDoctorScreen.js ────────────────────────────────
// DROP THIS FILE into Screens/Department/
// DELETE all 6 old selectDoctorScreen*.js files
// Import paths relative to: Screens/Department/
import React, { useEffect, useState, useCallback, useRef } from "react";
import {
  View, Text, StyleSheet, SafeAreaView, FlatList,
  TextInput, TouchableOpacity, ActivityIndicator,
  Animated, StatusBar, Easing,
} from "react-native";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import axios from "axios";
import OrganicBackground from "../components/OrganicBackground";   // Screens/components/
import { GREEN, GREEN_10, GREEN_20, GREEN_DARK, BG, TEXT, MUTED, BASE_URL } from "../../theme"; // root theme.js

const getInitials = (name = "") =>
  name.replace(/^Dr\.?\s*/i, "").split(" ").slice(0, 2)
    .map(p => p[0]?.toUpperCase() ?? "").join("");

/* ── Pulsing live dot ─────────────────────────────────────────────────────── */
function PulsingDot() {
  const ring = useRef(new Animated.Value(0)).current;
  const core = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    Animated.loop(Animated.sequence([
      Animated.parallel([
        Animated.timing(ring, { toValue:1, duration:1000, easing:Easing.out(Easing.ease), useNativeDriver:true }),
        Animated.sequence([
          Animated.timing(core, { toValue:1.35, duration:300, useNativeDriver:true }),
          Animated.timing(core, { toValue:1.0,  duration:700, useNativeDriver:true }),
        ]),
      ]),
      Animated.delay(900),
    ])).start();
  }, []);
  return (
    <View style={{ width:10, height:10, justifyContent:"center", alignItems:"center" }}>
      <Animated.View style={{
        position:"absolute", width:10, height:10, borderRadius:5,
        borderWidth:1.5, borderColor:GREEN,
        transform:[{ scale:ring.interpolate({ inputRange:[0,1], outputRange:[1,2.8] }) }],
        opacity:ring.interpolate({ inputRange:[0,0.3,1], outputRange:[0,0.45,0] }),
      }} />
      <Animated.View style={{ width:8, height:8, borderRadius:4, backgroundColor:GREEN, transform:[{ scale:core }] }} />
    </View>
  );
}

/* ── Doctor card ──────────────────────────────────────────────────────────── */
function DoctorCard({ item, index, navigation }) {
  const enterAnim = useRef(new Animated.Value(0)).current;
  const pressAnim = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    Animated.spring(enterAnim, { toValue:1, delay:index*70, tension:55, friction:8, useNativeDriver:true }).start();
  }, []);
  const goBook = () => navigation.navigate("conformPatient", {
    doctorId: item.id, doctorName: item.name, department: item.department,
  });
  return (
    <Animated.View style={{ opacity:enterAnim, transform:[
      { translateY:enterAnim.interpolate({ inputRange:[0,1], outputRange:[24,0] }) },
      { scale:enterAnim.interpolate({ inputRange:[0,1], outputRange:[0.92,1] }) },
    ]}}>
      <TouchableOpacity activeOpacity={1}
        onPressIn={() => Animated.spring(pressAnim, { toValue:0.97, useNativeDriver:true }).start()}
        onPressOut={() => Animated.spring(pressAnim, { toValue:1,    useNativeDriver:true }).start()}
        onPress={goBook}>
        <Animated.View style={[styles.card, { transform:[{ scale:pressAnim }] }]}>
          {/* Top row */}
          <View style={styles.cardTop}>
            <LinearGradient colors={[GREEN, GREEN_DARK]} style={styles.avatar} start={{x:0,y:0}} end={{x:1,y:1}}>
              <Text style={styles.avatarText}>{getInitials(item.name)}</Text>
            </LinearGradient>
            <View style={{ flex:1 }}>
              <Text style={styles.doctorName}>Dr. {item.name}</Text>
              <Text style={styles.deptTag}>{item.department}</Text>
              <View style={styles.metaRow}>
                <Ionicons name="star" size={13} color="#f59e0b" />
                <Text style={styles.rating}>4.8</Text>
                <Text style={styles.ratingCount}>(120)</Text>
                <View style={styles.dot} />
                <Ionicons name="time-outline" size={13} color={MUTED} />
                <Text style={styles.exp}>10+ yrs</Text>
              </View>
            </View>
            <View style={styles.availBadge}>
              <PulsingDot />
              <Text style={styles.availText}>Live</Text>
            </View>
          </View>
          {/* Slot row */}
          <View style={styles.slotRow}>
            <Ionicons name="calendar-outline" size={15} color={GREEN} />
            <Text style={styles.slotText}>Next slot: <Text style={{ fontWeight:"700", color:GREEN }}>Today</Text></Text>
          </View>
          {/* Book button */}
          <LinearGradient colors={[GREEN, GREEN_DARK]} style={styles.bookBtn} start={{x:0,y:0}} end={{x:1,y:0}}>
            <TouchableOpacity style={styles.bookBtnInner} activeOpacity={0.85} onPress={goBook}>
              <Ionicons name="calendar-outline" size={16} color="#fff" />
              <Text style={styles.bookText}>Book Appointment</Text>
            </TouchableOpacity>
          </LinearGradient>
        </Animated.View>
      </TouchableOpacity>
    </Animated.View>
  );
}

/* ── Main screen ──────────────────────────────────────────────────────────── */
export default function SelectDoctorScreen({ navigation, route }) {
  const department = route?.params?.department ?? "General";
  const [doctors, setDoctors]         = useState([]);
  const [loading, setLoading]         = useState(true);
  const [error, setError]             = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const headerAnim = useRef(new Animated.Value(0)).current;

  const fetchDoctors = useCallback(async () => {
    try {
      setError(null); setLoading(true);
      const res = await axios.get(
        `${BASE_URL}/api/queues/doctors/?department=${encodeURIComponent(department)}`
      );
      setDoctors(res.data);
    } catch {
      setError("Could not load doctors. Please try again.");
    } finally { setLoading(false); }
  }, [department]);

  useEffect(() => {
    fetchDoctors();
    Animated.spring(headerAnim, { toValue:1, tension:60, friction:9, useNativeDriver:true }).start();
  }, []);

  const filtered = doctors.filter(d =>
    d.name.toLowerCase().includes(searchQuery.toLowerCase())
  );
  const hStyle = {
    opacity:headerAnim,
    transform:[{ translateY:headerAnim.interpolate({ inputRange:[0,1], outputRange:[-20,0] }) }],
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
            <Text style={styles.headerTitle}>Select Doctor</Text>
            <Text style={styles.headerSub}>{department} Department</Text>
          </View>
          <View style={styles.countBadge}>
            <Text style={styles.countText}>{filtered.length} doctors</Text>
          </View>
        </Animated.View>

        {/* Search */}
        <Animated.View style={[styles.searchWrap, hStyle]}>
          <Ionicons name="search-outline" size={18} color={MUTED} />
          <TextInput
            placeholder="Search doctor..." placeholderTextColor={MUTED}
            value={searchQuery} onChangeText={setSearchQuery}
            style={styles.searchInput}
          />
          {searchQuery.length > 0 &&
            <TouchableOpacity onPress={() => setSearchQuery("")}>
              <Ionicons name="close-circle" size={18} color={MUTED} />
            </TouchableOpacity>}
        </Animated.View>

        {/* States */}
        {loading && (
          <View style={styles.centered}>
            <ActivityIndicator size="large" color={GREEN} />
            <Text style={styles.loadingText}>Loading doctors...</Text>
          </View>
        )}
        {!loading && error && (
          <View style={styles.centered}>
            <Ionicons name="wifi-outline" size={52} color="#cbd5e1" />
            <Text style={styles.emptyTitle}>Failed to Load</Text>
            <Text style={styles.emptySub}>{error}</Text>
            <TouchableOpacity style={styles.retryBtn} onPress={fetchDoctors}>
              <Text style={styles.retryText}>Try Again</Text>
            </TouchableOpacity>
          </View>
        )}
        {!loading && !error && filtered.length === 0 && (
          <View style={styles.centered}>
            <MaterialCommunityIcons name="doctor" size={52} color="#cbd5e1" />
            <Text style={styles.emptyTitle}>No Doctors Found</Text>
            <Text style={styles.emptySub}>No doctors available for {department}.</Text>
          </View>
        )}

        {/* List */}
        {!loading && !error && filtered.length > 0 && (
          <FlatList
            data={filtered}
            renderItem={({ item, index }) =>
              <DoctorCard item={item} index={index} navigation={navigation} />}
            keyExtractor={item => String(item.id)}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal:20, paddingBottom:32 }}
          />
        )}
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen:       { flex:1, backgroundColor:BG },
  header:       { flexDirection:"row", alignItems:"center", paddingHorizontal:20, paddingTop:14, paddingBottom:10, gap:12 },
  backBtn:      { width:40, height:40, borderRadius:20, backgroundColor:"rgba(255,255,255,0.85)", borderWidth:1, borderColor:GREEN_20, justifyContent:"center", alignItems:"center" },
  headerTitle:  { fontSize:20, fontWeight:"800", color:TEXT },
  headerSub:    { fontSize:13, color:MUTED, marginTop:1 },
  countBadge:   { backgroundColor:GREEN_10, borderWidth:1, borderColor:GREEN_20, paddingHorizontal:10, paddingVertical:4, borderRadius:20 },
  countText:    { fontSize:11, color:GREEN, fontWeight:"700" },
  searchWrap:   { flexDirection:"row", alignItems:"center", backgroundColor:"rgba(255,255,255,0.88)", marginHorizontal:20, marginBottom:14, borderRadius:16, paddingHorizontal:14, paddingVertical:12, borderWidth:1, borderColor:GREEN_20, gap:8 },
  searchInput:  { flex:1, fontSize:14, color:TEXT },
  centered:     { flex:1, justifyContent:"center", alignItems:"center", gap:10, paddingBottom:60 },
  loadingText:  { color:MUTED, fontSize:14, marginTop:8 },
  emptyTitle:   { fontSize:18, fontWeight:"700", color:TEXT, marginTop:8 },
  emptySub:     { color:MUTED, fontSize:13, textAlign:"center", paddingHorizontal:32 },
  retryBtn:     { marginTop:12, backgroundColor:GREEN, paddingVertical:11, paddingHorizontal:32, borderRadius:25 },
  retryText:    { color:"#fff", fontWeight:"600", fontSize:14 },
  card:         { backgroundColor:"rgba(255,255,255,0.88)", borderRadius:22, padding:18, marginBottom:14, borderWidth:1, borderColor:"rgba(15,155,110,0.10)", shadowColor:GREEN, shadowOffset:{width:0,height:4}, shadowOpacity:0.08, shadowRadius:12, elevation:3 },
  cardTop:      { flexDirection:"row", alignItems:"flex-start", gap:14, marginBottom:14 },
  avatar:       { width:54, height:54, borderRadius:27, justifyContent:"center", alignItems:"center" },
  avatarText:   { color:"#fff", fontWeight:"800", fontSize:18 },
  doctorName:   { fontSize:16, fontWeight:"800", color:TEXT },
  deptTag:      { fontSize:12, color:GREEN, fontWeight:"600", marginTop:2 },
  metaRow:      { flexDirection:"row", alignItems:"center", gap:4, marginTop:6 },
  rating:       { fontSize:12, fontWeight:"700", color:TEXT },
  ratingCount:  { fontSize:11, color:MUTED },
  dot:          { width:3, height:3, borderRadius:2, backgroundColor:"#ccc", marginHorizontal:2 },
  exp:          { fontSize:11, color:MUTED },
  availBadge:   { flexDirection:"row", alignItems:"center", gap:5, backgroundColor:GREEN_10, paddingHorizontal:8, paddingVertical:5, borderRadius:20, borderWidth:1, borderColor:GREEN_20 },
  availText:    { fontSize:10, color:GREEN, fontWeight:"700" },
  slotRow:      { flexDirection:"row", alignItems:"center", gap:6, backgroundColor:"rgba(15,155,110,0.06)", paddingVertical:10, paddingHorizontal:12, borderRadius:12, marginBottom:14 },
  slotText:     { fontSize:13, color:MUTED },
  bookBtn:      { borderRadius:16, overflow:"hidden" },
  bookBtnInner: { flexDirection:"row", alignItems:"center", justifyContent:"center", gap:8, paddingVertical:14 },
  bookText:     { color:"#fff", fontWeight:"700", fontSize:15 },
});