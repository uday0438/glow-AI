import React, { useState, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Camera, Upload, Sparkles, Wand2, ArrowRight } from "lucide-react";
import { ViewState } from "../types";

export function HairstyleSimulator({ setView }: { setView: (v: ViewState) => void }) {
  const [selfie, setSelfie] = useState<string | null>(null);
  const [selectedStyle, setSelectedStyle] = useState<string>("French Balayage");
  const [isSimulating, setIsSimulating] = useState(false);
  const [generatedResult, setGeneratedResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isAnalyzingFace, setIsAnalyzingFace] = useState(false);
  const [faceAnalysis, setFaceAnalysis] = useState<any | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = async () => {
      if (typeof reader.result === "string") {
        const imageBase64 = reader.result;
        setSelfie(imageBase64);
        setGeneratedResult(null);
        setError(null);
        setFaceAnalysis(null);
        
        setIsAnalyzingFace(true);
        try {
          const res = await fetch("/api/simulate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ image: imageBase64 })
          });
          if (res.ok) {
            const data = await res.json();
            setFaceAnalysis(data);
          } else {
            console.warn("Face analysis request failed");
          }
        } catch (err) {
          console.error("Error analyzing face:", err);
        } finally {
          setIsAnalyzingFace(false);
        }
      }
    };
    reader.readAsDataURL(file);
  };

  const triggerGeneration = async () => {
    if (!selfie) return;
    setIsSimulating(true);
    setError(null);
    try {
      const response = await fetch("/api/generate-style", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: selfie, style: selectedStyle }),
      });
      if (!response.ok) {
        throw new Error("Failed to generate hairstyle overlay");
      }
      const data = await response.json();
      if (data.resultImage) {
        setGeneratedResult(data.resultImage);
      } else {
        throw new Error("Invalid response from image model");
      }
    } catch (err) {
      console.error(err);
      setError("An error occurred during Imagen 3 hairstyle generation. Please try again.");
    } finally {
      setIsSimulating(false);
    }
  };

  return (
    <div className="min-h-screen pt-32 px-6 pb-24 max-w-7xl mx-auto flex flex-col items-center">
      <div className="text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-display mb-4 flex items-center justify-center gap-3">
          <Sparkles className="w-8 h-8 text-gold-400" /> Generative Hairstyle Simulator
        </h1>
        <p className="text-zinc-400 text-lg max-w-2xl mx-auto">
          Upload a photo of yourself and select a signature haircut style to generate a realistic preview using Imagen 3.
        </p>
      </div>

      <input 
        type="file" 
        accept="image/*" 
        ref={fileInputRef} 
        onChange={handleFileChange}
        className="hidden" 
      />

      <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-2 gap-12 items-start mt-6">
        
        {/* Left Side: Upload & Hairstyle Selection */}
        <div className="glass-panel p-8 rounded-3xl space-y-6">
          <h3 className="text-xl font-display border-b border-white/10 pb-4">1. Upload Selfie</h3>
          
          {!selfie ? (
            <div 
              onClick={() => fileInputRef.current?.click()}
              className="border-dashed border-2 border-white/20 hover:border-gold-400/50 hover:bg-white/5 transition-all p-12 rounded-2xl text-center cursor-pointer group flex flex-col items-center justify-center min-h-[220px]"
            >
              <Upload className="w-10 h-10 text-gold-400 mb-4 group-hover:scale-110 transition-transform" />
              <p className="text-zinc-300 font-medium">Click to upload your photo</p>
              <p className="text-xs text-zinc-500 mt-1">Accepts PNG, JPG, JPEG</p>
            </div>
          ) : (
            <div className="relative aspect-square rounded-2xl overflow-hidden border border-white/10 bg-black/40 max-h-[300px] mx-auto">
              <img src={selfie} alt="Selfie upload" className="w-full h-full object-cover" />
              <button 
                onClick={() => {
                  setSelfie(null);
                  setGeneratedResult(null);
                }}
                className="absolute top-3 right-3 px-3 py-1.5 bg-black/60 hover:bg-black/80 rounded-lg text-xs font-semibold text-red-400 transition-colors border border-white/10"
              >
                Change Photo
              </button>
            </div>
          )}

          <div className="space-y-4 pt-4 border-t border-white/10">
            <h3 className="text-xl font-display pb-2">2. Choose Haircut Style</h3>
            <div className="grid grid-cols-3 gap-3">
              {["French Balayage", "Modern Shag", "Classic Fade"].map((style) => (
                <button
                  key={style}
                  onClick={() => setSelectedStyle(style)}
                  className={`py-3 text-xs font-semibold rounded-xl border uppercase tracking-wider transition-all ${
                    selectedStyle === style 
                      ? "border-gold-400 bg-gold-500/10 text-gold-300 shadow-md shadow-gold-500/5" 
                      : "border-white/10 text-zinc-400 hover:border-white/20 hover:text-white"
                  }`}
                >
                  {style}
                </button>
              ))}
            </div>
          </div>

          {error && <p className="text-red-400 text-xs text-center">{error}</p>}

          <button
            onClick={triggerGeneration}
            disabled={!selfie || isSimulating}
            className="w-full py-4 bg-gold-500 text-black font-bold rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-gold-500/10 transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            {isSimulating ? (
              <>
                <Wand2 className="w-5 h-5 animate-spin" />
                Imagen 3 rendering style...
              </>
            ) : (
              <>
                <Wand2 className="w-5 h-5" />
                Generate AI Makeover
              </>
            )}
          </button>
        </div>

        {/* Right Side: Simulation Result Display */}
        <div className="glass-panel p-8 rounded-3xl min-h-[460px] flex flex-col items-center justify-center text-center relative overflow-hidden">
          <AnimatePresence mode="wait">
            {isSimulating ? (
              <motion.div 
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-6"
              >
                <div className="relative w-28 h-28 mx-auto">
                  <motion.div 
                    animate={{ rotate: 360 }}
                    transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                    className="absolute inset-0 border-4 border-gold-400/20 border-t-gold-400 rounded-full"
                  />
                  <Wand2 className="w-8 h-8 text-gold-400 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
                </div>
                <h4 className="text-lg font-display text-gold-300">Processing Overlay</h4>
                <p className="text-xs text-zinc-400 max-w-xs mx-auto leading-relaxed">
                  Imagen 3 is aligning the selected hairstyle to your facial contours and generating a photorealistic simulation.
                </p>
              </motion.div>
            ) : isAnalyzingFace ? (
              <motion.div 
                key="face_analyzing"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-6"
              >
                <div className="relative w-28 h-28 mx-auto flex items-center justify-center">
                  <motion.div 
                    animate={{ rotate: -360 }}
                    transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                    className="absolute inset-0 border-4 border-dashed border-gold-400/30 rounded-full"
                  />
                  <motion.div 
                    animate={{ scale: [1, 1.15, 1] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                    className="w-12 h-12 bg-gold-400/10 rounded-full flex items-center justify-center text-gold-400"
                  >
                    <Sparkles className="w-6 h-6" />
                  </motion.div>
                </div>
                <h4 className="text-lg font-display text-gold-300">AI Facial Structure Scanning</h4>
                <p className="text-xs text-zinc-400 max-w-xs mx-auto leading-relaxed">
                  Analyzing face shape, skin tone values, and natural hair density parameters for customized style recommendations...
                </p>
              </motion.div>
            ) : generatedResult ? (
              <motion.div 
                key="result"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="w-full space-y-6"
              >
                <h4 className="text-2xl font-display text-gold-300 flex items-center justify-center gap-2">
                  <Sparkles className="w-5 h-5 fill-gold-400" />
                  Your AI Transformation
                </h4>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="rounded-xl overflow-hidden border border-white/10 aspect-square">
                    <p className="text-[10px] text-zinc-500 bg-white/5 py-1 uppercase tracking-widest text-center">Before</p>
                    <img src={selfie || ""} alt="Original" className="w-full h-full object-cover" />
                  </div>
                  <div className="rounded-xl overflow-hidden border border-gold-500/20 aspect-square">
                    <p className="text-[10px] text-gold-400 bg-gold-400/10 py-1 uppercase tracking-widest text-center">AI After</p>
                    <img src={generatedResult} alt="Generated Haircut" className="w-full h-full object-cover" />
                  </div>
                </div>

                <div className="p-4 bg-gold-500/5 border border-gold-500/20 rounded-xl text-left">
                  <span className="text-xs font-semibold text-gold-400 uppercase tracking-widest block mb-1">Style Insight</span>
                  <p className="text-xs text-zinc-300 leading-relaxed font-light">
                    The {selectedStyle} provides soft framing and complements your features. You can book this exact look directly at nearby salons.
                  </p>
                </div>

                <button 
                  onClick={() => setView("home")}
                  className="px-6 py-3 bg-white text-black font-semibold rounded-xl text-sm flex items-center justify-center gap-2 mx-auto transition-transform hover:scale-105 cursor-pointer"
                >
                  Book This Look <ArrowRight className="w-4 h-4" />
                </button>
              </motion.div>
            ) : faceAnalysis ? (
              <motion.div 
                key="analysis_result"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full space-y-6 text-left"
              >
                <h4 className="text-xl font-display text-gold-300 border-b border-white/10 pb-3 flex items-center gap-2">
                  <Sparkles className="w-5 h-5 fill-gold-400" />
                  AI Face Metrics Report
                </h4>
                
                <div className="grid grid-cols-3 gap-3">
                  <div className="bg-white/5 p-3 rounded-xl border border-white/5 text-center">
                    <span className="text-[9px] text-zinc-500 uppercase tracking-wider block mb-1">Face Shape</span>
                    <span className="text-xs font-semibold text-white">{faceAnalysis.faceShape || "Oval"}</span>
                  </div>
                  <div className="bg-white/5 p-3 rounded-xl border border-white/5 text-center">
                    <span className="text-[9px] text-zinc-500 uppercase tracking-wider block mb-1">Skin Tone</span>
                    <span className="text-xs font-semibold text-white">{faceAnalysis.skinTone || "Warm Honey"}</span>
                  </div>
                  <div className="bg-white/5 p-3 rounded-xl border border-white/5 text-center">
                    <span className="text-[9px] text-zinc-500 uppercase tracking-wider block mb-1">Hair Type</span>
                    <span className="text-xs font-semibold text-white">{faceAnalysis.hairType || "Thick/Wavy"}</span>
                  </div>
                </div>

                <div className="space-y-3 pt-3">
                  <span className="text-xs font-semibold text-gold-400 uppercase tracking-widest block">AI-Matched Style Packages</span>
                  <div className="space-y-2.5 max-h-[220px] overflow-y-auto pr-1">
                    {faceAnalysis.recommendations && faceAnalysis.recommendations.map((rec: any, idx: number) => (
                      <div key={idx} className="bg-zinc-900/50 p-3 rounded-xl border border-white/5 flex items-start justify-between gap-4">
                        <div className="space-y-1">
                          <span className="text-xs font-semibold text-white block">{rec.title}</span>
                          <span className="text-[10px] text-zinc-400 leading-normal block font-light">{rec.description}</span>
                        </div>
                        <span className="text-[10px] font-bold text-gold-400 bg-gold-400/10 px-2 py-0.5 rounded-full border border-gold-400/20 whitespace-nowrap">
                          {rec.matchRate}% Match
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <p className="text-[10px] text-zinc-500 text-center italic pt-2">
                  Select a haircut style on the left to generate your Imagen 3 preview.
                </p>
              </motion.div>
            ) : (
              <motion.div 
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-zinc-500 space-y-3"
              >
                <Wand2 className="w-12 h-12 text-zinc-600 mx-auto mb-4" />
                <h4 className="text-lg font-display text-zinc-400">Makeover Preview</h4>
                <p className="text-xs max-w-xs mx-auto leading-relaxed">
                  Upload a photo and trigger the AI model to see a realistic preview of your selected haircut style here.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

      </div>
    </div>
  );
}
