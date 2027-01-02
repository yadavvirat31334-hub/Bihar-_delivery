
import React, { useEffect, useState } from "react";
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  ScrollView,
  Pressable,
  StyleSheet,
  StatusBar,
  Alert,
  Image
} from "react-native";
import { supabase } from "./supabase";

const GREEN = "#07852B";

export default function App() {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [mode, setMode] = useState("login");
  const [tab, setTab] = useState("Home");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("सभी");
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [productLoading, setProductLoading] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user || null);
    });

    const { data: listener } =
      supabase.auth.onAuthStateChange((_event, session) => {
        setUser(session?.user || null);
      });

    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) {
      setProfile(null);
      return;
    }

    let active = true;

    supabase
      .from("profiles")
      .select("id,full_name,phone,role")
      .eq("id", user.id)
      .maybeSingle()
      .then(({ data, error }) => {
        if (!active) return;

        if (error) {
          Alert.alert("Profile Error", error.message);
        }

        setProfile(data);
      });

    return () => {
      active = false;
    };
  }, [user]);

  useEffect(() => {
    let active = true;

    async function loadProducts() {
      setProductLoading(true);

      const { data, error } = await supabase
        .from("products")
        .select("id,name,price,description,category,unit,brand,image_url")
        .eq("shop_id", 1)
        .eq("is_active", true)
        .order("name");

      if (!active) return;

      if (error) {
        Alert.alert("Product Error", error.message);
      } else {
        setProducts(
          (data || []).map((p) => ({
            ...p,
            cat: p.category || "अन्य",
            emoji:
              p.category === "अनाज" ? "🌾" :
              p.category === "दाल" ? "🥣" :
              p.category === "तेल" ? "🛢️" :
              p.category === "मसाले" ? "🌶️" :
              p.category === "डेयरी" ? "🥛" :
              p.category === "सब्जियां" ? "🥬" :
              p.category === "स्नैक्स" ? "🍪" :
              p.category === "पर्सनल केयर" ? "🧴" :
              p.category === "सफाई" ? "🧹" : "🛒"
          }))
        );
      }

      setProductLoading(false);
    }

    loadProducts();

    return () => {
      active = false;
    };
  }, []);

  async function authAction() {
    if (!email.trim() || !password) {
      Alert.alert("ध्यान दें", "Email और Password भरें");
      return;
    }

    if (password.length < 8) {
      Alert.alert("ध्यान दें", "Password कम से कम 8 अक्षर का रखें");
      return;
    }

    if (mode === "signup" && !name.trim()) {
      Alert.alert("ध्यान दें", "अपना नाम भरें");
      return;
    }

    setLoading(true);

    try {
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim().toLowerCase(),
          password,
          options: {
            data: {
              full_name: name.trim()
            }
          }
        });

        if (error) throw error;

        if (!data.session) {
          Alert.alert(
            "Email Verification",
            "अपने Email में verification link खोलें, फिर Login करें।"
          );
          setMode("login");
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim().toLowerCase(),
          password
        });

        if (error) throw error;
      }
    } catch (e) {
      Alert.alert("Error", e.message);
    } finally {
      setLoading(false);
    }
  }

  function addToCart(p) {
    setCart((old) => {
      const found = old.find((x) => x.id === p.id);

      if (found) {
        return old.map((x) =>
          x.id === p.id ? { ...x, qty: x.qty + 1 } : x
        );
      }

      return [...old, { ...p, qty: 1 }];
    });
  }

  function changeQty(id, change) {
    setCart((old) =>
      old
        .map((x) =>
          x.id === id ? { ...x, qty: x.qty + change } : x
        )
        .filter((x) => x.qty > 0)
    );
  }

  const total = cart.reduce(
    (sum, item) => sum + Number(item.price) * item.qty,
    0
  );

  const categories = [
    "सभी",
    ...new Set(products.map((p) => p.cat))
  ];

  const filtered = products.filter(
    (p) =>
      (category === "सभी" || p.cat === category) &&
      `${p.name} ${p.brand || ""}`
        .toLowerCase()
        .includes(search.toLowerCase())
  );

  function placeOrder() {
    if (!cart.length) return;

    const order = {
      id: "BD" + Date.now().toString().slice(-6),
      items: cart,
      total,
      status: "डेमो ऑर्डर"
    };

    setOrders((old) => [order, ...old]);
    setCart([]);
    setTab("My Orders");

    Alert.alert(
      "डेमो ऑर्डर",
      "यह ऑर्डर केवल ऐप में सेव हुआ है। दुकान तक नहीं भेजा गया।"
    );
  }

  async function logout() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      Alert.alert("Logout Error", error.message);
    } else {
      setCart([]);
      setOrders([]);
    }
  }

  function productCard(p) {
    const qty = cart.find((x) => x.id === p.id)?.qty || 0;

    return (
      <View key={p.id} style={s.product}>
        <View style={s.productPic}>
          {p.image_url ? (
            <Image
              source={{ uri: p.image_url }}
              style={s.productImage}
              resizeMode="contain"
            />
          ) : (
            <Text style={s.productEmoji}>{p.emoji}</Text>
          )}
        </View>

        <Text style={s.productName} numberOfLines={2}>
          {p.name}
        </Text>

        {!!p.brand && (
          <Text style={s.brandLabel} numberOfLines={1}>
            {p.brand}
          </Text>
        )}

        <Text style={s.subtitle} numberOfLines={1}>
          {p.unit}
        </Text>

        <Text style={s.price}>₹{p.price}</Text>

        <Pressable
          style={s.addBtn}
          onPress={() => addToCart(p)}
        >
          <Text style={s.addText}>
            {qty ? `ADD + (${qty})` : "ADD +"}
          </Text>
        </Pressable>
      </View>
    );
  }

  function home() {
    return (
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={s.homeScroll}
      >
        <View style={s.shopHeader}>
          <Text style={s.shopHeaderText}>
            Shopping made simple 💚
          </Text>
        </View>

        <TextInput
          style={s.search}
          placeholder="🔍 सामान या ब्रांड खोजें..."
          placeholderTextColor="#778078"
          value={search}
          onChangeText={setSearch}
        />

        <Text style={s.section}>Categories</Text>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
        >
          {categories.map((c) => (
            <Pressable
              key={c}
              onPress={() => setCategory(c)}
              style={[
                s.cat,
                category === c && s.catActive
              ]}
            >
              <Text
                style={[
                  s.catText,
                  category === c && { color: "#fff" }
                ]}
              >
                {c}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        <Text style={s.storeTitle}>
          Aditya Kirana Store
        </Text>

        {productLoading ? (
          <Text style={s.empty}>
            सामान लोड हो रहा है...
          </Text>
        ) : (
          <>
            <View style={s.grid}>
              {filtered.map(productCard)}
            </View>

            {filtered.length === 0 && (
              <Text style={s.empty}>
                अभी कोई सक्रिय सामान उपलब्ध नहीं है।
              </Text>
            )}
          </>
        )}
      </ScrollView>
    );
  }

  function cartScreen() {
    return (
      <ScrollView showsVerticalScrollIndicator={false}>
        <Text style={s.pageTitle}>🛒 My Cart</Text>

        {!cart.length && (
          <Text style={s.empty}>
            आपका Cart खाली है।
          </Text>
        )}

        {cart.map((item) => (
          <View key={item.id} style={s.cartRow}>
            {item.image_url ? (
              <Image
                source={{ uri: item.image_url }}
                style={s.cartImage}
                resizeMode="contain"
              />
            ) : (
              <Text style={{ fontSize: 28 }}>
                {item.emoji}
              </Text>
            )}

            <View style={{ flex: 1 }}>
              <Text style={s.productName}>
                {item.name}
              </Text>
              <Text style={s.price}>
                ₹{item.price * item.qty}
              </Text>
            </View>

            <Pressable
              onPress={() => changeQty(item.id, -1)}
              style={s.qty}
            >
              <Text style={s.qtyText}>−</Text>
            </Pressable>

            <Text style={s.qtyNumber}>{item.qty}</Text>

            <Pressable
              onPress={() => changeQty(item.id, 1)}
              style={s.qty}
            >
              <Text style={s.qtyText}>+</Text>
            </Pressable>
          </View>
        ))}

        {!!cart.length && (
          <>
            <Text style={s.total}>
              Total: ₹{total}
            </Text>

            <Pressable
              style={s.mainBtn}
              onPress={placeOrder}
            >
              <Text style={s.btnText}>
                PLACE DEMO ORDER
              </Text>
            </Pressable>
          </>
        )}
      </ScrollView>
    );
  }

  function orderScreen() {
    return (
      <ScrollView>
        <Text style={s.pageTitle}>📦 My Orders</Text>

        {!orders.length && (
          <Text style={s.empty}>
            अभी कोई ऑर्डर नहीं है।
          </Text>
        )}

        {orders.map((o) => (
          <View key={o.id} style={s.orderCard}>
            <Text style={s.productName}>
              Order #{o.id}
            </Text>
            <Text style={s.price}>₹{o.total}</Text>
            <Text style={s.subtitle}>{o.status}</Text>
          </View>
        ))}
      </ScrollView>
    );
  }

  function profileScreen() {
    return (
      <View>
        <Text style={s.pageTitle}>👤 My Profile</Text>

        <View style={s.orderCard}>
          <Text style={s.productName}>
            {profile?.full_name || user.email}
          </Text>
          <Text style={s.subtitle}>{user.email}</Text>
          <Text style={s.subtitle}>
            Account: Customer
          </Text>
        </View>

        <Pressable style={s.mainBtn} onPress={logout}>
          <Text style={s.btnText}>LOGOUT</Text>
        </Pressable>
      </View>
    );
  }

  if (!user) {
    return (
      <SafeAreaView style={s.safe}>
        <StatusBar
          backgroundColor={GREEN}
          barStyle="light-content"
        />

        <ScrollView contentContainerStyle={s.auth}>
          <Text style={s.brand}>
            🛍️ BIHAR DELIVERY
          </Text>

          <Text style={s.tagline}>
            आपके शहर की अपनी Delivery Service
          </Text>

          <Text style={s.welcome}>
            {mode === "login" ? "Welcome Back!" : "Create Account"}
          </Text>

          {mode === "signup" && (
            <TextInput
              style={s.input}
              placeholder="पूरा नाम"
              value={name}
              onChangeText={setName}
            />
          )}

          <TextInput
            style={s.input}
            placeholder="Email Address"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
          />

          <TextInput
            style={s.input}
            placeholder="Password (कम से कम 8 अक्षर)"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />

          <Pressable
            style={s.mainBtn}
            onPress={authAction}
            disabled={loading}
          >
            <Text style={s.btnText}>
              {loading
                ? "Please wait..."
                : mode === "login"
                  ? "LOGIN"
                  : "CREATE ACCOUNT"}
            </Text>
          </Pressable>

          <Pressable
            onPress={() =>
              setMode(mode === "login" ? "signup" : "login")
            }
          >
            <Text style={s.switch}>
              {mode === "login"
                ? "नया अकाउंट बनाएँ"
                : "पहले से अकाउंट है? Login करें"}
            </Text>
          </Pressable>
        </ScrollView>
      </SafeAreaView>
    );
  }

  const navItems = [
    { key: "Home", icon: "⌂", label: "Home" },
    { key: "Categories", icon: "▦", label: "Category" },
    { key: "Cart", icon: "🛒", label: "Cart" },
    { key: "My Orders", icon: "📦", label: "Orders" },
    { key: "Profile", icon: "👤", label: "Profile" }
  ];

  return (
    <SafeAreaView style={s.safe}>
      <StatusBar
        backgroundColor={GREEN}
        barStyle="light-content"
      />

      <View style={s.app}>
        <View style={s.content}>
          {tab === "Home" || tab === "Categories"
            ? home()
            : tab === "Cart"
              ? cartScreen()
              : tab === "My Orders"
                ? orderScreen()
                : profileScreen()}
        </View>

        <View style={s.nav}>
          {navItems.map((item) => {
            const active = tab === item.key;

            return (
              <Pressable
                key={item.key}
                onPress={() => setTab(item.key)}
                style={s.navItem}
              >
                <View style={s.navIconWrap}>
                  <Text
                    style={[
                      s.navIcon,
                      active && s.navIconActive
                    ]}
                  >
                    {item.icon}
                  </Text>

                  {item.key === "Cart" && cart.length > 0 && (
                    <View style={s.cartBadge}>
                      <Text style={s.cartBadgeText}>
                        {cart.length}
                      </Text>
                    </View>
                  )}
                </View>

                <Text
                  style={[
                    s.navText,
                    active && s.navTextActive
                  ]}
                >
                  {item.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#FFFFFF"
  },
  app: {
    flex: 1,
    backgroundColor: "#FFFFFF"
  },
  content: {
    flex: 1,
    paddingHorizontal: 8,
    paddingTop: 8
  },
  homeScroll: {
    paddingBottom: 12
  },
  auth: {
    flexGrow: 1,
    justifyContent: "center",
    padding: 25
  },
  brand: {
    fontSize: 27,
    fontWeight: "900",
    color: GREEN,
    textAlign: "center"
  },
  tagline: {
    textAlign: "center",
    color: "#78877D",
    marginTop: 8,
    marginBottom: 45
  },
  welcome: {
    fontSize: 27,
    fontWeight: "bold",
    color: "#17251F",
    marginBottom: 22
  },
  input: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 13,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#DCE5DD"
  },
  mainBtn: {
    backgroundColor: GREEN,
    padding: 17,
    borderRadius: 13,
    alignItems: "center",
    marginTop: 15
  },
  btnText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16
  },
  switch: {
    color: GREEN,
    textAlign: "center",
    fontWeight: "bold",
    marginTop: 22
  },
  shopHeader: {
    backgroundColor: GREEN,
    paddingVertical: 11,
    paddingHorizontal: 15,
    borderRadius: 22,
    marginBottom: 10
  },
  shopHeaderText: {
    color: "#fff",
    fontSize: 17,
    fontWeight: "900"
  },
  search: {
    backgroundColor: "#fff",
    paddingVertical: 12,
    paddingHorizontal: 15,
    borderRadius: 25,
    marginBottom: 7,
    borderWidth: 1,
    borderColor: "#DCE5DD",
    fontSize: 15,
    color: "#17251F"
  },
  section: {
    fontSize: 19,
    fontWeight: "bold",
    color: GREEN,
    marginBottom: 8,
    marginTop: 7
  },
  cat: {
    backgroundColor: "#DDF2DF",
    paddingVertical: 10,
    paddingHorizontal: 17,
    borderRadius: 25,
    marginRight: 8,
    marginBottom: 8
  },
  catActive: {
    backgroundColor: GREEN
  },
  catText: {
    color: GREEN,
    fontWeight: "bold",
    fontSize: 14
  },
  storeTitle: {
    fontSize: 22,
    fontWeight: "900",
    color: GREEN,
    marginTop: 3,
    marginBottom: 10
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between"
  },
  product: {
    backgroundColor: "#fff",
    width: "49%",
    padding: 8,
    borderRadius: 13,
    marginBottom: 9,
    borderWidth: 1,
    borderColor: "#E8EEE8"
  },
  productPic: {
    height: 125,
    backgroundColor: "#fff",
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 6,
    overflow: "hidden"
  },
  productImage: {
    width: "100%",
    height: "100%"
  },
  productEmoji: {
    fontSize: 48
  },
  productName: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#24372C"
  },
  brandLabel: {
    color: "#6D7C72",
    fontSize: 11,
    marginTop: 3,
    fontWeight: "600"
  },
  subtitle: {
    color: "#78877D",
    marginTop: 4,
    fontSize: 12
  },
  price: {
    color: GREEN,
    fontWeight: "bold",
    fontSize: 17,
    marginTop: 4
  },
  addBtn: {
    borderWidth: 1.5,
    borderColor: GREEN,
    borderRadius: 9,
    paddingVertical: 8,
    alignItems: "center",
    marginTop: 8
  },
  addText: {
    color: GREEN,
    fontWeight: "bold",
    fontSize: 14
  },
  pageTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: GREEN,
    marginBottom: 20
  },
  empty: {
    textAlign: "center",
    color: "#7C887F",
    marginTop: 35
  },
  cartRow: {
    backgroundColor: "#fff",
    padding: 13,
    borderRadius: 13,
    marginBottom: 10,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E8EEE8"
  },
  cartImage: {
    width: 48,
    height: 48,
    marginRight: 8
  },
  qty: {
    backgroundColor: "#E7EFE9",
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 8,
    marginHorizontal: 4
  },
  qtyText: {
    fontSize: 18,
    color: GREEN,
    fontWeight: "bold"
  },
  qtyNumber: {
    fontWeight: "bold",
    color: "#24372C"
  },
  total: {
    fontSize: 21,
    fontWeight: "bold",
    textAlign: "right",
    marginTop: 18,
    color: GREEN
  },
  orderCard: {
    backgroundColor: "#fff",
    padding: 18,
    borderRadius: 14,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#E8EEE8"
  },
  nav: {
    height: 66,
    backgroundColor: "#fff",
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    borderTopWidth: 1,
    borderColor: "#E5EAE5"
  },
  navItem: {
    alignItems: "center",
    justifyContent: "center",
    flex: 1
  },
  navIconWrap: {
    position: "relative",
    alignItems: "center"
  },
  navIcon: {
    fontSize: 24,
    color: "#17251F"
  },
  navIconActive: {
    color: GREEN
  },
  navText: {
    fontSize: 10,
    color: "#758078",
    margin
