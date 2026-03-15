import React, { useRef, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  FlatList,
  Animated,
  Dimensions,
  StatusBar,
  Easing,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import Svg, {
  Defs, RadialGradient, Stop, Ellipse, Path,
} from "react-native-svg";

const { width, height } = Dimensions.get("window");

const GREEN      = "#0f9b6e";
const GREEN_10   = "rgba(15,155,110,0.10)";
const GREEN_20   = "rgba(15,155,110,0.22)";
const BG         = "#f7faf8";   // very faint green-tinted white
const TEXT       = "#0f172a";
const MUTED      = "#94a3b8";

const departments = [
  { id:"1", name:"Cardiology",  time:"10 min", icon:"heart-pulse",  screen:"cardio",  token:"A" },
  { id:"2", name:"Neurology",   time:"20 min", icon:"brain",         screen:"neuro",   token:"B" },
  { id:"3", name:"Orthopedics", time:"15 min", icon:"bone",          screen:"ortho",   token:"C" },
  { id:"4", name:"Dental",      time:"8 min",  icon:"tooth",         screen:"dental",  token:"D" },
  { id:"5", name:"Pulmonology", time:"12 min", icon:"lungs",         screen:"pulmo",   token:"E" },
  { id:"6", name:"ENT",         time:"7 min",  icon:"ear-hearing",   screen:"ent",     token:"F" },
];

// ─────────────────────────────────────────────────────────────────────────────
// ORGANIC BLOB BACKGROUND
// 5 large soft ellipses at varied positions + rotations, radial-gradient filled
// They overlap and blend to create a warm, spa-like depth
// ─────────────────────────────────────────────────────────────────────────────
function OrganicBackground() {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
        <Defs>

          {/* Blob 1 — large warm sage, top-left */}
          <RadialGradient id="b1" cx="50%" cy="50%" r="50%">
            <Stop offset="0%"   stopColor="#a7f3d0" stopOpacity="0.55" />
            <Stop offset="60%"  stopColor="#6ee7b7" stopOpacity="0.20" />
            <Stop offset="100%" stopColor="#6ee7b7" stopOpacity="0"    />
          </RadialGradient>

          {/* Blob 2 — deep green, bottom-right */}
          <RadialGradient id="b2" cx="50%" cy="50%" r="50%">
            <Stop offset="0%"   stopColor="#0f9b6e" stopOpacity="0.18" />
            <Stop offset="55%"  stopColor="#0f9b6e" stopOpacity="0.07" />
            <Stop offset="100%" stopColor="#0f9b6e" stopOpacity="0"    />
          </RadialGradient>

          {/* Blob 3 — pale mint center */}
          <RadialGradient id="b3" cx="50%" cy="50%" r="50%">
            <Stop offset="0%"   stopColor="#d1fae5" stopOpacity="0.70" />
            <Stop offset="50%"  stopColor="#d1fae5" stopOpacity="0.28" />
            <Stop offset="100%" stopColor="#d1fae5" stopOpacity="0"    />
          </RadialGradient>

          {/* Blob 4 — warm yellow-green tint, upper-right */}
          <RadialGradient id="b4" cx="50%" cy="50%" r="50%">
            <Stop offset="0%"   stopColor="#bbf7d0" stopOpacity="0.50" />
            <Stop offset="60%"  stopColor="#bbf7d0" stopOpacity="0.15" />
            <Stop offset="100%" stopColor="#bbf7d0" stopOpacity="0"    />
          </RadialGradient>

          {/* Blob 5 — deep teal accent, lower-left */}
          <RadialGradient id="b5" cx="50%" cy="50%" r="50%">
            <Stop offset="0%"   stopColor="#34d399" stopOpacity="0.20" />
            <Stop offset="50%"  stopColor="#34d399" stopOpacity="0.07" />
            <Stop offset="100%" stopColor="#34d399" stopOpacity="0"    />
          </RadialGradient>

        </Defs>

        {/* Blob 1 — large, top-left, slightly rotated */}
        <Ellipse
          cx={width * 0.10}
          cy={height * 0.12}
          rx={width * 0.72}
          ry={height * 0.28}
          fill="url(#b1)"
          transform={`rotate(-18, ${width * 0.10}, ${height * 0.12})`}
        />

        {/* Blob 2 — bottom-right anchor */}
        <Ellipse
          cx={width * 0.88}
          cy={height * 0.88}
          rx={width * 0.65}
          ry={height * 0.30}
          fill="url(#b2)"
          transform={`rotate(22, ${width * 0.88}, ${height * 0.88})`}
        />

        {/* Blob 3 — soft mint wash, mid-screen */}
        <Ellipse
          cx={width * 0.50}
          cy={height * 0.48}
          rx={width * 0.60}
          ry={height * 0.22}
          fill="url(#b3)"
          transform={`rotate(-8, ${width * 0.50}, ${height * 0.48})`}
        />

        {/* Blob 4 — upper-right warmth */}
        <Ellipse
          cx={width * 0.95}
          cy={height * 0.08}
          rx={width * 0.55}
          ry={height * 0.22}
          fill="url(#b4)"
          transform={`rotate(30, ${width * 0.95}, ${height * 0.08})`}
        />

        {/* Blob 5 — lower-left accent */}
        <Ellipse
          cx={width * 0.05}
          cy={height * 0.85}
          rx={width * 0.50}
          ry={height * 0.20}
          fill="url(#b5)"
          transform={`rotate(-25, ${width * 0.05}, ${height * 0.85})`}
        />

      </Svg>
    </View>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// PULSING LIVE DOT
// ─────────────────────────────────────────────────────────────────────────────
function PulsingDot() {
  const ring = useRef(new Animated.Value(0)).current;
  const core = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.parallel([
          Animated.timing(ring, { toValue: 1, duration: 1000, easing: Easing.out(Easing.ease), useNativeDriver: true }),
          Animated.sequence([
            Animated.timing(core, { toValue: 1.35, duration: 300, useNativeDriver: true }),
            Animated.timing(core, { toValue: 1.0,  duration: 700, useNativeDriver: true }),
          ]),
        ]),
        Animated.delay(900),
      ])
    ).start();
  }, []);

  return (
    <View style={{ width: 10, height: 10, justifyContent: "center", alignItems: "center" }}>
      <Animated.View style={{
        position: "absolute",
        width: 10, height: 10, borderRadius: 5,
        borderWidth: 1.5, borderColor: GREEN,
        transform: [{ scale: ring.interpolate({ inputRange:[0,1], outputRange:[1,2.8] }) }],
        opacity: ring.interpolate({ inputRange:[0,0.3,1], outputRange:[0,0.45,0] }),
      }} />
      <Animated.View style={{
        width: 8, height: 8, borderRadius: 4,
        backgroundColor: GREEN,
        transform: [{ scale: core }],
      }} />
    </View>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// DEPT CARD
// ─────────────────────────────────────────────────────────────────────────────
function DeptCard({ item, index, navigation }) {
  const enterAnim = useRef(new Animated.Value(0)).current;
  const pressAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.spring(enterAnim, {
      toValue: 1,
      delay: 300 + index * 80,
      tension: 55,
      friction: 8,
      useNativeDriver: true,
    }).start();
  }, []);

  return (
    <Animated.View style={[
      { width: "48%" },
      {
        opacity: enterAnim,
        transform: [
          { scale: enterAnim.interpolate({ inputRange:[0,1], outputRange:[0.88,1] }) },
          { translateY: enterAnim.interpolate({ inputRange:[0,1], outputRange:[20,0] }) },
        ],
      },
    ]}>
      <TouchableOpacity
        activeOpacity={1}
        onPressIn={() => Animated.spring(pressAnim, { toValue: 0.95, useNativeDriver: true }).start()}
        onPressOut={() => Animated.spring(pressAnim, { toValue: 1,    useNativeDriver: true }).start()}
        onPress={() => navigation.navigate(item.screen, { department: item.name })}
      >
        <Animated.View style={[styles.card, { transform: [{ scale: pressAnim }] }]}>
          {/* Green top accent */}
          <LinearGradient
            colors={[GREEN, "rgba(15,155,110,0)"]}
            style={styles.cardTopBar}
            start={{ x:0,y:0 }} end={{ x:1,y:0 }}
          />

          {/* Token badge */}
          <View style={styles.tokenBadge}>
            <Text style={styles.tokenBadgeText}>{item.token}</Text>
          </View>

          {/* Icon */}
          <View style={styles.iconWrap}>
            <MaterialCommunityIcons name={item.icon} size={28} color={GREEN} />
          </View>

          <Text style={styles.deptName}>{item.name}</Text>

          <View style={styles.waitRow}>
            <PulsingDot />
            <Text style={styles.waitText}>~{item.time}</Text>
          </View>

          <LinearGradient
            colors={["#34d399", "#0f9b6e"]}
            style={styles.bookBtn}
            start={{ x:0,y:0 }} end={{ x:1,y:0 }}
          >
            <Text style={styles.bookText}>Book</Text>
            <Ionicons name="arrow-forward" size={11} color="#fff" />
          </LinearGradient>
        </Animated.View>
      </TouchableOpacity>
    </Animated.View>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// SCREEN
// ─────────────────────────────────────────────────────────────────────────────
export default function SelectDepartmentScreen({ navigation }) {
  const headerAnim = useRef(new Animated.Value(0)).current;
  const bannerAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.stagger(120, [
      Animated.spring(headerAnim, { toValue:1, tension:60, friction:9, useNativeDriver:true }),
      Animated.spring(bannerAnim, { toValue:1, tension:55, friction:9, useNativeDriver:true }),
    ]).start();
  }, []);

  const slideIn = (a) => ({
    opacity: a,
    transform: [{ translateY: a.interpolate({ inputRange:[0,1], outputRange:[-18,0] }) }],
  });

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="dark-content" backgroundColor={BG} />

      {/* ── ORGANIC BACKGROUND ── */}
      <OrganicBackground />

      <SafeAreaView style={{ flex: 1, marginTop: 20 }}>

        {/* TOP BAR */}
        <Animated.View style={[styles.topBar, slideIn(headerAnim)]}>
          <View style={styles.brandRow}>
            <View style={styles.logoBadge}>
              <MaterialCommunityIcons name="hospital-box-outline" size={19} color={GREEN} />
            </View>
            <Text style={styles.brandName}>
              Medi<Text style={styles.brandAccent}>Q</Text>
            </Text>
          </View>
          <TouchableOpacity style={styles.profileBtn} activeOpacity={0.8}
            onPress={() => navigation.navigate("profile")}>
            <Ionicons name="person-outline" size={18} color={GREEN} />
          </TouchableOpacity>
        </Animated.View>

        {/* BANNER */}
        <Animated.View style={slideIn(bannerAnim)}>
          <LinearGradient
            colors={["#0f9b6e", "#0a7a57"]}
            style={styles.banner}
            start={{ x:0,y:0 }} end={{ x:1,y:1 }}
          >
            {/* Subtle inner highlight top-right */}
            <View style={styles.bannerHighlight} />

            <View style={{ flex:1 }}>
              <Text style={styles.bannerGreeting}>Good day 👋</Text>
              <Text style={styles.bannerTitle}>Which department{"\n"}do you need?</Text>
            </View>
            <View style={styles.bannerIconCircle}>
              <Ionicons name="medkit-outline" size={26} color="#fff" />
            </View>
          </LinearGradient>
        </Animated.View>

        {/* SECTION */}
        <View style={styles.sectionRow}>
          <View style={styles.sectionLeft}>
            <View style={styles.sectionDot} />
            <Text style={styles.sectionTitle}>Departments</Text>
          </View>
          <Text style={styles.sectionCount}>{departments.length} available</Text>
        </View>

        {/* GRID */}
        <FlatList
          data={departments}
          renderItem={({ item, index }) => (
            <DeptCard item={item} index={index} navigation={navigation} />
          )}
          keyExtractor={(item) => item.id}
          numColumns={2}
          columnWrapperStyle={styles.columnWrapper}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
        />

      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex:1, backgroundColor: BG },

  // TOP BAR
  topBar:      { flexDirection:"row", justifyContent:"space-between", alignItems:"center", paddingHorizontal:22, paddingTop:14, paddingBottom:8 },
  brandRow:    { flexDirection:"row", alignItems:"center", gap:10 },
  logoBadge:   { width:38, height:38, borderRadius:12, backgroundColor:GREEN_10, borderWidth:1, borderColor:GREEN_20, justifyContent:"center", alignItems:"center" },
  brandName:   { fontSize:22, fontWeight:"800", color:TEXT, letterSpacing:0.3 },
  brandAccent: { color:GREEN },
  profileBtn:  { width:42, height:42, borderRadius:21, backgroundColor:GREEN_10, borderWidth:1, borderColor:GREEN_20, justifyContent:"center", alignItems:"center" },

  // BANNER
  banner: {
    flexDirection:"row", alignItems:"center",
    marginHorizontal:22, marginTop:12, marginBottom:24,
    borderRadius:28, padding:22, overflow:"hidden",
  },
  bannerHighlight: {
    position:"absolute", top:-40, right:-20,
    width:160, height:160, borderRadius:80,
    backgroundColor:"rgba(255,255,255,0.07)",
  },
  bannerGreeting:   { fontSize:13, color:"rgba(255,255,255,0.78)", marginBottom:5 },
  bannerTitle:      { fontSize:22, fontWeight:"800", color:"#fff", lineHeight:30 },
  bannerIconCircle: {
    width:58, height:58, borderRadius:29,
    backgroundColor:"rgba(255,255,255,0.20)",
    justifyContent:"center", alignItems:"center", marginLeft:12,
  },

  // SECTION
  sectionRow:   { flexDirection:"row", justifyContent:"space-between", alignItems:"center", paddingHorizontal:22, marginBottom:14 },
  sectionLeft:  { flexDirection:"row", alignItems:"center", gap:8 },
  sectionDot:   { width:8, height:8, borderRadius:4, backgroundColor:GREEN },
  sectionTitle: { fontSize:16, fontWeight:"700", color:TEXT },
  sectionCount: { fontSize:12, color:GREEN, fontWeight:"600" },

  // LIST
  listContent:   { paddingHorizontal:22, paddingBottom:40 },
  columnWrapper: { justifyContent:"space-between", marginBottom:14 },

  // CARD
  card: {
    backgroundColor:"rgba(255,255,255,0.78)",
    borderRadius:22, padding:18, alignItems:"flex-start",
    shadowColor:"#0f9b6e",
    shadowOffset:{ width:0, height:6 },
    shadowOpacity:0.08, shadowRadius:18,
    elevation:3,
    borderWidth:1,
    borderColor:"rgba(15,155,110,0.10)",
  },
  cardTopBar:     { position:"absolute", top:0, left:0, right:0, height:2, borderTopLeftRadius:22, borderTopRightRadius:22 },
  tokenBadge:     { position:"absolute", top:12, right:12, backgroundColor:GREEN_10, borderWidth:1, borderColor:GREEN_20, borderRadius:8, paddingHorizontal:7, paddingVertical:2 },
  tokenBadgeText: { fontSize:11, fontWeight:"800", color:GREEN },
  iconWrap:       { width:54, height:54, borderRadius:16, backgroundColor:GREEN_10, borderWidth:1, borderColor:GREEN_20, justifyContent:"center", alignItems:"center", marginBottom:14 },
  deptName:       { fontSize:14, fontWeight:"700", color:TEXT, marginBottom:10, lineHeight:19 },
  waitRow:        { flexDirection:"row", alignItems:"center", gap:8, marginBottom:14 },
  waitText:       { fontSize:11, color:MUTED, fontWeight:"500" },
  bookBtn:        { flexDirection:"row", alignItems:"center", gap:5, paddingHorizontal:14, paddingVertical:8, borderRadius:20, alignSelf:"flex-start" },
  bookText:       { fontSize:12, fontWeight:"700", color:"#fff" },
});