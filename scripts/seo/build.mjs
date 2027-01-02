#!/usr/bin/env node
/**
 * Makes every image, video and page on the site say who made it, in the places search
 * engines read. Re-run after a content change (`npm run seo`); it only touches what is new.
 *
 *   1. alt text      fills missing `alt` in videos.json. art.json alts are written by hand.
 *   2. file names    gianni-arone-<what it is>-<id>.ext, with a permanent redirect from the old
 *                    path in vercel.json. Ids stay in the name so the sync scripts find the file.
 *   3. file metadata creator, title, description and keywords embedded with exiftool (no re-encode).
 *                    Copyright is claimed only on Gianni's own art, never on client work.
 *   4. pages         <head> tags and JSON-LD between the seo:head markers, and each gallery's
 *                    cards as static HTML in its [data-static] container (portfolio.js swaps in
 *                    the live ones).
 *   5. crawl files   sitemap.xml (with images and videos) and robots.txt.
 */
import { readFileSync as read, writeFileSync as write, existsSync, renameSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const PUB = path.join(ROOT, 'public');
const SITE = 'https://www.gianniarone.com';
const NAME = 'Gianni Arone';
const PERSON = { '@id': `${SITE}/#person` };
const load = f => JSON.parse(read(path.join(PUB, f), 'utf8'));
const save = (f, d) => write(path.join(PUB, f), JSON.stringify(d, null, 1) + '\n');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const abs = p => (/^https?:/.test(p) ? p : SITE + p);
const bare = p => p.split('?')[0];
// The photo of Gianni that search engines should show for the name.
const PORTRAIT = '/img/gianni-arone-portrait.jpg', PORTRAIT_ALT = 'Portrait of Gianni Arone in headphones and a black face mask, glasses pushed up, black and white';
const isoDur = s => `PT${Math.floor(Math.round(s) / 60)}M${Math.round(s) % 60}S`;
const fmtDur = s => { s = Math.round(s || 0); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
function slug(t, max = 60) {
  const words = t.normalize('NFKC').normalize('NFD').replace(/[\u0300-\u036f’']/g, '').toLowerCase().replace(/gianni arone/g, '').split(/[^a-z0-9]+/).filter(Boolean);
  let out = '';
  for (const w of words) { if (out && out.length + w.length + 1 > max) break; out += (out && '-') + w; }
  return out;
}

const art = load('art.json'), vids = load('videos.json'), sites = load('sites.json'), music = load('music.json');

// ── 1. alt text ──
// Where the Vimeo text names other people's roles, or none, the credit is spelled out here.
const CREDIT = {
  1228401790: 'original music, vocals and images by Gianni Arone',
  719934515: 'motion design and editing by Gianni Arone, Nate Makuch and Matthew Wells',
  501878743: 'motion graphics and editing by Gianni Arone and Erick Inestroza',
  501887232: 'motion graphics and editing by Gianni Arone, Matt Wells and Erick Inestroza',
  1071842660: 'motion design and editing by Darleen Ralota and Gianni Arone',
  495529057: 'animation, illustration and co-art direction by Gianni Arone',
  1076582945: 're-edit by Gianni Arone', 1059359221: 'animation and audio editing by Gianni Arone', 1059358577: 'edit and original music by Gianni Arone',
  342333449: 'edit and original score by Gianni Arone', 1149698224: 'original remix and spec spot by Gianni Arone', 1149533632: 'spec spots by Gianni Arone',
  1149321647: 'spec spots by Gianni Arone', 494979353: 'spec spot by Gianni Arone', 495310347: 'art direction, illustration, animation and editing by Gianni Arone',
  1143915094: 'directed, filmed, designed and edited by Gianni Arone', 1112174788: 'original music, lyrics and AI video by Gianni Arone',
  1146017812: 'multi-artist meme project with Gianni Arone',
};
function videoAlt(v) {
  const d = `${v.title} ${v.description || ''}`;
  const roles = [[/creative direct/i, 'creative direction'], [/art direct/i, 'art direction'], [/motion|animat/i, 'motion design'], [/\bedit/i, 'editing']]
    .filter(([re]) => re.test(d)).map(([, r]) => r);
  const what = v.category === 'reels' ? 'reel' : roles.length ? roles.join(', ').replace(/, ([^,]+)$/, ' and $1') : v.category === 'art' ? 'video art' : 'video';
  const title = v.title.normalize('NFKC').replace(/\s*\|\s*/g, ' · ').replace(/["“”]/g, '').replace(/\s+/g, ' ').trim();
  const year = v.date.slice(0, 4);
  return `${title}${title.includes(year) ? '' : ` (${year})`}, ${CREDIT[v.id] || `${what} by ${NAME}`}`;
}
for (const v of vids.videos) v.alt ||= videoAlt(v);
const missing = [...art.behance, ...art.superrare, ...art.fakerares, ...art.giphy, ...art.physical].filter(x => !x.alt);
if (missing.length) console.warn(`! ${missing.length} art.json items have no "alt". Describe them by hand:`, missing.map(x => x.id || x.src || x.thumb));

// ── 2. file names ──
const vercelPath = path.join(ROOT, 'vercel.json'), vercel = JSON.parse(read(vercelPath, 'utf8'));
const redirects = new Map((vercel.redirects || []).map(r => [r.source, r]));
const moved = new Map();
function rename(url, stem) { // returns the new url; keeps ?v=
  if (!url || /^https?:/.test(url)) return url;
  const old = bare(url), ext = path.extname(old), q = url.slice(old.length);
  if (moved.has(old)) return moved.get(old) + q;
  if (path.basename(old).startsWith('gianni-arone-')) return url;
  const next = `${path.dirname(old)}/gianni-arone-${stem}${ext}`;
  const go = (a, b) => {
    if (existsSync(path.join(PUB, b))) throw new Error(`name taken: ${b}`);
    renameSync(path.join(PUB, a), path.join(PUB, b));
    redirects.set(a, { source: a, destination: b, permanent: true }); moved.set(a, b);
  };
  go(old, next);
  const webm = old.replace(/\.mp4$/, '.webm'); // the loops' fallback copy
  if (ext === '.mp4' && existsSync(path.join(PUB, webm))) go(webm, next.replace(/\.mp4$/, '.webm'));
  return next + q;
}
const renameAll = (o, keys, stem) => { for (const [k, suffix] of Object.entries(keys)) if (o[k]) o[k] = rename(o[k], stem + suffix); };
const ART_KEYS = { src: '', poster: '', thumb: '-thumb', thumbPoster: '-thumb' };
const what = alt => alt.split(/, (?:digital|animated|physical) /)[0];
for (const b of art.behance) renameAll(b, ART_KEYS, `${slug(what(b.alt))}-${b.id}`);
for (const w of art.superrare) renameAll(w, ART_KEYS, `${slug(w.alt.split('”')[0])}-${w.id.slice(0, 6)}`);
for (const c of art.fakerares) renameAll(c, ART_KEYS, `lovebeing-fake-rares-${slug(c.title)}`);
for (const p of art.physical) p.thumb = rename(p.thumb, `${slug(what(p.alt))}-${path.basename(p.thumb, '.webp')}`);
for (const v of vids.videos) v.thumb = rename(v.thumb, `${slug(v.title)}-${v.id}`);
for (const s of sites.sites) { const n = slug(s.name); renameAll(s, { shot: '', full: '-full-page', mobile: '-mobile' }, `web-design-${n}`); }
const covers = new Map(); // art path -> title; playlists win, they own the shared covers
for (const t of [...music.tracks, ...music.playlists]) if (t.art) covers.set(bare(t.art), t.title);
for (const t of [...music.tracks, ...music.playlists]) if (t.art) t.art = rename(t.art, `music-${slug(covers.get(bare(t.art)))}-${path.basename(bare(t.art), path.extname(bare(t.art)))}`);
if (music.avatar) music.avatar = rename(music.avatar, `visitor-soundcloud-avatar-${path.basename(bare(music.avatar)).replace(/\.\w+$/, '')}`);
for (const f of readdirSync(path.join(PUB, 'img/music'))) if (!f.startsWith('gianni-arone-')) rename(`/img/music/${f}`, `visitor-artwork-${f.replace(/\.\w+$/, '')}`);

save('art.json', art); save('videos.json', vids); save('sites.json', sites); save('music.json', music);
if (moved.size) {
  delete vercel.redirects;
  const rows = [...redirects.values()].map(r => '    ' + JSON.stringify(r)).join(',\n');
  write(vercelPath, JSON.stringify(vercel, null, 2).replace(/^\{\n/, `{\n  "redirects": [\n${rows}\n  ],\n`) + '\n');
}
console.log(`renamed ${moved.size} files`);

// ── 3. file metadata ──
const meta = []; // { file, title, desc, own, year, keys }
const add = (url, m) => { if (url && !/^https?:/.test(url) && !/\.(mp4|webm|png)$/.test(bare(url))) meta.push({ file: path.join(PUB, bare(url)), ...m }); };
const each = (o, keys, m) => keys.forEach(k => add(o[k], m));
const A = ['src', 'poster', 'thumb', 'thumbPoster'];
for (const b of art.behance) each(b, A, { title: what(b.alt), desc: b.alt, own: true, keys: ['art', 'illustration', b.type === 'loop' ? 'GIF art' : 'digital illustration'] });
for (const w of art.superrare) each(w, A, { title: w.title, desc: w.alt, own: true, year: w.year, keys: ['art', 'LOVEBEING', 'SuperRare', w.series] });
for (const c of art.fakerares) each(c, A, { title: c.title, desc: c.alt, own: true, keys: ['art', 'LOVEBEING', 'Fake Rares'] });
for (const p of art.physical) add(p.thumb, { title: what(p.alt), desc: p.alt, own: true, keys: ['art', 'physical art', 'mixed media'] });
for (const v of vids.videos) add(v.thumb, { title: v.title, desc: v.alt, keys: ['video', 'motion design', 'editing'] });
for (const s of sites.sites) each(s, ['shot', 'full', 'mobile'], { title: `${s.name} website`, desc: `${s.name} website, ${s.role.replace(/ · /g, ', ').toLowerCase()} by ${NAME}`, keys: ['web design', s.name] });
for (const t of [...music.tracks, ...music.playlists]) if (t.art) covers.set(bare(t.art), t.title);
for (const t of [...music.tracks, ...music.playlists]) if (t.art) add(t.art, { title: covers.get(bare(t.art)), desc: `Cover art for “${covers.get(bare(t.art))}”, music by ${NAME} (visitor)`, keys: ['music', 'visitor'] });
for (const d of ['beyond-measure', 'semina', 'tourn']) add(`/video/${d}/poster.jpg`, { title: d, desc: `${d.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}, music video by ${NAME}`, own: true, year: 2026, keys: ['music video'] });
for (const p of [PORTRAIT, PORTRAIT.replace('.jpg', '-750.jpg')]) add(p, { title: `${NAME}, portrait`, desc: PORTRAIT_ALT, person: true, keys: ['portrait'] });
const byFile = new Map(meta.map(m => [m.file, m]));
try {
  const files = [...byFile.keys()];
  const have = new Map(JSON.parse(execFileSync('exiftool', ['-q', '-j', '-XMP-dc:Description', '-@', '-'], { input: files.join('\n'), maxBuffer: 1e8 })).map(x => [x.SourceFile, x.Description]));
  const args = [];
  let n = 0;
  for (const m of byFile.values()) {
    if (have.get(m.file) === m.desc) continue;
    const jpg = m.file.endsWith('.jpg'), rights = `© ${m.year ? m.year + ' ' : ''}${NAME}`;
    const set = (k, v) => args.push(`-${k}=${String(v).replace(/\s*\n\s*/g, ' ')}`);
    set('XMP-dc:Title', m.title); set('XMP-dc:Description', m.desc); set('XMP-photoshop:Credit', NAME);
    set(m.person ? 'XMP-iptcExt:PersonInImage' : m.own ? 'XMP-dc:Creator' : 'XMP-dc:Contributor', NAME);
    set('XMP-iptcCore:CreatorWorkURL', SITE + '/');
    for (const k of new Set([NAME, ...m.keys])) set('XMP-dc:Subject', k);
    if (m.own) { set('XMP-dc:Rights', rights); set('EXIF:Artist', NAME); set('EXIF:Copyright', rights); }
    if (jpg) {
      set('IPTC:CodedCharacterSet', 'UTF8'); set('IPTC:Credit', NAME); set('IPTC:Caption-Abstract', m.desc);
      for (const k of new Set([NAME, ...m.keys])) set('IPTC:Keywords', k);
      if (m.own) { set('IPTC:By-line', NAME); set('IPTC:CopyrightNotice', rights); }
    }
    args.push('-overwrite_original', '-q', '-m', m.file, '-execute'); n++;
  }
  if (n) {
    const f = path.join(os.tmpdir(), `seo-exif-${process.pid}.args`);
    write(f, args.join('\n') + '\n');
    execFileSync('exiftool', ['-charset', 'iptc=UTF8', '-@', f], { stdio: ['ignore', 'ignore', 'inherit'] });
  }
  console.log(`metadata: ${n} files tagged, ${byFile.size - n} already done`);
} catch (e) { if (e.code !== 'ENOENT') throw e; console.warn('! exiftool not installed, file metadata skipped'); }

// ── 4. pages ──
const page = f => path.join(PUB, f, 'index.html');
const SAME_AS = ['https://www.mutualart.com/Artist/Gianni-Arone/78D2E9472EF29054', 'https://www.imdb.com/name/nm10975799/', 'https://www.linkedin.com/in/gianni-arone-655238422/', 'https://def.social/@lovebeing', 'https://vimeo.com/gianniarone', 'https://soundcloud.com/v-i-s-i-t-o-r', 'https://www.instagram.com/gianniarone/', 'https://giphy.com/gianniarone', 'https://www.behance.net/gianniarone', 'https://superrare.com/lovebeing', 'https://pepe.wtf/artists/LOVEBEING'];
const person = {
  '@type': 'Person', ...PERSON, name: NAME, givenName: 'Gianni', familyName: 'Arone', alternateName: ['LOVEBEING', 'visitor', 'V1S1T0R'], url: SITE + '/',
  image: { '@type': 'ImageObject', '@id': `${SITE}/#portrait`, contentUrl: SITE + PORTRAIT, url: SITE + PORTRAIT, width: 1500, height: 2000, caption: PORTRAIT_ALT },
  jobTitle: ['Motion Designer', 'Video Editor', 'Artist', 'Director of Digital Operations'], worksFor: { '@type': 'Organization', name: 'Evolution24 Properties' },
  address: { '@type': 'PostalAddress', addressLocality: 'Rochester', addressRegion: 'NY', addressCountry: 'US' },
  knowsAbout: ['Motion design', 'Video editing', 'Illustration', 'GIF art', 'Web design', 'Music production'], sameAs: SAME_AS,
};
const website = { '@type': 'WebSite', '@id': SITE + '/#website', url: SITE + '/', name: NAME, alternateName: 'gianniarone.com', publisher: PERSON };
const artImage = (o, year) => ({
  '@type': 'ImageObject', contentUrl: abs(o.type === 'loop' ? o.poster : o.src || o.thumb), caption: o.alt, creator: PERSON, creditText: NAME,
  copyrightNotice: `© ${year ? year + ' ' : ''}${NAME}`, acquireLicensePage: SITE + '/contact/',
});
const artwork = (o, name, extra) => ({ '@type': 'VisualArtwork', name, description: o.alt, creator: PERSON, image: artImage(o, o.year), ...extra });
const cleanTitle = t => t.normalize('NFKC');
const firstLine = v => (v.description || '').split('\n')[0].trim();
const videoLd = v => ({
  '@type': 'VideoObject', name: cleanTitle(v.title), description: [v.alt + '.', firstLine(v)].filter(Boolean).join(' '), thumbnailUrl: abs(v.thumb || v.remoteThumb), uploadDate: v.date,
  duration: isoDur(v.duration), url: v.url, ...(v.embeddable ? { embedUrl: `https://player.vimeo.com/video/${v.id}` } : {}), contributor: PERSON,
});
const works = [
  ...art.behance.map(b => artwork(b, what(b.alt), { artform: b.type === 'loop' ? 'Animated GIF' : 'Illustration' })),
  ...art.superrare.map(w => artwork(w, w.title.replace(/\s+/g, ' '), { artform: w.series, dateCreated: String(w.year), url: w.url })),
  ...art.fakerares.map(c => artwork(c, c.title, { artform: 'Fake Rares card', url: c.url })),
  ...art.physical.map(p => artwork(p, what(p.alt), { artform: 'Mixed media' })),
];
const cover = music.playlists.find(p => p.kind === 'album') || music.playlists[0];
const mv = (dir, name, uploadDate, seconds) => ({ dir, name, uploadDate, seconds });
const MV = [mv('beyond-measure', 'Beyond Measure', '2026-09-25'), mv('semina', 'Semina', '2026-09-26'), mv('tourn', 'Tourn', '2026-09-25')];

// Page title, share image, and what goes in its JSON-LD. Descriptions stay in each page's own <meta>.
const find = (l, id) => l.find(x => String(x.id) === String(id));
const reel = find(vids.videos, 1071685172);
const PAGES = [
  { f: '', type: 'ProfilePage', title: 'Gianni Arone — Motion Designer, Editor, Web Builder, Artist', img: reel.thumb, ld: { mainEntity: PERSON } },
  { f: 'video', type: 'CollectionPage', title: 'Gianni Arone Video — Motion Design, Editing, Reels & Spec Spots', img: reel.thumb, items: vids.videos.map(videoLd) },
  { f: 'art', type: 'CollectionPage', title: 'Gianni Arone Art — Illustration, GIF Art, SuperRare & Paintings', img: find(art.behance, '14').src, items: works },
  { f: 'art/gallery', type: 'CollectionPage', title: 'Gianni Arone Studio Gallery — Paintings, Drawings & Digital Art', img: find(art.behance, '14').src, desc: 'The studio gallery of Gianni Arone: paintings, drawings, assemblage, collage and digital art from Rochester, NY.', items: works.slice(-art.physical.length) },
  { f: 'web', type: 'CollectionPage', title: 'Gianni Arone Web Design — Sites and Products, Designed & Coded', img: find(sites.sites, 'def').shot,
    items: sites.sites.map(s => ({ '@type': 'WebSite', name: s.name, url: s.url, description: `${s.tagline} ${s.description.split('. ')[0]}.`, [s.id === 'def' ? 'contributor' : 'creator']: PERSON, image: { '@type': 'ImageObject', contentUrl: abs(bare(s.shot)), caption: `${s.name} website, by ${NAME}` } })) },
  { f: 'music', type: 'CollectionPage', title: 'Gianni Arone Music — Original Tracks, Remixes & Albums', img: cover.art,
    items: music.tracks.map(t => ({ '@type': 'MusicRecording', name: t.title, url: t.url, byArtist: PERSON, duration: isoDur(t.duration), datePublished: t.date.slice(0, 10), ...(t.genre ? { genre: t.genre } : {}), ...(t.art ? { image: abs(bare(t.art)) } : {}) })) },
  { f: 'resume', type: 'ProfilePage', title: 'Gianni Arone Résumé — Motion Designer, Editor, AI Product Builder', img: reel.thumb, ld: { mainEntity: PERSON } },
  { f: 'contact', type: 'ContactPage', title: 'Contact Gianni Arone — Motion, Video, Web, Art & Music', img: reel.thumb, ld: { mainEntity: PERSON } },
  ...MV.map(m => ({ f: `video/${m.dir}`, type: 'WebPage', title: `${m.name} — Music Video by Gianni Arone`, img: `/video/${m.dir}/poster.jpg`, video: m })),
];
const between = (html, a, b, body) => { const i = html.indexOf(a), j = html.indexOf(b, i); if (i < 0 || j < 0) throw new Error(`marker missing: ${a}`); return html.slice(0, i + a.length) + body + html.slice(j); };
for (const p of PAGES) {
  const file = page(p.f), url = `${SITE}/${p.f ? p.f + '/' : ''}`;
  let h = read(file, 'utf8');
  const START = '<!-- seo:head (written by scripts/seo/build.mjs) -->', END = '<!-- /seo:head -->';
  if (!h.includes(START)) { // first run: fold the page's hand-written share tags into the block
    h = h.replace(/^ *<meta (property="og:|name="twitter:)[^\n]*\n/gm, '');
    h = h.replace(/(<title>[^\n]*<\/title>\n)/, `$1${p.desc && !h.includes('name="description"') ? `  <meta name="description" content="${esc(p.desc)}">\n  <link rel="canonical" href="${url}">\n` : ''}  ${START}${END}\n`);
  }
  h = h.replace(/<title>.*?<\/title>/, `<title>${esc(p.title)}</title>`);
  const desc = /<meta name="description" content="([^"]*)"/.exec(h)[1]; // already escaped
  const img = abs(bare(p.img)), graph = [person, website];
  const pg = { '@type': p.type, '@id': url + '#page', url, name: p.title, isPartOf: { '@id': website['@id'] }, about: PERSON, author: PERSON, primaryImageOfPage: { '@type': 'ImageObject', contentUrl: p.ld ? SITE + PORTRAIT : img }, ...p.ld };
  if (p.items) pg.mainEntity = { '@type': 'ItemList', numberOfItems: p.items.length, itemListElement: p.items.map((item, i) => ({ '@type': 'ListItem', position: i + 1, item })) };
  let vtags = '';
  if (p.video) {
    const mp4 = `${url}${p.video.dir}-1080p.mp4`;
    p.ldVideo = { '@type': 'VideoObject', name: `${p.video.name} — ${NAME}`, description: desc.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'"), thumbnailUrl: img, uploadDate: p.video.uploadDate, contentUrl: mp4, creator: PERSON, director: PERSON };
    pg.mainEntity = p.ldVideo; vtags = `\n  <meta property="og:video" content="${mp4}">\n  <meta property="og:video:type" content="video/mp4">`;
  }
  graph.push(pg);
  h = between(h, START, END, `
  <meta name="author" content="${NAME}">
  <meta name="robots" content="index, follow, max-image-preview:large, max-video-preview:-1, max-snippet:-1">
  <meta property="og:site_name" content="${NAME}">
  <meta property="og:type" content="${p.video ? 'video.other' : p.type === 'ProfilePage' ? 'profile' : 'website'}">
  <meta property="og:title" content="${esc(p.title)}">
  <meta property="og:description" content="${desc}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${img}">
  <meta property="og:image:alt" content="${esc(p.img === reel.thumb ? reel.alt : p.title)}">${vtags}
  <meta name="twitter:card" content="summary_large_image">
  <script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')}</script>
  `);
  for (const { source, destination } of redirects.values()) h = h.split(source).join(destination);
  write(file, h);
}

// Static gallery cards. Same markup as the live ones, minus the scroll-in animation classes.
const img = (src, alt, extra = '') => `<img loading="lazy" decoding="async" src="${esc(src)}" alt="${esc(alt)}"${extra}>`;
const still = o => img(o.thumb || o.thumbPoster || o.poster || o.src, o.alt, o.w ? ` width="${o.w}" height="${o.h}"` : '');
const CAT = { reels: 'Reel', spots: 'Spot', entertainment: 'Entertainment', music: 'Music video', art: 'Art' };
const vcard = v => `<a class="tile vcard" href="${esc(v.url)}"><div class="media">${img(v.thumb || v.remoteThumb, v.alt)}<div class="play"><div class="playbtn">&#9654;</div></div><span class="dur">${fmtDur(v.duration)}</span>${v.embeddable ? '' : '<span class="badge right white">Vimeo ↗</span>'}</div><div class="body"><div class="meta">${CAT[v.category] || v.category} · ${v.date.slice(0, 4)}</div><h3>${esc(v.title)}</h3>${v.description ? `<div class="desc">${esc(v.description.split('\n')[0])}</div>` : ''}</div></a>`;
const scard = (s, feature) => `<a class="tile scard${feature ? ' sfeature' : ''}" href="${esc(s.url)}"><div class="media">${img(s.shot, `${s.name} website, by ${NAME}`)}</div><div class="body"><div class="row"><h3>${esc(s.name)}</h3><span class="domain">${esc(s.domain)}</span></div><div class="meta">${esc(s.role)}${s.client ? ' · ' + esc(s.client) : ''} · ${esc(s.year)}</div><p class="desc">${esc(s.tagline)} ${esc(s.description.split('. ')[0])}.</p><div class="chips">${s.tags.slice(0, 4).map(t => `<span>${esc(t)}</span>`).join('')}</div></div></a>`;
const tile = (o, href, cap = '') => `<a class="tile" href="${esc(href)}"><div class="media">${still(o)}</div>${cap}</a>`;
const mcover = (t, kind) => img(t.art || music.avatar, `Cover art for “${t.title}”, ${kind} by ${NAME} (visitor)`);
const order = vids.videos.slice().sort((a, b) => (b.embeddable - a.embeddable) || ((b.category === 'reels') - (a.category === 'reels')) || (a.date < b.date ? 1 : -1));
const featured = vids.videos.filter(v => v.featured != null && v.id !== reel.id).sort((a, b) => a.featured - b.featured);
const sr = art.superrare, B = id => find(art.behance, id);
const GRIDS = {
  '': {
    featured: [...featured.filter(v => v.embeddable), ...featured.filter(v => !v.embeddable)].slice(0, 5).map(vcard),
    artpick: [B('31'), sr[43], B('21'), B('40'), art.fakerares[3], B('15'), sr[39], B('33'), B('20')].map(o => tile(o, o.url || art.links.behance)),
    sitepick: ['def', 'charlotte-square', 'caliper'].map(id => scard(find(sites.sites, id), true)),
  },
  video: { grid: order.map(vcard) },
  web: { sites: sites.sites.map(s => scard(s)) },
  art: {
    behance: art.behance.map(b => tile(b, art.links.behance)),
    superrare: sr.map(w => tile(w, w.url, `<div class="cap"><span>${esc(w.title)}</span><small>${w.year || ''}</small></div>`)),
    fakerares: art.fakerares.map(c => tile(c, c.url, `<div class="cap">${esc(c.title)}<small>${esc(c.set)}</small></div>`)),
    gifwall: art.giphy.map(g => `<a href="https://giphy.com/gifs/${g.id}">${img(`https://media.giphy.com/media/${g.id}/200_s.gif`, g.alt)}</a>`),
    physicalstrip: art.physical.map(p => tile(p, '/art/gallery/')),
  },
  music: {
    'tracks-grid': music.tracks.map(t => `<div class="tile tcard"><div class="media">${mcover(t, 'music')}<div class="playbtn">&#9654;</div></div><div class="cap"><b>${esc(t.title)}</b><small>${esc(t.genre || 'visitor')} · ${fmtDur(t.duration)} · ${t.date.slice(0, 4)}</small></div></div>`),
    'sets-grid': music.playlists.filter(p => p.kind !== 'album').map(p => `<a class="tile vcard" href="${esc(p.url)}"><div class="media" style="aspect-ratio:16/9">${mcover(p, 'playlist')}</div><div class="body"><div class="meta">${p.tracks} tracks</div><h3>${esc(p.title)}</h3></div></a>`),
  },
};
for (const [f, grids] of Object.entries(GRIDS)) {
  let h = read(page(f), 'utf8');
  for (const [id, cards] of Object.entries(grids)) {
    const END = `<!-- /static:${id} -->`;
    if (!h.includes(END)) h = h.replace(new RegExp(`(<div class="[^"]*" id="${id}")([^>]*>)</div>`), `$1 data-static$2${END}</div>`);
    h = between(h, h.match(new RegExp(`<div class="[^"]*" id="${id}" data-static[^>]*>`))[0], END, '\n' + cards.map(c => '        ' + c).join('\n') + '\n      ');
  }
  write(page(f), h);
}

// ── 5. crawl files ──
const x = s => esc(s).replace(/&#39;/g, '&apos;');
const imgs = l => [...new Set(l.filter(Boolean).map(u => abs(bare(u))))].map(u => `    <image:image><image:loc>${x(u)}</image:loc></image:image>`);
const vid = (v) => `    <video:video><video:thumbnail_loc>${x(v.thumb)}</video:thumbnail_loc><video:title>${x(v.title)}</video:title><video:description>${x(v.desc.slice(0, 2000))}</video:description>${v.file ? `<video:content_loc>${v.file}</video:content_loc>` : `<video:player_loc>${v.player}</video:player_loc>`}${v.dur ? `<video:duration>${Math.round(v.dur)}</video:duration>` : ''}<video:publication_date>${v.date}</video:publication_date></video:video>`;
const big = o => (o.type === 'loop' ? o.poster : o.src || o.thumb);
const EXTRA = {
  '': [PORTRAIT, reel.thumb, ...[B('31'), B('14'), B('16'), B('19'), B('02')].map(big)],
  contact: [PORTRAIT],
  video: [...vids.videos.map(v => v.thumb)],
  art: [...art.behance, ...art.superrare, ...art.fakerares, ...art.physical].map(big),
  'art/gallery': art.physical.map(big),
  web: sites.sites.flatMap(s => [s.shot, s.full, s.mobile]),
  music: readdirSync(path.join(PUB, 'img/music')).map(n => '/img/music/' + n),
};
const today = new Date().toISOString().slice(0, 10);
const urls = PAGES.map(p => {
  const rows = imgs(EXTRA[p.f] || [p.img]);
  if (p.f === 'video') rows.push(...vids.videos.filter(v => v.embeddable && v.thumb).map(v => vid({ thumb: abs(v.thumb), title: cleanTitle(v.title), desc: v.alt, player: `https://player.vimeo.com/video/${v.id}`, dur: v.duration, date: v.date })));
  if (p.ldVideo) rows.push(vid({ thumb: p.ldVideo.thumbnailUrl, title: p.ldVideo.name, desc: p.ldVideo.description, file: p.ldVideo.contentUrl, date: p.ldVideo.uploadDate }));
  return `  <url>\n    <loc>${SITE}/${p.f ? p.f + '/' : ''}</loc>\n    <lastmod>${today}</lastmod>\n${rows.join('\n')}\n  </url>`;
});
write(path.join(PUB, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">\n${urls.join('\n')}\n</urlset>\n`);
write(path.join(PUB, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
console.log(`sitemap: ${PAGES.length} pages, ${urls.join('').split('<image:loc>').length - 1} images`);
