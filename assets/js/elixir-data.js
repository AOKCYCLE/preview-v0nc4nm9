// ELIXIR prices (owner, 2026-11-30): "the first 4 cards increase prices by 5 %", "the prices change for each colour",
// "don't make all like 9999, it looks cheap", the PRO MAX at 180K. AED including VAT, as a UAE customer sees them;
// other countries convert and round to the nearest 50 (pricing.js shelfNet, category 'elixir').
// `editions`: each build in black and white (white parts cost more). `coolants`: what each coolant colour adds (yellow is
// the signature colour, included). `buildDays`: every ELIXIR is built to order.
// `loop` (owner, 2026-12-01): the hardline fittings, [part, what it does]; `loopQty`: how many of each in every build
// (owner: "change the numbers a little between them, they are different builds" — ELIXIR X is the owner's own list).
// `gpuBlock`: the builds with a graphics-card water block (owner: ELIXIR X is the only one).
// Read by the shop (elixir.js, lineup.js) and by the server, which prices the cart from it (backend/variants.py): keep
// it plain JSON after `export default`.
export default {"editions": {"amun-1": {"black": 89850, "white": 92450}, "amun-2": {"black": 93450, "white": 96150}, "amun-3": {"black": 105250, "white": 108350}, "amun-x": {"black": 109250, "white": 112750}, "amun-v": {"black": 180000, "white": 185500}}, "coolants": {"yellow": 0, "red": 1250, "blue": 1250, "teal": 1450, "green": 1250, "purple": 1450, "white": 1850}, "buildDays": 21, "loop": [["EK HDC 16", "Holds and seals the 16 mm hard tubes"], ["Rotary Offset 14", "Adjusts tube alignment"], ["Double Rotary Offset 28", "Gives extra offset adjustment"], ["Rotary 90°", "Makes the 90-degree tube turns"], ["Static Extender 28", "Extends a connection"], ["Static Extender 14", "Short connection extension"], ["Static Extender 7", "Small connection extension"]], "loopQty": {"amun-1": [18, 2, 1, 11, 3, 2, 2], "amun-2": [20, 2, 2, 12, 3, 2, 3], "amun-3": [22, 2, 2, 14, 4, 2, 3], "amun-x": [24, 2, 2, 15, 4, 2, 4], "amun-v": [30, 4, 2, 18, 6, 4, 4]}, "gpuBlock": {"amun-x": "Alphacool Core GeForce RTX 5090 GPU Water Block with backplate"}};
