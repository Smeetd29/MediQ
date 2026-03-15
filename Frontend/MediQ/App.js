// ─── App.js (root) ────────────────────────────────────────────────────────────
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import SplashScreen         from './Screens/SplashScreen';
import SignUpScreen         from './Screens/AuthPages/SignupPage';
import LoginScreen          from './Screens/AuthPages/LoginScreen';
import DepartmentScreen     from './Screens/departmentScreen';
import SelectDoctorScreen   from './Screens/Department/SelectDoctorScreen';
import ConfirmPatientScreen from './Screens/confirmPatientScreen';
import ActiveTokenScreen    from './Screens/ActivetokenScreen';
import TokenSwapScreen      from './Screens/TokenSwapScreen';
import ProfileScreen        from './Screens/profileScreen ';   // keep the space — matches your filename
import DoctorDashboard      from './Screens/Admin';
import LoginScreen2         from './Screens/Admin_login';

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Splash" screenOptions={{ headerShown: false }}>

        <Stack.Screen name="Splash"     component={SplashScreen} />
        <Stack.Screen name="SignUp"     component={SignUpScreen} />
        <Stack.Screen name="Login"      component={LoginScreen} />
        <Stack.Screen name="home"       component={DepartmentScreen} />
        <Stack.Screen name="adminLogin" component={DoctorDashboard} />
        <Stack.Screen name="login2"     component={LoginScreen2} />

        {/* ✅ All 6 departments → ONE SelectDoctorScreen */}
        <Stack.Screen name="cardio"  component={SelectDoctorScreen} />
        <Stack.Screen name="neuro"   component={SelectDoctorScreen} />
        <Stack.Screen name="ortho"   component={SelectDoctorScreen} />
        <Stack.Screen name="dental"  component={SelectDoctorScreen} />
        <Stack.Screen name="pulmo"   component={SelectDoctorScreen} />
        <Stack.Screen name="ent"     component={SelectDoctorScreen} />

        <Stack.Screen name="conformPatient" component={ConfirmPatientScreen} />
        <Stack.Screen name="activeToken"    component={ActiveTokenScreen} />
        <Stack.Screen name="swapToken"      component={TokenSwapScreen} />
        <Stack.Screen name="profile"        component={ProfileScreen} />

      </Stack.Navigator>
    </NavigationContainer>
  );
}