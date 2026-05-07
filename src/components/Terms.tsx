import React from 'react';

export const Terms: React.FC = () => {
  return (
    <div className="pt-40 pb-32 px-6 max-w-4xl mx-auto min-h-screen text-neutral-400">
      <span className="text-gold font-black tracking-[0.4em] uppercase text-[10px] mb-4 block italic">Legal Framework</span>
      <h1 className="text-5xl font-serif font-black text-white mb-12">Terms & Conditions</h1>
      <div className="space-y-10 leading-relaxed font-medium">
        <section>
          <h2 className="text-2xl font-serif font-bold text-gold mb-4 italic">1. Pricing</h2>
          <p>All pricing provided is subject to change depending on customization requirements, delivery location, shipping costs, and market conditions.</p>
        </section>
        <section>
          <h2 className="text-2xl font-serif font-bold text-gold mb-4 italic">2. Quote Validity</h2>
          <p>Quotes remain valid for 7 days unless otherwise stated.</p>
        </section>
        <section>
          <h2 className="text-2xl font-serif font-bold text-gold mb-4 italic">3. Deposits</h2>
          <p>Deposits may become non-refundable once orders are confirmed and production allocation has commenced.</p>
        </section>
        <section>
          <h2 className="text-2xl font-serif font-bold text-gold mb-4 italic">4. Production Timelines</h2>
          <p>Production and delivery timelines may vary depending on project specifications and logistics.</p>
        </section>
        <section>
          <h2 className="text-2xl font-serif font-bold text-gold mb-4 italic">5. Delivery</h2>
          <p>Delivery availability depends on customer location and import requirements.</p>
        </section>
        <section>
          <h2 className="text-2xl font-serif font-bold text-gold mb-4 italic">6. Installation</h2>
          <p>Installation requirements may vary depending on region and project scope.</p>
        </section>
        <section>
          <h2 className="text-2xl font-serif font-bold text-gold mb-4 italic">7. Customer Responsibility</h2>
          <p>Customers are responsible for verifying local permits, land suitability, and local compliance requirements.</p>
        </section>
        <section>
          <h2 className="text-2xl font-serif font-bold text-gold mb-4 italic">8. Customization</h2>
          <p>Customization options may vary depending on selected model and project feasibility.</p>
        </section>
      </div>
    </div>
  );
};
