// import React, { useState, useRef, useEffect } from "react";
// import {
//   View,
//   Text,
//   StyleSheet,
//   TextInput,
//   TouchableOpacity,
//   Animated,
//   Dimensions,
//   Easing,
// } from "react-native";
// import { LinearGradient } from "expo-linear-gradient";
// import Svg, { Circle } from "react-native-svg";

// const { width, height } = Dimensions.get("window");

// export default function LoginScreen({ navigation }) {
//   const [username, setUsername] = useState("");
//   const [password, setPassword] = useState("");

//   const fadeScreen = useRef(new Animated.Value(1)).current;
//   const neonUser = useRef(new Animated.Value(0)).current;
//   const neonPass = useRef(new Animated.Value(0)).current;
//   const particleAnim = useRef(new Animated.Value(0)).current;
//   const cardFloat = useRef(new Animated.Value(0)).current;

//   useEffect(() => {
//     Animated.loop(
//       Animated.timing(particleAnim, {
//         toValue: 1,
//         duration: 12000,
//         easing: Easing.linear,
//         useNativeDriver: false,
//       })
//     ).start();

//     Animated.loop(
//       Animated.sequence([
//         Animated.timing(cardFloat, {
//           toValue: 1,
//           duration: 3000,
//           useNativeDriver: true,
//         }),
//         Animated.timing(cardFloat, {
//           toValue: 0,
//           duration: 3000,
//           useNativeDriver: true,
//         }),
//       ])
//     ).start();
//   }, []);

//   const particleY = particleAnim.interpolate({
//     inputRange: [0, 1],
//     outputRange: [0, -height],
//   });

//   const floatY = cardFloat.interpolate({
//     inputRange: [0, 1],
//     outputRange: [0, -6],
//   });

//   const glowUser = neonUser.interpolate({
//     inputRange: [0, 1],
//     outputRange: ["#1c1f26", "#22c55e"],
//   });

//   const glowPass = neonPass.interpolate({
//     inputRange: [0, 1],
//     outputRange: ["#1c1f26", "#22c55e"],
//   });

//   const handleLogin = () => {
//     Animated.timing(fadeScreen, {
//       toValue: 0,
//       duration: 700,
//       useNativeDriver: true,
//     }).start(() => navigation.replace("home"));
//   };

//   return (
//     <Animated.View style={{ flex: 1, opacity: fadeScreen }}>
//       <LinearGradient
//         colors={["#0F1115", "#141821"]}
//         style={styles.container}
//       >
//         {/* Subtle floating particles */}
//         <Animated.View
//           style={[
//             styles.particles,
//             { transform: [{ translateY: particleY }] },
//           ]}
//         >
//           <Svg height={height * 2} width={width}>
//             {Array.from({ length: 12 }).map((_, i) => (
//               <Circle
//                 key={i}
//                 cx={Math.random() * width}
//                 cy={Math.random() * height * 2}
//                 r="2"
//                 fill="#22c55e"
//                 opacity="0.25"
//               />
//             ))}
//           </Svg>
//         </Animated.View>

//         <Animated.View
//           style={[
//             styles.card,
//             { transform: [{ translateY: floatY }] },
//           ]}
//         >
//           <Text style={styles.heading}>
//             Welcome Back
//           </Text>
//           <Text style={styles.subheading}>
//             Continue your health journey
//           </Text>

//           {/* Username */}
//           <Animated.View
//             style={[
//               styles.inputWrapper,
//               { borderColor: glowUser },
//             ]}
//           >
//             <TextInput
//               placeholder="Username"
//               placeholderTextColor="#6b7280"
//               value={username}
//               onChangeText={setUsername}
//               style={styles.input}
//               onFocus={() =>
//                 Animated.timing(neonUser, {
//                   toValue: 1,
//                   duration: 200,
//                   useNativeDriver: false,
//                 }).start()
//               }
//               onBlur={() =>
//                 Animated.timing(neonUser, {
//                   toValue: 0,
//                   duration: 200,
//                   useNativeDriver: false,
//                 }).start()
//               }
//             />
//           </Animated.View>

//           {/* Password */}
//           <Animated.View
//             style={[
//               styles.inputWrapper,
//               { borderColor: glowPass },
//             ]}
//           >
//             <TextInput
//               placeholder="Password"
//               placeholderTextColor="#6b7280"
//               secureTextEntry
//               value={password}
//               onChangeText={setPassword}
//               style={styles.input}
//               onFocus={() =>
//                 Animated.timing(neonPass, {
//                   toValue: 1,
//                   duration: 200,
//                   useNativeDriver: false,
//                 }).start()
//               }
//               onBlur={() =>
//                 Animated.timing(neonPass, {
//                   toValue: 0,
//                   duration: 200,
//                   useNativeDriver: false,
//                 }).start()
//               }
//             />
//           </Animated.View>

//           <TouchableOpacity
//             style={styles.button}
//             onPress={handleLogin}
//           >
//             <Text style={styles.buttonText}>
//               Sign In
//             </Text>
//           </TouchableOpacity>

//           <View style={styles.signupRow}>
//             <Text style={styles.signupText}>
//               New here?
//             </Text>
//             <TouchableOpacity
//               onPress={() => navigation.navigate("SignUp")}
//             >
//               <Text style={styles.signupLink}>
//                 Create Account
//               </Text>
//             </TouchableOpacity>
//           </View>
//         </Animated.View>
//       </LinearGradient>
//     </Animated.View>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     justifyContent: "center",
//     paddingHorizontal: 25,
//   },

//   particles: {
//     position: "absolute",
//     top: 0,
//     left: 0,
//   },

//   card: {
//     backgroundColor: "#1c1f26",
//     borderRadius: 24,
//     padding: 28,
//   },

//   heading: {
//     fontSize: 28,
//     fontWeight: "700",
//     color: "#facc15",
//   },

//   subheading: {
//     color: "#9ca3af",
//     marginBottom: 30,
//   },

//   inputWrapper: {
//     borderWidth: 2,
//     borderRadius: 14,
//     marginBottom: 15,
//     paddingHorizontal: 15,
//     backgroundColor: "#111318",
//   },

//   input: {
//     height: 50,
//     color: "#ffffff",
//   },

//   button: {
//     height: 54,
//     backgroundColor: "#22c55e",
//     borderRadius: 16,
//     justifyContent: "center",
//     alignItems: "center",
//     marginTop: 10,
//   },

//   buttonText: {
//     color: "#0F1115",
//     fontWeight: "700",
//     fontSize: 16,
//   },

//   signupRow: {
//     flexDirection: "row",
//     justifyContent: "center",
//     marginTop: 20,
//   },

//   signupText: {
//     color: "#9ca3af",
//     marginRight: 5,
//   },

//   signupLink: {
//     color: "#facc15",
//     fontWeight: "700",
//   },
// });














/**
 * REACT NATIVE LOGIN SCREEN - REFERENCE CODE
 * Copy this to your React Native project
 * 
 * Required packages to install:
 * npm install react-native-linear-gradient
 * npm install @react-native-community/masked-view
 * npm install react-native-svg
 * 
 * For Expo:
 * expo install expo-linear-gradient
 */
import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { useState, useEffect, useRef } from 'react';
import { Ionicons } from '@expo/vector-icons';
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
import { BlurView } from 'expo-blur';
// For Expo, use: import { LinearGradient } from 'expo-linear-gradient';

const { width, height } = Dimensions.get('window');

// Icon components (simplified - you can use react-native-vector-icons instead)
const ActivityIcon = () => (
  <Feather name="activity" size={32} color="#ffffff" />
);

const MailIcon = () => (
  <Feather name="user" size={20} color="#06b6d4" />
);

const LockIcon = () => (
  <Feather name="lock" size={20} color="#9333ea" />
);

const EyeIcon = () => (
  <Feather name="eye" size={20} color="#6b7280" />
);

const EyeOffIcon = () => (
  <Feather name="eye-off" size={20} color="#6b7280" />
);

const SparklesIcon = () => (
  <Feather name="star" size={16} color="#06b6d4" />
);

export default function LoginScreen({navigation}) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({ email: '', password: '' });
  const [emailFocused, setEmailFocused] = useState(false);
  const [passwordFocused, setPasswordFocused] = useState(false);


  // Animations
  const pulseAnim1 = useRef(new Animated.Value(1)).current;
  const pulseAnim2 = useRef(new Animated.Value(1)).current;
  const pulseAnim3 = useRef(new Animated.Value(1)).current;
  const rotateAnim1 = useRef(new Animated.Value(0)).current;
  const rotateAnim2 = useRef(new Animated.Value(0)).current;
  const rotateAnim3 = useRef(new Animated.Value(0)).current;
  const floatAnim = useRef(new Animated.Value(0)).current;
  const titlePulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // Pulse animations for gradient orbs
    const createPulse = (anim: Animated.Value, delay: number) => {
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

    // Rotation animations for logo rings
    const createRotation = (anim: Animated.Value, duration: number, reverse = false) => {
      Animated.loop(
        Animated.timing(anim, {
          toValue: reverse ? -1 : 1,
          duration,
          useNativeDriver: true,
        })
      ).start();
    };

    createRotation(rotateAnim1, 3000);
    createRotation(rotateAnim2, 2000, true);
    createRotation(rotateAnim3, 4000);

    // Float animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, {
          toValue: 10,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(floatAnim, {
          toValue: 0,
          duration: 2000,
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Title pulse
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

  const validateForm = () => {
    let valid = true;
    const newErrors = { email: '', password: '' };

    if (!email) {
      newErrors.email = 'Username is required';
      valid = false;
    } 
    

 if (!password) {
  newErrors.password = 'Password is required';
  valid = false;
}

    setErrors(newErrors);
    return valid;
  };

  const BASE_URL = "http://192.168.1.33:8000"; // ⚠️ Use your current IPv4

const handleLogin = async () => {
  if (!validateForm()) return;

  try {
    const response = await fetch(`${BASE_URL}/api/users/login/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        username: email,
        password: password,
      }),
    });

    const data = await response.json();
    console.log("FULL LOGIN RESPONSE:", data);

    if (response.ok) {
      await AsyncStorage.setItem("access", data.access);
      await AsyncStorage.setItem("refresh", data.refresh);

      navigation.replace("home");
    } else {
      Alert.alert("Login Failed", data.detail || "Invalid credentials");
    }

  } catch (error) {
    console.log("Network error:", error);
    Alert.alert("Network Error", "Cannot connect to backend");
  }
};

  const spin1 = rotateAnim1.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const spin2 = rotateAnim2.interpolate({
    inputRange: [0, 1],
    outputRange: ['360deg', '0deg'],
  });

  const spin3 = rotateAnim3.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      {/* Animated Background Gradients */}
      <View style={styles.backgroundContainer}>
        <Animated.View
          style={[
            styles.gradientOrb1,
            { transform: [{ scale: pulseAnim1 }] },
          ]}
        >
          <LinearGradient
            colors={['#06b6d4', '#3b82f6', '#9333ea']}
            style={styles.gradientOrbInner}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          />
        </Animated.View>

        <Animated.View
          style={[
            styles.gradientOrb2,
            { transform: [{ scale: pulseAnim2 }] },
          ]}
        >
          <LinearGradient
            colors={['#06b6d4', '#3b82f6', '#9333ea']}
            style={styles.gradientOrbInner}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          />
        </Animated.View>

        <Animated.View
          style={[
            styles.gradientOrb3,
            { transform: [{ scale: pulseAnim3 }] },
          ]}
        >
          <LinearGradient
            colors={['#14b8a6', '#10b981', '#22c55e']}
            style={styles.gradientOrbInner}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          />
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
          {/* Header with Logo */}
          <View style={styles.header}>


            <Animated.View style={{ transform: [{ scale: titlePulse }] }}>
              <Text style={styles.title}>Dinedash</Text>
            </Animated.View>

            <View style={styles.subtitle}>
              <SparklesIcon />
              <Text style={styles.subtitleText}>
                Revolutionary Eating Experience
              </Text>
              <SparklesIcon />
            </View>
          </View>

          {/* Login Form Card */}
          <View style={styles.formContainer}>
            <LinearGradient
              colors={['#06b6d4', '#3b82f6', '#9333ea']}
              style={styles.cardGlow}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <View style={styles.cardInner}>
                <LinearGradient
                  colors={['#ec4899', '#f43f5e', '#f97316']}
                  style={styles.cardGlow2}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 0, y: 0 }}
                >
                  <View style={styles.cardContent}>
                    {/* Welcome Text */}
                    <View style={styles.welcomeSection}>
                      <Text style={styles.welcomeTitle}>Welcome Back</Text>
                      <Text style={styles.welcomeSubtitle}>
                        Enter your credentials to continue
                      </Text>
                    </View>

                    {/* Email Field */}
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
                          <MailIcon />
                        </LinearGradient>

                        <TextInput
                          style={[
  styles.input,
  errors.email ? styles.inputError : null,
  emailFocused && styles.inputGlow
]}
onFocus={() => setEmailFocused(true)}
onBlur={() => setEmailFocused(false)}
                          placeholder="Enter your username"
                          placeholderTextColor="#4b5563"
                          value={email}
                          onChangeText={(text) => {
                            setEmail(text);
                            if (errors.email) setErrors({ ...errors, email: '' });
                          }}
                          
                          autoCapitalize="none"
                        />
                      </View>

                      {errors.email ? (
                        <View style={styles.errorContainer}>
                          <View style={styles.errorDot} />
                          <Text style={styles.errorText}>{errors.email}</Text>
                        </View>
                      ) : null}
                    </View>

                    {/* Password Field */}
                    <View style={styles.inputGroup}>
                      <View style={styles.labelContainer}>
                        <View style={[styles.dotIndicator, styles.dotPurple]} />
                        <Text style={styles.label}>PASSWORD</Text>
                      </View>

                      <View style={styles.inputWrapper}>
                        <LinearGradient
                          colors={['#9333ea', 'transparent']}
                          style={styles.inputIconGradient}
                          start={{ x: 0., y: 0 }}
                          end={{ x: 0, y: 0 }}
                        >
                          <LockIcon />
                        </LinearGradient>

                        <TextInput
                          style={[
  styles.input,
  errors.password ? styles.inputError : null,
  passwordFocused && styles.inputGlow
]}
onFocus={() => setPasswordFocused(true)}
onBlur={() => setPasswordFocused(false)}
                          placeholder="Enter Password"
                          placeholderTextColor="#4b5563"
                          value={password}
                          onChangeText={(text) => {
                            setPassword(text);
                            if (errors.password)
                              setErrors({ ...errors, password: '' });
                          }}
                          secureTextEntry={!showPassword}
                        />

                        <TouchableOpacity
                          onPress={() => setShowPassword(!showPassword)}
                          style={styles.eyeButton}
                        >
                          {showPassword ? <EyeOffIcon /> : <EyeIcon />}
                        </TouchableOpacity>
                      </View>

                      {errors.password ? (
                        <View style={styles.errorContainer}>
                          <View style={styles.errorDot} />
                          <Text style={styles.errorText}>{errors.password}</Text>
                        </View>
                      ) : null}
                    </View>

                    {/* Remember & Forgot */}
                    <View style={styles.optionsRow}>
                      <TouchableOpacity style={styles.rememberMe}>
                        <View style={styles.checkbox} />
                        <Text style={styles.rememberText}>Remember me</Text>
                      </TouchableOpacity>

                      <TouchableOpacity>
                        <Text style={styles.forgotText}>Forgot password?</Text>
                      </TouchableOpacity>
                    </View>

                    {/* Login Button */}
                    <TouchableOpacity
                      onPress={handleLogin}
                      activeOpacity={0.8}
                    >
                      <LinearGradient
                        colors={['#00ff99',  '#00fbffa7']}
                        style={styles.loginButton}
                        start={{ x: 0.2, y: 0 }}
                        end={{ x: 1, y: 0 }}
                      >
                        <Text style={styles.loginButtonText}>Sign In →</Text>
                      </LinearGradient>
                    </TouchableOpacity>
                   
                    {/* Sign Up Link */}
                    <View style={styles.signupContainer}>
                      <Text style={styles.signupText}>New to MediQueue? </Text>
                      <TouchableOpacity onPress={() => navigation.navigate("SignUp")}>
                        <Text style={styles.signupLink}>Create an account</Text>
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
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  backgroundContainer: {
    position: 'absolute',
    width: width,
    height: height,
  },
  gradientOrb1: {
    position: 'absolute',
    top: height *0.15,
    left: width * 0.1,
    width: 200,
    height: 200,
  },
  gradientOrb2: {
    position: 'absolute',
    bottom: height * 0.07,
    right: width * 0.5,
    width: 200,
    height: 200,
  },
  gradientOrb3: {
    position: 'absolute',
    top: height * 0.3,
    left: width * 0.4,
    width: 300,
    height: 300,
  },
  gradientOrbInner: {
    width: '100%',
    height: '100%',
    borderRadius: 150,
    opacity: 0.3,
  },
  floatingShape1: {
    position: 'absolute',
    top: 80,
    left: 20,
    width: 60,
    height: 60,
    borderWidth: 2,
    borderColor: '#4b0889',
    borderRadius: 8,
    opacity: 0.3,
    transform: [{ rotate: '45deg' }],
  },
  floatingShape2: {
    position: 'absolute',
    bottom: 100,
    right: 30,
    width: 40,
    height: 40,
    borderWidth: 2,
    borderColor: '#4b0889',
    borderRadius: 20,
    opacity: 0.3,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 40,
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },

  iconText: {
    fontSize: 32,
    color: '#ffffff',
  },
  title: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#06b6d4',
    marginBottom: 8,
    textShadowColor: '#06b6d4',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 0,
  },
  subtitle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 50,
  },
  subtitleText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#758be2dc',
    marginBottom: 8,
    textShadowColor: '#06b6d4',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 0,
  },
  sparkleIcon: {
    fontSize: 16,
  },
  formContainer: {
    marginBottom: 30,
  },
  cardGlow: {
    borderRadius: 32,
    padding: 2,
  },
  cardInner: {
    borderRadius: 31,
  },
  cardGlow2: {
    borderRadius: 31,
    padding: 0,
  },
  cardContent: {
    backgroundColor: '#eff8ef',
    borderRadius: 30,
    padding: 30,
  },
//   cardContent: {
//   borderRadius: 30,
//   padding: 30,
//   backgroundColor: 'rgba(255,255,255,0.15)',  // transparent layer
//   borderWidth: 1,
//   borderColor: 'rgba(255,255,255,0.3)',
//   overflow: 'hidden',
// },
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
  inputGroup: {
    marginBottom: 20,
  },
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
  label: {
    fontSize: 12,
    color: '#9ca3af',
    fontWeight: '600',
    letterSpacing: 1,
  },
  inputWrapper: {
    position: 'relative',
    height: 56,
  },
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
  smallIconPlaceholder: {
    width: 20,
    height: 20,
  },
  smallIconText: {
    fontSize: 16,
  },
  input: {
    height: 56,
    backgroundColor: 'rgba(248, 248, 248, 0.5)',
    borderWidth: 2,
    borderColor: '#1f2937',
    borderRadius: 16,
    paddingLeft: 56,
    paddingRight: 56,
    color: '#000000',
    fontSize: 16,
  },
  inputError: {
    borderColor: '#ef4444',
  },
  eyeButton: {
    position: 'absolute',
    right: 16,
    top: 0,
    bottom: 0,
    justifyContent: 'center',
  },
  eyeIcon: {
    fontSize: 20,
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    paddingLeft: 8,
    gap: 8,
  },
  errorDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#ef4444',
  },
  errorText: {
    fontSize: 12,
    color: '#ef4444',
  },
  optionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  rememberMe: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderWidth: 2,
    borderColor: '#374151',
    borderRadius: 4,
    backgroundColor: '#271c11',
  },
  rememberText: {
    fontSize: 14,
    color: '#9ca3af',
  },
  forgotText: {
    fontSize: 14,
    color: '#06b6d4',
    fontWeight: '600',
  },
  loginButton: {
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
    shadowColor: '#06b6d4',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  loginButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#1f2937',
  },
  dividerText: {
    paddingHorizontal: 16,
    fontSize: 12,
    color: '#6b7280',
  },
  socialContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 16,
    marginBottom: 24,
  },
  socialButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#0dda2f',
    borderWidth: 2,
    borderColor: '#1f2937',
    alignItems: 'center',
    justifyContent: 'center',
  },
  socialIcon: {
    fontSize: 20,
    color: '#9ca3af',
  },
  signupContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 24,
    borderTopWidth: 1,
    borderTopColor: '#000000',
  },
  signupText: {
    fontSize: 14,
    color: '#6b7280',
  },
  signupLink: {
    fontSize: 14,
    color: '#06b6d4',
    fontWeight: '600',
  },
  footer: {
    textAlign: 'center',
    fontSize: 12,
    color: '#4b5563',
    marginTop: 20,
  },
  inputGlow: {
  backgroundColor: 'rgba(0, 255, 149, 0.11)',  
  borderColor: '#00ff99',
  shadowColor: '#ffffff',
  shadowOffset: { width: 0, height: 0 },
  shadowOpacity: 0,
  shadowRadius: 14,
  elevation: 18,
},
});