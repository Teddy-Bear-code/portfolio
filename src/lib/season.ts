export type Season = 'spring' | 'summer' | 'autumn' | 'winter';
export const SEASONS: Season[] = ['spring', 'summer', 'autumn', 'winter'];

/** 台灣現在的時間。台灣沒有日光節約時間，固定加 8 小時就好，不受訪客所在時區影響 */
export function taiwanTime(now = Date.now()) {
  const d = new Date(now + 8 * 3600_000);
  return { month: d.getUTCMonth() + 1, hours: d.getUTCHours() + d.getUTCMinutes() / 60 + d.getUTCSeconds() / 3600, seconds: d.getUTCSeconds() };
}

/** 依台灣的月份決定季節：3–5 月春、6–8 月夏、9–11 月秋、12–2 月冬 */
export function currentSeason(now?: number): Season {
  return (['winter', 'spring', 'summer', 'autumn'] as const)[Math.floor((taiwanTime(now).month % 12) / 3)];
}

/** 每個季節幾點天亮、幾點天黑（台灣大約的日出日落） */
const DAYLIGHT: Record<Season, [sunrise: number, sunset: number]> = {
  spring: [6, 18],
  summer: [5, 19],
  autumn: [6, 17.5],
  winter: [6.5, 17.5],
};

/** 台灣現在是不是晚上 */
export function isNight(now?: number): boolean {
  const [sunrise, sunset] = DAYLIGHT[currentSeason(now)];
  const { hours } = taiwanTime(now);
  return hours < sunrise || hours >= sunset;
}
