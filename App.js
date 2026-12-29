
import React, {useState} from "react";
import {SafeAreaView,View,Text,TextInput,ScrollView,Pressable,StyleSheet,StatusBar,Alert} from "react-native";

const GREEN="#176B4A", BG="#F5F7F2", INK="#17251F", MUTED="#748078";
const seed=[
 {id:1,name:"ताज़ी सब्ज़ियों का पैक",price:129,emoji:"🥦",cat:"किराना"},
 {id:2,name:"दैनिक राशन कॉम्बो",price:349,emoji:"🛒",cat:"किराना"},
 {id:3,name:"कॉटन टी-शर्ट",price:299,emoji:"👕",cat:"फैशन"},
 {id:4,name:"वायरलेस ईयरबड्स",price:899,emoji:"🎧",cat:"इलेक्ट्रॉनिक्स"},
 {id:5,name:"टेबल लैंप",price:499,emoji:"💡",cat:"होम"},
 {id:6,name:"नोटबुक सेट",price:159,emoji:"📓",cat:"किताबें"}
];
const roles=[["customer","🛍️","ग्राहक"],["shop","🏪","दुकानदार"],["rider","🛵","डिलीवरी पार्टनर"],["admin","🧑‍💻","एडमिन"]];
const rupee=n=>"₹"+Number(n).toLocaleString("en-IN");

export default function App(){
 const [role,setRole]=useState("customer"),[tab,setTab]=useState("home");
 const [products,setProducts]=useState(seed),[cart,setCart]=useState({}),[orders,setOrders]=useState([]);
 const [search,setSearch]=useState(""),[newName,setNewName]=useState(""),[newPrice,setNewPrice]=useState("");
 const count=Object.values(cart).reduce((a,b)=>a+b,0);
 const total=products.reduce((a,p)=>a+p.price*(cart[p.id]||0),0);
 const add=id=>setCart(v=>({...v,[id]:(v[id]||0)+1}));
 const sub=id=>setCart(v=>{let n={...v};if((n[id]||0)<=1)delete n[id];else n[id]--;return n;});
 const update=(id,patch)=>setOrders(v=>v.map(o=>o.id===id?{...o,...patch}:o));
 const switchRole=r=>{setRole(r);setTab(r==="customer"?"home":"dashboard");};
 const place=()=>{
  if(!count)return Alert.alert("कार्ट खाली है","पहले सामान जोड़ें।");
  const items=products.filter(p=>cart[p.id]).map(p=>({...p,qty:cart[p.id]}));
  setOrders(v=>[{id:"BD"+Math.floor(100000+Math.random()*900000),items,total,status:"नया ऑर्डर",rider:"अभी असाइन नहीं"},...v]);
  setCart({});setTab("orders");Alert.alert("डेमो ऑर्डर बन गया","अब दुकानदार और डिलीवरी पार्टनर रोल में इसका अगला स्टेप देख सकते हैं।");
 };
 const addProduct=()=>{
  const price=Number(newPrice);
  if(!newName.trim()||!price)return Alert.alert("जानकारी अधूरी","नाम और कीमत भरें।");
  setProducts(v=>[{id:Date.now(),name:newName.trim(),price,emoji:"📦",cat:"नया सामान"},...v]);
  setNewName("");setNewPrice("");Alert.alert("सामान जुड़ गया","यह बदलाव इसी डेमो सेशन में सेव हुआ है।");
 };
 const header=<View style={s.header}><View><Text style={s.brand}><Text style={{color:GREEN}}>BIHAR</Text> DELIVERY</Text><Text style={s.sub}>⌖ मुजफ्फरपुर, बिहार · {roles.find(r=>r[0]===role)[2]}</Text></View><Text style={s.avatar}>👤</Text></View>;
 const cardOrder=(o,mode)=><View key={o.id} style={s.card}><View style={s.row}><Text style={s.bold}>#{o.id}</Text><Text style={s.pill}>{o.status}</Text></View><Text style={s.sub}>{o.items.map(i=>i.name+" × "+i.qty).join(" · ")}</Text><View style={s.row}><Text style={s.bold}>{rupee(o.total)}</Text><Text style={s.sub}>मुजफ्फरपुर</Text></View>
 {mode==="shop"&&o.status==="नया ऑर्डर"&&<Pressable style={s.btn} onPress={()=>update(o.id,{status:"दुकान में तैयार हो रहा है"})}><Text style={s.btnText}>ऑर्डर स्वीकार करें</Text></Pressable>}
 {mode==="rider"&&o.status!=="डिलीवर हो गया"&&<Pressable style={s.btn} onPress={()=>update(o.id,o.status==="नया ऑर्डर"?{status:"राइडर ने ऑर्डर लिया",rider:"डेमो पार्टनर"}:{status:"डिलीवर हो गया"})}><Text style={s.btnText}>{o.status==="नया ऑर्डर"?"डिलीवरी स्वीकार करें":"डिलीवरी पूरी करें"}</Text></Pressable>}
 </View>;
 let content;
 if(tab==="profile"){
  content=<ScrollView contentContainerStyle={s.pad}><Text style={s.title}>रोल बदलें</Text>{roles.map(r=><Pressable key={r[0]} style={s.role} onPress={()=>switchRole(r[0])}><Text style={{fontSize:27}}>{r[1]}</Text><View style={{flex:1}}><Text style={s.bold}>{r[2]}</Text><Text style={s.sub}>इस ऐप का डेमो अनुभव खोलें</Text></View><Text style={s.bold}>›</Text></Pressable>)}<Text style={s.note}>यह रोल स्विचर केवल टेस्टिंग के लिए है। असली लॉगिन और सुरक्षित अनुमति अभी शामिल नहीं हैं।</Text></ScrollView>;
 }else if(role==="customer"&&tab==="home"){
  const filtered=products.filter(p=>(p.name+" "+p.cat).toLowerCase().includes(search.toLowerCase()));
  content=<ScrollView contentContainerStyle={s.pad}><View style={s.hero}><Text style={s.heroSmall}>आपका शहर, आपकी सुविधा</Text><Text style={s.heroTitle}>जो चाहिए,{`\n`}वो घर आएगा।</Text><Text style={s.heroSmall}>मुजफ्फरपुर में हर तरह के सामान की डिलीवरी।</Text></View><TextInput style={s.input} value={search} onChangeText={setSearch} placeholder="⌕  सामान खोजें..."/><Text style={s.title}>लोकप्रिय सामान</Text><View style={s.grid}>{filtered.map(p=><View key={p.id} style={s.product}><View style={s.art}><Text style={{fontSize:38}}>{p.emoji}</Text></View><Text style={s.bold}>{p.name}</Text><Text style={s.sub}>{p.cat}</Text><View style={s.row}><Text style={s.bold}>{rupee(p.price)}</Text><Pressable style={s.add} onPress={()=>add(p.id)}><Text style={s.addText}>{cart[p.id]?"+"+cart[p.id]+" · +":"+ जोड़ें"}</Text></Pressable></View></View>)}</View><Text style={s.note}>डेमो कैटलॉग: असली दुकानों और स्टॉक को बाद में जोड़ा जाएगा।</Text></ScrollView>;
 }else if(role==="customer"&&tab==="cart"){
  content=<ScrollView contentContainerStyle={s.pad}><Text style={s.title}>आपका कार्ट</Text>{!count?<Text style={s.sub}>कार्ट खाली है। होम से सामान जोड़ें।</Text>:<>{products.filter(p=>cart[p.id]).map(p=><View key={p.id} style={s.cartRow}><Text style={{fontSize:25}}>{p.emoji}</Text><View style={{flex:1}}><Text style={s.bold}>{p.name}</Text><Text style={s.sub}>{rupee(p.price)}</Text></View><Pressable onPress={()=>sub(p.id)}><Text style={s.bold}>−</Text></Pressable><Text style={s.bold}>{cart[p.id]}</Text><Pressable onPress={()=>add(p.id)}><Text style={s.bold}>+</Text></Pressable></View>)}<View style={s.card}><Text style={s.bold}>सामान का कुल: {rupee(total)}</Text><Text style={s.sub}>डिलीवरी शुल्क बाद में तय होगा</Text><Pressable style={s.btn} onPress={place}><Text style={s.btnText}>डेमो ऑर्डर करें</Text></Pressable></View></>}</ScrollView>;
 }else if(role==="customer"&&tab==="orders"){
  content=<ScrollView contentContainerStyle={s.pad}><Text style={s.title}>आपके ऑर्डर</Text>{orders.length?orders.map(o=>cardOrder(o,"customer")):<Text style={s.sub}>अभी कोई ऑर्डर नहीं है।</Text>}</ScrollView>;
 }else if(role==="shop"){
  content=<ScrollView contentContainerStyle={s.pad}><Text style={s.title}>दुकानदार डैशबोर्ड</Text><View style={s.stats}><View style={s.stat}><Text style={s.statNum}>{orders.length}</Text><Text style={s.sub}>कुल ऑर्डर</Text></View><View style={s.stat}><Text style={s.statNum}>{orders.filter(o=>o.status==="नया ऑर्डर").length}</Text><Text style={s.sub}>नए ऑर्डर</Text></View></View><Text style={s.title}>ऑर्डर मैनेज करें</Text>{orders.length?orders.map(o=>cardOrder(o,"shop")):<Text style={s.sub}>ग्राहक रोल से पहले डेमो ऑर्डर बनाएँ।</Text>}<View style={s.card}><Text style={s.bold}>नया सामान जोड़ें</Text><TextInput style={s.input} value={newName} onChangeText={setNewName} placeholder="सामान का नाम"/><TextInput style={s.input} value={newPrice} onChangeText={setNewPrice} placeholder="कीमत (₹)" keyboardType="numeric"/><Pressable style={s.btn} onPress={addProduct}><Text style={s.btnText}>+ सामान जोड़ें</Text></Pressable></View></ScrollView>;
 }else if(role==="rider"){
  content=<ScrollView contentContainerStyle={s.pad}><Text style={s.title}>डिलीवरी पार्टनर</Text><View style={s.hero}><Text style={s.heroTitle}>नमस्ते, पार्टनर! 🛵</Text><Text style={s.heroSmall}>मुजफ्फरपुर · डेमो मोड</Text></View><Text style={s.title}>उपलब्ध डिलीवरी</Text>{orders.filter(o=>o.status!=="डिलीवर हो गया").length?orders.filter(o=>o.status!=="डिलीवर हो गया").map(o=>cardOrder(o,"rider")):<Text style={s.sub}>अभी कोई डिलीवरी उपलब्ध नहीं।</Text>}</ScrollView>;
 }else{
  content=<ScrollView contentContainerStyle={s.pad}><Text style={s.title}>एडमिन डैशबोर्ड</Text><View style={s.stats}><View style={s.stat}><Text style={s.statNum}>{orders.length}</Text><Text style={s.sub}>ऑर्डर</Text></View><View style={s.stat}><Text style={s.statNum}>{products.length}</Text><Text style={s.sub}>प्रोडक्ट</Text></View><View style={s.stat}><Text style={s.statNum}>1</Text><Text style={s.sub}>डेमो शहर</Text></View></View>{orders.map(o=>cardOrder(o,"customer"))}<Text style={s.note}>असली एडमिन अनुमति और रिपोर्ट सुरक्षित सर्वर से लागू करनी होगी।</Text></ScrollView>;
 }
 const nav=role==="customer"?[["home","⌂","होम"],["cart","🛒","कार्ट"],["orders","▣","ऑर्डर"],["profile","☺","प्रोफ़ाइल"]]:[["dashboard","▦","डैशबोर्ड"],["profile","☺","रोल बदलें"]];
 return <SafeAreaView style={s.safe}><StatusBar barStyle="dark-content" backgroundColor={BG}/>{header}{content}{count>0&&role==="customer"&&tab!=="cart"&&<Pressable style={s.floating} onPress={()=>setTab("cart")}><Text style={s.btnText}>🛒 {count} आइटम · {rupee(total)} · कार्ट देखें</Text></Pressable>}<View style={s.nav}>{nav.map(n=><Pressable key={n[0]} style={s.navItem} onPress={()=>setTab(n[0])}><Text style={{fontSize:19,color:tab===n[0]?GREEN:MUTED}}>{n[1]}</Text><Text style={{fontSize:10,color:tab===n[0]?GREEN:MUTED,fontWeight:"700"}}>{n[2]}</Text></Pressable>)}</View></SafeAreaView>;
}

const s=StyleSheet.create({
 safe:{flex:1,backgroundColor:BG},header:{padding:17,paddingBottom:12,flexDirection:"row",justifyContent:"space-between",alignItems:"center"},brand:{fontSize:19,fontWeight:"900",color:INK,letterSpacing:1},sub:{fontSize:11,color:MUTED,marginTop:5},avatar:{fontSize:22,backgroundColor:"#E8EFE5",padding:9,borderRadius:13},
 pad:{paddingHorizontal:17,paddingBottom:110},hero:{backgroundColor:GREEN,borderRadius:23,padding:20,marginBottom:17},heroSmall:{color:"#DDEBE2",fontSize:12},heroTitle:{color:"#fff",fontSize:29,fontWeight:"900",marginVertical:8},
 input:{backgroundColor:"#fff",borderWidth:1,borderColor:"#E7ECE5",borderRadius:13,padding:13,marginBottom:16,color:INK},title:{fontSize:22,fontWeight:"900",color:INK,marginTop:14,marginBottom:14},grid:{flexDirection:"row",flexWrap:"wrap",justifyContent:"space-between",gap:10},
 product:{width:"48%",backgroundColor:"#fff",padding:10,borderRadius:16,borderWidth:1,borderColor:"#E7ECE5"},art:{height:95,backgroundColor:"#F0F4EC",borderRadius:12,alignItems:"center",justifyContent:"center",marginBottom:9},
 bold:{fontSize:13,fontWeight:"800",color:INK},row:{flexDirection:"row",justifyContent:"space-between",alignItems:"center",marginTop:9},add:{backgroundColor:"#EAF3E8",padding:7,borderRadius:8},addText:{fontSize:10,color:GREEN,fontWeight:"900"},
 note:{backgroundColor:"#EDF2E8",padding:12,borderRadius:12,marginTop:17,color:"#536356",fontSize:11,lineHeight:17},card:{backgroundColor:"#fff",padding:15,borderRadius:16,borderWidth:1,borderColor:"#E7ECE5",marginTop:12},
 btn:{backgroundColor:GREEN,padding:13,borderRadius:12,alignItems:"center",marginTop:12},btnText:{color:"#fff",fontWeight:"900",fontSize:12},pill:{backgroundColor:"#E8F4E9",color:GREEN,fontSize:10,fontWeight:"800",padding:7,borderRadius:8},
 cartRow:{backgroundColor:"#fff",padding:13,borderRadius:13,flexDirection:"row",alignItems:"center",gap:12,marginBottom:9},stats:{flexDirection:"row",gap:10},stat:{flex:1,backgroundColor:"#fff",padding:14,borderRadius:14,borderWidth:1,borderColor:"#E7ECE5"},statNum:{fontSize:24,fontWeight:"900",color:GREEN},
 role:{backgroundColor:"#fff",padding:15,borderRadius:15,flexDirection:"row",alignItems:"center",gap:13,marginBottom:10,borderWidth:1,borderColor:"#E7ECE5"},
 floating:{position:"absolute",bottom:78,left:17,right:17,backgroundColor:INK,padding:14,borderRadius:14,alignItems:"center"},nav:{position:"absolute",bottom:0,left:0,right:0,backgroundColor:"#fff",borderTopWidth:1,borderColor:"#E7ECE5",paddingVertical:10,flexDirection:"row",justifyContent:"space-around"},navItem:{alignItems:"center",gap:3}
});
