import React, { useState, useEffect } from 'react';
import { Menu, X } from 'lucide-react';

interface NavbarProps {
  onNavigate: (page: string) => void;
  currentPage: string;
}

export const Navbar: React.FC<NavbarProps> = ({ onNavigate, currentPage }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const links = [
    { id: 'home', label: 'HOME' },
    { id: 'models', label: 'MODELS' },
    { id: 'customize', label: 'CUSTOMIZE' },
    { id: 'finance', label: 'FINANCING' },
    { id: 'about', label: 'ABOUT US' },
    { id: 'contact', label: 'CONTACT' }
  ];

  const handleNav = (page: string) => {
    setIsMobileMenuOpen(false);
    onNavigate(page);
  };

  return (
    <>
      <nav className={`fixed top-0 left-0 right-0 z-[100] px-6 py-4 md:px-12 flex items-center justify-between transition-all duration-500 ${
        scrolled 
          ? 'bg-neutral-950/90 backdrop-blur-2xl border-b border-white/5 shadow-2xl' 
          : 'bg-transparent border-b border-transparent'
      }`}>
        {/* Logo */}
        <div 
          className={`flex items-center cursor-pointer group transition-all duration-700 ${
            currentPage === 'home' && !scrolled ? 'opacity-0 -translate-x-4 pointer-events-none' : 'opacity-100 translate-x-0'
          }`}
          onClick={() => handleNav('home')}
        >
          <div className="flex items-center gap-3">
            {/* Enlarged Icon Part */}
            <div className="h-10 w-10 md:h-12 md:w-12 overflow-hidden relative">
              <img 
                src="/logo_transparent.png" 
                className="absolute top-[-5%] left-0 w-full scale-[2.1] origin-top object-contain group-hover:scale-[2.2] transition-transform duration-500" 
              />
            </div>
            {/* Branding Text Part (Right Side) */}
            <div className="flex flex-col justify-center">
              <span className="text-white font-serif font-black text-lg md:text-xl leading-none tracking-tight group-hover:text-gold transition-colors duration-500">NuGen</span>
              <span className="text-gold font-serif italic text-xs md:text-sm leading-none mt-0.5 opacity-80 group-hover:opacity-100 transition-opacity duration-500">Casitas</span>
            </div>
          </div>
        </div>

        {/* Desktop Links */}
        <div className="hidden lg:flex items-center gap-10">
          {links.map(link => (
            <button
              key={link.id}
              onClick={() => handleNav(link.id)}
              className={`text-[11px] font-extrabold tracking-[0.15em] transition-all relative hover:text-gold ${
                currentPage === link.id ? 'text-gold' : 'text-neutral-400'
              }`}
            >
              {link.label}
              {currentPage === link.id && (
                <span className="absolute -bottom-1 left-0 right-0 h-px bg-gold/50" />
              )}
            </button>
          ))}
        </div>

        {/* Desktop CTA + Mobile Hamburger */}
        <div className="flex items-center gap-4">
          <button 
            onClick={() => handleNav('contact')}
            className="hidden md:block bg-gold hover:bg-gold-light text-black px-6 py-2.5 rounded-full text-[11px] font-black uppercase tracking-wider transition-all transform active:scale-95 shadow-lg shadow-gold/20 hover:shadow-gold/40"
          >
            Request My Quote
          </button>

          {/* Hamburger Button (Mobile) */}
          <button 
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="lg:hidden w-10 h-10 flex items-center justify-center rounded-full bg-white/5 border border-white/10 text-white hover:text-gold hover:border-gold/30 transition-all"
            aria-label="Toggle menu"
          >
            {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </nav>

      {/* Mobile Menu Overlay */}
      <div 
        className={`fixed inset-0 z-[99] bg-black/60 backdrop-blur-sm transition-opacity duration-300 lg:hidden ${
          isMobileMenuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        onClick={() => setIsMobileMenuOpen(false)}
      />

      {/* Mobile Menu Drawer */}
      <div className={`fixed top-0 right-0 h-full w-[300px] z-[101] bg-neutral-950/95 backdrop-blur-2xl border-l border-white/5 shadow-2xl transition-transform duration-500 ease-out lg:hidden ${
        isMobileMenuOpen ? 'translate-x-0' : 'translate-x-full'
      }`}>
        <div className="pt-24 px-8 flex flex-col gap-2">
          {links.map(link => (
            <button
              key={link.id}
              onClick={() => handleNav(link.id)}
              className={`text-left py-4 px-4 rounded-2xl text-sm font-bold tracking-wider transition-all ${
                currentPage === link.id 
                  ? 'text-gold bg-gold/10 border border-gold/20' 
                  : 'text-neutral-400 hover:text-white hover:bg-white/5 border border-transparent'
              }`}
            >
              {link.label}
            </button>
          ))}
          <div className="mt-6 pt-6 border-t border-white/5">
            <button 
              onClick={() => handleNav('contact')}
              className="w-full bg-gold hover:bg-gold-light text-black py-4 rounded-2xl text-xs font-black uppercase tracking-widest transition-all active:scale-95 shadow-xl shadow-gold/20"
            >
              Request My Quote
            </button>
          </div>
        </div>
      </div>
    </>
  );
};
