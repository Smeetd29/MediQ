import React from "react";
import { View, StyleSheet, Dimensions } from "react-native";
import Svg, { Defs, RadialGradient, Stop, Ellipse } from "react-native-svg";

const { width, height } = Dimensions.get("window");

export default function OrganicBackground() {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
        <Defs>
          <RadialGradient id="b1" cx="50%" cy="50%" r="50%">
            <Stop offset="0%"   stopColor="#a7f3d0" stopOpacity="0.55" />
            <Stop offset="60%"  stopColor="#6ee7b7" stopOpacity="0.20" />
            <Stop offset="100%" stopColor="#6ee7b7" stopOpacity="0" />
          </RadialGradient>
          <RadialGradient id="b2" cx="50%" cy="50%" r="50%">
            <Stop offset="0%"   stopColor="#0f9b6e" stopOpacity="0.18" />
            <Stop offset="55%"  stopColor="#0f9b6e" stopOpacity="0.07" />
            <Stop offset="100%" stopColor="#0f9b6e" stopOpacity="0" />
          </RadialGradient>
          <RadialGradient id="b3" cx="50%" cy="50%" r="50%">
            <Stop offset="0%"   stopColor="#d1fae5" stopOpacity="0.70" />
            <Stop offset="50%"  stopColor="#d1fae5" stopOpacity="0.28" />
            <Stop offset="100%" stopColor="#d1fae5" stopOpacity="0" />
          </RadialGradient>
          <RadialGradient id="b4" cx="50%" cy="50%" r="50%">
            <Stop offset="0%"   stopColor="#bbf7d0" stopOpacity="0.50" />
            <Stop offset="60%"  stopColor="#bbf7d0" stopOpacity="0.15" />
            <Stop offset="100%" stopColor="#bbf7d0" stopOpacity="0" />
          </RadialGradient>
          <RadialGradient id="b5" cx="50%" cy="50%" r="50%">
            <Stop offset="0%"   stopColor="#34d399" stopOpacity="0.20" />
            <Stop offset="50%"  stopColor="#34d399" stopOpacity="0.07" />
            <Stop offset="100%" stopColor="#34d399" stopOpacity="0" />
          </RadialGradient>
        </Defs>
        <Ellipse cx={width*0.10} cy={height*0.12} rx={width*0.72} ry={height*0.28} fill="url(#b1)" transform={`rotate(-18,${width*0.10},${height*0.12})`} />
        <Ellipse cx={width*0.88} cy={height*0.88} rx={width*0.65} ry={height*0.30} fill="url(#b2)" transform={`rotate(22,${width*0.88},${height*0.88})`} />
        <Ellipse cx={width*0.50} cy={height*0.48} rx={width*0.60} ry={height*0.22} fill="url(#b3)" transform={`rotate(-8,${width*0.50},${height*0.48})`} />
        <Ellipse cx={width*0.95} cy={height*0.08} rx={width*0.55} ry={height*0.22} fill="url(#b4)" transform={`rotate(30,${width*0.95},${height*0.08})`} />
        <Ellipse cx={width*0.05} cy={height*0.85} rx={width*0.50} ry={height*0.20} fill="url(#b5)" transform={`rotate(-25,${width*0.05},${height*0.85})`} />
      </Svg>
    </View>
  );
}