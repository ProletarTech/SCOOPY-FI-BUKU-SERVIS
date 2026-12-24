// Pembangkit halaman part statis (suku-cadang/) + gambar exploded (img/ex/).
// Jalankan dari mana saja: node tools/generate-parts-pages.cjs
// Sumber data: Scoopy_K16R_Technical_Database_v3.json dan const K16PLATES di index.html.
const fs = require('fs');
const path = require('path');
const R = path.resolve(__dirname, '..');
const S = 'https://proletartech.github.io/SCOOPY-FI-BUKU-SERVIS';
const CAT_PDF = 'Katalog-Suku-Cadang-Honda-Scoopy-eSP-K16.pdf';

const db = JSON.parse(fs.readFileSync(path.join(R, 'Scoopy_K16R_Technical_Database_v3.json'), 'utf8'));
const entries = db.catalog.entries;
const blocks = db.catalog.blocks;
const blockCodes = Object.keys(blocks);

/* ---------- 1. cabut 46 pelat exploded dari app -> img/ex/<kode>.jpg ---------- */
const app = fs.readFileSync(path.join(R, 'index.html'), 'utf8');
const a = app.indexOf('const K16PLATES = {');
if (a < 0) throw new Error('K16PLATES tidak ditemukan');
const b = app.indexOf('};', a) + 2;
const plates = {};
for (const m of app.slice(a, b).matchAll(/"([A-Z0-9-]+)":"data:image\/jpeg;base64,([A-Za-z0-9+/=]+)"/g)) {
  plates[m[1]] = Buffer.from(m[2], 'base64');
}
fs.mkdirSync(path.join(R, 'img', 'ex'), { recursive: true });
let exBytes = 0;
for (const code of blockCodes) {
  if (!plates[code]) { console.log('  !! pelat hilang:', code); continue; }
  fs.writeFileSync(path.join(R, 'img', 'ex', code.toLowerCase() + '.jpg'), plates[code]);
  exBytes += plates[code].length;
}

/* ---------- 2. label Indonesia per blok (terjematan judul katalog) ---------- */
const AREA = {
  'E-1': 'Shroud & tutup kipas', 'E-2': 'Cylinder head cover', 'E-3': 'Cylinder head',
  'E-4': 'Camshaft & klep', 'E-5': 'Rantai kamrat & tensioner', 'E-6': 'Blok silinder',
  'E-10': 'ACG starter', 'E-11': 'Pompa oli', 'E-13-1': 'Crankcase kiri (cover)',
  'E-16': 'Drive face (pulley depan)', 'E-17': 'Driven face (pulley belakang)',
  'E-17-10': 'Transmisi otomatis / CVT', 'E-19-10': 'Crankcase kanan', 'E-19-21': 'Crankcase kiri',
  'E-20': 'Kruk as & piston', 'E-22-1': 'Throttle body',
  'F-1': 'Lampu depan', 'F-2': 'Speedometer & panel', 'F-4-1': 'Handle, tuas, sakelar & kabel',
  'F-5': 'Master rem depan', 'F-9': 'Setang / handle pipe', 'F-10': 'Steering stem',
  'F-11': 'Fender depan', 'F-12': 'Cover depan (body depan)', 'F-14': 'Lantai step',
  'F-15': 'Body cover', 'F-17': 'Shock depan (front fork)', 'F-18': 'Kaliper rem depan',
  'F-20-20': 'Roda depan', 'F-22-10': 'Roda belakang', 'F-24': 'Jok & dudukan',
  'F-26': 'Tangki bensin', 'F-28': 'Air cleaner / filter udara', 'F-30': 'Muffler knalpot',
  'F-35': 'Standar & pijakan boncenger', 'F-36': 'Shock belakang (rear cushion)',
  'F-37': 'Lampu sein', 'F-38': 'Lampu belakang', 'F-39': 'Fender belakang',
  'F-40-1': 'Aki / baterai', 'F-41-2': 'Wire harness', 'F-42': 'Rangka (frame body)',
  'F-46': 'Perlengkapan bengkel', 'F-47': 'Stiker peringatan', 'F-48-3': 'Stiker mark (4)',
  'F-48-4': 'Stiker mark (5)',
};

/* ---------- 3. glosarium istilah pemilik -> pola nama katalog ----------
   Pola sengaja di-anchor ke awal nama (mis. "^PAD SET") supaya yang muncul part-nya,
   bukan per/sekrup/baut yang cuma kebetulan menyebut part itu. Semua pola dicek
   cocok dengan isi katalog sebelum dipakai. */
const GLOSS = [
  ['kampas rem depan', /^PAD SET, FR\. BRAKE/],
  ['kampas rem belakang', /^SHOE SET, BRAKE/],
  ['v-belt CVT', /^BELT, DRIVE/],
  ['roller & weight CVT', /^ROLLER SET, WEIGHT|^WEIGHT SET, CLUTCH/],
  ['kopling sentrifugal (outer)', /^OUTER COMP\., CLUTCH/],
  ['pegas kopling', /^SPRING, CLUTCH/],
  ['saringan oli (kasa)', /^SCREEN, OIL FILTER/],
  ['saringan udara', /^ELEMENT COMP\., AIR CLEANER/],
  ['busi', /^PLUG, SPARK/],
  ['rantai kamrat', /^CHAIN, CAM/],
  ['sprocket kamrat', /^SPROCKET, CAM/],
  ['tensioner rantai kamrat', /^TENSIONER, CAM CHAIN/],
  ['guide rantai kamrat', /^GUIDE, CAM CHAIN/],
  ['klep masuk & buang', /^VALVE, IN|^VALVE, EX/],
  ['pegas klep', /^SPRING, VALVE/],
  ['guide klep', /^GUIDE, VALVE/],
  ['piston', /^PISTON\(/],
  ['ring piston', /^RING SET, PISTON/],
  ['paking kepala silinder', /^GASKET, CYLINDER HEAD/],
  ['paking head cover', /^GASKET, HEAD COVER/],
  ['pompa oli', /^PUMP ASSY\., OIL/],
  ['pompa bensin', /^PUMP UNIT, FUEL/],
  ['injektor', /^INJECTOR ASSY/],
  ['throttle body', /^THROTTLE BODY ASSY/],
  ['kabel gas', /^CABLE COMP\. [AB], THROTTLE/],
  ['tangki bensin', /^TANK COMP\., FUEL/],
  ['knalpot', /^MUFFLER COMP/],
  ['shock breaker belakang', /^CUSHION ASSY\., RR\./],
  ['shock breaker depan', /^FORK ASSY\., R\. FR\./],
  ['aki / baterai', /^BATTERY\(/],
  ['spion', /^MIRROR ASSY/],
  ['klakson', /^HORN COMP/],
  ['relay power', /^RELAY.*POWER/],
  ['relay sein', /^RELAY COMP\., WINKER/],
  ['sekring', /^FUSE, MINI/],
  ['rectifier (pengisi aki)', /^RECTIFIER ASSY/],
  ['sensor oksigen', /^SENSOR, OXYGEN/],
  ['sensor suhu oli', /^SENSOR ASSY\., THERMOSTAT OIL/],
  ['speedometer', /^SPEEDOMETER ASSY/],
  ['kabel speedometer', /^CABLE COMP\., SPEEDOMETER/],
  ['jok', /^SEAT COMP\., DOUBLE/],
  ['kabel kunci jok', /^CABLE COMP\., SEAT LOCK/],
  ['handle grip', /^GRIP COMP\., THROTTLE|^GRIP, L\. HANDLE/],
  ['spakbor depan', /^FENDER, FR\./],
  ['standar utama', /^STAND COMP\., MAIN/],
  ['wire harness utama', /^HARNESS ASSY\., WIRE/],
  ['kipas pendingin', /^FAN COMP\., COOLING/],
  ['laher / bearing roda', /^BEARING COMP\./],
  ['oil seal', /^OIL SEAL,/],
  ['bushing engine hanger', /^BUSH, ENGINE HANGER/],
  ['baut drain oli', /^BOLT, DRAIN PLUG/],
];
const byBlock = {};
for (const x of entries) (byBlock[x.b] = byBlock[x.b] || []).push(x);
for (const k in byBlock) byBlock[k].sort((p, q) => (+p.r || 0) - (+q.r || 0));
const nz = (p) => p.replace(/-/g, '').toUpperCase();
function jpegSize(buf) {
  let i = 2;
  while (i < buf.length) {
    if (buf[i] !== 0xFF) { i++; continue; }
    const m = buf[i + 1];
    if (m >= 0xC0 && m <= 0xCF && m !== 0xC4 && m !== 0xC8 && m !== 0xCC) {
      return { h: buf.readUInt16BE(i + 5), w: buf.readUInt16BE(i + 7) };
    }
    i += 2 + buf.readUInt16BE(i + 2);
  }
  return { w: 900, h: 650 };
}
const DIM = {};
for (const c of blockCodes) DIM[c] = jpegSize(plates[c]);
const photoSet = new Set(fs.readdirSync(path.join(R, 'img', 'pn')).map(f => f.replace(/\.jpg$/i, '').toUpperCase()));
const hasPhoto = (p) => photoSet.has(nz(p));

/* ---------- 4. gaya bersama ---------- */
const CSS = `:root{--paper:#E7E5DE;--paper-2:#F1EFE9;--paper-3:#FBFAF7;--ink:#16191A;--ink-2:#3B423F;--ink-3:#6E7878;--rule:#C9C5B9;--rule-2:#DAD6CB;--red:#B23528;--steel:#5B6C75;--sage:#718A66;--sage-d:#33502F;--char:#232428;
--f-display:"Bahnschrift SemiCondensed","Bahnschrift","DIN Alternate","Arial Narrow",sans-serif;
--f-body:"Segoe UI Variable Text","Segoe UI",Roboto,"Noto Sans",sans-serif;--f-mono:"Cascadia Mono","Consolas",ui-monospace,monospace}
*{box-sizing:border-box}body{margin:0;background:var(--paper);color:var(--ink);font:15px/1.55 var(--f-body);background-image:repeating-linear-gradient(0deg,rgba(0,0,0,.014) 0 1px,transparent 1px 3px)}
.wrap{max-width:1000px;margin:auto;padding:0 clamp(14px,4vw,28px)}
a{color:var(--red)}
.mast{border-top:6px solid var(--red);background:var(--paper-3);border-bottom:1px solid var(--rule);padding:18px 0 16px}
.pt-brand{display:inline-flex;align-items:center;gap:11px;text-decoration:none;margin-bottom:12px}
.pt-brand img{width:38px;height:38px;border-radius:8px;display:block;box-shadow:2px 2px 0 rgba(22,25,26,.25)}
.pt-word{font-family:var(--f-display);font-weight:700;font-size:19px;letter-spacing:.15em;text-transform:uppercase;line-height:1;color:var(--sage-d)}
.pt-word em{font-style:normal;color:var(--sage);margin-left:.16em}
.crumb{font:700 10.5px/1.4 var(--f-mono);letter-spacing:.14em;text-transform:uppercase;color:var(--ink-3)}
.crumb a{color:var(--steel);text-decoration:none}.crumb a:hover{color:var(--red)}
h1{font-family:var(--f-display);font-size:clamp(25px,5vw,40px);line-height:1.04;letter-spacing:.01em;text-transform:uppercase;margin:8px 0 4px}
.sub{color:var(--ink-2);max-width:66ch;margin:0;font-size:14.5px}
main{padding:24px 0 10px}
h2{font:700 11px/1 var(--f-mono);letter-spacing:.18em;text-transform:uppercase;color:var(--ink-3);margin:26px 0 12px;padding-bottom:7px;border-bottom:1px solid var(--rule)}
table{width:100%;border-collapse:collapse;background:var(--paper-3);border:1px solid var(--rule);font-size:14px}
th{font:700 10px/1.3 var(--f-mono);letter-spacing:.1em;text-transform:uppercase;color:var(--ink-3);text-align:left;padding:9px 10px;border-bottom:1px solid var(--rule);background:var(--paper-2)}
td{padding:9px 10px;border-bottom:1px solid var(--rule-2);vertical-align:top}
tr:last-child td{border-bottom:0}
tbody tr:hover{background:var(--paper-2)}
.pn{font:600 13.5px/1.4 var(--f-mono);color:var(--ink);white-space:nowrap}
.pn a{color:var(--ink);text-decoration:none;border-bottom:1px solid var(--rule)}
.pn a:hover{color:var(--red);border-bottom-color:var(--red)}
.id{color:var(--ink-2);font-size:13px}
.num{text-align:right;font:12.5px/1.4 var(--f-mono);color:var(--ink-3);white-space:nowrap}
.ctl{text-align:center;font:700 11px/1 var(--f-mono);color:var(--steel)}
figure{margin:0 0 18px;background:var(--paper-3);border:1px solid var(--rule);padding:12px}
figure img{width:100%;height:auto;display:block}
figcaption{font:12px/1.5 var(--f-mono);color:var(--ink-3);margin-top:8px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:10px}
.blk{display:flex;gap:10px;align-items:flex-start;text-decoration:none;color:inherit;background:var(--paper-3);border:1px solid var(--rule);border-left:4px solid var(--steel);padding:11px 12px}
.blk:hover{border-left-color:var(--red);box-shadow:0 4px 14px rgba(0,0,0,.08)}
.blk img{width:64px;height:48px;object-fit:contain;background:#fff;border:1px solid var(--rule-2);flex:none}
.blk b{display:block;font-family:var(--f-display);font-size:16px;letter-spacing:.01em;text-transform:uppercase;line-height:1.15}
.blk span{display:block;font:11px/1.4 var(--f-mono);color:var(--ink-3);margin-top:3px}
.blk .cd{color:var(--steel);font:700 10px/1 var(--f-mono);letter-spacing:.1em}
.note{background:var(--paper-2);border:1px solid var(--rule);padding:13px 15px;color:var(--ink-2);font-size:13.5px}
.note b{color:var(--ink)}
.gloss{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:8px}
.gloss div{background:var(--paper-3);border:1px solid var(--rule);padding:9px 11px;font-size:13.5px}
.gloss b{font-family:var(--f-display);font-size:15px;letter-spacing:.01em;text-transform:uppercase;color:var(--sage-d)}
.gloss .l{font:12px/1.6 var(--f-mono);color:var(--ink-3)}
footer{border-top:1px solid var(--rule);margin-top:30px;padding:16px 0 32px;color:var(--ink-3);font-size:12.5px}
footer a{color:var(--steel)}
.pager{display:flex;flex-wrap:wrap;gap:6px;margin:16px 0;font:700 11px/1 var(--f-mono);letter-spacing:.06em}
.pager a{padding:7px 9px;border:1px solid var(--rule);background:var(--paper-3);color:var(--steel);text-decoration:none}
.pager a:hover{border-color:var(--red);color:var(--red)}
.pager a[aria-current]{border-color:var(--red);color:var(--red)}
@media(max-width:640px){table{font-size:13px}td,th{padding:7px 7px}.hide-s{display:none}}
@media print{.mast,.pager,footer{display:none}}`;

const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function head({ title, desc, canon, ld, type = 'website' }) {
  return `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="robots" content="index,follow,max-image-preview:large">
<link rel="canonical" href="${canon}">
<link rel="icon" type="image/png" sizes="64x64" href="../assets/favicon.png">
<link rel="apple-touch-icon" href="../assets/apple-touch-icon.png">
<meta property="og:type" content="${type}">
<meta property="og:locale" content="id_ID">
<meta property="og:site_name" content="ProletarTech · Scoopy Garage 199X">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${canon}">
<meta property="og:image" content="${S}/assets/og-cover.png">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#232428">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
<style>${CSS}</style>
</head>`;
}

const MAST = (crumb, h1, sub) => `<div class="mast">
  <div class="wrap">
    <a class="pt-brand" href="../index.html" title="ProletarTech — buku servis Scoopy FI">
      <img src="../assets/logo-tile.png" alt="Logo ProletarTech" width="38" height="38">
      <span class="pt-word">Proletar<em>Tech</em></span>
    </a>
    <div class="crumb">${crumb}</div>
    <h1>${h1}</h1>
    <p class="sub">${sub}</p>
  </div>
</div>`;

const FOOT = `<footer>
  <div class="wrap">
    <b>ProletarTech</b> — alat bengkel buatan sendiri, jalan offline, tanpa akun dan tanpa tebusan.<br>
    Halaman ini HTML murni tanpa JavaScript: nomor part, nama, dan jumlah diambil dari berkas basis data
    yang sama dengan aplikasinya. Kembali ke <a href="../index.html">buku servis lengkap</a> ·
    <a href="./">daftar blok katalog</a> · <a href="../versi.html">semua versi</a><br>
    Honda, Scoopy, dan eSP adalah merek dagang PT Astra Honda Motor. Nomor part dan nama katalog adalah materi rujukan milik AHM.
  </div>
</footer>`;

/* ---------- 5. halaman per blok ---------- */
function blockPage(code, prev, next) {
  const bl = blocks[code];
  const list = byBlock[code] || [];
  const area = AREA[code] || bl.title;
  const slug = code.toLowerCase();
  const canon = `${S}/suku-cadang/${slug}.html`;
  const title = `Nomor Part Scoopy FI 2015 — ${area} (${bl.title}) · Blok ${code}`;
  const desc = `Daftar ${list.length} nomor part Honda Scoopy FI 2015 (K16R) untuk ${area.toLowerCase()} ` +
    `— blok ${code} "${bl.title}" dari Katalog Suku Cadang Scoopy eSP K16 2015 (TG), ` +
    `dilengkapi gambar exploded view, jumlah per unit, dan halaman katalog.`;
  const ld = {
    '@context': 'https://schema.org', '@type': 'ItemPage', name: title, url: canon,
    inLanguage: 'id', isPartOf: { '@type': 'WebSite', name: 'ProletarTech Scoopy Garage 199X', url: S + '/' },
    about: { '@type': 'ProductModel', name: 'Honda Scoopy FI 2015 (K16R)', isVariantOf: { '@type': 'Product', brand: 'Honda', name: 'Scoopy FI 2015' } },
    breadcrumb: { '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Buku servis', item: S + '/' },
      { '@type': 'ListItem', position: 2, name: 'Suku cadang', item: S + '/suku-cadang/' },
      { '@type': 'ListItem', position: 3, name: area, item: canon }] },
    mainEntity: { '@type': 'ItemList', name: `${bl.title} — Scoopy FI 2015`, numberOfItems: list.length,
      itemListElement: list.map((x, i) => ({ '@type': 'ListItem', position: i + 1, item: {
        '@type': 'Product', name: x.n, sku: x.p, mpn: x.p,
        brand: { '@type': 'Brand', name: 'Honda' },
        ...(hasPhoto(x.p) ? { image: `${S}/img/pn/${nz(x.p)}.jpg` } : {}) } })) }
  };
  const rows = list.map((x) => {
    const g = GLOSS.map(([id, re]) => re.test(x.n) ? id : null).filter(Boolean);
    return `      <tr id="${esc(x.p)}">
        <td class="pn"><a href="#${esc(x.p)}">${esc(x.p)}</a></td>
        <td>${esc(x.n)}${g.length ? `<div class="id">${esc(g.join(' · '))}</div>` : ''}${x.w ? `<div class="id">Catatan: ${esc(x.w)}</div>` : ''}</td>
        <td class="num hide-s">${esc(x.r || '')}</td>
        <td class="num">${esc(x.q || '')}</td>
        <td class="num"><a href="../${CAT_PDF}#page=${x.pg}">${x.pg}</a></td>
        <td class="ctl">${hasPhoto(x.p) ? `<a href="../img/pn/${nz(x.p)}.jpg">foto</a>` : '—'}</td>
      </tr>`;
  }).join('\n');

  const crumb = `<a href="../index.html">Buku servis</a> › <a href="./">Suku cadang</a> › ${esc(code)}`;
  return head({ title, desc, canon, ld }) + `
<body>
${MAST(crumb, esc(area), `Blok <b>${esc(code)}</b> — <b>${esc(bl.title)}</b> dalam Katalog Suku Cadang Honda Scoopy eSP K16 (2015 TG), ` +
  `halaman ${bl.pages.join(' &amp; ')}. ${list.length} nomor part. Mesin K44, rangka K16R, ISS.`)}
<main>
  <div class="wrap">
    <figure>
      <img src="../img/ex/${slug}.jpg" width="${DIM[code].w}" height="${DIM[code].h}" loading="lazy"
           alt="Gambar exploded view ${esc(area)} (${esc(bl.title)}) Honda Scoopy FI 2015 blok ${esc(code)}">
      <figcaption>Exploded view ${esc(bl.title)} — nomor pada gambar sama dengan kolom "Ref" di bawah.</figcaption>
    </figure>
    <table>
      <thead><tr><th>Nomor part</th><th>Nama di katalog</th><th class="hide-s">Ref</th><th>Qty</th><th>Hal. katalog</th><th>Foto</th></tr></thead>
      <tbody>
${rows}
      </tbody>
    </table>
    <div class="pager">
      ${prev ? `<a href="./${prev.toLowerCase()}.html">&larr; ${esc(AREA[prev] || prev)}</a>` : '<a href="./">&larr; Semua blok</a>'}
      ${next ? `<a href="./${next.toLowerCase()}.html">${esc(AREA[next] || next)} &rarr;</a>` : '<a href="./nomor-part.html">Semua nomor part &rarr;</a>'}
    </div>
    <p class="note"><b>Sumber:</b> seluruh nomor, nama, dan jumlah per unit dikutip dari Katalog Suku Cadang
    Honda Scoopy eSP K16 (2015 TG) blok ${esc(code)}, halaman ${bl.pages.join(', ')}. Kolom "Hal. katalog"
    membuka berkas PDF di repo ini. Kalau mau melihat part ini di aplikasinya (dengan pencarian dan
    foto besar), buka <a href="../index.html">buku servis lengkap</a> lalu tab <b>Suku Cadang</b>.</p>
  </div>
</main>
${FOOT}
</body>
</html>
`;
}

/* ---------- 6. halaman indeks blok ---------- */
const idxLd = {
  '@context': 'https://schema.org', '@type': 'CollectionPage',
  name: 'Daftar Nomor Suku Cadang Honda Scoopy FI 2015 (K16R)', url: S + '/suku-cadang/', inLanguage: 'id',
  description: 'Katalog 729 nomor part Honda Scoopy FI 2015 dikelompokkan ke 46 blok gambar exploded view.',
  isPartOf: { '@type': 'WebSite', name: 'ProletarTech Scoopy Garage 199X', url: S + '/' },
  mainEntity: { '@type': 'ItemList', numberOfItems: blockCodes.length, itemListElement: blockCodes.map((c, i) => ({
    '@type': 'ListItem', position: i + 1, name: `${AREA[c] || blocks[c].title} (${c})`,
    url: `${S}/suku-cadang/${c.toLowerCase()}.html` })) }
};
const idxCards = blockCodes.map((c) => {
  const n = (byBlock[c] || []).length;
  return `      <a class="blk" href="./${c.toLowerCase()}.html">
        <img src="../img/ex/${c.toLowerCase()}.jpg" width="64" height="48" loading="lazy" alt="Exploded view ${esc(AREA[c] || blocks[c].title)} Scoopy FI">
        <span><b>${esc(AREA[c] || blocks[c].title)}</b><span>${esc(c)} · ${n} part · hlm. ${blocks[c].pages.join(',')}</span></span>
      </a>`;
}).join('\n');

const deadTerms = [];
const glossHtml = GLOSS.map(([id, re]) => {
  const hits = entries.filter((x) => re.test(x.n));
  if (!hits.length) { deadTerms.push(id); return ''; }
  const seen = new Set();
  const pick = [];
  for (const h of hits) { if (!seen.has(h.n)) { seen.add(h.n); pick.push(h); } if (pick.length >= 4) break; }
  return `      <div><b>${esc(id)}</b><div class="l">${pick.map((h) =>
    `<a href="./${h.b.toLowerCase()}.html#${esc(h.p)}">${esc(h.p)}</a> <span style="color:var(--ink-2)">${esc(h.n)}</span>`).join('<br>')}</div></div>`;
}).filter(Boolean).join('\n');

const indexPage = head({
  title: 'Nomor Suku Cadang Honda Scoopy FI 2015 (K16R) — 729 Part & 46 Exploded View · ProletarTech',
  desc: 'Daftar lengkap nomor part Honda Scoopy FI 2015 (K16R, mesin K44, ISS): 729 nomor dari katalog suku cadang ' +
    'AHM, dikelompokkan ke 46 blok gambar exploded view, dengan istilah umum sehari-hari. Halaman HTML ringan, tanpa JavaScript.',
  canon: S + '/suku-cadang/', ld: idxLd, type: 'article'
}) + `
<body>
${MAST(`<a href="../index.html">Buku servis</a> › Suku cadang`, 'Nomor Suku Cadang Scoopy FI 2015',
  '729 nomor part Honda Scoopy FI 2015 (rangka K16R, mesin K44, ISS) dikutip dari Katalog Suku Cadang Scoopy eSP K16 ' +
  '2015 (TG) milik AHM, dipecah ke 46 blok gambar teknik. Setiap blok punya halaman sendiri dengan gambar exploded, ' +
  'nomor part, jumlah per unit, dan tautan ke halaman PDF-nya.')}
<main>
  <div class="wrap">
    <h2>46 blok gambar katalog</h2>
    <div class="grid">
${idxCards}
    </div>
    <h2>Istilah sehari-hari &rarr; nomor part</h2>
    <p class="sub" style="margin-bottom:12px">Paling gampang cari part Scoopy FI pakai istilah bengkel. Di bawah ini istilah umum
    beserta nomor katalog AHM yang namanya cocok — terjemahan istilah, bukan penomoran dari AHM, jadi tetap cek
    gambarnya di halaman blok sebelum beli. Kalau nomornya diklik, kamu masuk ke halaman blok dengan gambar exploded-nya.</p>
    <div class="gloss">
${glossHtml}
    </div>
    <h2>Cara pakai</h2>
    <p class="note">Semua nomor di halaman ini <b>bukan nomor buatan</b> — persis seperti tercetak di katalog AHM, termasuk
    akhiran <b>V00</b> dan <b>K44</b> yang menandai mesin K44 Scoopy FI. Saat beli part, sebutkan nomor lengkapnya ke
    bengkel atau parts shop; varian warna bodi punya nomor berbeda (ditandai "Catatan" di tiap tabel).
    Butuh tabel lengkap satu layar? Buka <a href="./nomor-part.html">semua 729 nomor part</a>.
    Butuh foto besar, jadwal servis, torsi, dan diagnosis? Pakai <a href="../index.html">buku servis lengkapnya</a>.</p>
  </div>
</main>
${FOOT}
</body>
</html>
`;

/* ---------- 7. daftar semua nomor (tabel polos, urut part number) ---------- */
const sorted = entries.slice().sort((x, y) => x.p.localeCompare(y.p));
const uniqName = new Set(entries.map((x) => x.n)).size;
const allLd = {
  '@context': 'https://schema.org', '@type': 'ItemList', name: 'Semua nomor part Honda Scoopy FI 2015',
  numberOfItems: sorted.length, itemListElement: sorted.map((x, i) => ({ '@type': 'ListItem', position: i + 1, name: `${x.p} ${x.n}` }))
};
const allRows = sorted.map((x) => {
  const g = GLOSS.map(([id, re]) => re.test(x.n) ? id : null).filter(Boolean);
  return `      <tr id="${esc(x.p)}"><td class="pn">${esc(x.p)}</td><td>${esc(x.n)}${g.length ? `<div class="id">${esc(g.join(' · '))}</div>` : ''}</td>` +
    `<td class="num"><a href="./${x.b.toLowerCase()}.html">${esc(x.b)}</a></td><td class="num hide-s">${esc(x.q || '')}</td>` +
    `<td class="num hide-s"><a href="../${CAT_PDF}#page=${x.pg}">${x.pg}</a></td></tr>`;
}).join('\n');

const allPage = head({
  title: 'Semua Nomor Part Honda Scoopy FI 2015 — 729 Nomor Urut A–Z · ProletarTech',
  desc: `Tabel ${sorted.length} nomor part Honda Scoopy FI 2015 (K16R) urut alfabet, dengan nama katalog AHM, ` +
    `blok gambar teknik, jumlah per unit, dan nomor halaman katalog. ${uniqName} nama part berbeda.`,
  canon: S + '/suku-cadang/nomor-part.html',
  ld: { '@context': 'https://schema.org', '@type': 'WebPage', name: 'Semua nomor part Scoopy FI 2015',
    url: S + '/suku-cadang/nomor-part.html', inLanguage: 'id',
    isPartOf: { '@type': 'WebSite', name: 'ProletarTech Scoopy Garage 199X', url: S + '/' },
    mainEntity: allLd }
}) + `
<body>
${MAST(`<a href="../index.html">Buku servis</a> › <a href="./">Suku cadang</a> › semua nomor`, '729 Nomor Part Urut A–Z',
  `Seluruh nomor part Honda Scoopy FI 2015 dalam satu tabel — ${sorted.length} baris, ${uniqName} nama berbeda. ` +
  'Dipakai buat cek cepat lewat Ctrl+F tanpa harus membuka aplikasinya.')}
<main>
  <div class="wrap">
    <table>
      <thead><tr><th>Nomor part</th><th>Nama di katalog</th><th>Blok</th><th class="hide-s">Qty</th><th class="hide-s">Hal.</th></tr></thead>
      <tbody>
${allRows}
      </tbody>
    </table>
    <div class="pager"><a href="./">&larr; Daftar blok &amp; exploded view</a><a href="../index.html">Buka buku servis lengkap &rarr;</a></div>
    <p class="note"><b>Angka di kolom Hal.</b> menunjuk halaman Katalog Suku Cadang Scoopy eSP K16 (2015 TG) yang ikut
    di-host di repo ini, jadi tautannya tetap jalan tanpa internet. Nomor yang sama juga bisa dicari di tab
    <b>Suku Cadang</b> pada <a href="../index.html">aplikasi buku servis</a> kalau butuh foto part ukuran besar.</p>
  </div>
</main>
${FOOT}
</body>
</html>
`;

/* ---------- 8. tulis ---------- */
const out = path.join(R, 'suku-cadang');
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, 'index.html'), indexPage);
fs.writeFileSync(path.join(out, 'nomor-part.html'), allPage);
blockCodes.forEach((c, i) => {
  fs.writeFileSync(path.join(out, c.toLowerCase() + '.html'), blockPage(c, blockCodes[i - 1] || null, blockCodes[i + 1] || null));
});

const kb = (n) => (n / 1024).toFixed(0) + ' KB';
console.log('pelat exploded:', Object.keys(plates).length, 'file,', kb(exBytes), '-> img/ex/');
console.log('halaman:', blockCodes.length + 2, '-> suku-cadang/  |', kb(fs.statSync(path.join(out, 'index.html')).size), 'indeks,', kb(fs.statSync(path.join(out, 'nomor-part.html')).size), 'daftar nomor');
console.log('baris glosarium:', (indexPage.match(/class="gloss"/) ? glossHtml.split('<div><b>').length - 1 : 0));
if (deadTerms.length) console.log('istilah tanpa cocokan (dibuang):', deadTerms.join(', '));
console.log('part dengan foto:', entries.filter((x) => hasPhoto(x.p)).length, '/', entries.length);
