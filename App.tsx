import React, { useState,useEffect } from 'react';
// En tepeye ekle:
import firestore from '@react-native-firebase/firestore';
import auth from '@react-native-firebase/auth';
import { 
  View, Text, StyleSheet, ScrollView, SafeAreaView, 
  StatusBar, TouchableOpacity, TextInput, Image, Dimensions, Alert, Switch
} from 'react-native';

// Ekran Boyutları
const { width } = Dimensions.get('window');

// --- RENK PALETİ (Tasarımına Göre) ---
const COLORS = {
  primary: '#3b82f6',    // Ana Mavi
  secondary: '#60a5fa',  // Açık Mavi
  background: '#f8fafc', // Zemin (Çok açık gri/beyaz)
  cardBg: '#ffffff',     // Kart Rengi
  textDark: '#1e293b',   // Koyu Yazı
  textLight: '#64748b',  // Gri Yazı
  success: '#22c55e',    // Yeşil
  warning: '#f59e0b',    // Turuncu
  purple: '#a855f7',     // Mor
  inputBg: '#ffffff',    // Input Zemini
  borderColor: '#e2e8f0' // Çerçeve Rengi
};

const App = () => {
  const [currentScreen, setCurrentScreen] = useState('onboarding'); 
  const [activeTab, setActiveTab] = useState('home');
  

  // --- EKRAN 1: ONBOARDING (KARŞILAMA) ---
  const OnboardingScreen = () => {
    const [step, setStep] = useState(0);
    
    const steps = [
      {
        title: "Kişisel hedefine göre antrenman",
        desc: "Kişiselleştirilmiş 4 haftalık programlarla hedeflerine ulaş. Sen sadece başla, biz planla!",
        image: "🤸‍♀️"
      },
      {
        title: "AI-antrenör desteği",
        desc: "\"Bugün ne yapmalıyım?\" Yapay zeka destekli antrenörün her zaman yanında!",
        image: "🤖"
      },
      {
        title: "Video ile doğru form",
        desc: "Her hareket için video ve GIF gösterimi. Sakatlık riski azalt, verimini artır.",
        image: "📹"
      }
    ];

    const handleNext = () => {
      if (step < steps.length - 1) {
        setStep(step + 1);
      } else {
        setCurrentScreen('login');
      }
    };

    return (
      <SafeAreaView style={styles.container}>
        <TouchableOpacity style={styles.skipButton} onPress={() => setCurrentScreen('login')}>
          <Text style={styles.skipText}>Atla</Text>
        </TouchableOpacity>

        <View style={styles.onboardingContent}>
          <View style={styles.onboardingImageBox}>
            <Text style={{fontSize: 80}}>{steps[step].image}</Text>
            <View style={styles.blueIconBadge}>
              <Text style={{fontSize: 24}}>💠</Text>
            </View>
          </View>
          
          <Text style={styles.onboardingTitle}>{steps[step].title}</Text>
          <Text style={styles.onboardingDesc}>{steps[step].desc}</Text>

          {/* Sayfa Noktaları */}
          <View style={styles.dotsContainer}>
            {steps.map((_, index) => (
              <View key={index} style={[styles.dot, step === index && styles.activeDot]} />
            ))}
          </View>
        </View>

        <TouchableOpacity style={styles.primaryButton} onPress={handleNext}>
          <Text style={styles.primaryButtonText}>
            {step === steps.length - 1 ? "Başla" : "Devam"}
          </Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  };

  // --- EKRAN 2: LOGIN (GİRİŞ) ---
 // ---------------------------------------------------------
  
    
    const LoginScreen = ({ onLogin }:any) => {
      const [email, setEmail] = useState('');
      const [password, setPassword] = useState('');
      const [isSignUp, setIsSignUp] = useState(false); // Kayıt ol modu mu?
      const [loading, setLoading] = useState(false);

      const handleAuth = async () => {
        if (!email || !password) {
          Alert.alert('Eksik Bilgi', 'Lütfen e-posta ve şifre giriniz.');
          return;
        }

        setLoading(true);

        try {
          if (isSignUp) {
            // KAYIT OLMA İŞLEMİ
            await auth().createUserWithEmailAndPassword(email, password);
            Alert.alert('Hoşgeldin! 🎉', 'Hesabın başarıyla oluşturuldu.');
          } else {
            // GİRİŞ YAPMA İŞLEMİ
            await auth().signInWithEmailAndPassword(email, password);
            // Başarılı olursa App içindeki durumu değiştirecek fonksiyonu çağır
          }
          onLogin(); // Ana sayfaya yönlendir
        } catch (error:any) {
          let errorMessage = 'Bir hata oluştu.';
          if (error.code === 'auth/email-already-in-use') errorMessage = 'Bu e-posta zaten kullanımda.';
          if (error.code === 'auth/invalid-email') errorMessage = 'Geçersiz e-posta adresi.';
          if (error.code === 'auth/wrong-password') errorMessage = 'Hatalı şifre.';
          if (error.code === 'auth/user-not-found') errorMessage = 'Kullanıcı bulunamadı.';
          if (error.code === 'auth/weak-password') errorMessage = 'Şifre çok zayıf (en az 6 karakter olmalı).';
          
          Alert.alert('Hata', errorMessage);
        } finally {
          setLoading(false);
        }
      };

      return (
        <View style={{flex: 1, backgroundColor: 'white'}}>
          <View style={styles.loginContent}>
             <Text style={styles.loginTitle}>
               {isSignUp ? 'Aramıza Katıl 💪' : 'Tekrar Hoşgeldin 👋'}
             </Text>
             
             <View style={styles.inputContainer}>
                <Text style={styles.label}>E-Posta</Text>
                <TextInput 
                  style={styles.input} 
                  placeholder="ornek@mail.com" 
                  value={email}
                  onChangeText={setEmail}
                  autoCapitalize="none"
                  keyboardType="email-address"
                />
             </View>
             
             <View style={styles.inputContainer}>
                <Text style={styles.label}>Şifre</Text>
                <TextInput 
                  style={styles.input} 
                  placeholder="******" 
                  secureTextEntry 
                  value={password}
                  onChangeText={setPassword}
                />
             </View>

             <TouchableOpacity 
               style={[styles.primaryButton, {marginTop: 20, backgroundColor: isSignUp ? '#22c55e' : '#3b82f6'}]}
               onPress={handleAuth}
               disabled={loading}
             >
               <Text style={styles.primaryButtonText}>
                 {loading ? 'İşleniyor...' : (isSignUp ? 'Kayıt Ol' : 'Giriş Yap')}
               </Text>
             </TouchableOpacity>

             {/* Kayıt Ol / Giriş Yap Geçişi */}
             <TouchableOpacity 
               style={{alignSelf:'center', marginTop:15}}
               onPress={() => setIsSignUp(!isSignUp)}
             >
               <Text style={{color: '#64748b'}}>
                 {isSignUp ? 'Zaten hesabın var mı? Giriş Yap' : 'Hesabın yok mu? Kayıt Ol'}
               </Text>
             </TouchableOpacity>
          </View>
        </View>
      );
    };
  // YENİ EKRAN 1: BUGÜNKÜ ANTRENMAN (WorkoutScreen)
    // ---------------------------------------------------------
    const WorkoutScreen = () => {
      const exercises = [
        { id: 1, name: 'Squat (Çökme)', sets: '3 set', reps: '12 tekrar', icon: '🦵' },
        { id: 2, name: 'Push-up (Şınav)', sets: '3 set', reps: '10-15 tekrar', icon: '💪' },
        { id: 3, name: 'Dumbbell Row', sets: '3 set', reps: '12 tekrar (her kol)', icon: '🏋️‍♂️' },
        { id: 4, name: 'Lunge (Adımlama)', sets: '3 set', reps: '10 tekrar (her bacak)', icon: '🦶' },
        { id: 5, name: 'Plank', sets: '3 set', reps: '45-60 saniye', icon: '⏱️' },
      ];

      return (
        <View style={{flex: 1, backgroundColor: '#f8fafc'}}>
          {/* Mavi Header */}
          <View style={styles.headerBlueSimple}>
            <TouchableOpacity style={styles.backBtn} onPress={() => setActiveTab('home')}>
              <Text style={{color:'white', fontSize:24}}>←</Text>
            </TouchableOpacity>
            <Text style={styles.headerTitleSimple}>Bugünün Antrenmanı</Text>
          </View> 
          {/* --- FIREBASE TEST BUTONU --- */}
        <TouchableOpacity 
          style={{backgroundColor: '#ef4444', padding: 15, margin: 20, borderRadius: 12, alignItems: 'center'}}
          onPress={() => {
            firestore()
            .collection('TestDeneme')
            .add({
              mesaj: 'Merhaba Firebase!',
              kullanici: 'Aslı',
              tarih: new Date().toString()
            })
            .then(() => {
              Alert.alert('BAŞARILI! 🎉', 'Veri Firebase veritabanına kaydedildi. Konsolu kontrol et!');
            })
            .catch(error => {
              Alert.alert('HATA ❌', error.message);
            });
          }}
        >
          <Text style={{color: 'white', fontWeight: 'bold', fontSize: 16}}>🔥 Veritabanını Test Et</Text>
        </TouchableOpacity>
        {/* ----------------------------------------- */}

          <ScrollView contentContainerStyle={{padding: 20, paddingBottom: 50}}>
            {/* Bilgi Kartı */}
            <View style={styles.workoutInfoCard}>
              <Text style={{fontSize: 22, fontWeight: 'bold', color: COLORS.textDark}}>Full Body Power</Text>
              <Text style={{color: COLORS.textLight, marginBottom: 15}}>5 Hareket • Yaklaşık 45 dk</Text>
              <View style={{flexDirection:'row', alignItems:'center'}}>
                 <Text style={{fontSize:16, color: COLORS.primary, fontWeight:'bold'}}>🔥 Hedef: 400 kcal</Text>
              </View>
            </View>

            <Text style={styles.sectionTitle}>Hareket Listesi</Text>
            
            {/* Hareketler Listesi */}
            {exercises.map((item) => (
              <View key={item.id} style={styles.exerciseCard}>
                <View style={styles.exerciseIconBox}>
                  <Text style={{fontSize: 24}}>{item.icon}</Text>
                </View>
                <View style={{flex:1, paddingHorizontal: 15}}>
                  <Text style={styles.exerciseName}>{item.name}</Text>
                  <Text style={styles.exerciseDetails}>{item.sets} x {item.reps}</Text>
                </View>
                <TouchableOpacity style={styles.checkBtn}>
                  <Text style={{color: COLORS.borderColor, fontSize: 20}}>✓</Text>
                </TouchableOpacity>
              </View>
            ))}
            
            <TouchableOpacity style={styles.finishWorkoutBtn} onPress={() => {
                Alert.alert("Antrenman tamamlandı! Harikasın! 🎉");
                setActiveTab('home');
            }}>
              <Text style={{color:'white', fontWeight:'bold', fontSize:18}}>Antrenmanı Tamamla 🎉</Text>
            </TouchableOpacity>

          </ScrollView>
        </View>
      );
    };
    // ---------------------------------------------------------
    // YENİ EKRAN: PROFİL VE AYARLAR
    // ---------------------------------------------------------
  
    const ProfileScreen = () => {
      const [activeSubPage, setActiveSubPage] = useState<any>(null); 
      const [isDarkMode, setIsDarkMode] = useState(false);
      const [notifWorkout, setNotifWorkout] = useState(true);
      const [notifWater, setNotifWater] = useState(false);
      const [loading, setLoading] = useState(false);

      // Varsayılan Kullanıcı Verileri
      const defaultData = {
        adSoyad: '',
        yas: '25', 
        boy: '170', 
        kilo: '70',
        hedefKilo: '65', 
        hedefHaftalik: '3',
        email: auth().currentUser?.email || '',
        isPremium: false,         // <--- BU SATIRI EKLE (Hata 1 Çözümü)
        subscriptionPlan: '',
      };

      const [userData, setUserData] = useState(defaultData);

      // --- KRİTİK BÖLÜM: VERİ YOKSA OLUŞTUR ---

useEffect(() => {
  const initUser = async () => {
    const user = auth().currentUser;
    if (!user) return;

    const userRef = firestore() 
      .collection('Users')
      .doc(user.uid);

    const docSnap = await userRef.get();

    if (docSnap.exists()) { // @react-native-firebase için DOĞRU
      setUserData({ ...defaultData, ...docSnap.data() });
    } else {
      await userRef.set(defaultData);
      Alert.alert(
        "Kurulum Tamamlandı",
        "Profil dosyan oluşturuldu 🎉"
      );
    }
  };

  initUser();
}, []);



      // Veri Güncelleme (State üzerinde)
      const updateField = (field: string, value: string) => {
         setUserData(prev => ({...prev, [field]: value}));
      };

      // Veritabanına Kaydetme (Garantili Yöntem)
      const saveToFirebase = async () => {
        setLoading(true);
        try {
            const user = auth().currentUser;
            if (user) {
                // .set(data, {merge: true}) kullanıyoruz ki belge yoksa oluştursun, varsa güncellesin
                await firestore().collection('Users').doc(user.uid).set(userData, { merge: true });
                Alert.alert("Başarılı", "Bilgilerin güvenle kaydedildi! ✅");
                setActiveSubPage(null); // Ana menüye dön
            }
        } catch (error) {
            Alert.alert("Hata", "Kaydedilirken bir sorun oluştu.");
            console.log(error);
        } finally {
            setLoading(false);
        }
      };

      const handleLogout = () => {
        Alert.alert("Çıkış", "Emin misin?", [
            { text: "İptal", style: "cancel" },
            { text: "Çıkış Yap", style: 'destructive', onPress: () => {
                auth().signOut();
                setCurrentScreen('login'); 
            }}
        ]);
      };
      // ---------------------------------------------------------
  // SPOR SALONU GİRİŞ EKRANI (QR KART) 🆔
  // ---------------------------------------------------------

  const GymAccessScreen = () => {
    const [qrCode, setQrCode] = useState('https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=FlexoraMember123');
    const [remainingRights, setRemainingRights] = useState<number | null>(null); 
    const [entryLogs, setEntryLogs] = useState<any[]>([]); 
    const [refreshing, setRefreshing] = useState(false);
    const [userData, setUserData] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const user = auth().currentUser;
        if (!user) return;

        const unsubUser = firestore()
            .collection('Users')
            .doc(user.uid)
            .onSnapshot(async (doc) => {
                setLoading(false);
                if (doc.exists()) {
                    const data = doc.data();
                    setUserData(data);
                    
                    if (data?.remainingRights === undefined) {
                        await firestore().collection('Users').doc(user.uid).set({
                            remainingRights: 12,
                            lastEntryDate: null
                        }, { merge: true });
                    } else {
                        setRemainingRights(data.remainingRights); 
                    }

                } else {
                    await firestore().collection('Users').doc(user.uid).set({
                        adSoyad: user.email?.split('@')[0] || 'Misafir',
                        email: user.email,
                        remainingRights: 12,
                        createdAt: new Date().toISOString()
                    });
                }
            });

        const unsubLogs = firestore()
            .collection('Users')
            .doc(user.uid)
            .collection('EntryLogs')
            .orderBy('date', 'desc')
            .limit(5)
            .onSnapshot(querySnapshot => {
                if (querySnapshot) {
                    const logs = querySnapshot.docs.map(doc => ({
                        id: doc.id,
                        ...doc.data()
                    }));
                    setEntryLogs(logs);
                }
            });

        return () => {
            unsubUser();
            unsubLogs();
        };
    }, []);

    const refreshQR = () => {
      setRefreshing(true);
      const randomCode = Math.random().toString(36).substring(7);
      setTimeout(() => {
        setQrCode(`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${randomCode}`);
        setRefreshing(false);
      }, 1000);
    };

    const handleEntry = async () => {
      const user = auth().currentUser;
      if (remainingRights === null || remainingRights <= 0) {
         Alert.alert("Hata", "Yetersiz bakiye veya bağlantı sorunu.");
         return;
      }

      try {
        const now = new Date();
        
        await firestore().collection('Users').doc(user?.uid).update({
            remainingRights: firestore.FieldValue.increment(-1),
            lastEntryDate: now.toISOString()
        });

        await firestore().collection('Users').doc(user?.uid).collection('EntryLogs').add({
            type: 'Turnike Girişi',
            location: 'Ana Kapı',
            date: now.toISOString()
        });

        Alert.alert("Başarılı ✅", "Giriş yapıldı, iyi sporlar!");
        
      } catch (error:any) {
        Alert.alert("Hata", "İşlem başarısız: " + error.message);
      }
    };

    const formatDate = (isoString: string) => {
        if(!isoString) return '';
        const d = new Date(isoString);
        return d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', hour: '2-digit', minute:'2-digit' });
    };

    return (
      <View style={{flex: 1, backgroundColor: '#1e293b'}}> 
        <ScrollView contentContainerStyle={{paddingBottom: 50}}>
            
            <View style={{paddingTop: 50, padding: 20, alignItems:'center', marginTop: 20}}>
              <Text style={{color:'white', fontSize:24, fontWeight:'bold'}}>Flexora Pass</Text>
              <Text style={{color:'#94a3b8', fontSize:14}}>Dijital Giriş Anahtarınız</Text>
            </View>

            <View style={{
                backgroundColor: 'white', marginHorizontal: 30, marginTop:20, marginBottom:20, borderRadius: 24, padding: 30, alignItems: 'center',
                shadowColor: '#000', shadowOpacity: 0.5, shadowRadius: 20, elevation: 10
            }}>
                <View style={{flexDirection:'row', alignItems:'center', width:'100%', marginBottom: 20}}>
                    <View style={{width:50, height:50, backgroundColor:'#eff6ff', borderRadius:25, alignItems:'center', justifyContent:'center'}}>
                        <Text style={{fontSize:24}}>👤</Text>
                    </View>
                    <View style={{marginLeft: 15}}>
                        <Text style={{fontSize:18, fontWeight:'bold', color: COLORS.textDark}}>
                            {userData?.adSoyad || 'Üye'}
                        </Text>
                        <Text style={{color: (remainingRights || 0) > 0 ? COLORS.success : 'red', fontWeight:'bold', fontSize:12}}>
                            {(remainingRights || 0) > 0 ? '● GİRİŞ ONAYLI' : '● YETERSİZ HAK'}
                        </Text>
                    </View>
                </View>

                <View style={{borderWidth:1, borderColor:'#e2e8f0', padding:10, borderRadius:12}}>
                    <Image source={{uri: qrCode}} style={{width: 180, height: 180, opacity: refreshing ? 0.2 : 1}} />
                </View>

                <TouchableOpacity onPress={refreshQR} style={{marginTop:15}}>
                    <Text style={{color: COLORS.primary, fontWeight:'bold'}}>↻ QR Yenile</Text>
                </TouchableOpacity>
            </View>

            <TouchableOpacity 
                onPress={handleEntry}
                disabled={loading || (remainingRights !== null && remainingRights <= 0)}
                style={{
                    backgroundColor: (remainingRights || 0) > 0 ? COLORS.primary : '#475569', 
                    marginHorizontal: 30, padding: 18, borderRadius: 16, 
                    flexDirection:'row', justifyContent:'center', alignItems:'center',
                    shadowColor: COLORS.primary, shadowOpacity: 0.5, shadowRadius: 10, elevation: 5
                }}
            >
                <Text style={{fontSize:24, marginRight:10}}>🚪</Text>
                <Text style={{color:'white', fontWeight:'bold', fontSize:18}}>
                    {loading ? 'Yükleniyor...' : ((remainingRights || 0) > 0 ? 'Turnikeyi Aç' : 'Hakkınız Bitti')}
                </Text>
            </TouchableOpacity>

            <View style={{flexDirection:'row', justifyContent:'center', marginVertical: 20}}>
                <View style={{alignItems:'center', backgroundColor:'rgba(255,255,255,0.1)', padding:15, borderRadius:16, width: 120}}>
                    <Text style={{color:'#94a3b8', fontSize:12}}>Kalan Giriş</Text>
                    <Text style={{color:'white', fontSize:32, fontWeight:'bold'}}>
                        {remainingRights ?? '-'}
                    </Text>
                </View>
            </View>

            <View style={{paddingHorizontal: 30, marginTop: 10}}>
                <Text style={{color:'white', fontSize:16, fontWeight:'bold', marginBottom:10}}>Son Aktiviteler</Text>
                {entryLogs.length === 0 ? (
                    <Text style={{color:'#64748b', fontStyle:'italic'}}>Henüz giriş kaydı yok.</Text>
                ) : (
                    entryLogs.map((log) => (
                        <View key={log.id} style={{flexDirection:'row', alignItems:'center', backgroundColor:'rgba(255,255,255,0.05)', padding:12, borderRadius:12, marginBottom:8}}>
                            <Text style={{fontSize:16, marginRight:10}}>✅</Text>
                            <View>
                                <Text style={{color:'white', fontWeight:'600'}}>{log.type}</Text>
                                <Text style={{color:'#94a3b8', fontSize:12}}>{formatDate(log.date)}</Text>
                            </View>
                        </View>
                    ))
                )}
            </View>
        </ScrollView>
      </View>
    );
  };
      
 

      // --- ALT SAYFA İÇERİKLERİ ---
      const renderSubPageContent = () => {
        if (activeSubPage === 'account') {
           return (
             <View>
                <Text style={styles.subPageTitle}>Hesap Bilgilerim</Text>
                
                <Text style={styles.label}>Ad Soyad</Text>
                <TextInput style={styles.input} value={userData.adSoyad} onChangeText={t => updateField('adSoyad', t)} />
                
                <View style={{flexDirection:'row', justifyContent:'space-between'}}>
                   <View style={{width:'30%'}}>
                      <Text style={styles.label}>Yaş</Text>
                      <TextInput style={styles.input} keyboardType='numeric' value={userData.yas} onChangeText={t => updateField('yas', t)} />
                   </View>
                   <View style={{width:'30%'}}>
                      <Text style={styles.label}>Boy (cm)</Text>
                      <TextInput style={styles.input} keyboardType='numeric' value={userData.boy} onChangeText={t => updateField('boy', t)} />
                   </View>
                   <View style={{width:'30%'}}>
                      <Text style={styles.label}>Kilo (kg)</Text>
                      <TextInput style={styles.input} keyboardType='numeric' value={userData.kilo} onChangeText={t => updateField('kilo', t)} />
                   </View>
                </View>

                <TouchableOpacity style={styles.saveBtn} onPress={saveToFirebase}>
                    <Text style={{color:'white', fontWeight:'bold'}}>{loading ? "Kaydediliyor..." : "Kaydet"}</Text>
                </TouchableOpacity>
             </View>
           );
        }
        if (activeSubPage === 'goals') {
           return (
             <View>
                <Text style={styles.subPageTitle}>Hedeflerim</Text>
                <Text style={styles.label}>Hedef Kilo (kg)</Text>
                <TextInput style={styles.input} keyboardType='numeric' value={userData.hedefKilo} onChangeText={t => updateField('hedefKilo', t)} />
                
                <Text style={styles.label}>Haftalık Antrenman Sayısı</Text>
                <TextInput style={styles.input} keyboardType='numeric' value={userData.hedefHaftalik} onChangeText={t => updateField('hedefHaftalik', t)} />
                
                <TouchableOpacity style={styles.saveBtn} onPress={saveToFirebase}>
                    <Text style={{color:'white', fontWeight:'bold'}}>{loading ? "Kaydediliyor..." : "Hedefi Güncelle"}</Text>
                </TouchableOpacity>
             </View>
           );
        }
        if (activeSubPage === 'notifications') {
           return (
             <View>
                <Text style={styles.subPageTitle}>Bildirim Ayarları</Text>
                <View style={styles.switchRow}>
                   <Text>Antrenman Hatırlatıcı (20:00)</Text>
                   <Switch value={notifWorkout} onValueChange={setNotifWorkout} trackColor={{true: COLORS.primary}} />
                </View>
                <View style={styles.divider} />
                <View style={styles.switchRow}>
                   <Text>Su İçme Hatırlatıcısı</Text>
                   <Switch value={notifWater} onValueChange={setNotifWater} trackColor={{true: COLORS.primary}} />
                </View>
             </View>
           );
        }
        
        // Diğer sayfalar için yer tutucu
        return (
           <View style={{alignItems:'center', marginTop:50}}>
              <Text style={{fontSize:40}}>🚧</Text>
              <Text style={{marginTop:10, color:'#64748b'}}>Bu özellik yapım aşamasında.</Text>
           </View>
        );
      };

      // Menü Elemanı Bileşeni
      const MenuItem = ({ icon, title, sub, isSwitch, onPress }: any) => (
        <TouchableOpacity style={styles.menuItem} activeOpacity={0.7} onPress={onPress}>
          <View style={styles.menuIconBox}><Text style={{fontSize:20}}>{icon}</Text></View>
          <View style={{flex: 1, marginLeft: 15}}>
             <Text style={styles.menuTitle}>{title}</Text>
             {sub && <Text style={styles.menuSub}>{sub}</Text>}
          </View>
          {isSwitch ? (
            <Switch value={isDarkMode} onValueChange={setIsDarkMode} trackColor={{true: COLORS.primary}} />
          ) : (
             <Text style={{color: '#cbd5e1', fontSize: 18}}>❯</Text>
          )}
        </TouchableOpacity>
      );

      return (
        <View style={{flex: 1, backgroundColor: '#f8fafc'}}>
          <ScrollView contentContainerStyle={{paddingBottom: 100}}>
            
            {/* HEADER */}
            <View style={styles.profileHeader}>
               <View style={styles.headerTopRow}>
                  {/* Eğer alt sayfadaysak Geri butonu, değilse Ana Sayfa butonu */}
                  {activeSubPage ? (
                    <TouchableOpacity onPress={() => setActiveSubPage(null)} style={styles.backBtnTransparent}>
                       <Text style={{color:'white', fontSize:24}}>←</Text>
                    </TouchableOpacity>
                  ) : (
                    <TouchableOpacity onPress={() => setActiveTab('home')} style={styles.backBtnTransparent}>
                       <Text style={{color:'white', fontSize:24}}>←</Text>
                    </TouchableOpacity>
                  )}
                  
                  {activeSubPage && <Text style={{color:'white', fontSize:18, fontWeight:'bold', marginLeft:10}}>Ayarlar</Text>}
               </View>
               
               {/* Sadece Ana Menüde Profil Resmini Göster */}
               {!activeSubPage && (
                 <View style={{alignItems:'center', marginTop: -10}}>
                    <View style={styles.avatarCircle}><Text style={{fontSize:40}}>👤</Text></View>
                    <Text style={styles.profileName}>{userData.adSoyad}</Text>
                    <Text style={styles.profileEmail}>{userData.email}</Text>
                    <View style={styles.premiumBadge}>
                       <Text style={{color:'#854d0e', fontWeight:'bold', fontSize:12}}>★ Flexora Premium</Text>
                    </View>
                 </View>
               )}
            </View>

            {/* İÇERİK ALANI */}
            <View style={{paddingHorizontal: 20, marginTop: !activeSubPage ? -40 : 20}}>
               
               {/* EĞER ALT SAYFA AÇIKSA ONU GÖSTER */}
               {activeSubPage ? (
                 <View style={styles.menuCard}>
                    <View style={{padding:20}}>
                       {renderSubPageContent()}
                    </View>
                 </View>
               ) : (
                 // YOKSA ANA MENÜYÜ GÖSTER
                 <>
                   {/* İstatistikler */}
                   <View style={[styles.statsFloatingCard, {marginTop:0, marginBottom:20}]}>
                      <View style={styles.statItem}><Text style={styles.statVal}>{userData.yas}</Text><Text style={styles.statLabel}>Yaş</Text></View>
                      <View style={{width:1, height:30, backgroundColor:'#e2e8f0'}} />
                      <View style={styles.statItem}><Text style={styles.statVal}>{userData.boy}</Text><Text style={styles.statLabel}>Boy</Text></View>
                      <View style={{width:1, height:30, backgroundColor:'#e2e8f0'}} />
                      <View style={styles.statItem}><Text style={styles.statVal}>{userData.kilo}</Text><Text style={styles.statLabel}>Kilo</Text></View>
                   </View>

                   <Text style={styles.sectionHeader}>Hesap</Text>
                   <View style={styles.menuCard}>
                      <MenuItem icon="👤" title="Hesap Bilgilerim" sub="Kişisel bilgilerini düzenle" onPress={() => setActiveSubPage('account')} />
                      <View style={styles.divider} />
                      <MenuItem icon="🎯" title="Hedeflerim" sub={`Hedef: ${userData.hedefKilo}kg`} onPress={() => setActiveSubPage('goals')} />
                      <View style={styles.divider} />
                      
<MenuItem 
    icon="💳" 
    title="Abonelik & Ödeme" 
    sub={userData.isPremium ? "Premium Üye" : "Premium'a Geç"} 
    onPress={() => setActiveTab('subscription')} 
/>
                      <View style={styles.divider} />
                      <MenuItem icon="📍" title="Spor Salonu Bilgileri" sub="Flexor a Gym" onPress={() => Alert.alert("Lokasyon", "Beşiktaş Şubesi")} />
                   </View>

                   <Text style={styles.sectionHeader}>Ayarlar</Text>
                   <View style={styles.menuCard}>
                      <MenuItem icon="☀" title="Koyu Tema" isSwitch={true} />x
                      <View style={styles.divider} />
                      <MenuItem icon="🔔" title="Bildirimler" sub="Hatırlatıcıları yönet" onPress={() => setActiveSubPage('notifications')} />
                      <View style={styles.divider} />
                      <MenuItem icon="🔒" title="Gizlilik & Güvenlik" onPress={() => setActiveSubPage('privacy')} />
                      <View style={styles.divider} />
                      <MenuItem icon="🌐" title="Dil" sub="Türkçe" onPress={() => Alert.alert("Dil", "Şu an sadece Türkçe aktif.")} />
                   </View>

                   <Text style={styles.sectionHeader}>Destek</Text>
                   <View style={styles.menuCard}>
                      <MenuItem icon="❓" title="Yardım" onPress={() => Alert.alert("Yardım", "support@flexora.app adresine yazın.")} />
                   </View>

                   <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
                      <Text style={{color: '#ef4444', fontWeight:'bold', fontSize:16}}>→  Çıkış Yap</Text>
                   </TouchableOpacity>
                   <Text style={{textAlign:'center', color:'#94a3b8', marginTop:10, marginBottom:30}}>v1.0.6</Text>
                 </>
               )}
            </View>
          </ScrollView>
        </View>
      );
    };

    // ---------------------------------------------------------
    // YENİ EKRAN 2: ESNEME (StretchingScreen)
    // ---------------------------------------------------------
    const StretchingScreen = () => {
      const stretches = [
        { id: 1, name: 'Boyun Esnetme', duration: '30 sn (her yön)', icon: '🧘‍♀️' },
        { id: 2, name: 'Omuz Çevirme', duration: '1 dk', icon: '🤸' },
        { id: 3, name: 'Kedi-İnek Pozu', duration: '1 dk', icon: '🐈' },
        { id: 4, name: 'Hamstring Esnetme', duration: '45 sn (her bacak)', icon: '🦶' },
        { id: 5, name: 'Çocuk Pozu', duration: '1 dk', icon: '🧒' },
      ];

      return (
        <View style={{flex: 1, backgroundColor: '#f0fdfa'}}> {/* Hafif yeşilimsi arka plan */}
          {/* Yeşilimsi Header */}
          <View style={[styles.headerBlueSimple, {backgroundColor: COLORS.success}]}>
            <TouchableOpacity style={styles.backBtn} onPress={() => setActiveTab('home')}>
              <Text style={{color:'white', fontSize:24}}>←</Text>
            </TouchableOpacity>
            <Text style={styles.headerTitleSimple}>Rahatlama & Esneme</Text>
          </View>

          <ScrollView contentContainerStyle={{padding: 20, paddingBottom: 50}}>
             <Text style={{textAlign:'center', color:COLORS.textLight, marginBottom:20, fontSize:16}}>
               Kaslarını rahatlatmak ve esnekliğini artırmak için bu rutini uygula. Derin nefes almayı unutma. 🌿
             </Text>

             {/* Esneme Hareketleri Listesi */}
             {stretches.map((item) => (
              <View key={item.id} style={styles.stretchingCard}>
                <View style={[styles.exerciseIconBox, {backgroundColor: '#dcfce7'}]}>
                  <Text style={{fontSize: 24}}>{item.icon}</Text>
                </View>
                <View style={{flex:1, paddingHorizontal: 15}}>
                  <Text style={styles.exerciseName}>{item.name}</Text>
                  <Text style={{color: COLORS.success, fontWeight:'600'}}>{item.duration}</Text>
                </View>
                <Text style={{fontSize:20, color: COLORS.success}}>▶</Text>
              </View>
            ))}

            <TouchableOpacity style={[styles.finishWorkoutBtn, {backgroundColor: COLORS.success}]} onPress={() => setActiveTab('home')}>
              <Text style={{color:'white', fontWeight:'bold', fontSize:18}}>Bitir ve Rahatla 😌</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      );
    };
  // --- EKRAN: İLERLEME (ÖLÇÜM & GELİŞİM) ---
 
  const ProgressTab = () => {
    return (
      <View style={{flex: 1, backgroundColor: '#3b82f6'}}> 
        {/* Üst Mavi Alan */}
        <View style={{padding: 20, paddingTop: 50}}>
          <TouchableOpacity onPress={() => setActiveTab('home')} style={styles.backBtnLight}>
             <Text style={{color:'white'}}>←</Text>
          </TouchableOpacity>
          <Text style={{color:'white', fontSize:24, fontWeight:'bold', marginTop:10}}>Ölçüm & Gelişim</Text>
          <Text style={{color:'rgba(255,255,255,0.8)', fontSize:14}}>Hedeflerine ne kadar yakınsın?</Text>
        </View>

        {/* Beyaz Kart Alanı (Scroll Edilebilir) */}
        <ScrollView style={styles.progressBody} contentContainerStyle={{paddingBottom: 100}} showsVerticalScrollIndicator={false}>
          
          {/* 1. ÜÇLÜ İSTATİSTİK KARTLARI */}
          <View style={{flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20}}>
            {/* Kart 1 */}
            <View style={styles.statCardNew}>
              <View style={[styles.iconCircle, {backgroundColor: '#dbeafe'}]}><Text style={{color:'#3b82f6'}}>📉</Text></View>
              <Text style={styles.statValNew}>-2.5kg</Text>
              <Text style={styles.statLabelNew}>6 hafta</Text>
            </View>
            {/* Kart 2 */}
            <View style={styles.statCardNew}>
              <View style={[styles.iconCircle, {backgroundColor: '#ffedd5'}]}><Text style={{color:'#f97316'}}>📅</Text></View>
              <Text style={styles.statValNew}>36</Text>
              <Text style={styles.statLabelNew}>antrenman</Text>
            </View>
            {/* Kart 3 */}
            <View style={styles.statCardNew}>
              <View style={[styles.iconCircle, {backgroundColor: '#f3e8ff'}]}><Text style={{color:'#a855f7'}}>🏅</Text></View>
              <Text style={styles.statValNew}>3 rozet</Text>
              <Text style={styles.statLabelNew}>kazanıldı</Text>
            </View>
          </View>

          {/* 2. HAFTALIK HEDEF (YEŞİL KART) */}
          <View style={styles.greenGoalCard}>
             <View style={{flexDirection:'row', alignItems:'center', marginBottom:10}}>
                <View style={{width:40, height:40, backgroundColor:'rgba(255,255,255,0.2)', borderRadius:10, alignItems:'center', justifyContent:'center', marginRight:10}}>
                  <Text style={{fontSize:20}}>◎</Text>
                </View>
                <View>
                  <Text style={{fontWeight:'bold', color:'#064e3b', fontSize:16}}>Haftalık Hedef</Text>
                  <Text style={{color:'#065f46', fontSize:12}}>3/4 antrenman tamamlandı</Text>
                </View>
             </View>
             <View style={{height:8, backgroundColor:'rgba(255,255,255,0.4)', borderRadius:4, marginBottom:10}}>
                <View style={{width:'75%', height:'100%', backgroundColor:'#059669', borderRadius:4}} />
             </View>
             <Text style={{color:'#065f46', fontSize:12}}>Bu hafta hedefinin %75'ini tamamladın! 🎯</Text>
          </View>

          {/* 3. AĞIRLIK İLERLEMESİ (ÇİZGİ GRAFİK SİMÜLASYONU) */}
          <View style={styles.chartCard}>
             <Text style={styles.chartTitle}>Ağırlık İlerlemesi</Text>
             <View style={styles.lineChartContainer}>
                {/* Y Ekseni */}
                <View style={{justifyContent:'space-between', height:100, paddingRight:10}}>
                   <Text style={styles.axisText}>73</Text>
                   <Text style={styles.axisText}>70</Text>
                   <Text style={styles.axisText}>68</Text>
                </View>
                {/* Grafik Çizimi (Noktalar ve Çizgiler) */}
                <View style={{flex:1, borderLeftWidth:1, borderBottomWidth:1, borderColor:'#e2e8f0', height:120, position:'relative'}}>
                   {/* Noktalar (Manuel pozisyonlandırma ile çizgi efekti) */}
                   <View style={{position:'absolute', left:'10%', top:10, alignItems:'center'}}><View style={styles.chartDot}/></View>
                   <View style={{position:'absolute', left:'25%', top:30, alignItems:'center'}}><View style={styles.chartDot}/></View>
                   <View style={{position:'absolute', left:'40%', top:45, alignItems:'center'}}><View style={styles.chartDot}/></View>
                   <View style={{position:'absolute', left:'55%', top:60, alignItems:'center'}}><View style={styles.chartDot}/></View>
                   <View style={{position:'absolute', left:'70%', top:75, alignItems:'center'}}><View style={styles.chartDot}/></View>
                   <View style={{position:'absolute', left:'85%', top:85, alignItems:'center'}}><View style={styles.chartDot}/></View>
                   
                   {/* Bağlantı Çizgisi (Görsel hile) */}
                   <View style={{position:'absolute', width:'80%', height:2, backgroundColor:'#60a5fa', top:50, left:30, transform:[{rotate: '15deg'}]}} />
                </View>
             </View>
             <View style={{flexDirection:'row', justifyContent:'space-around', marginLeft:20, marginTop:5}}>
                <Text style={styles.axisText}>Hf 1</Text><Text style={styles.axisText}>Hf 2</Text><Text style={styles.axisText}>Hf 3</Text>
                <Text style={styles.axisText}>Hf 4</Text><Text style={styles.axisText}>Hf 5</Text><Text style={styles.axisText}>Hf 6</Text>
             </View>
             <Text style={{fontSize:12, color:'#64748b', marginTop:15, textAlign:'center'}}>Harika gidiyorsun! 6 haftada 2.5kg verdin 🎉</Text>
          </View>

          {/* 4. ROZETLER (GRID) */}
          <View style={styles.chartCard}>
             <Text style={styles.chartTitle}>Rozetler</Text>
             <View style={{flexDirection:'row', flexWrap:'wrap', justifyContent:'space-between'}}>
                <View style={styles.badgeBox}>
                   <Text style={{fontSize:24, marginBottom:5}}>🔥</Text>
                   <Text style={styles.badgeTitle}>7 Gün Düzenli</Text>
                   <Text style={styles.badgeSub}>7 gün üst üste antrenman</Text>
                </View>
                <View style={styles.badgeBox}>
                   <Text style={{fontSize:24, marginBottom:5}}>🎯</Text>
                   <Text style={styles.badgeTitle}>İlk 1 kg Kaybı</Text>
                   <Text style={styles.badgeSub}>İlk kilonu kaybettin</Text>
                </View>
                <View style={styles.badgeBox}>
                   <Text style={{fontSize:24, marginBottom:5}}>📚</Text>
                   <Text style={styles.badgeTitle}>Yeni Hareket</Text>
                   <Text style={styles.badgeSub}>10 farklı hareket</Text>
                </View>
                <View style={styles.badgeBox}>
                   <Text style={{fontSize:24, marginBottom:5}}>💪</Text>
                   <Text style={styles.badgeTitle}>Güç Tanrısı</Text>
                   <Text style={styles.badgeSub}>Squat PR kırdın</Text>
                </View>
             </View>
          </View>

          {/* 5. YAKILAN KALORİ (BAR GRAFİK) */}
          <View style={styles.chartCard}>
             <Text style={styles.chartTitle}>Yakılan Kalori (Bu Hafta)</Text>
             <View style={{flexDirection:'row', justifyContent:'space-around', alignItems:'flex-end', height:150, paddingVertical:20}}>
                {/* Sütunlar */}
                <View style={{alignItems:'center'}}><View style={[styles.bar, {height:80}]} /><Text style={styles.axisText}>Pzt</Text></View>
                <View style={{alignItems:'center'}}><View style={[styles.bar, {height:60}]} /><Text style={styles.axisText}>Sal</Text></View>
                <View style={{alignItems:'center'}}><View style={[styles.bar, {height:100}]} /><Text style={styles.axisText}>Çar</Text></View>
                <View style={{alignItems:'center'}}><View style={[styles.bar, {height:70}]} /><Text style={styles.axisText}>Per</Text></View>
                <View style={{alignItems:'center'}}><View style={[styles.bar, {height:90}]} /><Text style={styles.axisText}>Cum</Text></View>
                <View style={{alignItems:'center'}}><View style={[styles.bar, {height:75}]} /><Text style={styles.axisText}>Cmt</Text></View>
                <View style={{alignItems:'center'}}><View style={[styles.bar, {height:50}]} /><Text style={styles.axisText}>Paz</Text></View>
             </View>
             <Text style={{fontSize:12, color:'#64748b', marginTop:5, textAlign:'center'}}>Bu hafta toplam 2,750 kcal yaktın! 🔥</Text>
          </View>

        </ScrollView>
      </View>
    );
  };
  

  // --- EKRAN: AI KOÇ (CHAT) ---

  const AICoachTab = () => {
    const [inputText, setInputText] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const [messages, setMessages] = useState<any[]>([
      { 
        id: 1, 
        text: "Merhaba! 👋 Ben Flexora Gemini. Google'ın yapay zeka gücüyle yanındayım. Antrenman ve beslenme sorularını bekliyorum!", 
        isUser: false, 
        time: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) 
      }
    ]);
    
    // 🔥 BURAYA GOOGLE AI STUDIO'DAN ALDIĞIN KEY'İ YAPIŞTIR
    const GEMINI_API_KEY = 'AIzaSyBW1WSuqKLL1p0mYVecjUaWuek-DhGeH8k'; 

    const fetchGeminiResponse = async (userMessage: string) => {
      try {
        // Gemini'ye bir "Kişilik" veriyoruz (System Prompt)
        const systemInstruction = "Sen 'Flexora' fitness uygulamasının yapay zeka koçusun. Kullanıcılara antrenman, beslenme ve sağlık konularında yardımcı oluyorsun. Cevapların motive edici, kısa, emojili ve samimi olsun. Kullanıcıya 'Şampiyon' diye hitap et.";
        
        // Gemini'ye gönderilecek son metin
        const finalPrompt = `${systemInstruction}\n\nKullanıcı Sorusu: ${userMessage}`; 

        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            contents: [{
              parts: [{ text: finalPrompt }]
            }]
          }),
        });

        const data = await response.json();
        
        // Gemini'nin cevap yapısı OpenAI'dan farklıdır, burada onu çözüyoruz:
        if (data.candidates && data.candidates.length > 0 && data.candidates[0].content.parts.length > 0) {
          return data.candidates[0].content.parts[0].text.trim();
        } else {
          return "Şu an cevap veremiyorum, birazdan tekrar dene! 🤖";
        }
      } catch (error) {
        console.error("Gemini API Hatası:", error);
        return "İnternet bağlantında bir sorun olabilir mi? 💎";
      }
    };

    const handleSend = async (textToSend: string) => {
      if (!textToSend.trim()) return;

      // 1. Kullanıcı Mesajını Ekle
      const newUserMsg = {
        id: Date.now(),
        text: textToSend,
        isUser: true,
        time: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})
      };

      setMessages(prev => [...prev, newUserMsg]);
      setInputText('');
      setIsTyping(true);

      // 2. Gemini API'ye İstek At
      const aiReply = await fetchGeminiResponse(textToSend);

      // 3. AI Cevabını Ekle
      const newAIMsg = {
        id: Date.now() + 1,
        text: aiReply,
        isUser: false,
        time: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})
      };

      setMessages(prev => [...prev, newAIMsg]);
      setIsTyping(false);
    };

    return (
      <View style={{flex: 1, backgroundColor: '#f8fafc'}}>
        <View style={styles.aiHeader}>
          <TouchableOpacity style={styles.backBtnTransparent} onPress={() => setActiveTab('home')}>
             <Text style={{color:'white', fontSize:24}}>←</Text>
          </TouchableOpacity>
          <View style={{flexDirection:'row', alignItems:'center'}}>
             <View style={styles.aiIconBox}><Text style={{fontSize:20}}>🤖</Text></View>
             <View>
                 <Text style={styles.aiTitle}>Flexora Koç</Text>
                 <Text style={styles.aiSubtitle}>{isTyping ? "Yazıyor..." : "Google AI Aktif"}</Text>
             </View>
          </View>
        </View>

        <ScrollView 
            style={{flex: 1, padding: 20}} 
            contentContainerStyle={{paddingBottom: 150}} 
            showsVerticalScrollIndicator={false}
        >
          {messages.map((msg) => (
            <View key={msg.id} style={msg.isUser ? styles.userMessageBubble : styles.aiMessageBubble}>
              <Text style={msg.isUser ? styles.userMessageText : styles.messageText}>{msg.text}</Text>
              <Text style={[styles.timeText, msg.isUser ? {color:'#bfdbfe'} : {color:'#94a3b8'}]}>{msg.time}</Text>
            </View>
          ))}
          {isTyping && <Text style={{color:'#94a3b8', marginLeft:10, marginBottom:20, fontStyle:'italic'}}>Gemini düşünüyor...</Text>}
        </ScrollView>

        <View style={styles.bottomContainer}>
           <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{marginBottom: 10, paddingLeft: 10}}>
              <TouchableOpacity style={styles.chip} onPress={() => handleSend("Hangi antrenmanı yapmalıyım?")}><Text style={styles.chipText}>Antrenman Öner</Text></TouchableOpacity>
              <TouchableOpacity style={styles.chip} onPress={() => handleSend("Protein tozu zararlı mı?")}><Text style={styles.chipText}>Protein Tozu</Text></TouchableOpacity>
              <TouchableOpacity style={styles.chip} onPress={() => handleSend("Kilo veremiyorum, neden?")}><Text style={styles.chipText}>Kilo Sorunu</Text></TouchableOpacity>
           </ScrollView>

           <View style={styles.inputWrapper}>
              <TextInput 
                placeholder="Gemini'ye sor..." 
                placeholderTextColor="#94a3b8" 
                style={styles.newInput} 
                value={inputText}
                onChangeText={setInputText}
              />
              <TouchableOpacity style={styles.sendBtn} onPress={() => handleSend(inputText)}>
                <Text style={{fontSize: 20, color:'white'}}>➤</Text>
              </TouchableOpacity>
           </View>
        </View>
      </View>
    );
  };
 const SubscriptionScreen = () => {
    const [step, setStep] = useState(1); // 1: Paket Seçimi, 2: Ödeme
    const [selectedPlan, setSelectedPlan] = useState<any>(null);
    const [loading, setLoading] = useState(false);
    
    // Ödeme Formu Verileri
    const [cardNumber, setCardNumber] = useState('');
    const [expiry, setExpiry] = useState('');
    const [cvv, setCvv] = useState('');
    const [cardName, setCardName] = useState('');

    const plans = [
      { id: 1, name: 'Aylık Plan', price: '₺49.99', duration: '/ay', badge: null, features: ['Reklamsız Deneyim', 'Sınırsız Antrenman', 'AI Koç Erişimi'] },
      { id: 2, name: 'Yıllık Plan', price: '₺499.99', duration: '/yıl', badge: 'EN POPÜLER 🔥', features: ['Tüm Aylık Özellikler', '%20 İndirim', 'Özel Rozetler', 'Çevrimdışı Mod'] },
    ];

    // Ödeme Yapma ve Firebase Güncelleme
    const handlePayment = async () => {
      if(!cardNumber || !expiry || !cvv || !cardName) {
        Alert.alert("Hata", "Lütfen tüm kart bilgilerini doldurun.");
        return;
      }

      setLoading(true);
      // Simüle edilmiş ödeme süresi (2 saniye bekle)
      setTimeout(async () => {
        try {
          const user = auth().currentUser;
          if (user) {
            // Firebase'de kullanıcının abonelik durumunu güncelle
            await firestore().collection('Users').doc(user.uid).update({
              isPremium: true,
              subscriptionPlan: selectedPlan.name,
              subscriptionDate: new Date().toISOString()
            });
            
            Alert.alert("Tebrikler! 🎉", "Premium üyeliğiniz başarıyla aktif edildi!", [
              { text: "Tamam", onPress: () => setActiveTab('home') }
            ]);
          }
        } catch (error) {
          Alert.alert("Hata", "Ödeme alınırken bir sorun oluştu.");
        } finally {
          setLoading(false);
        }
      }, 2000);
    };

    // --- ADIM 1: PAKET SEÇİMİ ---
    const renderPlanSelection = () => (
      <View>
        <Text style={{textAlign:'center', fontSize:22, fontWeight:'bold', color: COLORS.textDark, marginBottom:10}}>Planını Seç</Text>
        <Text style={{textAlign:'center', color: COLORS.textLight, marginBottom:30}}>Hedeflerine daha hızlı ulaşmak için Premium'a geç.</Text>

        {plans.map((plan) => {
          const isSelected = selectedPlan?.id === plan.id;
          return (
            <TouchableOpacity 
              key={plan.id} 
              activeOpacity={0.9}
              style={[
                styles.planCard, 
                isSelected && {borderColor: COLORS.primary, borderWidth: 2, backgroundColor: '#eff6ff'}
              ]}
              onPress={() => setSelectedPlan(plan)}
            >
              {plan.badge && <View style={styles.badgeContainer}><Text style={styles.badgeText}>{plan.badge}</Text></View>}
              
              <View style={{flexDirection:'row', justifyContent:'space-between', alignItems:'center', marginBottom:10}}>
                <Text style={{fontSize:18, fontWeight:'bold', color: COLORS.textDark}}>{plan.name}</Text>
                <View style={isSelected ? styles.radioSelected : styles.radioUnselected} />
              </View>
              
              <Text style={{fontSize:24, fontWeight:'bold', color: COLORS.primary}}>{plan.price} <Text style={{fontSize:14, color: COLORS.textLight, fontWeight:'normal'}}>{plan.duration}</Text></Text>
              
              <View style={{marginTop:15}}>
                {plan.features.map((feat, i) => (
                  <Text key={i} style={{color: COLORS.textLight, marginBottom:5}}>✓ {feat}</Text>
                ))}
              </View>
            </TouchableOpacity>
          );
        })}

        <TouchableOpacity 
          style={[styles.payBtn, {opacity: selectedPlan ? 1 : 0.6}]} 
          disabled={!selectedPlan}
          onPress={() => setStep(2)}
        >
          <Text style={styles.payBtnText}>Devam Et</Text>
        </TouchableOpacity>
      </View>
    );

    // --- ADIM 2: ÖDEME FORMU ---
    const renderPaymentForm = () => (
      <View>
        <TouchableOpacity onPress={() => setStep(1)} style={{marginBottom:20}}>
          <Text style={{color: COLORS.textLight}}>← Planı Değiştir</Text>
        </TouchableOpacity>

        <Text style={{fontSize:22, fontWeight:'bold', color: COLORS.textDark, marginBottom:20}}>Ödeme Bilgileri</Text>
        
        {/* Kredi Kartı Görseli */}
        <View style={styles.creditCard}>
           <Text style={{color:'white', fontSize:18, marginBottom:30}}>{cardNumber || '**** **** **** ****'}</Text>
           <View style={{flexDirection:'row', justifyContent:'space-between'}}>
              <View>
                <Text style={{color:'#cbd5e1', fontSize:10}}>Kart Sahibi</Text>
                <Text style={{color:'white', fontWeight:'bold'}}>{cardName.toUpperCase() || 'AD SOYAD'}</Text>
              </View>
              <View>
                <Text style={{color:'#cbd5e1', fontSize:10}}>SKT</Text>
                <Text style={{color:'white', fontWeight:'bold'}}>{expiry || 'AA/YY'}</Text>
              </View>
           </View>
        </View>

        <Text style={styles.label}>Kart Üzerindeki İsim</Text>
        <TextInput style={styles.input} placeholder="Ad Soyad" value={cardName} onChangeText={setCardName} />

        <Text style={styles.label}>Kart Numarası</Text>
        <TextInput style={styles.input} placeholder="0000 0000 0000 0000" keyboardType="numeric" maxLength={16} value={cardNumber} onChangeText={setCardNumber} />

        <View style={{flexDirection:'row', justifyContent:'space-between'}}>
           <View style={{width:'48%'}}>
              <Text style={styles.label}>Son Kullanma (AA/YY)</Text>
              <TextInput style={styles.input} placeholder="MM/YY" maxLength={5} value={expiry} onChangeText={setExpiry} />
           </View>
           <View style={{width:'48%'}}>
              <Text style={styles.label}>CVV</Text>
              <TextInput style={styles.input} placeholder="123" keyboardType="numeric" maxLength={3} value={cvv} onChangeText={setCvv} />
           </View>
        </View>

        <View style={{flexDirection:'row', justifyContent:'space-between', alignItems:'center', marginTop:20, marginBottom:10}}>
           <Text style={{color: COLORS.textDark, fontWeight:'bold'}}>Toplam Tutar:</Text>
           <Text style={{color: COLORS.primary, fontSize:20, fontWeight:'bold'}}>{selectedPlan?.price}</Text>
        </View>

        <TouchableOpacity style={styles.payBtn} onPress={handlePayment} disabled={loading}>
          <Text style={styles.payBtnText}>{loading ? "Ödeme Alınıyor..." : `Ödemeyi Tamamla (${selectedPlan?.price})`}</Text>
        </TouchableOpacity>
        
        <View style={{alignItems:'center', marginTop:20}}>
           <Text style={{fontSize:10, color:'#94a3b8'}}>🔒 Ödemeleriniz 256-bit SSL ile korunmaktadır.</Text>
        </View>
      </View>
    );

    return (
      <View style={{flex: 1, backgroundColor: '#f8fafc'}}>
        {/* Header */}
        <View style={styles.profileHeader}>
           <TouchableOpacity onPress={() => setActiveTab('profile')} style={styles.backBtnTransparent}>
              <Text style={{color:'white', fontSize:24}}>←</Text>
           </TouchableOpacity>
           <Text style={{color:'white', fontSize:18, fontWeight:'bold', marginTop:10}}>Premium Üyelik</Text>
        </View>

        <ScrollView contentContainerStyle={{padding: 20, paddingBottom: 50}}>
           {step === 1 ? renderPlanSelection() : renderPaymentForm()}
        </ScrollView>
      </View>
    );
  };
  // ---------------------------------------------------------
  // SPOR SALONU GİRİŞ EKRANI (QR KART) 🆔
  // ---------------------------------------------------------

  const GymAccessScreen = () => {
    // State Tanımları
    const [qrCode, setQrCode] = useState('https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=FlexoraMember123');
    const [remainingRights, setRemainingRights] = useState<number | null>(null); 
    const [entryLogs, setEntryLogs] = useState<any[]>([]); 
    const [refreshing, setRefreshing] = useState(false);
    const [userData, setUserData] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    // --- VERİLERİ DİNLEME VE BAŞLANGIÇ AYARLARI ---
    useEffect(() => {
        const user = auth().currentUser;
        if (!user) return;

        // 1. Kullanıcı Bilgilerini Çek (Users Koleksiyonundan)
        const unsubUser = firestore()
            .collection('Users') // DİKKAT: Büyük 'U' ile Users
            .doc(user.uid)
            .onSnapshot(async (doc) => {
                setLoading(false);
                if (doc.exists()) {
                    const data = doc.data();
                    setUserData(data);
                    
                    // Eğer hak bilgisi yoksa otomatik oluştur
                    if (data?.remainingRights === undefined) {
                        await firestore().collection('Users').doc(user.uid).set({
                            remainingRights: 12,
                            lastEntryDate: null
                        }, { merge: true });
                    } else {
                        setRemainingRights(data.remainingRights); 
                    }

                } else {
                    // Kullanıcı hiç yoksa oluştur
                    await firestore().collection('Users').doc(user.uid).set({
                        adSoyad: user.email?.split('@')[0] || 'Misafir',
                        email: user.email,
                        remainingRights: 12,
                        createdAt: new Date().toISOString()
                    });
                }
            });

        // 2. Geçmiş Kayıtlarını Çek (EntryLogs Koleksiyonundan)
        const unsubLogs = firestore()
            .collection('Users')
            .doc(user.uid)
            .collection('EntryLogs')
            .orderBy('date', 'desc')
            .limit(5)
            .onSnapshot(querySnapshot => {
                if (querySnapshot) {
                    const logs = querySnapshot.docs.map(doc => ({
                        id: doc.id,
                        ...doc.data()
                    }));
                    setEntryLogs(logs);
                }
            });

        return () => {
            unsubUser();
            unsubLogs();
        };
    }, []);

    // --- QR KOD YENİLEME ---
    const refreshQR = () => {
      setRefreshing(true);
      const randomCode = Math.random().toString(36).substring(7);
      setTimeout(() => {
        setQrCode(`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${randomCode}`);
        setRefreshing(false);
      }, 1000);
    };

    // --- TURNİKEYE OKUTMA FONKSİYONU (DÜZELTİLEN KISIM) ---
    const handleEntry = async () => {
      const user = auth().currentUser;
      
      // Hata Kontrolü: Hak null ise veya 0 ise işlem yapma
      if (remainingRights === null || remainingRights <= 0) {
         Alert.alert("⛔ Yetersiz Bakiye", "Giriş hakkınız bitmiş. Lütfen paket satın alın.");
         return;
      }

      try {
        const now = new Date();
        
        // 1. Hakkı Düş (Users koleksiyonu -> remainingRights alanı)
        await firestore().collection('Users').doc(user?.uid).update({
            remainingRights: firestore.FieldValue.increment(-1), // DÜZELTİLDİ: FieldValue.increment
            lastEntryDate: now.toISOString()
        });

        // 2. Log Ekle
        await firestore().collection('Users').doc(user?.uid).collection('EntryLogs').add({
            type: 'Turnike Girişi',
            location: 'Ana Kapı',
            date: now.toISOString()
        });

        Alert.alert("✅ Başarılı", "Turnike açıldı. İyi antrenmanlar!");
        
      } catch (error:any) {
        console.error(error);
        Alert.alert("Hata", "İşlem başarısız: " + error.message);
      }
    };

    // Tarih Formatlama
    const formatDate = (isoString: string) => {
        if(!isoString) return '';
        const d = new Date(isoString);
        return d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', hour: '2-digit', minute:'2-digit' });
    };

    return (
      <View style={{flex: 1, backgroundColor: '#1e293b'}}> 
        <ScrollView contentContainerStyle={{paddingBottom: 50}}>
            
            <View style={{paddingTop: 50, padding: 20, alignItems:'center', marginTop: 20}}>
              <Text style={{color:'white', fontSize:24, fontWeight:'bold'}}>Flexora Pass</Text>
              <Text style={{color:'#94a3b8', fontSize:14}}>Dijital Giriş Anahtarınız</Text>
            </View>

            {/* QR KART KUTUSU */}
            <View style={{
                backgroundColor: 'white', marginHorizontal: 30, marginTop:20, marginBottom:20, borderRadius: 24, padding: 30, alignItems: 'center',
                shadowColor: '#000', shadowOpacity: 0.5, shadowRadius: 20, elevation: 10
            }}>
                <View style={{flexDirection:'row', alignItems:'center', width:'100%', marginBottom: 20}}>
                    <View style={{width:50, height:50, backgroundColor:'#eff6ff', borderRadius:25, alignItems:'center', justifyContent:'center'}}>
                        <Text style={{fontSize:24}}>👤</Text>
                    </View>
                    <View style={{marginLeft: 15}}>
                        <Text style={{fontSize:18, fontWeight:'bold', color: COLORS.textDark}}>
                            {userData?.adSoyad || 'Üye'}
                        </Text>
                        <Text style={{color: (remainingRights || 0) > 0 ? COLORS.success : 'red', fontWeight:'bold', fontSize:12}}>
                            {(remainingRights || 0) > 0 ? '● GİRİŞ ONAYLI' : '● YETERSİZ HAK'}
                        </Text>
                    </View>
                </View>

                <View style={{borderWidth:1, borderColor:'#e2e8f0', padding:10, borderRadius:12}}>
                    <Image source={{uri: qrCode}} style={{width: 180, height: 180, opacity: refreshing ? 0.2 : 1}} />
                </View>

                <TouchableOpacity onPress={refreshQR} style={{marginTop:15}}>
                    <Text style={{color: COLORS.primary, fontWeight:'bold'}}>↻ QR Yenile</Text>
                </TouchableOpacity>
            </View>

            {/* TURNİKEYİ AÇ BUTONU */}
            <TouchableOpacity 
                onPress={handleEntry}
                disabled={loading || (remainingRights !== null && remainingRights <= 0)}
                style={{
                    backgroundColor: (remainingRights || 0) > 0 ? COLORS.primary : '#475569', 
                    marginHorizontal: 30, padding: 18, borderRadius: 16, 
                    flexDirection:'row', justifyContent:'center', alignItems:'center',
                    shadowColor: COLORS.primary, shadowOpacity: 0.5, shadowRadius: 10, elevation: 5
                }}
            >
                <Text style={{fontSize:24, marginRight:10}}>🚪</Text>
                <Text style={{color:'white', fontWeight:'bold', fontSize:18}}>
                    {loading ? 'Yükleniyor...' : ((remainingRights || 0) > 0 ? 'Turnikeyi Aç' : 'Hakkınız Bitti')}
                </Text>
            </TouchableOpacity>

            {/* KALAN HAK GÖSTERGESİ */}
            <View style={{flexDirection:'row', justifyContent:'center', marginVertical: 20}}>
                <View style={{alignItems:'center', backgroundColor:'rgba(255,255,255,0.1)', padding:15, borderRadius:16, width: 120}}>
                    <Text style={{color:'#94a3b8', fontSize:12}}>Kalan Giriş</Text>
                    <Text style={{color:'white', fontSize:32, fontWeight:'bold'}}>
                        {remainingRights ?? '-'}
                    </Text>
                </View>
            </View>

            {/* SON AKTİVİTELER LİSTESİ */}
            <View style={{paddingHorizontal: 30, marginTop: 10}}>
                <Text style={{color:'white', fontSize:16, fontWeight:'bold', marginBottom:10}}>Son Aktiviteler</Text>
                {entryLogs.length === 0 ? (
                    <Text style={{color:'#64748b', fontStyle:'italic'}}>Henüz giriş kaydı yok.</Text>
                ) : (
                    entryLogs.map((log) => (
                        <View key={log.id} style={{flexDirection:'row', alignItems:'center', backgroundColor:'rgba(255,255,255,0.05)', padding:12, borderRadius:12, marginBottom:8}}>
                            <Text style={{fontSize:16, marginRight:10}}>✅</Text>
                            <View>
                                <Text style={{color:'white', fontWeight:'600'}}>{log.type}</Text>
                                <Text style={{color:'#94a3b8', fontSize:12}}>{formatDate(log.date)}</Text>
                            </View>
                        </View>
                    ))
                )}
            </View>
        </ScrollView>
      </View>
    );
  };
  // --- ANA UYGULAMA İÇERİĞİ ---
  const MainApp = () => {
    
    // 1. ANA SAYFA TAB
  
    const HomeTab = () => {
      // Başlangıçta '-' koyuyoruz ki yüklendiği belli olsun
      const [rights, setRights] = useState<any>('-'); 

      useEffect(() => {
         const user = auth().currentUser;
         if (user) {
             // Ana sayfada da veriyi dinliyoruz (Canlı Takip)
             const unsub = firestore().collection('Users').doc(user.uid).onSnapshot(doc => {
                 if(doc.exists()) {
                     // Eğer veri varsa çek, yoksa 0 yaz
                     setRights(doc.data()?.remainingRights ?? 0);
                 }
             });
             return () => unsub();
         }
      }, []);

      return (
        <ScrollView contentContainerStyle={{paddingBottom: 100}} showsVerticalScrollIndicator={false}>
          
          {/* --- HEADER VE İSTATİSTİKLER --- */}
          <View style={styles.headerBlue}>
            <View style={styles.headerTopRow}>
              <View>
                <Text style={styles.headerWelcome}>Hoşgeldin,</Text>
                <Text style={styles.headerName}>Aslı Şimşek</Text>
                <Text style={styles.headerDate}>21 Aralık 2025</Text>
              </View>
              <TouchableOpacity style={styles.profileIcon} onPress={() => setActiveTab('profile')}>
                 <Text>👤</Text>
              </TouchableOpacity>
            </View>
  
            <View style={styles.statsContainer}>
              <View style={styles.statBox}>
                  <Text style={{fontSize: 20, marginBottom: 5}}>🔥</Text>
                  <Text style={styles.statNum}>380</Text>
                  <Text style={styles.statLabel}>kcal</Text>
              </View>
              
              {/* 👇 BURASI GÜNCELLENDİ: ARTIK KALAN HAKKI CANLI GÖSTERİYOR 👇 */}
              <View style={styles.statBox}>
                  <Text style={{fontSize: 20, marginBottom: 5}}>🚪</Text>
                  <Text style={[styles.statNum, {color: COLORS.primary}]}>{rights}</Text>
                  <Text style={styles.statLabel}>kalan hak</Text>
              </View>

              <View style={styles.statBox}>
                  <Text style={{fontSize: 20, marginBottom: 5}}>🏆</Text>
                  <Text style={styles.statNum}>12</Text>
                  <Text style={styles.statLabel}>gün</Text>
              </View>
            </View>
          </View>
  
          {/* --- BUGÜN KARTI --- */}
          <View style={styles.todayCard}>
            <View style={{flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start'}}>
               <View>
                  <Text style={{color: 'rgba(255,255,255,0.8)', fontSize: 12, marginBottom: 5}}>Günün Antrenmanı</Text>
                  <Text style={{color: 'white', fontSize: 20, fontWeight: 'bold'}}>Full Body Power</Text>
                  <Text style={{color: 'rgba(255,255,255,0.9)', fontSize: 13, marginTop: 5}}>⏱ 30 dk • Orta Seviye</Text>
               </View>
               <View style={{backgroundColor:'rgba(255,255,255,0.2)', borderRadius:20, padding:10}}>
                  <Text style={{fontSize:20}}>🏋️‍♀️</Text>
               </View>
            </View>
            
            <TouchableOpacity 
              style={styles.startWorkoutButton}
              onPress={() => setActiveTab('workoutView')}
            >
              <Text style={{color: COLORS.primary, fontWeight: 'bold'}}>Başla ▷</Text>
            </TouchableOpacity>
          </View>
  
          {/* --- HIZLI ERİŞİM GRİD MENÜSÜ --- */}
          <View style={styles.sectionContainer}>
            <Text style={styles.sectionTitle}>Hızlı Erişim</Text>
            <View style={styles.gridContainer}>
               
               <TouchableOpacity style={styles.gridCard} onPress={() => setActiveTab('programs')}>
                  <View style={[styles.exerciseIconBox, {backgroundColor: '#f3e8ff', marginBottom: 10}]}>
                    <Text style={{fontSize: 20, color:'#a855f7'}}>📋</Text>
                  </View>
                  <Text style={{fontWeight: 'bold', color: COLORS.textDark}}>Program</Text>
               </TouchableOpacity>
  
               <TouchableOpacity style={styles.gridCard} onPress={() => setActiveTab('nutrition')}>
                  <View style={[styles.exerciseIconBox, {backgroundColor: '#ffedd5', marginBottom: 10}]}>
                     <Text style={{fontSize: 20, color:'#f97316'}}>🍎</Text>
                  </View>
                  <Text style={{fontWeight: 'bold', color: COLORS.textDark}}>Beslenme</Text>
               </TouchableOpacity>
  
               <TouchableOpacity style={styles.gridCard} onPress={() => setActiveTab('progress')}>
                  <View style={[styles.exerciseIconBox, {backgroundColor: '#dbeafe', marginBottom: 10}]}>
                     <Text style={{fontSize: 20, color:'#3b82f6'}}>📈</Text>
                  </View>
                  <Text style={{fontWeight: 'bold', color: COLORS.textDark}}>İlerleme</Text>
               </TouchableOpacity>
               
               <TouchableOpacity 
                 style={[styles.gridCard, {backgroundColor: '#f0fdfa', borderColor: '#ccfbf1'}]}
                 onPress={() => setActiveTab('stretchingView')}
               >
                  <View style={[styles.exerciseIconBox, {backgroundColor: '#ccfbf1', marginBottom: 10}]}>
                     <Text style={{fontSize: 20, color:'#14b8a6'}}>🧘‍♀️</Text>
                  </View>
                  <Text style={{fontWeight: 'bold', color: '#0d9488'}}>Esneme</Text>
               </TouchableOpacity>
  
               <TouchableOpacity style={styles.gridCard} onPress={() => setActiveTab('ai')}>
                  <View style={[styles.exerciseIconBox, {backgroundColor: '#e0f2fe', marginBottom: 10}]}>
                     <Text style={{fontSize: 20, color:'#0ea5e9'}}>🤖</Text>
                  </View>
                  <Text style={{fontWeight: 'bold', color: COLORS.textDark}}>AI Koç</Text>
               </TouchableOpacity>
  
               <TouchableOpacity 
                  style={styles.gridCard}
                  onPress={() => setActiveTab('profile')} // <-- PROFİL EKRANINA YÖNLENDİRME
               >
                  <View style={[styles.exerciseIconBox, {backgroundColor: '#f1f5f9', marginBottom: 10}]}>
                     <Text style={{fontSize: 20, color:'#64748b'}}>⚙️</Text>
                  </View>
                  <Text style={{fontWeight: 'bold', color: COLORS.textDark}}>Ayarlar</Text>
               </TouchableOpacity>
  
            </View>
          </View>
        </ScrollView>
      );
    };
    // ---------------------------------------------------------
    // YENİ TASARIM: ANTRENMAN LİSTESİ EKRANI
    // ---------------------------------------------------------
   
    const WorkoutScreen = () => {
      // 1. Hareket Verileri (State içinde tutuyoruz ki güncelleyebilelim)
      const [exerciseList, setExerciseList] = useState([
        { 
          id: 1, 
          name: 'Squat', 
          sets: 'Set: 3x12', 
          tempo: 'Tempo: 2s aşağı / 1s yukarı', 
          cal: '45 kcal', 
          isDone: false, 
          imageColor: '#1e293b',
          desc: "Ayaklarını omuz genişliğinde aç. Sırtını dik tutarak, sanki bir sandalyeye oturuyormuş gibi kalçanı geriye doğru iterek çök. Dizlerinin ayak parmak uçlarını geçmemesine dikkat et."
        },
        { 
          id: 2, 
          name: 'Bench Press', 
          sets: 'Set: 3x10', 
          tempo: 'Tempo: 2s aşağı / 1s yukarı', 
          cal: '40 kcal', 
          isDone: false, 
          imageColor: '#d97706',
          desc: "Sırtüstü sehpaya uzan. Halteri omuz genişliğinden biraz daha geniş tut. Kontrollü bir şekilde göğsüne indir ve nefes vererek yukarı it."
        },
        { 
          id: 3, 
          name: 'Deadlift', 
          sets: 'Set: 3x8', 
          tempo: 'Tempo: 3s aşağı / 2s yukarı', 
          cal: '50 kcal', 
          isDone: false, 
          imageColor: '#57534e',
          desc: "Ayakların kalça genişliğinde olsun. Barı kaval kemiğine yakın tut. Kalçandan güç alarak doğrul, sırtının düz olduğundan emin ol." 
        },
        { 
          id: 4, 
          name: 'Plank', 
          sets: 'Set: 3x45sn', 
          tempo: 'Tempo: Sabit pozisyon', 
          cal: '25 kcal', 
          isDone: false, 
          imageColor: '#0f172a',
          desc: "Şınav pozisyonu al ama ellerin yerine dirseklerin üzerinde dur. Vücudun baştan topuğa kadar düz bir çizgi olmalı. Karın kaslarını sık." 
        },
        { 
          id: 5, 
          name: 'Leg Press', 
          sets: 'Set: 3x12', 
          tempo: 'Tempo: 2s aşağı / 1s yukarı', 
          cal: '40 kcal', 
          isDone: false, 
          imageColor: '#ca8a04',
          desc: "Makineye otur ve ayaklarını platforma yerleştir. Bacaklarınla platformu it, ancak dizlerini tamamen kilitleme. Yavaşça başlangıç pozisyonuna dön."
        },
      ]);

      // 2. Zamanlayıcı Durumu
      const [isRunning, setIsRunning] = useState(false);

      // --- FONKSİYONLAR ---

     
      const toggleExercise = (id: any) => {
        const updatedList = exerciseList.map((item: any) => 
          item.id === id ? { ...item, isDone: !item.isDone } : item
        );
        setExerciseList(updatedList);
      };

      // Başlat / Durdur fonksiyonu
      const toggleTimer = () => {
        setIsRunning(!isRunning);
        if (!isRunning) {
          Alert.alert("Başladı! ⏱️", "İyi antrenmanlar! Sayacı başlattım.");
        } else {
          Alert.alert("Duraklatıldı ⏸️", "Antrenman duraklatıldı.");
        }
      };

      // Tamamlanan hareket sayısını hesapla
      const completedCount = exerciseList.filter(e => e.isDone).length;
      const progressPercent = (completedCount / exerciseList.length) * 100;

      return (
        <View style={{flex: 1, backgroundColor: '#f1f5f9'}}>
          
          {/* HEADER */}
          <View style={styles.workoutHeader}>
            <TouchableOpacity style={styles.backBtnTransparent} onPress={() => setActiveTab('home')}>
              <Text style={{color:'white', fontSize:24}}>←</Text>
            </TouchableOpacity>
            
            <View style={{marginTop: 10}}>
               <Text style={styles.headerTitleLarge}>Antrenman Listesi</Text>
               <View style={{flexDirection:'row', alignItems:'center', marginTop:5}}>
                  <Text style={{color:'rgba(255,255,255,0.9)', marginRight: 15}}>🕒 45 dakika</Text>
                  <Text style={{color:'rgba(255,255,255,0.9)'}}>🔥 ~400 kcal</Text>
               </View>
            </View>
          </View>

          <ScrollView contentContainerStyle={{paddingBottom: 50}} showsVerticalScrollIndicator={false}>
            
            {/* İLERLEME KARTI */}
            <View style={styles.progressFloatingCard}>
               <View style={{flexDirection:'row', justifyContent:'space-between', marginBottom:10}}>
                  <Text style={{fontSize:16, fontWeight:'bold', color: COLORS.textDark}}>İlerleme</Text>
                  <Text style={{color:'#3b82f6', fontWeight:'600'}}>{completedCount}/{exerciseList.length} hareket</Text>
               </View>
               
               {/* Dinamik İlerleme Çubuğu */}
               <View style={styles.progressBarBg}>
                  <View style={[styles.progressBarFill, {width: `${progressPercent}%`, backgroundColor: '#1e293b'}]} />
               </View>

               {/* BAŞLAT / DURDUR BUTONU */}
               <TouchableOpacity 
                  style={[styles.blueFullBtn, isRunning && {backgroundColor: '#ef4444'}]} // Durdur ise kırmızı yap
                  onPress={toggleTimer}
               >
                  <Text style={{color:'white', fontWeight:'bold', fontSize:16}}>
                    {isRunning ? "⏹  Durdur" : "▷  Başlat"}
                  </Text>
               </TouchableOpacity>
            </View>

            {/* HAREKET LİSTESİ */}
            <View style={{paddingHorizontal: 20}}>
               <Text style={{fontSize:16, color: COLORS.textDark, marginBottom:15, marginLeft:5}}>Hareketler</Text>
               
               {exerciseList.map((item) => (
                 <View key={item.id} style={styles.exerciseDetailCard}>
                    
                    {/* Resim Kutusu */}
                    <View style={[styles.exerciseImgBox, {backgroundColor: item.imageColor}]}>
                       <Text style={{color:'white', fontSize:24}}>▶</Text>
                    </View>

                    {/* Detaylar */}
                    <View style={{flex: 1, paddingHorizontal: 12}}>
                       <View style={{flexDirection:'row', justifyContent:'space-between', alignItems:'flex-start'}}>
                          <Text style={styles.exName}>{item.name}</Text>
                          
                          {/* TIKLANABİLİR TİK İŞARETİ */}
                          <TouchableOpacity onPress={() => toggleExercise(item.id)}>
                             <View style={item.isDone ? styles.checkCircleDone : styles.checkCircleEmpty}>
                                {item.isDone && <Text style={{color:'white', fontSize:12}}>✓</Text>}
                             </View>
                          </TouchableOpacity>
                       </View>

                       <Text style={styles.exSets}>{item.sets}</Text>
                       <Text style={styles.exTempo}>{item.tempo}</Text>
                       <Text style={styles.exCal}>🔥 {item.cal}</Text>

                       {/* NASIL YAPILIR BUTONU */}
                       <TouchableOpacity 
                          style={styles.howToBtn} 
                          onPress={() => Alert.alert(`${item.name} Nasıl Yapılır?`, item.desc)}
                       >
                          <Text style={{fontSize:12, color:'#3b82f6'}}>ⓘ Nasıl Yapılır?</Text>
                       </TouchableOpacity>
                    </View>
                 </View>
               ))}
            </View>
          </ScrollView>
        </View>
      );
    };
    // 2. PROGRAMLAR TAB
    // ---------------------------------------------------------
  
    const ProgramsTab = () => {
      // Aktif olan programın ID'sini tutar (Başlangıçta 1 numara aktif olsun dedik)
      const [activeProgramId, setActiveProgramId] = useState<any>(1);

      const programsData = [
        { 
          id: 1, 
          title: 'Beginner 4 Hafta', 
          tag: 'Başlangıç', 
          desc: 'Temel hareketlerle güçlü bir başlangıç yap',
          duration: '4 hafta',
          freq: '3 gün/hafta',
          goal: 'Temel kuvvet',
          icon: '◎',
          color: '#22c55e', // Yeşil
          bgLight: '#dcfce7',
          details: [
            { week: 'Hafta 1', text: 'Temel hareketler — squat, push-up (dizden), plank, yürüyüş 20 dk' },
            { week: 'Hafta 2', text: 'Set/rep artışı (3x10), tempo kontrolü' },
            { week: 'Hafta 3', text: 'Hafif ağırlık ekleme ve interval yürüyüş' },
            { week: 'Hafta 4', text: 'Test günü — kondisyon ölçümü ve ilerleme değerlendirmesi' },
          ]
        },
        { 
          id: 2, 
          title: 'Kas Gelişimi', 
          tag: 'Orta', 
          desc: 'Kas kütlesi kazanmak için ideal program',
          duration: '8 hafta',
          freq: '4 gün/hafta',
          goal: 'Hipertrofi',
          icon: '📈',
          color: '#3b82f6', // Mavi
          bgLight: '#dbeafe',
          details: [
            { week: 'Hafta 1-4', text: 'Hipertrofi odaklı, yüksek hacim (4x12)' },
            { week: 'Hafta 5-8', text: 'Kuvvet odaklı, düşük tekrar yüksek ağırlık (5x5)' },
          ]
        },
        { 
          id: 3, 
          title: 'Yağ Yakma HIIT', 
          tag: 'İleri', 
          desc: 'Yoğun interval antrenmanlarla yağ yak',
          duration: '6 hafta',
          freq: '5 gün/hafta',
          goal: 'Kilo verme',
          icon: '⚡',
          color: '#f97316', // Turuncu
          bgLight: '#ffedd5',
          details: [
            { week: 'Program', text: 'Tabata stili: 20sn çalışma / 10sn dinlenme. Nabız takibi şart.' },
          ]
        },
      ];

      const handleToggleProgram = (id:any) => {
        if (activeProgramId === id) {
          // Zaten aktifse, durdurmak ister misin diye sor
          Alert.alert(
            "Programı Sonlandır", 
            "Bu programı takibi bırakmak istiyor musun?",
            [
              { text: "Vazgeç", style: "cancel" },
              { text: "Evet, Bitir", onPress: () => setActiveProgramId(null), style: 'destructive' }
            ]
          );
        } else {
          // Yeni programa geç
          setActiveProgramId(id);
          Alert.alert("Program Aktif! 🎯", "Yeni programına başladın. Başarılar!");
        }
      };

      return (
        <View style={{flex: 1, backgroundColor: '#f8fafc'}}>
          
          {/* MAVİ HEADER */}
          <View style={styles.programHeader}>
            <TouchableOpacity style={styles.backBtnTransparent} onPress={() => setActiveTab('home')}>
               <Text style={{color:'white', fontSize:24}}>←</Text>
            </TouchableOpacity>
            <View>
              <Text style={styles.headerTitleLarge}>Programlar</Text>
              <Text style={{color:'rgba(255,255,255,0.9)', fontSize:13, marginTop:5}}>
                Hedefine uygun programı seç ve düzenli takip et
              </Text>
            </View>
          </View>

          <ScrollView contentContainerStyle={{padding: 20, paddingBottom: 100}} showsVerticalScrollIndicator={false}>
             
             {programsData.map((item) => {
               const isActive = activeProgramId === item.id;

               return (
                 <View key={item.id} style={{marginBottom: 25}}>
                   {/* PROGRAM KARTI */}
                   <View style={styles.programCardLarge}>
                      <View style={{flexDirection:'row', justifyContent:'space-between', alignItems:'flex-start'}}>
                         <View style={{flexDirection:'row'}}>
                            <View style={[styles.progIconLarge, {backgroundColor: item.color}]}>
                               <Text style={{fontSize: 28, color:'white'}}>{item.icon}</Text>
                            </View>
                            <View style={{marginLeft: 15, flex: 1}}>
                               <Text style={styles.progTitleLarge}>{item.title}</Text>
                               <View style={styles.tagContainer}>
                                  <Text style={styles.tagTextNew}>{item.tag}</Text>
                               </View>
                               <Text style={styles.progDescNew}>{item.desc}</Text>
                            </View>
                         </View>
                         {isActive && <Text style={{fontSize: 24, color: '#22c55e'}}>✓</Text>}
                      </View>

                      {/* İstatistik Kutuları */}
                      <View style={styles.statsRowNew}>
                         <View style={styles.statBoxNew}>
                            <Text style={styles.sbLabel}>Süre</Text>
                            <Text style={styles.sbVal}>{item.duration}</Text>
                         </View>
                         <View style={styles.statBoxNew}>
                            <Text style={styles.sbLabel}>Sıklık</Text>
                            <Text style={styles.sbVal}>{item.freq}</Text>
                         </View>
                         <View style={styles.statBoxNew}>
                            <Text style={styles.sbLabel}>Hedef</Text>
                            <Text style={styles.sbVal}>{item.goal}</Text>
                         </View>
                      </View>

                      {/* Aksiyon Butonu */}
                      <TouchableOpacity 
                        style={[styles.actionBtn, isActive ? {backgroundColor: '#f1f5f9'} : {backgroundColor: '#3b82f6'}]}
                        onPress={() => handleToggleProgram(item.id)}
                      >
                         <Text style={{
                           color: isActive ? '#64748b' : 'white', 
                           fontWeight: 'bold', fontSize: 15
                         }}>
                            {isActive ? "Aktif Program" : "Programı Takip Et"}
                         </Text>
                      </TouchableOpacity>
                   </View>

                   {/* DETAY KARTI (Sadece Aktifse Görünür) */}
                   {isActive && (
                     <View style={[styles.detailCard, {backgroundColor: item.bgLight}]}>
                        <Text style={[styles.detailHeader, {color: item.color}]}>{item.title} Planı</Text>
                        
                        {item.details.map((detail, index) => (
                          <View key={index} style={{marginBottom: 10, flexDirection:'row'}}>
                             <Text style={{fontWeight:'bold', width: 60, color: '#1e293b'}}>{detail.week}:</Text>
                             <Text style={{flex:1, color:'#334155', lineHeight: 20}}>{detail.text}</Text>
                          </View>
                        ))}
                        
                        <Text style={{marginTop: 10, fontStyle:'italic', fontSize:12, color:'#64748b'}}>
                          Her hareket için video + form uyarısı mevcut
                        </Text>
                     </View>
                   )}
                 </View>
               );
             })}

          </ScrollView>
        </View>
      );
    };

    // 3. BESLENME TAB
    const NutritionTab = () => (
      <ScrollView contentContainerStyle={{padding: 20, paddingBottom: 100}} showsVerticalScrollIndicator={false}>
         <View style={{flexDirection:'row', alignItems:'center', marginBottom:20}}>
            <TouchableOpacity style={styles.backButton}><Text>←</Text></TouchableOpacity>
            <View>
              <Text style={styles.pageTitle}>Beslenme Planı</Text>
              <Text style={styles.pageSub}>Günlük kalori ve makro takibi</Text>
            </View>
         </View>

         {/* Kalori Kartı */}
         <View style={styles.calorieCard}>
            <View style={{flexDirection:'row', justifyContent:'space-between', alignItems:'center'}}>
              <View>
                <Text style={{color:'#64748b', fontSize:12}}>Günlük Hedef</Text>
                <Text style={{fontSize:24, fontWeight:'bold', color:COLORS.textDark}}>1800 kcal</Text>
              </View>
              <View style={styles.calCircle}><Text style={{fontSize:24, color:'#f97316'}}>🔥</Text></View>
            </View>

            <View style={{marginTop:20}}>
              <View style={{flexDirection:'row', justifyContent:'space-between'}}>
                <Text style={{fontSize:12}}>Tüketilen</Text>
                <Text style={{fontSize:12, color:'#3b82f6'}}>1350 kcal</Text>
              </View>
              <View style={[styles.progressBarBg, {height:10, marginVertical:5}]}>
                <View style={[styles.progressBarFill, {width:'75%', backgroundColor:'#0f172a'}]} />
              </View>
              <Text style={{fontSize:12, color:'#64748b'}}>Kalan: 450 kcal</Text>
            </View>

            <View style={styles.macrosRow}>
              <View style={{alignItems:'center'}}><Text style={styles.macroVal}>92g</Text><Text style={styles.macroLabel}>Protein</Text></View>
              <View style={{alignItems:'center'}}><Text style={styles.macroVal}>180g</Text><Text style={styles.macroLabel}>Karb</Text></View>
              <View style={{alignItems:'center'}}><Text style={styles.macroVal}>45g</Text><Text style={styles.macroLabel}>Yağ</Text></View>
            </View>
         </View>

         <Text style={[styles.sectionTitle, {marginTop:20}]}>Bugünün Öğünleri</Text>
         
         <View style={styles.mealCard}>
           <View style={styles.mealImg} /> 
           <View style={{flex:1, paddingHorizontal:10}}>
             <View style={{flexDirection:'row', justifyContent:'space-between'}}>
               <Text style={styles.mealTitle}>Yulaf Lapası & Muz</Text>
               <Text style={{color:'#f97316'}}>🔥 350</Text>
             </View>
             <Text style={styles.mealSub}>Kahvaltı</Text>
             <Text style={styles.mealProtein}>🥩 12g protein</Text>
           </View>
         </View>

         <View style={styles.mealCard}>
           <View style={styles.mealImg} /> 
           <View style={{flex:1, paddingHorizontal:10}}>
             <View style={{flexDirection:'row', justifyContent:'space-between'}}>
               <Text style={styles.mealTitle}>Tavuk Göğsü Salata</Text>
               <Text style={{color:'#f97316'}}>🔥 480</Text>
             </View>
             <Text style={styles.mealSub}>Öğle</Text>
             <Text style={styles.mealProtein}>🥩 42g protein</Text>
           </View>
         </View>

         <View style={styles.waterCard}>
           <View style={{flexDirection:'row', alignItems:'center', marginBottom:10}}>
             <View style={{width:30, height:30, backgroundColor:'#dbeafe', borderRadius:15, alignItems:'center', justifyContent:'center', marginRight:10}}><Text>💧</Text></View>
             <Text style={{fontWeight:'bold', fontSize:16}}>Su Takibi</Text>
             <Text style={{marginLeft:'auto', color:'#3b82f6'}}>6/8 bardak</Text>
           </View>
           <View style={styles.progressBarBg}>
              <View style={[styles.progressBarFill, {width:'75%', backgroundColor:'#3b82f6'}]} />
           </View>
           <Text style={{fontSize:12, color:'#64748b', marginTop:10}}>Günlük su hedefine yaklaşıyorsun! 💪</Text>
         </View>

      </ScrollView>
    );

    return (
      <View style={{flex: 1, backgroundColor: COLORS.background}}>
        {/* 1. TAM EKRAN MODLARI (Alt Menü GİZLİ) */}
        {/* Burası çalıştığında alt menü görünmez, tüm ekran kaplanır */}
        {activeTab === 'workoutView' && <WorkoutScreen />}
        {activeTab === 'stretchingView' && <StretchingScreen />}
        {activeTab === 'home' && <HomeTab />}
        {activeTab === 'programs' && <ProgramsTab />}
        {activeTab === 'nutrition' && <NutritionTab />}
        {activeTab === 'progress' && <ProgressTab />} 
        {activeTab === 'ai' && <AICoachTab />}
        {activeTab === 'profile' && <ProfileScreen />}
        {activeTab === 'subscription' && <SubscriptionScreen />}
        {activeTab === 'gymAccess' && <GymAccessScreen />}
        
        {/* ALT MENÜ */}
      <View style={styles.bottomNav}>
          <TouchableOpacity style={styles.navItem} onPress={() => setActiveTab('home')}>
              <Text style={{fontSize:20}}>🏠</Text>
              <Text style={[styles.navText, activeTab === 'home' && {color: COLORS.primary}]}>Ana Sayfa</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.navItem} onPress={() => setActiveTab('programs')}>
              <Text style={{fontSize:20}}>📋</Text>
              <Text style={[styles.navText, activeTab === 'programs' && {color: COLORS.primary}]}>Program</Text>
          </TouchableOpacity>

          {/* --- ORTA QR/GİRİŞ BUTONU --- */}
          <TouchableOpacity 
              style={{
                  top: -20, // Yukarı taşır (Floating Effect)
                  backgroundColor: COLORS.primary, 
                  width: 60, height: 60, borderRadius: 30, 
                  justifyContent:'center', alignItems:'center',
                  shadowColor: COLORS.primary, shadowOpacity: 0.4, shadowRadius: 10, elevation: 5
              }} 
              onPress={() => setActiveTab('gymAccess')}
          >
              {/* BURAYI DEĞİŞTİRDİK: 🆔 yerine 🚪 yaptık */}
              <Text style={{fontSize:30}}>🚪</Text> 
          </TouchableOpacity>

          <TouchableOpacity style={styles.navItem} onPress={() => setActiveTab('ai')}>
              <Text style={{fontSize:20}}>🤖</Text>
              <Text style={[styles.navText, activeTab === 'ai' && {color: COLORS.primary}]}>AI Koç</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.navItem} onPress={() => setActiveTab('profile')}>
              <Text style={{fontSize:20}}>👤</Text>
              <Text style={[styles.navText, activeTab === 'profile' && {color: COLORS.primary}]}>Profil</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <View style={{flex: 1}}>
      <StatusBar barStyle="dark-content" backgroundColor={currentScreen === 'home' ? COLORS.primary : 'white'} />
      {currentScreen === 'onboarding' && <OnboardingScreen />}
      {currentScreen === 'login' && <LoginScreen onLogin={() => setCurrentScreen('mainApp')} />}
      {currentScreen === 'mainApp' && <MainApp />}
    </View>
  );
};

// --- STİLLER ---
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: 'white' },
  
  // Onboarding
  skipButton: { alignSelf: 'flex-end', padding: 20 },
  skipText: { color: COLORS.textLight, fontWeight: '600' },
  onboardingContent: { flex: 1, alignItems: 'center', paddingHorizontal: 30, justifyContent: 'center' },
  onboardingImageBox: { width: width * 0.8, height: width * 0.8, borderRadius: 30, overflow: 'hidden', backgroundColor: '#e2e8f0', justifyContent:'center', alignItems:'center', marginBottom: 40, position:'relative' },
  blueIconBadge: { position:'absolute', bottom: 20, left: 20, backgroundColor: COLORS.secondary, width: 60, height: 60, borderRadius: 20, justifyContent:'center', alignItems:'center'},
  onboardingTitle: { fontSize: 24, fontWeight: 'bold', textAlign: 'center', color: COLORS.textDark, marginBottom: 15 },
  onboardingDesc: { fontSize: 16, color: COLORS.textLight, textAlign: 'center', lineHeight: 24 },
  dotsContainer: { flexDirection: 'row', marginTop: 30 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#cbd5e1', marginHorizontal: 4 },
  activeDot: { width: 24, backgroundColor: COLORS.primary },
  
  // Buttons & Inputs
  primaryButton: { backgroundColor: COLORS.primary, width: '90%', paddingVertical: 18, borderRadius: 16, alignItems: 'center', alignSelf: 'center', marginBottom: 30, shadowColor: COLORS.primary, shadowOpacity: 0.3, shadowRadius: 10, elevation: 5 },
  primaryButtonText: { color: 'white', fontSize: 16, fontWeight: 'bold' },
  loginContent: { flex: 1, padding: 30, justifyContent: 'center' },
  logoBox: { alignSelf: 'center', width: 80, height: 80, backgroundColor: COLORS.secondary, borderRadius: 25, justifyContent: 'center', alignItems: 'center', marginBottom: 20 },
  loginTitle: { fontSize: 22, fontWeight: 'bold', textAlign: 'center', color: COLORS.textDark },
  loginSubtitle: { fontSize: 14, color: COLORS.textLight, textAlign: 'center', marginBottom: 30 },
  inputContainer: { marginBottom: 20 },
  label: { fontSize: 14, fontWeight: '600', color: COLORS.textDark, marginBottom: 8 },
  input: { borderWidth: 1, borderColor: COLORS.borderColor, borderRadius: 12, padding: 15, fontSize: 16, color: COLORS.textDark },
  divider: { flexDirection: 'row', alignItems: 'center', marginVertical: 20 },
  line: { flex: 1, height: 1, backgroundColor: COLORS.borderColor },
  socialButton: { borderWidth: 1, borderColor: COLORS.borderColor, padding: 15, borderRadius: 12, alignItems: 'center', marginBottom: 15, flexDirection:'row', justifyContent:'center' },

  // Home Header
  headerBlue: { backgroundColor: COLORS.primary, padding: 20, paddingBottom: 60, borderBottomLeftRadius: 30, borderBottomRightRadius: 30, paddingTop: 40 },
  headerTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 },
  headerWelcome: { color: 'rgba(255,255,255,0.8)', fontSize: 14 },
  headerName: { color: 'white', fontSize: 20, fontWeight: 'bold', marginVertical: 2 },
  headerDate: { color: 'rgba(255,255,255,0.6)', fontSize: 12 },
  profileIcon: { width: 40, height: 40, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  
  statsContainer: { flexDirection: 'row', justifyContent: 'space-between', position: 'absolute', bottom: -40, left: 20, right: 20 },
  statBox: { backgroundColor: 'white', width: '30%', padding: 15, borderRadius: 16, alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 10, elevation: 3 },
  statNum: { fontSize: 18, fontWeight: 'bold', color: COLORS.textDark, marginTop: 5 },
  statLabel: { fontSize: 12, color: COLORS.textLight },
  whiteBold: {
    color: 'white',
    fontSize: 22,
    fontWeight: 'bold',
  },

  // Dashboard Cards
  todayCard: { backgroundColor: COLORS.primary, marginTop: 60, marginHorizontal: 20, borderRadius: 20, padding: 20, marginBottom: 20 },
  todayIconCircle: { width: 40, height: 40, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 20, alignItems:'center', justifyContent:'center' },
  progressBarBg: { width: '100%', height: 6, backgroundColor: 'rgba(255,255,255,0.3)', borderRadius: 3, marginTop: 5 },
  progressBarFill: { height: '100%', backgroundColor: 'white', borderRadius: 3 },
  startWorkoutButton: { backgroundColor: 'white', padding: 15, borderRadius: 12, alignItems: 'center', marginTop: 20 },

  sectionContainer: { paddingHorizontal: 20 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: COLORS.textDark, marginBottom: 15 },
  gridContainer: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  gridCard: { width: '48%', backgroundColor: 'white', padding: 15, borderRadius: 16, marginBottom: 15, borderWidth: 1, borderColor: '#f1f5f9' },
  gridIconBox: { width: 40, height: 40, borderRadius: 12, justifyContent:'center', alignItems:'center', marginBottom: 10 },
  gridTitle: { fontSize: 14, fontWeight: 'bold', color: COLORS.textDark },
  gridSub: { fontSize: 12, color: COLORS.textLight, marginTop: 2 },

  // Programs & Other Pages
  backButton: { width: 40, height: 40, backgroundColor: '#e2e8f0', borderRadius: 20, alignItems:'center', justifyContent:'center', marginRight: 15 },
  pageTitle: { fontSize: 24, fontWeight: 'bold', color: COLORS.textDark },
  pageSub: { color: COLORS.textLight, fontSize: 14 },
  programCard: { backgroundColor: 'white', borderRadius: 20, padding: 20, marginBottom: 20, borderWidth: 1, borderColor: '#f1f5f9' },
  progIcon: { width: 50, height: 50, borderRadius: 12, alignItems:'center', justifyContent:'center', marginBottom: 15 },
  progTitle: { fontSize: 18, fontWeight: 'bold', color: COLORS.textDark },
  tag: { backgroundColor: '#f1f5f9', alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6, marginVertical: 8 },
  tagText: { fontSize: 12, color: COLORS.textDark, fontWeight: '600' },
  progDesc: { color: COLORS.textLight, fontSize: 14, marginBottom: 15 },
  progStats: { flexDirection: 'row', justifyContent: 'space-between', backgroundColor: '#f8fafc', padding: 15, borderRadius: 12 },
  progStatItem: { alignItems: 'center' },
  psLabel: { fontSize: 12, color: COLORS.textLight },
  psVal: { fontSize: 14, fontWeight: 'bold', color: COLORS.textDark },
  activeProgBtn: { backgroundColor: '#f1f5f9', padding: 15, borderRadius: 12, alignItems:'center', marginTop: 15 },

  // Nutrition
  calorieCard: { backgroundColor: 'white', borderRadius: 20, padding: 20, shadowColor:'#000', shadowOpacity:0.05, shadowRadius:5, elevation:2 },
  calCircle: { width: 60, height: 60, borderRadius: 30, backgroundColor: '#ffedd5', alignItems:'center', justifyContent:'center' },
  macrosRow: { flexDirection: 'row', justifyContent: 'space-around', marginTop: 20, paddingTop: 20, borderTopWidth: 1, borderTopColor: '#f1f5f9' },
  macroVal: { fontSize: 18, fontWeight: 'bold', color: COLORS.textDark },
  macroLabel: { fontSize: 12, color: COLORS.textLight },
  mealCard: { flexDirection:'row', backgroundColor:'white', padding:10, borderRadius:16, marginBottom:10, borderWidth:1, borderColor:'#f1f5f9' },
  mealImg: { width: 60, height: 60, backgroundColor: '#cbd5e1', borderRadius: 12 },
  mealTitle: { fontSize: 16, fontWeight: '600', color: COLORS.textDark },
  mealSub: { fontSize: 12, color: COLORS.textLight },
  mealProtein: { fontSize: 12, color: '#e11d48', marginTop: 5 },
  waterCard: { backgroundColor: 'white', borderRadius: 20, padding: 20, marginTop: 20, borderWidth:1, borderColor:'#f1f5f9' },

  // Bottom Nav
  bottomNav: { flexDirection: 'row', justifyContent: 'space-around', paddingVertical: 15, backgroundColor: 'white', borderTopWidth: 1, borderTopColor: '#f1f5f9', position: 'absolute', bottom: 0, width: '100%' },
  navItem: { alignItems: 'center' },
  navText: { fontSize: 10, color: '#94a3b8', marginTop: 4 },
  // --- EKSİK OLAN STİLLER (Bunları mevcut styles listesine ekle) ---
headerBlueSimple: {
    backgroundColor: COLORS.primary, paddingTop: 50, paddingBottom: 20, paddingHorizontal: 20,
    flexDirection: 'row', alignItems: 'center'
    },
    headerTitleSimple: { color: 'white', fontSize: 20, fontWeight: 'bold', marginLeft: 10 },
  backBtn: { width: 40, height: 40, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
  workoutInfoCard: {
    backgroundColor: 'white', padding: 20, borderRadius: 20, marginBottom: 25,
    shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 10, elevation: 3
  },
  exerciseCard: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: 'white', padding: 15, borderRadius: 16, marginBottom: 15,
    borderWidth: 1, borderColor: '#f1f5f9'
  },
  stretchingCard: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: 'white', padding: 15, borderRadius: 16, marginBottom: 15,
    borderWidth: 1, borderColor: COLORS.success, shadowColor: COLORS.success, shadowOpacity: 0.05, shadowRadius: 5, elevation: 2
  },
  exerciseIconBox: {
    width: 50, height: 50, backgroundColor: '#dbeafe', borderRadius: 12, justifyContent: 'center', alignItems: 'center'
  },
  exerciseName: { fontSize: 16, fontWeight: 'bold', color: COLORS.textDark },
  exerciseDetails: { color: COLORS.textLight, marginTop: 2 },
  checkBtn: { width: 30, height: 30, borderRadius: 15, borderWidth: 2, borderColor: '#e2e8f0', alignItems:'center', justifyContent:'center'},
  finishWorkoutBtn: {
    backgroundColor: COLORS.primary, padding: 18, borderRadius: 16, alignItems: 'center', marginTop: 10,
    shadowColor: COLORS.primary, shadowOpacity: 0.3, shadowRadius: 10, elevation: 5
  },
  



  // 1. AI KOÇ EKRANI STİLLERİ
  aiHeader: {
    backgroundColor: '#3b82f6',
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
  },
  
  aiIconBox: {
    width: 45,
    height: 45,
    backgroundColor: '#60a5fa',
    borderRadius: 22.5,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  aiTitle: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  aiSubtitle: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 13,
  },
  contextBox: {
    backgroundColor: '#fff1f2', // Pembe zemin
    padding: 15,
    borderRadius: 12,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#fecdd3',
  },
  aiMessageBubble: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 16,
    borderTopLeftRadius: 4,
    marginBottom: 15,
    maxWidth: '85%',
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    elevation: 1,
  },
  userMessageBubble: {
    backgroundColor: '#3b82f6', // Mavi
    padding: 15,
    borderRadius: 16,
    borderTopRightRadius: 4,
    marginBottom: 15,
    maxWidth: '80%',
    alignSelf: 'flex-end',
    elevation: 1,
  },
  messageText: {
    color: '#334155',
    fontSize: 15,
    lineHeight: 22,
  },
  userMessageText: {
    color: 'white',
    fontSize: 15,
    lineHeight: 22,
  },
  timeText: {
    fontSize: 10,
    marginTop: 5,
    alignSelf: 'flex-end',
  },
  bottomContainer: {
    backgroundColor: 'white',
    paddingVertical: 10,
    paddingBottom: 80, // Alt menü payı
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
  },
  chip: {
    borderWidth: 1,
    borderColor: '#3b82f6',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 10,
    backgroundColor: 'white',
  },
  chipText: {
    color: '#3b82f6',
    fontSize: 13,
    fontWeight: '600',
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    marginTop: 5,
  },
  newInput: {
    flex: 1,
    backgroundColor: '#f1f5f9',
    borderRadius: 25,
    paddingHorizontal: 20,
    paddingVertical: 12,
    color: '#1e293b',
  },
  sendBtn: {
    width: 45,
    height: 45,
    backgroundColor: '#3b82f6',
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 10,
  },

  // 2. İLERLEME (PROGRESS) EKRANI STİLLERİ
  progressBody: {
    backgroundColor: '#f8fafc',
    flex: 1,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    padding: 20,
    marginTop: 20,
  },
  backBtnLight: {
    width: 40,
    height: 40,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  statCardNew: {
    backgroundColor: 'white',
    width: '31%',
    padding: 15,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 3,
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  statValNew: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1e293b',
  },
  statLabelNew: {
    fontSize: 10,
    color: '#64748b',
  },
  greenGoalCard: {
    backgroundColor: '#ecfdf5',
    padding: 20,
    borderRadius: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#d1fae5',
  },
  chartCard: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowRadius: 5,
    elevation: 2,
  },
  chartTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 15,
  },
  lineChartContainer: {
    flexDirection: 'row',
    height: 120,
    marginTop: 10,
  },
  axisText: {
    fontSize: 10,
    color: '#94a3b8',
  },
  chartDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#3b82f6',
    borderWidth: 2,
    borderColor: 'white',
    zIndex: 10,
  },
  badgeBox: {
    width: '48%',
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 16,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  badgeTitle: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#1e293b',
    marginTop: 5,
  },
  badgeSub: {
    fontSize: 11,
    color: '#64748b',
    marginTop: 2,
  },
  bar: {
    width: 12,
    backgroundColor: '#fb923c',
    borderRadius: 6,
    marginBottom: 5,
  },
  // Input ve Buton Stilleri (Hata aldığın yerler)
  chatInputSection: {
    flexDirection: 'row',
    padding: 15,
    backgroundColor: 'white',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
    position: 'absolute', // Inputu en alta sabitlemek için
    bottom: 0,
    width: '100%',
  },
  chatInput: {
    flex: 1,
    backgroundColor: '#f8fafc',
    padding: 12,
    borderRadius: 25,
    marginRight: 10,
    color: '#0f172a',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  sendButton: {
    backgroundColor: '#3b82f6',
    width: 45,
    height: 45,
    borderRadius: 22.5,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 2,
  },
  // --- İLERLEME SAYFASI İÇİN EKSİK STİLLER ---
  progressStatCard: {
    backgroundColor: 'white',
    padding: 10,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    width: '30%',
    borderWidth: 1,
    borderColor: '#f1f5f9',
    elevation: 2,
    height: 80
  },
  weeklyGoalCard: {
    backgroundColor: '#f0fdf4',
    padding: 20,
    borderRadius: 20,
    marginTop: 20,
    borderWidth: 1,
    borderColor: '#dcfce7'
  },
  // --- YENİ ANTRENMAN SAYFASI STİLLERİ ---
  workoutHeader: {
    backgroundColor: '#3b82f6',
    height: 200, // Header yüksekliği
    padding: 20,
    paddingTop: 50,
  },
  backBtnTransparent: {
    width: 40, height: 40,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 20,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 10
  },
  headerTitleLarge: {
    color: 'white', fontSize: 22, fontWeight: 'bold'
  },
  
  // İlerleme Kartı (Header üstüne biner)
  progressFloatingCard: {
    backgroundColor: 'white',
    marginHorizontal: 20,
    marginTop: -40, // Yukarı kaydırarak header'ın üstüne bindiriyoruz
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 10, elevation: 5
  },
  blueFullBtn: {
    backgroundColor: '#3b82f6',
    borderRadius: 12,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 20
  },
  
  // Detaylı Hareket Kartı
  exerciseDetailCard: {
    backgroundColor: 'white',
    flexDirection: 'row',
    padding: 15,
    borderRadius: 16,
    marginBottom: 15,
    shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 5, elevation: 2
  },
  exerciseImgBox: {
    width: 80, height: 80,
    borderRadius: 12,
    alignItems: 'center', justifyContent: 'center',
  },
  exName: { fontSize: 16, fontWeight: 'bold', color: '#1e293b', marginBottom: 2 },
  exSets: { fontSize: 13, color: '#334155', marginBottom: 2 },
  exTempo: { fontSize: 11, color: '#64748b', marginBottom: 5 },
  exCal: { fontSize: 12, color: '#f59e0b', fontWeight: '600', marginBottom: 8 },
  
  howToBtn: {
    borderWidth: 1, borderColor: '#bfdbfe',
    borderRadius: 8, paddingVertical: 4, paddingHorizontal: 10,
    alignSelf: 'flex-start'
  },
  
  // Check İkonları
  checkCircleDone: {
    width: 24, height: 24, borderRadius: 12,
    backgroundColor: '#22c55e', // Yeşil
    alignItems: 'center', justifyContent: 'center'
  },
  checkCircleEmpty: {
    width: 24, height: 24, borderRadius: 12,
    borderWidth: 2, borderColor: '#cbd5e1', // Gri Çerçeve
  },
  // --- PROGRAMLAR SEKMESİ STİLLERİ ---
  programHeader: {
    backgroundColor: '#3b82f6',
    padding: 20, paddingTop: 50, paddingBottom: 30,
  },
  programCardLarge: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 20,
    shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8, elevation: 3,
    zIndex: 2 // Detay kartının üstünde dursun
  },
  progIconLarge: {
    width: 60, height: 60, borderRadius: 16,
    justifyContent: 'center', alignItems: 'center'
  },
  progTitleLarge: {
    fontSize: 18, fontWeight: 'bold', color: '#1e293b', marginBottom: 5
  },
  tagContainer: {
    backgroundColor: '#f1f5f9', alignSelf: 'flex-start',
    paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6, marginBottom: 8
  },
  tagTextNew: { fontSize: 12, fontWeight: '600', color: '#475569' },
  progDescNew: { fontSize: 14, color: '#64748b', lineHeight: 20, marginBottom: 5 },
  
  // İstatistik Kutucukları
  statsRowNew: {
    flexDirection: 'row', justifyContent: 'space-between',
    marginTop: 15, marginBottom: 20
  },
  statBoxNew: {
    width: '31%', backgroundColor: '#f8fafc', 
    padding: 10, borderRadius: 12, alignItems: 'center'
  },
  sbLabel: { fontSize: 11, color: '#94a3b8', marginBottom: 2 },
  sbVal: { fontSize: 13, fontWeight: 'bold', color: '#334155', textAlign:'center' },

  actionBtn: {
    paddingVertical: 14, borderRadius: 12, alignItems: 'center'
  },

  // Detay Kartı (Yeşil/Mavi Plan Kutusu)
  detailCard: {
    marginTop: -15, // Kartın altına girmiş gibi dursun diye yukarı çekiyoruz
    padding: 20, paddingTop: 30,
    borderBottomLeftRadius: 20, borderBottomRightRadius: 20,
    zIndex: 1
  },
  detailHeader: { fontSize: 16, fontWeight: 'bold', marginBottom: 15 },
  // --- PROFİL EKRANI STİLLERİ ---
  profileHeader: {
    backgroundColor: '#3b82f6',
    paddingBottom: 60, // İstatistik kartı için pay
    paddingTop: 50,
    borderBottomLeftRadius: 30, borderBottomRightRadius: 30,
    alignItems: 'center'
  },
  avatarCircle: {
    width: 100, height: 100, backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 50, alignItems:'center', justifyContent:'center',
    borderWidth: 4, borderColor: 'rgba(255,255,255,0.3)', marginBottom: 15
  },
  profileName: { color: 'white', fontSize: 22, fontWeight: 'bold' },
  profileEmail: { color: 'rgba(255,255,255,0.8)', fontSize: 14, marginBottom: 10 },
  premiumBadge: {
    backgroundColor: '#facc15', paddingHorizontal: 15, paddingVertical: 6,
    borderRadius: 20, marginTop: 5
  },
  statsFloatingCard: {
    backgroundColor: 'white', flexDirection: 'row', justifyContent: 'space-between',
    marginHorizontal: 20, marginTop: -40, marginBottom: 20,
    padding: 20, borderRadius: 20,
    shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 10, elevation: 5
  },
  statItem: { alignItems: 'center' },
  statVal: { fontSize: 18, fontWeight: 'bold', color: '#1e293b' },
  
  
  // Menü Tasarımları
  sectionHeader: {
    fontSize: 16, color: '#475569', marginBottom: 10, marginTop: 15, marginLeft: 5
  },
  menuCard: {
    backgroundColor: 'white', borderRadius: 16, padding: 5,
    borderWidth: 1, borderColor: '#f1f5f9'
  },
  menuItem: {
    flexDirection: 'row', alignItems: 'center', padding: 15
  },
  menuIconBox: {
    width: 40, height: 40, backgroundColor: '#f1f5f9', borderRadius: 20,
    alignItems: 'center', justifyContent: 'center'
  },
  menuTitle: { fontSize: 15, fontWeight: 'bold', color: '#1e293b' },
  menuSub: { fontSize: 12, color: '#64748b', marginTop: 2 },
  
  
  // Switch (Açma Kapama Tuşu)
  switchTrack: {
    width: 50, height: 28, borderRadius: 15, padding: 2, justifyContent: 'center'
  },
  switchThumb: {
    width: 24, height: 24, backgroundColor: 'white', borderRadius: 12,
    shadowColor: '#000', shadowOpacity: 0.1, elevation: 2
  },
  
  logoutBtn: {
    backgroundColor: '#fef2f2', borderWidth: 1, borderColor: '#fee2e2',
    padding: 15, borderRadius: 12, alignItems: 'center', marginTop: 20
  },
  // --- EKSİK PROFİL STİLLERİ (Bunları en alta ekle) ---
  subPageTitle: {
    fontSize: 20, fontWeight: 'bold', color: '#1e293b', marginBottom: 20
  },
  saveBtn: {
    backgroundColor: '#3b82f6', padding: 16, borderRadius: 12, alignItems: 'center', marginTop: 30,
    shadowColor: '#3b82f6', shadowOpacity: 0.3, shadowRadius: 10, elevation: 5
  },
  switchRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12
  },
  // --- ABONELİK SAYFASI STİLLERİ ---
  planCard: {
    backgroundColor: 'white', padding: 20, borderRadius: 16, marginBottom: 15,
    borderWidth: 1, borderColor: '#e2e8f0', position: 'relative',
    shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 5, elevation: 2
  },
  badgeContainer: {
    position: 'absolute', top: -10, right: 20, backgroundColor: '#f59e0b',
    paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10
  },
  badgeText: { color: 'white', fontSize: 10, fontWeight: 'bold' },
  radioUnselected: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: '#cbd5e1' },
  radioSelected: { width: 20, height: 20, borderRadius: 10, borderWidth: 6, borderColor: COLORS.primary },
  payBtn: {
    backgroundColor: COLORS.primary, padding: 18, borderRadius: 16, alignItems: 'center', marginTop: 10,
    shadowColor: COLORS.primary, shadowOpacity: 0.3, shadowRadius: 10, elevation: 5
  },
  payBtnText: { color: 'white', fontWeight: 'bold', fontSize: 16 },
  
  // Kredi Kartı Görseli
  creditCard: {
    backgroundColor: '#1e293b', borderRadius: 16, padding: 20, marginBottom: 20,
    height: 180, justifyContent: 'space-between',
    shadowColor: '#000', shadowOpacity: 0.3, shadowRadius: 10, elevation: 8
  },
 
 
});

export default App;           