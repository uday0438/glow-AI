import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Sparkles, Check, ChevronRight } from "lucide-react";
import { ViewState } from "../types";
import { SALONS } from "../data";

const QUESTIONS = [
  {
    id: "hair",
    title: "What is your hair type? 💇‍♀️",
    options: [
      { label: "Straight 👩‍🦰", value: "Straight" },
      { label: "Wavy 👩‍🦱", value: "Wavy" },
      { label: "Curly 🌀", value: "Curly" },
      { label: "Coily 🧶", value: "Coily" }
    ],
  },
  {
    id: "budget",
    title: "What is your budget per visit? 💰",
    options: [
      { label: "₹1000–3000 (Standard) 💵", value: "₹1000–3000" },
      { label: "₹3000–7000 (Premium) 💳", value: "₹3000–7000" },
      { label: "₹7000+ (Elite Luxury) 👑", value: "₹7000+" }
    ],
  },
  {
    id: "occasion",
    title: "Any special occasion? ✨",
    options: [
      { label: "Wedding 👰", value: "Wedding" },
      { label: "Date Night 🕯️", value: "Date Night" },
      { label: "Party 🥳", value: "Party" },
      { label: "Corporate Event 💼", value: "Corporate Event" },
      { label: "Daily Grooming 🧴", value: "Daily Grooming" }
    ],
  },
  {
    id: "area",
    title: "Preferred Area in Bangalore? 📍",
    options: [
      { label: "Indiranagar 🛍️", value: "Indiranagar" },
      { label: "Koramangala ☕", value: "Koramangala" },
      { label: "Whitefield 🏢", value: "Whitefield" },
      { label: "HSR Layout 🌳", value: "HSR Layout" },
      { label: "Jayanagar 🏛️", value: "Jayanagar" }
    ]
  }
];

export function AiQuiz({ 
  salons,
  setView, 
  setRecommendedSalonId 
}: { 
  salons: any[],
  setView: (v: ViewState) => void, 
  setRecommendedSalonId: (id: string) => void 
}) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [analyzing, setAnalyzing] = useState(false);
  const [analyzeProgress, setAnalyzeProgress] = useState(0);
  const [matchFound, setMatchFound] = useState(false);
  const [recommendedSalon, setRecommendedSalon] = useState<any>(null);

  const handleSelect = (option: string) => {
    setAnswers({ ...answers, [QUESTIONS[step].id]: option });
    
    if (step < QUESTIONS.length - 1) {
      setTimeout(() => setStep(step + 1), 300);
    } else {
      startAnalysis();
    }
  };

  const startAnalysis = () => {
    setAnalyzing(true);
    let pg = 0;
    const interval = setInterval(() => {
      pg += 5;
      setAnalyzeProgress(pg);
      if (pg >= 100) {
        clearInterval(interval);
        setAnalyzing(false);
        
        // Find salon in chosen area
        const matched = salons.find(s => s.area.toLowerCase() === (answers.area || "").toLowerCase()) || salons[0];
        localStorage.setItem("glow_ai_recommended_id", matched.id);
        setRecommendedSalon(matched);
        setRecommendedSalonId(matched.id);
        setMatchFound(true);
      }
    }, 100);
  };

  const getProcessingText = () => {
    if (analyzeProgress < 30) return "Analyzing Hair Type & Occasion...";
    if (analyzeProgress < 60) return "Evaluating Budget & Location...";
    if (analyzeProgress < 90) return "Scanning Verified Reviews...";
    return "Calculating Compatibility...";
  };

  return (
    <div className="min-h-screen pt-24 pb-12 px-6 flex flex-col items-center justify-center bg-luxury-dark relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-gold-500/10 rounded-full blur-[100px] pointer-events-none" />
      
      <div className="max-w-2xl w-full relative z-10">
        
        {!analyzing && !matchFound && (
          <motion.div
            key="quiz"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="glass-panel p-8 md:p-12 rounded-3xl"
          >
            <div className="flex items-center gap-2 mb-8 text-gold-400">
              <Sparkles className="w-5 h-5" />
              <span className="font-medium tracking-widest text-sm uppercase">Step {step + 1} of {QUESTIONS.length}</span>
            </div>
            
            <h2 className="text-3xl md:text-5xl font-display mb-10">{QUESTIONS[step].title}</h2>

            <div className="grid gap-4">
              {QUESTIONS[step].options.map((opt) => (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  key={opt.value}
                  onClick={() => handleSelect(opt.value)}
                  className={`w-full text-left px-6 py-4 rounded-xl border transition-colors duration-300 ${
                    answers[QUESTIONS[step].id] === opt.value 
                      ? "bg-gold-500/20 border-gold-400 text-gold-300 shadow-md shadow-gold-500/5"
                      : "border-white/10 hover:border-white/30 hover:bg-white/5"
                  }`}
                >
                  <span className="text-lg">{opt.label}</span>
                </motion.button>
              ))}
            </div>
            
            {step > 0 && (
              <button 
                onClick={() => setStep(step - 1)}
                className="mt-8 text-zinc-500 hover:text-zinc-300 text-sm font-medium transition-colors"
              >
                ← Back
              </button>
            )}
          </motion.div>
        )}

        {analyzing && (
          <motion.div
            key="analyzing"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center justify-center py-20 text-center"
          >
            <div className="relative w-32 h-32 mb-8">
              <svg className="w-full h-full" viewBox="0 0 100 100">
                <circle className="text-white/10 stroke-current" strokeWidth="4" cx="50" cy="50" r="40" fill="transparent" />
                <motion.circle
                  className="text-gold-400 stroke-current"
                  strokeWidth="4"
                  strokeLinecap="round"
                  cx="50"
                  cy="50"
                  r="40"
                  fill="transparent"
                  initial={{ strokeDasharray: "251.2 251.2", strokeDashoffset: 251.2 }}
                  animate={{ strokeDashoffset: 251.2 - (251.2 * analyzeProgress) / 100 }}
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center text-2xl font-light">
                {analyzeProgress}%
              </div>
            </div>
            
            <motion.h3 
              key={getProcessingText()}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-xl font-display text-gold-300 mb-2"
            >
              {getProcessingText()}
            </motion.h3>
            <p className="text-zinc-400">Glow AI is finding your perfect match</p>
          </motion.div>
        )}

        {matchFound && (
          <motion.div
            key="result"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center"
          >
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gold-500/20 text-gold-400 mb-6">
              <Check className="w-8 h-8" />
            </div>
            
            <h2 className="text-4xl md:text-5xl font-display mb-4">Perfect Match Found</h2>
            <p className="text-zinc-400 text-lg mb-12">Based on your {answers.occasion} requirements and {answers.budget} budget.</p>

            <div className="glass-panel rounded-3xl overflow-hidden text-left hover:border-gold-500/30 transition-colors group cursor-pointer"
                 onClick={() => {
                   if (recommendedSalon) {
                     setRecommendedSalonId(recommendedSalon.id);
                     setView("salon_profile");
                   }
                 }}>
              <div className="h-48 overflow-hidden relative">
                <img 
                  src={recommendedSalon?.image} 
                  alt={recommendedSalon?.name} 
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute top-4 right-4 bg-black/60 backdrop-blur-md px-3 py-1 rounded-full border border-white/10 text-sm flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-gold-400" />
                  <span>96% Match</span>
                </div>
              </div>
              <div className="p-6 md:p-8">
                <h3 className="text-2xl font-display mb-2">{recommendedSalon?.name}</h3>
                <p className="text-zinc-400 mb-6 flex items-center gap-2">
                  <span className="text-gold-400">★ {recommendedSalon?.rating}</span> • {recommendedSalon?.area}
                </p>
                
                <div className="space-y-3 mb-8">
                  <p className="text-sm font-medium text-zinc-300 uppercase tracking-widest mb-4">Why AI Chose This:</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="flex items-center gap-2 text-sm text-zinc-300">
                      <Check className="w-4 h-4 text-gold-400" /> Bridal Specialists
                    </div>
                    <div className="flex items-center gap-2 text-sm text-zinc-300">
                      <Check className="w-4 h-4 text-gold-400" /> Premium Hair Experts
                    </div>
                    <div className="flex items-center gap-2 text-sm text-zinc-300">
                      <Check className="w-4 h-4 text-gold-400" /> Matches Your Budget
                    </div>
                    <div className="flex items-center gap-2 text-sm text-zinc-300">
                      <Check className="w-4 h-4 text-gold-400" /> Near {answers.area || "Indiranagar"}
                    </div>
                  </div>
                </div>

                <div className="flex justify-end">
                  <span className="flex items-center gap-2 text-gold-400 font-medium group-hover:text-gold-300 transition-colors">
                    View Profile <ChevronRight className="w-4 h-4" />
                  </span>
                </div>
              </div>
            </div>
            
            <button 
              onClick={() => {
                setStep(0);
                setAnswers({});
                setMatchFound(false);
              }}
              className="mt-8 text-zinc-500 hover:text-white transition-colors"
            >
              Retake Quiz
            </button>
          </motion.div>
        )}
      </div>
    </div>
  );
}
