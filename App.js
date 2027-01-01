
import React, { useEffect, useState } from "react";
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  StatusBar,
  Alert,
  ActivityIndicator,
  ScrollView
} from "react-native";
import { supabase } from "./supabase";

const GREEN = "#176B4A";

export default function App() {
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUser(session?.user ?? null);
      }
    );

    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) {
      setProfile(null);
      return;
    }

    let active = true;

    async function loadProfile() {
      const { data, error } = await supabase
        .from("profiles")
        .select("id, full_name, phone, role")
        .eq("id", user.id)
        .maybeSingle();

      if (active) {
        if (error) {
          Alert.alert("Profile Error", error.message);
        } else {
          setProfile(data);
        }
      }
    }

    loadProfile();
    return () => { active = false; };
  }, [user]);

  async function handleAuth() {
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail || !password) {
      Alert.alert("ध्यान दें", "Email और Password भरें।");
      return;
    }

    if (password.length < 8) {
      Alert.alert("ध्यान दें", "Password कम से कम 8 अक्षर का रखें।");
      return;
    }

    if (mode === "signup" && !name.trim()) {
      Alert.alert("ध्यान दें", "अपना नाम भरें।");
      return;
    }

    setLoading(true);

    try {
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: {
            data: { full_name: name.trim() }
          }
        });

        if (error) throw error;

        if (!data.session) {
          Alert.alert(
            "Email Verification",
            "अपने Email में verification link खोलें। फिर Login करें।"
          );
          setMode("login");
        } else {
          Alert.alert("सफल", "आपका अकाउंट बन गया है।");
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password
        });

        if (error) throw error;
      }
    } catch (error) {
      Alert.alert("Login Error", error.message);
    } finally {
      setLoading(false);
    }
  }

  async function logout() {
    const { error } = await supabase.auth.signOut();
    if (error) Alert.alert("Error", error.message);
  }

  if (user) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar backgroundColor={GREEN} barStyle="light-content" />
        <View style={styles.dashboard}>
          <Text style={styles.logo}>BIHAR DELIVERY</Text>
          <Text style={styles.heading}>स्वागत है!</Text>
          <Text style={styles.subtitle}>
            {profile?.full_name || user.email}
          </Text>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>आपका Dashboard</Text>
            <Text style={styles.subtitle}>
              Role: {profile?.role || "Customer"}
            </Text>
            <Text style={styles.subtitle}>
              Bihar Delivery में आपका स्वागत है।
            </Text>
          </View>

          <Pressable style={styles.button} onPress={logout}>
            <Text style={styles.buttonText}>Logout</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor={GREEN} barStyle="light-content" />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={styles.logo}>BIHAR DELIVERY</Text>
          <Text style={styles.heading}>
            {mode === "login" ? "Welcome Back!" : "Create Account"}
          </Text>
          <Text style={styles.subtitle}>
            Muzaffarpur की अपनी Delivery Service
          </Text>
        </View>

        <View style={styles.form}>
          {mode === "signup" && (
            <TextInput
              style={styles.input}
              placeholder="पूरा नाम"
              value={name}
              onChangeText={setName}
            />
          )}

          <TextInput
            style={styles.input}
            placeholder="Email Address"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <TextInput
            style={styles.input}
            placeholder="Password (कम से कम 8 अक्षर)"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            autoCapitalize="none"
          />

          <Pressable
            style={styles.button}
            onPress={handleAuth}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>
                {mode === "login" ? "Login" : "Create Account"}
              </Text>
            )}
          </Pressable>

          <Pressable
            onPress={() => setMode(mode === "login" ? "signup" : "login")}
          >
            <Text style={styles.switchText}>
              {mode === "login"
                ? "नया अकाउंट बनाएँ"
                : "पहले से अकाउंट है? Login करें"}
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F5F7F2" },
  content: { flexGrow: 1, justifyContent: "center", padding: 24 },
  header: { alignItems: "center", marginBottom: 35 },
  logo: {
    color: GREEN, fontSize: 23, fontWeight: "900",
    letterSpacing: 2, marginBottom: 22
  },
  heading: { color: "#17251F", fontSize: 29, fontWeight: "bold" },
  subtitle: { color: "#748078", fontSize: 14, marginTop: 8 },
  form: { gap: 16 },
  input: {
    backgroundColor: "#fff", borderRadius: 13,
    padding: 16, fontSize: 16,
    borderWidth: 1, borderColor: "#DCE5DD"
  },
  button: {
    backgroundColor: GREEN, borderRadius: 13,
    padding: 17, alignItems: "center", marginTop: 5
  },
  buttonText: { color: "#fff", fontSize: 17, fontWeight: "bold" },
  switchText: {
    color: GREEN, textAlign: "center",
    fontWeight: "bold", padding: 12
  },
  dashboard: { flex: 1, padding: 24, justifyContent: "center" },
  card: {
    backgroundColor: "#fff", padding: 22,
    borderRadius: 16, marginVertical: 25
  },
  cardTitle: { fontSize: 20, fontWeight: "bold", color: GREEN }
});
