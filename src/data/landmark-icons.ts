export type LandmarkRegion =
  | 'India'
  | 'Europe'
  | 'Americas'
  | 'Middle East & Africa'
  | 'Asia-Pacific'

export interface LandmarkIconEntry {
  id: string
  /** Exact option string used in the Blogger {{PLACE|...}} template */
  value: string
  /** Short landmark display name for cards */
  name: string
  /** City / state / country subtitle for cards */
  location: string
  region: LandmarkRegion
  /** Public path to the 96x96 WebP icon extracted from the landmark pack */
  icon: string
}

export const LANDMARK_ICONS: readonly LandmarkIconEntry[] = [
  {
    id: 'taj-mahal',
    value: 'Taj Mahal India',
    name: 'Taj Mahal',
    location: 'Agra, India',
    region: 'India',
    icon: '/landmarks/01_taj_mahal_india.webp',
  },
  {
    id: 'qutub-minar',
    value: 'Qutub Minar Delhi India',
    name: 'Qutub Minar',
    location: 'Delhi, India',
    region: 'India',
    icon: '/landmarks/02_qutub_minar_delhi_india.webp',
  },
  {
    id: 'howrah-bridge',
    value: 'Howrah Bridge Kolkata India',
    name: 'Howrah Bridge',
    location: 'Kolkata, India',
    region: 'India',
    icon: '/landmarks/03_howrah_bridge_kolkata_india.webp',
  },
  {
    id: 'india-gate',
    value: 'India Gate New Delhi India',
    name: 'India Gate',
    location: 'New Delhi, India',
    region: 'India',
    icon: '/landmarks/04_india_gate_new_delhi_india.webp',
  },
  {
    id: 'red-fort',
    value: 'Red Fort Delhi India',
    name: 'Red Fort',
    location: 'Delhi, India',
    region: 'India',
    icon: '/landmarks/05_red_fort_delhi_india.webp',
  },
  {
    id: 'gateway-of-india',
    value: 'Gateway of India Mumbai India',
    name: 'Gateway of India',
    location: 'Mumbai, India',
    region: 'India',
    icon: '/landmarks/06_gateway_of_india_mumbai_india.webp',
  },
  {
    id: 'hawa-mahal',
    value: 'Hawa Mahal Jaipur India',
    name: 'Hawa Mahal',
    location: 'Jaipur, India',
    region: 'India',
    icon: '/landmarks/07_hawa_mahal_jaipur_india.webp',
  },
  {
    id: 'amber-fort',
    value: 'Amber Fort Jaipur India',
    name: 'Amber Fort',
    location: 'Jaipur, India',
    region: 'India',
    icon: '/landmarks/08_amber_fort_jaipur_india.webp',
  },
  {
    id: 'jal-mahal',
    value: 'Jal Mahal Jaipur India',
    name: 'Jal Mahal',
    location: 'Jaipur, India',
    region: 'India',
    icon: '/landmarks/09_jal_mahal_jaipur_india.webp',
  },
  {
    id: 'golden-temple',
    value: 'Golden Temple Amritsar India',
    name: 'Golden Temple',
    location: 'Amritsar, India',
    region: 'India',
    icon: '/landmarks/10_golden_temple_amritsar_india.webp',
  },
  {
    id: 'lotus-temple',
    value: 'Lotus Temple Delhi India',
    name: 'Lotus Temple',
    location: 'Delhi, India',
    region: 'India',
    icon: '/landmarks/11_lotus_temple_delhi_india.webp',
  },
  {
    id: 'mysore-palace',
    value: 'Mysore Palace Mysuru India',
    name: 'Mysore Palace',
    location: 'Mysuru, India',
    region: 'India',
    icon: '/landmarks/12_mysore_palace_mysuru_india.webp',
  },
  {
    id: 'charminar',
    value: 'Charminar Hyderabad India',
    name: 'Charminar',
    location: 'Hyderabad, India',
    region: 'India',
    icon: '/landmarks/13_charminar_hyderabad_india.webp',
  },
  {
    id: 'victoria-memorial',
    value: 'Victoria Memorial Kolkata India',
    name: 'Victoria Memorial',
    location: 'Kolkata, India',
    region: 'India',
    icon: '/landmarks/14_victoria_memorial_kolkata_india.webp',
  },
  {
    id: 'konark-sun-temple',
    value: 'Konark Sun Temple Odisha India',
    name: 'Konark Sun Temple',
    location: 'Odisha, India',
    region: 'India',
    icon: '/landmarks/15_konark_sun_temple_odisha_india.webp',
  },
  {
    id: 'jagannath-temple',
    value: 'Jagannath Temple Puri India',
    name: 'Jagannath Temple',
    location: 'Puri, India',
    region: 'India',
    icon: '/landmarks/16_jagannath_temple_puri_india.webp',
  },
  {
    id: 'statue-of-unity',
    value: 'Statue of Unity Gujarat India',
    name: 'Statue of Unity',
    location: 'Gujarat, India',
    region: 'India',
    icon: '/landmarks/17_statue_of_unity_gujarat_india.webp',
  },
  {
    id: 'sanchi-stupa',
    value: 'Sanchi Stupa Madhya Pradesh India',
    name: 'Sanchi Stupa',
    location: 'Madhya Pradesh, India',
    region: 'India',
    icon: '/landmarks/18_sanchi_stupa_madhya_pradesh_india.webp',
  },
  {
    id: 'humayuns-tomb',
    value: "Humayun's Tomb Delhi India",
    name: "Humayun's Tomb",
    location: 'Delhi, India',
    region: 'India',
    icon: '/landmarks/19_humayuns_tomb_delhi_india.webp',
  },
  {
    id: 'meenakshi-temple',
    value: 'Meenakshi Temple Madurai India',
    name: 'Meenakshi Temple',
    location: 'Madurai, India',
    region: 'India',
    icon: '/landmarks/20_meenakshi_temple_madurai_india.webp',
  },
  {
    id: 'eiffel-tower',
    value: 'Eiffel Tower Paris France',
    name: 'Eiffel Tower',
    location: 'Paris, France',
    region: 'Europe',
    icon: '/landmarks/21_eiffel_tower_paris_france.webp',
  },
  {
    id: 'big-ben',
    value: 'Big Ben London UK',
    name: 'Big Ben',
    location: 'London, UK',
    region: 'Europe',
    icon: '/landmarks/22_big_ben_london_uk.webp',
  },
  {
    id: 'tower-bridge',
    value: 'Tower Bridge London UK',
    name: 'Tower Bridge',
    location: 'London, UK',
    region: 'Europe',
    icon: '/landmarks/23_tower_bridge_london_uk.webp',
  },
  {
    id: 'london-eye',
    value: 'London Eye London UK',
    name: 'London Eye',
    location: 'London, UK',
    region: 'Europe',
    icon: '/landmarks/24_london_eye_london_uk.webp',
  },
  {
    id: 'colosseum',
    value: 'Colosseum Rome Italy',
    name: 'Colosseum',
    location: 'Rome, Italy',
    region: 'Europe',
    icon: '/landmarks/25_colosseum_rome_italy.webp',
  },
  {
    id: 'leaning-tower-of-pisa',
    value: 'Leaning Tower of Pisa Italy',
    name: 'Leaning Tower of Pisa',
    location: 'Pisa, Italy',
    region: 'Europe',
    icon: '/landmarks/26_leaning_tower_of_pisa_italy.webp',
  },
  {
    id: 'trevi-fountain',
    value: 'Trevi Fountain Rome Italy',
    name: 'Trevi Fountain',
    location: 'Rome, Italy',
    region: 'Europe',
    icon: '/landmarks/27_trevi_fountain_rome_italy.webp',
  },
  {
    id: 'st-peters-basilica',
    value: "St. Peter's Basilica Vatican City",
    name: "St. Peter's Basilica",
    location: 'Vatican City',
    region: 'Europe',
    icon: '/landmarks/28_st_peters_basilica_vatican_city.webp',
  },
  {
    id: 'santorini',
    value: 'Santorini Greece',
    name: 'Santorini',
    location: 'Greece',
    region: 'Europe',
    icon: '/landmarks/29_santorini_greece.webp',
  },
  {
    id: 'acropolis',
    value: 'Acropolis Athens Greece',
    name: 'Acropolis',
    location: 'Athens, Greece',
    region: 'Europe',
    icon: '/landmarks/30_acropolis_athens_greece.webp',
  },
  {
    id: 'sagrada-familia',
    value: 'Sagrada Familia Barcelona Spain',
    name: 'Sagrada Familia',
    location: 'Barcelona, Spain',
    region: 'Europe',
    icon: '/landmarks/31_sagrada_familia_barcelona_spain.webp',
  },
  {
    id: 'brandenburg-gate',
    value: 'Brandenburg Gate Berlin Germany',
    name: 'Brandenburg Gate',
    location: 'Berlin, Germany',
    region: 'Europe',
    icon: '/landmarks/32_brandenburg_gate_berlin_germany.webp',
  },
  {
    id: 'matterhorn',
    value: 'Matterhorn Switzerland',
    name: 'Matterhorn',
    location: 'Switzerland',
    region: 'Europe',
    icon: '/landmarks/33_matterhorn_switzerland.webp',
  },
  {
    id: 'neuschwanstein-castle',
    value: 'Neuschwanstein Castle Germany',
    name: 'Neuschwanstein Castle',
    location: 'Germany',
    region: 'Europe',
    icon: '/landmarks/34_neuschwanstein_castle_germany.webp',
  },
  {
    id: 'statue-of-liberty',
    value: 'Statue of Liberty New York USA',
    name: 'Statue of Liberty',
    location: 'New York, USA',
    region: 'Americas',
    icon: '/landmarks/35_statue_of_liberty_new_york_usa.webp',
  },
  {
    id: 'times-square',
    value: 'Times Square New York USA',
    name: 'Times Square',
    location: 'New York, USA',
    region: 'Americas',
    icon: '/landmarks/36_times_square_new_york_usa.webp',
  },
  {
    id: 'golden-gate-bridge',
    value: 'Golden Gate Bridge San Francisco USA',
    name: 'Golden Gate Bridge',
    location: 'San Francisco, USA',
    region: 'Americas',
    icon: '/landmarks/37_golden_gate_bridge_san_francisco_usa.webp',
  },
  {
    id: 'grand-canyon',
    value: 'Grand Canyon Arizona USA',
    name: 'Grand Canyon',
    location: 'Arizona, USA',
    region: 'Americas',
    icon: '/landmarks/38_grand_canyon_arizona_usa.webp',
  },
  {
    id: 'hollywood-sign',
    value: 'Hollywood Sign Los Angeles USA',
    name: 'Hollywood Sign',
    location: 'Los Angeles, USA',
    region: 'Americas',
    icon: '/landmarks/39_hollywood_sign_los_angeles_usa.webp',
  },
  {
    id: 'niagara-falls',
    value: 'Niagara Falls USA/Canada',
    name: 'Niagara Falls',
    location: 'USA / Canada',
    region: 'Americas',
    icon: '/landmarks/40_niagara_falls_usa_canada.webp',
  },
  {
    id: 'burj-khalifa',
    value: 'Burj Khalifa Dubai UAE',
    name: 'Burj Khalifa',
    location: 'Dubai, UAE',
    region: 'Middle East & Africa',
    icon: '/landmarks/41_burj_khalifa_dubai_uae.webp',
  },
  {
    id: 'burj-al-arab',
    value: 'Burj Al Arab Dubai UAE',
    name: 'Burj Al Arab',
    location: 'Dubai, UAE',
    region: 'Middle East & Africa',
    icon: '/landmarks/42_burj_al_arab_dubai_uae.webp',
  },
  {
    id: 'sheikh-zayed-grand-mosque',
    value: 'Sheikh Zayed Grand Mosque Abu Dhabi UAE',
    name: 'Sheikh Zayed Mosque',
    location: 'Abu Dhabi, UAE',
    region: 'Middle East & Africa',
    icon: '/landmarks/43_sheikh_zayed_grand_mosque_abu_dhabi_uae.webp',
  },
  {
    id: 'petra',
    value: 'Petra Jordan',
    name: 'Petra',
    location: 'Jordan',
    region: 'Middle East & Africa',
    icon: '/landmarks/44_petra_jordan.webp',
  },
  {
    id: 'pyramids-of-giza',
    value: 'Pyramids of Giza Egypt',
    name: 'Pyramids of Giza',
    location: 'Egypt',
    region: 'Middle East & Africa',
    icon: '/landmarks/45_pyramids_of_giza_egypt.webp',
  },
  {
    id: 'great-wall-of-china',
    value: 'Great Wall of China China',
    name: 'Great Wall of China',
    location: 'China',
    region: 'Asia-Pacific',
    icon: '/landmarks/46_great_wall_of_china_china.webp',
  },
  {
    id: 'mount-fuji',
    value: 'Mount Fuji Japan',
    name: 'Mount Fuji',
    location: 'Japan',
    region: 'Asia-Pacific',
    icon: '/landmarks/47_mount_fuji_japan.webp',
  },
  {
    id: 'marina-bay-sands',
    value: 'Marina Bay Sands Singapore',
    name: 'Marina Bay Sands',
    location: 'Singapore',
    region: 'Asia-Pacific',
    icon: '/landmarks/48_marina_bay_sands_singapore.webp',
  },
  {
    id: 'sydney-opera-house',
    value: 'Sydney Opera House Australia',
    name: 'Sydney Opera House',
    location: 'Australia',
    region: 'Asia-Pacific',
    icon: '/landmarks/49_sydney_opera_house_australia.webp',
  },
  {
    id: 'christ-the-redeemer',
    value: 'Christ the Redeemer Rio de Janeiro Brazil',
    name: 'Christ the Redeemer',
    location: 'Rio de Janeiro, Brazil',
    region: 'Americas',
    icon: '/landmarks/50_christ_the_redeemer_rio_brazil.webp',
  },
] as const

/** Featured order matching the World Tour Popular Destinations strip */
const POPULAR_ORDER: readonly string[] = [
  'taj-mahal',
  'konark-sun-temple',
  'eiffel-tower',
  'big-ben',
  'statue-of-liberty',
  'colosseum',
  'burj-khalifa',
  'santorini',
  'mount-fuji',
  'sydney-opera-house',
  'golden-temple',
  'hawa-mahal',
  'gateway-of-india',
  'pyramids-of-giza',
  'marina-bay-sands',
  'christ-the-redeemer',
]

function normalizeLandmarkKey(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/['’`.]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

const BY_EXACT_KEY = new Map<string, LandmarkIconEntry>()
const BY_NAME_KEY = new Map<string, LandmarkIconEntry>()

for (const entry of LANDMARK_ICONS) {
  BY_EXACT_KEY.set(normalizeLandmarkKey(entry.value), entry)
  BY_NAME_KEY.set(normalizeLandmarkKey(entry.name), entry)
}

export function findLandmarkForValue(rawValue: string | undefined): LandmarkIconEntry | undefined {
  if (!rawValue) return undefined
  const key = normalizeLandmarkKey(rawValue)
  if (!key) return undefined
  const exact = BY_EXACT_KEY.get(key)
  if (exact) return exact
  const byName = BY_NAME_KEY.get(key)
  if (byName) return byName
  // Fallback substring match for slight wording variations (e.g., "Taj Mahal, Agra, India")
  for (const entry of LANDMARK_ICONS) {
    const nameKey = normalizeLandmarkKey(entry.name)
    if (nameKey.length >= 4 && (key.includes(nameKey) || nameKey.includes(key))) {
      return entry
    }
  }
  return undefined
}

export function getOrderedPopularLandmarks(availableOptions?: readonly string[]): Array<LandmarkIconEntry & { optionValue: string }> {
  const optionLookup = new Map<string, string>()
  if (availableOptions) {
    for (const opt of availableOptions) {
      const found = findLandmarkForValue(opt)
      if (found && !optionLookup.has(found.id)) {
        optionLookup.set(found.id, opt)
      }
    }
  }

  const byId = new Map(LANDMARK_ICONS.map((item) => [item.id, item]))
  const ordered: LandmarkIconEntry[] = []
  const seen = new Set<string>()

  for (const id of POPULAR_ORDER) {
    const item = byId.get(id)
    if (item) {
      ordered.push(item)
      seen.add(id)
    }
  }
  for (const item of LANDMARK_ICONS) {
    if (!seen.has(item.id)) {
      ordered.push(item)
    }
  }

  return ordered.map((item) => ({
    ...item,
    optionValue: optionLookup.get(item.id) ?? item.value,
  }))
}

export function isWorldTourPromptSlug(slug?: string): boolean {
  if (!slug) return false
  const clean = slug.toLowerCase().replace(/\.html$/i, '').trim()
  return clean === 'world-tour-dynamic-travel-photography'
}
