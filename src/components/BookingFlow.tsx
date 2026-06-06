import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Check, CalendarDays, Clock, ShieldCheck, ArrowLeft, Timer, HelpCircle } from "lucide-react";
import confetti from "canvas-confetti";
import { ViewState } from "../types";

export function BookingFlow({ 
  setView,
  selectedSalonId,
  salons,
  bookings,
  setBookings,
  triggerToast
}: { 
  setView: (v: ViewState) => void,
  selectedSalonId: string,
  salons: any[],
  bookings: any[],
  setBookings: React.Dispatch<React.SetStateAction<any[]>>,
  triggerToast?: (msg: string) => void
}) {
  const salon = salons.find(s => s.id === selectedSalonId) || salons[0];
  const [step, setStep] = useState(1);
  const [bookingConfirmed, setBookingConfirmed] = useState(false);
  const [timeLeft, setTimeLeft] = useState(600);
  const [syncCalendar, setSyncCalendar] = useState(false);
  const [icsUrl, setIcsUrl] = useState<string>("");
  const [icsBlobUrl, setIcsBlobUrl] = useState<string>("");

  const [dateOptions] = useState<{ label: string; value: string }[]>(() => {
    const options = [];
    const daysOfWeek = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    for (let i = 0; i < 4; i++) {
      const d = new Date();
      d.setDate(d.getDate() + i);
      let label = "";
      let value = "";
      if (i === 0) {
        label = "Today";
        value = "Today";
      } else if (i === 1) {
        label = "Tomorrow";
        value = "Tomorrow";
      } else {
        const dayName = daysOfWeek[d.getDay()];
        const monthName = months[d.getMonth()];
        const dateNum = d.getDate();
        label = `${dayName}, ${dateNum}`;
        value = `${dayName}, ${monthName} ${dateNum}`;
      }
      options.push({ label, value });
    }
    return options;
  });

  // Payment states
  const [cardName, setCardName] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvc, setCardCvc] = useState("");
  const [paymentError, setPaymentError] = useState("");
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);

  // Retrieve dynamic stylists of the salon and prepend an "Any Available" stylist option
  const stylists = [
    { name: "Any Available Stylist", role: "Optimized allocation", specialty: "Bespoke Styling", experience: "N/A", slots: 5, review: "" },
    ...(salon.stylists || [])
  ];

  // Initialize with preference if available, else first service
  const [selectedServices, setSelectedServices] = useState<string[]>(() => {
    const pref = localStorage.getItem("glow_default_service");
    if (pref && salon.services && salon.services.some((s: any) => s.name === pref)) {
      return [pref];
    }
    return salon.services && salon.services[0] ? [salon.services[0].name] : [];
  });
  const [selectedDate, setSelectedDate] = useState("Tomorrow");
  const [selectedTime, setSelectedTime] = useState("2:00 PM");
  const [selectedStylist, setSelectedStylist] = useState("Any Available Stylist");

  const servicesList = salon.services || [];

  const subtotal = servicesList
    .filter(s => selectedServices.includes(s.name))
    .reduce((acc, s) => acc + s.price, 0);
  const taxes = subtotal * 0.18; // 18% GST

  const toggleService = (name: string) => {
    setSelectedServices(prev => 
      prev.includes(name) 
        ? prev.filter(s => s !== name)
        : [...prev, name]
    );
  };

  useEffect(() => {
    if (bookingConfirmed || timeLeft <= 0) return;
    const timer = setInterval(() => setTimeLeft(prev => prev - 1), 1000);
    return () => clearInterval(timer);
  }, [bookingConfirmed, timeLeft]);

  useEffect(() => {
    if (bookingConfirmed) {
      confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 },
        colors: ["#FDE047", "#FACC15", "#EAB308", "#CA8A04", "#ffffff"]
      });
    }
  }, [bookingConfirmed]);

  const generateIcsBlobUrl = (booking: any) => {
    const now = new Date();
    const yyyy = now.getFullYear();
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const dd = String(now.getDate()).padStart(2, '0');
    
    // Simple mock date mapping
    let targetDate = new Date();
    if (booking.date === "Tomorrow") {
      targetDate.setDate(targetDate.getDate() + 1);
    } else if (booking.date === "Today") {
      // already today
    } else {
      const parts = booking.date.split(",");
      if (parts.length > 1) {
        const datePart = parts[1].trim(); // e.g. "Jun 8"
        const parsed = new Date(`${datePart}, ${now.getFullYear()}`);
        if (!isNaN(parsed.getTime())) {
          targetDate = parsed;
        }
      }
    }

    const year = targetDate.getFullYear();
    const month = String(targetDate.getMonth() + 1).padStart(2, '0');
    const day = String(targetDate.getDate()).padStart(2, '0');
    const dateStr = `${year}${month}${day}`;

    // Default start/end time
    let startHour = 14;
    let startMin = 0;
    if (booking.time.includes("10:00 AM")) {
      startHour = 10;
    } else if (booking.time.includes("1:30 PM")) {
      startHour = 13;
      startMin = 30;
    } else if (booking.time.includes("4:00 PM")) {
      startHour = 16;
    }
    
    const startStr = `${dateStr}T${String(startHour).padStart(2, '0')}${String(startMin).padStart(2, '0')}00`;
    const endStr = `${dateStr}T${String(startHour + 1).padStart(2, '0')}${String(startMin).padStart(2, '0')}00`;

    const icsText = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//GlowAI//Beauty Appointment//EN",
      "BEGIN:VEVENT",
      `UID:${booking.id}@glowai.in`,
      `DTSTAMP:${yyyy}${mm}${dd}T000000Z`,
      `DTSTART:${startStr}`,
      `DTEND:${endStr}`,
      `SUMMARY:Beauty Treatment at ${booking.salonName}`,
      `DESCRIPTION:Services: ${booking.services.join(", ")}\\nStylist: ${booking.stylist}\\nPrice: INR ${booking.price}`,
      `LOCATION:${booking.salonName}, Bangalore`,
      "END:VEVENT",
      "END:VCALENDAR"
    ].join("\r\n");

    const blob = new Blob([icsText], { type: "text/calendar;charset=utf-8" });
    return URL.createObjectURL(blob);
  };

  const handleNext = () => {
    if (step < 3) {
      setStep(step + 1);
    } else {
      setPaymentError("");
      
      if (!cardName.trim()) {
        setPaymentError("Cardholder name is required.");
        return;
      }
      
      const cleanNum = cardNumber.replace(/\s+/g, "");
      if (!/^\d{16}$/.test(cleanNum)) {
        setPaymentError("Card number must be exactly 16 digits.");
        return;
      }
      
      if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(cardExpiry)) {
        setPaymentError("Expiry date must be in MM/YY format.");
        return;
      }
      
      if (!/^\d{3}$/.test(cardCvc)) {
        setPaymentError("CVC must be exactly 3 digits.");
        return;
      }
      
      setIsProcessingPayment(true);
      setTimeout(() => {
        setIsProcessingPayment(false);
        const newBooking = {
          id: `GLOW-${Math.floor(1000 + Math.random() * 9000)}`,
          salonName: salon.name,
          services: selectedServices,
          date: selectedDate,
          time: selectedTime,
          price: subtotal + Math.round(taxes),
          stylist: selectedStylist
        };
        setBookings(prev => [...prev, newBooking]);
        
        // Save default preferences for Quick Book feature
        localStorage.setItem("glow_default_service", selectedServices[0] || "");
        localStorage.setItem("glow_default_stylist", selectedStylist);

        setBookingConfirmed(true);
        if (triggerToast) {
          triggerToast("Luxury Beauty Appointment Booked!");
        }
      }, 1500);
    }
  };

  useEffect(() => {
    if (bookingConfirmed && syncCalendar) {
      const latestBooking = bookings[bookings.length - 1];
      if (latestBooking) {
        const url = generateIcsBlobUrl(latestBooking);
        setIcsUrl(url);
        
        // Auto trigger download of .ics file
        const link = document.createElement("a");
        link.href = url;
        link.download = `${latestBooking.salonName.replace(/\s+/g, '_')}_Appointment.ics`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
    }
  }, [bookingConfirmed, syncCalendar, bookings]);

  if (bookingConfirmed) {
    const latestBooking = bookings[bookings.length - 1] || { id: "GLOW-8429", stylist: "Any Available Stylist", salonName: salon.name };
    
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="min-h-screen bg-luxury-dark pt-32 px-6 flex flex-col items-center justify-center text-center pb-24">
        <motion.div 
          initial={{ scale: 0 }} 
          animate={{ scale: 1 }} 
          transition={{ type: "spring", bounce: 0.5 }}
          className="w-24 h-24 bg-green-500/20 rounded-full flex items-center justify-center text-green-400 mb-8"
        >
          <Check className="w-12 h-12" />
        </motion.div>
        
        <h2 className="text-4xl md:text-6xl font-display mb-4">You're All Set!</h2>
        <p className="text-zinc-400 text-lg mb-8 max-w-md">
          Your luxury beauty experience has been booked successfully.
        </p>

        <div className="glass-panel p-6 rounded-2xl w-full max-w-sm mb-8 text-left">
          <div className="flex justify-between items-center mb-4 pb-4 border-b border-white/10">
            <span className="text-zinc-500 text-sm">Booking Reference</span>
            <span className="font-mono text-gold-400">{latestBooking.id}</span>
          </div>
          <div className="space-y-4">
            <div>
              <p className="text-zinc-500 text-xs uppercase tracking-widest mb-2">Services</p>
              {selectedServices.map(s => (
                <div key={s} className="text-sm border-l-2 border-gold-400 pl-3 mb-1">{s}</div>
              ))}
            </div>
            <div className="flex items-center gap-3 text-sm">
              <CalendarDays className="w-4 h-4 text-zinc-500" /> 
              {dateOptions.find(o => o.value === selectedDate)?.label || selectedDate}, {selectedTime}
            </div>
            <div className="flex items-center gap-3 text-sm"><Clock className="w-4 h-4 text-zinc-500" /> Stylist: {latestBooking.stylist}</div>
          </div>
        </div>

        {syncCalendar && icsUrl && (
          <a 
            href={icsUrl} 
            download={`${latestBooking.salonName.replace(/\s+/g, '_')}_Appointment.ics`}
            className="w-full max-w-sm mb-8 py-3.5 bg-gold-500/10 border border-gold-500/30 text-gold-400 hover:bg-gold-500/20 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-all"
          >
            Download Google Calendar Invite (.ics)
          </a>
        )}

        <button onClick={() => setView("home")} className="text-gold-400 hover:text-gold-300 transition-colors font-medium">
          Return to Dashboard
        </button>
      </motion.div>
    );
  }

  return (
    <div className="min-h-screen bg-luxury-dark pt-32 px-6 pb-24">
      <div className="max-w-3xl mx-auto">
        <button onClick={() => step > 1 ? setStep(step - 1) : setView("salon_profile")} className="flex items-center gap-2 text-zinc-500 hover:text-white transition-colors mb-8">
          <ArrowLeft className="w-4 h-4" /> {step > 1 ? "Back" : "Cancel"}
        </button>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 gap-4">
          <h1 className="text-3xl font-display">Book Appointment ({salon.name})</h1>
          <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-sm w-fit ${timeLeft < 60 ? 'border-red-500/50 text-red-400 bg-red-500/10' : 'border-gold-500/20 text-gold-400 bg-gold-500/10'}`}>
            <Timer className="w-4 h-4" />
            <span className="font-mono">{Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}</span>
            <span className="hidden sm:inline">remaining</span>
          </div>
        </div>

        {/* Premium Step-by-Step Progress Indicator */}
        <div className="flex items-center justify-between mb-12 relative px-4">
          {/* Background connecting line */}
          <div className="absolute left-6 right-6 top-5 h-0.5 bg-white/10 z-0" />
          {/* Active connecting line */}
          <div 
            className="absolute left-6 top-5 h-0.5 bg-gold-500 transition-all duration-500 z-0" 
            style={{ width: step === 1 ? "0%" : step === 2 ? "46%" : "92%" }}
          />
          
          {[
            { stepNum: 1, label: "Services" },
            { stepNum: 2, label: "Stylist & Date" },
            { stepNum: 3, label: "Confirm" }
          ].map((s) => (
            <div key={s.stepNum} className="flex flex-col items-center relative z-10">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center border font-semibold text-sm transition-all duration-500 ${
                step >= s.stepNum 
                  ? "bg-gold-500 border-gold-400 text-black shadow-[0_0_15px_rgba(234,179,8,0.4)]" 
                  : "bg-luxury-dark border-white/20 text-zinc-500"
              }`}>
                {step > s.stepNum ? "✓" : s.stepNum}
              </div>
              <span className={`text-[11px] md:text-xs mt-2 font-medium tracking-wide transition-colors ${
                step >= s.stepNum ? "text-gold-300" : "text-zinc-500"
              }`}>{s.label}</span>
            </div>
          ))}
        </div>

        <div className="glass-panel p-6 md:p-10 rounded-3xl relative overflow-hidden">
          <AnimatePresence mode="wait">
            
            {step === 1 && (
              <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <h3 className="text-xl font-medium mb-6">Select Services</h3>
                <div className="space-y-3">
                  {servicesList.map((svc: any) => (
                    <label key={svc.name} className={`flex items-center justify-between p-4 rounded-xl border cursor-pointer transition-colors ${selectedServices.includes(svc.name) ? 'border-gold-400 bg-gold-400/5' : 'border-white/10 hover:border-white/30'}`}>
                      <div className="flex items-center gap-3">
                        <input 
                          type="checkbox" 
                          checked={selectedServices.includes(svc.name)}
                          onChange={() => toggleService(svc.name)}
                          className="w-5 h-5 rounded border-white/20 text-gold-500 focus:ring-gold-500/20 bg-transparent" 
                        />
                        <span>{svc.name} <span className="text-zinc-500 text-xs ml-2">({svc.category})</span></span>
                      </div>
                      <span className="text-gold-300">₹{svc.price}</span>
                    </label>
                  ))}
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-8">
                <div>
                  <h3 className="text-xl font-medium mb-4">Select Date</h3>
                  <div className="grid grid-cols-4 gap-3">
                    {dateOptions.map((opt) => (
                       <button 
                         key={opt.value} 
                         onClick={() => setSelectedDate(opt.value)}
                         className={`py-3 text-sm rounded-xl border transition-colors ${selectedDate === opt.value ? "border-gold-400 bg-gold-400/10 text-gold-300" : "border-white/10 text-zinc-400 hover:border-white/30"}`}
                       >
                         {opt.label}
                       </button>
                    ))}
                  </div>
                </div>
                
                <div>
                  <h3 className="text-xl font-medium mb-4">Select Time</h3>
                  <div className="grid grid-cols-3 gap-3">
                    {["10:00 AM", "1:30 PM", "4:00 PM"].map((time) => (
                       <button 
                         key={time}
                         onClick={() => setSelectedTime(time)}
                         className={`py-3 text-sm rounded-xl border transition-colors ${selectedTime === time ? "border-gold-400 bg-gold-400/10 text-gold-300" : "border-white/10 text-zinc-400 hover:border-white/30"}`}
                       >
                         {time}
                       </button>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-xl font-medium mb-4">Select Stylist</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {stylists.map((st: any) => (
                       <button 
                         key={st.name}
                         type="button"
                         onClick={() => setSelectedStylist(st.name)}
                         className={`p-4 text-left rounded-xl border transition-all flex flex-col justify-between relative ${selectedStylist === st.name ? "border-gold-400 bg-gold-400/5" : "border-white/10 hover:border-white/20"}`}
                       >
                         <div className="flex items-start justify-between w-full">
                           <div className="flex items-center gap-1.5">
                             <span className={`font-medium text-sm ${selectedStylist === st.name ? "text-gold-300" : "text-white"}`}>{st.name}</span>
                             {/* Specialty popover tooltip on hover */}
                             <div className="relative group/tooltip inline-block">
                               <HelpCircle className="w-3.5 h-3.5 text-zinc-500 hover:text-gold-400 cursor-pointer" />
                               <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 p-3 bg-[#111111] border border-gold-500/30 text-white text-xs rounded-xl shadow-2xl opacity-0 pointer-events-none group-hover/tooltip:opacity-100 transition-opacity z-50">
                                 <p className="font-semibold text-gold-400 mb-1">{st.name}</p>
                                 <p className="text-[10px] text-zinc-300">Specialty: {st.specialty}</p>
                                 <p className="text-[10px] text-zinc-300">Experience: {st.experience}</p>
                               </div>
                             </div>
                           </div>
                           
                           {/* Dynamic High Demand / Available Badge */}
                           <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                             st.slots <= 2 
                               ? "bg-red-500/10 text-red-400 border border-red-500/20" 
                               : "bg-green-500/10 text-green-400 border border-green-500/20"
                           }`}>
                             {st.slots <= 2 ? "High Demand" : "Available Now"}
                           </span>
                         </div>
                         <span className="text-xs text-zinc-500 mt-2">{st.role}</span>
                       </button>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div key="step3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
                <h3 className="text-xl font-medium mb-6">Secure Checkout</h3>
                <div className="bg-white/5 rounded-xl p-4 space-y-3">
                  <div className="flex justify-between text-sm"><span className="text-zinc-400">Subtotal</span><span>₹{subtotal}</span></div>
                  <div className="flex justify-between text-sm"><span className="text-zinc-400">Taxes</span><span>₹{Math.round(taxes)}</span></div>
                  <div className="pt-3 mt-3 border-t border-white/10 flex justify-between font-medium"><span>Total</span><span className="text-gold-400 text-xl font-display">₹{subtotal + Math.round(taxes)}</span></div>
                </div>

                {/* Simulated Stripe Credit Card Inputs */}
                <div className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-4">
                  <span className="text-xs font-semibold text-gold-400 uppercase tracking-widest block">Stripe Secure Payment Details</span>
                  
                  {paymentError && (
                    <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 text-xs rounded-xl">
                      {paymentError}
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
                    <div className="md:col-span-2">
                      <label className="text-[10px] text-zinc-500 uppercase tracking-widest block mb-1 font-semibold">Cardholder Name</label>
                      <input
                        type="text"
                        placeholder="John Doe"
                        value={cardName}
                        onChange={(e) => setCardName(e.target.value)}
                        disabled={isProcessingPayment}
                        className="w-full px-4 py-3 bg-zinc-900/50 border border-white/10 rounded-xl text-sm text-white focus:outline-none focus:border-gold-500/50 transition-colors"
                      />
                    </div>
                    
                    <div>
                      <label className="text-[10px] text-zinc-500 uppercase tracking-widest block mb-1 font-semibold">Card Number</label>
                      <input
                        type="text"
                        placeholder="4111 2222 3333 4444"
                        value={cardNumber}
                        onChange={(e) => {
                          let val = e.target.value.replace(/\D/g, "");
                          if (val.length > 16) val = val.substring(0, 16);
                          const formatted = val.replace(/(\d{4})(?=\d)/g, "$1 ");
                          setCardNumber(formatted);
                        }}
                        disabled={isProcessingPayment}
                        className="w-full px-4 py-3 bg-zinc-900/50 border border-white/10 rounded-xl text-sm text-white focus:outline-none focus:border-gold-500/50 transition-colors"
                      />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-[10px] text-zinc-500 uppercase tracking-widest block mb-1 font-semibold">Expiry Date</label>
                        <input
                          type="text"
                          placeholder="MM/YY"
                          value={cardExpiry}
                          onChange={(e) => {
                            let val = e.target.value.replace(/\D/g, "");
                            if (val.length > 4) val = val.substring(0, 4);
                            if (val.length > 2) {
                              val = `${val.substring(0, 2)}/${val.substring(2)}`;
                            }
                            setCardExpiry(val);
                          }}
                          disabled={isProcessingPayment}
                          className="w-full px-4 py-3 bg-zinc-900/50 border border-white/10 rounded-xl text-sm text-white focus:outline-none focus:border-gold-500/50 transition-colors text-center"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] text-zinc-500 uppercase tracking-widest block mb-1 font-semibold">CVC</label>
                        <input
                          type="text"
                          placeholder="123"
                          value={cardCvc}
                          onChange={(e) => {
                            let val = e.target.value.replace(/\D/g, "");
                            if (val.length > 3) val = val.substring(0, 3);
                            setCardCvc(val);
                          }}
                          disabled={isProcessingPayment}
                          className="w-full px-4 py-3 bg-zinc-900/50 border border-white/10 rounded-xl text-sm text-white focus:outline-none focus:border-gold-500/50 transition-colors text-center"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Google Calendar Sync Checkbox Option */}
                <label className="flex items-center gap-3 p-4 rounded-xl border border-white/10 hover:border-white/30 cursor-pointer transition-colors bg-white/5">
                  <input 
                    type="checkbox" 
                    checked={syncCalendar}
                    onChange={(e) => setSyncCalendar(e.target.checked)}
                    className="w-5 h-5 rounded border-white/20 text-gold-500 focus:ring-gold-500/20 bg-transparent" 
                  />
                  <div>
                    <span className="text-sm font-medium">Sync to Google Calendar</span>
                    <p className="text-xs text-zinc-500">Automatically downloads a .ics calendar invite upon confirmation</p>
                  </div>
                </label>

                <div className="flex items-center gap-2 text-sm text-green-400 p-3 bg-green-400/10 rounded-lg">
                  <ShieldCheck className="w-4 h-4" /> Ensure flawless experience with advanced booking. Refundable up to 24hrs before.
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="mt-12 flex justify-end">
            <motion.button 
              whileHover={{ scale: 1.05, boxShadow: "0 0 20px rgba(255, 255, 255, 0.4)" }}
              whileTap={{ scale: 0.95 }}
              onClick={handleNext}
              disabled={selectedServices.length === 0 || isProcessingPayment}
              className="px-8 py-3 bg-white text-black font-medium rounded-full transition-colors disabled:bg-white/10 disabled:text-zinc-500 disabled:cursor-not-allowed cursor-pointer flex items-center gap-2"
            >
              {isProcessingPayment ? (
                <>
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-black" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Processing...
                </>
              ) : step === 3 ? "Confirm & Pay" : "Continue"}
            </motion.button>
          </div>
        </div>
      </div>
    </div>
  );
}
