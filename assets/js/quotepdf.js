// A small PDF writer for the configurator's quotation (owner, 2026-11-30: "when he saves, it saves a paper for him like
// a quote PDF with the specs"). Written here so the shop loads nothing from outside: A4 pages, the Helvetica fonts every
// PDF reader has, text, lines, filled boxes and JPEG pictures. Text outside Latin-1 (Arabic, for instance) cannot be
// drawn with these fonts, so the quotation is laid out in English.

// Helvetica widths (1/1000 em) for ASCII 32–126; Helvetica-Bold is a little wider
const W = [278, 278, 355, 556, 556, 889, 667, 191, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556, 556, 556, 556, 556, 556,
  278, 278, 584, 584, 584, 556, 1015, 667, 667, 722, 722, 667, 611, 778, 722, 278, 500, 667, 556, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667,
  944, 667, 667, 611, 278, 278, 278, 469, 556, 333, 556, 556, 500, 556, 556, 278, 556, 556, 222, 222, 500, 222, 833, 556, 556, 556, 556, 333, 500,
  278, 556, 500, 722, 500, 500, 500, 334, 260, 334, 584];
// characters a PDF's standard encoding (WinAnsi) has outside Latin-1, and a few that become plain text
const WIN = { '€': 128, '‚': 130, '„': 132, '…': 133, '†': 134, '•': 149, '–': 150, '—': 151, '‘': 145, '’': 146, '“': 147, '”': 148, '™': 153 };
const PLAIN = { '≤': '<=', '≥': '>=', '→': '->', '←': '<-', '×': 'x', '\n': ' ', '\t': ' ' };

const charW = (ch, bold) => { const c = ch.charCodeAt(0); return (c >= 32 && c <= 126 ? W[c - 32] : 556) * (bold ? 1.06 : 1); };
const plain = s => [...String(s ?? '')].map(ch => PLAIN[ch] ?? ch).join('');
function enc(s) {
  let out = '';
  for (const ch of plain(s)) {
    const c = ch.codePointAt(0);
    if (ch === '(' || ch === ')' || ch === '\\') out += '\\' + ch;
    else if (c >= 32 && c < 127) out += ch;
    else { const w = WIN[ch] ?? (c >= 160 && c <= 255 ? c : null); out += w != null ? '\\' + w.toString(8).padStart(3, '0') : '?'; }
  }
  return out;
}
const hex = c => { const n = parseInt(String(c).replace('#', ''), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255].map(x => x.toFixed(3)).join(' '); };

export function createPDF() {
  const PW = 595.28, PH = 841.89, pages = [], images = [];
  let ops = null;
  const page = () => { ops = []; pages.push(ops); };
  page();
  const Y = y => (PH - y).toFixed(2);
  const doc = {
    PW, PH,
    width(s, size = 10, bold = false) { return [...plain(s)].reduce((a, ch) => a + charW(ch, bold), 0) * size / 1000; },
    // break text into lines no wider than w
    wrap(s, w, size = 10, bold = false) {
      const out = []; let line = '';
      for (const word of plain(s).split(/\s+/).filter(Boolean)) {
        const t = line ? `${line} ${word}` : word;
        if (doc.width(t, size, bold) <= w || !line) line = t; else { out.push(line); line = word; }
      }
      if (line) out.push(line);
      return out.length ? out : [''];
    },
    text(x, y, s, { size = 10, bold = false, color = '#111111', align = 'left' } = {}) {
      const w = doc.width(s, size, bold), x0 = align === 'right' ? x - w : align === 'center' ? x - w / 2 : x;
      ops.push(`BT ${hex(color)} rg /${bold ? 'F2' : 'F1'} ${size} Tf ${x0.toFixed(2)} ${Y(y)} Td (${enc(s)}) Tj ET`);
    },
    rect(x, y, w, h, { fill = null, stroke = null, lw = .6 } = {}) {
      if (fill) ops.push(`${hex(fill)} rg ${x.toFixed(2)} ${Y(y + h)} ${w.toFixed(2)} ${h.toFixed(2)} re f`);
      if (stroke) ops.push(`${lw} w ${hex(stroke)} RG ${x.toFixed(2)} ${Y(y + h)} ${w.toFixed(2)} ${h.toFixed(2)} re S`);
    },
    line(x1, y1, x2, y2, { color = '#dddddd', lw = .6 } = {}) { ops.push(`${lw} w ${hex(color)} RG ${x1.toFixed(2)} ${Y(y1)} m ${x2.toFixed(2)} ${Y(y2)} l S`); },
    // a JPEG data URL drawn into the box (x, y, w, h), keeping its proportions
    image(dataUrl, pxW, pxH, x, y, w, h) {
      const m = /^data:image\/jpeg;base64,(.+)$/.exec(dataUrl || ''); if (!m) return;
      const bin = atob(m[1]), k = Math.min(w / pxW, h / pxH), dw = pxW * k, dh = pxH * k;
      images.push({ bin, w: pxW, h: pxH });
      ops.push(`q ${dw.toFixed(2)} 0 0 ${dh.toFixed(2)} ${(x + (w - dw) / 2).toFixed(2)} ${Y(y + (h + dh) / 2)} cm /Im${images.length} Do Q`);
    },
    addPage: page,
    pageCount: () => pages.length,
    bytes() {
      const objs = [];   // each a binary string; object n is objs[n - 1]
      const add = s => { objs.push(s); return objs.length; };
      const catalog = add(''), pagesId = add(''), f1 = add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
      const f2 = add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
      const imgIds = images.map(im => add(`<< /Type /XObject /Subtype /Image /Width ${im.w} /Height ${im.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${im.bin.length} >>\nstream\n${im.bin}\nendstream`));
      const xo = imgIds.length ? `/XObject << ${imgIds.map((id, i) => `/Im${i + 1} ${id} 0 R`).join(' ')} >>` : '';
      const pageIds = pages.map(p => {
        const body = p.join('\n'), cid = add(`<< /Length ${body.length} >>\nstream\n${body}\nendstream`);
        return add(`<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${PW} ${PH}] /Resources << /Font << /F1 ${f1} 0 R /F2 ${f2} 0 R >> ${xo} >> /Contents ${cid} 0 R >>`);
      });
      objs[catalog - 1] = `<< /Type /Catalog /Pages ${pagesId} 0 R >>`;
      objs[pagesId - 1] = `<< /Type /Pages /Kids [${pageIds.map(id => `${id} 0 R`).join(' ')}] /Count ${pageIds.length} >>`;
      let out = '%PDF-1.4\n%\xE2\xE3\xCF\xD3\n'; const offs = [];
      objs.forEach((o, i) => { offs.push(out.length); out += `${i + 1} 0 obj\n${o}\nendobj\n`; });
      const xref = out.length;
      out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n${offs.map(o => `${String(o).padStart(10, '0')} 00000 n \n`).join('')}`;
      out += `trailer\n<< /Size ${objs.length + 1} /Root ${catalog} 0 R >>\nstartxref\n${xref}\n%%EOF`;
      const u8 = new Uint8Array(out.length); for (let i = 0; i < out.length; i++) u8[i] = out.charCodeAt(i) & 255;
      return u8;
    },
    save(filename) {
      const url = URL.createObjectURL(new Blob([doc.bytes()], { type: 'application/pdf' }));
      const a = document.createElement('a'); a.href = url; a.download = filename; document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
    },
  };
  return doc;
}
