// GILTRO Atelier phone configurator (owner, 2026-12-01/02: "do exactly a configurator for me … merge [Caviar's custom
// iPhone constructor and its Zodiac constructor] for the 18 Pro and Pro Max, then the Duo and the Samsung Z Fold and
// S26 Ultra", "with the designs which you have … without missing any from Al Nahari or King").
// One file, read by the page (phone-builder.js) and by the order server (backend/variants.py phone_builder_net):
// prices are USD before VAT; the shop works in AED (× usd, rounded) and never sells a phone below `floor`.
// A build is a code: v2.<model>.<storage>.<frame>.<layout>.<panel>.<emblem>.<plate>.<pack>.<monogram>.<plate text>.<side text>
// (texts as base64url; v1 = the same without <layout>), so a link, a saved build and a cart line all carry the same thing.
// Curated builds (owner, 2026-12-02: Caviar's "Curated builds", Automotive and Other themes, as concepts, never their
// designs, images or any car maker's badge): each is a build code, opened in the configurator to be made your own.
export default {
  "usd": 3.6725,
  "floor": 8000,
  "storageStep": 800,
  "models": [
    { "id": "ip18pm", "name": "iPhone 18 Pro Max", "brand": "Apple", "base": 6200, "storage": ["256 GB", "512 GB", "1 TB", "2 TB"], "body": [77.6, 163.4, 8.75, 11.6], "camera": "plateau", "designs": true },
    { "id": "ip18p", "name": "iPhone 18 Pro", "brand": "Apple", "base": 5900, "storage": ["256 GB", "512 GB", "1 TB"], "body": [71.9, 150.0, 8.75, 10.6], "camera": "plateau", "designs": true },
    { "id": "duo", "name": "iPhone Duo", "brand": "Apple", "base": 8400, "storage": ["256 GB", "512 GB", "1 TB"], "body": [79.0, 158.0, 10.8, 12.0], "camera": "bar", "fold": true, "note": "Foldable · made to order" },
    { "id": "s26u", "name": "Galaxy S26 Ultra", "brand": "Samsung", "base": 5800, "storage": ["256 GB", "512 GB", "1 TB"], "body": [78.1, 163.6, 7.9, 4.6], "camera": "rings" },
    { "id": "zfold", "name": "Galaxy Z Fold8", "brand": "Samsung", "base": 7600, "storage": ["256 GB", "512 GB", "1 TB"], "body": [72.8, 158.4, 8.9, 6.2], "camera": "island", "fold": true, "note": "Foldable" }
  ],
  "frames": [
    { "id": "gold", "name": "24K gold", "ar": "ذهب عيار 24", "hex": "#e9c45c", "usd": 1200 },
    { "id": "rose", "name": "Rose gold", "ar": "ذهب وردي", "hex": "#e3a487", "usd": 1200 },
    { "id": "white", "name": "White gold", "ar": "ذهب أبيض", "hex": "#dcdfe3", "usd": 1100 },
    { "id": "black", "name": "Black titanium", "ar": "تيتانيوم أسود", "hex": "#2c2c30", "usd": 600 },
    { "id": "titan", "name": "Natural titanium", "ar": "تيتانيوم طبيعي", "hex": "#a9a59c", "usd": 400 },
    { "id": "red", "name": "Racing red", "ar": "أحمر السباق", "hex": "#9a1c24", "usd": 900 }
  ],
  "layouts": [
    { "id": "inset", "name": "Classic", "ar": "كلاسيكي", "usd": 0, "sub": "Polished back, panel under the cameras", "subAr": "ظهر مصقول ولوحة تحت الكاميرات" },
    { "id": "crown", "name": "Crown", "ar": "التاج", "usd": 700, "sub": "Engraved metal across the top", "subAr": "معدن منقوش أعلى الظهر" },
    { "id": "chevron", "name": "Chevron", "ar": "شيفرون", "usd": 1100, "sub": "Engraved top cut in a V", "subAr": "أعلى منقوش بقصّة على شكل V" },
    { "id": "columns", "name": "Columns", "ar": "الأعمدة", "usd": 900, "sub": "Engraved columns either side", "subAr": "أعمدة منقوشة على الجانبين" },
    { "id": "solid", "name": "Full engraving", "ar": "نقش كامل", "usd": 1400, "sub": "The whole back in engraved metal", "subAr": "الظهر كله معدن منقوش" }
  ],
  "metals": [
    { "id": "gold", "name": "24K gold plating", "ar": "طلاء ذهب عيار 24", "hex": "#e8c25a", "usd": 1600 },
    { "id": "rose", "name": "Rose gold plating", "ar": "طلاء ذهب وردي", "hex": "#e6ae92", "usd": 1600 },
    { "id": "titan", "name": "Natural titanium", "ar": "تيتانيوم طبيعي", "hex": "#9f9b91", "usd": 700 },
    { "id": "black", "name": "Black titanium", "ar": "تيتانيوم أسود", "hex": "#2a2a2e", "usd": 900 }
  ],
  "textures": [
    { "id": "plain", "name": "Plain satin", "ar": "ساتان سادة", "usd": 0 },
    { "id": "rays", "name": "Rays", "ar": "أشعة", "usd": 400 },
    { "id": "waves", "name": "Waves", "ar": "أمواج", "usd": 400 },
    { "id": "tatami", "name": "Tatami", "ar": "تاتامي", "usd": 400 },
    { "id": "grid", "name": "Diamond grid", "ar": "شبكة ماسية", "usd": 500 },
    { "id": "lotus", "name": "Lotus", "ar": "اللوتس", "usd": 600 },
    { "id": "knurl", "name": "Knurled", "ar": "مخرّش", "usd": 600 },
    { "id": "clous", "name": "Clous de Paris", "ar": "مسامير باريس", "usd": 600 },
    { "id": "hex", "name": "Honeycomb", "ar": "خلية النحل", "usd": 500 },
    { "id": "ribs", "name": "Ribbed", "ar": "مضلّع", "usd": 400 },
    { "id": "guilloche", "name": "Guilloché", "ar": "غيوشيه", "usd": 700 },
    { "id": "greek", "name": "Greek key", "ar": "المفتاح الإغريقي", "usd": 600 },
    { "id": "deco", "name": "Art Deco fans", "ar": "مراوح آرت ديكو", "usd": 700 },
    { "id": "leaves", "name": "Engraved leaves", "ar": "أوراق منقوشة", "usd": 900 }
  ],
  "carbon": { "name": "Carbon fibre", "ar": "ألياف الكربون", "usd": 1100 },
  "forged": [
    { "id": "black", "name": "Forged carbon", "ar": "كربون مطروق", "usd": 1400, "base": "#121214", "flake": "#6a6a72" },
    { "id": "gold", "name": "Forged carbon, gold leaf", "ar": "كربون مطروق بورق الذهب", "usd": 2100, "base": "#0d0b08", "flake": "#d9ab45", "leaf": true },
    { "id": "red", "name": "Forged carbon, red", "ar": "كربون مطروق أحمر", "usd": 1600, "base": "#1c0306", "flake": "#a3121d" },
    { "id": "blue", "name": "Forged carbon, blue", "ar": "كربون مطروق أزرق", "usd": 1600, "base": "#05081a", "flake": "#3157b0" }
  ],
  "suede": { "name": "Suede", "ar": "شامواه", "usd": 700 },
  "suedes": [
    { "id": "black", "name": "Black", "ar": "أسود", "hex": "#141416" },
    { "id": "navy", "name": "Navy", "ar": "كحلي", "hex": "#1a2646" },
    { "id": "sky", "name": "Sky blue", "ar": "أزرق سماوي", "hex": "#8fb0d6" },
    { "id": "grey", "name": "Graphite", "ar": "جرافيت", "hex": "#55585e" },
    { "id": "burgundy", "name": "Burgundy", "ar": "عنابي", "hex": "#4c1220" },
    { "id": "sand", "name": "Sand", "ar": "رملي", "hex": "#b09574" }
  ],
  "leathers": [
    { "id": "croc", "name": "Crocodile", "ar": "جلد التمساح", "usd": 2200 },
    { "id": "python", "name": "Python", "ar": "جلد الثعبان", "usd": 1900 },
    { "id": "lizard", "name": "Lizard", "ar": "جلد السحلية", "usd": 1700 },
    { "id": "calf", "name": "Calfskin", "ar": "جلد العجل", "usd": 900 }
  ],
  "leatherColours": [
    { "id": "black", "name": "Black", "ar": "أسود", "hex": "#151515" },
    { "id": "burgundy", "name": "Burgundy", "ar": "عنابي", "hex": "#5c1424" },
    { "id": "cognac", "name": "Cognac", "ar": "كونياك", "hex": "#8a4a1f" },
    { "id": "emerald", "name": "Emerald", "ar": "زمردي", "hex": "#0f5038" },
    { "id": "navy", "name": "Navy", "ar": "كحلي", "hex": "#17233f" },
    { "id": "rose", "name": "Rose", "ar": "وردي", "hex": "#c45b7d" },
    { "id": "ivory", "name": "Ivory", "ar": "عاجي", "hex": "#e6dfcd" },
    { "id": "violet", "name": "Violet", "ar": "بنفسجي", "hex": "#4b2a63" }
  ],
  "emblems": [
    { "id": "none", "name": "No emblem", "ar": "بدون شعار", "usd": 0 },
    { "id": "mono", "name": "Monogram", "ar": "حروف اسمك", "usd": 900, "text": 3 },
    { "id": "tiger", "name": "Tiger", "ar": "نمر", "usd": 2400 },
    { "id": "crown", "name": "Crown", "ar": "تاج", "usd": 1800 },
    { "id": "scarab", "name": "Scarab", "ar": "جعران", "usd": 1800 },
    { "id": "horus", "name": "Eye of Horus", "ar": "عين حورس", "usd": 1800 },
    { "id": "ankh", "name": "Ankh", "ar": "عنخ", "usd": 1500 },
    { "id": "zodiac", "name": "Zodiac", "ar": "الأبراج", "usd": 2600, "signs": true },
    { "id": "lion", "name": "Lion", "ar": "أسد", "usd": 2400 },
    { "id": "leopard", "name": "Leopard", "ar": "فهد", "usd": 2400 },
    { "id": "panther", "name": "Panther", "ar": "نمر أسود", "usd": 2200 },
    { "id": "bull", "name": "Bull", "ar": "ثور", "usd": 2200 },
    { "id": "stallion", "name": "Stallion", "ar": "جواد", "usd": 2200 },
    { "id": "eagle", "name": "Eagle", "ar": "نسر", "usd": 2200 },
    { "id": "hound", "name": "Guardian hound", "ar": "كلب حارس", "usd": 2000 },
    { "id": "skull", "name": "Skull", "ar": "جمجمة", "usd": 2000 },
    { "id": "wings", "name": "Wings", "ar": "أجنحة", "usd": 2000 },
    { "id": "crest", "name": "Racing crest", "ar": "شعار السباق", "usd": 1800 },
    { "id": "gauge", "name": "Gauge", "ar": "عدّاد", "usd": 1600 },
    { "id": "bitcoin", "name": "Bitcoin", "ar": "بيتكوين", "usd": 1600 }
  ],
  "mounts": [
    { "id": "relief", "name": "In relief", "ar": "بارز", "usd": 0 },
    { "id": "coin", "name": "Coin medallion", "ar": "ميدالية دائرية", "usd": 500 },
    { "id": "shield", "name": "Shield medallion", "ar": "ميدالية درع", "usd": 600 }
  ],
  "enamels": [
    { "id": "black", "name": "Black enamel", "ar": "مينا سوداء", "hex": "#0c0c0f" },
    { "id": "red", "name": "Red enamel", "ar": "مينا حمراء", "hex": "#7a0e17" },
    { "id": "navy", "name": "Navy enamel", "ar": "مينا كحلية", "hex": "#14214a" },
    { "id": "sky", "name": "Sky enamel", "ar": "مينا سماوية", "hex": "#7da5d2" },
    { "id": "green", "name": "Green enamel", "ar": "مينا خضراء", "hex": "#0e4a34" },
    { "id": "ivory", "name": "Ivory enamel", "ar": "مينا عاجية", "hex": "#e8e0cc" }
  ],
  "signs": [
    { "id": "aries", "name": "Aries", "ar": "الحمل", "dates": "21 Mar – 19 Apr" },
    { "id": "taurus", "name": "Taurus", "ar": "الثور", "dates": "20 Apr – 20 May" },
    { "id": "gemini", "name": "Gemini", "ar": "الجوزاء", "dates": "21 May – 20 Jun" },
    { "id": "cancer", "name": "Cancer", "ar": "السرطان", "dates": "21 Jun – 22 Jul" },
    { "id": "leo", "name": "Leo", "ar": "الأسد", "dates": "23 Jul – 22 Aug" },
    { "id": "virgo", "name": "Virgo", "ar": "العذراء", "dates": "23 Aug – 22 Sep" },
    { "id": "libra", "name": "Libra", "ar": "الميزان", "dates": "23 Sep – 22 Oct" },
    { "id": "scorpio", "name": "Scorpio", "ar": "العقرب", "dates": "23 Oct – 21 Nov" },
    { "id": "sagittarius", "name": "Sagittarius", "ar": "القوس", "dates": "22 Nov – 21 Dec" },
    { "id": "capricorn", "name": "Capricorn", "ar": "الجدي", "dates": "22 Dec – 19 Jan" },
    { "id": "aquarius", "name": "Aquarius", "ar": "الدلو", "dates": "20 Jan – 18 Feb" },
    { "id": "pisces", "name": "Pisces", "ar": "الحوت", "dates": "19 Feb – 20 Mar" }
  ],
  "emblemMetals": [
    { "id": "gold", "name": "24K gold", "ar": "ذهب عيار 24", "hex": "#e9c45c" },
    { "id": "rose", "name": "Rose gold", "ar": "ذهب وردي", "hex": "#e3a487" },
    { "id": "white", "name": "White gold", "ar": "ذهب أبيض", "hex": "#e4e6ea" },
    { "id": "black", "name": "Black PVD", "ar": "أسود PVD", "hex": "#303034" }
  ],
  "diamonds": { "name": "Set with diamonds", "ar": "مرصّع بالألماس", "usd": 2800 },
  "plates": [
    { "id": "none", "name": "No nameplate", "ar": "بدون لوحة اسم", "usd": 0 },
    { "id": "standard", "name": "Standard", "ar": "كلاسيكية", "usd": 400 },
    { "id": "baguette", "name": "Baguette", "ar": "باغيت", "usd": 400 },
    { "id": "cartouche", "name": "Cartouche", "ar": "خرطوش", "usd": 500 },
    { "id": "shield", "name": "Shield", "ar": "درع", "usd": 450 }
  ],
  "plateText": 16,
  "side": { "usd": 250, "text": 20 },
  "packs": [
    { "id": "signature", "name": "GILTRO signature box", "ar": "علبة GILTRO المميزة", "usd": 0 },
    { "id": "walnut", "name": "Walnut case", "ar": "علبة من خشب الجوز", "usd": 450 },
    { "id": "leather", "name": "Leather presentation case", "ar": "علبة عرض جلدية", "usd": 650 },
    { "id": "chest", "name": "Black lacquer chest, gold trim", "ar": "صندوق أسود لامع بحواف ذهبية", "usd": 1200 }
  ],
  "designs": [{"id": "lux-rising-tiger", "slug": "rising-tiger", "tex": "media/phones/builder/rising-tiger.webp", "thumb": "media/products/cutout-sm/lux-rising-tiger-1.webp"}, {"id": "lux-golden-serpent", "slug": "golden-serpent", "tex": "media/phones/builder/golden-serpent.webp", "thumb": "media/products/cutout-sm/lux-golden-serpent-1.webp"}, {"id": "lux-royal-cartouche", "slug": "royal-cartouche", "tex": "media/phones/builder/royal-cartouche.webp", "thumb": "media/products/cutout-sm/lux-royal-cartouche-1.webp"}, {"id": "lux-lion-sovereign", "slug": "lion-sovereign", "tex": "media/phones/builder/lion-sovereign.webp", "thumb": "media/products/cutout-sm/lux-lion-sovereign-1.webp"}, {"id": "lux-golden-mane", "slug": "golden-mane", "tex": "media/phones/builder/golden-mane.webp", "thumb": "media/products/cutout-sm/lux-golden-mane-1.webp"}, {"id": "lux-crimson-lion", "slug": "crimson-lion", "tex": "media/phones/builder/crimson-lion.webp", "thumb": "media/products/cutout-sm/lux-crimson-lion-1.webp"}, {"id": "lux-jewelled-panther", "slug": "jewelled-panther", "tex": "media/phones/builder/jewelled-panther.webp", "thumb": "media/products/cutout-sm/lux-jewelled-panther-1.webp"}, {"id": "lux-crown-noir", "slug": "crown-noir", "tex": "media/phones/builder/crown-noir.webp", "thumb": "media/products/cutout-sm/lux-crown-noir-1.webp"}, {"id": "lux-baroque", "slug": "baroque", "tex": "media/phones/builder/baroque.webp", "thumb": "media/products/cutout-sm/lux-baroque-1.webp"}, {"id": "lux-papillon-rose", "slug": "papillon-rose", "tex": "media/phones/builder/papillon-rose.webp", "thumb": "media/products/cutout-sm/lux-papillon-rose-1.webp"}, {"id": "lux-royal-24k", "slug": "royal-24k", "tex": "media/phones/builder/royal-24k.webp", "thumb": "media/products/cutout-sm/lux-royal-24k-1.webp"}, {"id": "lux-panther-pave", "slug": "panther-pave", "tex": "media/phones/builder/panther-pave.webp", "thumb": "media/products/cutout-sm/lux-panther-pave-1.webp"}, {"id": "lux-carbon-noir", "slug": "carbon-noir", "tex": "media/phones/builder/carbon-noir.webp", "thumb": "media/products/cutout-sm/lux-carbon-noir-1.webp"}, {"id": "lux-lilac-bee", "slug": "lilac-bee", "tex": "media/phones/builder/lilac-bee.webp", "thumb": "media/products/cutout-sm/lux-lilac-bee-1.webp"}, {"id": "lux-azure-python", "slug": "azure-python", "tex": "media/phones/builder/azure-python.webp", "thumb": "media/products/cutout-sm/lux-azure-python-1.webp"}, {"id": "lux-rose-stag", "slug": "rose-stag", "tex": "media/phones/builder/rose-stag.webp", "thumb": "media/products/cutout-sm/lux-rose-stag-1.webp"}, {"id": "lux-crocodile", "slug": "crocodile", "tex": "media/phones/builder/crocodile.webp", "thumb": "media/products/cutout-sm/lux-crocodile-noir-1.webp"}, {"id": "lux-arabian-stallion", "slug": "arabian-stallion", "tex": "media/phones/builder/arabian-stallion.webp", "thumb": "media/products/cutout-sm/lux-arabian-stallion-1.webp"}, {"id": "lux-art-deco", "slug": "art-deco", "tex": "media/phones/builder/art-deco.webp", "thumb": "media/products/cutout-sm/lux-art-deco-1.webp"}, {"id": "lux-tree-of-life", "slug": "tree-of-life", "tex": "media/phones/builder/tree-of-life.webp", "thumb": "media/products/cutout-sm/lux-tree-of-life-1.webp"}, {"id": "lux-two-hearts", "slug": "two-hearts", "tex": "media/phones/builder/two-hearts.webp", "thumb": "media/products/cutout-sm/lux-two-hearts-1.webp"}, {"id": "lux-justice", "slug": "justice", "tex": "media/phones/builder/justice.webp", "thumb": "media/products/cutout-sm/lux-justice-1.webp"}, {"id": "lux-crystal-grid", "slug": "crystal-grid", "tex": "media/phones/builder/crystal-grid.webp", "thumb": "media/products/cutout-sm/lux-crystal-grid-1.webp"}, {"id": "lux-meteor-azure", "slug": "meteor-azure", "tex": "media/phones/builder/meteor-azure.webp", "thumb": "media/products/cutout-sm/lux-meteor-azure-1.webp"}, {"id": "lux-azure-deco", "slug": "azure-deco", "tex": "media/phones/builder/azure-deco.webp", "thumb": "media/products/cutout-sm/lux-azure-deco-1.webp"}, {"id": "lux-silver-chevron", "slug": "silver-chevron", "tex": "media/phones/builder/silver-chevron.webp", "thumb": "media/products/cutout-sm/lux-silver-chevron-1.webp"}, {"id": "lux-leo-zodiac", "slug": "leo-zodiac", "tex": "media/phones/builder/leo-zodiac.webp", "thumb": "media/products/cutout-sm/lux-leo-zodiac-1.webp"}, {"id": "lux-golden-rose", "slug": "golden-rose", "tex": "media/phones/builder/golden-rose.webp", "thumb": "media/products/cutout-sm/lux-golden-rose-1.webp"}, {"id": "lux-imperial-dragon", "slug": "imperial-dragon", "tex": "media/phones/builder/imperial-dragon.webp", "thumb": "media/products/cutout-sm/lux-imperial-dragon-1.webp"}, {"id": "lux-rose-serpent", "slug": "rose-serpent", "tex": "media/phones/builder/rose-serpent.webp", "thumb": "media/products/cutout-sm/lux-rose-serpent-1.webp"}, {"id": "lux-black-edition", "slug": "black-edition", "tex": "media/phones/builder/black-edition.webp", "thumb": "media/products/cutout-sm/lux-black-edition-1.webp"}, {"id": "lux-swallows", "slug": "swallows", "tex": "media/phones/builder/swallows.webp", "thumb": "media/products/cutout-sm/lux-swallows-1.webp"}, {"id": "lux-westminster", "slug": "westminster", "tex": "media/phones/builder/westminster.webp", "thumb": "media/products/cutout-sm/lux-westminster-1.webp"}, {"id": "lux-cancer-zodiac", "slug": "cancer-zodiac", "tex": "media/phones/builder/cancer-zodiac.webp", "thumb": "media/products/cutout-sm/lux-cancer-zodiac-1.webp"}, {"id": "lux-blush-arabesque", "slug": "blush-arabesque", "tex": "media/phones/builder/blush-arabesque.webp", "thumb": "media/products/cutout-sm/lux-blush-arabesque-1.webp"}, {"id": "lux-ivory-gold-croco", "slug": "ivory-gold-croco", "tex": "media/phones/builder/ivory-gold-croco.webp", "thumb": "media/products/cutout-sm/lux-ivory-gold-croco-1.webp"}, {"id": "lux-red-clover", "slug": "red-clover", "tex": "media/phones/builder/red-clover.webp", "thumb": "media/products/cutout-sm/lux-red-clover-1.webp"}, {"id": "lux-gold-tourbillon", "slug": "gold-tourbillon", "tex": "media/phones/builder/gold-tourbillon.webp", "thumb": "media/products/cutout-sm/lux-gold-tourbillon-1.webp"}, {"id": "lux-virgo-zodiac", "slug": "virgo-zodiac", "tex": "media/phones/builder/virgo-zodiac.webp", "thumb": "media/products/cutout-sm/lux-virgo-zodiac-1.webp"}, {"id": "lux-silver-wolf", "slug": "silver-wolf", "tex": "media/phones/builder/silver-wolf.webp", "thumb": "media/products/cutout-sm/lux-silver-wolf-1.webp"}, {"id": "lux-orange-chevron-panel", "slug": "orange-chevron-panel", "tex": "media/phones/builder/orange-chevron-panel.webp", "thumb": "media/products/cutout-sm/lux-orange-chevron-panel-1.webp"}, {"id": "lux-bordeaux-weave", "slug": "bordeaux-weave", "tex": "media/phones/builder/bordeaux-weave.webp", "thumb": "media/products/cutout-sm/lux-bordeaux-weave-1.webp"}, {"id": "lux-noir-gold-chevron", "slug": "noir-gold-chevron", "tex": "media/phones/builder/noir-gold-chevron.webp", "thumb": "media/products/cutout-sm/lux-noir-gold-chevron-1.webp"}],
  "themes": [
    { "id": "auto", "name": "Automotive", "ar": "السيارات" },
    { "id": "other", "name": "Other", "ar": "أخرى" }
  ],
  "curated": [
    { "id": "grand-prix", "theme": "auto", "name": "Grand Prix", "ar": "جراند بري", "code": "v2.ip18pm.0.black.chevron-knurl.c.crest-gold.none.signature...", "img": "media/phones/curated/grand-prix.webp" },
    { "id": "expedition", "theme": "auto", "name": "Expedition", "ar": "إكسبديشن", "code": "v2.ip18pm.0.white.crown-clous.m-titan-ribs.none.standard.signature...", "img": "media/phones/curated/expedition.webp" },
    { "id": "toro", "theme": "auto", "name": "Toro", "ar": "تورو", "code": "v2.ip18pm.0.gold.crown-knurl.f-black.bull-gold-shield-black.none.signature...", "img": "media/phones/curated/toro.webp" },
    { "id": "noir-edition", "theme": "auto", "name": "Noir Edition", "ar": "الإصدار الأسود", "code": "v2.ip18pm.0.black.chevron-greek.f-black.mono-white.none.signature.Rw..", "img": "media/phones/curated/noir-edition.webp" },
    { "id": "panther", "theme": "auto", "name": "Panther", "ar": "النمر الأسود", "code": "v2.ip18pm.0.white.crown-hex.f-red.panther-white-coin-red.none.signature...", "img": "media/phones/curated/panther.webp" },
    { "id": "autobahn", "theme": "auto", "name": "Autobahn", "ar": "أوتوبان", "code": "v2.ip18pm.0.black.columns-guilloche.l-croc-black.gauge-white-coin-navy.none.signature...", "img": "media/phones/curated/autobahn.webp" },
    { "id": "limousine", "theme": "auto", "name": "Limousine", "ar": "ليموزين", "code": "v2.ip18pm.0.gold.inset.l-croc-burgundy.crown-gold.none.signature...", "img": "media/phones/curated/limousine.webp" },
    { "id": "stallion", "theme": "auto", "name": "Stallion", "ar": "الجواد", "code": "v2.ip18pm.0.red.chevron-clous.f-black.stallion-gold-shield-black.none.signature...", "img": "media/phones/curated/stallion.webp" },
    { "id": "grand-tourer", "theme": "auto", "name": "Grand Tourer", "ar": "جراند تورر", "code": "v2.ip18pm.0.white.columns-guilloche.l-croc-black.wings-white.none.signature...", "img": "media/phones/curated/grand-tourer.webp" },
    { "id": "leopard", "theme": "other", "name": "Leopard", "ar": "الفهد", "code": "v2.ip18pm.0.rose.solid-leaves.l-calf-black.leopard-rose.none.signature...", "img": "media/phones/curated/leopard.webp" },
    { "id": "art-deco", "theme": "other", "name": "Art Deco", "ar": "آرت ديكو", "code": "v2.ip18pm.0.white.solid-deco.l-calf-black.mono-white.none.signature.Rw..", "img": "media/phones/curated/art-deco.webp" },
    { "id": "lion", "theme": "other", "name": "Lion", "ar": "الأسد", "code": "v2.ip18pm.0.gold.columns-knurl.l-croc-black.lion-gold.none.signature...", "img": "media/phones/curated/lion.webp" },
    { "id": "guardian", "theme": "other", "name": "Guardian", "ar": "الحارس", "code": "v2.ip18pm.0.black.chevron-greek.s-black.hound-white-coin-black.none.signature...", "img": "media/phones/curated/guardian.webp" },
    { "id": "aquarius", "theme": "other", "name": "Aquarius", "ar": "الدلو", "code": "v2.ip18pm.0.white.crown-waves.s-sky.zodiac-white-aquarius.none.signature...", "img": "media/phones/curated/aquarius.webp" },
    { "id": "bitcoin", "theme": "other", "name": "Bitcoin", "ar": "بيتكوين", "code": "v2.ip18pm.0.gold.columns-grid.f-gold.bitcoin-gold-coin-black.baguette.signature...", "img": "media/phones/curated/bitcoin.webp" },
    { "id": "eagle", "theme": "other", "name": "Eagle", "ar": "النسر", "code": "v2.ip18pm.0.white.chevron-hex.s-navy.eagle-white.none.signature...", "img": "media/phones/curated/eagle.webp" },
    { "id": "skull", "theme": "other", "name": "Skull", "ar": "الجمجمة", "code": "v2.ip18pm.0.black.columns-greek.f-black.skull-white.none.signature...", "img": "media/phones/curated/skull.webp" },
    { "id": "sagittarius", "theme": "other", "name": "Sagittarius", "ar": "القوس", "code": "v2.ip18pm.0.white.chevron-knurl.f-blue.zodiac-white-sagittarius.none.signature...", "img": "media/phones/curated/sagittarius.webp" }
  ]
};
