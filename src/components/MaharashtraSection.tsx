import React, { useState } from 'react';
import { MapPin, ArrowRight, Droplets, Layers, Calendar } from 'lucide-react';
import { MAHARASHTRA_REGIONS, GENERATED_IMAGES, MainCategorySlug } from '../data/catalog';
import { ResilientMedia } from './BotanicalVisuals';

interface MaharashtraSectionProps {
  onExploreRegionCategory: (category: MainCategorySlug, searchKeyword: string) => void;
}

export const MaharashtraSection: React.FC<MaharashtraSectionProps> = ({ onExploreRegionCategory }) => {
  const [selectedId, setSelectedId] = useState<string>(MAHARASHTRA_REGIONS[0].id);
  const activeRegion = MAHARASHTRA_REGIONS.find((r) => r.id === selectedId) || MAHARASHTRA_REGIONS[0];

  return (
    <section id="maharashtra-section" className="bg-[#092117]/75 backdrop-blur-sm border-y border-[#9FD1A6]/15 text-[#EFF7F0] py-16 sm:py-24">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mb-12">
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold tracking-[0.22em] uppercase text-[#D7A84B]">
              Regional Terroir & Agricultural Heritage
            </p>
            <h2 className="mt-2 font-display text-4xl sm:text-6xl font-semibold tracking-tight text-[#EFF7F0] text-balance">
              ROOTED IN MAHARASHTRA.
            </h2>
          </div>
          <p className="lg:col-span-5 text-sm sm:text-base text-[#CBE5CE]/85 leading-relaxed">
            From Konkan’s coastal laterite orchards to Nashik’s Sahyadri vineyards and Vidarbha’s deep black soil, explore the seven districts shaping KISAN’s harvests.
          </p>
        </div>

        {/* Panoramic Maharashtra Landscape Banner */}
        <div className="relative rounded-2xl overflow-hidden border border-[#9FD1A6]/20 mb-12 aspect-[16/9] max-h-[420px] w-full">
          <ResilientMedia
            src={GENERATED_IMAGES.maharashtraOrchard}
            alt="Nashik vineyard pergolas and Ratnagiri mango orchards in Maharashtra at sunrise"
            motif="grapes"
            className="w-full h-full"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#082016]/90 via-[#0C2A1D]/30 to-transparent flex items-end p-6 sm:p-10">
            <div className="max-w-2xl">
              <span className="text-xs tracking-[0.18em] uppercase text-[#D7A84B]">
                Sahyadri to Vidarbha · 7 Agricultural Belts
              </span>
              <p className="mt-1 font-display text-2xl sm:text-3xl text-[#EFF7F0]">
                Every climate zone nurtures a signature crop. Select a district on the map below.
              </p>
            </div>
          </div>
        </div>

        {/* Interactive Maharashtra Map + Translucent Moss Green Dossier */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-6 bg-[#103626]/65 backdrop-blur-md border border-[#9FD1A6]/20 rounded-2xl p-6 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-2xl text-[#EFF7F0]">Interactive Agricultural Map</h3>
              <span className="text-xs text-[#D7A84B]">Click any pin</span>
            </div>

            <div className="relative w-full aspect-[4/3] bg-[#0B271B]/70 rounded-xl border border-[#9FD1A6]/18 overflow-hidden">
              <svg
                viewBox="0 0 100 100"
                className="w-full h-full"
                aria-label="Interactive map of Maharashtra agricultural districts"
              >
                <defs>
                  <pattern id="gridPattern" width="10" height="10" patternUnits="userSpaceOnUse">
                    <path d="M 10 0 L 0 0 0 10" fill="none" stroke="rgba(184,218,185,0.08)" strokeWidth="0.4" />
                  </pattern>
                </defs>
                <rect width="100" height="100" fill="url(#gridPattern)" />

                <path
                  d="M15 24 L25 18 L40 20 L55 16 L72 15 L87 19 L91 31 L84 42 L76 47 L67 45 L58 55 L50 67 L43 76 L35 84 L24 85 L18 76 L14 60 L12 41 Z"
                  fill="#194E37"
                  fillOpacity="0.72"
                  stroke="#9FD1A6"
                  strokeOpacity="0.5"
                  strokeWidth="0.9"
                />

                <path
                  d="M17 30 Q21 52 24 80"
                  fill="none"
                  stroke="#6BB360"
                  strokeOpacity="0.6"
                  strokeWidth="1.2"
                  strokeDasharray="2 2"
                />

                {MAHARASHTRA_REGIONS.map((region) => {
                  const isSelected = region.id === selectedId;
                  return (
                    <g
                      key={region.id}
                      onClick={() => setSelectedId(region.id)}
                      className="cursor-pointer"
                      role="button"
                      tabIndex={0}
                      aria-label={`Select ${region.district} — ${region.specialty}`}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedId(region.id);
                        }
                      }}
                    >
                      {isSelected && (
                        <circle cx={region.mapX} cy={region.mapY} r="5.5" fill="#D7A84B" fillOpacity="0.25" />
                      )}
                      <circle
                        cx={region.mapX}
                        cy={region.mapY}
                        r={isSelected ? '2.7' : '1.9'}
                        fill={isSelected ? '#D7A84B' : '#EFF7F0'}
                        stroke="#092117"
                        strokeWidth="0.7"
                      />
                      <text
                        x={region.mapX + 3.4}
                        y={region.mapY + 1.1}
                        fontSize="3.4"
                        fontWeight={isSelected ? '700' : '500'}
                        fill={isSelected ? '#D7A84B' : '#EFF7F0'}
                        style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
                      >
                        {region.district}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              {MAHARASHTRA_REGIONS.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setSelectedId(r.id)}
                  className={`min-h-[38px] px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    r.id === selectedId
                      ? 'bg-[#4F8A45] text-[#EFF7F0] font-semibold border border-[#9FD1A6]/40'
                      : 'bg-[#0C291C]/65 text-[#CBE5CE] border border-[#9FD1A6]/20 hover:border-[#D7A84B]/60'
                  }`}
                >
                  {r.district}
                </button>
              ))}
            </div>
          </div>

          {/* Active District Agricultural Detail Card in Translucent Moss Green */}
          <div className="lg:col-span-6 bg-[#174A33]/62 backdrop-blur-md border border-[#9FD1A6]/24 text-[#EFF7F0] rounded-2xl p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold tracking-[0.16em] uppercase text-[#A7D3AD]">
                <MapPin className="w-4 h-4 text-[#D7A84B]" />
                <span>{activeRegion.district} District · Maharashtra</span>
              </div>

              <h3 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#F2F8F3]">
                {activeRegion.specialty}
              </h3>

              <p className="mt-3 text-sm sm:text-base text-[#CBE5CE]/90 leading-relaxed">
                {activeRegion.story}
              </p>

              <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 border-t border-[#9FD1A6]/18">
                <div>
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#A7D3AD]">
                    <Layers className="w-3.5 h-3.5 text-[#D7A84B]" />
                    <span>Soil Profile</span>
                  </div>
                  <p className="mt-1 text-xs font-medium text-[#EFF7F0]">{activeRegion.soilType}</p>
                </div>
                <div>
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#A7D3AD]">
                    <Droplets className="w-3.5 h-3.5 text-[#D7A84B]" />
                    <span>Annual Rain</span>
                  </div>
                  <p className="mt-1 text-xs font-medium text-[#EFF7F0] tabular-nums">{activeRegion.rainfall}</p>
                </div>
                <div>
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#A7D3AD]">
                    <Calendar className="w-3.5 h-3.5 text-[#D7A84B]" />
                    <span>Harvest Window</span>
                  </div>
                  <p className="mt-1 text-xs font-medium text-[#EFF7F0]">{activeRegion.harvestWindow}</p>
                </div>
              </div>

              <div className="mt-6">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#A7D3AD]">
                  Signature Crops & Cultivars
                </span>
                <p className="mt-1.5 text-sm font-medium text-[#F2F8F3]">
                  {activeRegion.keyCrops.join(' · ')}
                </p>
              </div>
            </div>

            <div className="mt-8 pt-5 border-t border-[#9FD1A6]/18 flex flex-wrap items-center justify-between gap-4">
              <span className="text-xs text-[#A7D3AD]">{activeRegion.title}</span>
              <button
                type="button"
                onClick={() => onExploreRegionCategory(activeRegion.recommendedCategory, activeRegion.district)}
                className="inline-flex items-center gap-2 min-h-[42px] px-5 py-2.5 bg-[#4F8A45]/90 hover:bg-[#5EA152] text-[#EFF7F0] text-xs font-semibold uppercase tracking-wider rounded-md transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Shop {activeRegion.district} Specialties</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* All 7 Maharashtra Regional Cards Strip */}
        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {MAHARASHTRA_REGIONS.map((region) => (
            <button
              key={region.id}
              type="button"
              onClick={() => setSelectedId(region.id)}
              className={`text-left p-4 rounded-xl border backdrop-blur-md transition-all cursor-pointer ${
                region.id === selectedId
                  ? 'bg-[#1F5C40]/75 text-[#EFF7F0] border-[#D7A84B]'
                  : 'bg-[#103626]/55 text-[#CBE5CE] border-[#9FD1A6]/18 hover:border-[#D7A84B]/50 hover:bg-[#154430]/65'
              }`}
            >
              <div className="text-[11px] uppercase tracking-wider text-[#A7D3AD]">{region.district}</div>
              <div className="mt-1 font-display text-xl font-semibold text-[#EFF7F0]">{region.specialty}</div>
              <div className="mt-1 text-xs text-[#CBE5CE]/78 truncate">{region.harvestWindow}</div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};
