import { motion } from "motion/react";
import { Sparkles, ArrowRight, Search, MapPin } from "lucide-react";
import { ViewState } from "../types";

export function Hero({ setView }: { setView: (v: ViewState) => void }) {
  return (
    <section className="relative min-h-screen flex items-center justify-center pt-20 overflow-hidden">
      {/* Background elements */}
      <div className="absolute inset-0 z-0">
        <img 
          src="https://images.unsplash.com/photo-1595476108010-b4d1f10d5e43?q=80&w=2788&auto=format&fit=crop" 
          alt="Luxury Salon" 
          className="w-full h-full object-cover opacity-30 mix-blend-overlay"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-luxury-black via-luxury-black/80 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-luxury-black via-transparent to-luxury-black" />
      </div>

      <div className="relative z-10 max-w-4xl mx-auto px-6 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass-panel mb-6"
        >
          <Sparkles className="w-4 h-4 text-gold-400" />
          <span className="text-xs font-medium tracking-widest uppercase text-gold-300">Bangalore's AI Beauty Concierge</span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.4 }}
          className="text-5xl md:text-7xl font-display font-semibold leading-tight mb-6"
        >
          Discover Bangalore's Best <br />
          <span className="gold-gradient-text italic pr-2">Luxury Beauty</span> Experiences
        </motion.h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.6 }}
          className="text-lg md:text-xl text-zinc-400 max-w-2xl mx-auto mb-10 font-light"
        >
          Stop guessing. Let AI analyze your style, budget, and needs to recommend the perfect salon.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.8 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          <motion.button 
            whileHover={{ scale: 1.05, boxShadow: "0 0 20px 2px rgba(234, 179, 8, 0.4)" }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setView("quiz")}
            className="w-full sm:w-auto px-8 py-4 bg-gold-500 text-black rounded-full font-medium flex items-center justify-center gap-2 transition-colors"
          >
            <Sparkles className="w-5 h-5" />
            AI Beauty Match Quiz
          </motion.button>
          
          <motion.button 
            whileHover={{ scale: 1.05, boxShadow: "0 0 20px 2px rgba(255, 255, 255, 0.1)" }}
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              const el = document.getElementById("explore");
              el?.scrollIntoView({ behavior: "smooth" });
            }}
            className="w-full sm:w-auto px-8 py-4 glass-panel hover:bg-white/10 rounded-full font-medium flex items-center justify-center gap-2 transition-colors"
          >
            Explore Salons
            <ArrowRight className="w-5 h-5" />
          </motion.button>
        </motion.div>
      </div>

      {/* Floating Particles/Sparkles purely for aesthetics */}
      <motion.div 
        animate={{ y: [0, -20, 0], opacity: [0.5, 1, 0.5] }} 
        transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
        className="absolute top-1/4 left-1/4 w-2 h-2 rounded-full bg-gold-400/50 shadow-[0_0_10px_2px_rgba(250,204,21,0.5)]"
      />
      <motion.div 
        animate={{ y: [0, -30, 0], opacity: [0.3, 0.8, 0.3] }} 
        transition={{ repeat: Infinity, duration: 5, ease: "easeInOut", delay: 1 }}
        className="absolute bottom-1/3 right-1/4 w-3 h-3 rounded-full bg-gold-300/40 shadow-[0_0_15px_3px_rgba(253,224,71,0.4)]"
      />
    </section>
  );
}
