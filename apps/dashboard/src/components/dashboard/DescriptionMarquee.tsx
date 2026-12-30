import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface DescriptionMarqueeProps {
  types: string[];
  actionType: 'type' | 'paste';
}

export function DescriptionMarquee({ types, actionType }: DescriptionMarqueeProps) {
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

  const source = actionType === 'type' ? 'prompt' : 'clipboard paste';
  const cleanTypes = types.map(t => t.replace(/_/g, ' '));
  
  const staticCount = 2;
  const hasMore = types.length > staticCount;
  const staticDisplay = cleanTypes.slice(0, staticCount).join(' + ');
  const moreCount = types.length - staticCount;

  const fullSentence = `${cleanTypes.join(' + ')} detected in ${source}`;
  
  // Calculate marquee duration based on sentence length for speed (~25px/sec)
  const marqueeDuration = Math.max(12, (fullSentence.length * 10) / 25);

  return (
    <div 
      className="relative w-full h-[20px] group cursor-pointer"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <style>{`
        @keyframes marqueeSlowDesc {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .animate-marquee-slow-desc {
          animation: marqueeSlowDesc ${marqueeDuration}s linear infinite;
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
            className="text-sm truncate w-full"
            style={{ color: '#9AA0A6' }}
          >
            <span style={{ color: '#EDEDED', fontWeight: 500 }}>{staticDisplay}</span>
            {hasMore && (
              <span className="text-[#C6A85A]/70 font-semibold ml-1">
                 + {moreCount} more
              </span>
            )}
            <span className="ml-1 opacity-70">detected in {source}</span>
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
            <div className="flex gap-1.5 min-w-max animate-marquee-slow-desc whitespace-nowrap pr-8 text-sm font-medium">
              {[fullSentence, fullSentence].map((text, i) => (
                <span key={i} style={{ color: '#EDEDED' }}>{text}</span>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
