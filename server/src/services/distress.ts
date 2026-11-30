// Gentle distress keyword and score detection for the client-side distress safeguard
// Never stored as a clinical diagnostic label or permanent stigma.
const DISTRESS_KEYWORDS = [
  'suicide',
  'kill myself',
  'want to die',
  'end my life',
  'ending it all',
  'hurt myself',
  'self harm',
  'cannot go on',
  'hopeless',
  'give up',
  'no reason to live'
];

export function checkDistressSignals(text?: string, moodScore?: number): boolean {
  if (moodScore === 1 && text && DISTRESS_KEYWORDS.some(kw => text.toLowerCase().includes(kw))) {
    return true;
  }
  if (text) {
    const lower = text.toLowerCase();
    for (const kw of DISTRESS_KEYWORDS) {
      if (lower.includes(kw)) {
        return true;
      }
    }
  }
  return false;
}
