import React, { useState } from "react";
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    Alert,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";

const BASE_URL = "http://10.200.41.113:8000";

export default function LoginScreen2({ navigation }) {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");

    const handleLogin = async () => {
        if (!username || !password) {
            Alert.alert("Error", "Please enter username and password");
            return;
        }

        try {
            const response = await axios.post(
                `${BASE_URL}/api/users/login/`,
                {
                    username,
                    password,
                }
            );

            const { access, refresh, role } = response.data;

            // 🔥 Clear old storage first
            await AsyncStorage.clear();

            // 🔥 Save tokens
            await AsyncStorage.setItem("access", access);
            await AsyncStorage.setItem("refresh", refresh);
            await AsyncStorage.setItem("role", role || "PATIENT");

            console.log("LOGIN SUCCESS:", response.data);

            // 🔥 Navigate based on role
            if (role === "DOCTOR") {
                navigation.replace("DoctorDashboard");
            } else {
                navigation.replace("adminLogin");
            }
        } catch (error) {
            console.log("LOGIN ERROR:", error.response?.data);
            Alert.alert("Login Failed", "Invalid credentials");
        }
    };

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Login</Text>

            <TextInput
                placeholder="Username"
                style={styles.input}
                value={username}
                onChangeText={setUsername}
            />

            <TextInput
                placeholder="Password"
                secureTextEntry
                style={styles.input}
                value={password}
                onChangeText={setPassword}
            />

            <TouchableOpacity style={styles.button} onPress={handleLogin}>
                <Text style={{ color: "white" }}>Login</Text>
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: "center",
        padding: 20,
    },
    title: {
        fontSize: 24,
        marginBottom: 20,
        fontWeight: "bold",
    },
    input: {
        borderWidth: 1,
        borderColor: "#ccc",
        padding: 12,
        borderRadius: 8,
        marginBottom: 15,
    },
    button: {
        backgroundColor: "#0f766e",
        padding: 15,
        borderRadius: 8,
        alignItems: "center",
    },
});