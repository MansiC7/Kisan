import React, { useState } from 'react';
import { Sprout } from 'lucide-react';
import { ProductItem, CategoryDefinition } from '../data/catalog';

interface ResilientImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  motif?: ProductItem['botanicalMotif'] | CategoryDefinition['botanicalMotif'];
}

export const BotanicalArtwork: React.FC<{
  motif?: string;
  label?: string;
  className?: string;
}> = ({ motif = 'sapling', label, className = '' }) => {
  return (
    <div
      className={`relative flex flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#133E2B]/85 via-[#1B533A]/75 to-[#0D2B1D]/90 text-[#EFF7F0] ${className}`}
    >
      <svg
        viewBox="0 0 240 180"
        className="w-3/4 h-3/4 opacity-90"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <circle cx="120" cy="90" r="64" stroke="#9FD1A6" strokeOpacity="0.22" strokeWidth="1" strokeDasharray="3 4" />
        <circle cx="120" cy="90" r="46" stroke="#D7A84B" strokeOpacity="0.26" strokeWidth="1" />

        {(motif === 'sapling' || motif === 'mango' || motif === 'neem') && (
          <g stroke="#CBE5CE" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M120 144V66" />
            <path d="M120 110C102 108 88 94 84 78C101 80 114 91 120 110Z" fill="#4F8A45" fillOpacity="0.38" />
            <path d="M120 92C139 90 153 76 157 58C139 60 126 72 120 92Z" fill="#6BB360" fillOpacity="0.28" />
            <path d="M120 72C108 58 110 42 120 32C130 42 132 58 120 72Z" fill="#D7A84B" fillOpacity="0.38" />
            <path d="M90 144H150" stroke="#9FD1A6" strokeWidth="2" />
          </g>
        )}

        {(motif === 'compost' || motif === 'vermicompost' || motif === 'cowdung' || motif === 'soil' || motif === 'npk') && (
          <g stroke="#CBE5CE" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M62 128C82 104 102 92 120 92C138 92 158 104 178 128Z" fill="#2A6E4C" fillOpacity="0.45" />
            <path d="M78 128C94 114 108 108 120 108C132 108 146 114 162 128" stroke="#9FD1A6" />
            <path d="M120 92V56" stroke="#CBE5CE" />
            <path d="M120 74C108 70 102 60 102 49C113 50 119 58 120 74Z" fill="#4F8A45" fillOpacity="0.45" />
            <path d="M120 68C132 64 138 54 138 43C127 44 121 52 120 68Z" fill="#4F8A45" fillOpacity="0.45" />
            <circle cx="96" cy="118" r="2" fill="#D7A84B" stroke="none" />
            <circle cx="140" cy="116" r="2.2" fill="#D7A84B" stroke="none" />
            <circle cx="118" cy="121" r="1.8" fill="#CBE5CE" stroke="none" />
          </g>
        )}

        {(motif === 'seeds' || motif === 'turmeric' || motif === 'rice' || motif === 'crop' || motif === 'sugarcane') && (
          <g stroke="#CBE5CE" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M104 140C104 104 108 72 120 40" />
            <path d="M136 140C136 108 132 78 124 48" stroke="#9FD1A6" />
            <ellipse cx="97" cy="84" rx="7" ry="12" transform="rotate(-25 97 84)" fill="#D7A84B" fillOpacity="0.35" />
            <ellipse cx="114" cy="64" rx="7" ry="12" transform="rotate(-12 114 64)" fill="#D7A84B" fillOpacity="0.35" />
            <ellipse cx="132" cy="74" rx="7" ry="12" transform="rotate(20 132 74)" fill="#4F8A45" fillOpacity="0.4" />
            <ellipse cx="144" cy="96" rx="7" ry="12" transform="rotate(26 144 96)" fill="#D7A84B" fillOpacity="0.32" />
          </g>
        )}

        {(motif === 'vegetable' || motif === 'tomato' || motif === 'onion' || motif === 'pomegranate' || motif === 'orange' || motif === 'fruit' || motif === 'grapes') && (
          <g stroke="#CBE5CE" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="120" cy="96" r="34" fill="#4F8A45" fillOpacity="0.3" />
            <path d="M120 62C120 50 127 42 136 38" stroke="#9FD1A6" strokeWidth="2" />
            <path d="M120 62C108 58 102 48 104 38C114 40 120 49 120 62Z" fill="#6BB360" fillOpacity="0.4" />
            <path d="M105 90C106 80 113 74 121 74" stroke="#EFF7F0" strokeOpacity="0.7" strokeWidth="1.8" />
          </g>
        )}

        {(motif === 'flower' || motif === 'rose' || motif === 'marigold' || motif === 'lotus' || motif === 'jasmine') && (
          <g stroke="#CBE5CE" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M120 144V98" />
            <path d="M120 96C106 84 96 66 106 50C114 60 118 76 120 96Z" fill="#D7A84B" fillOpacity="0.36" />
            <path d="M120 96C134 84 144 66 134 50C126 60 122 76 120 96Z" fill="#D7A84B" fillOpacity="0.36" />
            <path d="M120 96C110 76 112 52 120 40C128 52 130 76 120 96Z" fill="#6BB360" fillOpacity="0.32" />
            <path d="M120 124C106 122 98 112 96 102C107 104 115 111 120 124Z" fill="#4F8A45" fillOpacity="0.45" />
            <path d="M120 128C134 126 142 116 144 106C133 108 125 115 120 128Z" fill="#4F8A45" fillOpacity="0.45" />
          </g>
        )}
      </svg>

      {label && (
        <span className="mt-1 text-[11px] font-medium tracking-[0.16em] uppercase text-[#B8DAB9]/90 px-4 text-center truncate max-w-full">
          {label}
        </span>
      )}
    </div>
  );
};

export const ResilientMedia: React.FC<ResilientImageProps> = ({
  src,
  alt,
  className = '',
  fallbackLabel,
  motif = 'sapling',
}) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return <BotanicalArtwork motif={motif} label={fallbackLabel || alt} className={className} />;
  }

  return (
    <div className={`relative overflow-hidden bg-[#123D2A]/80 ${className}`}>
      <img
        src={src}
        alt={alt}
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="w-full h-full object-cover transition-transform duration-700 ease-out"
      />
      {failed && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#123D2A]">
          <Sprout className="w-8 h-8 text-[#B8DAB9]" />
        </div>
      )}
    </div>
  );
};
