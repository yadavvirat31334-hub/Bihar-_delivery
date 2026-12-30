
import React, { useState } from "react";
import {
  SafeAreaView, View, Text, TextInput, Pressable,
  StyleSheet, StatusBar, Image, ActivityIndicator,
  KeyboardAvoidingView, Platform, Alert, ScrollView
} from "react-native";
import { supabase } from "./supabase";

const GREEN = "#176B4A";
const DARK = "#123D2D";
const BG = "#F4F8F2";

export default function App() {
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const sendOTP = async () => {
    const number = phone.replace(/\D/g, "");

    if (!/^[6-9]\d{9}$/.test(number)) {
      Alert.alert("गलत नंबर", "कृपया 10 अंकों का सही मोबाइल नंबर डालें।");
      return;
    }

    setLoading(true);
    const { error } = await supabase.auth.signInWithOtp({
      phone: "+91" + number
    });
    setLoading(false);

    if (error) {
      Alert.alert("OTP नहीं भेजा गया", error.message);
      return;
    }

    setSent(true);
    Alert.alert("OTP भेज दिया गया", "अपने मोबाइल पर OTP देखें।");
  };

  const verifyOTP = async () => {
    if (otp.length < 6) {
      Alert.alert("OTP अधूरा है", "6 अंकों का OTP डालें।");
      return;
    }

    setLoading(true);
    const { error } = await supabase.auth.verifyOtp({
      phone: "+91" + phone.replace(/\D/g, ""),
      token: otp,
      type: "sms"
    });
    setLoading(false);

    if (error) {
      Alert.alert("सत्यापन असफल", error.message);
      return;
    }

    Alert.alert("Login सफल", "आपका Bihar Delivery अकाउंट खुल गया है।");
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar backgroundColor={BG} barStyle="dark-content" />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.top}>
            <View style={styles.logoBox}>
              <Image
                source={require("./assets/icon.png")}
                style={styles.logo}
                resizeMode="contain"
              />
            </View>

            <Text style={styles.brand}>
              <Text style={{ color: GREEN }}>BIHAR</Text> DELIVERY
            </Text>
            <Text style={styles.location}>⌖ MUZAFFARPUR, BIHAR</Text>
          </View>

          <View style={styles.banner}>
            <Text style={styles.tag}>YOUR CITY • YOUR DELIVERY</Text>
            <Text style={styles.bannerTitle}>
              आपका शहर,{ "\n" }आपकी सुविधा।
            </Text>
            <Text style={styles.bannerText}>
              जरूरत का सामान अब आपके दरवाजे पर।
            </Text>
            <Text style={styles.bannerIcon}>🛍️ 🥬 🛵</Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.heading}>
              {sent ? "OTP सत्यापित करें" : "स्वागत है!"}
            </Text>

            <Text style={styles.description}>
              {sent
                ? "+91 " + phone + " पर भेजा गया OTP डालें।"
                : "आगे बढ़ने के लिए अपना मोबाइल नंबर दर्ज करें।"}
            </Text>

            {!sent ? (
              <>
                <Text style={styles.label}>मोबाइल नंबर</Text>
                <View style={styles.phoneBox}>
                  <Text style={styles.country}>🇮🇳 +91</Text>
                  <TextInput
                    style={styles.phoneInput}
                    placeholder="10 अंकों का नंबर"
                    placeholderTextColor="#9AA79D"
                    keyboardType="phone-pad"
                    maxLength={10}
                    value={phone}
                    onChangeText={setPhone}
                  />
                </View>

                <Pressable
                  style={styles.button}
                  onPress={sendOTP}
                  disabled={loading}
                >
                  {loading
                    ? <ActivityIndicator color="#fff" />
                    : <Text style={styles.buttonText}>OTP भेजें →</Text>}
                </Pressable>
              </>
            ) : (
              <>
                <Text style={styles.label}>6 अंकों का OTP</Text>
                <TextInput
                  style={styles.otpInput}
                  placeholder="• • • • • •"
                  placeholderTextColor="#9AA79D"
                  keyboardType="number-pad"
                  maxLength={6}
                  value={otp}
                  onChangeText={setOtp}
                />

                <Pressable
                  style={styles.button}
                  onPress={verifyOTP}
                  disabled={loading}
                >
                  {loading
                    ? <ActivityIndicator color="#fff" />
                    : <Text style={styles.buttonText}>Verify & Login →</Text>}
                </Pressable>

                <Pressable onPress={() => {
                  setSent(false);
                  setOtp("");
                }}>
                  <Text style={styles.changeNumber}>नंबर बदलें</Text>
                </Pressable>
              </>
            )}
          </View>

          <Text style={styles.footer}>
            सुरक्षित लॉगिन • आसान डिलीवरी
          </Text>
          <Text style={styles.version}>BIHAR DELIVERY · VERSION 1.2.0</Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: BG },
  container: {
    flexGrow: 1,
    padding: 22,
    paddingBottom: 35
  },
  top: { alignItems: "center", marginTop: 15, marginBottom: 23 },
  logoBox: {
    width: 86, height: 86, backgroundColor: "#E5F0E5",
    borderRadius: 25, alignItems: "center",
    justifyContent: "center", marginBottom: 12
  },
  logo: { width: 75, height: 75 },
  brand: { fontSize: 24, fontWeight: "900", color: DARK, letterSpacing: 1 },
  location: {
    fontSize: 10, color: GREEN, fontWeight: "800",
    letterSpacing: 2, marginTop: 7
  },
  banner: {
    backgroundColor: GREEN, borderRadius: 25,
    padding: 23, minHeight: 205, overflow: "hidden"
  },
  tag: { color: "#D6E9DC", fontSize: 10, fontWeight: "800", letterSpacing: 1 },
  bannerTitle: {
    color: "#FFFFFF", fontSize: 30,
    fontWeight: "900", lineHeight: 39, marginTop: 15
  },
  bannerText: { color: "#E4F0E7", fontSize: 12, marginTop: 9 },
  bannerIcon: { fontSize: 29, marginTop: 15 },
  card: {
    backgroundColor: "#FFFFFF", borderRadius: 23,
    padding: 21, marginTop: 20,
    borderWidth: 1, borderColor: "#E5EDE3"
  },
  heading: { fontSize: 25, fontWeight: "900", color: DARK },
  description: {
    color: "#77847A", fontSize: 12,
    lineHeight: 19, marginTop: 7, marginBottom: 22
  },
  label: { color: DARK, fontWeight: "800", fontSize: 12, marginBottom: 9 },
  phoneBox: {
    flexDirection: "row", alignItems: "center",
    borderWidth: 1, borderColor: "#DDE8DC",
    borderRadius: 13, paddingHorizontal: 13,
    height: 55, backgroundColor: "#FAFCF9"
  },
  country: { color: DARK, fontWeight: "800", fontSize: 14 },
  phoneInput: { flex: 1, paddingLeft: 12, color: DARK, fontSize: 15 },
  otpInput: {
    borderWidth: 1, borderColor: "#DDE8DC",
    borderRadius: 13, height: 57,
    textAlign: "center", fontSize: 22,
    letterSpacing: 8, color: DARK
  },
  button: {
    backgroundColor: GREEN, borderRadius: 13,
    height: 54, justifyContent: "center",
    alignItems: "center", marginTop: 19
  },
  buttonText: { color: "#FFFFFF", fontSize: 15, fontWeight: "900" },
  changeNumber: {
    textAlign: "center", color: GREEN,
    fontWeight: "800", marginTop: 18
  },
  footer: {
    textAlign: "center", color: GREEN,
    fontSize: 12, fontWeight: "800", marginTop: 24
  },
  version: {
    textAlign: "center", color: "#9AA79D",
    fontSize: 9, marginTop: 9, letterSpacing: 1
  }
});
