import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { ArrowUpRight, Heart, Trash2 } from "lucide-react";
import { ViewState } from "../types";
import { SALONS } from "../data";

export function Wishlist({ 
  salons,
  setView, 
  wishlist, 
  toggleWishlist,
  setSelectedSalonId,
  bookings
}: { 
  salons: any[],
  setView: (v: ViewState) => void, 
  wishlist: string[], 
  toggleWishlist: (id: string) => void,
  setSelectedSalonId: (id: string) => void,
  bookings: any[]
}) {
  const favoriteSalons = salons.filter(s => wishlist.includes(s.id));
  const [wishlistLoading, setWishlistLoading] = useState(true);

  useEffect(() => {
    setWishlistLoading(true);
    const t = setTimeout(() => setWishlistLoading(false), 500);
    return () => clearTimeout(t);
  }, []);

  if (wishlistLoading) {
    return (
      <div className="min-h-screen pt-32 px-6 pb-24 max-w-7xl mx-auto animate-pulse">
        <div className="flex items-center gap-3 mb-12">
          <div className="w-12 h-12 rounded-full bg-white/5" />
          <div className="w-48 h-8 bg-white/10 rounded" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[1, 2, 3].map((n) => (
            <div key={n} className="space-y-4">
              <div className="aspect-[4/5] rounded-3xl bg-white/5" />
              <div className="w-2/3 h-6 bg-white/10 rounded" />
              <div className="w-1/3 h-4 bg-white/10 rounded" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-32 px-6 pb-24 max-w-7xl mx-auto">
      <div className="flex items-center gap-3 mb-12">
        <div className="w-12 h-12 rounded-full bg-gold-500/10 flex items-center justify-center text-gold-400">
          <Heart className="w-6 h-6 fill-gold-400" />
        </div>
        <h1 className="text-4xl font-display">My Favorites</h1>
      </div>

      {favoriteSalons.length === 0 ? (
        <div className="text-center py-24 glass-panel rounded-3xl">
          <Heart className="w-16 h-16 text-white/10 mx-auto mb-6" />
          <h2 className="text-2xl font-display mb-2">Your wishlist is empty</h2>
          <p className="text-zinc-400 mb-8 max-w-md mx-auto">
            You haven't added any luxury salons to your favorites yet. Explore the best Bangalore has to offer and save them for later.
          </p>
          <button 
            onClick={() => setView("home")}
            className="px-8 py-3 bg-white text-black font-medium rounded-full hover:bg-gold-200 transition-colors"
          >
            Explore Salons
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {favoriteSalons.map((salon, i) => (
            <motion.div 
              key={salon.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1, duration: 0.5 }}
              className="group cursor-pointer"
              onClick={() => {
                setSelectedSalonId(salon.id);
                setView("salon_profile");
              }}
            >
              <div className="aspect-[4/5] rounded-3xl overflow-hidden relative mb-6">
                <img 
                  src={salon.image} 
                  alt={salon.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000 ease-out" 
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-80 group-hover:opacity-100 transition-opacity pointer-events-none" />
                
                {/* Remove button */}
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleWishlist(salon.id);
                  }}
                  className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center text-white border border-white/20 hover:bg-red-500/20 hover:text-red-400 hover:border-red-500/50 transition-all"
                >
                  <Trash2 className="w-5 h-5" />
                </button>

                {/* Same Day slots notification indicator */}
                {salon.stylists?.some((st: any) => st.slots > 0) ? (
                  <div className="absolute top-4 left-4 z-10 px-3 py-1.5 bg-green-500 text-black font-bold rounded-full text-[10px] flex items-center gap-1.5 shadow-lg animate-pulse">
                    <span className="w-1.5 h-1.5 rounded-full bg-white" />
                    <span>Same Day Slots Open</span>
                  </div>
                ) : (
                  <div className="absolute top-4 left-4 z-10">
                    <div className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white border border-white/20 opacity-0 group-hover:opacity-100 transition-opacity">
                      <ArrowUpRight className="w-5 h-5" />
                    </div>
                  </div>
                )}

                <div className="absolute bottom-0 w-full p-6 pointer-events-none">
                  <div className="flex flex-wrap gap-2 mb-3">
                    <span className="px-3 py-1 bg-white/10 backdrop-blur-md rounded-full text-xs font-medium border border-white/10">{salon.area}</span>
                    <span className="px-3 py-1 bg-gold-400/20 backdrop-blur-md rounded-full text-xs font-medium border border-gold-400/30 text-gold-300">Starts at {salon.priceRange}</span>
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
        </div>
      )}

      {/* Bookings Section */}
      <div className="mt-24 pt-12 border-t border-white/10">
        <div className="flex items-center gap-3 mb-10">
          <div className="w-12 h-12 rounded-full bg-gold-500/10 flex items-center justify-center text-gold-400">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
            </svg>
          </div>
          <h2 className="text-3xl font-display">Upcoming Appointments</h2>
        </div>

        {bookings.length === 0 ? (
          <div className="text-center py-16 glass-panel rounded-3xl border border-white/5">
            <p className="text-zinc-500 text-base">No active bookings found. You can book an appointment from any salon profile page.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {bookings.map((booking, idx) => (
              <motion.div
                key={booking.id || idx}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
                className="glass-panel p-6 rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 border border-white/5 hover:border-gold-500/20 transition-colors"
              >
                <div className="space-y-2">
                  <div className="flex items-center gap-3">
                    <span className="px-2 py-0.5 bg-gold-500/10 text-gold-400 text-xs font-mono rounded border border-gold-500/20">{booking.id}</span>
                    <span className="text-zinc-500 text-xs font-medium uppercase tracking-widest">{booking.stylist}</span>
                  </div>
                  <h3 className="text-xl font-display text-white">{booking.salonName}</h3>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {booking.services?.map((svc: string) => (
                      <span key={svc} className="text-xs bg-white/5 px-2.5 py-1 rounded text-zinc-300 border border-white/5">{svc}</span>
                    ))}
                  </div>
                </div>
                
                <div className="text-left sm:text-right space-y-1 w-full sm:w-auto pt-4 sm:pt-0 border-t sm:border-t-0 border-white/5 flex flex-row sm:flex-col justify-between items-center sm:items-end">
                  <div>
                    <p className="text-sm font-medium text-white">{booking.date}</p>
                    <p className="text-xs text-zinc-400">{booking.time}</p>
                  </div>
                  <p className="text-lg font-display text-gold-400 font-semibold sm:mt-2">₹{booking.price}</p>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
