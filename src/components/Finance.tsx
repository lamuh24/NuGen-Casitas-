import React, { useState } from 'react';
import { Globe } from 'lucide-react';

interface FinanceProps {
  onNavigate: (page: string) => void;
}

export const Finance: React.FC<FinanceProps> = ({ onNavigate }) => {
  const [amount, setAmount] = useState(45000);
  const [years, setYears] = useState(15);
  const interestRate = 0.054; // 5.4%

  const monthlyPayment = React.useMemo(() => {
    const monthlyRate = interestRate / 12;
    const n = years * 12;
    return (amount * monthlyRate * Math.pow(1 + monthlyRate, n)) / (Math.pow(1 + monthlyRate, n) - 1);
  }, [amount, years]);

  return (
    <div className="pt-40 pb-32 px-6 max-w-7xl mx-auto min-h-screen">
      <div className="text-center mb-24">
        <span className="text-gold font-black tracking-[0.4em] uppercase text-[10px] mb-4 block italic">Investment & Ownership</span>
        <h1 className="text-5xl md:text-8xl font-serif font-black tracking-tighter text-white mb-8">
          Own Your <span className="text-gold">Future.</span>
        </h1>
        <p className="text-xl md:text-2xl text-neutral-400 max-w-3xl mx-auto font-medium leading-relaxed">
          NuGen Casitas partners with leading financial institutions to provide flexible funding for your modular home project. Explore our partner options or speak with a specialist to find the right path for you.
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-16 items-start">
        {/* Calculator */}
        <div className="bg-neutral-900/40 backdrop-blur-xl border border-white/10 p-12 rounded-[4rem] shadow-2xl">
          <h2 className="text-3xl font-serif font-black text-white mb-10 flex items-center gap-4">
            <span className="w-10 h-10 bg-gold rounded-2xl flex items-center justify-center text-xs text-black font-black">01</span>
            Payment Calculator
          </h2>
          
          <div className="space-y-10">
            <div>
              <div className="flex justify-between text-[10px] mb-4">
                <label className="text-neutral-500 font-black uppercase tracking-[0.3em]">Financing Amount</label>
                <span className="text-white font-serif font-bold text-xl">${amount.toLocaleString()}</span>
              </div>
              <input 
                type="range" min="15000" max="150000" step="1000" 
                value={amount} onChange={(e) => setAmount(Number(e.target.value))}
                className="w-full h-1.5 bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-gold"
              />
            </div>

            <div>
              <div className="flex justify-between text-[10px] mb-4">
                <label className="text-neutral-500 font-black uppercase tracking-[0.3em]">Loan Term (Years)</label>
                <span className="text-white font-serif font-bold text-xl">{years} Years</span>
              </div>
              <div className="flex gap-4">
                {[5, 10, 15, 20].map(y => (
                  <button 
                    key={y} onClick={() => setYears(y)}
                    className={`flex-1 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all border ${
                      years === y ? 'bg-gold text-black border-gold shadow-[0_0_30px_-5px_rgba(198,156,109,0.4)]' : 'bg-white/5 text-neutral-500 border-white/5 hover:border-white/10 hover:bg-white/10'
                    }`}
                  >
                    {y}y
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-10 border-t border-white/5">
              <div className="flex items-end justify-between">
                <div>
                  <div className="text-neutral-500 text-[10px] font-black uppercase mb-2 tracking-widest">Estimated Monthly</div>
                  <div className="text-6xl font-serif font-black text-white tracking-tighter">${Math.round(monthlyPayment)}<span className="text-lg text-neutral-500 ml-2 font-sans font-bold">/mo</span></div>
                </div>
                <div className="text-right">
                  <div className="text-neutral-500 text-[10px] font-black uppercase mb-2 tracking-widest">Interest Rate</div>
                  <div className="text-2xl font-serif font-bold text-gold italic">5.4% APR</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Financing Information & Partner Links */}
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-12 rounded-[4rem] shadow-2xl flex flex-col justify-center items-center text-center">
          <div className="w-20 h-20 bg-gold/10 rounded-[2rem] flex items-center justify-center mb-8 border border-gold/20">
            <Globe className="w-10 h-10 text-gold" />
          </div>
          <h2 className="text-4xl font-serif font-black text-white mb-6">Our Financing Partner</h2>
          <p className="text-lg text-neutral-400 mb-10 max-w-md font-medium leading-relaxed">
            We work with specialized lenders who understand modular and tropical housing investments.
          </p>
          <div className="flex flex-col w-full gap-4">
            <button 
              onClick={() => onNavigate('contact')}
              className="w-full bg-gold text-black font-black py-5 rounded-2xl shadow-xl hover:bg-gold-light transition-all active:scale-95 uppercase tracking-widest text-xs"
            >
              Explore Financing Options
            </button>
            <button 
              onClick={() => onNavigate('contact')}
              className="w-full bg-white/5 hover:bg-white/10 text-white font-black py-5 rounded-2xl border border-white/10 transition-all uppercase tracking-widest text-xs"
            >
              Speak To An Advisor
            </button>
          </div>
          <p className="text-[10px] text-neutral-500 font-bold mt-8 max-w-xs leading-relaxed uppercase tracking-widest">
            NuGen Casitas facilitates connections with third-party institutional lenders and does not directly provide financial services.
          </p>
        </div>
      </div>
    </div>
  );
};
