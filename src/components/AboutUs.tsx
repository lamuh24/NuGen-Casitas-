import React from 'react';

export const AboutUs: React.FC = () => {
  const stats = [
    { label: 'Deployment', value: '2-4 Hours', sub: 'From delivery to living' },
    { label: 'Resilience', value: 'Grade 11', sub: 'Wind & Seismic resistance' },
    { label: 'Efficiency', value: 'Eco-Rated', sub: 'Double-glazed insulation' },
  ];

  return (
    <div className="pt-40 pb-32 px-6 max-w-7xl mx-auto min-h-screen">
      <div className="text-center mb-24">
        <span className="text-gold font-black tracking-[0.4em] uppercase text-[10px] mb-4 block italic">Our Vision</span>
        <h1 className="text-5xl md:text-8xl font-serif font-black tracking-tighter text-white mb-8">
          The Future of <span className="text-gold">Tropical Living.</span>
        </h1>
        <p className="text-xl md:text-2xl text-neutral-400 max-w-3xl mx-auto leading-relaxed font-medium">
          NuGen Casitas are engineered for the modern world. Using high-grade hot-dip galvanized steel and sustainable materials, we deliver premium living spaces that assemble in hours.
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-8 mb-32">
        {stats.map((stat, i) => (
          <div key={i} className="bg-neutral-900/30 backdrop-blur-md border border-white/5 p-10 rounded-[3rem] text-center hover:border-gold/30 transition-all group">
            <div className="text-gold font-serif font-black text-5xl mb-3 group-hover:scale-110 transition-transform">{stat.value}</div>
            <div className="text-white font-bold text-lg mb-1">{stat.label}</div>
            <div className="text-neutral-500 text-sm font-medium">{stat.sub}</div>
          </div>
        ))}
      </div>

      <div className="bg-neutral-900/20 rounded-[4rem] p-10 md:p-20 border border-white/5 overflow-hidden relative">
        <div className="absolute top-0 right-0 w-full h-full bg-gold/5 blur-[120px] rounded-full -translate-y-1/2 translate-x-1/2" />
        
        <div className="relative z-10 grid lg:grid-cols-2 gap-16 items-center">
          <div>
            <h2 className="text-4xl md:text-5xl font-serif font-black text-white mb-8 leading-tight">Built to <span className="text-gold italic">Last</span>,<br />Designed to <span className="text-gold italic">Move</span>.</h2>
            <div className="space-y-6 text-neutral-400 text-lg font-medium leading-relaxed">
              <p>
                Our structural frames are built from Q235/Q345 hot-dip galvanized steel, ensuring your home remains corrosion-free and structurally sound in Florida's most demanding coastal climates.
              </p>
              <p>
                Whether it's a backyard sanctuary, a family guest house, or a remote island retreat, NuGen Casitas provides the ultimate modular solution with zero compromise on luxury.
              </p>
            </div>
          </div>
          <div className="bg-black/40 rounded-[3rem] overflow-hidden border border-white/10 aspect-video flex items-center justify-center relative shadow-2xl">
            <video 
              autoPlay 
              loop 
              muted 
              playsInline
              className="w-full h-full object-cover scale-[1.02] hover:scale-105 transition-transform duration-[2s]"
            >
              <source src="/nugen-video.mp4" type="video/mp4" />
            </video>
            <div className="absolute inset-0 pointer-events-none ring-1 ring-inset ring-white/10 rounded-[3rem]" />
          </div>
        </div>
      </div>
    </div>
  );
};
