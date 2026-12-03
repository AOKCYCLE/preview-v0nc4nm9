// GPU server configurator data + rules. Components are real products (manufacturer specs, verify before quoting);
// chassis are our own AK line (formerly Ptah). Prices are AED excluding VAT; the AK R servers' parts follow the owner's
// price rules (tools/catalog/ak_servers.py → ak-servers-data.js); a part with no price makes the server "on request".
import AKR from './ak-servers-data.js?v=6110aa18bb';

export const CHASSIS = [
  { id: 'ptah-t4', name: 'Ptah T4 · Tower server', form: 'Tower / 5U rack-convertible', sockets: 1, gpuUnits: 8, bays: 8, m2: 2, psu: { count: 4, watt: 2000, label: '4 × 2000 W (2+2 redundant)' }, platforms: ['SP5', 'LGA4710'], price: 9500, u: 4 },
  { id: 'ptah-r2', name: 'Ptah R2 · 2U dual-socket', form: '2U rack', sockets: 2, gpuUnits: 4, bays: 12, m2: 2, psu: { count: 2, watt: 2400, label: '2 × 2400 W (1+1 redundant)' }, platforms: ['SP5', 'LGA4710'], price: 14500, u: 2 },
  { id: 'ptah-r4', name: 'Ptah R4 · 4U 8-GPU', form: '4U rack', sockets: 2, gpuUnits: 16, bays: 8, m2: 2, psu: { count: 6, watt: 3200, label: '6 × 3200 W (3+3 redundant)' }, platforms: ['SP5', 'LGA4710', 'LGA7529'], price: 32000, u: 4 },
];

// channels = memory channels per socket (1 DIMM per channel at full speed)
export const CPUS = [
  { id: 'epyc-9135', brand: 'AMD', name: 'AMD EPYC 9135', cores: 16, tdp: 200, platform: 'SP5', channels: 12, mem: 6400, price: 6900 },
  { id: 'epyc-9355', brand: 'AMD', name: 'AMD EPYC 9355', cores: 32, tdp: 280, platform: 'SP5', channels: 12, mem: 6400, price: 13900 },
  { id: 'epyc-9555', brand: 'AMD', name: 'AMD EPYC 9555', cores: 64, tdp: 360, platform: 'SP5', channels: 12, mem: 6400, price: 33500 },
  { id: 'epyc-9655', brand: 'AMD', name: 'AMD EPYC 9655', cores: 96, tdp: 400, platform: 'SP5', channels: 12, mem: 6400, price: 43000 },
  { id: 'epyc-9965', brand: 'AMD', name: 'AMD EPYC 9965', cores: 192, tdp: 500, platform: 'SP5', channels: 12, mem: 6400, price: 52000 },
  { id: 'xeon-6517p', brand: 'Intel', name: 'Intel Xeon 6517P', cores: 16, tdp: 190, platform: 'LGA4710', channels: 8, mem: 6400, price: 6200 },
  { id: 'xeon-6747p', brand: 'Intel', name: 'Intel Xeon 6747P', cores: 48, tdp: 330, platform: 'LGA4710', channels: 8, mem: 6400, price: 22500 },
  { id: 'xeon-6787p', brand: 'Intel', name: 'Intel Xeon 6787P', cores: 86, tdp: 350, platform: 'LGA4710', channels: 8, mem: 6400, price: 36500 },
  { id: 'xeon-6980p', brand: 'Intel', name: 'Intel Xeon 6980P', cores: 128, tdp: 500, platform: 'LGA7529', channels: 12, mem: 6400, price: 64000 },
];

export const DIMMS = [
  { id: 'rdimm-32', name: '32 GB DDR5-6400 ECC RDIMM', gb: 32, watt: 6, price: 780 },
  { id: 'rdimm-64', name: '64 GB DDR5-6400 ECC RDIMM', gb: 64, watt: 8, price: 1450 },
  { id: 'rdimm-96', name: '96 GB DDR5-6400 ECC RDIMM', gb: 96, watt: 10, price: 2350 },
  { id: 'rdimm-128', name: '128 GB DDR5-6400 ECC RDIMM', gb: 128, watt: 12, price: 3600 },
];

// units: slot units used (2 = dual-width full-height card)
export const GPUS = [
  { id: 'none', name: 'No GPU (CPU server)', vram: 0, watt: 0, units: 0, price: 0 },
  { id: 'l4', name: 'NVIDIA L4 24 GB', vram: 24, watt: 72, units: 1, price: 9800 },
  { id: 'l40s', name: 'NVIDIA L40S 48 GB', vram: 48, watt: 350, units: 2, price: 33000 },
  { id: 'rtx-pro-6000-se', name: 'NVIDIA RTX PRO 6000 Blackwell Server Edition 96 GB', vram: 96, watt: 600, units: 2, price: 36999 },
  { id: 'h200-nvl', name: 'NVIDIA H200 NVL 141 GB', vram: 141, watt: 600, units: 2, price: 125000 },
];

export const DRIVES = [
  { id: 'none', name: 'No data drives', tb: 0, watt: 0, price: 0 },
  { id: 'pm9a3-3.84', name: 'Samsung PM9A3 3.84 TB U.2 NVMe (PCIe 4.0)', tb: 3.84, watt: 13, price: 2100 },
  { id: 'pm9a3-7.68', name: 'Samsung PM9A3 7.68 TB U.2 NVMe (PCIe 4.0)', tb: 7.68, watt: 14, price: 3900 },
  { id: 'dc3000me-7.68', name: 'Kingston DC3000ME 7.68 TB U.2 NVMe (PCIe 5.0)', tb: 7.68, watt: 24, price: 4600 },
  { id: 'pm9a3-15.36', name: 'Samsung PM9A3 15.36 TB U.2 NVMe (PCIe 4.0)', tb: 15.36, watt: 14, price: 7600 },
];

export const NICS = [
  { id: 'onboard', name: 'Onboard 2 × 10 GbE', watt: 0, price: 0 },
  { id: 'e810-100', name: 'Intel E810 2 × 100 GbE', watt: 25, price: 3200 },
  { id: 'cx7-400', name: 'NVIDIA ConnectX-7 400 Gb/s (InfiniBand / Ethernet)', watt: 25, price: 9900 },
];

export const SUPPORT = [
  { id: '3y-nbd', name: '3 years next-business-day on site', price: 0 },
  { id: '5y-nbd', name: '5 years next-business-day on site', price: 4500 },
  { id: '5y-4h', name: '5 years 4-hour on site', price: 11500 },
];

export const DEFAULT = { os: 'ubuntu-2404', chassis: 'ptah-r4', cpu: 'epyc-9355', sockets: 2, dimm: 'rdimm-64', dimms: 24, gpu: 'rtx-pro-6000-se', gpus: 4, drive: 'pm9a3-7.68', drives: 4, nic: 'cx7-400', support: '3y-nbd' };
export const PRESETS = {
  inference: ['AI inference node', { chassis: 'ptah-r2', cpu: 'epyc-9355', sockets: 1, dimm: 'rdimm-64', dimms: 12, gpu: 'l40s', gpus: 2, drive: 'pm9a3-7.68', drives: 2, nic: 'e810-100', support: '3y-nbd' }],
  training: ['8-GPU training server', { chassis: 'ptah-r4', cpu: 'epyc-9555', sockets: 2, dimm: 'rdimm-96', dimms: 24, gpu: 'rtx-pro-6000-se', gpus: 8, drive: 'dc3000me-7.68', drives: 8, nic: 'cx7-400', support: '5y-nbd' }],
  llm: ['Large-model server (H200)', { chassis: 'ptah-r4', cpu: 'epyc-9655', sockets: 2, dimm: 'rdimm-128', dimms: 24, gpu: 'h200-nvl', gpus: 4, drive: 'pm9a3-15.36', drives: 8, nic: 'cx7-400', support: '5y-4h' }],
  render: ['Render / VDI tower', { chassis: 'ptah-t4', cpu: 'xeon-6747p', sockets: 1, dimm: 'rdimm-64', dimms: 8, gpu: 'rtx-pro-6000-se', gpus: 4, drive: 'pm9a3-3.84', drives: 4, nic: 'e810-100', support: '3y-nbd' }],
};

export const find = (list, id) => list.find(x => x.id === id);

// Compatibility + power. errors block the quote; warnings explain trade-offs.
export function check(c) {
  const ch = find(CHASSIS, c.chassis), cpu = find(CPUS, c.cpu), dimm = find(DIMMS, c.dimm), gpu = find(GPUS, c.gpu), drive = find(DRIVES, c.drive), nic = find(NICS, c.nic);
  const errors = [], warnings = [];
  if (!ch.platforms.includes(cpu.platform)) errors.push({ k: 'cpu', msg: `${cpu.name} uses the ${cpu.platform} platform; the ${ch.name} takes ${ch.platforms.join(' or ')} boards.` });
  if (c.sockets > ch.sockets) errors.push({ k: 'cpu', msg: `The ${ch.name} has ${ch.sockets} CPU socket${ch.sockets > 1 ? 's' : ''}.` });
  if ((dimm.kind || 'rdimm') !== (ch.mem || 'rdimm')) errors.push({ k: 'mem', msg: `The ${ch.name} takes ${ch.mem === 'udimm' ? 'desktop DDR5 (UDIMM)' : 'ECC registered DDR5 (RDIMM)'} memory.` });
  const slots = ch.slots || cpu.channels * c.sockets;
  if (c.dimms > slots) errors.push({ k: 'mem', msg: ch.slots ? `The ${ch.name} has ${slots} memory slots.` : `${c.dimms} DIMMs is more than the ${slots} channels available (${cpu.channels} per CPU × ${c.sockets}).` });
  else if (c.dimms % c.sockets) errors.push({ k: 'mem', msg: `Use the same number of DIMMs per CPU (a multiple of ${c.sockets}).` });
  else if (c.dimms < Math.min(slots, cpu.channels * c.sockets)) warnings.push({ k: 'mem', msg: `${c.dimms} of ${cpu.channels * c.sockets} memory channels filled — fill every channel for full memory bandwidth.` });
  const units = gpu.units * c.gpus;
  if (units > ch.gpuUnits) errors.push({ k: 'gpu', msg: `${c.gpus} × ${gpu.name} needs ${units} slot units; the ${ch.name} has ${ch.gpuUnits}.` });
  if (c.drives > ch.bays) errors.push({ k: 'storage', msg: `The ${ch.name} has ${ch.bays} drive bays.` });
  const load = Math.round(cpu.tdp * c.sockets + dimm.watt * c.dimms + gpu.watt * c.gpus + drive.watt * c.drives + nic.watt + 250);
  const redundant = ch.psu.watt * (ch.psu.redundant ?? ch.psu.count / 2);
  if (load > redundant) errors.push({ k: 'psu', msg: `Estimated load ${load} W exceeds the redundant power budget (${redundant} W with ${ch.psu.label}).` });
  else if (load > redundant * .85) warnings.push({ k: 'psu', msg: `Estimated load ${load} W is above 85 % of the redundant budget (${redundant} W) — fine, but little headroom.` });
  if (gpu.id === 'h200-nvl' && c.gpus % 2) warnings.push({ k: 'gpu', msg: 'H200 NVL is usually deployed in pairs or fours with NVLink bridges — an odd count loses the bridge.' });
  if (c.gpus === 0 && gpu.id !== 'none') warnings.push({ k: 'gpu', msg: 'GPU quantity is 0.' });
  return { errors, warnings, load, redundant, memGB: dimm.gb * c.dimms, vram: gpu.vram * c.gpus, tb: +(drive.tb * c.drives).toFixed(2), cores: cpu.cores * c.sockets };
}

export function price(c) {
  const ch = find(CHASSIS, c.chassis), cpu = find(CPUS, c.cpu), dimm = find(DIMMS, c.dimm), gpu = find(GPUS, c.gpu), drive = find(DRIVES, c.drive), nic = find(NICS, c.nic), sup = find(SUPPORT, c.support);
  const lines = [
    [ch.name, 1, ch.price], [cpu.name, c.sockets, cpu.price], [dimm.name, c.dimms, dimm.price], [gpu.name, gpu.id === 'none' ? 0 : c.gpus, gpu.price],
    [drive.name, drive.id === 'none' ? 0 : c.drives, drive.price], ['Boot: 2 × 960 GB M.2 NVMe (RAID 1)', 1, 1200], [nic.name, 1, nic.price], [sup.name, 1, sup.price],
    ['Assembly, burn-in and OS install', 1, 2500],
  ].filter(([, q]) => q > 0);
  // the operating system (ak_servers.py OS_LIST): Linux is included; Windows Server is licensed for every core, 16 at least
  const os = osOf(c);
  if (os.id !== 'none') lines.push(os.per16 ? [`${os.name} (${licCores(c)} cores)`, 1, Math.round(os.per16 * licCores(c) / 16 * 100) / 100] : [os.name, 1, 0, 'incl']);
  // a server priced by its GPUs (ak_servers.py: GPUs × price + 50 %, never below its parts): on its chassis with its GPU, the parts it
  // ships with that have no price of their own are included, and what the parts don't cover is one line, so the preset
  // adds up to the owner's price and any change moves it by that part's price
  const base = AKR.models.find(m => m.pkg != null && m.cfg.chassis === c.chassis && m.cfg.gpu === c.gpu);
  if (base) {
    const mine = { [ch.name]: 1, [gpu.name]: 1, [cpu.name]: c.cpu === base.cfg.cpu, [dimm.name]: c.dimm === base.cfg.dimm, [drive.name]: c.drive === base.cfg.drive };
    for (const l of lines) if (l[2] == null && mine[l[0]]) { l[2] = 0; l[3] = 'incl'; }
    lines.push([PKG_NAME, 1, base.pkg]);
  }
  const quote = lines.some(([, , p]) => p == null);
  return { lines, total: quote ? null : lines.reduce((s, [, q, p]) => s + q * p, 0), quote };
}
export const PKG_NAME = 'Rack integration, burn-in validation and deployment';
export const OS = AKR.os || [{ id: 'ubuntu-2404', name: 'Ubuntu Server 24.04 LTS', note: ['', ''], price: 0 }];
export const osOf = c => find(OS, c.os) || OS[0];
// Windows Server licensing: every physical core, at least 8 per processor and 16 per server, in packs of two
export const licCores = c => { const cpu = find(CPUS, c.cpu); const n = Math.max(16, 8 * c.sockets, (cpu?.cores || 0) * c.sockets); return n + (n % 2); };

// ── GILTRO AK R servers (ak-servers-data.js) ─────────────────────────────────────────────────────────────────────
CHASSIS.push(...AKR.chassis); CPUS.push(...AKR.cpus); DIMMS.push(...AKR.dimms); GPUS.push(...AKR.gpus); DRIVES.push(...AKR.drives);
for (const list of [CHASSIS, CPUS, DIMMS, GPUS, DRIVES]) for (const x of list) if (AKR.set[x.id]) Object.assign(x, AKR.set[x.id]);
for (const x of CHASSIS) if (AKR.rename[x.id]) x.name = AKR.rename[x.id];
export const AKR_MODELS = AKR.models, AKR_FAMILIES = AKR.families, AKR_SYSTEMS = AKR.systems || [], AKR_LEAD = AKR.lead;
for (const m of AKR.models) PRESETS[m.id] = [m.name, { ...m.cfg }];
// the most GPUs a chassis takes of a card
export const maxGpus = (ch, gpu) => Math.max(1, Math.floor(ch.gpuUnits / Math.max(1, gpu.units || 1)));
