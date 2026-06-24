import { motion } from "motion/react";
import { Sparkles, LogOut, User } from "lucide-react";
import { ViewState } from "../types";

export function Header({ 
  setView,
  currentUser,
  onSignInClick,
  onSignOut,
  view
}: { 
  setView: (v: ViewState) => void,
  currentUser: any,
  onSignInClick: () => void,
  onSignOut: () => void,
  view: ViewState
}) {
  return (
    <motion.header
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.8, ease: "easeOut" }}
      className="fixed top-0 w-full z-50 glass-panel border-b-0 border-white/5 px-6 py-4 flex items-center justify-between"
    >
      <div 
        className="flex items-center gap-2 cursor-pointer group"
        onClick={() => setView("home")}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { setView("home"); } }}
        aria-label="Glow AI Home"
      >
        <Sparkles className="w-5 h-5 text-gold-400 group-hover:text-gold-300 transition-colors" />
        <span className="font-display text-xl tracking-wide font-semibold text-white">
          Glow<span className="text-gold-400">AI</span>
        </span>
      </div>
      
      <nav className="hidden md:flex items-center gap-6 text-sm font-medium tracking-wide text-zinc-300" role="navigation" aria-label="Main Navigation">
        <button 
          onClick={() => setView("home")} 
          aria-current={view === "home" ? "page" : undefined}
          className={`hover:text-gold-400 transition-colors cursor-pointer ${view === "home" ? "text-gold-400 font-semibold" : ""}`}
        >
          Find Salons
        </button>
        <button 
          onClick={() => setView("quiz")} 
          aria-current={view === "quiz" ? "page" : undefined}
          className={`hover:text-gold-400 transition-colors cursor-pointer ${view === "quiz" ? "text-gold-400 font-semibold" : ""}`}
        >
          AI Match
        </button>
        <button 
          onClick={() => setView("simulator")} 
          aria-current={view === "simulator" ? "page" : undefined}
          className={`hover:text-gold-400 transition-colors cursor-pointer ${view === "simulator" ? "text-gold-400 font-semibold" : ""}`}
        >
          AI Simulator
        </button>
        <button 
          onClick={() => setView("price_predictor")} 
          aria-current={view === "price_predictor" ? "page" : undefined}
          className={`hover:text-gold-400 transition-colors cursor-pointer ${view === "price_predictor" ? "text-gold-400 font-semibold" : ""}`}
        >
          Price Predictor
        </button>
        <button 
          onClick={() => setView("wishlist")} 
          aria-current={view === "wishlist" ? "page" : undefined}
          className={`hover:text-gold-400 transition-colors cursor-pointer ${view === "wishlist" ? "text-gold-400 font-semibold" : ""}`}
        >
          Wishlist
        </button>
      </nav>

      {currentUser ? (
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5 text-xs text-gold-400 font-semibold px-3 py-1.5 bg-gold-400/10 border border-gold-400/20 rounded-full">
            <User className="w-3.5 h-3.5" />
            <span>{currentUser.displayName}</span>
          </div>
          <button 
            onClick={onSignOut}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold border border-red-500/20 text-red-400 rounded-full hover:bg-red-500/10 transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Log Out</span>
          </button>
        </div>
      ) : (
        <motion.button 
          whileHover={{ scale: 1.05, boxShadow: "0 0 15px rgba(255, 255, 255, 0.4)" }}
          whileTap={{ scale: 0.95 }}
          onClick={onSignInClick}
          className="px-5 py-2 text-sm font-semibold bg-white text-black rounded-full transition-colors cursor-pointer"
        >
          Sign In
        </motion.button>
      )}
    </motion.header>
  );
}
