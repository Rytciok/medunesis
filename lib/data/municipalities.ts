export type Municipality = {
  id: string;
  name: string;
  slug: string;
  county: string;
  latitude: number;
  longitude: number;
};

export const municipalities: Municipality[] = [
  { id: "vilnius-district", name: "Vilniaus rajonas", slug: "vilnius-district", county: "Vilnius", latitude: 54.773, longitude: 25.586 },
  { id: "kaunas-district", name: "Kauno rajonas", slug: "kaunas-district", county: "Kaunas", latitude: 54.95, longitude: 23.9 },
  { id: "klaipeda-district", name: "Klaipėdos rajonas", slug: "klaipeda-district", county: "Klaipėda", latitude: 55.703, longitude: 21.144 },
  { id: "siauliai-district", name: "Šiaulių rajonas", slug: "siauliai-district", county: "Šiauliai", latitude: 55.934, longitude: 23.313 },
  { id: "panevezys-district", name: "Panevėžio rajonas", slug: "panevezys-district", county: "Panevėžys", latitude: 55.733, longitude: 24.35 },
  { id: "alytus-district", name: "Alytaus rajonas", slug: "alytus-district", county: "Alytus", latitude: 54.396, longitude: 24.045 },
  { id: "marijampole", name: "Marijampolės savivaldybė", slug: "marijampole", county: "Marijampolė", latitude: 54.559, longitude: 23.354 },
  { id: "utena-district", name: "Utenos rajonas", slug: "utena-district", county: "Utena", latitude: 55.498, longitude: 25.599 },
  { id: "telsiai-district", name: "Telšių rajonas", slug: "telsiai-district", county: "Telšiai", latitude: 55.986, longitude: 22.249 },
  { id: "taurage-district", name: "Tauragės rajonas", slug: "taurage-district", county: "Tauragė", latitude: 55.252, longitude: 22.289 },
  { id: "trakai-district", name: "Trakų rajonas", slug: "trakai-district", county: "Vilnius", latitude: 54.637, longitude: 24.934 },
  { id: "anyksciai-district", name: "Anykščių rajonas", slug: "anyksciai-district", county: "Utena", latitude: 55.525, longitude: 25.102 }
];

export function getMunicipalityBySlug(slug: string) {
  return municipalities.find((municipality) => municipality.slug === slug);
}
