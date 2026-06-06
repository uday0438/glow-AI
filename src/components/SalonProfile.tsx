import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Sparkles, MapPin, Star, ChevronLeft, ArrowRight, ShieldCheck, ThumbsUp, ThumbsDown, Heart, Share2, CheckCircle2 } from "lucide-react";
import { ViewState } from "../types";

export function SalonProfile({ 
  salons,
  salonId, 
  setView,
  wishlist,
  toggleWishlist,
  bookings = [],
  triggerToast,
  setSalons
}: { 
  salons: any[],
  salonId: string, 
  setView: (v: ViewState) => void,
  wishlist: string[],
  toggleWishlist: (id: string) => void,
  bookings?: any[],
  triggerToast?: (msg: string) => void,
  setSalons?: React.Dispatch<React.SetStateAction<any[]>>
}) {
  const salon = salons.find(s => s.id === salonId) || salons[0];
  const [activeTab, setActiveTab] = useState<"services" | "gallery" | "stylists" | "reviews">("services");
  const [showToast, setShowToast] = useState(false);
  const [profileLoading, setProfileLoading] = useState(true);

  // Review states
  const [authorName, setAuthorName] = useState("");
  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState("");
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [reviewError, setReviewError] = useState("");

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewText.trim()) return;
    setIsSubmittingReview(true);
    setReviewError("");
    try {
      const response = await fetch(`/api/salons/${salon.id}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rating,
          review: reviewText,
          authorName: authorName.trim() || "Anonymous Guest"
        })
      });
      if (!response.ok) {
        throw new Error("Failed to submit review");
      }
      const data = await response.json();
      if (data.success && data.salon) {
        if (setSalons) {
          setSalons(prev => prev.map(s => s.id === salon.id ? data.salon : s));
        }
        setAuthorName("");
        setRating(5);
        setReviewText("");
        if (triggerToast) {
          triggerToast("Thank you! Review analyzed and posted.");
        }
      }
    } catch (err: any) {
      console.error(err);
      setReviewError(err.message || "Failed to submit review. Please try again.");
    } finally {
      setIsSubmittingReview(false);
    }
  };
  const [specialtyFilter, setSpecialtyFilter] = useState<"All" | "Haircut" | "Coloring" | "Bridal">("All");

  // Profile-specific skeleton loader effect on salonId change
  useEffect(() => {
    setProfileLoading(true);
    const t = setTimeout(() => setProfileLoading(false), 600);
    return () => clearTimeout(t);
  }, [salonId]);

  const handleShare = () => {
    navigator.clipboard.writeText(`${window.location.origin}/?salon=${salon.id}`);
    setShowToast(true);
    if (triggerToast) {
      triggerToast("Shareable link copied to clipboard!");
    }
    setTimeout(() => setShowToast(false), 3000);
  };

  const handleCallSalon = () => {
    const phoneMap: Record<string, string> = {
      s1: "+91 80 4965 3420",
      s2: "+91 80 4965 3421",
      s3: "+91 80 4965 3422",
      s4: "+91 80 4965 3423",
      s5: "+91 80 4965 3424",
      s6: "+91 80 4965 3425",
      s7: "+91 80 4965 3426",
      s8: "+91 80 4965 3427",
      s9: "+91 80 4965 3428",
      s10: "+91 80 4965 3429",
      s11: "+91 80 4965 3430"
    };
    const num = phoneMap[salon.id] || "+91 80 4965 3400";
    if (triggerToast) {
      triggerToast(`Initiating call to ${salon.name} at ${num}...`);
    }
    window.location.href = `tel:${num.replace(/\s+/g, '')}`;
  };

  const handleGetDirections = () => {
    if (salon.lat && salon.lng) {
      const url = `https://www.google.com/maps/dir/?api=1&destination=${salon.lat},${salon.lng}`;
      window.open(url, "_blank");
    } else {
      const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(salon.name + " " + salon.area + " Bangalore")}`;
      window.open(url, "_blank");
    }
  };

  // Filter stylists based on chosen category keywords
  const stylistsList = salon.stylists || [];
  const filteredStylists = stylistsList.filter((st: any) => {
    if (specialtyFilter === "All") return true;
    const spec = (st.specialty || "").toLowerCase();
    if (specialtyFilter === "Haircut") {
      return spec.includes("cut") || spec.includes("styling") || spec.includes("fade") || spec.includes("shag") || spec.includes("layer");
    }
    if (specialtyFilter === "Coloring") {
      return spec.includes("color") || spec.includes("balayage") || spec.includes("highlight");
    }
    if (specialtyFilter === "Bridal") {
      return spec.includes("bridal") || spec.includes("makeover") || spec.includes("glow") || spec.includes("glam");
    }
    return true;
  });

  if (profileLoading) {
    return (
      <div className="min-h-screen bg-luxury-dark pb-24 relative animate-pulse">
        {/* Banner Skeleton */}
        <div className="h-[40vh] md:h-[50vh] w-full bg-white/5 relative flex items-end p-6 md:p-12">
          <div className="space-y-4 w-full">
            <div className="flex gap-2">
              <div className="w-24 h-6 bg-white/10 rounded-full" />
              <div className="w-32 h-6 bg-white/10 rounded-full" />
            </div>
            <div className="w-2/3 h-12 bg-white/10 rounded-2xl" />
            <div className="w-1/3 h-4 bg-white/10 rounded" />
          </div>
        </div>
        
        {/* Body content skeleton */}
        <div className="max-w-7xl mx-auto px-6 md:px-12 py-12 grid grid-cols-1 lg:grid-cols-3 gap-12">
          <div className="lg:col-span-2 space-y-12">
            <div className="space-y-4">
              <div className="w-24 h-6 bg-white/10 rounded" />
              <div className="w-full h-24 bg-white/5 rounded-3xl" />
            </div>
            <div className="space-y-4">
              <div className="w-48 h-8 bg-white/10 rounded" />
              <div className="w-full h-[300px] bg-white/5 rounded-3xl animate-pulse" />
            </div>
          </div>
          
          <div className="lg:col-span-1">
            <div className="h-[450px] bg-white/5 rounded-3xl p-6 space-y-6" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }} 
      className="min-h-screen bg-luxury-dark pb-24 relative"
    >
      <AnimatePresence>
        {showToast && (
          <motion.div
            initial={{ opacity: 0, y: 50, x: "-50%" }}
            animate={{ opacity: 1, y: 0, x: "-50%" }}
            exit={{ opacity: 0, y: 50, x: "-50%" }}
            className="fixed bottom-10 left-1/2 z-50 flex items-center gap-2 px-6 py-4 bg-[#111111] border border-gold-500/20 rounded-full shadow-2xl"
          >
            <CheckCircle2 className="w-5 h-5 text-green-400" />
            <span className="text-sm font-medium">Link copied to clipboard!</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="relative h-[40vh] md:h-[50vh] w-full">
        <img 
          src={salon.image} 
          alt={salon.name} 
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-luxury-dark via-luxury-dark/40 to-transparent" />
        
        <button 
          onClick={() => setView("home")}
          className="absolute top-24 left-6 md:left-12 glass-panel p-3 rounded-full hover:bg-white/10 transition-colors z-10"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>

        <div className="absolute top-24 right-6 md:right-12 flex gap-4 z-10">
          <button 
            onClick={handleShare}
            className="glass-panel p-3 rounded-full hover:bg-white/10 transition-colors group text-white hover:text-gold-400"
          >
            <Share2 className="w-6 h-6 transition-colors" />
          </button>
          <button 
            onClick={() => toggleWishlist(salon.id)}
            className="glass-panel p-3 rounded-full hover:bg-white/10 transition-colors group"
          >
            <motion.div
              initial={false}
              animate={{ scale: wishlist.includes(salon.id) ? [1, 1.3, 1] : 1 }}
              transition={{ duration: 0.3 }}
            >
              <Heart className={`w-6 h-6 transition-colors ${wishlist.includes(salon.id) ? 'fill-red-500 text-red-500' : 'text-white group-hover:text-red-400'}`} />
            </motion.div>
          </button>
        </div>

        <div className="absolute bottom-0 w-full px-6 md:px-12 pb-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <div className="flex flex-wrap gap-2 mb-3">
              {salon.tags.map(tag => (
                <span key={tag} className="px-3 py-1 bg-black/50 backdrop-blur-sm border border-white/10 rounded-full text-xs font-medium text-gold-300">
                  {tag}
                </span>
              ))}
            </div>
            <h1 className="text-4xl md:text-6xl font-display mb-2">{salon.name}</h1>
            <div className="flex items-center gap-4 text-sm text-zinc-300">
              <span className="flex items-center gap-1 text-gold-400">
                <Star className="w-4 h-4 fill-current" />
                {salon.rating} ({salon.reviews} reviews)
              </span>
              <span className="flex items-center gap-1">
                <MapPin className="w-4 h-4" />
                {salon.area}
              </span>
            </div>
          </div>
          
          <motion.button 
            whileHover={{ scale: 1.05, boxShadow: "0 0 25px rgba(234, 179, 8, 0.4)" }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setView("booking")}
            className="w-full md:w-auto px-8 py-4 bg-gold-500 text-black text-lg font-medium rounded-2xl flex items-center justify-center gap-2 transition-colors z-10"
          >
            Book Appointment
            <ArrowRight className="w-5 h-5" />
          </motion.button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 md:px-12 py-12 grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 space-y-12">
          
          <section>
            <h2 className="text-2xl font-display mb-4">About</h2>
            <p className="text-zinc-400 leading-relaxed font-light text-lg">
              {salon.description}
            </p>
          </section>

          <section>
            <div className="flex border-b border-white/10 mb-6 overflow-x-auto whitespace-nowrap scrollbar-none">
              {["services", "gallery", "stylists", "reviews"].map(tab => (
                <button 
                  key={tab}
                  onClick={() => setActiveTab(tab as any)}
                  className={`px-6 py-4 text-sm font-medium uppercase tracking-widest relative ${activeTab === tab ? "text-gold-400" : "text-zinc-500 hover:text-zinc-300"}`}
                >
                  {tab}
                  {activeTab === tab && (
                    <motion.div layoutId="activeTab" className="absolute bottom-0 left-0 w-full h-0.5 bg-gold-400" />
                  )}
                </button>
              ))}
            </div>

            {activeTab === "services" && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
                {salon.services.map((svc, i) => (
                  <div key={i} className="flex items-center justify-between p-4 glass-panel rounded-xl hover:bg-white/5 transition-colors">
                    <div>
                      <h4 className="font-medium text-lg mb-1">{svc.name}</h4>
                      <p className="text-sm text-zinc-500">{svc.category}</p>
                    </div>
                    <span className="font-display text-xl text-gold-300 font-semibold">₹{svc.price}</span>
                  </div>
                ))}
              </motion.div>
            )}

            {activeTab === "gallery" && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {salon.gallery.map((img, i) => (
                  <div key={i} className="aspect-[4/3] rounded-xl overflow-hidden group">
                    <img src={img} alt="Gallery" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                  </div>
                ))}
              </motion.div>
            )}
            
            {activeTab === "stylists" && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
                {/* Specialty Filter Bar */}
                <div className="flex flex-wrap gap-2 p-1 bg-white/5 rounded-xl border border-white/10 w-fit">
                  {(["All", "Haircut", "Coloring", "Bridal"] as const).map((filter) => (
                    <button
                      key={filter}
                      onClick={() => setSpecialtyFilter(filter)}
                      className={`px-4 py-2 text-xs font-semibold rounded-lg uppercase tracking-wider transition-colors ${
                        specialtyFilter === filter 
                          ? "bg-gold-500 text-black shadow-md shadow-gold-500/20" 
                          : "text-zinc-400 hover:text-white"
                      }`}
                    >
                      {filter}
                    </button>
                  ))}
                </div>

                {filteredStylists.length === 0 ? (
                  <div className="glass-panel p-8 rounded-2xl text-center text-zinc-500 text-sm">
                    No stylists available under the "{specialtyFilter}" category at this location.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {filteredStylists.map((st: any, idx: number) => (
                      <div key={idx} className="glass-panel p-6 rounded-2xl flex flex-col justify-between border border-white/5 hover:border-gold-500/25 hover:shadow-[0_4px_20px_rgba(234,179,8,0.1)] transition-all duration-300">
                        <div>
                          <div className="flex justify-between items-start mb-4">
                            <div>
                              <h4 className="text-xl font-display font-medium text-white mb-1">{st.name}</h4>
                              <p className="text-xs text-gold-400 font-medium uppercase tracking-widest">{st.role}</p>
                            </div>
                            <span className="flex items-center gap-1 text-gold-400 text-sm font-semibold px-2.5 py-0.5 bg-gold-400/10 rounded-full">
                              ★ {st.rating}
                            </span>
                          </div>
                          
                          <div className="space-y-1.5 text-xs text-zinc-400 mb-6">
                            <div><span className="text-zinc-500 font-medium">Experience:</span> {st.experience}</div>
                            <div><span className="text-zinc-500 font-medium">Specialty:</span> {st.specialty}</div>
                            <div><span className="text-zinc-500 font-medium">Date Slots:</span> <span className={st.slots <= 2 ? "text-red-400 font-bold" : "text-green-400 font-bold"}>{st.slots} remaining</span></div>
                          </div>

                          <div className="bg-white/5 p-4 rounded-xl border border-white/5 relative">
                            <span className="absolute -top-3 left-4 text-gold-400/20 text-4xl font-serif">“</span>
                            <p className="text-xs text-zinc-300 italic pt-2 pl-2 relative z-10">
                              {st.review}
                            </p>
                            <p className="text-right text-[10px] text-zinc-500 mt-2 font-medium">— Client Review ({st.reviewsCount || 40}+ ratings)</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            )}
            
            {activeTab === "reviews" && (
               <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
                 <div className="p-6 border border-gold-500/20 bg-gold-500/5 rounded-2xl mb-8 relative overflow-hidden">
                    <div className="absolute -right-4 -top-4 text-gold-500/10 rotate-12">
                      <Sparkles className="w-24 h-24" />
                    </div>
                    <div className="flex items-center gap-2 text-gold-400 font-medium mb-4 uppercase tracking-widest text-xs">
                      <Sparkles className="w-4 h-4" /> AI Review Analyzer
                    </div>
                    
                    <div className="grid md:grid-cols-2 gap-6 relative z-10">
                      <div>
                        <h4 className="flex items-center gap-2 text-sm text-green-400 font-medium mb-3">
                          <ThumbsUp className="w-4 h-4" /> What Customers Love
                        </h4>
                        <ul className="space-y-2 text-sm text-zinc-300">
                          {salon.aiSummary.pros.map((pro, i) => <li key={i}>• {pro}</li>)}
                        </ul>
                      </div>
                      <div>
                        <h4 className="flex items-center gap-2 text-sm text-red-400 font-medium mb-3">
                          <ThumbsDown className="w-4 h-4" /> Things to Consider
                        </h4>
                        <ul className="space-y-2 text-sm text-zinc-300">
                          {salon.aiSummary.cons.map((con, i) => <li key={i}>• {con}</li>)}
                        </ul>
                      </div>
                    </div>
                 </div>

                  {/* Review Submission Form */}
                  <form onSubmit={handleSubmitReview} className="glass-panel p-6 rounded-2xl mb-8 space-y-4 text-left border border-white/5">
                    <h3 className="text-lg font-display text-white font-medium">Submit a Review</h3>
                    {reviewError && (
                      <p className="text-red-400 text-xs">{reviewError}</p>
                    )}
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="text-[10px] text-zinc-500 uppercase tracking-widest block mb-1 font-semibold">Your Name</label>
                        <input
                          type="text"
                          placeholder="Your name"
                          value={authorName}
                          onChange={(e) => setAuthorName(e.target.value)}
                          disabled={isSubmittingReview}
                          className="w-full px-4 py-2 bg-zinc-900/50 border border-white/10 rounded-xl text-sm text-white focus:outline-none focus:border-gold-500/50 transition-colors"
                        />
                      </div>
                      
                      <div>
                        <label className="text-[10px] text-zinc-500 uppercase tracking-widest block mb-1 font-semibold">Rating</label>
                        <div className="flex gap-1.5 items-center mt-1">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              type="button"
                              onClick={() => setRating(star)}
                              disabled={isSubmittingReview}
                              className="focus:outline-none transition-transform hover:scale-110"
                            >
                              <Star className={`w-6 h-6 ${rating >= star ? 'text-gold-400 fill-gold-400' : 'text-zinc-600'}`} />
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                    
                    <div>
                      <label className="text-[10px] text-zinc-500 uppercase tracking-widest block mb-1 font-semibold">Review</label>
                      <textarea
                        required
                        rows={3}
                        placeholder="Tell us about your experience..."
                        value={reviewText}
                        onChange={(e) => setReviewText(e.target.value)}
                        disabled={isSubmittingReview}
                        className="w-full px-4 py-2 bg-zinc-900/50 border border-white/10 rounded-xl text-sm text-white focus:outline-none focus:border-gold-500/50 transition-colors resize-none"
                      />
                    </div>
                    
                    <button
                      type="submit"
                      disabled={isSubmittingReview || !reviewText.trim()}
                      className="px-6 py-2.5 bg-gold-500 text-black text-xs font-bold rounded-xl hover:bg-gold-400 transition-colors disabled:opacity-50 cursor-pointer flex items-center gap-1.5"
                    >
                      {isSubmittingReview ? "Analyzing Sentiment & Posting..." : "Submit Review"}
                    </button>
                  </form>

                  {/* Dynamically Loaded Reviews */}
                  {salon.userReviews && salon.userReviews.map((rev: any, i: number) => (
                    <div key={i} className="glass-panel p-6 rounded-2xl space-y-3">
                      <div className="flex justify-between items-start">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-gold-600 to-gold-400 flex items-center justify-center text-black font-bold">
                            {rev.author ? rev.author.substring(0, 2).toUpperCase() : "AN"}
                          </div>
                          <div>
                            <p className="font-medium">{rev.author || "Anonymous Guest"}</p>
                            <p className="text-xs flex items-center gap-1 text-zinc-400">
                              <ShieldCheck className="w-3 h-3 text-green-400" /> Verified Guest ({rev.date || "Just now"})
                            </p>
                          </div>
                        </div>
                        <div className="flex text-gold-400 text-sm">
                          {"★".repeat(rev.rating)}{"☆".repeat(5 - rev.rating)}
                        </div>
                      </div>
                      <p className="text-zinc-300 text-sm leading-relaxed">{rev.content}</p>
                    </div>
                  ))}
                 
                 {/* Fake Review Card */}
                 <div className="glass-panel p-6 rounded-2xl space-y-3">
                   <div className="flex justify-between items-start">
                     <div className="flex items-center gap-3">
                       <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-gold-600 to-gold-400 flex items-center justify-center text-black font-bold">NR</div>
                       <div>
                         <p className="font-medium">Neha R.</p>
                         <p className="text-xs flex items-center gap-1 text-zinc-400"><ShieldCheck className="w-3 h-3 text-green-400" /> Verified Booking</p>
                       </div>
                     </div>
                     <div className="flex text-gold-400 text-sm">★★★★★</div>
                   </div>
                   <p className="text-zinc-300 text-sm leading-relaxed">
                     Absolutely in love with the bridal makeup experience here. The artists were so professional and made me feel like royalty on my big day. Highly recommend their airbrush service!
                   </p>
                 </div>
               </motion.div>
            )}
          </section>
        </div>

        <div className="lg:col-span-1 space-y-6">
          <div className="sticky top-24 space-y-6">
            <div className="glass-panel p-6 rounded-3xl space-y-6">
               <h3 className="text-xl font-display border-b border-white/10 pb-4">Salon Info</h3>
               
               <div className="space-y-4 text-sm text-zinc-400">
                 <div className="flex justify-between">
                   <span>Timings</span>
                   <span className="text-white">10:00 AM - 9:00 PM</span>
                 </div>
                 <div className="flex justify-between items-center text-green-400">
                   <span>Status</span>
                   <span className="px-2 py-1 bg-green-400/10 rounded text-xs font-medium border border-green-400/20">Open Now</span>
                 </div>
               </div>
               
               <div className="pt-4 space-y-3">
                 <button 
                   onClick={handleCallSalon}
                   className="w-full py-3 border border-white/10 rounded-xl hover:bg-white/5 font-medium transition-colors cursor-pointer"
                 >
                   Call Salon
                 </button>
                 <button 
                   onClick={handleGetDirections}
                   className="w-full py-3 border border-white/10 rounded-xl hover:bg-white/5 font-medium transition-colors cursor-pointer"
                 >
                   Get Directions
                 </button>
               </div>
            </div>

            {/* Loyalty Rewards Section */}
            <div className="glass-panel p-6 rounded-3xl space-y-4">
              <h3 className="text-xl font-display border-b border-white/10 pb-4 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-gold-400" />
                Loyalty Rewards
              </h3>
              
              <div className="bg-gradient-to-tr from-gold-600/15 via-gold-500/5 to-transparent border border-gold-500/20 p-5 rounded-2xl relative overflow-hidden">
                <div className="absolute right-0 bottom-0 text-gold-400/5 translate-x-4 translate-y-4">
                  <Sparkles className="w-24 h-24" />
                </div>
                
                <p className="text-xs text-zinc-400 uppercase tracking-widest mb-1 font-medium">Glow Points Balance</p>
                <p className="text-3xl font-display text-gold-400 font-bold mb-4">
                  {Math.round((bookings || []).reduce((acc: number, b: any) => acc + (b.price || 0), 0) / 10)} pts
                </p>
                
                {(() => {
                  const pts = Math.round((bookings || []).reduce((acc: number, b: any) => acc + (b.price || 0), 0) / 10);
                  let tier = "Bronze";
                  let nextTier = "Silver";
                  let nextTierPts = 1000;
                  if (pts > 1000 && pts <= 3000) {
                    tier = "Silver";
                    nextTier = "Gold";
                    nextTierPts = 3000;
                  } else if (pts > 3000 && pts <= 5000) {
                    tier = "Gold";
                    nextTier = "Platinum";
                    nextTierPts = 5000;
                  } else if (pts > 5000) {
                    tier = "Platinum";
                    nextTier = "Ultimate";
                    nextTierPts = 10000;
                  }
                  
                  const pct = Math.min(100, (pts / nextTierPts) * 100);
                  
                  return (
                    <div className="space-y-4 relative z-10">
                      <div className="flex justify-between text-xs font-semibold">
                        <span className="text-zinc-300">Level: {tier}</span>
                        <span className="text-gold-400">{nextTier} ({pts}/{nextTierPts} pts)</span>
                      </div>
                      
                      <div className="w-full bg-white/10 h-2 rounded-full overflow-hidden">
                        <div style={{ width: `${pct}%` }} className="h-full bg-gold-400 rounded-full" />
                      </div>
                      
                      <p className="text-[11px] text-zinc-400 leading-snug">
                        Earn points on your next booking: <strong className="text-white">+{Math.round((salon.services[0]?.price || 2000) * 0.1)} pts</strong> (10% cashback in points).
                      </p>
                    </div>
                  );
                })()}
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
