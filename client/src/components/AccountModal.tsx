import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { User, Download, Trash2, Shield, X, AlertTriangle, CheckCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../api/apiClient';

interface AccountModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AccountModal: React.FC<AccountModalProps> = ({ isOpen, onClose }) => {
  const { user, logout } = useAuth();
  const [downloading, setDownloading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  if (!isOpen || !user) return null;

  const handleExportData = async () => {
    setDownloading(true);
    try {
      const res = await api.get('/auth/export');
      const blob = new Blob([JSON.stringify(res.data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `serene-export-${user.name.toLowerCase().replace(/\s+/g, '-')}-${new Date().toISOString().split('T')[0]}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setMessage('Your private data archive has been downloaded.');
    } catch (err) {
      console.error(err);
    } finally {
      setDownloading(false);
    }
  };

  const handleDeleteAccount = async () => {
    setDeleting(true);
    try {
      await api.delete('/auth/account');
      await logout();
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm" onClick={onClose} />

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="relative w-full max-w-lg rounded-3xl border border-white/20 bg-white/95 dark:bg-[#141829]/95 p-7 shadow-2xl backdrop-blur-xl"
      >
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-serene-lavender/20 text-serene-lavender">
              <User className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-serif text-2xl font-medium text-slate-800 dark:text-slate-100">
                Account & Privacy
              </h3>
              <p className="text-xs text-slate-500">{user.email}</p>
            </div>
          </div>
          <button onClick={onClose} className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800">
            <X className="h-5 w-5" />
          </button>
        </div>

        {message && (
          <div className="mb-4 flex items-center gap-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 p-3 text-xs text-emerald-500">
            <CheckCircle className="h-4 w-4 shrink-0" />
            <span>{message}</span>
          </div>
        )}

        <div className="space-y-4">
          {/* Export Data */}
          <div className="rounded-2xl border border-slate-200/60 dark:border-white/5 bg-slate-50/50 dark:bg-slate-900/40 p-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-sm font-medium text-slate-800 dark:text-slate-100">Export Sanctuary Data</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Download all your recorded moods, habit histories, and decrypted journals.
                </p>
              </div>
              <button
                onClick={handleExportData}
                disabled={downloading}
                className="flex items-center gap-1.5 rounded-xl bg-slate-800 dark:bg-slate-700 px-4 py-2 text-xs font-medium text-white hover:bg-slate-900 transition"
              >
                <Download className="h-3.5 w-3.5" />
                <span>{downloading ? 'Exporting...' : 'Download JSON'}</span>
              </button>
            </div>
          </div>

          {/* Delete Account */}
          <div className="rounded-2xl border border-rose-200/50 dark:border-rose-900/30 bg-rose-50/40 dark:bg-rose-950/10 p-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h4 className="text-sm font-medium text-rose-600 dark:text-rose-400">Permanently Delete Account</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                  Permanently wipe all your records, tokens, habits, and encrypted journals. This action cannot be reversed.
                </p>
              </div>
            </div>

            {!confirmDelete ? (
              <button
                onClick={() => setConfirmDelete(true)}
                className="mt-3 flex items-center gap-1.5 rounded-xl border border-rose-400/40 text-rose-500 px-3.5 py-1.5 text-xs font-medium hover:bg-rose-500/10 transition"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Delete My Account</span>
              </button>
            ) : (
              <div className="mt-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/20">
                <p className="text-xs text-rose-600 dark:text-rose-400 font-medium mb-3">
                  Are you entirely sure? All your progress and memories will be immediately erased.
                </p>
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleDeleteAccount}
                    disabled={deleting}
                    className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-rose-700 transition"
                  >
                    {deleting ? 'Removing...' : 'Yes, Permanently Delete'}
                  </button>
                  <button
                    onClick={() => setConfirmDelete(false)}
                    className="rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-100 transition"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
};
