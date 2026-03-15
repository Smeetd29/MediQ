// ─── Screens/confirmPatientScreen.js ─────────────────────────────────────────
import React, { useState, useRef, useEffect } from "react";
import {
  View, Text, StyleSheet, SafeAreaView, TextInput,
  TouchableOpacity, ScrollView, Alert, Animated, StatusBar,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import OrganicBackground from "./components/OrganicBackground";
import { GREEN, GREEN_10, GREEN_20, GREEN_DARK, BG, TEXT, MUTED, BASE_URL } from "../theme";

export default function ConfirmPatientScreen({ navigation, route }) {
  const { doctorName, doctorId, department: deptParam, specialty: specParam } = route.params || {};
  const department = deptParam || specParam || "General";
  const formattedDate = new Date().toLocaleDateString("en-GB");

  const [name, setName]         = useState("");
  const [phone, setPhone]       = useState("");
  const [distance, setDistance] = useState("5 km");
  const [reason, setReason]     = useState("");
  const [loading, setLoading]   = useState(false);

  const fadeAnim  = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim,  { toValue:1, duration:500, useNativeDriver:true }),
      Animated.spring(slideAnim, { toValue:0, tension:60, friction:9, useNativeDriver:true }),
    ]).start();
  }, []);

  const isFormValid = name.trim() !== "" && phone.trim() !== "";

  const handleConfirm = async () => {
    if (!isFormValid) { Alert.alert("Error", "Please fill your name and phone number."); return; }
    setLoading(true);
    try {
      const token = await AsyncStorage.getItem("access");
      if (!token) { navigation.replace("Login"); return; }
      const response = await axios.post(
        `${BASE_URL}/api/queues/join/`,
        { doctor_id: Number(doctorId) },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      // Success — backend returns { message, token_number }
      const newTokenNumber = response.data?.token_number;
      Alert.alert("Booked!", "Your appointment has been confirmed.", [{
        text: "View Token",
        onPress: () => navigation.navigate("activeToken", {
          doctorId, doctorName, specialty: department,
          initialTokenNumber: newTokenNumber,  // pass so screen shows immediately
        }),
      }]);
    } catch (error) {
      const data = error.response?.data;
      // Backend returns { error, token_number, status } when already booked
      const existingToken = data?.token_number;
      if (existingToken) {
        Alert.alert(
          "Already Booked",
          `You already have token #${existingToken} with this doctor.`,
          [
            {
              text: "View My Token",
              onPress: () => navigation.navigate("activeToken", {
                doctorId, doctorName, specialty: department,
                initialTokenNumber: existingToken,  // pass directly — no undefined
              }),
            },
            { text: "Stay Here", style: "cancel" },
          ]
        );
      } else {
        Alert.alert("Error", data?.error || "Failed to book. Try again.");
      }
    } finally { setLoading(false); }
  };

  const DISTANCES = ["1 km", "2 km", "5 km", "10 km", "More"];
  const anim = { opacity:fadeAnim, transform:[{ translateY:slideAnim }] };

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="dark-content" backgroundColor={BG} />
      <OrganicBackground />
      <SafeAreaView style={{ flex:1, marginTop:20 }}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">

          {/* Header */}
          <Animated.View style={[styles.header, anim]}>
            <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
              <Ionicons name="arrow-back" size={20} color={GREEN} />
            </TouchableOpacity>
            <View style={{ flex:1 }}>
              <Text style={styles.headerTitle}>Book Appointment</Text>
              <Text style={styles.headerSub}>{doctorName} · {department}</Text>
            </View>
          </Animated.View>

          {/* Doctor banner */}
          <Animated.View style={anim}>
            <LinearGradient colors={[GREEN, GREEN_DARK]} style={styles.doctorBanner} start={{x:0,y:0}} end={{x:1,y:1}}>
              <View style={styles.bannerAvatar}>
                <Text style={styles.bannerAvatarText}>
                  {doctorName?.replace(/^Dr\.?\s*/i,"").split(" ").slice(0,2).map(p=>p[0]?.toUpperCase()??"").join("")}
                </Text>
              </View>
              <View style={{ flex:1 }}>
                <Text style={styles.bannerName}>Dr. {doctorName}</Text>
                <Text style={styles.bannerDept}>{department}</Text>
                <View style={{ flexDirection:"row", alignItems:"center", gap:4, marginTop:5 }}>
                  <Ionicons name="calendar-outline" size={13} color="rgba(255,255,255,0.8)" />
                  <Text style={styles.bannerDate}>{formattedDate}</Text>
                </View>
              </View>
              <View style={styles.todayBadge}><Text style={styles.todayText}>TODAY</Text></View>
            </LinearGradient>
          </Animated.View>

          {/* Form */}
          <Animated.View style={[styles.card, anim]}>
            <Text style={styles.cardTitle}>Patient Details</Text>

            <Text style={styles.label}>Full Name <Text style={{ color:"#ef4444" }}>*</Text></Text>
            <View style={[styles.inputRow, name && styles.inputActive]}>
              <Ionicons name="person-outline" size={18} color={name ? GREEN : MUTED} />
              <TextInput placeholder="Enter your full name" placeholderTextColor={MUTED}
                style={styles.input} value={name} onChangeText={t => setName(t.trimStart())} />
            </View>

            <Text style={styles.label}>Phone Number <Text style={{ color:"#ef4444" }}>*</Text></Text>
            <View style={[styles.inputRow, phone && styles.inputActive]}>
              <Ionicons name="call-outline" size={18} color={phone ? GREEN : MUTED} />
              <TextInput placeholder="Enter phone number" placeholderTextColor={MUTED}
                keyboardType="phone-pad" style={styles.input} value={phone} onChangeText={setPhone} />
            </View>

            <Text style={styles.label}>Distance from Hospital</Text>
            <View style={styles.distanceRow}>
              {DISTANCES.map(d => (
                <TouchableOpacity key={d}
                  style={[styles.distBtn, distance===d && styles.distBtnActive]}
                  onPress={() => setDistance(d)}>
                  <Text style={[styles.distText, distance===d && styles.distTextActive]}>{d}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.label}>Reason (Optional)</Text>
            <TextInput placeholder="Describe your symptoms..." placeholderTextColor={MUTED}
              multiline textAlignVertical="top" style={styles.textArea}
              value={reason} onChangeText={setReason} />
          </Animated.View>

          {/* Summary */}
          <Animated.View style={[{ opacity:fadeAnim }]}>
            <LinearGradient colors={[GREEN, GREEN_DARK]} style={styles.summaryCard} start={{x:0,y:0}} end={{x:1,y:1}}>
              <Text style={styles.summaryTitle}>Appointment Summary</Text>
              {[
                { label:"Patient",    value: name || "—" },
                { label:"Doctor",     value: `Dr. ${doctorName}` },
                { label:"Department", value: department },
                { label:"Date",       value: formattedDate },
                { label:"Distance",   value: distance },
                { label:"Reason",     value: reason || "—" },
              ].map(r => (
                <View key={r.label} style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>{r.label}</Text>
                  <Text style={styles.summaryValue} numberOfLines={1}>{r.value}</Text>
                </View>
              ))}
            </LinearGradient>
          </Animated.View>

          {/* Confirm */}
          <TouchableOpacity onPress={handleConfirm} disabled={!isFormValid || loading} activeOpacity={0.85}>
            <LinearGradient
              colors={isFormValid ? [GREEN, GREEN_DARK] : ["#a7f3d0","#6ee7b7"]}
              style={styles.confirmBtn} start={{x:0,y:0}} end={{x:1,y:0}}>
              <Ionicons name={loading ? "hourglass-outline" : "checkmark-circle-outline"} size={22} color="#fff" />
              <Text style={styles.confirmText}>{loading ? "Booking..." : "Confirm Appointment"}</Text>
            </LinearGradient>
          </TouchableOpacity>

        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen:          { flex:1, backgroundColor:BG },
  scroll:          { padding:20, paddingBottom:40 },
  header:          { flexDirection:"row", alignItems:"center", marginBottom:20, gap:12 },
  backBtn:         { width:42, height:42, borderRadius:21, backgroundColor:"rgba(255,255,255,0.85)", borderWidth:1, borderColor:GREEN_20, justifyContent:"center", alignItems:"center" },
  headerTitle:     { fontSize:20, fontWeight:"800", color:TEXT },
  headerSub:       { fontSize:13, color:MUTED, marginTop:2 },
  doctorBanner:    { borderRadius:22, padding:18, flexDirection:"row", alignItems:"center", gap:14, marginBottom:20, overflow:"hidden" },
  bannerAvatar:    { width:52, height:52, borderRadius:26, backgroundColor:"rgba(255,255,255,0.25)", justifyContent:"center", alignItems:"center" },
  bannerAvatarText:{ color:"#fff", fontWeight:"800", fontSize:18 },
  bannerName:      { fontSize:16, fontWeight:"800", color:"#fff" },
  bannerDept:      { fontSize:12, color:"rgba(255,255,255,0.8)", marginTop:2 },
  bannerDate:      { fontSize:12, color:"rgba(255,255,255,0.8)" },
  todayBadge:      { backgroundColor:"rgba(255,255,255,0.20)", paddingHorizontal:10, paddingVertical:5, borderRadius:20 },
  todayText:       { color:"#fff", fontSize:11, fontWeight:"800", letterSpacing:1 },
  card:            { backgroundColor:"rgba(255,255,255,0.88)", borderRadius:22, padding:20, marginBottom:16, borderWidth:1, borderColor:"rgba(15,155,110,0.10)", shadowColor:GREEN, shadowOffset:{width:0,height:4}, shadowOpacity:0.08, shadowRadius:12, elevation:3 },
  cardTitle:       { fontSize:16, fontWeight:"800", color:TEXT, marginBottom:16 },
  label:           { fontSize:13, fontWeight:"600", color:TEXT, marginBottom:8, marginTop:4 },
  inputRow:        { flexDirection:"row", alignItems:"center", backgroundColor:"rgba(241,245,249,0.8)", borderRadius:14, paddingHorizontal:14, marginBottom:16, borderWidth:1.5, borderColor:"transparent", gap:8 },
  inputActive:     { borderColor:GREEN_20, backgroundColor:"rgba(15,155,110,0.05)" },
  input:           { flex:1, paddingVertical:14, fontSize:15, color:TEXT },
  distanceRow:     { flexDirection:"row", flexWrap:"wrap", gap:8, marginBottom:16 },
  distBtn:         { borderWidth:1.5, borderColor:GREEN, paddingVertical:8, paddingHorizontal:16, borderRadius:20 },
  distBtnActive:   { backgroundColor:GREEN },
  distText:        { color:GREEN, fontWeight:"600", fontSize:13 },
  distTextActive:  { color:"#fff" },
  textArea:        { backgroundColor:"rgba(241,245,249,0.8)", borderRadius:14, padding:14, minHeight:80, fontSize:14, color:TEXT },
  summaryCard:     { borderRadius:22, padding:20, marginBottom:20, overflow:"hidden" },
  summaryTitle:    { color:"#fff", fontWeight:"800", marginBottom:14, fontSize:15 },
  summaryRow:      { flexDirection:"row", justifyContent:"space-between", marginBottom:10 },
  summaryLabel:    { color:"rgba(255,255,255,0.75)", fontSize:13 },
  summaryValue:    { color:"#fff", fontWeight:"700", fontSize:13, maxWidth:"55%" },
  confirmBtn:      { borderRadius:18, paddingVertical:16, flexDirection:"row", alignItems:"center", justifyContent:"center", gap:10 },
  confirmText:     { color:"#fff", fontWeight:"800", fontSize:16 },
});