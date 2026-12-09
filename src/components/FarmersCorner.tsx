import React, { useState } from 'react';
import { Sprout, Droplets, Bug, Calendar, Calculator } from 'lucide-react';
import { FARMER_SEASON_GUIDES, CROP_CALENDAR_MONTHS } from '../data/catalog';

export const FarmersCorner: React.FC = () => {
  const [activeSeasonIdx, setActiveSeasonIdx] = useState(0);
  const [activeTab, setActiveTab] = useState<'guides' | 'soil' | 'calendar'>('guides');

  const [calcCrop, setCalcCrop] = useState<'vegetables' | 'fruits' | 'sugarcane' | 'terrace'>('vegetables');
  const [areaValue, setAreaValue] = useState<number>(1);

  const dosage = (() => {
    if (calcCrop === 'terrace') {
      const pots = Math.max(1, areaValue);
      return {
        unitLabel: `${pots} Grow Bags / Pots`,
        vermicompost: `${(pots * 0.25).toFixed(1)} kg / month`,
        cowDung: `${(pots * 0.5).toFixed(1)} kg at planting`,
        neemCake: `${Math.round(pots * 30)} g / month`,
      };
    }
    const acres = Math.max(0.5, areaValue);
    const multipliers = {
      vegetables: { vermi: 250, dung: 2000, neem: 100 },
      fruits: { vermi: 400, dung: 3000, neem: 150 },
      sugarcane: { vermi: 500, dung: 4000, neem: 200 },
    };
    const m = multipliers[calcCrop];
    return {
      unitLabel: `${acres} Acre${acres > 1 ? 's' : ''}`,
      vermicompost: `${Math.round(acres * m.vermi).toLocaleString('en-IN')} kg`,
      cowDung: `${(acres * (m.dung / 1000)).toFixed(1)} Metric Tons`,
      neemCake: `${Math.round(acres * m.neem).toLocaleString('en-IN')} kg`,
    };
  })();

  const activeGuide = FARMER_SEASON_GUIDES[activeSeasonIdx];

  return (
    <section id="farmers-corner" className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
        <div>
          <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#D7A84B]">
            Farmer’s Corner · Agronomy & Field Wisdom
          </p>
          <h2 className="mt-2 font-display text-3xl sm:text-5xl font-semibold text-[#EFF7F0] tracking-tight max-w-3xl text-balance">
            BETTER FARMING STARTS WITH BETTER KNOWLEDGE.
          </h2>
        </div>

        {/* Sub-view Switcher */}
        <div className="flex items-center gap-1 p-1 bg-[#103626]/70 backdrop-blur-md border border-[#9FD1A6]/20 rounded-lg self-start lg:self-auto">
          <button
            type="button"
            onClick={() => setActiveTab('guides')}
            className={`min-h-[38px] px-4 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'guides' ? 'bg-[#4F8A45] text-[#EFF7F0]' : 'text-[#CBE5CE] hover:bg-[#195037]/60'
            }`}
          >
            Seasonal Guides
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('soil')}
            className={`min-h-[38px] px-4 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'soil' ? 'bg-[#4F8A45] text-[#EFF7F0]' : 'text-[#CBE5CE] hover:bg-[#195037]/60'
            }`}
          >
            Soil & Dosage
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('calendar')}
            className={`min-h-[38px] px-4 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'calendar' ? 'bg-[#4F8A45] text-[#EFF7F0]' : 'text-[#CBE5CE] hover:bg-[#195037]/60'
            }`}
          >
            Crop Calendar
          </button>
        </div>
      </div>

      {/* Tab 1: Seasonal Guides */}
      {activeTab === 'guides' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 bg-[#123D2A]/55 backdrop-blur-md border border-[#9FD1A6]/20 rounded-2xl p-6 sm:p-8">
            <div className="flex flex-wrap gap-2 pb-6 border-b border-[#9FD1A6]/15">
              {FARMER_SEASON_GUIDES.map((g, idx) => (
                <button
                  key={g.season}
                  type="button"
                  onClick={() => setActiveSeasonIdx(idx)}
                  className={`min-h-[40px] px-4 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    idx === activeSeasonIdx
                      ? 'bg-[#4F8A45] text-[#EFF7F0]'
                      : 'bg-[#0C291C]/65 text-[#CBE5CE] border border-[#9FD1A6]/20 hover:bg-[#195037]/70'
                  }`}
                >
                  {g.season}
                </button>
              ))}
            </div>

            <div className="mt-6">
              <div className="text-xs uppercase tracking-wider text-[#D7A84B] font-medium">
                {activeGuide.rainfallFocus}
              </div>
              <h3 className="mt-1 font-display text-3xl font-semibold text-[#EFF7F0]">
                {activeGuide.season} Field Advisory
              </h3>

              <div className="mt-4">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#A7D3AD]">
                  Recommended Crops
                </span>
                <p className="mt-1 text-sm font-medium text-[#EFF7F0]">
                  {activeGuide.recommendedCrops.join(' · ')}
                </p>
              </div>

              <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-5">
                <div className="p-4 bg-[#184E36]/55 backdrop-blur-sm border border-[#9FD1A6]/18 rounded-xl">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#8EE082]">
                    <Sprout className="w-4 h-4" />
                    <span>Nutrition & Compost</span>
                  </div>
                  <p className="mt-2 text-xs sm:text-sm text-[#CBE5CE]/90 leading-relaxed">
                    {activeGuide.fertilizerPlan}
                  </p>
                </div>

                <div className="p-4 bg-[#184E36]/55 backdrop-blur-sm border border-[#9FD1A6]/18 rounded-xl">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#D7A84B]">
                    <Droplets className="w-4 h-4" />
                    <span>Irrigation Guidance</span>
                  </div>
                  <p className="mt-2 text-xs sm:text-sm text-[#CBE5CE]/90 leading-relaxed">
                    {activeGuide.irrigationTip}
                  </p>
                </div>

                <div className="p-4 bg-[#184E36]/55 backdrop-blur-sm border border-[#9FD1A6]/18 rounded-xl">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#A7D3AD]">
                    <Bug className="w-4 h-4" />
                    <span>Organic Pest Care</span>
                  </div>
                  <p className="mt-2 text-xs sm:text-sm text-[#CBE5CE]/90 leading-relaxed">
                    {activeGuide.pestManagement}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Organic Fertilizer Dosage Calculator */}
          <div className="lg:col-span-4 bg-[#0D2E20]/72 backdrop-blur-md border border-[#9FD1A6]/22 text-[#EFF7F0] rounded-2xl p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#D7A84B]">
                <Calculator className="w-4 h-4" />
                <span>Interactive Tool</span>
              </div>
              <h3 className="mt-2 font-display text-2xl sm:text-3xl font-semibold">
                Organic Dosage Planner
              </h3>
              <p className="mt-1.5 text-xs text-[#CBE5CE]/80 leading-relaxed">
                Estimate basal vermicompost, aged cow dung, and neem-cake quantities for your plot or terrace garden.
              </p>

              <div className="mt-5 space-y-4">
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-[#A7D3AD] mb-1.5">
                    Cultivation Type
                  </label>
                  <select
                    value={calcCrop}
                    onChange={(e) => {
                      const val = e.target.value as typeof calcCrop;
                      setCalcCrop(val);
                      setAreaValue(val === 'terrace' ? 12 : 1);
                    }}
                    className="w-full min-h-[42px] px-3 text-xs sm:text-sm bg-[#092117]/80 border border-[#9FD1A6]/25 rounded-md text-[#EFF7F0]"
                  >
                    <option value="vegetables">Vegetables (Tomato, Onion, Chilli)</option>
                    <option value="fruits">Orchards (Mango, Pomegranate, Grapes)</option>
                    <option value="sugarcane">Field Crops (Sugarcane, Turmeric)</option>
                    <option value="terrace">Home Terrace / Balcony Pots</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-[#A7D3AD] mb-1.5">
                    {calcCrop === 'terrace' ? 'Number of Pots / Grow Bags' : 'Plot Area (Acres)'}
                  </label>
                  <input
                    type="number"
                    min={calcCrop === 'terrace' ? 1 : 0.5}
                    step={calcCrop === 'terrace' ? 1 : 0.5}
                    max={100}
                    value={areaValue}
                    onChange={(e) => setAreaValue(Math.max(0.5, Number(e.target.value) || 1))}
                    className="w-full min-h-[42px] px-3 text-sm bg-[#092117]/80 border border-[#9FD1A6]/25 rounded-md text-[#EFF7F0] tabular-nums"
                  />
                </div>
              </div>
            </div>

            <div className="mt-6 pt-5 border-t border-[#9FD1A6]/18 space-y-2.5 text-sm">
              <div className="text-xs text-[#D7A84B] font-medium">
                Recommended for {dosage.unitLabel}:
              </div>
              <div className="flex justify-between">
                <span className="text-[#CBE5CE]/80">Vermicompost</span>
                <span className="font-semibold tabular-nums">{dosage.vermicompost}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#CBE5CE]/80">Aged Cow Dung</span>
                <span className="font-semibold tabular-nums">{dosage.cowDung}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#CBE5CE]/80">Neem Cake Guard</span>
                <span className="font-semibold tabular-nums">{dosage.neemCake}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Soil Health & Organic Techniques */}
      {activeTab === 'soil' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-[#123D2A]/55 backdrop-blur-md border border-[#9FD1A6]/20 rounded-2xl p-6">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#D7A84B]">
              Deccan & Vidarbha
            </span>
            <h3 className="mt-2 font-display text-2xl font-semibold text-[#EFF7F0]">
              Black Cotton Soil (Regur)
            </h3>
            <p className="mt-2 text-sm text-[#CBE5CE]/88 leading-relaxed">
              Rich in lime, iron, and magnesium with deep moisture retention, yet prone to compaction when tilled wet. Enrich with humic soil conditioners and deep-rooted cover crops like sunnhemp.
            </p>
            <p className="mt-4 pt-3 border-t border-[#9FD1A6]/15 text-xs text-[#8EE082] font-medium">
              Target Organic Carbon: &gt; 0.75% · Optimal pH: 6.5 – 7.8
            </p>
          </div>

          <div className="bg-[#123D2A]/55 backdrop-blur-md border border-[#9FD1A6]/20 rounded-2xl p-6">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#D7A84B]">
              Konkan & Western Ghats
            </span>
            <h3 className="mt-2 font-display text-2xl font-semibold text-[#EFF7F0]">
              Coastal Laterite Soil (Jambha)
            </h3>
            <p className="mt-2 text-sm text-[#CBE5CE]/88 leading-relaxed">
              Porous, well-drained iron-rich ridges ideal for Alphonso mango, cashew, and kokum orchards. Needs seasonal mulching with dry paddy straw and aged manure to curb monsoon leaching.
            </p>
            <p className="mt-4 pt-3 border-t border-[#9FD1A6]/15 text-xs text-[#8EE082] font-medium">
              Ideal Input: Rock Phosphate + Vermicompost · Optimal pH: 5.5 – 6.5
            </p>
          </div>

          <div className="bg-[#123D2A]/55 backdrop-blur-md border border-[#9FD1A6]/20 rounded-2xl p-6">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#D7A84B]">
              Organic Farming Technique
            </span>
            <h3 className="mt-2 font-display text-2xl font-semibold text-[#EFF7F0]">
              Jeevamrut & Mulch Living Layer
            </h3>
            <p className="mt-2 text-sm text-[#CBE5CE]/88 leading-relaxed">
              Ferment 10 kg fresh Deshi cow dung, 10 L cow urine, 2 kg jaggery, and 2 kg pulse flour in 200 L water for 48 hours. Apply with irrigation water to multiply native earthworms and beneficial nitrogen fixers.
            </p>
            <p className="mt-4 pt-3 border-t border-[#9FD1A6]/15 text-xs text-[#8EE082] font-medium">
              Reduces synthetic urea demand by up to 60% over two seasons
            </p>
          </div>
        </div>
      )}

      {/* Tab 3: 12-Month Maharashtra Crop Calendar */}
      {activeTab === 'calendar' && (
        <div className="bg-[#123D2A]/55 backdrop-blur-md border border-[#9FD1A6]/20 rounded-2xl p-6 sm:p-8">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#D7A84B] mb-5">
            <Calendar className="w-4 h-4" />
            <span>12-Month Maharashtra Sowing & Harvest Calendar</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {CROP_CALENDAR_MONTHS.map((row) => (
              <div key={row.month} className="p-4 bg-[#184E36]/55 backdrop-blur-sm border border-[#9FD1A6]/18 rounded-xl">
                <div className="font-display text-xl font-bold text-[#EFF7F0]">{row.month}</div>
                <div className="mt-2 text-xs">
                  <span className="font-semibold text-[#8EE082]">Sow / Plant: </span>
                  <span className="text-[#CBE5CE]/90">{row.sow}</span>
                </div>
                <div className="mt-1.5 text-xs">
                  <span className="font-semibold text-[#D7A84B]">Harvest: </span>
                  <span className="text-[#CBE5CE]/90">{row.harvest}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};
