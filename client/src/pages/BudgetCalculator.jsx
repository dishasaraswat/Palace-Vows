import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { Calculator, Sparkles } from 'lucide-react';

export default function BudgetCalculator() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-16">
      <Helmet>
        <title>Budget Calculator · Palace Vows</title>
        <meta
          name="description"
          content="Estimate your Rajasthan wedding budget in minutes — coming soon on Palace Vows."
        />
      </Helmet>

      <div className="rounded-3xl border border-gold/30 bg-white p-8 text-center shadow-card sm:p-12">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-blush text-maroon">
          <Calculator size={28} className="text-gold" />
        </span>
        <p className="mt-5 text-xs font-medium uppercase tracking-[0.3em] text-gold">PLAN • COMING SOON</p>
        <h1 className="mt-2 font-playfair text-3xl text-maroon sm:text-4xl">Wedding Budget Calculator</h1>
        <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-wine/80 sm:text-base">
          We are crafting an interactive Rajasthan wedding cost estimator covering venue buyouts, per-plate catering,
          room blocks, decor, and photography. Coming soon!
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            to="/get-quote"
            className="btn-primary bg-gold text-wine hover:bg-maroon hover:text-cream"
          >
            <Sparkles size={16} /> Get Free Quote Now
          </Link>
          <Link to="/venues" className="btn-outline">
            Explore Venues
          </Link>
        </div>
      </div>
    </div>
  );
}
