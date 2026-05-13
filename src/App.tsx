/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import Experience from './components/Experience';
import SpinViewer from './components/SpinViewer';
import LandingPage from './components/LandingPage';
import { Navbar } from './components/Navbar';
import { AboutUs } from './components/AboutUs';
import { Finance } from './components/Finance';
import { Contact } from './components/Contact';
import { Terms } from './components/Terms';
import FloorplanSelector from './components/FloorplanSelector';
import { FloorplanData, floorplans } from './data/floorplans';
import { isTouchDevice } from './store';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

class ErrorBoundary extends React.Component<{ children: React.ReactNode }, { hasError: boolean, error: any }> {
  constructor(props: any) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: any) {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="p-10 bg-red-900 text-white h-full w-full overflow-auto">
          <h1 className="text-2xl font-bold mb-4">Something went wrong.</h1>
          <pre className="bg-black/50 p-4 rounded">{this.state.error?.toString()}</pre>
          <pre className="mt-4 text-xs opacity-50">{this.state.error?.stack}</pre>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  const getInitialPlan = () => {
    if (typeof window === 'undefined') return floorplans[1];
    const requestedPlan = new URLSearchParams(window.location.search).get('plan');
    return floorplans.find((plan) => plan.id === requestedPlan) || floorplans[1];
  };

  const [currentPage, setCurrentPage] = useState(() => {
    if (typeof window === 'undefined') return 'home';
    return new URLSearchParams(window.location.search).get('viewer') === '1' ? 'viewer' : 'home';
  });
  const [selectedPlan, setSelectedPlan] = useState<FloorplanData | null>(() => getInitialPlan());
  // On mobile, default to the lightweight spin viewer; user can escalate to full 3D
  const [useMobileViewer, setUseMobileViewer] = useState(true);

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
    });

    function raf(time: number) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }

    requestAnimationFrame(raf);

    return () => {
      lenis.destroy();
    };
  }, []);

  const handleExploreClick = () => {
    setCurrentPage('models');
  };

  const handleNavigate = (page: string) => {
    if (page === 'customize') {
      if (!selectedPlan) setSelectedPlan(floorplans[1]);
      setCurrentPage('viewer');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectPlan = (plan: FloorplanData) => {
    setSelectedPlan(plan);
    setUseMobileViewer(true); // reset to spin viewer when picking a new plan
    setCurrentPage('viewer');
  };

  return (
    <ErrorBoundary>
      <main className="w-full min-h-screen bg-neutral-950 text-white scroll-smooth selection:bg-gold selection:text-black">
        {currentPage !== 'viewer' && <Navbar onNavigate={handleNavigate} currentPage={currentPage} />}
        
        {currentPage === 'home' && (
          <div className="animate-in fade-in duration-700">
            <LandingPage 
              onExplore={handleExploreClick} 
              onContact={() => handleNavigate('contact')} 
            />
            
            {/* Footer */}
            <footer className="py-24 px-6 border-t border-white/5 bg-neutral-900/20 backdrop-blur-sm">
              <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
                <img 
                  src="/logo.png" 
                  alt="NuGen Casitas" 
                  className="h-10 md:h-12 w-auto object-contain mix-blend-lighten hover:brightness-125 transition-all duration-500"
                />
                <div className="flex gap-8 text-neutral-500 text-[10px] font-black uppercase tracking-widest">
                  <button onClick={() => handleNavigate('terms')} className="hover:text-gold transition-colors">Terms & Conditions</button>
                  <button onClick={() => handleNavigate('about')} className="hover:text-gold transition-colors">About Us</button>
                  <button onClick={() => handleNavigate('contact')} className="hover:text-gold transition-colors">Support</button>
                </div>
                <div className="text-neutral-600 text-[10px] font-bold uppercase tracking-widest">© 2026 NUGEN CASITAS - ALL RIGHTS RESERVED</div>
              </div>
            </footer>
          </div>
        )}

        {currentPage === 'about' && <AboutUs />}
        {currentPage === 'finance' && <Finance onNavigate={handleNavigate} />}
        {currentPage === 'contact' && <Contact />}
        {currentPage === 'terms' && <Terms />}
        {currentPage === 'models' && <FloorplanSelector onSelect={handleSelectPlan} />}

        {currentPage === 'viewer' && selectedPlan && (
          isTouchDevice() && useMobileViewer ? (
            <SpinViewer
              plan={selectedPlan}
              onBack={() => handleNavigate('home')}
              onQuote={() => handleNavigate('contact')}
              onFullExperience={() => setUseMobileViewer(false)}
            />
          ) : (
            <div className="fixed inset-0 z-10 animate-in zoom-in-95 duration-500">
              <Experience
                plan={selectedPlan}
                onBack={() => handleNavigate('home')}
                onQuote={() => handleNavigate('contact')}
              />
            </div>
          )
        )}
      </main>
    </ErrorBoundary>
  );
}
