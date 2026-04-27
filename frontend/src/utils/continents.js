const COUNTRY_REGION = {
  // North America
  CA: 'North America', US: 'North America', GL: 'North America', PM: 'North America',

  // Central America (includes Mexico)
  MX: 'Central America', GT: 'Central America', BZ: 'Central America',
  HN: 'Central America', SV: 'Central America', NI: 'Central America',
  CR: 'Central America', PA: 'Central America',

  // Caribbean
  CU: 'Caribbean', JM: 'Caribbean', HT: 'Caribbean', DO: 'Caribbean',
  TT: 'Caribbean', BB: 'Caribbean', AG: 'Caribbean', DM: 'Caribbean',
  GD: 'Caribbean', KN: 'Caribbean', LC: 'Caribbean', VC: 'Caribbean',
  BS: 'Caribbean', PR: 'Caribbean', VI: 'Caribbean', KY: 'Caribbean',
  AW: 'Caribbean', CW: 'Caribbean', TC: 'Caribbean', VG: 'Caribbean',

  // South America
  AR: 'South America', BO: 'South America', BR: 'South America', CL: 'South America',
  CO: 'South America', EC: 'South America', GY: 'South America', PY: 'South America',
  PE: 'South America', SR: 'South America', UY: 'South America', VE: 'South America',
  GF: 'South America', FK: 'South America',

  // Northern Europe
  GB: 'Northern Europe', IE: 'Northern Europe', IS: 'Northern Europe',
  NO: 'Northern Europe', SE: 'Northern Europe', FI: 'Northern Europe',
  DK: 'Northern Europe', EE: 'Northern Europe', LV: 'Northern Europe', LT: 'Northern Europe',

  // Western Europe
  FR: 'Western Europe', DE: 'Western Europe', NL: 'Western Europe', BE: 'Western Europe',
  LU: 'Western Europe', CH: 'Western Europe', AT: 'Western Europe', LI: 'Western Europe',
  MC: 'Western Europe',

  // Southern Europe
  PT: 'Southern Europe', ES: 'Southern Europe', IT: 'Southern Europe', GR: 'Southern Europe',
  MT: 'Southern Europe', CY: 'Southern Europe', AD: 'Southern Europe',
  SM: 'Southern Europe', VA: 'Southern Europe',

  // Balkans
  SI: 'Balkans', HR: 'Balkans', BA: 'Balkans', RS: 'Balkans', ME: 'Balkans',
  AL: 'Balkans', MK: 'Balkans', XK: 'Balkans', BG: 'Balkans', RO: 'Balkans',

  // Eastern Europe
  PL: 'Eastern Europe', CZ: 'Eastern Europe', SK: 'Eastern Europe', HU: 'Eastern Europe',
  UA: 'Eastern Europe', BY: 'Eastern Europe', MD: 'Eastern Europe', RU: 'Eastern Europe',

  // North Africa
  MA: 'North Africa', DZ: 'North Africa', TN: 'North Africa', LY: 'North Africa', EG: 'North Africa',

  // West Africa
  SN: 'West Africa', GM: 'West Africa', GW: 'West Africa', GN: 'West Africa',
  SL: 'West Africa', LR: 'West Africa', CI: 'West Africa', GH: 'West Africa',
  TG: 'West Africa', BJ: 'West Africa', NG: 'West Africa', NE: 'West Africa',
  BF: 'West Africa', ML: 'West Africa', MR: 'West Africa', CV: 'West Africa',

  // Central Africa
  CM: 'Central Africa', CF: 'Central Africa', TD: 'Central Africa', CD: 'Central Africa',
  CG: 'Central Africa', GA: 'Central Africa', GQ: 'Central Africa', ST: 'Central Africa',
  AO: 'Central Africa',

  // East Africa
  ET: 'East Africa', ER: 'East Africa', DJ: 'East Africa', SO: 'East Africa',
  KE: 'East Africa', TZ: 'East Africa', UG: 'East Africa', RW: 'East Africa',
  BI: 'East Africa', SS: 'East Africa', SD: 'East Africa', MG: 'East Africa',
  KM: 'East Africa', MU: 'East Africa', SC: 'East Africa', RE: 'East Africa',

  // Southern Africa
  ZA: 'Southern Africa', NA: 'Southern Africa', BW: 'Southern Africa', ZW: 'Southern Africa',
  MZ: 'Southern Africa', ZM: 'Southern Africa', MW: 'Southern Africa',
  LS: 'Southern Africa', SZ: 'Southern Africa',

  // West Asia
  TR: 'West Asia', SY: 'West Asia', LB: 'West Asia', IL: 'West Asia', PS: 'West Asia',
  JO: 'West Asia', IQ: 'West Asia', IR: 'West Asia', SA: 'West Asia', KW: 'West Asia',
  BH: 'West Asia', QA: 'West Asia', AE: 'West Asia', OM: 'West Asia', YE: 'West Asia',
  GE: 'West Asia', AM: 'West Asia', AZ: 'West Asia',

  // Central Asia
  KZ: 'Central Asia', UZ: 'Central Asia', TM: 'Central Asia',
  KG: 'Central Asia', TJ: 'Central Asia',

  // South Asia
  IN: 'South Asia', PK: 'South Asia', BD: 'South Asia', NP: 'South Asia',
  BT: 'South Asia', LK: 'South Asia', MV: 'South Asia', AF: 'South Asia',

  // Southeast Asia
  MM: 'Southeast Asia', TH: 'Southeast Asia', LA: 'Southeast Asia', KH: 'Southeast Asia',
  VN: 'Southeast Asia', MY: 'Southeast Asia', SG: 'Southeast Asia', ID: 'Southeast Asia',
  PH: 'Southeast Asia', BN: 'Southeast Asia', TL: 'Southeast Asia',

  // East Asia
  CN: 'East Asia', JP: 'East Asia', KR: 'East Asia', KP: 'East Asia',
  TW: 'East Asia', MN: 'East Asia', HK: 'East Asia', MO: 'East Asia',

  // Australia & New Zealand
  AU: 'Australia & New Zealand', NZ: 'Australia & New Zealand',

  // Melanesia
  PG: 'Melanesia', SB: 'Melanesia', VU: 'Melanesia', FJ: 'Melanesia', NC: 'Melanesia',

  // Micronesia & Polynesia
  MH: 'Micronesia & Polynesia', FM: 'Micronesia & Polynesia', PW: 'Micronesia & Polynesia',
  KI: 'Micronesia & Polynesia', NR: 'Micronesia & Polynesia', WS: 'Micronesia & Polynesia',
  TO: 'Micronesia & Polynesia', TV: 'Micronesia & Polynesia', CK: 'Micronesia & Polynesia',
  PF: 'Micronesia & Polynesia', GU: 'Micronesia & Polynesia', AS: 'Micronesia & Polynesia',

  // Antarctica
  AQ: 'Antarctica',
}

export function getRegion(countryCode) {
  if (!countryCode) return null
  return COUNTRY_REGION[countryCode.toUpperCase()] ?? null
}
