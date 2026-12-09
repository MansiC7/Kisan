import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { GENERATED_IMAGES } from '../data/catalog';

interface CinematicIntroProps {
  onEnter: () => void;
}

export const CinematicIntro: React.FC<CinematicIntroProps> = ({ onEnter }) => {
  const [isEntering, setIsEntering] = useState(false);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reducedMotion || isEntering) return;
    const x = (e.clientX / window.innerWidth - 0.5) * 18;
    const y = (e.clientY / window.innerHeight - 0.5) * 12;
    setParallax({ x, y });
  };

  const triggerEnter = () => {
    if (isEntering) return;
    setIsEntering(true);
    setTimeout(() => {
      onEnter();
    }, reducedMotion ? 150 : 1050);
  };

  return (
    <AnimatePresence>
      <motion.div
        onMouseMove={handleMouseMove}
        initial={{ opacity: 1 }}
        animate={{ opacity: isEntering ? 0 : 1 }}
        transition={{ duration: isEntering ? 0.55 : 0.4, delay: isEntering ? 0.55 : 0 }}
        className="fixed inset-0 z-50 overflow-hidden bg-[#092117] text-[#EFF7F0] select-none"
        role="region"
        aria-label="KISAN Living Farm Introduction"
      >
        {/* Layer 1: Panoramic Living Maharashtra Landscape with Parallax & Camera Push-Through */}
        <motion.div
          animate={{
            scale: isEntering ? 1.55 : 1.04,
            x: isEntering ? 0 : -parallax.x,
            y: isEntering ? 0 : -parallax.y,
          }}
          transition={{
            duration: isEntering ? 1.05 : 0.45,
            ease: [0.16, 1, 0.3, 1],
          }}
          className="absolute inset-[-3%] w-[106%] h-[106%]"
        >
          <img
            src={GENERATED_IMAGES.introFarm}
            alt="Maharashtra green farmland with traditional farmer, distant tractor, and Sahyadri hills at golden hour"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover animate-ken-burns"
          />
        </motion.div>

        {/* Layer 2: Emerald & Golden Sunlight Beams Passing Through Canopy */}
        <div
          className="pointer-events-none absolute inset-0 animate-sunbeam"
          style={{
            background:
              'linear-gradient(125deg, rgba(215, 168, 75, 0.28) 0%, rgba(79, 138, 69, 0.22) 40%, rgba(18, 61, 42, 0.35) 75%, rgba(9, 33, 23, 0.72) 100%)',
          }}
        />

        {/* Layer 3: Subtle Contrast Scrim for Floating Typography Legibility */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#092117]/50 via-[#0E2E20]/25 to-[#092117]/80" />

        {/* Layer 4: Animated Living Nature Elements */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <svg
            viewBox="0 0 120 36"
            className="absolute top-[16%] left-0 w-24 h-8 text-[#EFF7F0]/75 animate-bird-1"
            fill="none"
            aria-hidden="true"
          >
            <path d="M4 20 Q12 10 20 18 Q28 10 36 20" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            <path d="M44 13 Q50 6 56 12 Q62 6 68 13" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
            <path d="M78 24 Q83 18 88 23 Q93 18 98 24" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
          </svg>

          <svg
            viewBox="0 0 90 28"
            className="absolute top-[25%] left-0 w-16 h-6 text-[#EFF7F0]/60 animate-bird-2"
            fill="none"
            aria-hidden="true"
          >
            <path d="M6 16 Q13 8 20 15 Q27 8 34 16" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
            <path d="M46 11 Q51 5 56 10 Q61 5 66 11" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
          </svg>

          {/* Swaying foreground foliage silhouettes */}
          <motion.svg
            viewBox="0 0 300 600"
            animate={{
              x: isEntering ? '-38vw' : -parallax.x * 1.6,
              scale: isEntering ? 1.45 : 1,
              opacity: isEntering ? 0 : 0.88,
            }}
            transition={{ duration: 0.95, ease: [0.16, 1, 0.3, 1] }}
            className="hidden md:block absolute -left-8 bottom-0 h-[78vh] w-auto text-[#082016] animate-sway"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M0 600 L0 120 C48 165 82 228 96 298 C66 286 38 286 16 300 C54 340 94 390 120 455 C84 446 52 454 28 472 C62 508 86 550 96 600 Z" />
            <path d="M76 600 C74 470 96 340 142 215 C118 275 104 345 106 420 C138 380 170 355 204 345 C165 390 132 455 118 530 C145 505 178 492 210 492 C170 526 140 562 124 600 Z" opacity="0.72" />
          </motion.svg>

          <motion.svg
            viewBox="0 0 300 600"
            animate={{
              x: isEntering ? '38vw' : -parallax.x * 1.6,
              scale: isEntering ? 1.45 : 1,
              opacity: isEntering ? 0 : 0.88,
            }}
            transition={{ duration: 0.95, ease: [0.16, 1, 0.3, 1] }}
            className="hidden md:block absolute -right-8 bottom-0 h-[78vh] w-auto text-[#082016] animate-sway-delayed"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M300 600 L300 135 C252 178 218 238 204 308 C234 294 262 294 284 310 C246 348 206 398 180 462 C216 452 248 460 272 478 C238 514 214 554 204 600 Z" />
            <path d="M224 600 C226 475 204 348 158 225 C182 282 196 350 194 425 C162 388 130 364 96 354 C135 398 168 460 182 534 C155 510 122 496 90 496 C130 530 160 564 176 600 Z" opacity="0.72" />
          </motion.svg>

          <motion.div
            animate={{
              y: isEntering ? '25vh' : 0,
              scale: isEntering ? 1.6 : 1,
              opacity: isEntering ? 0 : 0.9,
            }}
            transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
            className="absolute bottom-0 inset-x-0 h-20 bg-gradient-to-t from-[#082016] via-[#082016]/60 to-transparent"
          />
        </div>

        {/* Top Bar Inside Intro: Origin Marker & Skip Option */}
        <div className="relative z-20 flex items-center justify-between px-6 sm:px-10 pt-6">
          <div className="text-xs sm:text-sm tracking-[0.2em] uppercase text-[#CBE5CE]">
            Maharashtra Living Farm Experience
          </div>
          <button
            type="button"
            onClick={onEnter}
            className="min-h-[40px] px-4 py-2 text-xs sm:text-sm font-medium tracking-wide text-[#EFF7F0] hover:text-[#D7A84B] bg-[#123D2A]/45 border border-[#9FD1A6]/35 hover:border-[#D7A84B]/70 rounded-md backdrop-blur-md transition-colors cursor-pointer whitespace-nowrap"
          >
            Skip Introduction
          </button>
        </div>

        {/* Centerpiece Enormous Translucent KISAN Wordmark + "No Farmer No Food" */}
        <motion.div
          animate={{
            scale: isEntering ? 1.35 : 1,
            opacity: isEntering ? 0 : 1,
          }}
          transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-20 flex flex-col items-center justify-center h-[calc(100vh-120px)] px-4 text-center"
        >
          <p className="text-xs sm:text-sm tracking-[0.26em] uppercase text-[#D7A84B]">
            Rooted in Indian Soil
          </p>

          <h1
            className="font-display font-bold tracking-[0.12em] leading-[0.88] select-none mt-2"
            style={{
              fontSize: 'clamp(4.5rem, 16vw, 13.5rem)',
              color: 'rgba(235, 247, 237, 0.56)',
              WebkitTextStroke: '1.5px rgba(203, 229, 206, 0.65)',
              textShadow: '0 24px 60px rgba(8, 32, 22, 0.5)',
            }}
          >
            KISAN
          </h1>

          {/* Requested statement directly below KISAN */}
          <p
            className="mt-3 sm:mt-4 font-display font-semibold tracking-[0.24em] uppercase text-xl sm:text-3xl md:text-4xl"
            style={{
              color: 'rgba(241, 250, 242, 0.88)',
              textShadow: '0 6px 24px rgba(8, 32, 22, 0.65)',
            }}
          >
            No Farmer, No Food
          </p>

          <p className="mt-3 font-display italic text-lg sm:text-2xl text-[#D7A84B] tracking-wide max-w-xl">
            Where Every Seed Begins a Story.
          </p>

          <p className="mt-2 text-xs sm:text-sm text-[#EFF7F0]/85 max-w-md leading-relaxed">
            Step past the orchard canopy into Maharashtra’s curated marketplace of saplings, heirloom seeds, living soil nutrients, and farm-gate harvests.
          </p>

          <button
            type="button"
            onClick={triggerEnter}
            className="mt-7 group inline-flex items-center gap-3 min-h-[48px] px-8 py-3.5 bg-[#123D2A]/68 hover:bg-[#4F8A45]/85 backdrop-blur-md text-[#EFF7F0] border border-[#9FD1A6]/45 font-semibold text-sm tracking-[0.14em] uppercase rounded-md shadow-xl transition-all duration-200 cursor-pointer whitespace-nowrap"
          >
            <span>ENTER THE FARM</span>
            <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
          </button>

          <div className="hidden md:flex items-center gap-6 mt-9 text-xs text-[#CBE5CE]/85 tracking-wide">
            <span>Traditional Soil Cultivation</span>
            <span aria-hidden="true">·</span>
            <span>Sahyadri Orchard Saplings</span>
            <span aria-hidden="true">·</span>
            <span>Women-Led Seed Stewardship</span>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};
