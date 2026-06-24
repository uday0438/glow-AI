import React, { useState, useEffect } from "react";
import Lenis from "lenis";
import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { AiQuiz } from "./components/AiQuiz";
import { SalonProfile } from "./components/SalonProfile";
import { BookingFlow } from "./components/BookingFlow";
import { Wishlist } from "./components/Wishlist";
import { AiChat } from "./components/AiChat";
import { SalonMap } from "./components/SalonMap";
import { LoadingScreen } from "./components/LoadingScreen";
import { HairstyleSimulator } from "./components/HairstyleSimulator";
import { PricePredictor } from "./components/PricePredictor";
import { FAQ } from "./components/FAQ";
import { AboutGlowAI } from "./components/AboutGlowAI";
import { ViewState } from "./types";
import { SALONS, TRENDING_SEARCHES } from "./data";
import { motion, AnimatePresence } from "motion/react";
import { ArrowUpRight, TrendingUp, Heart, Sparkles, Compass, Wand2 } from "lucide-react";
import { simulatedAuth, simulatedFirestore } from "./lib/firebase";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15,
      delayChildren: 0.1,
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 50, scale: 0.95 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      type: "spring",
      stiffness: 80,
      damping: 15,
      mass: 1,
    }
  }
};

export default function App() {
  const [view, setView] = useState<ViewState>("home");
  const [selectedSalonId, setSelectedSalonId] = useState<string>("s1");
  const [salons, setSalons] = useState<any[]>(SALONS);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  // Geolocation and custom toast state variables
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  useEffect(() => {
    if (typeof window !== "undefined" && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        },
        () => {
          // Central Bangalore default
          setUserLocation({ lat: 12.9716, lng: 77.5946 });
        }
      );
    }
  }, []);

  const getDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371; // km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return (R * c).toFixed(1);
  };

  const getWaitTime = (salon: any) => {
    const stylists = salon.stylists || [];
    if (stylists.length === 0) return 15;
    const totalRemaining = stylists.reduce((sum: number, st: any) => sum + (st.slots || 0), 0);
    const totalPossible = stylists.length * 5;
    const occupied = Math.max(0, totalPossible - totalRemaining);
    return (occupied * 10) + 15;
  };

  const handleQuickBook = (salonId: string) => {
    setSelectedSalonId(salonId);
    let prefService = localStorage.getItem("glow_default_service");
    let prefStylist = localStorage.getItem("glow_default_stylist");
    
    if (!prefService || !prefStylist) {
      const s = salons.find(x => x.id === salonId) || salons[0];
      prefService = s.services[0]?.name || "Consultation";
      prefStylist = "Any Available Stylist";
      localStorage.setItem("glow_default_service", prefService);
      localStorage.setItem("glow_default_stylist", prefStylist);
      triggerToast(`Quick Book: Preferences prefilled with default: ${prefService}`);
    } else {
      triggerToast(`Quick booking with saved preferences: ${prefService}`);
    }
    setView("booking");
  };

  const handleBookTrendLook = (salonId: string, serviceName: string) => {
    setSelectedSalonId(salonId);
    localStorage.setItem("glow_default_service", serviceName);
    localStorage.setItem("glow_default_stylist", "Any Available Stylist");
    triggerToast(`Booking trend look: ${serviceName}`);
    setView("booking");
  };


  // Firebase Auth and user synchronization state variables
  const [currentUser, setCurrentUser] = useState<any>(simulatedAuth.getCurrentUser());
  const [showSignInModal, setShowSignInModal] = useState(false);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginName, setLoginName] = useState("");
  const [authMode, setAuthMode] = useState<"signin" | "signup">("signin");
  const [loginPassword, setLoginPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(false);
  
  // Weekly style trends state
  const [trends, setTrends] = useState<any[]>([]);
  const [showQuickMatchOnly, setShowQuickMatchOnly] = useState(false);

  // Initialize wishlist state
  const [wishlist, setWishlist] = useState<string[]>([]);
  
  // Initialize bookings state
  const [bookings, setBookings] = useState<any[]>([]);

  // Fetch salons from backend
  useEffect(() => {
    fetch("/api/salons")
      .then(res => {
        if (!res.ok) throw new Error("Failed to fetch salons");
        return res.json();
      })
      .then(data => {
        if (data && Array.isArray(data) && data.length > 0) {
          setSalons(data);
        }
      })
      .catch(err => console.error("Could not fetch salons from backend, using static fallback:", err));
  }, []);

  // Fetch weekly Gemini social beauty predictions
  useEffect(() => {
    fetch("/api/predictions")
      .then(res => res.json())
      .then(data => {
        if (data && data.trends) {
          setTrends(data.trends);
        }
      })
      .catch(err => console.error("Could not load Weekly Style Predictions:", err));
  }, []);

  // Load cloud data on Auth state changes or default to localStorage
  useEffect(() => {
    const loadUserData = async () => {
      if (currentUser) {
        const cloudW = await simulatedFirestore.getWishlist(currentUser.uid);
        const cloudB = await simulatedFirestore.getBookings(currentUser.uid);
        setWishlist(cloudW);
        setBookings(cloudB);
      } else {
        try {
          setWishlist(JSON.parse(localStorage.getItem("glow_wishlist") || "[]"));
          setBookings(JSON.parse(localStorage.getItem("glow_bookings") || "[]"));
        } catch {
          setWishlist([]);
          setBookings([]);
        }
      }
    };
    loadUserData();
  }, [currentUser]);

  // Synchronize Wishlist changes (Cloud Firestore if authenticated, else LocalStorage)
  useEffect(() => {
    if (currentUser) {
      simulatedFirestore.syncWishlist(currentUser.uid, wishlist);
    } else {
      localStorage.setItem("glow_wishlist", JSON.stringify(wishlist));
    }
  }, [wishlist, currentUser]);

  // Synchronize Bookings changes (Cloud Firestore if authenticated, else LocalStorage)
  useEffect(() => {
    if (currentUser) {
      simulatedFirestore.syncBookings(currentUser.uid, bookings);
    } else {
      localStorage.setItem("glow_bookings", JSON.stringify(bookings));
    }
  }, [bookings, currentUser]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    
    if (!loginEmail || !loginPassword) {
      setAuthError("Please fill in all fields.");
      return;
    }

    if (authMode === "signup") {
      if (!loginName) {
        setAuthError("Please enter your name.");
        return;
      }
      if (loginPassword !== confirmPassword) {
        setAuthError("Passwords do not match.");
        return;
      }
    }

    setIsAuthLoading(true);
    try {
      let user;
      if (authMode === "signin") {
        user = await simulatedAuth.signIn(loginEmail, loginPassword);
        triggerToast(`Authenticated as ${user.displayName}. Profile synced.`);
      } else {
        user = await simulatedAuth.signUp(loginName, loginEmail, loginPassword);
        triggerToast(`Account created for ${user.displayName}. Profile synced.`);
      }
      setCurrentUser(user);
      setShowSignInModal(false);
      setLoginEmail("");
      setLoginName("");
      setLoginPassword("");
      setConfirmPassword("");
    } catch (err: any) {
      console.error("Auth error:", err);
      setAuthError(err.message || "An error occurred during authentication.");
    } finally {
      setIsAuthLoading(false);
    }
  };

  const handleSignOut = () => {
    simulatedAuth.signOut();
    setCurrentUser(null);
    triggerToast("Logged out of Cloud Account.");
  };

  useEffect(() => {
    if (!isLoading) {
      const params = new URLSearchParams(window.location.search);
      const salonIdParam = params.get("salon");
      if (salonIdParam && salons.some(s => s.id === salonIdParam)) {
        setSelectedSalonId(salonIdParam);
        setView("salon_profile");
      }
    }
  }, [isLoading, salons]);

  useEffect(() => {
    // Only init Lenis after loading is done to not clash early with overflow:hidden
    if (isLoading) return;
    
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: "vertical",
      gestureOrientation: "vertical",
      smoothWheel: true,
      touchMultiplier: 2,
    });

    function raf(time: number) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }

    requestAnimationFrame(raf);

    return () => {
      lenis.destroy();
    };
  }, [isLoading]);

  const toggleWishlist = (id: string) => {
    setWishlist(prev => {
      const isAdding = !prev.includes(id);
      const salon = salons.find(s => s.id === id);
      if (isAdding) {
        triggerToast(`Added ${salon?.name || "salon"} to favorites!`);
      } else {
        triggerToast(`Removed ${salon?.name || "salon"} from favorites.`);
      }
      return isAdding ? [...prev, id] : prev.filter(item => item !== id);
    });
  };

  return (
    <div className="min-h-screen bg-luxury-black text-white font-sans selection:bg-gold-500/30 selection:text-gold-200 overflow-x-hidden">
      <LoadingScreen onComplete={() => setIsLoading(false)} />
      {!isLoading && (
        <Header 
          setView={setView} 
          currentUser={currentUser}
          onSignInClick={() => { setAuthMode("signin"); setAuthError(null); setShowSignInModal(true); }}
          onSignOut={handleSignOut}
          view={view}
        />
      )}
      
      {!isLoading && (
        <main className="pb-24 md:pb-0">
          <AnimatePresence mode="wait">
            {view === "home" && (
              <motion.div 
                key="home"
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }} 
                exit={{ opacity: 0, y: -20 }}
              >
                <Hero setView={setView} />
                
                {/* Trend Dashboard & Recommendations */}
                <section id="explore" className="py-24 px-4 md:px-[96px] max-w-none">
                  {/* Popular Services Section */}
                  <div className="mb-24">
                    <div className="space-y-3 mb-10">
                      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gold-500/10 border border-gold-500/20 text-gold-300 text-xs font-semibold uppercase tracking-wider">
                        <span>What are you looking for?</span>
                      </div>
                      <h2 className="text-3xl md:text-5xl font-display font-semibold text-white">Popular Services</h2>
                      <p className="text-zinc-400 text-sm md:text-base max-w-2xl font-light leading-relaxed">
                        From quick blow-dries to full bridal packages — find it all on <span className="text-gold-400 font-semibold tracking-wide">Glow AI</span>
                      </p>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                      {[
                        { name: "Haircut & Style", count: 148, emoji: "💇‍♀️" },
                        { name: "Bridal Makeup", count: 64, emoji: "💄" },
                        { name: "Facial & Skin", count: 112, emoji: "🧴" },
                        { name: "Nail Art", count: 89, emoji: "💅" },
                        { name: "Hair Spa", count: 76, emoji: "🧖‍♀️" },
                        { name: "Massage & Spa", count: 52, emoji: "💆‍♀️" },
                        { name: "Hair Colour", count: 130, emoji: "🎨" },
                        { name: "Waxing & Threading", count: 160, emoji: "✨" },
                      ].map((cat) => (
                        <motion.div
                          key={cat.name}
                          whileHover={{ y: -6, scale: 1.02, borderColor: "rgba(234,179,8,0.4)" }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => {
                            if (selectedCategory === cat.name) {
                              setSelectedCategory(null);
                            } else {
                              setSelectedCategory(cat.name);
                            }
                          }}
                          className={`glass-panel p-6 rounded-3xl border cursor-pointer transition-all duration-300 relative overflow-hidden group ${
                            selectedCategory === cat.name 
                              ? 'border-gold-500 bg-gold-500/10 shadow-[0_0_25px_rgba(234,179,8,0.2)]' 
                              : 'border-white/5 bg-zinc-900/30 hover:border-gold-500/30'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-4">
                            <span className="text-3xl filter drop-shadow-[0_2px_8px_rgba(0,0,0,0.5)] group-hover:scale-110 transition-transform duration-300">{cat.emoji}</span>
                            {selectedCategory === cat.name && (
                              <span className="w-2.5 h-2.5 rounded-full bg-gold-400 animate-pulse shadow-[0_0_10px_rgba(234,179,8,1)]" />
                            )}
                          </div>
                          <h4 className="text-base font-semibold text-white group-hover:text-gold-300 transition-colors">{cat.name}</h4>
                          <p className="text-[11px] text-zinc-500 font-semibold tracking-wider uppercase mt-1.5">{cat.count} salons</p>
                        </motion.div>
                      ))}
                    </div>
                  </div>

                  {/* How Glow AI Works Section */}
                  <div className="mb-24 py-12 border-t border-white/5">
                    <div className="text-center space-y-3 mb-16">
                      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gold-500/10 border border-gold-500/20 text-gold-300 text-xs font-semibold uppercase tracking-wider">
                        <span>Simple as 1-2-3</span>
                      </div>
                      <h2 className="text-3xl md:text-5xl font-display font-semibold text-white">How Glow AI Works</h2>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                      {[
                        {
                          step: "1",
                          emoji: "🔍",
                          title: "Search & Discover",
                          desc: "Browse salons by area, service or rating. Filter to find your perfect match."
                        },
                        {
                          step: "2",
                          emoji: "🗓️",
                          title: "Pick a Slot",
                          desc: "See real-time availability and choose a time that works for you."
                        },
                        {
                          step: "3",
                          emoji: "📲",
                          title: "Book Instantly",
                          desc: "Confirm your booking in seconds. Get a WhatsApp confirmation immediately."
                        },
                        {
                          step: "4",
                          emoji: "✨",
                          title: "Glow Up!",
                          desc: "Walk in, get pampered, and leave looking absolutely stunning."
                        }
                      ].map((item, i) => (
                        <motion.div
                          key={item.step}
                          initial={{ opacity: 0, y: 30 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          viewport={{ once: true }}
                          transition={{ delay: i * 0.1, duration: 0.5 }}
                          whileHover={{ y: -8, transition: { duration: 0.2 } }}
                          className="glass-panel p-8 rounded-3xl border border-white/5 bg-zinc-900/20 relative group hover:border-gold-500/20 transition-all duration-300 flex flex-col items-center text-center"
                        >
                          {/* Step Number Badge */}
                          <div className="absolute top-4 right-6 text-5xl font-display font-black text-white/5 group-hover:text-gold-500/10 transition-colors pointer-events-none select-none">
                            {item.step.padStart(2, '0')}
                          </div>
                          
                          <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-3xl mb-6 shadow-inner group-hover:bg-gold-500/10 group-hover:border-gold-500/20 transition-colors">
                            {item.emoji}
                          </div>
                          
                          <h3 className="text-xl font-semibold text-white mb-3 group-hover:text-gold-300 transition-colors">{item.title}</h3>
                          <p className="text-xs text-zinc-400 leading-relaxed font-light">{item.desc}</p>
                        </motion.div>
                      ))}
                    </div>
                  </div>

                  {/* Trends */}
                  <div className="mb-20">
                    <div className="flex items-center gap-3 mb-8">
                      <div className="w-10 h-10 rounded-full bg-gold-500/10 flex items-center justify-center text-gold-400">
                        <TrendingUp className="w-5 h-5" />
                      </div>
                      <h2 className="text-2xl font-display">AI Beauty Trends</h2>
                    </div>
                    
                    <div className="flex flex-wrap gap-4">
                      {TRENDING_SEARCHES.map((trend, i) => (
                        <motion.div 
                          key={trend}
                          initial={{ opacity: 0, y: 10 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          viewport={{ once: true }}
                          transition={{ delay: i * 0.1 }}
                          className="px-6 py-3 rounded-full border border-white/10 hover:border-gold-500/50 hover:bg-gold-500/5 cursor-pointer transition-colors text-sm text-zinc-300"
                        >
                          {trend}
                        </motion.div>
                      ))}
                    </div>
                  </div>

                  {/* Top Salons */}
                  <div>
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
                      <div className="flex flex-wrap items-center gap-4">
                        <h2 className="text-3xl md:text-5xl font-display">Curated for You</h2>
                        {selectedCategory && (
                          <motion.button
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            onClick={() => setSelectedCategory(null)}
                            className="px-3.5 py-1.5 bg-gold-500/10 border border-gold-500/30 text-gold-300 hover:bg-gold-500/20 rounded-full text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
                          >
                            <span>Filter: {selectedCategory}</span>
                            <span className="text-gold-400/70 hover:text-gold-300">×</span>
                          </motion.button>
                        )}
                      </div>
                      <button
                        onClick={() => setShowQuickMatchOnly(!showQuickMatchOnly)}
                        className={`px-5 py-2.5 rounded-full border text-sm font-semibold flex items-center gap-2 transition-all cursor-pointer ${
                          showQuickMatchOnly 
                            ? "bg-gold-500 border-gold-400 text-black shadow-lg shadow-gold-500/20" 
                            : "border-white/10 text-zinc-400 hover:border-white/30"
                        }`}
                      >
                        <Sparkles className="w-4 h-4" />
                        <span>Quick Match Only</span>
                      </button>
                    </div>

                    {(() => {
                      const visibleSalons = salons.filter(salon => {
                        if (showQuickMatchOnly && localStorage.getItem("glow_ai_recommended_id") !== salon.id) {
                          return false;
                        }
                        if (selectedCategory) {
                          const cat = selectedCategory.toLowerCase();
                          if (cat === "haircut & style") {
                            return salon.services.some(s => s.category === "Hair" || s.name.toLowerCase().includes("haircut") || s.name.toLowerCase().includes("style"));
                          }
                          if (cat === "bridal makeup") {
                            return salon.services.some(s => s.category === "Makeup" || s.name.toLowerCase().includes("bridal") || s.name.toLowerCase().includes("makeup"));
                          }
                          if (cat === "facial & skin") {
                            return salon.services.some(s => s.category === "Skin" || s.name.toLowerCase().includes("facial") || s.name.toLowerCase().includes("skin"));
                          }
                          if (cat === "nail art") {
                            return salon.services.some(s => s.category === "Nails" || s.name.toLowerCase().includes("nail") || s.name.toLowerCase().includes("extensions"));
                          }
                          if (cat === "hair spa") {
                            return salon.services.some(s => s.name.toLowerCase().includes("spa") || s.name.toLowerCase().includes("keratin"));
                          }
                          if (cat === "massage & spa") {
                            return salon.services.some(s => s.category === "Spa" || s.name.toLowerCase().includes("massage") || s.name.toLowerCase().includes("spa"));
                          }
                          if (cat === "hair colour") {
                            return salon.services.some(s => s.name.toLowerCase().includes("color") || s.name.toLowerCase().includes("colour") || s.name.toLowerCase().includes("balayage"));
                          }
                          if (cat === "waxing & threading") {
                            return salon.services.some(s => s.name.toLowerCase().includes("wax") || s.name.toLowerCase().includes("thread"));
                          }
                        }
                        return true;
                      });
                      if (showQuickMatchOnly && visibleSalons.length === 0) {
                        return (
                          <div className="glass-panel p-12 rounded-[2.5rem] text-center max-w-xl mx-auto my-12 space-y-4">
                            <Sparkles className="w-12 h-12 text-gold-400 mx-auto animate-pulse" />
                            <h3 className="text-2xl font-display text-white">No Quick Match Yet</h3>
                            <p className="text-zinc-400 text-sm leading-relaxed">
                              Take our short AI style preferences quiz to get a personalized recommendation tailored specifically to your traits.
                            </p>
                            <button 
                              onClick={() => setView("quiz")} 
                              className="px-6 py-3 bg-gold-500 text-black font-semibold rounded-full hover:bg-gold-400 transition-colors cursor-pointer"
                            >
                              Start AI Quiz
                            </button>
                          </div>
                        );
                      }
                      
                      return (
                        <motion.div 
                          variants={containerVariants}
                          initial="hidden"
                          whileInView="visible"
                          viewport={{ once: true, margin: "-50px" }}
                          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
                        >
                          {visibleSalons.map((salon) => (
                            <motion.div 
                              key={salon.id}
                              variants={itemVariants}
                              whileHover={{ 
                                y: -8, 
                                scale: 1.02,
                                boxShadow: "0 20px 30px rgba(234, 179, 8, 0.15), 0 0 15px rgba(234, 179, 8, 0.1)",
                                borderColor: "rgba(234, 179, 8, 0.4)"
                              }}
                              onClick={() => {
                                setSelectedSalonId(salon.id);
                                setView("salon_profile");
                              }}
                              className="group cursor-pointer relative flex flex-col p-4 -m-4 rounded-[2.5rem] border border-transparent transition-colors bg-transparent hover:bg-white/5"
                            >
                              <div className="aspect-[4/5] rounded-3xl overflow-hidden relative mb-6">
                                 <img 
                                   src={salon.image} 
                                   alt={salon.name}
                                   className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000 ease-out" 
                                 />
                                 <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-80 group-hover:opacity-100 transition-opacity pointer-events-none" />
                                 
                                 {/* AI Quiz Recommended Badge */}
                                 {localStorage.getItem("glow_ai_recommended_id") === salon.id && (
                                   <div className="absolute top-4 left-4 z-10 px-3 py-1.5 bg-gold-500 text-black font-semibold rounded-full text-xs flex items-center gap-1 shadow-lg border border-gold-400">
                                     <Sparkles className="w-3.5 h-3.5 fill-black" />
                                     <span>Recommended</span>
                                   </div>
                                 )}
  
                                 {/* Wishlist toggle button */}
                                 <motion.button 
                                   whileHover={{ scale: 1.1, boxShadow: "0 0 15px rgba(255, 255, 255, 0.2)" }}
                                   whileTap={{ scale: 0.9 }}
                                   onClick={(e) => {
                                     e.stopPropagation();
                                     toggleWishlist(salon.id);
                                   }}
                                   className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-black/40 backdrop-blur-md flex items-center justify-center border border-white/20 transition-colors"
                                 >
                                   <motion.div
                                     initial={false}
                                     animate={{ scale: wishlist.includes(salon.id) ? [1, 1.3, 1] : 1 }}
                                     transition={{ duration: 0.3 }}
                                   >
                                      <Heart className={`w-5 h-5 transition-colors ${wishlist.includes(salon.id) ? 'fill-red-500 text-red-500' : 'text-zinc-300'}`} />
                                   </motion.div>
                                 </motion.button>
  
                                 {/* Quick Book button on hover with Top Services quick-glance */}
                                 <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10 bg-black/55 backdrop-blur-[2px]">
                                   <motion.button
                                     whileHover={{ scale: 1.05, boxShadow: "0 0 20px rgba(234,179,8,0.6)" }}
                                     whileTap={{ scale: 0.95 }}
                                     onClick={(e) => {
                                       e.stopPropagation();
                                       handleQuickBook(salon.id);
                                     }}
                                     className="px-6 py-3 bg-gold-500 text-black font-bold rounded-full shadow-xl text-sm tracking-wide cursor-pointer"
                                   >
                                     Quick Book
                                   </motion.button>
                                   
                                   <div className="glass-panel px-4 py-2 rounded-xl text-[10px] text-zinc-300 w-[85%] text-center pointer-events-none border border-white/5">
                                     <span className="text-gold-400 font-bold uppercase tracking-wider block mb-1 text-[9px]">Top Services</span>
                                     {salon.services.slice(0, 2).map((s: any) => s.name).join(" • ")}
                                   </div>
                                 </div>
  
                                 {/* Compare overlay indicator below wishlist */}
                                 <div className="absolute top-16 right-4 translate-x-10 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 transition-all duration-300 delay-100 pointer-events-none">
                                   <div className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white border border-white/20">
                                     <ArrowUpRight className="w-5 h-5" />
                                   </div>
                                 </div>
    
                                 <div className="absolute bottom-0 w-full p-6 pointer-events-none">
                                   <div className="flex flex-wrap gap-2 mb-3">
                                      <span className="px-3 py-1 bg-white/10 backdrop-blur-md rounded-full text-xs font-medium border border-white/10">{salon.area}</span>
                                      {userLocation && salon.lat && salon.lng && (
                                        <span className="px-3 py-1 bg-black/40 backdrop-blur-md rounded-full text-xs font-medium border border-white/10 text-zinc-300">
                                          📍 {getDistance(userLocation.lat, userLocation.lng, salon.lat, salon.lng)} km
                                        </span>
                                      )}
                                      <span className="px-3 py-1 bg-gold-400/20 backdrop-blur-md rounded-full text-xs font-medium border border-gold-400/30 text-gold-300">Starts at {salon.priceRange}</span>
                                      <span className="px-3 py-1 bg-black/40 backdrop-blur-md rounded-full text-xs font-medium border border-white/10 text-gold-200">
                                        ⏳ Wait: {getWaitTime(salon)}m
                                      </span>
                                   </div>
                                 </div>
                              </div>
                              <h3 className="text-2xl font-display mb-2">{salon.name}</h3>
                              <p className="text-zinc-400 flex items-center justify-between text-sm">
                                 <span className="text-gold-400">★ {salon.rating}</span>
                                 <span>{salon.tags.slice(0,2).join(" • ")}</span>
                              </p>
                            </motion.div>
                          ))}
                        </motion.div>
                      );
                    })()}
                  </div>
                  
                  {/* Interactive Map */}
                  <SalonMap salons={salons} setView={setView} setSelectedSalonId={setSelectedSalonId} />

                  {/* Weekly Style Predictions Carousel */}
                  {trends.length > 0 && (
                    <div className="mt-24 mb-12">
                      <div className="flex items-center gap-3 mb-8">
                        <div className="w-10 h-10 rounded-full bg-gold-500/10 flex items-center justify-center text-gold-400">
                          <Sparkles className="w-5 h-5" />
                        </div>
                        <div>
                          <h2 className="text-2xl font-display">Weekly Style Predictions</h2>
                          <p className="text-xs text-zinc-400">Personalized beauty forecasts generated by Gemini AI</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {trends.map((trend: any) => {
                          const targetSalon = salons.find(s => s.id === trend.salonId);
                          return (
                            <motion.div
                              key={trend.id}
                              whileHover={{ y: -6 }}
                              className="glass-panel p-6 rounded-3xl flex flex-col justify-between border border-white/5 bg-zinc-900/40 relative overflow-hidden"
                            >
                              <div className="space-y-4">
                                <div className="aspect-[16/10] w-full rounded-2xl overflow-hidden relative">
                                  <img src={trend.image} alt={trend.title} className="w-full h-full object-cover" />
                                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
                                  <span className="absolute bottom-3 left-3 px-2 py-1 bg-gold-500 text-black text-[10px] font-bold rounded-md uppercase tracking-wider">
                                    Trending Look
                                  </span>
                                </div>
                                <h3 className="text-lg font-display text-white font-medium">{trend.title}</h3>
                                <p className="text-xs text-zinc-400 leading-relaxed font-light">{trend.description}</p>
                              </div>
                              <div className="mt-6 pt-4 border-t border-white/5 flex flex-col gap-2">
                                <div className="text-[10px] text-zinc-500 uppercase tracking-widest">
                                  Recommended at: <strong className="text-gold-400">{targetSalon?.name || "Luxe Studio"}</strong>
                                </div>
                                <button
                                  onClick={() => handleBookTrendLook(trend.salonId, trend.serviceName)}
                                  className="w-full py-2.5 bg-gold-500 text-black text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 hover:bg-gold-400 transition-colors cursor-pointer"
                                >
                                  <Sparkles className="w-3.5 h-3.5 fill-black" />
                                  Book Style Prediction
                                </button>
                              </div>
                            </motion.div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </section>
                
                {/* FAQ Section */}
                <FAQ />

                {/* About Glow AI Section */}
                <AboutGlowAI />
              </motion.div>
            )}
 
            {view === "quiz" && <motion.div key="quiz" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, y: 20 }}><AiQuiz salons={salons} setView={setView} setRecommendedSalonId={setSelectedSalonId} /></motion.div>}
            {view === "salon_profile" && <motion.div key="profile" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, y: 20 }}><SalonProfile salons={salons} salonId={selectedSalonId} setView={setView} wishlist={wishlist} toggleWishlist={toggleWishlist} bookings={bookings} triggerToast={triggerToast} setSalons={setSalons} /></motion.div>}
            {view === "booking" && <motion.div key="booking" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, y: 20 }}><BookingFlow setView={setView} selectedSalonId={selectedSalonId} salons={salons} bookings={bookings} setBookings={setBookings} triggerToast={triggerToast} /></motion.div>}
            {view === "wishlist" && <motion.div key="wishlist" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, y: 20 }}><Wishlist salons={salons} setView={setView} wishlist={wishlist} toggleWishlist={toggleWishlist} setSelectedSalonId={setSelectedSalonId} bookings={bookings} /></motion.div>}
            {view === "simulator" && <motion.div key="simulator" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, y: 20 }}><HairstyleSimulator setView={setView} /></motion.div>}
            {view === "price_predictor" && <motion.div key="price" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, y: 20 }}><PricePredictor setView={setView} /></motion.div>}
          </AnimatePresence>
        </main>
      )}
 
      {!isLoading && <AiChat />}

      {/* Floating custom toast notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 50, x: "-50%" }}
            animate={{ opacity: 1, y: 0, x: "-50%" }}
            exit={{ opacity: 0, y: 50, x: "-50%" }}
            className="fixed bottom-10 left-1/2 z-50 flex items-center gap-3 px-6 py-4 bg-[#121212] border border-gold-500/30 rounded-2xl shadow-[0_10px_30px_rgba(234,179,8,0.25)] text-white"
          >
            <Sparkles className="w-5 h-5 text-gold-400 animate-pulse" />
            <span className="text-sm font-medium tracking-wide">{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Sign In / Cloud Sync Modal */}
      <AnimatePresence>
        {showSignInModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => !isAuthLoading && setShowSignInModal(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            {/* Modal Body */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="glass-panel p-8 rounded-[2.5rem] max-w-sm w-full mx-6 border border-gold-500/20 text-center relative z-10 space-y-6"
            >
              <div className="w-12 h-12 bg-gold-500/10 rounded-full flex items-center justify-center text-gold-400 mx-auto">
                <Sparkles className="w-6 h-6 animate-pulse" />
              </div>
              
              {/* Tabs */}
              <div className="flex bg-white/5 p-1 rounded-xl border border-white/10">
                <button
                  type="button"
                  onClick={() => { setAuthMode("signin"); setAuthError(null); }}
                  className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all ${authMode === "signin" ? "bg-gold-500 text-black shadow-md" : "text-zinc-400 hover:text-white"}`}
                  disabled={isAuthLoading}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => { setAuthMode("signup"); setAuthError(null); }}
                  className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all ${authMode === "signup" ? "bg-gold-500 text-black shadow-md" : "text-zinc-400 hover:text-white"}`}
                  disabled={isAuthLoading}
                >
                  Sign Up
                </button>
              </div>

              <div>
                <h3 className="text-xl font-display text-white">
                  {authMode === "signin" ? "Welcome Back" : "Create Account"}
                </h3>
                <p className="text-xs text-zinc-400 mt-2 leading-relaxed">
                  {authMode === "signin" 
                    ? "Sign in to access your saved appointments, favorites, and custom styling forecasts."
                    : "Create a profile to sync wishlists and booking history across all devices."
                  }
                </p>
              </div>

              {authError && (
                <div className="px-4 py-2.5 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl text-xs text-left font-medium">
                  ⚠️ {authError}
                </div>
              )}

              <form onSubmit={handleAuthSubmit} className="space-y-4 text-left">
                {authMode === "signup" && (
                  <div>
                    <label className="text-[10px] text-zinc-500 uppercase tracking-widest block mb-1 font-semibold">Your Name</label>
                    <input
                      type="text"
                      required
                      disabled={isAuthLoading}
                      placeholder="Enter name"
                      value={loginName}
                      onChange={(e) => setLoginName(e.target.value)}
                      className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-sm text-white focus:outline-none focus:border-gold-500/50 transition-colors disabled:opacity-50"
                    />
                  </div>
                )}
                
                <div>
                  <label className="text-[10px] text-zinc-500 uppercase tracking-widest block mb-1 font-semibold">Email Address</label>
                  <input
                    type="email"
                    required
                    disabled={isAuthLoading}
                    placeholder="name@example.com"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-sm text-white focus:outline-none focus:border-gold-500/50 transition-colors disabled:opacity-50"
                  />
                </div>

                <div>
                  <label className="text-[10px] text-zinc-500 uppercase tracking-widest block mb-1 font-semibold">Password</label>
                  <input
                    type="password"
                    required
                    disabled={isAuthLoading}
                    placeholder="••••••••"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-sm text-white focus:outline-none focus:border-gold-500/50 transition-colors disabled:opacity-50"
                  />
                </div>

                {authMode === "signup" && (
                  <div>
                    <label className="text-[10px] text-zinc-500 uppercase tracking-widest block mb-1 font-semibold">Confirm Password</label>
                    <input
                      type="password"
                      required
                      disabled={isAuthLoading}
                      placeholder="••••••••"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-sm text-white focus:outline-none focus:border-gold-500/50 transition-colors disabled:opacity-50"
                    />
                  </div>
                )}

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    disabled={isAuthLoading}
                    onClick={() => {
                      setShowSignInModal(false);
                      setLoginEmail("");
                      setLoginName("");
                      setLoginPassword("");
                      setConfirmPassword("");
                      setAuthError(null);
                    }}
                    className="flex-1 py-3 bg-white/5 hover:bg-white/10 text-white rounded-xl text-xs font-semibold border border-white/10 transition-colors disabled:opacity-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isAuthLoading}
                    className="flex-1 py-3 bg-gold-500 hover:bg-gold-400 disabled:bg-gold-500/50 text-black rounded-xl text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    {isAuthLoading ? (
                      <span className="w-3.5 h-3.5 border-2 border-black border-t-transparent rounded-full animate-spin" />
                    ) : (
                      authMode === "signin" ? "Sign In" : "Sign Up & Sync"
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Floating GenZ-Style Mobile Bottom Navigation Bar */}
      {!isLoading && (
        <nav className="fixed bottom-6 left-1/2 -translate-x-1/2 w-[92%] max-w-md bg-luxury-dark/95 backdrop-blur-xl border border-white/10 rounded-2xl py-2.5 px-4 flex justify-around items-center z-50 shadow-[0_20px_50px_rgba(0,0,0,0.8)] md:hidden">
          {[
            { id: "home", label: "Explore", icon: Compass },
            { id: "quiz", label: "AI Match", icon: Sparkles },
            { id: "simulator", label: "Simulator", icon: Wand2 },
            { id: "price_predictor", label: "Pricing", icon: TrendingUp },
            { id: "wishlist", label: "Wishlist", icon: Heart },
          ].map((item) => {
            const Icon = item.icon;
            const isActive = view === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setView(item.id as ViewState)}
                className="flex flex-col items-center gap-1 py-1 px-3 relative transition-all duration-300 cursor-pointer"
                aria-label={item.label}
              >
                <div className={`p-1.5 rounded-xl transition-all duration-300 ${isActive ? 'bg-gold-500 text-black scale-110 shadow-lg shadow-gold-500/20' : 'text-zinc-400 hover:text-white'}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <span className={`text-[9px] font-medium tracking-wide transition-all ${isActive ? 'text-gold-300 font-bold' : 'text-zinc-500'}`}>
                  {item.label}
                </span>
                {isActive && (
                  <motion.div
                    layoutId="activeTabGlow"
                    className="absolute -top-1 w-1 h-1 rounded-full bg-gold-400"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
              </button>
            );
          })}
        </nav>
      )}
    </div>
  );
}
