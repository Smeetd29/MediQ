// import React, { useState } from 'react';
// import {
//     View,
//     Text,
//     StyleSheet,
//     Image,
//     TextInput,
//     TouchableOpacity,
//     ScrollView,
//     KeyboardAvoidingView,
//     Platform,
//     Alert,
// } from 'react-native';
// import { StatusBar } from 'expo-status-bar';
// import { Ionicons } from '@expo/vector-icons';

// const BASE_URL = "http://10.200.41.113:8000";

// export default function SignUpScreen({ navigation }) {
//     const [email, setEmail] = useState('');
//     const [password, setPassword] = useState('');
//     const [username, setUsername] = useState('');

//     const validateEmail = (email) => {
//         const regex = /\S+@\S+\.\S+/;
//         return regex.test(email);
//     };

//     const handleSignup = async () => {
//         if (!username.trim()) {
//             Alert.alert("Validation Error", "Username is required");
//             return;
//         }

//         if (!validateEmail(email)) {
//             Alert.alert("Validation Error", "Invalid email address");
//             return;
//         }

//         if (password.length < 6) {
//             Alert.alert("Validation Error", "Password must be at least 6 characters");
//             return;
//         }

//         try {
//             const response = await fetch(`${BASE_URL}/api/users/signup/`, {
//                 method: "POST",
//                 headers: {
//                     "Content-Type": "application/json",
//                 },
//                 body: JSON.stringify({
//                     username: username,
//                     email: email,
//                     password: password,
//                 })

//             });

//             const data = await response.json();

//             if (response.ok) {
//                 Alert.alert("Success", "Signup Successful");
//                 navigation.navigate("Login");
//             } else {
//                 Alert.alert("Signup Error", JSON.stringify(data));
//             }

//         } catch (error) {
//             Alert.alert("Network Error", error.message);
//         }
//     };

//     return (
//         <KeyboardAvoidingView
//             style={styles.safe}
//             behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
//         >
//             <StatusBar style="dark" />

//             <ScrollView
//                 contentContainerStyle={styles.container}
//                 keyboardShouldPersistTaps="handled"
//                 showsVerticalScrollIndicator={false}
//             >
//                 <View style={styles.screen}>

//                     <TouchableOpacity
//                         style={styles.backButton}
//                         activeOpacity={0.7}
//                         onPress={() => navigation.goBack()}
//                     >
//                         <Ionicons name="arrow-back" size={28} color="#000" />
//                     </TouchableOpacity>

//                     {/* Image */}
//                     <View style={styles.imageWrapper}>
//                         <Image
//                             source={require('../../assets/signup_img.png')}
//                             style={styles.image}
//                             resizeMode="cover"
//                         />
//                     </View>

//                     {/* Title */}
//                     <Text style={styles.title}>Sign up</Text>
//                     <Text style={styles.subtitle}>
//                         Create an account or{'\n'}login to explore
//                     </Text>

//                     {/* Username */}
//                     <TextInput
//                         placeholder="Username"
//                         placeholderTextColor="#999"
//                         style={styles.input}
//                         value={username}
//                         onChangeText={setUsername}
//                         autoCapitalize="none"
//                     />

//                     {/* Email */}
//                     <TextInput
//                         placeholder="Email"
//                         placeholderTextColor="#999"
//                         style={styles.input}
//                         value={email}
//                         onChangeText={setEmail}
//                         autoCapitalize="none"
//                         keyboardType="email-address"
//                     />

//                     {/* Password */}
//                     <TextInput
//                         placeholder="Password"
//                         placeholderTextColor="#999"
//                         secureTextEntry
//                         style={styles.input}
//                         value={password}
//                         onChangeText={setPassword}
//                     />

//                     {/* Button */}
//                     <TouchableOpacity style={styles.button} onPress={handleSignup}>
//                         <Text style={styles.buttonText}>Sign up</Text>
//                     </TouchableOpacity>

//                     {/* Footer */}
//                     <View style={styles.footerContainer}>
//                         <Text style={styles.footerText}>Already a member? </Text>
//                         <TouchableOpacity onPress={() => navigation.navigate('Login')}>
//                             <Text style={styles.loginText}>Login</Text>
//                         </TouchableOpacity>
//                     </View>

//                 </View>
//             </ScrollView>
//         </KeyboardAvoidingView>
//     );
// }

// const styles = StyleSheet.create({
//     safe: {
//         flex: 1,
//         backgroundColor: '#F5F5F5',
//     },
//     container: {
//         flexGrow: 1,
//     },
//     screen: {
//         flex: 1,
//         backgroundColor: '#FFFFFF',
//         borderTopLeftRadius: 30,
//         borderTopRightRadius: 30,
//         padding: 20,
//     },
//     backButton: {
//         width: 44,
//         height: 44,
//         borderRadius: 22,
//         justifyContent: 'center',
//         alignItems: 'center',
//         marginBottom: 12,
//         marginTop: 30,
//     },
//     imageWrapper: {
//         marginTop: 30,
//         width: '100%',
//         height: 220,
//         borderRadius: 30,
//         justifyContent: 'center',
//         alignItems: 'center',
//         marginBottom: 20,
//         backgroundColor: "#0891AD",
//         overflow: 'hidden',
//     },
//     image: {
//         width: 409,
//         height: 273,
//         marginBottom: 50,
//     },
//     title: {
//         marginTop: 20,
//         fontSize: 26,
//         fontWeight: 'bold',
//         textAlign: 'center',
//         color: '#000',
//     },
//     subtitle: {
//         textAlign: 'center',
//         color: '#888',
//         fontSize: 14,
//         marginVertical: 10,
//     },
//     input: {
//         height: 48,
//         borderRadius: 24,
//         borderWidth: 1,
//         borderColor: '#DDD',
//         paddingHorizontal: 20,
//         marginTop: 14,
//     },
//     button: {
//         height: 50,
//         backgroundColor: '#FF6A00',
//         borderRadius: 25,
//         justifyContent: 'center',
//         alignItems: 'center',
//         marginTop: 24,
//     },
//     buttonText: {
//         color: '#FFF',
//         fontSize: 16,
//         fontWeight: 'bold',
//     },
//     footerText: {
//         color: '#888',
//         fontSize: 14,
//     },
//     footerContainer: {
//         flexDirection: 'row',
//         justifyContent: 'center',
//         alignItems: 'center',
//         marginTop: 25,
//         marginBottom: 30,
//     },
//     loginText: {
//         color: '#FF6A00',
//         fontWeight: 'bold',
//         fontSize: 19,
//     },
// });












import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Animated,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';

const { width, height } = Dimensions.get('window');
const BASE_URL = "http://192.168.1.36:8000"; // ⚠️ Put your IPv4

const UserIcon = () => <Feather name="user" size={20} color="#06b6d4" />;
const MailIcon = () => <Feather name="mail" size={20} color="#ea3395" />;
const LockIcon = () => <Feather name="lock" size={20} color="#9333ea" />;
const SparklesIcon = () => <Feather name="star" size={16} color="#06b6d4" />;

export default function SignUpScreen({ navigation }) {

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [usernameFocused, setUsernameFocused] = useState(false);
  const [emailFocused, setEmailFocused] = useState(false);
  const [passwordFocused, setPasswordFocused] = useState(false);

  const pulseAnim1 = useRef(new Animated.Value(1)).current;
  const pulseAnim2 = useRef(new Animated.Value(1)).current;
  const pulseAnim3 = useRef(new Animated.Value(1)).current;
  const titlePulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const createPulse = (anim, delay) => {
      Animated.loop(
        Animated.sequence([
          Animated.timing(anim, {
            toValue: 1.2,
            duration: 2000,
            delay,
            useNativeDriver: true,
          }),
          Animated.timing(anim, {
            toValue: 1,
            duration: 2000,
            useNativeDriver: true,
          }),
        ])
      ).start();
    };

    createPulse(pulseAnim1, 0);
    createPulse(pulseAnim2, 1000);
    createPulse(pulseAnim3, 2000);

    Animated.loop(
      Animated.sequence([
        Animated.timing(titlePulse, {
          toValue: 1.05,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(titlePulse, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  const handleSignup = async () => {
    if (!username || !email || !password) {
      Alert.alert("Error", "All fields are required");
      return;
    }

    try {
      const response = await fetch(`${BASE_URL}/api/users/signup/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, email, password }),
      });

      const data = await response.json();

      if (response.ok) {
        Alert.alert("Success", "Account created");
        navigation.navigate("Login");
      } else {
        Alert.alert("Signup Failed", data.detail || "Try again");
      }
    } catch (error) {
      Alert.alert("Network Error", "Cannot connect to backend");
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* Background Orbs */}
      <View style={styles.backgroundContainer}>
        <Animated.View style={[styles.gradientOrb1, { transform: [{ scale: pulseAnim1 }] }]}>
          <LinearGradient colors={['#06b6d4', '#3b82f6', '#9333ea']} style={styles.gradientOrbInner} />
        </Animated.View>

        <Animated.View style={[styles.gradientOrb2, { transform: [{ scale: pulseAnim2 }] }]}>
          <LinearGradient colors={['#06b6d4', '#3b82f6', '#9333ea']} style={styles.gradientOrbInner} />
        </Animated.View>

        <Animated.View style={[styles.gradientOrb3, { transform: [{ scale: pulseAnim3 }] }]}>
          <LinearGradient colors={['#14b8a6', '#10b981', '#22c55e']} style={styles.gradientOrbInner} />
        </Animated.View>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >

          {/* HEADER */}
          <View style={styles.header}>
            <Animated.View style={{ transform: [{ scale: titlePulse }] }}>
              <Text style={styles.title}>Dinedash</Text>
            </Animated.View>

            <View style={styles.subtitle}>
              
            </View>
          </View>

          {/* CARD */}
          <View style={styles.formContainer}>
            <LinearGradient
              colors={['#06b6d4', '#3b82f6', '#9333ea']}
              style={styles.cardGlow}
            >
              <View style={styles.cardInner}>
                <LinearGradient
                  colors={['#ec4899', '#f43f5e', '#f97316']}
                  style={styles.cardGlow2}
                >
                  <View style={styles.cardContent}>
                                        {/* Welcome Text */}
                                        <View style={styles.welcomeSection}>
                                          <Text style={styles.welcomeTitle}>Create Account</Text>
                                          <Text style={styles.welcomeSubtitle}>
                                            Enter your information
                                          </Text>
                                        </View>

                    {/* USERNAME */}
                    <View style={styles.inputGroup}>

  <View style={styles.labelContainer}>
    <View style={styles.dotIndicator} />
    <Text style={styles.label}>USERNAME</Text>
  </View>

  <View style={styles.inputWrapper}>
    <LinearGradient
      colors={['#06b6d4', 'transparent']}
      style={styles.inputIconGradient}
      start={{ x: 0, y: 0 }}
      end={{ x: 0, y: 0 }}

    >
      <UserIcon />
    </LinearGradient>

    <TextInput
      style={[styles.input, usernameFocused && styles.inputGlow]}
      placeholder="Enter username"
      placeholderTextColor="#4b5563"
      value={username}
      onChangeText={setUsername}
      onFocus={() => setUsernameFocused(true)}
      onBlur={() => setUsernameFocused(false)}
    />
  </View>

</View>

                    {/* EMAIL */}
                    <View style={styles.inputGroup}>

  <View style={styles.labelContainer}>
    <View style={[styles.dotIndicator, styles.dotPe]} />
    <Text style={styles.label}>EMAIL</Text>
  </View>
                      <View style={styles.inputWrapper}>
                        <LinearGradient
                          colors={['#ffffff', 'transparent']}
                          style={styles.inputIconGradient}
                          start={{ x: 0, y: 0 }}
                          end={{ x: 0, y: 0 }}
                        >
                          <MailIcon />
                        </LinearGradient>

                        <TextInput
                          style={[styles.input, emailFocused && styles.inputGlow]}
                          placeholder="Email"
                          placeholderTextColor="#4b5563"
                          value={email}
                          onChangeText={setEmail}
                          onFocus={() => setEmailFocused(true)}
                          onBlur={() => setEmailFocused(false)}
                          keyboardType="email-address"
                          autoCapitalize="none"
                        />
                      </View>
                    </View>

                    {/* PASSWORD */}
                    <View style={styles.inputGroup}>

  <View style={styles.labelContainer}>
    <View style={[styles.dotIndicator, styles.dotPurple]} />
    <Text style={styles.label}>PASSWORD</Text>
  </View>
                      <View style={styles.inputWrapper}>
                        <LinearGradient
                          colors={['#9333ea', 'transparent']}
                          style={styles.inputIconGradient}
                          start={{ x: 0, y: 0 }}
                          end={{ x: 0, y: 0 }}
                        >
                          <LockIcon />
                        </LinearGradient>

                        <TextInput
                          style={[styles.input, passwordFocused && styles.inputGlow]}
                          placeholder="Password"
                          placeholderTextColor="#4b5563"
                          secureTextEntry
                          value={password}
                          onChangeText={setPassword}
                          onFocus={() => setPasswordFocused(true)}
                          onBlur={() => setPasswordFocused(false)}
                        />
                      </View>
                    </View>

                    {/* BUTTON */}
                    <TouchableOpacity onPress={handleSignup}>
                      <LinearGradient
                        colors={['#00ff99', '#00fbffa7']}
                        style={styles.loginButton}
                      >
                        <Text style={styles.loginButtonText}>
                          Sign Up →
                        </Text>
                      </LinearGradient>
                    </TouchableOpacity>

                    {/* FOOTER */}
                    <View style={styles.signupContainer}>
                      <Text style={styles.signupText}>
                        Already have an account?
                      </Text>
                      <TouchableOpacity onPress={() => navigation.navigate("Login")}>
                        <Text style={styles.signupLink}>Login</Text>
                      </TouchableOpacity>
                    </View>

                  </View>
                </LinearGradient>
              </View>
            </LinearGradient>
          </View>

        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#ffffff' },
  backgroundContainer: { position: 'absolute', width, height },

  gradientOrb1: { position: 'absolute', top: height * 0.15, left: width * 0.1, width: 200, height: 200 },
  gradientOrb2: { position: 'absolute', bottom: height * 0.07, right: width * 0.5, width: 200, height: 200 },
  gradientOrb3: { position: 'absolute', top: height * 0.3, left: width * 0.4, width: 300, height: 300 },

  gradientOrbInner: { width: '100%', height: '100%', borderRadius: 150, opacity: 0.3 },

  keyboardView: { flex: 1 },
  scrollContent: { flexGrow: 1, paddingHorizontal: 20, paddingTop: 60, paddingBottom: 40 },

  header: { alignItems: 'center', marginBottom: 40 },

  title: { fontSize: 48, fontWeight: 'bold', color: '#06b6d4', marginBottom: 8 },
  subtitle: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  subtitleText: { fontSize: 16, color: '#9ca3af' },

  formContainer: { marginBottom: 30 },
  cardGlow: { borderRadius: 32, padding: 2 },
  cardInner: { borderRadius: 31 },
  cardGlow2: { borderRadius: 31 },
  cardContent: { backgroundColor: '#eff8ef', borderRadius: 30, padding: 30 },

  inputGroup: { marginBottom: 20 },
  inputWrapper: { position: 'relative', height: 56 },

  inputIconGradient: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 50,
    borderTopLeftRadius: 16,
    borderBottomLeftRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },

  input: {
    height: 56,
    backgroundColor: 'rgba(248, 248, 248, 0.5)',
    borderWidth: 2,
    borderColor: '#1f2937',
    borderRadius: 16,
    paddingLeft: 56,
    paddingRight: 20,
    color: '#000000',
    fontSize: 16,
  },

  inputGlow: {
    backgroundColor: 'rgba(0, 255, 149, 0.11)',
    borderColor: '#00ff99',
  },

  loginButton: {
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
    marginBottom: 24,
  },

  loginButtonText: { fontSize: 18, fontWeight: 'bold', color: '#ffffff' },

  signupContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 24,
    borderTopWidth: 1,
    borderTopColor: '#000000',
  },

  signupText: { fontSize: 14, color: '#6b7280', marginRight: 5 },
  signupLink: { fontSize: 14, color: '#06b6d4', fontWeight: '600' },

  labelContainer: {
  flexDirection: 'row',
  alignItems: 'center',
  marginBottom: 12,
  gap: 8,
},

dotIndicator: {
  width: 8,
  height: 8,
  borderRadius: 4,
  backgroundColor: '#06b6d4',
},

dotPurple: {
  backgroundColor: '#9333ea',
},
dotPe: {
  backgroundColor: '#ea3395',
},

label: {
  fontSize: 12,
  color: '#9ca3af',
  fontWeight: '600',
  letterSpacing: 1,
},
welcomeSection: {
    alignItems: 'center',
    marginBottom: 30,
  },
  welcomeTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#06b6d4',
    marginBottom: 8,
  },
  welcomeSubtitle: {
    fontSize: 14,
    color: '#6b7280',
  },
});