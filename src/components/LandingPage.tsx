import React from 'react';
import { motion } from 'motion/react';
import { Play, Box, Layers, Smartphone, ShieldCheck, MapPin, Globe, ChevronRight, ArrowDown } from 'lucide-react';

interface LandingPageProps {
  onExplore: () => void;
  onContact: () => void;
}

const features = [
  {
    icon: <ShieldCheck className="w-6 h-6 text-gold" />,
    title: 'Precision Engineering',
    description: 'Hot-dip galvanized steel skeletons and EPS sandwich panels engineered for extreme hurricane resilience.'
  },
  {
    icon: <MapPin className="w-6 h-6 text-gold" />,
    title: 'Ready for Any Plot',
    description: 'Our modular designs are easily transportable and can be installed on almost any flat surface.'
  },
  {
    icon: <Globe className="w-6 h-6 text-gold" />,
    title: 'Tropical Luxury',
    description: 'Optimized for the Florida lifestyle with double-glazed glass and premium interior finishes.'
  }
];

const userJourney = [
  { step: '01', title: 'Choose your model', desc: 'Browse our curated collection of premium modular homes' },
  { step: '02', title: 'Customize with add-ons', desc: 'Pools, jacuzzis, outdoor kitchens & more' },
  { step: '03', title: 'View in 3D and explore', desc: 'Walk through your future home in real-time' },
  { step: '04', title: 'Get your instant quote', desc: 'Transparent pricing with no hidden fees' },
  { step: '05', title: 'Talk to an advisor', desc: 'Our team will guide you through the next steps' },
];

const LandingPage: React.FC<LandingPageProps> = ({ onExplore, onContact }) => {
  return (
    <div className="w-full bg-neutral-950 font-sans text-white">
      {/* Hero Section */}
      <section className="relative w-full h-screen flex flex-col items-center justify-center overflow-hidden">
        {/* Background Image */}
        <div className="absolute inset-0 z-0">
          <img 
            src="/hero-bg.png" 
            alt="Luxurious Tropical Home" 
            className="w-full h-full object-cover opacity-50 scale-[1.08]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/30 to-neutral-950/20" />
          <div className="absolute inset-0 bg-gradient-to-r from-neutral-950/60 via-transparent to-neutral-950/60" />
        </div>

        {/* Content */}
        <div className="relative z-10 flex flex-col items-center text-center px-4 max-w-5xl mt-16">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, ease: "easeOut" }}
            className="flex flex-col items-center"
          >
            <motion.div 
              className="flex items-center gap-6 mb-10"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 1.2, ease: "easeOut" }}
            >
              {/* Enlarged Icon Part */}
              <div className="h-24 w-24 md:h-32 md:w-32 overflow-hidden relative">
                <img 
                  src="/logo_transparent.png" 
                  className="absolute top-[-5%] left-0 w-full scale-[2.1] origin-top object-contain" 
                />
              </div>
              {/* Branding Text Part (Right Side) */}
              <div className="flex flex-col justify-center text-left">
                <span className="text-white font-serif font-black text-4xl md:text-6xl leading-none tracking-tight">NuGen</span>
                <span className="text-gold font-serif italic text-2xl md:text-3xl leading-none mt-2 opacity-90">Casitas</span>
              </div>
            </motion.div>
            <div className="w-32 h-1 bg-gold/30 rounded-full mb-12" />
            <h1 className="text-5xl sm:text-6xl md:text-8xl font-serif font-black tracking-tighter mb-8 leading-[0.95]">
              Built to <span className="text-gold italic">Last.</span> <br />
              Designed to <span className="text-gold italic underline decoration-gold/30 underline-offset-8">Move.</span>
            </h1>
            <p className="text-base sm:text-lg md:text-2xl text-neutral-300 mb-12 max-w-3xl mx-auto leading-relaxed font-medium">
              NuGen Casitas represents the intersection of architectural precision and modular mobility. Experience the future of tropical living.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.5, ease: "easeOut" }}
            className="flex flex-col sm:flex-row flex-wrap justify-center gap-4 sm:gap-6"
          >
            <button 
              onClick={onExplore}
              className="group relative inline-flex items-center justify-center gap-4 px-10 py-5 bg-gold text-black font-black rounded-full overflow-hidden transition-all hover:scale-105 shadow-[0_0_50px_-10px_rgba(198,156,109,0.5)] uppercase tracking-widest text-xs hover:shadow-[0_0_70px_-5px_rgba(198,156,109,0.6)]"
            >
              <Box className="w-4 h-4" />
              <span>Build My Package</span>
            </button>
            <button 
              onClick={onContact}
              className="group inline-flex items-center justify-center gap-4 px-10 py-5 bg-white/5 hover:bg-white/10 text-white font-black rounded-full border border-white/10 transition-all uppercase tracking-widest text-xs hover:border-white/20"
            >
              <Play className="w-4 h-4 fill-white" />
              <span>Request My Quote</span>
            </button>
            <button 
              onClick={onContact}
              className="group inline-flex items-center justify-center gap-4 px-10 py-5 bg-white/5 hover:bg-white/10 text-white font-black rounded-full border border-white/10 transition-all uppercase tracking-widest text-xs hover:border-white/20"
            >
              <Smartphone className="w-4 h-4" />
              <span>Speak To An Advisor</span>
            </button>
          </motion.div>
        </div>

        {/* Scroll indicator */}
        <motion.div 
          className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-3 opacity-30"
          animate={{ y: [0, 10, 0] }}
          transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
        >
          <div className="w-px h-12 bg-gradient-to-b from-gold to-transparent" />
        </motion.div>
      </section>

      {/* How It Works Section */}
      <section className="w-full py-32 px-6 md:px-12 bg-neutral-950 relative z-20 border-t border-white/5">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-20 items-start">
            {/* Left: Video / Image showcase */}
            <motion.div
              initial={{ opacity: 0, x: -40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 1 }}
            >
              <div className="relative rounded-[3rem] overflow-hidden border border-white/5 shadow-2xl bg-neutral-900">
                <video 
                  autoPlay 
                  loop 
                  muted 
                  playsInline
                  className="w-full aspect-video object-cover scale-[1.1] origin-top-left"
                >
                  <source src="/nugen-video.mp4" type="video/mp4" />
                </video>
                <div className="absolute inset-0 pointer-events-none ring-1 ring-inset ring-white/10 rounded-[3rem]" />
              </div>
            </motion.div>

            {/* Right: Journey Steps */}
            <motion.div
              initial={{ opacity: 0, x: 40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 1, delay: 0.2 }}
            >
              <span className="text-gold font-black tracking-[0.4em] uppercase text-[10px] mb-4 block">Your Journey</span>
              <h2 className="text-4xl md:text-5xl font-serif font-black tracking-tight mb-12">
                From Vision to <span className="text-gold italic">Reality.</span>
              </h2>
              <div className="space-y-6">
                {userJourney.map((item, idx) => (
                  <motion.div 
                    key={idx}
                    initial={{ opacity: 0, x: 20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, delay: idx * 0.1 }}
                    className="flex items-start gap-5 group cursor-default"
                  >
                    <div className="w-10 h-10 rounded-2xl bg-gold/10 border border-gold/20 flex items-center justify-center text-gold text-xs font-black shrink-0 group-hover:bg-gold group-hover:text-black transition-all">
                      {item.step}
                    </div>
                    <div>
                      <div className="text-white font-bold text-lg mb-1 group-hover:text-gold transition-colors">{item.title}</div>
                      <div className="text-neutral-500 text-sm font-medium">{item.desc}</div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="w-full py-32 px-6 md:px-12 bg-neutral-950 relative z-20">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-24">
            <span className="text-gold font-black tracking-[0.4em] uppercase text-[10px] mb-4 block">Why NuGen</span>
            <h2 className="text-4xl md:text-6xl font-serif font-black tracking-tight mb-6">Exceptional <span className="text-gold">Quality.</span></h2>
            <div className="w-24 h-1 bg-gold mx-auto opacity-50 rounded-full" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12">
            {features.map((feature, idx) => (
              <motion.div 
                key={idx}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.8, delay: idx * 0.15 }}
                className="group p-10 rounded-[2.5rem] bg-neutral-900/30 border border-white/5 backdrop-blur-sm hover:border-gold/20 transition-all duration-500 hover:bg-neutral-900/50"
              >
                <div className="w-16 h-16 rounded-[1.5rem] bg-gold/10 flex items-center justify-center mb-8 border border-gold/20 group-hover:bg-gold group-hover:text-black transition-all duration-500">
                  {feature.icon}
                </div>
                <h3 className="text-2xl font-bold mb-4 font-serif group-hover:text-gold transition-colors">{feature.title}</h3>
                <p className="text-neutral-400 leading-relaxed text-base font-medium">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="w-full py-24 px-6 md:px-12 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-gold/5 via-transparent to-gold/5" />
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <h2 className="text-3xl md:text-5xl font-serif font-black tracking-tight mb-6">
              Ready to design your <span className="text-gold italic">dream home?</span>
            </h2>
            <p className="text-neutral-400 text-lg mb-10 max-w-2xl mx-auto font-medium">
              Our interactive 3D designer lets you visualize every detail before you commit. Start exploring today.
            </p>
            <button 
              onClick={onExplore}
              className="inline-flex items-center gap-4 px-12 py-5 bg-gold text-black font-black rounded-full transition-all hover:scale-105 shadow-[0_0_50px_-10px_rgba(198,156,109,0.5)] uppercase tracking-widest text-xs"
            >
              <Box className="w-4 h-4" />
              Build Your Package Now
            </button>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
