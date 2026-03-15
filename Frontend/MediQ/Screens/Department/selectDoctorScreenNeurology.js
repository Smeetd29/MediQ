import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  FlatList,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";

const BASE_URL = "http://192.168.1.36:8000";

// Generate initials from doctor name
const getInitials = (name = "") => {
  const parts = name.replace(/^Dr\.?\s*/i, "").split(" ");
  return parts
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
};

export default function SelectDoctorScreen({ navigation, route }) {
  const department = route?.params?.department ?? "General";

  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  

  // ── FETCH DOCTORS FROM BACKEND ─────────────────
  const fetchDoctors = useCallback(async () => {
    try {
      setError(null);
      setLoading(true);
      const token = await AsyncStorage.getItem("access");

      const res = await axios.get(
        `${BASE_URL}/api/queues/doctors/?department=${encodeURIComponent(department)}`
      );


      setDoctors(res.data);
    } catch (err) {
      console.log("Fetch doctors error:", err.response?.data || err.message);
      setError("Could not load doctors. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [department]);

  useEffect(() => {
    fetchDoctors();
  }, [fetchDoctors]);

  const filteredDoctors = doctors.filter((doc) =>
  doc.name.toLowerCase().includes(searchQuery.toLowerCase())
);

  // ── RENDER EACH DOCTOR CARD ────────────────────
  const renderDoctor = ({ item }) => (
    <View style={styles.card}>

      {/* Doctor Info */}
      <View style={styles.row}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{getInitials(item.name)}</Text>
        </View>

        <View style={{ flex: 1 }}>
          <Text style={styles.name}>{item.name}</Text>
          <Text style={styles.specialty}>{item.department}</Text>

          {/* Static placeholders — backend doesn't return rating yet */}
          <View style={styles.ratingRow}>
            <Ionicons name="star" size={14} color="#f59e0b" />
            <Text style={styles.rating}>4.8</Text>
            <Text style={styles.reviews}>(120 reviews)</Text>
            <View style={styles.dot} />
            <Text style={styles.experience}>10+ years</Text>
          </View>
        </View>
      </View>

      {/* Availability placeholder */}
      <View style={styles.availability}>
        <Ionicons name="time-outline" size={15} color="#0f766e" />
        <Text style={styles.availableText}>Next Available</Text>
        <Text style={styles.time}>Today</Text>
      </View>

      {/* Book Button */}
      <TouchableOpacity
        style={styles.bookBtn}
        activeOpacity={0.85}
        onPress={() =>
          navigation.navigate("conformPatient", {
            doctorId: item.id,          // ✅ real DB id
            doctorName: item.name,        // ✅ real name from DB
            department: item.department,  // ✅ real department from DB
          })
        }
      >
        <Ionicons name="calendar-outline" size={16} color="white" />
        <Text style={styles.bookText}>Book Appointment</Text>
      </TouchableOpacity>

    </View>
  );

  // ── LOADING ────────────────────────────────────
  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => navigation.goBack()}
            activeOpacity={0.8}
          >
            <Ionicons name="arrow-back" size={20} color="#0f766e" />
          </TouchableOpacity>
          <View>
            <Text style={styles.headerTitle}>Select Doctor</Text>
            <Text style={styles.headerSub}>{department} Department</Text>
          </View>
        </View>
        <View style={styles.centered}>
          <ActivityIndicator size="large" color="#0f766e" />
          <Text style={styles.loadingText}>Loading doctors...</Text>
        </View>
      </SafeAreaView>
    );
  }

  // ── ERROR ──────────────────────────────────────
  if (error) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => navigation.goBack()}
            activeOpacity={0.8}
          >
            <Ionicons name="arrow-back" size={20} color="#0f766e" />
          </TouchableOpacity>
          <View>
            <Text style={styles.headerTitle}>Select Doctor</Text>
            <Text style={styles.headerSub}>{department} Department</Text>
          </View>
        </View>
        <View style={styles.centered}>
          <Ionicons name="wifi-outline" size={52} color="#cbd5e1" />
          <Text style={styles.errorTitle}>Failed to Load</Text>
          <Text style={styles.errorSubtitle}>{error}</Text>
          <TouchableOpacity style={styles.retryBtn} onPress={fetchDoctors}>
            <Text style={styles.retryText}>Try Again</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // ── EMPTY ──────────────────────────────────────
  if (doctors.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => navigation.goBack()}
            activeOpacity={0.8}
          >
            <Ionicons name="arrow-back" size={20} color="#0f766e" />
          </TouchableOpacity>
          <View>
            <Text style={styles.headerTitle}>Select Doctor</Text>
            <Text style={styles.headerSub}>{department} Department</Text>
          </View>
        </View>
        <View style={styles.centered}>
          <Ionicons name="person-outline" size={52} color="#cbd5e1" />
          <Text style={styles.errorTitle}>No Doctors Found</Text>
          <Text style={styles.errorSubtitle}>
            No doctors available for {department}.
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  // ── MAIN LIST ──────────────────────────────────
  return (
    <SafeAreaView style={styles.container}>

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => navigation.goBack()}
          activeOpacity={0.8}
        >
          <Ionicons name="arrow-back" size={20} color="#0f766e" />
        </TouchableOpacity>
        <View>
          <Text style={styles.headerTitle}>Select Doctor</Text>
          <Text style={styles.headerSub}>{department} Department</Text>
        </View>
      </View>

      {/* Search Bar */}
<View style={styles.searchContainer}>
  <Ionicons name="search-outline" size={18} color="#94a3b8" />
  <TextInput
    placeholder="Search doctor..."
    placeholderTextColor="#94a3b8"
    value={searchQuery}
    onChangeText={setSearchQuery}
    style={styles.searchInput}
  />
</View>

<FlatList
  data={filteredDoctors}
  renderItem={renderDoctor}
  keyExtractor={(item) => String(item.id)}
  showsVerticalScrollIndicator={false}
  contentContainerStyle={styles.listContent}
/>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f4f7fb",
    paddingHorizontal: 16,
    marginTop: 30,
  },

  // ── HEADER ──────────────────────────────────
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginVertical: 16,
  },
  searchContainer: {
  flexDirection: "row",
  alignItems: "center",
  backgroundColor: "#fff",
  paddingHorizontal: 14,
  paddingVertical: 12,
  borderRadius: 25,
  marginBottom: 12,
  elevation: 2,
  shadowColor: "#000",
  shadowOpacity: 0.05,
  shadowRadius: 4,
  shadowOffset: { width: 0, height: 2 },
  gap: 8,
},

searchInput: {
  flex: 1,
  fontSize: 14,
  color: "#111",
},

  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#111",
  },
  headerSub: {
    color: "gray",
    fontSize: 13,
    marginTop: 1,
  },

  // ── LOADING / ERROR / EMPTY ──────────────────
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 10,
    paddingBottom: 60,
  },
  loadingText: {
    color: "#64748b",
    fontSize: 14,
    marginTop: 8,
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111",
    marginTop: 8,
  },
  errorSubtitle: {
    color: "#64748b",
    fontSize: 13,
    textAlign: "center",
    paddingHorizontal: 32,
  },
  retryBtn: {
    marginTop: 12,
    backgroundColor: "#0f766e",
    paddingVertical: 11,
    paddingHorizontal: 32,
    borderRadius: 25,
  },
  retryText: {
    color: "white",
    fontWeight: "600",
    fontSize: 14,
  },

  // ── LIST ────────────────────────────────────
  listContent: {
    paddingBottom: 24,
  },

  // ── CARD ────────────────────────────────────
  card: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 18,
    marginVertical: 8,
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#11e8d6",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 14,
  },
  avatarText: {
    color: "white",
    fontWeight: "700",
    fontSize: 18,
  },
  name: {
    fontSize: 16,
    fontWeight: "700",
    color: "#111",
  },
  specialty: {
    color: "#0ea99c",
    fontSize: 13,
    fontWeight: "500",
    marginTop: 2,
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 6,
    gap: 4,
  },
  rating: {
    fontSize: 13,
    fontWeight: "600",
    color: "#111",
    marginLeft: 2,
  },
  reviews: {
    fontSize: 12,
    color: "gray",
  },
  dot: {
    width: 3,
    height: 3,
    borderRadius: 2,
    backgroundColor: "#ccc",
    marginHorizontal: 2,
  },
  experience: {
    fontSize: 12,
    color: "gray",
  },
  availability: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#b8eff983",
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    marginTop: 14,
    gap: 6,
  },
  availableText: {
    color: "#007e74",
    fontSize: 13,
    flex: 1,
  },
  time: {
    color: "#05aa9c",
    fontWeight: "700",
    fontSize: 13,
  },
  bookBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: '#06b6d4',
    paddingVertical: 14,
    borderRadius: 25,
    marginTop: 14,
  },
  bookText: {
    color: "white",
    fontWeight: "600",
    fontSize: 15,
  },
});