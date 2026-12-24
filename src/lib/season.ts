export type Season = 'spring' | 'summer' | 'autumn' | 'winter';
export const SEASONS: Season[] = ['spring', 'summer', 'autumn', 'winter'];

/** 依訪客裝置的月份決定季節：3–5 月春、6–8 月夏、9–11 月秋、12–2 月冬 */
export function currentSeason(date = new Date()): Season {
  return (['winter', 'spring', 'summer', 'autumn'] as const)[Math.floor(((date.getMonth() + 1) % 12) / 3)];
}
