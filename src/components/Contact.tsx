import React from 'react';

export const Contact: React.FC = () => {
  const [submitted, setSubmitted] = React.useState(false);

  if (submitted) {
    return (
      <div className="pt-40 pb-20 px-6 max-w-4xl mx-auto min-h-screen text-center flex flex-col items-center justify-center">
        <div className="w-24 h-24 bg-gold/10 rounded-[2.5rem] flex items-center justify-center mb-8 border border-gold/20">
          <div className="w-10 h-10 text-gold flex items-center justify-center font-bold text-4xl">✓</div>
        </div>
        <h1 className="text-4xl md:text-6xl font-serif font-black text-white mb-6">Inquiry <span className="text-gold italic">Received.</span></h1>
        <p className="text-xl text-neutral-400 mb-10 max-w-lg leading-relaxed font-medium">
          Thank you for choosing NuGen Casitas. A modular living specialist will review your project details and contact you within 24 hours.
        </p>
        <button 
          onClick={() => setSubmitted(false)}
          className="bg-white/5 hover:bg-white/10 text-white font-black px-10 py-5 rounded-2xl border border-white/10 transition-all uppercase tracking-widest text-xs"
        >
          Send Another Inquiry
        </button>
      </div>
    );
  }

  return (
    <div className="pt-40 pb-20 px-6 max-w-6xl mx-auto min-h-screen">
      <div className="text-center mb-16">
        <span className="text-gold font-black tracking-[0.3em] uppercase text-[10px] mb-4 block">Inquiry & Sales</span>
        <h1 className="text-5xl md:text-7xl font-serif font-black tracking-tighter text-white mb-6">
          Start Your <span className="text-gold italic">Project.</span>
        </h1>
        <p className="text-xl text-neutral-400 leading-relaxed max-w-2xl mx-auto font-medium">
          Our specialists are ready to assist with site planning, logistics, and material selection for your custom NuGen Casita.
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-16">
        <div className="lg:col-span-1 space-y-12">
          <div>
            <h3 className="text-gold font-black tracking-widest text-[10px] uppercase mb-6 italic">Headquarters</h3>
            <div className="text-white text-lg font-medium leading-relaxed">
              5415 W Linebaugh Ave,<br />
              Tampa, Florida
            </div>
          </div>
          <div>
            <h3 className="text-gold font-black tracking-widest text-[10px] uppercase mb-6 italic">Direct Channels</h3>
            <div className="space-y-4">
              <div>
                <div className="text-neutral-500 text-[10px] font-black uppercase mb-1">Phone / WhatsApp</div>
                <div className="text-white text-lg font-bold">(813)-733-0003</div>
              </div>
              <div>
                <div className="text-neutral-500 text-[10px] font-black uppercase mb-1">Email</div>
                <div className="text-white text-lg underline underline-offset-4 decoration-gold/50 font-bold">nugencasitasusa@gmail.com</div>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2">
          <form className="grid grid-cols-1 md:grid-cols-2 gap-6" onSubmit={(e) => { e.preventDefault(); setSubmitted(true); }}>
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase text-neutral-500 ml-1">Full Name</label>
              <input required type="text" className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 text-white focus:border-gold transition-all outline-none font-bold" placeholder="Jane Doe" />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase text-neutral-500 ml-1">Email Address</label>
              <input required type="email" className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 text-white focus:border-gold transition-all outline-none font-bold" placeholder="jane@example.com" />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase text-neutral-500 ml-1">Phone Number</label>
              <input required type="tel" className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 text-white focus:border-gold transition-all outline-none font-bold" placeholder="+1 (813) 000-0000" />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase text-neutral-500 ml-1">Country</label>
              <input required type="text" className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 text-white focus:border-gold transition-all outline-none font-bold" placeholder="United States" />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase text-neutral-500 ml-1">Preferred Model</label>
              <div className="relative">
                <select className="w-full bg-neutral-900 border border-white/10 rounded-2xl p-4 text-white focus:border-gold appearance-none outline-none font-bold">
                  <option>10ft Series</option>
                  <option>20ft Series</option>
                  <option>30ft Series</option>
                  <option>40ft Presidential</option>
                </select>
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase text-neutral-500 ml-1">Budget Range</label>
              <div className="relative">
                <select className="w-full bg-neutral-900 border border-white/10 rounded-2xl p-4 text-white focus:border-gold appearance-none outline-none font-bold">
                  <option>$25k - $50k</option>
                  <option>$50k - $100k</option>
                  <option>$100k - $200k</option>
                  <option>$200k+</option>
                </select>
              </div>
            </div>
            <div className="space-y-1 md:col-span-2">
              <label className="text-[10px] font-black uppercase text-neutral-500 ml-1 block mb-2">Do you own land for this project?</label>
              <div className="flex gap-4">
                <label className="flex-1 flex items-center justify-center p-4 rounded-2xl bg-white/5 border border-white/10 cursor-pointer hover:bg-gold/10 hover:border-gold transition-all group">
                  <input type="radio" name="land" className="hidden" />
                  <span className="text-sm font-bold group-hover:text-gold">Yes, I own land</span>
                </label>
                <label className="flex-1 flex items-center justify-center p-4 rounded-2xl bg-white/5 border border-white/10 cursor-pointer hover:bg-gold/10 hover:border-gold transition-all group">
                  <input type="radio" name="land" className="hidden" />
                  <span className="text-sm font-bold group-hover:text-gold">No, I'm looking</span>
                </label>
              </div>
            </div>
            <div className="space-y-1 md:col-span-2">
              <label className="text-[10px] font-black uppercase text-neutral-500 ml-1">Desired Project Timeframe</label>
              <div className="relative">
                <select className="w-full bg-neutral-900 border border-white/10 rounded-2xl p-4 text-white focus:border-gold appearance-none outline-none font-bold">
                  <option>As soon as possible</option>
                  <option>3-6 Months</option>
                  <option>6-12 Months</option>
                  <option>Next Year</option>
                </select>
              </div>
            </div>
            <button type="submit" className="md:col-span-2 w-full bg-gold text-black font-black py-5 rounded-2xl shadow-xl hover:bg-gold-light transition-all active:scale-95 mt-4 uppercase tracking-widest text-xs">
              Request Project Consultation
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
