import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Sparkles } from "lucide-react";

export function LoadingScreen({ onComplete }: { onComplete: () => void }) {
  const [show, setShow] = useState(true);
  const [particles, setParticles] = useState<{x: number, y: number, scale: number, duration: number, delay: number}[]>([]);

  useEffect(() => {
    const pts = Array.from({ length: 30 }).map(() => ({
      x: typeof window !== 'undefined' ? Math.random() * window.innerWidth : 500,
      y: typeof window !== 'undefined' ? Math.random() * window.innerHeight : 500,
      scale: Math.random() * 0.5 + 0.5,
      duration: Math.random() * 2 + 2,
      delay: Math.random() * 2
    }));
    setParticles(pts);

    const timer = setTimeout(() => {
      setShow(false);
      setTimeout(onComplete, 300); // Wait for exit animation
    }, 150);
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8, ease: "easeInOut" }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-luxury-black overflow-hidden"
        >
          {/* Floating shimmers */}
          <motion.div
            animate={{
              scale: [1, 1.2, 1],
              opacity: [0.1, 0.2, 0.1],
            }}
            transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
            className="absolute w-[600px] h-[600px] bg-gold-500/20 rounded-full blur-[120px]"
          />
          
          <div className="relative flex flex-col items-center">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
              className="mb-8 relative"
            >
              <div className="w-24 h-24 rounded-full border border-gold-400/20 border-t-gold-400 absolute inset-0" />
              <div className="w-24 h-24 flex items-center justify-center">
                <Sparkles className="w-8 h-8 text-gold-400" />
              </div>
            </motion.div>
            
            <h2 className="text-2xl md:text-3xl font-display text-transparent bg-clip-text bg-gradient-to-r from-gold-300 via-gold-500 to-gold-600 mb-4 text-center tracking-wide">
              Preparing Your<br/>Beauty Experience
            </h2>
            
            <div className="flex gap-2">
              <motion.div animate={{ y: [0, -5, 0], opacity: [0.3, 1, 0.3] }} transition={{ duration: 1, repeat: Infinity, delay: 0 }} className="w-1.5 h-1.5 bg-gold-400 rounded-full" />
              <motion.div animate={{ y: [0, -5, 0], opacity: [0.3, 1, 0.3] }} transition={{ duration: 1, repeat: Infinity, delay: 0.2 }} className="w-1.5 h-1.5 bg-gold-400 rounded-full" />
              <motion.div animate={{ y: [0, -5, 0], opacity: [0.3, 1, 0.3] }} transition={{ duration: 1, repeat: Infinity, delay: 0.4 }} className="w-1.5 h-1.5 bg-gold-400 rounded-full" />
            </div>
          </div>
          
          {/* Floating particles */}
          {particles.map((p, i) => (
             <motion.div 
               key={i}
               initial={{ x: p.x, y: p.y, scale: p.scale }}
               animate={{ 
                 y: [null, p.y - 100 - (Math.random() * 50)],
                 opacity: [0, 0.8, 0]
               }}
               transition={{
                 duration: p.duration,
                 repeat: Infinity,
                 delay: p.delay
               }}
               className="absolute w-1 h-1 bg-gold-300 rounded-full shadow-[0_0_8px_rgba(253,224,71,0.8)]"
             />
          ))}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
