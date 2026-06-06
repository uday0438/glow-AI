import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Calculator, Sparkles, Check } from "lucide-react";
import { ViewState } from "../types";

export function PricePredictor({ setView }: { setView: (v: ViewState) => void }) {
  const [area, setArea] = useState("");
  const [category, setCategory] = useState("");
  const [service, setService] = useState("");
  
  const [isCalculating, setIsCalculating] = useState(false);
  const [prediction, setPrediction] = useState<{ min: number, max: number } | null>(null);

  const handlePredict = () => {
    if (!area || !category || !service) return;
    
    setIsCalculating(true);
    setPrediction(null);
    
    setTimeout(() => {
      setIsCalculating(false);
      let base = 1000;
      if (category === "Luxury") base *= 2.5;
      if (category === "Standard Premium") base *= 1.5;
      if (service === "Bridal Makeup") base += 10000;
      if (service === "Hair Color") base += 4000;
      if (service === "Facial") base += 2000;
      
      setPrediction({ min: base * 0.9, max: base * 1.2 });
    }, 2000);
  };

  const getBasePriceExample = (cat: string, srv: string) => {
    let p = 1000;
    if(cat==="Luxury") p*=2.5;
    if(cat==="Standard Premium") p*=1.5;
    if(srv==="Bridal Makeup") p+=10000;
    if(srv==="Hair Color") p+=4000;
    if(srv==="Facial") p+=2000;
    return p.toLocaleString();
  };

  return (
    <div className="min-h-screen pt-32 px-6 pb-24 max-w-7xl mx-auto flex flex-col md:flex-row gap-12 items-center">
      <div className="flex-1 w-full">
         <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass-panel mb-6 border border-gold-500/20">
            <Calculator className="w-4 h-4 text-gold-400" />
            <span className="text-xs font-medium tracking-widest text-gold-300 uppercase">AI Analytics Tool</span>
         </div>
         <h1 className="text-4xl md:text-5xl font-display mb-6 leading-tight">Predict Your Salon<br/>Experience Cost</h1>
         <p className="text-zinc-400 text-lg mb-10 leading-relaxed">
           Avoid surprises. Our AI analyzes pricing data across Bangalore's premium salons to give you an accurate cost estimate.
         </p>
         
         <div className="glass-panel p-8 rounded-3xl space-y-6">
            <div>
               <label className="block text-sm font-medium text-zinc-300 mb-3">Select Area</label>
               <div className="flex flex-wrap gap-3">
                 {["Indiranagar", "Koramangala", "Whitefield", "Jayanagar", "Lavelle Road"].map(a => (
                   <button 
                     key={a}
                     onClick={() => setArea(a)}
                     className={`py-2 px-4 rounded-full border text-sm transition-all flex-grow md:flex-grow-0 ${area === a ? 'border-gold-400 bg-gold-400/10 text-gold-300' : 'border-white/10 text-zinc-400 hover:border-white/30'}`}
                   >
                     {a}
                   </button>
                 ))}
               </div>
            </div>
            
            <div>
               <label className="block text-sm font-medium text-zinc-300 mb-3">Salon Category</label>
               <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                 {["Standard Premium", "Luxury", "Celebrity Stylist"].map(c => (
                   <button 
                     key={c}
                     onClick={() => setCategory(c)}
                     className={`py-3 px-4 rounded-xl border text-sm transition-all ${category === c ? 'border-gold-400 bg-gold-400/10 text-gold-300 text-center' : 'border-white/10 text-zinc-400 hover:border-white/30 text-center'}`}
                   >
                     {c}
                   </button>
                 ))}
               </div>
            </div>
            
            <div>
               <label className="block text-sm font-medium text-zinc-300 mb-3">Service Type</label>
               <select 
                 value={service}
                 onChange={e => setService(e.target.value)}
                 className="w-full bg-black/50 border border-white/10 rounded-xl py-4 px-4 text-white focus:outline-none focus:border-gold-400/50 appearance-none focus:ring-1 focus:ring-gold-500/50"
               >
                 <option value="" disabled>Select a service</option>
                 <option value="Haircut & Styling">Haircut & Styling</option>
                 <option value="Hair Color">Global Hair Color / Balayage</option>
                 <option value="Bridal Makeup">Bridal Makeup Package</option>
                 <option value="Facial">Premium Facial</option>
               </select>
            </div>
            
            <motion.button 
              whileHover={!(!area || !category || !service || isCalculating) ? { scale: 1.02, boxShadow: "0 0 20px rgba(234, 179, 8, 0.4)" } : {}}
              whileTap={!(!area || !category || !service || isCalculating) ? { scale: 0.98 } : {}}
              onClick={handlePredict}
              disabled={!area || !category || !service || isCalculating}
              className="w-full py-4 bg-gold-500 text-black disabled:bg-white/10 disabled:text-zinc-500 disabled:cursor-not-allowed font-medium rounded-xl transition-colors flex items-center justify-center gap-2 mt-4"
            >
              {isCalculating ? <Sparkles className="w-5 h-5 animate-spin" /> : <Calculator className="w-5 h-5" />}
              {isCalculating ? <span className="text-zinc-400">Analyzing Market Data...</span> : "Predict Cost"}
            </motion.button>
         </div>
      </div>
      
      <div className="flex-1 w-full flex items-center justify-center">
         <AnimatePresence mode="wait">
            {!prediction && !isCalculating && (
               <motion.div 
                 key="empty"
                 initial={{ opacity: 0 }}
                 animate={{ opacity: 1 }}
                 exit={{ opacity: 0 }}
                 className="w-full max-w-sm aspect-square rounded-full border border-dashed border-white/10 flex items-center justify-center bg-white/5 backdrop-blur-md"
               >
                  <div className="text-center text-zinc-500">
                    <Calculator className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>Enter details to see prediction</p>
                  </div>
               </motion.div>
            )}
            
            {isCalculating && (
               <motion.div 
                 key="calculating"
                 initial={{ opacity: 0, scale: 0.9 }}
                 animate={{ opacity: 1, scale: 1 }}
                 exit={{ opacity: 0, scale: 0.9 }}
                 className="w-full max-w-sm aspect-square rounded-full border border-gold-500/20 flex flex-col items-center justify-center relative bg-gold-500/5 backdrop-blur-md"
               >
                  <motion.div 
                    animate={{ rotate: 360 }}
                    transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                    className="absolute inset-0 border-2 border-transparent border-t-gold-400 rounded-full"
                  />
                  <Sparkles className="w-10 h-10 text-gold-400 animate-pulse mb-6" />
                  <div className="text-gold-300 font-mono text-xl space-y-2 text-center opacity-70 tracking-widest">
                    <p>0x<motion.span animate={{ opacity: [0, 1, 0] }} transition={{ repeat: Infinity, duration: 0.5 }}>E</motion.span>34F</p>
                    <p>C<motion.span animate={{ opacity: [0, 1, 0] }} transition={{ repeat: Infinity, duration: 0.7 }}>A</motion.span>LC</p>
                  </div>
               </motion.div>
            )}
            
            {prediction && (
               <motion.div 
                 key="result"
                 initial={{ opacity: 0, scale: 0.9, y: 20 }}
                 animate={{ opacity: 1, scale: 1, y: 0 }}
                 className="w-full max-w-md relative"
               >
                  {/* Decorative background glow */}
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-green-500/20 rounded-full blur-[100px] pointer-events-none" />
                  
                  <div className="glass-panel p-10 rounded-3xl text-center relative z-10 border border-green-500/30">
                     <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-6 text-green-400 border border-green-400/20">
                        <Check className="w-8 h-8" />
                     </div>
                     <h3 className="text-sm font-medium uppercase tracking-widest text-zinc-400 mb-3">Estimated Range</h3>
                     <div className="text-4xl md:text-5xl font-display text-transparent bg-clip-text bg-gradient-to-r from-gold-300 to-gold-600 mb-8 font-semibold">
                        ₹{Math.round(prediction.min).toLocaleString()} - ₹{Math.round(prediction.max).toLocaleString()}
                     </div>
                     
                     <div className="space-y-4 pt-6 border-t border-white/10 text-left text-sm text-zinc-300">
                        <p className="flex justify-between items-center"><span className="text-zinc-400">Base Rate</span> <span className="font-mono text-white">₹{getBasePriceExample(category, service)}</span></p>
                        <p className="flex justify-between items-center"><span className="text-zinc-400">Location Premium ({area})</span> <span className="text-red-400 font-mono">+15%</span></p>
                        <p className="flex justify-between items-center"><span className="text-zinc-400">Tax (18% GST)</span> <span className="text-red-400 font-mono">+18%</span></p>
                     </div>
                     
                     <motion.button 
                       whileHover={{ scale: 1.02, boxShadow: "0 0 20px rgba(255, 255, 255, 0.15)" }}
                       whileTap={{ scale: 0.98 }}
                       onClick={() => setView("home")}
                       className="w-full mt-10 py-4 bg-white/10 rounded-xl text-white font-medium border border-white/10 transition-colors"
                     >
                       Find Salons Matching This
                     </motion.button>
                  </div>
               </motion.div>
            )}
         </AnimatePresence>
      </div>
    </div>
  );
}
