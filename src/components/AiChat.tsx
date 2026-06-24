import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { MessageSquareText, Sparkles, X, Send } from "lucide-react";

export function AiChat() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: "assistant", content: "Hi! I'm your Glow AI concierge. Looking for a bridal package or just a quick trim?" }
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  useEffect(() => {
    const handleTriggerChat = (e: Event) => {
      const customEvent = e as CustomEvent<{ message?: string }>;
      setIsOpen(true);
      if (customEvent.detail?.message) {
        setInput(customEvent.detail.message);
      }
    };
    window.addEventListener("trigger-concierge-chat", handleTriggerChat as EventListener);
    return () => window.removeEventListener("trigger-concierge-chat", handleTriggerChat as EventListener);
  }, []);

  const handleSend = async () => {
    if (!input.trim()) return;
    
    const userMessage = { role: "user", content: input };
    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setInput("");
    setIsTyping(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ messages: updatedMessages })
      });
      if (!response.ok) {
        throw new Error("Network response was not ok");
      }
      const data = await response.json();
      setMessages(prev => [...prev, { role: "assistant", content: data.reply }]);
    } catch (error) {
      console.error("Error fetching AI chat response:", error);
      setMessages(prev => [...prev, { 
        role: "assistant", 
        content: "Sorry, I am having trouble connecting to the concierge service right now. Please try again later." 
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <>
      {/* Floating Button */}
      <motion.button
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 w-16 h-16 bg-gold-500 rounded-full flex items-center justify-center shadow-lg shadow-gold-500/20 z-50 group overflow-hidden"
      >
        <div className="absolute inset-0 bg-gradient-to-tr from-gold-600 to-gold-400 opacity-0 group-hover:opacity-100 transition-opacity" />
        <div className="relative">
          <MessageSquareText className="w-7 h-7 text-black drop-shadow-md" />
          <motion.div animate={{ opacity: [0, 1, 0] }} transition={{ repeat: Infinity, duration: 2 }} className="absolute -top-1 -right-2">
            <Sparkles className="w-3 h-3 text-white" />
          </motion.div>
        </div>
      </motion.button>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-28 right-6 w-[350px] sm:w-[400px] h-[500px] bg-luxury-gray/95 backdrop-blur-xl border border-white/10 rounded-3xl shadow-2xl z-50 flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="p-4 bg-gradient-to-r from-black/50 to-transparent border-b border-white/5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gold-500/20 flex items-center justify-center text-gold-400">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-medium text-sm">Glow AI Concierge</h4>
                  <p className="text-xs text-green-400">Online</p>
                </div>
              </div>
              <button onClick={() => setIsOpen(false)} className="text-zinc-500 hover:text-white transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 p-4 overflow-y-auto space-y-4 select-text">
              {messages.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[80%] p-3 text-sm rounded-2xl ${
                    msg.role === "user" 
                      ? "bg-gold-500 text-black rounded-br-none" 
                      : "bg-white/10 text-white rounded-bl-none"
                  }`}>
                    {msg.content}
                  </div>
                </div>
              ))}
              {isTyping && (
                <div className="flex justify-start">
                  <div className="bg-white/5 rounded-2xl rounded-bl-none p-4 flex gap-1 items-center">
                    <motion.div animate={{ y: [0,-3,0] }} transition={{ repeat: Infinity, delay: 0 }} className="w-2 h-2 rounded-full bg-zinc-500" />
                    <motion.div animate={{ y: [0,-3,0] }} transition={{ repeat: Infinity, delay: 0.2 }} className="w-2 h-2 rounded-full bg-zinc-500" />
                    <motion.div animate={{ y: [0,-3,0] }} transition={{ repeat: Infinity, delay: 0.4 }} className="w-2 h-2 rounded-full bg-zinc-500" />
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="p-4 border-t border-white/5 bg-black/20">
              <div className="relative flex items-center">
                <input
                  type="text"
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && handleSend()}
                  placeholder="Ask me anything..."
                  className="w-full bg-white/5 border border-white/10 rounded-full py-3 pl-4 pr-12 text-sm focus:outline-none focus:border-gold-500/50 transition-colors"
                />
                <button 
                  onClick={handleSend}
                  className="absolute right-2 p-2 text-gold-400 hover:text-gold-300 transition-colors"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
