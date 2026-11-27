// Partner luxury-phone feed. PLACEHOLDER editions — replace `items` with the partner's real export
// (one object per edition, same fields). Prices are AED excluding VAT.
//
// Feed format
//   id          url-safe id                     sku        partner SKU
//   device      base phone ("iPhone 17 Pro Max") edition    edition name
//   collection  collection / theme               materials  ["18K gold", "titanium", ...]
//   limited     number of pieces (or null)       storage    ["256 GB", "512 GB", ...]
//   price       AED net for the first storage    c1, c2     two finish colours for the render
//   emblem      glyph drawn on the back: ankh | eye | djed | moon | was | feather
//   tags        ["new" | "best" | "offer"]
//   for         ["him" | "her"]  — the menu's "Choice" column (Smartphones → For him / For her)
export default {
  partner: 'Partner Atelier',   // e.g. the partner brand name once the agreement is in place
  items: [
    { id: 'lux-solar-crown', for: ['him'], sku: 'PA-SOLAR-CROWN', device: 'iPhone 17 Pro Max', edition: 'Solar Crown', collection: 'Royal', materials: ['18K gold-plated titanium', 'black sapphire'], limited: 99, storage: ['256 GB', '512 GB', '1 TB'], price: 32900, c1: '#f3dca6', c2: '#8a6528', emblem: 'ankh', tags: ['new'] },
    { id: 'lux-nile-night', for: ['him'], sku: 'PA-NILE-NIGHT', device: 'iPhone 17 Pro Max', edition: 'Nile Night', collection: 'Pharaoh', materials: ['PVD-black titanium', 'lapis inlay'], limited: 49, storage: ['256 GB', '512 GB', '1 TB'], price: 38500, c1: '#3a4c8f', c2: '#0b1024', emblem: 'eye', tags: ['best'] },
    { id: 'lux-lotus-pearl', for: ['her'], sku: 'PA-LOTUS-PEARL', device: 'iPhone 17 Pro', edition: 'Lotus Pearl', collection: 'Lotus', materials: ['white ceramic', 'rose gold'], limited: 99, storage: ['256 GB', '512 GB'], price: 27400, c1: '#f4ede4', c2: '#c9a993', emblem: 'feather' },
    { id: 'lux-obsidian-djed', for: ['him'], sku: 'PA-OBSIDIAN-DJED', device: 'Galaxy S25 Ultra', edition: 'Obsidian Djed', collection: 'Pharaoh', materials: ['black titanium', '24K gold emblem'], limited: 33, storage: ['256 GB', '512 GB', '1 TB'], price: 29800, c1: '#2a2622', c2: '#0a0908', emblem: 'djed' },
    { id: 'lux-desert-falcon', for: ['him', 'her'], sku: 'PA-DESERT-FALCON', device: 'iPhone Air', edition: 'Desert Falcon', collection: 'Arabia', materials: ['sand-blasted titanium', 'leather'], limited: null, storage: ['256 GB', '512 GB'], price: 21900, c1: '#d9b98a', c2: '#7d5a35', emblem: 'was', tags: ['new'] },
    { id: 'lux-moon-scribe', for: ['her'], sku: 'PA-MOON-SCRIBE', device: 'Galaxy Z Fold7', edition: 'Moon Scribe', collection: 'Royal', materials: ['silver', 'mother-of-pearl'], limited: 25, storage: ['512 GB', '1 TB'], price: 41500, c1: '#e4e6ea', c2: '#8d939c', emblem: 'moon' },
  ],
};
