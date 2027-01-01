
import React, { useEffect, useState } from "react";
import {
  SafeAreaView, View, Text, TextInput, ScrollView,
  Pressable, StyleSheet, StatusBar, Alert
} from "react-native";
import { supabase } from "./supabase";

const GREEN = "#176B4A";
const products = [
  {id:1,name:"ताज़ी सब्जियों का पैक",price:129,emoji:"🥬",cat:"सब्जियाँ"},
  {id:2,name:"ताज़े आम",price:99,emoji:"🥭",cat:"फल"},
  {id:3,name:"दूध 1 लीटर",price:65,emoji:"🥛",cat:"डेयरी"},
  {id:4,name:"बासमती चावल",price:199,emoji:"🍚",cat:"किराना"},
  {id:5,name:"आलू 1 किलो",price:35,emoji:"🥔",cat:"सब्जियाँ"},
  {id:6,name:"सेब 1 किलो",price:149,emoji:"🍎",cat:"फल"},
  {id:7,name:"ब्रेड पैक",price:40,emoji:"🍞",cat:"किराना"},
  {id:8,name:"दही पैक",price:55,emoji:"🥣",cat:"डेयरी"}
];

export default function App() {
  const [user,setUser] = useState(null);
  const [profile,setProfile] = useState(null);
  const [mode,setMode] = useState("login");
  const [tab,setTab] = useState("Home");
  const [email,setEmail] = useState("");
  const [password,setPassword] = useState("");
  const [name,setName] = useState("");
  const [search,setSearch] = useState("");
  const [category,setCategory] = useState("सभी");
  const [cart,setCart] = useState([]);
  const [orders,setOrders] = useState([]);
  const [loading,setLoading] = useState(false);

  useEffect(()=>{
    supabase.auth.getSession().then(({data})=>{
      setUser(data.session?.user || null);
    });
    const {data:listener}=supabase.auth.onAuthStateChange(
      (_event,session)=>setUser(session?.user || null)
    );
    return ()=>listener.subscription.unsubscribe();
  },[]);

  useEffect(()=>{
    if(!user){setProfile(null);return;}
    let active=true;
    supabase.from("profiles")
      .select("id,full_name,phone,role")
      .eq("id",user.id).maybeSingle()
      .then(({data,error})=>{
        if(active){
          if(error) Alert.alert("Profile Error",error.message);
          setProfile(data);
        }
      });
    return ()=>{active=false;};
  },[user]);

  async function authAction(){
    if(!email.trim() || !password){
      Alert.alert("ध्यान दें","Email और Password भरें");
      return;
    }
    if(password.length<8){
      Alert.alert("ध्यान दें","Password कम से कम 8 अक्षर का रखें");
      return;
    }
    if(mode==="signup" && !name.trim()){
      Alert.alert("ध्यान दें","अपना नाम भरें");
      return;
    }
    setLoading(true);
    try{
      if(mode==="signup"){
        const {data,error}=await supabase.auth.signUp({
          email:email.trim().toLowerCase(),
          password,
          options:{data:{full_name:name.trim()}}
        });
        if(error) throw error;
        if(!data.session){
          Alert.alert("Email Verification","अपने Email में verification link खोलें, फिर Login करें।");
          setMode("login");
        }
      }else{
        const {error}=await supabase.auth.signInWithPassword({
          email:email.trim().toLowerCase(),password
        });
        if(error) throw error;
      }
    }catch(e){Alert.alert("Error",e.message);}
    finally{setLoading(false);}
  }

  function addToCart(p){
    setCart(old=>{
      const found=old.find(x=>x.id===p.id);
      if(found)return old.map(x=>x.id===p.id?{...x,qty:x.qty+1}:x);
      return [...old,{...p,qty:1}];
    });
  }

  function changeQty(id,change){
    setCart(old=>old.map(x=>x.id===id?{...x,qty:x.qty+change}:x).filter(x=>x.qty>0));
  }

  const total=cart.reduce((sum,x)=>sum+x.price*x.qty,0);
  const filtered=products.filter(p=>
    (category==="सभी" || p.cat===category) &&
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  function placeOrder(){
    if(!cart.length)return;
    const order={
      id:"BD"+Date.now().toString().slice(-6),
      items:cart,
      total,
      status:"ऑर्डर प्राप्त हुआ"
    };
    setOrders(old=>[order,...old]);
    setCart([]);
    setTab("My Orders");
    Alert.alert("सफल","डेमो ऑर्डर बनाया गया है। अभी यह असली दुकान तक नहीं पहुँचा है।");
  }

  async function logout(){
    await supabase.auth.signOut();
  }

  if(!user){
    return <SafeAreaView style={s.safe}>
      <StatusBar backgroundColor={GREEN} barStyle="light-content"/>
      <ScrollView contentContainerStyle={s.auth}>
        <Text style={s.brand}>🛍️ BIHAR DELIVERY</Text>
        <Text style={s.tagline}>आपके शहर की अपनी Delivery Service</Text>
        <Text style={s.welcome}>{mode==="login"?"Welcome Back!":"Create Account"}</Text>
        {mode==="signup" && <TextInput style={s.input} placeholder="पूरा नाम" value={name} onChangeText={setName}/>}
        <TextInput style={s.input} placeholder="Email Address" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address"/>
        <TextInput style={s.input} placeholder="Password (कम से कम 8 अक्षर)" value={password} onChangeText={setPassword} secureTextEntry/>
        <Pressable style={s.mainBtn} onPress={authAction} disabled={loading}>
          <Text style={s.btnText}>{loading?"Please wait...":mode==="login"?"LOGIN":"CREATE ACCOUNT"}</Text>
        </Pressable>
        <Pressable onPress={()=>setMode(mode==="login"?"signup":"login")}>
          <Text style={s.switch}>{mode==="login"?"नया अकाउंट बनाएँ":"पहले से अकाउंट है? Login करें"}</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>;
  }

  function productCard(p){
    const qty=cart.find(x=>x.id===p.id)?.qty || 0;
    return <View key={p.id} style={s.product}>
      <View style={s.productPic}><Text style={{fontSize:43}}>{p.emoji}</Text></View>
      <Text style={s.productName}>{p.name}</Text>
      <Text style={s.price}>₹{p.price}</Text>
      <Pressable style={s.addBtn} onPress={()=>addToCart(p)}>
        <Text style={s.addText}>{qty?`ADD + (${qty})`:"ADD +"}</Text>
      </Pressable>
    </View>;
  }

  function home(){
    return <ScrollView showsVerticalScrollIndicator={false}>
      <View style={s.top}>
        <Text style={s.brandSmall}>🛍️ BIHAR DELIVERY</Text>
        <Text style={s.location}>📍 Muzaffarpur, Bihar</Text>
      </View>
      <View style={s.banner}>
        <Text style={s.bannerSmall}>WELCOME TO BIHAR DELIVERY</Text>
        <Text style={s.bannerTitle}>आपका सामान,{'\n'}आपके दरवाज़े पर!</Text>
        <Text style={s.bannerSub}>Shopping made simple 💚</Text>
      </View>
      <TextInput style={s.search} placeholder="🔍 सामान खोजें..." value={search} onChangeText={setSearch}/>
      <Text style={s.section}>Categories</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{marginBottom:15}}>
        {["सभी","सब्जियाँ","फल","डेयरी","किराना"].map(c=>
          <Pressable key={c} onPress={()=>setCategory(c)} style={[s.cat,category===c&&s.catActive]}>
            <Text style={[s.catText,category===c&&{color:"#fff"}]}>{c}</Text>
          </Pressable>
        )}
      </ScrollView>
      <Text style={s.section}>Popular Products</Text>
      <View style={s.grid}>{filtered.map(productCard)}</View>
      {filtered.length===0&&<Text style={s.empty}>कोई सामान नहीं मिला।</Text>}
    </ScrollView>;
  }

  function cartScreen(){
    return <ScrollView>
      <Text style={s.pageTitle}>🛒 My Cart</Text>
      {!cart.length?<Text style={s.empty}>आपका Cart खाली है।</Text>:cart.map(x=>
        <View key={x.id} style={s.cartRow}>
          <Text style={{fontSize:28}}>{x.emoji}</Text>
          <View style={{flex:1}}>
            <Text style={s.productName}>{x.name}</Text>
            <Text style={s.price}>₹{x.price*x.qty}</Text>
          </View>
          <Pressable onPress={()=>changeQty(x.id,-1)} style={s.qty}><Text>−</Text></Pressable>
          <Text>{x.qty}</Text>
          <Pressable onPress={()=>changeQty(x.id,1)} style={s.qty}><Text>+</Text></Pressable>
        </View>
      )}
      {!!cart.length&&<>
        <Text style={s.total}>Total: ₹{total}</Text>
        <Pressable style={s.mainBtn} onPress={placeOrder}><Text style={s.btnText}>PLACE DEMO ORDER</Text></Pressable>
      </>}
    </ScrollView>;
  }

  function orderScreen(){
    return <ScrollView>
      <Text style={s.pageTitle}>📦 My Orders</Text>
      {!orders.length&&<Text style={s.empty}>अभी कोई ऑर्डर नहीं है।</Text>}
      {orders.map(o=><View key={o.id} style={s.orderCard}>
        <Text style={s.productName}>Order #{o.id}</Text>
        <Text style={s.price}>₹{o.total}</Text>
        <Text style={s.subtitle}>{o.status}</Text>
      </View>)}
    </ScrollView>;
  }

  function profileScreen(){
    return <View>
      <Text style={s.pageTitle}>👤 My Profile</Text>
      <View style={s.orderCard}>
        <Text style={s.productName}>{profile?.full_name||user.email}</Text>
        <Text style={s.subtitle}>{user.email}</Text>
        <Text style={s.subtitle}>Account: Customer</Text>
      </View>
      <Pressable style={s.mainBtn} onPress={logout}><Text style={s.btnText}>LOGOUT</Text></Pressable>
    </View>;
  }

  return <SafeAreaView style={s.safe}>
    <StatusBar backgroundColor={GREEN} barStyle="light-content"/>
    <View style={s.app}>
      <View style={s.content}>
        {tab==="Home"?home():tab==="Categories"?home():tab==="Cart"?cartScreen():tab==="My Orders"?orderScreen():profileScreen()}
      </View>
      <View style={s.nav}>
        {["Home","Categories","Cart","My Orders","Profile"].map((t,i)=>
          <Pressable key={t} onPress={()=>setTab(t)} style={s.navItem}>
            <Text style={{fontSize:19}}>{["🏠","▦","🛒","📦","👤"][i]}</Text>
            <Text style={[s.navText,tab===t&&{color:GREEN,fontWeight:"bold"}]}>{t==="Categories"?"Category":t==="My Orders"?"Orders":t}</Text>
            {t==="Cart"&&cart.length>0&&<Text style={s.cartBadge}>{cart.length}</Text>}
          </Pressable>
        )}
      </View>
    </View>
  </SafeAreaView>;
}

const s=StyleSheet.create({
 safe:{flex:1,backgroundColor:"#F5F7F2"},
 app:{flex:1},
 content:{flex:1,paddingHorizontal:16,paddingTop:12},
 auth:{flexGrow:1,justifyContent:"center",padding:25},
 brand:{fontSize:27,fontWeight:"900",color:GREEN,textAlign:"center"},
 tagline:{textAlign:"center",color:"#78877D",marginTop:8,marginBottom:45},
 welcome:{fontSize:27,fontWeight:"bold",color:"#17251F",marginBottom:22},
 input:{backgroundColor:"#fff",padding:16,borderRadius:13,marginBottom:14,borderWidth:1,borderColor:"#DCE5DD"},
 mainBtn:{backgroundColor:GREEN,padding:17,borderRadius:13,alignItems:"center",marginTop:15},
 btnText:{color:"#fff",fontWeight:"bold",fontSize:16},
 switch:{color:GREEN,textAlign:"center",fontWeight:"bold",marginTop:22},
 top:{flexDirection:"row",justifyContent:"space-between",alignItems:"center",marginBottom:16},
 brandSmall:{fontSize:17,fontWeight:"900",color:GREEN},
 location:{fontSize:11,color:"#68776D"},
 banner:{backgroundColor:GREEN,padding:22,borderRadius:19,marginBottom:16},
 bannerSmall:{color:"#D4EBDD",fontSize:10,fontWeight:"bold"},
 bannerTitle:{color:"#fff",fontSize:25,fontWeight:"900",marginTop:10},
 bannerSub:{color:"#E0F2E6",marginTop:8},
 search:{backgroundColor:"#fff",padding:15,borderRadius:12,marginBottom:18},
 section:{fontSize:19,fontWeight:"bold",color:"#17251F",marginBottom:12},
 cat:{backgroundColor:"#E7EFE9",padding:12,borderRadius:22,marginRight:9},
 catActive:{backgroundColor:GREEN},
 catText:{color:GREEN,fontWeight:"bold"},
 grid:{flexDirection:"row",flexWrap:"wrap",justifyContent:"space-between"},
 product:{backgroundColor:"#fff",width:"48%",padding:11,borderRadius:15,marginBottom:13},
 productPic:{height:105,backgroundColor:"#F0F5F0",borderRadius:11,alignItems:"center",justifyContent:"center",marginBottom:10},
 productName:{fontSize:14,fontWeight:"bold",color:"#24372C"},
 price:{color:GREEN,fontWeight:"bold",fontSize:16,marginTop:5},
 addBtn:{borderWidth:1,borderColor:GREEN,borderRadius:8,padding:9,alignItems:"center",marginTop:9},
 addText:{color:GREEN,fontWeight:"bold"},
 pageTitle:{fontSize:24,fontWeight:"bold",color:GREEN,marginBottom:20},
 empty:{textAlign:"center",color:"#7C887F",marginTop:35},
 cartRow:{backgroundColor:"#fff",padding:13,borderRadius:13,marginBottom:10,flexDirection:"row",alignItems:"center",gap:10},
 qty:{backgroundColor:"#E7EFE9",padding:9,borderRadius:8},
 total:{fontSize:21,fontWeight:"bold",textAlign:"right",marginTop:18,color:GREEN},
 orderCard:{backgroundColor:"#fff",padding:18,borderRadius:14,marginBottom:14},
 subtitle:{color:"#78877D",marginTop:7},
 nav:{height:65,backgroundColor:"#fff",flexDirection:"row",justifyContent:"space-around",alignItems:"center",borderTopWidth:1,borderColor:"#E5EAE5"},
 navItem:{alignItems:"center",flex:1},
 navText:{fontSize:10,color:"#758078",marginTop:3},
 cartBadge:{position:"absolute",top:-5,right:15,backgroundColor:"#E6A23C",borderRadius:10,color:"#fff",fontSize:10,paddingHorizontal:5}
});
