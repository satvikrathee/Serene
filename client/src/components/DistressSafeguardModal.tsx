import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { HeartHandshake, PhoneCall, ExternalLink, X } from 'lucide-react';
import { APP_CONFIG } from '../config/appConfig';

interface DistressModalProps {
  isOpen: boolean;
  onClose: () => void;
  message?: string;
}

export const DistressSafeguardModal: React.FC<DistressModalProps> = ({
  isOpen,
  onClose,
  message = "We noticed things might feel very heavy right now. Please know you do not have to carry this alone."
}) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-950/70 backdrop-blur-md"
          />

          {/* Modal Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 15 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-rose-300/30 bg-white/95 dark:bg-[#15192c]/95 p-7 shadow-2xl backdrop-blur-xl"
          >
            {/* Soft decorative glow */}
            <div className="absolute -top-12 -right-12 h-36 w-36 rounded-full bg-rose-400/20 blur-2xl" />
            <div className="absolute -bottom-12 -left-12 h-36 w-36 rounded-full bg-serene-lavender/20 blur-2xl" />

            <div className="relative">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-500/10 text-rose-500 dark:bg-rose-500/20">
                    <HeartHandshake className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="font-serif text-2xl font-medium text-slate-800 dark:text-slate-100">
                      You are not alone
                    </h3>
                    <p className="text-xs text-rose-500 font-medium tracking-wide uppercase">
                      Support is here right now
                    </p>
                  </div>
                </div>
                <button
                  onClick={onClose}
                  className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                  aria-label="Close message"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {message} There are kind, compassionate human beings ready to listen without judgment, 24 hours a day, completely free and confidential.
              </p>

              {/* Indian Crisis Lines (Default) */}
              <div className="mt-6 space-y-3">
                <div className="flex items-center justify-between rounded-2xl border border-rose-200/50 dark:border-rose-900/30 bg-rose-50/50 dark:bg-rose-950/20 p-4">
                  <div>
                    <p className="font-medium text-slate-800 dark:text-slate-100">
                      Tele-MANAS Helpline (India)
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Govt. of India 24x7 Free Tele Mental Health Support
                    </p>
                  </div>
                  <a
                    href="tel:14416"
                    className="flex items-center gap-2 rounded-xl bg-rose-500 px-4 py-2 text-sm font-medium text-white shadow-md shadow-rose-500/20 transition hover:bg-rose-600"
                  >
                    <PhoneCall className="h-4 w-4" />
                    <span>Call 14416</span>
                  </a>
                </div>

                <div className="flex items-center justify-between rounded-2xl border border-slate-200/60 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40 p-4">
                  <div>
                    <p className="font-medium text-slate-800 dark:text-slate-100">
                      Emergency Services
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Immediate nationwide emergency response
                    </p>
                  </div>
                  <a
                    href="tel:112"
                    className="flex items-center gap-2 rounded-xl bg-slate-800 dark:bg-slate-700 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-900"
                  >
                    <PhoneCall className="h-4 w-4" />
                    <span>Call 112</span>
                  </a>
                </div>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-slate-100 dark:border-slate-800/80 pt-4">
                <a
                  href="#resources"
                  onClick={onClose}
                  className="flex items-center gap-1.5 text-xs text-serene-lavender hover:underline"
                >
                  <span>Explore international crisis helplines</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
                <button
                  onClick={onClose}
                  className="text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                  I am safe right now
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
