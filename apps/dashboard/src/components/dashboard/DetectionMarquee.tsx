import React, { useState, useEffect, useRef } from 'react';
import { DetectionBadge } from './DetectionBadge';
import { motion, AnimatePresence } from 'framer-motion';

export function DetectionMarquee({ types }: { types: string[] }) {
  const [showMarquee, setShowMarquee] = useState(false);
  const hoverTimeout = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    return () => {
      if (hoverTimeout.current) clearTimeout(hoverTimeout.current);
    };
  }, []);

  const handleMouseEnter = () => {
    if (hoverTimeout.current) clearTimeout(hoverTimeout.current);
    hoverTimeout.current = setTimeout(() => {
      setShowMarquee(true);
    }, 80);
  };

  const handleMouseLeave = () => {
    if (hoverTimeout.current) clearTimeout(hoverTimeout.current);
    setShowMarquee(false);
  };

  const hasMore = types.length > 3;
  const staticTypes = types.slice(0, 3);
  const moreCount = types.length - 3;

  // Calculate marquee duration based on content length for consistent speed (~25px/sec)
  // Approximate width per badge: 80px
  const marqueeDuration = Math.max(15, (types.length * 80) / 25);

  return (
    <div 
      className="relative w-full max-w-[220px] h-[24px] group"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <style>{`
        @keyframes marqueeSlow {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .animate-marquee-slow {
          animation: marqueeSlow ${marqueeDuration}s linear infinite;
        }
      `}</style>

      <AnimatePresence mode="wait">
        {!showMarquee ? (
          <motion.div 
            key="static"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.12 }}
            className="flex items-center gap-1.5 whitespace-nowrap"
          >
            {staticTypes.map((t, i) => (
              <DetectionBadge key={i} type={t} />
            ))}
            {hasMore && (
              <span className="text-[10px] font-bold text-[#C6A85A]/70 ml-0.5 tracking-tight">
                +{moreCount} more
              </span>
            )}
          </motion.div>
        ) : (
          <motion.div 
            key="marquee"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.12 }}
            className="absolute inset-0 flex items-center overflow-hidden"
            style={{ 
              WebkitMaskImage: 'linear-gradient(to right, transparent, black 15%, black 85%, transparent)',
              maskImage: 'linear-gradient(to right, transparent, black 15%, black 85%, transparent)' 
            }}
          >
            <div className="flex gap-1.5 min-w-max animate-marquee-slow whitespace-nowrap pr-8">
              {/* Loop twice for seamless infinite scroll with -50% translateX */}
              {[...types, ...types].map((t, i) => (
                <div key={i} className="shrink-0 flex items-center">
                  <DetectionBadge type={t} />
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
