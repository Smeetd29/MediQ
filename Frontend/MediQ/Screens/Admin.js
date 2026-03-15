import React from "react";
import { View, Text, StyleSheet, ScrollView } from "react-native";

export default function DoctorDashboard() {
    // Dummy queue data
    const queue = [
        { id: 1, name: "John Doe", time: "10:00 AM" },
        { id: 2, name: "Jane Smith", time: "10:15 AM" },
        { id: 3, name: "Michael Lee", time: "10:30 AM" },
        { id: 4, name: "Sara Khan", time: "10:45 AM" },
    ];

    return (
        <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 30 }}>
            <Text style={styles.title}>Doctor Admin Panel</Text>

            {/* Current Queue Section */}
            <Text style={styles.sectionTitle}>Current Queue</Text>
            {queue.map((patient) => (
                <View key={patient.id} style={styles.card}>
                    <Text style={styles.cardText}>
                        {patient.id}. {patient.name}
                    </Text>
                    <Text style={styles.timeText}>{patient.time}</Text>
                </View>
            ))}

            {/* Actions Section */}
            <Text style={styles.sectionTitle}>Actions</Text>
            <View style={styles.card}>
                <Text style={styles.cardText}>• Call Next Patient</Text>
            </View>
            <View style={styles.card}>
                <Text style={styles.cardText}>• Skip Patient</Text>
            </View>
            <View style={styles.card}>
                <Text style={styles.cardText}>• Monitor Waiting Time</Text>
            </View>
            <View style={styles.card}>
                <Text style={styles.cardText}>• Manual Override (Future)</Text>
            </View>

            {/* Statistics Section */}
            <Text style={styles.sectionTitle}>Statistics (Dummy Data)</Text>
            <View style={styles.card}>
                <Text style={styles.cardText}>Total Patients Today: 24</Text>
            </View>
            <View style={styles.card}>
                <Text style={styles.cardText}>Patients Completed: 12</Text>
            </View>
            <View style={styles.card}>
                <Text style={styles.cardText}>Average Waiting Time: 15 mins</Text>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#f4f7fb",
        padding: 20,
    },
    title: {
        fontSize: 24,
        fontWeight: "bold",
        color: "#0f766e",
        marginBottom: 20,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: "600",
        marginTop: 20,
        marginBottom: 10,
        color: "#111",
    },
    card: {
        backgroundColor: "#fff",
        padding: 15,
        borderRadius: 12,
        marginBottom: 12,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        elevation: 2,
        shadowColor: "#000",
        shadowOpacity: 0.05,
        shadowRadius: 5,
        shadowOffset: { width: 0, height: 2 },
    },
    cardText: {
        fontSize: 16,
        color: "#111",
    },
    timeText: {
        fontSize: 14,
        color: "#0f766e",
        fontWeight: "600",
    },
});
