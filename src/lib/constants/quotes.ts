export const MOTIVATIONAL_QUOTES = [
  "Small daily improvements are the key to staggering long-term results.",
  "Discipline is choosing between what you want now and what you want most.",
  "Your future is created by what you do today, not tomorrow.",
  "Progress, not perfection.",
  "The expert in anything was once a beginner.",
  "Focus on being productive instead of busy.",
  "Done is better than perfect.",
  "Consistency compounds.",
  "Ship it, then improve it.",
  "You don't have to be great to start, but you have to start to be great.",
  "Momentum is built one task at a time.",
  "Deep work beats busy work.",
];

export function quoteOfTheDay() {
  const dayOfYear = Math.floor(
    (Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / (1000 * 60 * 60 * 24)
  );
  return MOTIVATIONAL_QUOTES[dayOfYear % MOTIVATIONAL_QUOTES.length];
}
