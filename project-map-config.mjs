// Browser Maps key: restrict to the Sal’s Landscape Construction Site origin and required APIs.
export const mapsApiKey = 'AIzaSyDQTwPAoxLPp3jaYjxIHfwWzLT9MVh3kds';
// Only enter Mario-approved installed prices. Null means personal quote.
export const projectRates = {
  turf: { perSqFt: 7, maxPerSqFt: 9, minimum: 2000 },
  pavers: { perSqFt: 11, minimum: 2000 },
  travertine: { perSqFt: 14, minimum: 2000 },
  coping: { perSqFt: 25, minimum: 2500 },
  sod: { perSqFt: null, minimum: null }
};
