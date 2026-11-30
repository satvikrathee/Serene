import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PhoneCall, HeartHandshake, Globe, Shield, ExternalLink, Search } from 'lucide-react';
import { api } from '../api/apiClient';

interface ResourceItem {
  _id?: string;
  country: string;
  name: string;
  phone: string;
  description: string;
  website?: string;
  isEmergency: boolean;
  is24x7: boolean;
}

export const GetHelpSection: React.FC = () => {
  const [country, setCountry] = useState('India');
  const [resources, setResources] = useState<ResourceItem[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchResources = async (selectedCountry: string) => {
    setLoading(true);
    try {
      const res = await api.get(`/content/resources?country=${selectedCountry}`);
      if (res.data?.resources) {
        setResources(res.data.resources);
      }
    } catch {
      // Hardcoded fallback
      setResources([
        {
          country: 'India',
          name: 'Tele-MANAS (Govt of India)',
          phone: '14416',
          description: 'National Tele Mental Health Programme. 24x7 toll-free mental health support across all states and union territories.',
          website: 'https://telemanas.mohfw.gov.in',
          isEmergency: false,
          is24x7: true
        },
        {
          country: 'India',
          name: 'National Emergency Response Helpline',
          phone: '112',
          description: 'Single unified national emergency response for immediate crisis situations.',
          website: 'https://112.gov.in',
          isEmergency: true,
          is24x7: true
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResources(country);
  }, [country]);

  return (
    <section id="resources" className="relative py-20 px-4 sm:px-8">
      <div className="mx-auto max-w-4xl">
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-rose-400/30 bg-rose-500/10 px-4 py-1.5 text-xs font-medium text-rose-500 mb-3">
            <HeartHandshake className="h-3.5 w-3.5" />
            <span>Crisis & Emergency Support</span>
          </div>
          <h2 className="font-serif text-3xl sm:text-5xl font-normal tracking-tight text-slate-800 dark:text-slate-100">
            Get Help Now
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-lg mx-auto">
            If you or someone you cherish is in distress, free and confidential support is accessible right now.
          </p>

          {/* Country Selector */}
          <div className="mt-6 inline-flex rounded-2xl border border-slate-200 dark:border-white/10 p-1 bg-white/40 dark:bg-slate-900/40">
            {['India', 'United States', 'United Kingdom', 'International'].map(c => (
              <button
                key={c}
                onClick={() => setCountry(c)}
                className={`rounded-xl px-4 py-1.5 text-xs font-medium transition ${
                  country === c
                    ? 'bg-rose-500 text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:text-rose-500'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        {/* Resources Cards */}
        <div className="space-y-4">
          {resources.map((item, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`rounded-3xl border p-6 sm:p-7 backdrop-blur-xl transition ${
                item.isEmergency
                  ? 'border-rose-300/40 bg-rose-50/70 dark:bg-rose-950/20'
                  : 'border-white/20 dark:border-white/10 bg-white/70 dark:bg-serene-cardDark'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="font-serif text-xl font-medium text-slate-800 dark:text-slate-100">
                      {item.name}
                    </span>
                    {item.is24x7 && (
                      <span className="rounded-full bg-emerald-500/10 text-emerald-500 text-[10px] font-bold px-2 py-0.5">
                        24x7 Free
                      </span>
                    )}
                    {item.isEmergency && (
                      <span className="rounded-full bg-rose-500/10 text-rose-500 text-[10px] font-bold px-2 py-0.5">
                        Emergency
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
                    {item.description}
                  </p>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  {item.phone && (
                    <a
                      href={`tel:${item.phone.replace(/\s+/g, '')}`}
                      className="flex items-center gap-2 rounded-2xl bg-rose-500 px-5 py-2.5 text-xs font-medium text-white shadow-md shadow-rose-500/20 hover:bg-rose-600 transition"
                    >
                      <PhoneCall className="h-4 w-4" />
                      <span>{item.phone}</span>
                    </a>
                  )}
                  {item.website && (
                    <a
                      href={item.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 rounded-2xl border border-slate-200 dark:border-white/10 bg-white/50 dark:bg-slate-800/50 p-2.5 text-slate-600 dark:text-slate-300 hover:text-serene-lavender transition"
                      aria-label="Visit website"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Clinical Disclaimer Notice */}
        <div className="mt-8 rounded-2xl border border-slate-200/60 dark:border-white/5 bg-slate-100/50 dark:bg-slate-900/30 p-5 text-center text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
          <p>
            Serene is an educational, non-clinical wellbeing companion. If you are experiencing suicidal thoughts, self-harm impulses, or a psychiatric crisis, please call Tele-MANAS (14416) in India, 112 for emergency response, or contact your nearest qualified healthcare professional.
          </p>
        </div>
      </div>
    </section>
  );
};
