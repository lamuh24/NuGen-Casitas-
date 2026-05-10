import React, { useState, useMemo } from 'react';
import { floorplans, FloorplanData } from '../data/floorplans';
import { ArrowLeft, ArrowRight } from 'lucide-react';

interface Props {
  onSelect: (plan: FloorplanData) => void;
}

const FloorplanSelector: React.FC<Props> = ({ onSelect }) => {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const categories = useMemo(() => {
    const cats = new Set<string>();
    floorplans.forEach(plan => {
      const match = plan.id.match(/nugen-(\d+ft)/);
      if (match) cats.add(match[1]);
    });
    return Array.from(cats).sort((a, b) => parseInt(a) - parseInt(b));
  }, []);

  const filteredPlans = useMemo(() => {
    if (!selectedCategory) return [];
    return floorplans.filter(plan => plan.id.includes(selectedCategory));
  }, [selectedCategory]);

  const handleImageError = (event: React.SyntheticEvent<HTMLImageElement>) => {
    event.currentTarget.style.display = 'none';
  };

  const renderLayoutCard = (plan: FloorplanData) => (
    <div
      key={plan.id}
      className="bg-neutral-900/60 backdrop-blur-md text-white border border-white/10 rounded-[3rem] p-8 hover:bg-neutral-900 hover:border-gold/30 transition-all duration-500 cursor-pointer group flex flex-col relative overflow-hidden"
      onClick={() => onSelect(plan)}
    >
      <div className="aspect-video bg-neutral-950/80 border border-white/5 rounded-[2rem] mb-6 flex items-center justify-center overflow-hidden relative group-hover:scale-[1.02] transition-transform duration-500">
        {plan.image ? (
          <>
            <img 
              src={plan.image} 
              alt={plan.name} 
              className="w-full h-full object-cover opacity-80 group-hover:opacity-40 transition-all duration-700" 
              onError={handleImageError}
            />
            {/* SVG Floorplan Overlay on Hover */}
            <div className="absolute inset-0 flex items-center justify-center p-8 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
              <svg viewBox={`${-plan.width/2 - 1} ${-plan.depth/2 - 1} ${plan.width + 2} ${plan.depth + 2}`} className="w-full h-full drop-shadow-[0_0_10px_rgba(198,156,109,0.5)]">
                <rect x={-plan.width/2} y={-plan.depth/2} width={plan.width} height={plan.depth} fill="rgba(0,0,0,0.4)" stroke="#C69C6D" strokeWidth="0.1" />
                {plan.walls.map((wall, i) => (
                  <line
                    key={i}
                    x1={wall.start[0]} y1={wall.start[1]}
                    x2={wall.end[0]} y2={wall.end[1]}
                    stroke={wall.isExterior ? "#C69C6D" : "#888"}
                    strokeWidth={wall.isExterior ? 0.3 : 0.15}
                  />
                ))}
              </svg>
            </div>
          </>
        ) : (
          <svg viewBox={`${-plan.width/2 - 1} ${-plan.depth/2 - 1} ${plan.width + 2} ${plan.depth + 2}`} className="w-full h-full opacity-60 group-hover:opacity-100 transition-opacity">
            <rect x={-plan.width/2} y={-plan.depth/2} width={plan.width} height={plan.depth} fill="#0a0a0a" />
            {plan.walls.map((wall, i) => (
              <line
                key={i}
                x1={wall.start[0]} y1={wall.start[1]}
                x2={wall.end[0]} y2={wall.end[1]}
                stroke={wall.isExterior ? "#C69C6D" : "#444"}
                strokeWidth={wall.isExterior ? 0.3 : 0.15}
              />
            ))}
            {plan.walls.map((wall, i) => wall.hasDoor && (
              <circle key={`door-${i}`} cx={(wall.start[0] + wall.end[0]) / 2} cy={(wall.start[1] + wall.end[1]) / 2} r={(wall.doorWidth || 1.2)/2} fill="#0a0a0a" />
            ))}
          </svg>
        )}
      </div>
      <h3 className="text-2xl font-serif font-bold mb-3 group-hover:text-gold transition-colors">{plan.name}</h3>
      <p className="text-neutral-400 text-sm mb-6 flex-grow leading-relaxed font-medium">{plan.description}</p>
      <button className="w-full py-4 bg-white/5 text-white text-[10px] font-black uppercase tracking-widest rounded-2xl border border-white/10 group-hover:bg-gold group-hover:text-black transition-all">
        Select Layout
      </button>
    </div>
  );

  return (
    <div className="min-h-screen bg-neutral-950 text-white py-24 px-6 md:px-12 flex flex-col items-center justify-center font-sans">
      <div className="text-center mb-20">
        <span className="text-gold font-black tracking-[0.4em] uppercase text-[10px] mb-4 block italic">Design Your Future</span>
        <h1 className="text-4xl md:text-6xl font-serif font-black mb-6 tracking-tight">
          {selectedCategory ? `${selectedCategory} Series Catalog` : 'Select Your Footprint'}
        </h1>
        <p className="text-neutral-400 text-lg md:text-xl max-w-2xl mx-auto font-medium leading-relaxed">
          {selectedCategory 
            ? `Choose from our collection of master-planned layouts for the ${selectedCategory} footprint.`
            : 'Explore our precision-engineered model sizes. Each provides a unique foundation for your modular lifestyle.'}
        </p>
      </div>

      {!selectedCategory ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 w-full max-w-7xl">
          {categories.map(cat => {
            const count = floorplans.filter(p => p.id.includes(cat)).length;
            const sizeM = cat === '10ft' ? 3 : cat === '20ft' ? 6 : cat === '30ft' ? 9 : 12;
            const depthM = 6;
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className="group relative bg-neutral-900/30 border border-white/10 rounded-[3rem] p-10 hover:border-gold/50 transition-all text-left overflow-hidden h-[450px] flex flex-col"
              >
                {/* High-Fidelity 3D Model Background */}
                <div className="absolute inset-x-0 top-0 h-64 overflow-hidden">
                  <img 
                    src={`/nugen-${cat}.png`} 
                    alt={`${cat} Series`} 
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-1000 opacity-90 group-hover:opacity-100"
                    onError={handleImageError}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/35 to-transparent" />
                  <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-neutral-950/35 to-transparent" />
                  
                  {/* Subtle Blueprint Overlay (Minimized) */}
                  <div className="absolute bottom-4 right-6 opacity-20 group-hover:opacity-40 transition-opacity">
                    <svg viewBox={`0 0 ${sizeM + 1} ${depthM + 1}`} className="h-10 w-auto">
                      <rect 
                        x="0.5" y="0.5" width={sizeM} height={depthM} 
                        fill="none" stroke="#C69C6D" strokeWidth="0.2" strokeDasharray="0.3 0.2"
                      />
                    </svg>
                  </div>
                </div>

                <div className="relative z-10 mt-56 flex-grow flex flex-col">
                  <div className="text-gold font-black text-[10px] tracking-[0.4em] uppercase mb-3">Architectural Base</div>
                  <div className="text-3xl font-serif font-black mb-1 group-hover:text-gold transition-colors">{cat} Series</div>
                  <div className="text-neutral-500 text-sm font-bold uppercase tracking-widest">{sizeM}m x {depthM}m Area</div>
                  
                  <div className="mt-auto pt-8 border-t border-white/5 flex items-center justify-between">
                    <div>
                      <div className="text-[10px] text-neutral-500 font-black uppercase mb-1 tracking-tighter">Variants</div>
                      <div className="text-base font-black text-white">{count} Design{count > 1 ? 's' : ''}</div>
                    </div>
                    <div className="w-14 h-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center group-hover:bg-gold group-hover:text-black transition-all shadow-xl group-hover:scale-110">
                      <ArrowRight className="w-6 h-6" />
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="w-full max-w-7xl animate-in fade-in slide-in-from-bottom-8 duration-700">
          <button 
            onClick={() => setSelectedCategory(null)}
            className="mb-12 text-neutral-500 hover:text-gold transition-colors flex items-center gap-3 text-[10px] font-black uppercase tracking-[0.3em]"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Size Selection
          </button>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
            {filteredPlans.map(renderLayoutCard)}
          </div>
        </div>
      )}
    </div>
  );
};

export default FloorplanSelector;
