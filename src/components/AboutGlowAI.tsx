import { motion } from "motion/react";
import { Sparkles, Award, Heart, Shield, Users, Star, ClipboardList, Target } from "lucide-react";

export function AboutGlowAI() {
  return (
    <section className="py-24 px-4 md:px-[96px] max-w-none border-t border-white/5 bg-gradient-to-b from-transparent to-luxury-black/30">
      <div className="glass-panel p-8 md:p-16 rounded-[2.5rem] relative overflow-hidden space-y-16">
        {/* Decorative Background Glows */}
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-gold-500/5 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-gold-500/5 rounded-full blur-[100px] pointer-events-none" />

        {/* Section Title */}
        <div className="text-center space-y-4">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gold-500/10 border border-gold-500/20 text-gold-300 text-xs font-semibold uppercase tracking-wider"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Introducing Glow AI</span>
          </motion.div>
          
          <h2 className="text-4xl md:text-6xl font-display font-semibold">
            About <span className="gold-gradient-text italic">Glow AI</span> ✨
          </h2>
          
          <p className="text-zinc-400 max-w-2xl mx-auto text-base md:text-lg leading-relaxed font-light">
            Glow AI helps clients discover top-rated salons, compare beauty services, and book appointments effortlessly. Our AI-powered tools make styling and beauty planning easier and more personalized.
          </p>
        </div>

        {/* Features & Mission Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          
          {/* Mission (Left Column) */}
          <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-24">
            <div className="glass-panel p-8 rounded-3xl border-gold-500/10 bg-zinc-950/40 relative overflow-hidden group hover:border-gold-500/30 transition-all duration-300">
              <div className="w-12 h-12 rounded-2xl bg-gold-500/10 flex items-center justify-center text-gold-400 mb-6">
                <Target className="w-6 h-6" />
              </div>
              <h3 className="text-2xl font-display font-medium text-white mb-4 flex items-center gap-2">
                <span>🎯 Our Mission</span>
              </h3>
              <p className="text-sm text-zinc-400 leading-relaxed font-light">
                To simplify beauty and style planning by connecting clients with trusted salons, beauty experts, and innovative AI tools.
              </p>
            </div>
          </div>

          {/* Expert Services list (Right Column) */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
            {[
              {
                emoji: "💄",
                title: "Expert Services",
                description: "Connect with experienced makeup artists, hair stylists, and beauty experts."
              },
              {
                emoji: "⭐",
                title: "Trusted Reviews",
                description: "Read genuine customer reviews before booking."
              },
              {
                emoji: "🗓️",
                title: "Easy Booking",
                description: "Schedule appointments in just a few clicks."
              },
              {
                emoji: "🤖",
                title: "AI Assistant",
                description: "Get smart recommendations for makeup, skincare, and planning."
              }
            ].map((feat, idx) => (
              <motion.div
                key={idx}
                whileHover={{ y: -5 }}
                className="glass-panel p-6 rounded-2xl border-white/5 hover:border-gold-500/20 bg-zinc-900/30 transition-all duration-300"
              >
                <div className="text-3xl mb-4">{feat.emoji}</div>
                <h4 className="text-lg font-medium text-white mb-2">{feat.title}</h4>
                <p className="text-xs text-zinc-400 leading-relaxed font-light">{feat.description}</p>
              </motion.div>
            ))}
          </div>

        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 pt-8 border-t border-white/5">
          {[
            { metric: "500+", label: "Partner Salons", icon: Users },
            { metric: "1000+", label: "Happy Clients", icon: Heart },
            { metric: "50+", label: "Beauty Experts", icon: Award },
            { metric: "4.8★", label: "Average Rating", icon: Star }
          ].map((stat, idx) => {
            const StatIcon = stat.icon;
            return (
              <div key={idx} className="text-center p-6 bg-white/5 rounded-2xl border border-white/5 relative group hover:border-gold-500/10 transition-colors">
                <StatIcon className="w-5 h-5 text-gold-400/30 group-hover:text-gold-400/70 transition-colors mx-auto mb-3" />
                <div className="text-3xl md:text-4xl font-display font-semibold text-gold-400 mb-1">{stat.metric}</div>
                <div className="text-xs text-zinc-500 tracking-wider uppercase font-medium">{stat.label}</div>
              </div>
            );
          })}
        </div>

        {/* Values Section */}
        <div className="space-y-6 pt-8 border-t border-white/5 text-center">
          <div className="flex items-center justify-center gap-2 text-zinc-400">
            <span>💖</span>
            <span className="text-sm font-semibold uppercase tracking-widest text-zinc-300">Our Values</span>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-4 text-sm font-medium">
            {["Customer Satisfaction", "Quality Service", "Trust & Transparency", "Innovation Through AI"].map((val, idx) => (
              <div key={idx} className="flex items-center gap-2 text-zinc-400">
                <div className="w-1.5 h-1.5 rounded-full bg-gold-400" />
                <span>{val}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Footer copyright */}
        <div className="text-center pt-8 border-t border-white/5 text-[11px] text-zinc-600 tracking-wider">
          <p>© 2026 Glow AI. All rights reserved.</p>
        </div>

      </div>
    </section>
  );
}
