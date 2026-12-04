// The facts every server is filed by — its line, graphics card, how many, processor make, sockets and height — shared by
// the Servers menu (ui.js, owner 2026-11-29: "when i click server it should … show the related … as per what i have")
// and servers.html (servers.js), so a menu link never lists something the page cannot show. A configurator build reads
// its parts (server-parts.js); a maker's system carries its facts here, from the maker's page (tools/catalog/ak_servers.py).
import { CHASSIS, CPUS, GPUS, AKR_FAMILIES, find } from './server-parts.js?v=568f46d1bb';
export const SERVER_LINES = Object.keys(AKR_FAMILIES);   // the lines servers.html shows, in its order
import { tr } from './i18n.js?v=568f46d1bb';

const SYS = {
  'smc-sys-a21ge-nbrt-g1': { gpu: 'HGX B200', count: 8, cpu: 'Intel Xeon', sockets: 2, form: '10U' },
  'gb-g593-zd1-aax3': { gpu: 'HGX H200', count: 8, cpu: 'AMD EPYC', sockets: 2, form: '5U' },
  'smc-vera-rubin-nvl72': { gpu: 'NVIDIA Rubin', count: 72, cpu: 'NVIDIA Vera', sockets: 0, form: 'Rack' },
  'smc-vera-cpu-rack': { gpu: null, count: 0, cpu: 'NVIDIA Vera', sockets: 0, form: 'Rack' },
  'smc-ars-123gl-nrb-alc': { gpu: 'NVIDIA Rubin', count: 4, cpu: 'NVIDIA Vera', sockets: 2, form: '1U' },
};
export const gpuKey = name => name.replace(/^NVIDIA (GeForce )?/, '').replace(/ Blackwell.*| \d+ GB.*| NVL8.*|\s*\(.*$/, '').replace(/^HGX B300.*/, 'HGX B300').trim();
const cpuMake = name => (/EPYC/i.test(name) ? 'AMD EPYC' : /Threadripper/i.test(name) ? 'AMD Threadripper PRO' : /Xeon/i.test(name) ? 'Intel Xeon'
  : /Ryzen/i.test(name) ? 'AMD Ryzen' : /Core/i.test(name) ? 'Intel Core' : name);

/** { fam, gpu, count, cpu, sockets, form } for a server product (cat 'servers'); sockets 0 = rack-scale, many processors */
export function serverFacts(p) {
  if (!p) return null;
  if (SYS[p.id]) return { fam: p.series, ...SYS[p.id] };
  const c = p.srv; if (!c) return null;
  const ch = find(CHASSIS, c.chassis), gpu = find(GPUS, c.gpu), cpu = find(CPUS, c.cpu);
  const hgx = gpu?.id === 'hgx-b300';
  return { fam: p.series, gpu: hgx ? 'HGX B300' : gpuKey(gpu?.name || ''), count: hgx ? 8 : c.gpus, cpu: cpuMake(cpu?.name || ''), sockets: c.sockets || 1, form: `${ch?.u}U` };
}

// the order values are listed in, everywhere
export const GPU_ORDER = ['RTX 5090', 'RTX PRO 6000', 'L40S', 'H200 NVL', 'HGX H200', 'HGX B200', 'HGX B300', 'NVIDIA Rubin'];
export const CPU_ORDER = ['AMD EPYC', 'Intel Xeon', 'AMD Threadripper PRO', 'AMD Ryzen', 'Intel Core', 'NVIDIA Vera'];
export const FORM_ORDER = ['1U', '2U', '4U', '5U', '7U', '8U', '10U', 'Rack'];
export const formLabel = v => (v === 'Rack' ? tr('Rack-scale', 'على مستوى الرف') : v);
export const socketsLabel = n => (n === 1 ? tr('Single processor', 'معالج واحد') : tr('Two processors', 'معالجان'));
const ordered = (vals, order) => [...new Set(vals.filter(Boolean))].sort((a, b) => (order.indexOf(a) + 1 || 99) - (order.indexOf(b) + 1 || 99));

/** the values the line actually has, for each way in: { gpu: [...], cpu: [...], cpus: [1, 2], u: [...] } */
export function serverChoices(products) {
  const f = products.map(serverFacts).filter(Boolean);
  return {
    gpu: ordered(f.map(x => x.gpu), GPU_ORDER),
    cpu: ordered(f.map(x => x.cpu), CPU_ORDER),
    cpus: [1, 2].filter(n => f.some(x => x.sockets === n)),
    u: ordered(f.map(x => x.form), FORM_ORDER),
  };
}

/** does a server match the servers.html filter in this URL (?gpu= &cpu= &cpus= &u=)? */
export const SERVER_FILTERS = ['gpu', 'cpu', 'cpus', 'u'];
export function serverMatches(p, q) {
  const f = serverFacts(p); if (!f) return false;
  return (!q.gpu || f.gpu === q.gpu) && (!q.cpu || f.cpu === q.cpu) && (!q.cpus || String(f.sockets) === String(q.cpus)) && (!q.u || f.form === q.u);
}
