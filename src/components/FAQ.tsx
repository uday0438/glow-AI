import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { HelpCircle, MessageSquareText, ThumbsUp, ThumbsDown, Search } from "lucide-react";

const FAQ_DATA = [
  {
    category: "AI Tools",
    question: "How does Glow AI choose my perfect salon?",
    answer: "Our AI matches you based on over 50 data points including your specific hair/skin type, budget, preferred location, and real customer reviews. It even analyzes the expertise of individual stylists at each luxury salon to ensure a perfect fit."
  },
  {
    category: "Pricing",
    question: "Are the salon prices shown accurate?",
    answer: "Yes, our prices are synced directly with our partner salons in real-time. Our AI Price Predictor can also account for taxes, weekend surges, and specialized requests like premium color ingredients."
  },
  {
    category: "Booking",
    question: "Can I cancel or reschedule my booking?",
    answer: "Absolutely. All luxury bookings made through Glow AI can be rescheduled or cancelled up to 24 hours before the appointment time with no penalty, ensuring your peace of mind."
  },
  {
    category: "Booking",
    question: "Are these truly luxury and verified salons?",
    answer: "We only partner with Bangalore's top 5% of salons. Every salon on Glow AI undergoes a rigorous vetting process for hygiene, product quality, ambiance, and staff expertise."
  }
];

const CATEGORIES = ["All", "Booking", "Pricing", "AI Tools"];

export function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const [activeCategory, setActiveCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [votes, setVotes] = useState<Record<string, "helpful" | "unhelpful" | null>>({});

  const filteredFaqs = FAQ_DATA.filter(
    faq => (activeCategory === "All" || faq.category === activeCategory) &&
           (faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
            faq.answer.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const handleVote = (question: string, voteType: "helpful" | "unhelpful") => {
    setVotes(prev => ({
      ...prev,
      [question]: prev[question] === voteType ? null : voteType // Toggle vote
    }));
  };

  const handleContactSupport = () => {
    const event = new CustomEvent("trigger-concierge-chat", {
      detail: { message: "Hi, I couldn't find the answer to my question in the FAQ. I need help finding the right luxury salon." }
    });
    window.dispatchEvent(event);
  };

  return (
    <div className="py-24 px-6 max-w-4xl mx-auto">
      <div className="text-center mb-12">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass-panel mb-6 border border-white/10">
          <HelpCircle className="w-4 h-4 text-gold-400" />
          <span className="text-xs font-medium tracking-widest text-zinc-300 uppercase">Need Help?</span>
        </div>
        <h2 className="text-3xl md:text-5xl font-display mb-4">Frequently Asked Questions</h2>
        <p className="text-zinc-400 text-lg">Everything you need to know about your luxury beauty experience.</p>
      </div>

      {/* Search Bar */}
      <div className="relative max-w-md mx-auto mb-10">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500" />
        <input 
          type="text"
          value={searchQuery}
          onChange={(e) => {
            setSearchQuery(e.target.value);
            setOpenIndex(null); // Close accordion on search change
          }}
          placeholder="Search questions or keywords..."
          className="w-full bg-white/5 border border-white/10 rounded-full py-4 pl-12 pr-6 text-sm text-white focus:outline-none focus:border-gold-500/50 transition-colors placeholder:text-zinc-500"
        />
      </div>

      {/* Category Tabs */}
      <div className="flex flex-wrap justify-center gap-3 mb-10">
        {CATEGORIES.map(cat => (
          <button
            key={cat}
            onClick={() => {
              setActiveCategory(cat);
              setOpenIndex(null); // Reset accordion state when changing category
            }}
            className={`px-5 py-2.5 rounded-full text-sm font-medium transition-all ${
              activeCategory === cat
                ? "bg-gold-500 text-black shadow-lg shadow-gold-500/20 font-semibold"
                : "border border-white/10 text-zinc-400 hover:border-white/30 hover:bg-white/5"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* FAQ Accordion */}
      <div className="space-y-4 mb-16">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeCategory + "_" + searchQuery}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="space-y-4"
          >
            {filteredFaqs.length === 0 ? (
              <div className="text-center py-12 glass-panel rounded-2xl border border-white/5">
                <p className="text-zinc-500 text-sm">No matching questions found.</p>
              </div>
            ) : (
              filteredFaqs.map((faq, index) => {
                const isOpen = openIndex === index;
                
                return (
                  <div 
                    key={index}
                    className={`border border-white/10 rounded-2xl overflow-hidden transition-colors duration-300 ${isOpen ? 'bg-white/5 border-gold-500/30' : 'glass-panel hover:bg-white/5'}`}
                  >
                    <button
                      onClick={() => setOpenIndex(isOpen ? null : index)}
                      aria-expanded={isOpen}
                      aria-controls={`faq-content-${index}`}
                      id={`faq-btn-${index}`}
                      className="w-full px-6 py-5 flex items-center justify-between text-left focus:outline-none cursor-pointer"
                    >
                      <span className="text-lg font-medium text-white pr-8">{faq.question}</span>
                      
                      {/* Rotating Plus/Minus Icon */}
                      <motion.div
                        animate={{ rotate: isOpen ? 180 : 0 }}
                        transition={{ duration: 0.3, ease: "easeInOut" }}
                        className="flex-shrink-0 w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-gold-400"
                      >
                        <svg className="w-5 h-5 text-gold-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                          <line x1="12" y1="5" x2="12" y2="19" className={`origin-center transition-all duration-300 ${isOpen ? 'rotate-90 opacity-0 scale-y-0' : ''}`} />
                          <line x1="5" y1="12" x2="19" y2="12" />
                        </svg>
                      </motion.div>
                    </button>
                    
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          id={`faq-content-${index}`}
                          role="region"
                          aria-labelledby={`faq-btn-${index}`}
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.3, ease: "easeInOut" }}
                        >
                          <div className="px-6 pb-6 pt-2 text-zinc-400 leading-relaxed border-t border-white/5">
                            <p className="mb-4">{faq.answer}</p>
                            
                            {/* Helpful/Unhelpful feedback voting buttons */}
                            <div className="flex items-center justify-between mt-4 pt-4 border-t border-white/5 text-xs text-zinc-500">
                              <span>Was this answer helpful?</span>
                              <div className="flex gap-2">
                                <button 
                                  onClick={() => handleVote(faq.question, "helpful")}
                                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border transition-all ${
                                    votes[faq.question] === "helpful" 
                                      ? "border-green-500/50 bg-green-500/10 text-green-400 font-medium" 
                                      : "border-white/5 hover:border-white/20 text-zinc-400"
                                  }`}
                                >
                                  <ThumbsUp className="w-3.5 h-3.5" /> Helpful
                                </button>
                                <button 
                                  onClick={() => handleVote(faq.question, "unhelpful")}
                                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border transition-all ${
                                    votes[faq.question] === "unhelpful" 
                                      ? "border-red-500/50 bg-red-500/10 text-red-400 font-medium" 
                                      : "border-white/5 hover:border-white/20 text-zinc-400"
                                  }`}
                                >
                                  <ThumbsDown className="w-3.5 h-3.5" /> Unhelpful
                                </button>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Contact Support Section */}
      <div className="glass-panel p-8 rounded-3xl text-center border border-white/5 max-w-xl mx-auto">
        <h3 className="text-xl font-display mb-2">Still have questions?</h3>
        <p className="text-sm text-zinc-400 mb-6">If you couldn't find the answers you were looking for, chat with our virtual concierge directly.</p>
        <motion.button
          whileHover={{ scale: 1.03, boxShadow: "0 0 20px rgba(234, 179, 8, 0.2)" }}
          whileTap={{ scale: 0.97 }}
          onClick={handleContactSupport}
          className="inline-flex items-center gap-2 px-6 py-3 bg-gold-500 text-black font-medium rounded-xl transition-all shadow-md shadow-gold-500/10"
        >
          <MessageSquareText className="w-4 h-4" />
          Contact Support
        </motion.button>
      </div>
    </div>
  );
}
