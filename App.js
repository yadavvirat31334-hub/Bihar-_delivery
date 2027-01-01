
import React, { useEffect, useState } from "react";
import {
  SafeAreaView, View, Text, TextInput, Pressable,
  StyleSheet, StatusBar, Image, ActivityIndicator,
  KeyboardAvoidingView, Platform, Alert, ScrollView
} from "react-native";
import { supabase } from "./supabase";

const GREEN = "#176B4A";
const DARK = "#123D2D";
const BG = "#F4F8F2";

const roleInfo = {
  customer: ["🛍️", "ग्राहक", "सामान देखें और ऑर्डर करें।"],
  shop: ["🏪", "दुकानदार", "अपने सामान और ऑर्डर संभालें।"],
  rider: ["🛵", "डिलीवरी पार्टनर", "अपनी डिलीवरी संभालें।"],
  admin: ["👑", "Super Admin", "ऐप का प्रशासनिक डैशबोर्ड।"]
};

export default function App() {
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [profileError, setProfileError] = useState("");

  const loadProfile = async (user) => {
    setProfileError("");
    const { data, error } = await supabase
      .from("profiles")
      .select("id, full_name, phone, role")
      .eq("id", user.id)
      .maybeSingle();

    if (error || !data) {
      setProfile(null);
      setProfileError(
        error ? error.message : "प्रोफ़ाइल नहीं मिली। सहायता लें।"
      );
      return;
    }

    if (!roleInfo[data.role]) {
      setProfile(null);
      setProfileError("आपके अकाउंट का रोल मान्य नहीं है।");
      return;
    }

    setProfile(data);
  };

  useEffect(() => {
    let active = true;

    const start = async () => {
      const { data } = await supabase.auth.getSession();
      if (!active) return;

      if (data.session) {
        setSession(data.session);
        await loadProfile(data.session.user);
      }
      if (active) setLoading(false);
    };

    start();

    const { data: listener } = supabase.auth.onAuthStateChange(
      (event, newSession) => {
        if (!active) return;

        setSession(newSession);

        if (newSession) {
          setTimeout(() => {
            if (active) loadProfile(newSession.user);
          }, 0);
        } else {
          setProfile(null);
          setProfileError("");
        }
      }
    );

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const sendOTP = async () => {
    const number = phone.replace(/\D/g, "");

    if (!/^[6-9]\d{9}$/.test(number)) {
      Alert.alert("गलत नंबर", "10 अंकों का सही मोबाइल नंबर डालें।");
      return;
    }

    setBusy(true);
    const { error } = await supabase.auth.signInWithOtp({
      phone: "+91" + number
    });
    setBusy(false);

    if (error) {
      Alert.alert("OTP नहीं भेजा गया", error.message);
      return;
    }

    setSent(true);
    Alert.alert("OTP भेज दिया गया", "अपने मोबाइल पर OTP देखें।");
  };

  const verifyOTP = async () => {
    if (otp.length !== 6) {
      Alert.alert("OTP अधूरा है", "6 अंकों का OTP डालें।");
      return;
    }

    setBusy(true);
    const { error } = await supabase.auth.verifyOtp({
      phone: "+91" + phone.replace(/\D/g, ""),
      token: otp,
      type: "sms"
    });
    setBusy(false);

    if (error) {
      Alert.alert("Login असफल", error.message);
    }
  };

  const logout = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) Alert.alert("Logout असफल", error.message);
    setPhone("");
    setOtp("");
    setSent(false);
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.center}>
        <ActivityIndicator size="large" color={GREEN} />
        <Text style={styles.muted}>Bihar Delivery खुल रहा है...</Text>
      </SafeAreaView>
    );
  }

  if (session && !profile) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.center}>
          <Text style={styles.brand}>BIHAR DELIVERY</Text>
          <Text style={styles.heading}>प्रोफ़ाइल उपलब्ध नहीं</Text>
          <Text style={styles.muted}>{profileError}</Text>
          <Pressable style={styles.button} onPress={() => loadProfile(session.user)}>
            <Text style={styles.buttonText}>दोबारा कोशिश करें</Text>
          </Pressable>
          <Pressable onPress={logout} style={{ marginTop: 20 }}>
            <Text style={styles.link}>Logout</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  if (session && profile) {
    const info = roleInfo[profile.role];

    return (
      <SafeAreaView style={styles.safe}>
        <StatusBar backgroundColor={BG} barStyle="dark-content" />
        <ScrollView contentContainerStyle={styles.dashboard}>
          <View style={styles.header}>
            <View>
              <Text style={styles.brand}>
                <Text style={{ color: GREEN }}>BIHAR</Text> DELIVERY
              </Text>
              <Text style={styles.muted}>⌖ मुजफ्फरपुर, बिहार</Text>
            </View>
            <Text style={{ fontSize: 30 }}>{info[0]}</Text>
          </View>

          <View style={styles.welcome}>
            <Text style={styles.welcomeSmall}>आपका स्वागत है</Text>
            <Text style={styles.welcomeTitle}>
              {profile.full_name || info[1]}
            </Text>
            <Text style={styles.welcomeSmall}>{info[1]}</Text>
          </View>

          <Text style={styles.heading}>{info[1]} Dashboard</Text>
          <View style={styles.card}>
            <Text style={styles.cardTitle}>{info[0]} {info[1]}</Text>
            <Text style={styles.muted}>{info[2]}</Text>
            <Text style={styles.muted}>मोबाइल: {profile.phone || "—"}</Text>
          </View>

          {profile.role === "customer" && (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>लोकप्रिय सामान</Text>
              <Text style={styles.muted}>
                सामान और ऑर्डर की सुविधा अगले चरण में जोड़ी जाएगी।
              </Text>
            </View>
          )}

          {profile.role === "shop" && (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>दुकान प्रबंधन</Text>
              <Text style={styles.muted}>
                सामान जोड़ने और ऑर्डर संभालने की सुविधा अगले चरण में आएगी।
              </Text>
            </View>
          )}

          {profile.role === "rider" && (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>डिलीवरी प्रबंधन</Text>
              <Text style={styles.muted}>
                डिलीवरी ऑर्डर अगले चरण में जोड़े जाएँगे।
              </Text>
            </View>
          )}

          {profile.role === "admin" && (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Super Admin Panel</Text>
              <Text style={styles.muted}>
                ऐप प्रबंधन की सुविधाएँ अगले चरण में जोड़ी जाएँगी।
              </Text>
            </View>
          )}

          <Pressable style={styles.logout} onPress={logout}>
            <Text style={styles.logoutText}>Logout करें</Text>
          </Pressable>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar backgroundColor={BG} barStyle="dark-content" />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView contentContainerStyle={styles.container}>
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
            <Text style={styles.location}>MUZAFFARPUR, BIHAR</Text>
          </View>

          <View style={styles.banner}>
            <Text style={styles.welcomeSmall}>YOUR CITY • YOUR DELIVERY</Text>
            <Text style={styles.bannerTitle}>आपका शहर,{ "\n" }आपकी सुविधा।</Text>
            <Text style={styles.welcomeSmall}>
              जरूरत का सामान अब आपके दरवाजे पर।
            </Text>
            <Text style={styles.bannerIcon}>🛍️ 🥬 🛵</Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.heading}>
              {sent ? "OTP सत्यापित करें" : "स्वागत है!"}
            </Text>
            <Text style={styles.muted}>
              {sent ? "अपने मोबाइल पर आया OTP डालें।" :
                "आगे बढ़ने के लिए मोबाइल नंबर दर्ज करें।"}
            </Text>

            {!sent ? (
              <>
                <Text style={styles.label}>मोबाइल नंबर</Text>
                <TextInput
                  style={styles.input}
                  placeholder="+91 10 अंकों का नंबर"
                  keyboardType="phone-pad"
                  maxLength={10}
                  value={phone}
                  onChangeText={setPhone}
                />
                <Pressable
                  style={styles.button}
                  onPress={sendOTP}
                  disabled={busy}
                >
                  {busy ? <ActivityIndicator color="#fff" /> :
                    <Text style={styles.buttonText}>OTP भेजें →</Text>}
                </Pressable>
              </>
            ) : (
              <>
                <Text style={styles.label}>6 अंकों का OTP</Text>
                <TextInput
                  style={styles.input}
                  placeholder="OTP दर्ज करें"
                  keyboardType="number-pad"
                  maxLength={6}
                  value={otp}
                  onChangeText={setOtp}
                />
                <Pressable
                  style={styles.button}
                  onPress={verifyOTP}
                  disabled={busy}
                >
                  {busy ? <ActivityIndicator color="#fff" /> :
                    <Text style={styles.buttonText}>Verify & Login →</Text>}
                </Pressable>
                <Pressable onPress={() => { setSent(false); setOtp(""); }}>
                  <Text style={styles.link}>मोबाइल नंबर बदलें</Text>
                </Pressable>
              </>
            )}
          </View>

          <Text style={styles.footer}>सुरक्षित लॉगिन • आसान डिलीवरी</Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: BG },
  center: { flex: 1, backgroundColor: BG, justifyContent: "center", alignItems: "center", padding: 24, gap: 12 },
  container: { flexGrow: 1, padding: 22, paddingBottom: 35 },
  dashboard: { padding: 20, paddingBottom: 45 },
  top: { alignItems: "center", marginTop: 15, marginBottom: 23 },
  logoBox: { width: 86, height: 86, backgroundColor: "#E5F0E5", borderRadius: 25, alignItems: "center", justifyContent: "center", marginBottom: 12 },
  logo: { width: 75, height: 75 },
  brand: { fontSize: 23, fontWeight: "900", color: DARK, letterSpacing: 1 },
  location: { fontSize: 10, color: GREEN, fontWeight: "800", letterSpacing: 2, marginTop: 7 },
  banner: { backgroundColor: GREEN, borderRadius: 25, padding: 23, minHeight: 205 },
  bannerTitle: { color: "#FFFFFF", fontSize: 30, fontWeight: "900", lineHeight: 39, marginVertical: 15 },
  bannerIcon: { fontSize: 29, marginTop: 15 },
  welcome: { backgroundColor: GREEN, borderRadius: 22, padding: 22, marginTop: 20 },
  welcomeSmall: { color: "#E4F0E7", fontSize: 12 },
  welcomeTitle: { color: "#FFFFFF", fontSize: 25, fontWeight: "900", marginVertical: 8 },
  heading: { fontSize: 24, fontWeight: "900", color: DARK, marginTop: 20, marginBottom: 12 },
  card: { backgroundColor: "#FFFFFF", borderRadius: 21, padding: 20, marginTop: 18, borderWidth: 1, borderColor: "#E5EDE3" },
  cardTitle: { fontSize: 17, fontWeight: "900", color: DARK, marginBottom: 9 },
  muted: { color: "#77847A", fontSize: 12, lineHeight: 20, marginTop: 7 },
  label: { color: DARK, fontWeight: "800", fontSize: 12, marginTop: 22, marginBottom: 9 },
  input: { borderWidth: 1, borderColor: "#DDE8DC", borderRadius: 13, height: 55, paddingHorizontal: 14, color: DARK, fontSize: 16, backgroundColor: "#FAFCF9" },
  button: { backgroundColor: GREEN, borderRadius: 13, height: 54, justifyContent: "center", alignItems: "center", marginTop: 19 },
  buttonText: { color: "#FFFFFF", fontSize: 15, fontWeight: "900" },
  link: { textAlign: "center", color: GREEN, fontWeight: "800", marginTop: 18 },
  footer: { textAlign: "center", color: GREEN, fontSize: 12, fontWeight: "800", marginTop: 24 },
  logout: { backgroundColor: "#FCEEEE", borderRadius: 13, padding: 15, alignItems: "center", marginTop: 25 },
  logoutText: { color: "#A52D2D", fontWeight: "900" }
});
