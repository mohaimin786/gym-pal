/*
  The country someone picks in setup (or Settings), and a first guess at it from the browser's time zone and
  language. The country decides the defaults (units, the meal-plan style) and which restaurants and menus come
  first. Nothing is sent anywhere, and the whole food list can always be searched.
*/
import type { Country as MenuCountry } from '../data/restaurants';

export type Region = 'pk' | 'in' | 'gulf' | 'uk' | 'us' | 'ca' | 'other';

/** ISO 3166 country codes, for the country picker. */
const CODES = (
  'AD AE AF AG AI AL AM AO AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BW BY BZ CA CC CD CF CG CH CI CK CL ' +
  'CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GT ' +
  'GU GW GY HK HN HR HT HU ID IE IL IM IN IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA ' +
  'MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN ' +
  'PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TG TH TJ TK TL TM TN TO TR TT ' +
  'TV TW TZ UA UG US UY UZ VA VC VE VG VI VN VU WF WS XK YE YT ZA ZM ZW'
).split(' ');

let names: Intl.DisplayNames | null = null;
try { names = new Intl.DisplayNames(['en'], { type: 'region' }); } catch { names = null; }
/** "Pakistan" for PK; the code itself where the browser can't name it */
export const countryName = (code: string) => (code && names?.of(code)) || code;
/** names that read with "the" in a sentence */
const THE = new Set(['AE', 'BS', 'CD', 'CF', 'CG', 'DO', 'FK', 'GB', 'GM', 'KM', 'KY', 'MH', 'MV', 'NL', 'PH', 'SB', 'SC', 'TC', 'US', 'VA', 'VG', 'VI']);
/** "the United States", "Pakistan": for "restaurants in …" */
export const inCountry = (code: string) => (THE.has(code) ? 'the ' : '') + countryName(code);

/** every country, A to Z by name */
export const COUNTRIES: { code: string; name: string }[] = CODES.map((code) => ({ code, name: countryName(code) })).sort((a, b) => a.name.localeCompare(b.name));

const TZ: Record<string, string> = {
  'Asia/Karachi': 'PK', 'Asia/Kolkata': 'IN', 'Asia/Calcutta': 'IN', 'Asia/Dhaka': 'BD', 'Asia/Kathmandu': 'NP', 'Asia/Katmandu': 'NP',
  'Asia/Colombo': 'LK', 'Asia/Thimphu': 'BT', 'Asia/Kabul': 'AF', 'Asia/Tehran': 'IR',
  'Asia/Dubai': 'AE', 'Asia/Riyadh': 'SA', 'Asia/Qatar': 'QA', 'Asia/Bahrain': 'BH', 'Asia/Kuwait': 'KW', 'Asia/Muscat': 'OM',
  'Asia/Baghdad': 'IQ', 'Asia/Amman': 'JO', 'Asia/Beirut': 'LB', 'Europe/Istanbul': 'TR', 'Africa/Cairo': 'EG',
  'Europe/London': 'GB', 'Europe/Belfast': 'GB', 'Europe/Dublin': 'IE', 'Europe/Paris': 'FR', 'Europe/Berlin': 'DE', 'Europe/Madrid': 'ES',
  'Europe/Rome': 'IT', 'Europe/Amsterdam': 'NL', 'Europe/Brussels': 'BE', 'Europe/Zurich': 'CH', 'Europe/Vienna': 'AT', 'Europe/Lisbon': 'PT',
  'Europe/Stockholm': 'SE', 'Europe/Oslo': 'NO', 'Europe/Copenhagen': 'DK', 'Europe/Helsinki': 'FI', 'Europe/Warsaw': 'PL', 'Europe/Athens': 'GR',
  'Asia/Singapore': 'SG', 'Asia/Kuala_Lumpur': 'MY', 'Asia/Jakarta': 'ID', 'Asia/Manila': 'PH', 'Asia/Bangkok': 'TH', 'Asia/Ho_Chi_Minh': 'VN',
  'Asia/Saigon': 'VN', 'Asia/Tokyo': 'JP', 'Asia/Seoul': 'KR', 'Asia/Shanghai': 'CN', 'Asia/Hong_Kong': 'HK', 'Asia/Taipei': 'TW',
  'Australia/Sydney': 'AU', 'Australia/Melbourne': 'AU', 'Australia/Brisbane': 'AU', 'Australia/Perth': 'AU', 'Australia/Adelaide': 'AU',
  'Pacific/Auckland': 'NZ', 'Africa/Lagos': 'NG', 'Africa/Johannesburg': 'ZA', 'Africa/Nairobi': 'KE', 'Africa/Casablanca': 'MA',
  'America/Mexico_City': 'MX', 'America/Sao_Paulo': 'BR', 'America/Argentina/Buenos_Aires': 'AR', 'America/Bogota': 'CO', 'America/Lima': 'PE',
  'America/Santiago': 'CL',
  'America/Toronto': 'CA', 'America/Vancouver': 'CA', 'America/Edmonton': 'CA', 'America/Winnipeg': 'CA', 'America/Halifax': 'CA',
  'America/St_Johns': 'CA', 'America/Regina': 'CA', 'America/Montreal': 'CA', 'America/Moncton': 'CA', 'America/Whitehorse': 'CA',
  'America/New_York': 'US', 'America/Chicago': 'US', 'America/Denver': 'US', 'America/Los_Angeles': 'US', 'America/Phoenix': 'US',
  'America/Anchorage': 'US', 'America/Detroit': 'US', 'America/Boise': 'US', 'America/Juneau': 'US', 'America/Adak': 'US', 'Pacific/Honolulu': 'US',
};
const US_PREFIX = ['America/Indiana/', 'America/Kentucky/', 'America/North_Dakota/'];

/** A first guess, from the time zone, then the region in the browser's language (en-GB, de-DE). Empty when there is no clue. */
export function guessCountry(): string {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone ?? '';
    if (TZ[tz]) return TZ[tz];
    if (US_PREFIX.some((p) => tz.startsWith(p))) return 'US';
    const lang = typeof navigator !== 'undefined' ? navigator.language : '';
    const sub = /-([A-Za-z]{2})\b/.exec(lang)?.[1]?.toUpperCase();
    if (sub && CODES.includes(sub)) return sub;
    if (/^ur\b/i.test(lang)) return 'PK';
  } catch {
    // no Intl or navigator: no guess
  }
  return '';
}

const GULF = new Set(['AE', 'SA', 'QA', 'BH', 'KW', 'OM']);
const SOUTH_ASIA = new Set(['IN', 'BD', 'NP', 'LK', 'BT']);
export function regionOf(country: string | null | undefined): Region {
  if (!country) return 'other';
  if (country === 'PK') return 'pk';
  if (SOUTH_ASIA.has(country)) return 'in';
  if (GULF.has(country)) return 'gulf';
  if (country === 'GB') return 'uk';
  if (country === 'US') return 'us';
  if (country === 'CA') return 'ca';
  return 'other';
}

/** Pakistan, India, Bangladesh, Nepal, Sri Lanka and Bhutan: desi food and desi meal plans first. */
export const isDesi = (country: string | null | undefined) => ['pk', 'in'].includes(regionOf(country));

/** The menus we have for a country's own restaurants: pk, uk, us or ca; null where we have none yet. */
export function menuCountry(country: string | null | undefined): MenuCountry | null {
  const r = regionOf(country);
  return r === 'pk' || r === 'uk' || r === 'us' || r === 'ca' ? r : null;
}
/** whose restaurant menus to show first, nearest first: your own, then the countries whose chains are most alike */
export function menuOrder(country: string | null | undefined): MenuCountry[] {
  const r = regionOf(country);
  if (r === 'pk' || r === 'in' || r === 'gulf') return ['pk', 'uk', 'us', 'ca'];
  if (r === 'us') return ['us', 'ca', 'uk', 'pk'];
  if (r === 'ca') return ['ca', 'us', 'uk', 'pk'];
  return ['uk', 'us', 'ca', 'pk'];
}
export const MENU_COUNTRY_NAME: Record<MenuCountry, string> = { pk: 'Pakistan', uk: 'the UK', us: 'the US', ca: 'Canada', intl: 'everywhere' };

/** The units most people use there: pounds and feet in North America, feet for height in the UK, metric elsewhere. */
export function unitsFor(country: string | null | undefined): { weight: 'kg' | 'lb'; height: 'cm' | 'ft' } {
  const r = regionOf(country);
  if (r === 'us' || r === 'ca') return { weight: 'lb', height: 'ft' };
  if (r === 'uk') return { weight: 'kg', height: 'ft' };
  return { weight: 'kg', height: 'cm' };
}
