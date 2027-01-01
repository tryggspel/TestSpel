// Den ordinarie speladressen måste läsa samma sparningar som före 19.18.
// Isolera fortfarande utvecklings- och provspel från ordinarie spel.
export function storageKey(suffix,host=globalThis.location?.hostname){
  return (host==='karlstad-klockan13.vercel.app'?'klockan13:':'k13next:')+suffix;
}
