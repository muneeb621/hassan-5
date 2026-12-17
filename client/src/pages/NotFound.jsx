import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Compass, Home, MapPin, Search } from 'lucide-react';
import Button from '../components/ui/Button';

export default function NotFound() {
  const location = useLocation();

  return (
    <div className="relative flex min-h-[calc(100vh-80px)] items-center justify-center overflow-hidden px-5 py-16">
      <div className="glow-orb left-1/2 top-1/3 h-[420px] w-[420px] -translate-x-1/2 bg-violet-600/20" />
      <div className="dot-pattern absolute inset-0 opacity-[0.16]" />

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-full max-w-lg text-center"
      >
        <p className="font-display text-[104px] font-bold leading-none tracking-tighter text-transparent sm:text-[136px]"
          style={{
            backgroundImage:
              'linear-gradient(135deg, rgba(167,139,250,.95), rgba(34,211,238,.85))',
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
          }}
        >
          404
        </p>

        <div className="mx-auto -mt-4 grid h-14 w-14 place-items-center rounded-2xl border border-white/10 bg-gradient-to-br from-violet-500/20 to-cyan-400/10 text-violet-300">
          <MapPin className="h-6 w-6" strokeWidth={1.7} />
        </div>

        <h1 className="mt-5 font-display text-2xl font-semibold text-white sm:text-3xl">
          This hall is not on the map.
        </h1>
        <p className="mx-auto mt-2.5 max-w-md text-sm leading-relaxed text-zinc-400">
          The page you were looking for may have moved, sold out or never existed. Let us get you
          back to the show floor.
        </p>

        <p className="mx-auto mt-4 max-w-md truncate rounded-lg border border-white/[0.07] bg-white/[0.02] px-3 py-2 font-mono text-[11px] text-zinc-500">
          {location.pathname}
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Button as={Link} to="/" icon={Home}>
            Back home
          </Button>
          <Button as={Link} to="/expos" variant="secondary" icon={Compass}>
            Explore expos
          </Button>
          <Button as={Link} to="/exhibitors" variant="ghost" icon={Search}>
            Find exhibitors
          </Button>
        </div>

        <p className="mt-8 inline-flex items-center gap-1.5 text-[11px] text-zinc-600">
          <ArrowLeft className="h-3 w-3" /> If you followed a link, it may have expired.
        </p>
      </motion.div>
    </div>
  );
}
