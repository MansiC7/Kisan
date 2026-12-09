import React, { useState } from 'react';
import { Mail, Phone, MapPin, MessageCircle, CheckCircle2, ArrowRight } from 'lucide-react';
import { GENERATED_IMAGES } from '../data/catalog';
import { ResilientMedia } from './BotanicalVisuals';

export const AboutPage: React.FC<{ onExploreShop: () => void }> = ({ onExploreShop }) => {
  const values = [
    {
      num: '01',
      title: 'Quality First',
      body: 'Every seed lot undergoes germination testing above 88% and every sapling is hardened in open Sahyadri nurseries before dispatch.',
    },
    {
      num: '02',
      title: 'Supporting Farmers',
      body: 'We partner directly with grower cooperatives across Nashik, Ratnagiri, Sangli, Nanded, and Pune so cultivators earn fair farm-gate value.',
    },
    {
      num: '03',
      title: 'Sustainable Agriculture',
      body: 'From living vermicompost and Deshi cow manure to neem-based crop protection, we champion soil microbiology over harsh synthetics.',
    },
    {
      num: '04',
      title: 'Trust and Transparency',
      body: 'Every product clearly carries its district of origin, harvest window, and honest agronomic guidance with zero hidden fillers.',
    },
    {
      num: '05',
      title: 'Growing Together',
      body: 'Whether you steward five acres in Dharmabad or five terracotta pots on a balcony, KISAN shares practical field wisdom for every grower.',
    },
  ];

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
      <div className="max-w-4xl">
        <p className="text-xs font-semibold tracking-[0.22em] uppercase text-[#D7A84B]">
          About KISAN · Growing Together, Naturally
        </p>
        <h1 className="mt-3 font-display text-4xl sm:text-6xl font-semibold text-[#EFF7F0] leading-[1.06] text-balance">
          WE BELIEVE EVERY GREAT HARVEST BEGINS WITH A GREAT SEED.
        </h1>
        <p className="mt-6 text-base sm:text-lg text-[#CBE5CE]/88 leading-relaxed max-w-3xl">
          Rooted in Maharashtra’s vibrant agricultural belt—from Dharmabad in Marathwada to Sahyadri orchards—KISAN bridges traditional Indian soil wisdom with modern horticultural reliability. We connect rural farmers, home gardeners, orchardists, and nature lovers directly to authentic seeds, organic fertilizers, living saplings, and fresh seasonal harvests.
        </p>
      </div>

      <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 aspect-[16/10] lg:aspect-auto lg:h-[460px] rounded-2xl overflow-hidden border border-[#9FD1A6]/22">
          <ResilientMedia
            src={GENERATED_IMAGES.farmersTogether}
            alt="Maharashtra farmers planting a sapling and harvesting crops together"
            motif="sapling"
            className="w-full h-full"
          />
        </div>
        <div className="lg:col-span-5 aspect-[4/3] lg:aspect-auto lg:h-[460px] rounded-2xl overflow-hidden border border-[#9FD1A6]/22">
          <ResilientMedia
            src={GENERATED_IMAGES.heroSoil}
            alt="Farmer holding fertile black soil with young green seedlings"
            motif="compost"
            className="w-full h-full"
          />
        </div>
      </div>

      <div className="mt-16 sm:mt-24">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#D7A84B]">Our Covenant</p>
            <h2 className="mt-2 font-display text-3xl sm:text-5xl font-semibold text-[#EFF7F0]">
              Five Pillars of KISAN
            </h2>
          </div>
          <button
            type="button"
            onClick={onExploreShop}
            className="inline-flex items-center gap-2 min-h-[42px] px-5 py-2.5 bg-[#4F8A45] text-[#EFF7F0] hover:bg-[#5EA152] text-xs font-semibold uppercase tracking-wider rounded-md transition-colors cursor-pointer self-start"
          >
            <span>Explore the Marketplace</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {values.map((v) => (
            <div
              key={v.num}
              className="p-6 sm:p-7 bg-[#123D2A]/55 backdrop-blur-md border border-[#9FD1A6]/20 rounded-2xl flex flex-col justify-between"
            >
              <div>
                <span className="font-display text-2xl font-semibold text-[#D7A84B] tabular-nums">{v.num}.</span>
                <h3 className="mt-2 font-display text-2xl font-semibold text-[#EFF7F0]">{v.title}</h3>
                <p className="mt-2.5 text-sm text-[#CBE5CE]/88 leading-relaxed">{v.body}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const ContactPage: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, phone, message }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not send message.');
      }
      setSubmitted(true);
      setName('');
      setEmail('');
      setPhone('');
      setMessage('');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Submission error.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
      <div className="max-w-2xl mb-12">
        <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#D7A84B]">
          Connect with KISAN
        </p>
        <h1 className="mt-2 font-display text-4xl sm:text-6xl font-semibold text-[#EFF7F0]">
          We Are Here to Help Your Soil Thrive.
        </h1>
        <p className="mt-3 text-base text-[#CBE5CE]/88 leading-relaxed">
          Reach out for bulk farm orders, nursery sapling care advice, cooperative partnerships, or order support.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Contact Form */}
        <div className="lg:col-span-7 bg-[#123D2A]/55 backdrop-blur-md border border-[#9FD1A6]/22 rounded-2xl p-6 sm:p-8">
          {submitted ? (
            <div className="py-10 text-center">
              <CheckCircle2 className="w-12 h-12 text-[#8EE082] mx-auto" />
              <h2 className="mt-4 font-display text-3xl font-semibold text-[#EFF7F0]">
                Message Received
              </h2>
              <p className="mt-2 text-sm text-[#CBE5CE]/85 max-w-md mx-auto">
                Thank you for writing to KISAN. Our Dharmabad agronomy & support desk will respond within one business day.
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="mt-6 min-h-[42px] px-6 py-2.5 bg-[#4F8A45] text-[#EFF7F0] text-xs font-semibold uppercase tracking-wider rounded-md cursor-pointer"
              >
                Send Another Inquiry
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <h2 className="font-display text-2xl font-semibold text-[#EFF7F0]">Send Us a Message</h2>

              {errorMsg && (
                <div className="p-3 bg-[#795438]/30 border border-[#D7A84B]/40 rounded-md text-xs text-[#F5D791] font-medium">
                  {errorMsg}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#A7D3AD] mb-1.5">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Rajesh Deshmukh"
                    className="w-full min-h-[44px] px-3.5 text-sm bg-[#0C291C]/70 border border-[#9FD1A6]/25 rounded-md text-[#EFF7F0] placeholder:text-[#A7D3AD]/50 focus:outline-none focus:border-[#D7A84B]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#A7D3AD] mb-1.5">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full min-h-[44px] px-3.5 text-sm bg-[#0C291C]/70 border border-[#9FD1A6]/25 rounded-md text-[#EFF7F0] placeholder:text-[#A7D3AD]/50 focus:outline-none focus:border-[#D7A84B]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#A7D3AD] mb-1.5">
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98XXX XXXXX"
                  className="w-full min-h-[44px] px-3.5 text-sm bg-[#0C291C]/70 border border-[#9FD1A6]/25 rounded-md text-[#EFF7F0] placeholder:text-[#A7D3AD]/50 focus:outline-none focus:border-[#D7A84B]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#A7D3AD] mb-1.5">
                  Message *
                </label>
                <textarea
                  required
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us about your crop, garden, or order inquiry..."
                  className="w-full p-3.5 text-sm bg-[#0C291C]/70 border border-[#9FD1A6]/25 rounded-md text-[#EFF7F0] placeholder:text-[#A7D3AD]/50 focus:outline-none focus:border-[#D7A84B]"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="min-h-[44px] px-7 py-3 bg-[#4F8A45] text-[#EFF7F0] hover:bg-[#5EA152] text-xs font-semibold uppercase tracking-wider rounded-md transition-colors cursor-pointer disabled:opacity-50"
              >
                {submitting ? 'Sending...' : 'Submit Message'}
              </button>
            </form>
          )}
        </div>

        {/* Direct Channels & Updated Dharmabad Address */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-[#0D2E20]/75 backdrop-blur-md border border-[#9FD1A6]/22 text-[#EFF7F0] rounded-2xl p-6 sm:p-8">
            <h2 className="font-display text-2xl font-semibold">Direct Farmer & Buyer Support</h2>
            <p className="mt-2 text-xs text-[#CBE5CE]/78">
              Monday – Saturday, 7:00 AM to 7:00 PM IST (English, Marathi & Hindi support)
            </p>

            <div className="mt-6 space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#D7A84B] shrink-0 mt-1" />
                <div>
                  <div className="font-semibold">KISAN Agri-Collective Hub</div>
                  <div className="text-[#CBE5CE]/88 text-xs mt-0.5 leading-relaxed">
                    Mondhaa Rd, Dharmabad, Maharashtra 431809, India
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-[#D7A84B] shrink-0" />
                <span className="tabular-nums">+91 2465 242 800</span>
              </div>

              <div className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-[#D7A84B] shrink-0" />
                <span>namaste@kisanmarket.in</span>
              </div>
            </div>

            <a
              href="https://wa.me/919822000111?text=Namaste%20KISAN%20Team%2C%20I%20would%20like%20assistance%20with%20an%20order."
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex items-center justify-center gap-2 w-full min-h-[44px] px-5 py-3 bg-[#4F8A45] hover:bg-[#5E9F53] text-[#EFF7F0] text-xs font-semibold uppercase tracking-wider rounded-md transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Chat on WhatsApp</span>
            </a>
          </div>

          <div className="bg-[#123D2A]/55 backdrop-blur-md border border-[#9FD1A6]/20 rounded-2xl p-6">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#A7D3AD]">
              Follow Our Harvest Journal
            </div>
            <div className="mt-3 flex flex-wrap gap-4 text-sm font-medium text-[#EFF7F0]">
              <a href="#maharashtra-section" className="underline underline-offset-4 hover:text-[#D7A84B]">
                Instagram (@kisan.maharashtra)
              </a>
              <a href="#farmers-corner" className="underline underline-offset-4 hover:text-[#D7A84B]">
                YouTube Field Guides
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
