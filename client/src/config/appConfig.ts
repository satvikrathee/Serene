const rawApiUrl = (import.meta.env.VITE_API_URL || 'https://serene-glnj.onrender.com').trim().replace(/\/+$/, '');
const apiBaseUrl = rawApiUrl.endsWith('/api/v1') ? rawApiUrl : `${rawApiUrl}/api/v1`;

export const APP_CONFIG = {
  name: 'Serene',
  tagline: 'A gentle place for your mind to land',
  description: 'A calming mental wellness companion offering daily habit tracking, emotional check-ins, mindful breathing, and grounded perspective.',
  defaultCountry: 'India',
  teleManasHelpline: '14416',
  nationalEmergency: '112',
  apiBaseUrl,
  author: 'Serene Wellness Team',
  disclaimer: 'Serene offers gentle wellbeing support and reflection tools. It is not a substitute for clinical diagnosis, medical care, or therapy.'
};
