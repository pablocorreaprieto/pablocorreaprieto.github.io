// Renders the six images of the research page: the study-design diagram and the
// "three dimensions" card, in French, English and Spanish (1800×945 JPG).
//
//   node tools/figures/research-cards.mjs
//
// Uses the fonts bundled in ../title-card/fonts/; needs Playwright and Pillow.
// Re-rendering removes the embedded metadata: copy it back from the previous
// version (exiftool -TagsFromFile) and set the description to the page's alt
// text, or run tools/tag-image.sh on each output.
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import { writeFileSync, rmSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const require = createRequire(import.meta.url);
let playwright;
try { playwright = require('playwright'); }
catch { playwright = require(execSync('npm root -g').toString().trim() + '/playwright'); }

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '../..');

const TEXT = {
  fr: {
    tagline: ' · enseignant et recherche en éducation',
    design: {
      out: 'pablo-correa-prieto-schema-etude-llm-per.jpg',
      kicker: 'Schéma de l’étude · en préparation',
      title: 'Comment l’étude examine les items générés par l’IA',
      boxes: [
        ['Génération', ['Grands modèles de', 'langage']],
        ['Production', ['Items d’évaluation', 'en mathématiques', 'au primaire']],
        ['Analyse', ['Examen au regard', 'du PER']],
      ],
      dims: [['Alignement avec les objectifs', 'du PER'], ['Exigence cognitive'], ['Qualité des items']],
      osf: 'Protocole, matériel et prépublication seront déposés sur osf.io/b653h.',
    },
    card: {
      out: 'pablo-correa-prieto-recherche-alignement-per.jpg',
      kicker: 'Recherche · IA et évaluation · PER',
      lines: ['Alignement.', 'Exigence cognitive.', 'Qualité des items.'],
      sub: ['Des items de mathématiques au primaire rédigés par de grands', 'modèles de langage, examinés au regard du Plan d’études romand.'],
    },
  },
  en: {
    tagline: ' · teacher and education researcher',
    design: {
      out: 'pablo-correa-prieto-study-design-llm-curriculum.jpg',
      kicker: 'Study design · in preparation',
      title: 'How the study examines AI-generated items',
      boxes: [
        ['Generation', ['Large language models']],
        ['Output', ['Mathematics', 'assessment items,', 'primary school']],
        ['Analysis', ['Review against the PER']],
      ],
      dims: [['Alignment with PER objectives'], ['Cognitive demand'], ['Item quality']],
      osf: 'Protocol, materials and preprint will be added at osf.io/b653h.',
    },
    card: {
      out: 'pablo-correa-prieto-research-curriculum-alignment.jpg',
      kicker: 'Research · AI and assessment · PER',
      lines: ['Alignment.', 'Cognitive demand.', 'Item quality.'],
      sub: ['Primary mathematics items written by large language', 'models, reviewed against the Plan d’études romand.'],
    },
  },
  es: {
    tagline: ' · docente e investigador en educación',
    design: {
      out: 'pablo-correa-prieto-diseno-estudio-llm-per.jpg',
      kicker: 'Diseño del estudio · en preparación',
      title: 'Cómo el estudio analiza los ítems generados por IA',
      boxes: [
        ['Generación', ['Grandes modelos de', 'lenguaje']],
        ['Producción', ['Ítems de evaluación de', 'matemáticas, primaria']],
        ['Análisis', ['Revisión frente al PER']],
      ],
      dims: [['Alineación con los objetivos', 'del PER'], ['Demanda cognitiva'], ['Calidad de los ítems']],
      osf: 'El protocolo, los materiales y el preprint se publicarán en osf.io/b653h.',
    },
    card: {
      out: 'pablo-correa-prieto-investigacion-alineacion-per.jpg',
      kicker: 'Investigación · IA y evaluación · PER',
      lines: ['Alineación.', 'Demanda cognitiva.', 'Calidad de los ítems.'],
      sub: ['Ítems de matemáticas de primaria redactados por grandes', 'modelos de lenguaje, analizados frente al Plan d’études romand.'],
    },
  },
};

const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const font = f => pathToFileURL(resolve(here, '../title-card/fonts', f)).href;

const head = dark => `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:"Source Serif 4";src:url(${font('source-serif-4-latin-opsz-normal.woff2')}) format("woff2");font-weight:200 900}
@font-face{font-family:"IBM Plex Sans";src:url(${font('ibm-plex-sans-latin-400-normal.woff2')}) format("woff2");font-weight:400}
@font-face{font-family:"IBM Plex Sans";src:url(${font('ibm-plex-sans-latin-500-normal.woff2')}) format("woff2");font-weight:500}
@font-face{font-family:"IBM Plex Sans";src:url(${font('ibm-plex-sans-latin-600-normal.woff2')}) format("woff2");font-weight:600}
:root{${dark
    ? '--ground:#1C2128;--ink:#E9EAE8;--muted:#A8AEB6;--faint:#7C838C;--rule:#2F353D;--accent:#9DB9D8;--mark:#E07A5A'
    : '--ground:#FAFAF8;--ink:#1C2128;--muted:#5B626C;--faint:#6C737C;--rule:#E2E3DF;--accent:#264A6E;--mark:#B8492A'}}
*{margin:0;box-sizing:border-box}
html,body{width:1800px;height:945px}
body{background:var(--ground);color:var(--ink);font-family:"IBM Plex Sans",sans-serif;position:relative;overflow:hidden}
div,span.abs{position:absolute;white-space:nowrap}
.serif{font-family:"Source Serif 4",serif}
.caps{font-weight:600;text-transform:uppercase;color:var(--accent)}
.kicker{left:112px;top:91px;font-size:26px;line-height:32px;letter-spacing:.15em}
.rule{left:114px;width:1572px;top:795px;border-top:2px solid var(--rule)}
.who{left:113px;top:826px;font-size:28.5px;line-height:36px}
.who b{font-weight:600;letter-spacing:.005em}
.who span{color:var(--muted);margin-left:-2px}
.domain{right:113px;top:832px;font-size:22px;line-height:28px;letter-spacing:.16em}
.credit{right:115px;bottom:26px;font-size:17px;color:var(--faint)}
</style></head><body>`;

const foot = t => `<div class="rule"></div>
<div class="who"><b>Pablo Correa Prieto</b><span>${esc(t)}</span></div>
<div class="domain caps">pablocorreaprieto.ch</div>
<div class="credit">Pablo Correa Prieto · 2026 · CC BY 4.0</div></body></html>`;

function design(d, tagline) {
  const boxX = [114, 666, 1218];
  // A three-line box makes all boxes taller and moves everything below them down.
  const boxH = Math.max(...d.boxes.map(b => b[1].length)) > 2 ? 226 : 182;
  const shift = boxH - 182;
  const boxes = d.boxes.map(([label, lines], i) => {
    const x = boxX[i];
    // Label and lines are centred together in the box.
    const lh = 44, labelH = 26, gap = 10;
    const top = 283 + Math.round((boxH - (labelH + gap + lines.length * lh)) / 2) + 1;
    const textTop = top + labelH + gap - 3;
    return `<div style="left:${x}px;top:283px;width:468px;height:${boxH}px;background:#fff;border:2px solid ${i === 2 ? 'var(--mark)' : 'var(--rule)'};border-radius:10px"></div>
<div class="caps" style="left:${x + 31}px;top:${top}px;font-size:20.5px;line-height:${labelH}px;letter-spacing:.14em">${esc(label)}</div>
<div class="serif" style="left:${x + 32}px;top:${textTop}px;font-size:38.5px;line-height:${lh}px;font-weight:580;font-variation-settings:'opsz' 39">${lines.map(esc).join('<br>')}</div>`;
  }).join('');
  const arrows = [594, 1146].map(x => `<svg style="position:absolute;left:${x}px;top:${360 + shift / 2}px" width="58" height="28" viewBox="0 0 58 28" fill="none" stroke="#264A6E" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M2 14H54M42 3l12 11-12 11"/></svg>`).join('');
  const dimX = [114, 647, 1181], numX = [115, 647, 1181];
  const dims = d.dims.map((lines, i) => `<div style="left:${dimX[i]}px;top:${498 + shift}px;width:505px;border-top:3px solid var(--mark)"></div>
<div class="serif" style="left:${numX[i] - 1}px;top:${516 + shift}px;font-size:42px;line-height:46px;font-weight:550;font-variation-settings:'opsz' 32;color:var(--mark)">${i + 1}</div>
<div style="left:${numX[i] + 38}px;top:${525 + shift}px;font-size:29px;line-height:37px;font-weight:500;letter-spacing:.005em">${lines.map(esc).join('<br>')}</div>`).join('');
  const osfTop = 525 + shift + 54 + 37 * Math.max(...d.dims.map(l => l.length));
  return head(false) + `<div class="kicker caps">${esc(d.kicker)}</div>
<div class="serif" style="left:113px;top:149px;font-size:69px;line-height:86px;font-weight:450;letter-spacing:-0.01em;font-variation-settings:'opsz' 44">${esc(d.title)}</div>
${boxes}${arrows}${dims}
<div style="left:116px;top:${osfTop}px;font-size:27px;line-height:36px;color:var(--muted)"><b style="font-weight:600;color:var(--accent)">OSF</b> · ${esc(d.osf)}</div>` + foot(tagline);
}

function card(d, tagline) {
  const lines = d.lines.map(l => esc(l).replace(/\.$/, '<span style="color:var(--mark)">.</span>')).join('<br>');
  return head(true) + `<div class="kicker caps">${esc(d.kicker)}</div>
<div class="serif" style="left:114px;top:181px;font-size:122px;line-height:129px;font-weight:450;letter-spacing:-0.02em;font-variation-settings:'opsz' 48">${lines}</div>
<div style="left:114px;top:605px;font-size:33px;line-height:48px;color:var(--muted)">${d.sub.map(esc).join('<br>')}</div>` + foot(tagline);
}

const browser = await playwright.chromium.launch();
const page = await browser.newPage({ viewport: { width: 1800, height: 945 } });
const tmp = resolve(here, '.research-card.html');
for (const t of Object.values(TEXT)) {
  for (const [kind, build] of [['design', design], ['card', card]]) {
    writeFileSync(tmp, build(t[kind], t.tagline));
    await page.goto(pathToFileURL(tmp).href);
    await page.evaluate(() => document.fonts.ready);
    const out = resolve(root, t[kind].out);
    const png = resolve('/tmp', '.research-card.png');
    await page.screenshot({ path: png, type: 'png' });
    // Same JPEG settings as the first versions: quality 90, full-resolution colour, progressive.
    execSync(`python3 -c "from PIL import Image; import sys; Image.open(sys.argv[1]).convert('RGB').save(sys.argv[2], quality=90, subsampling=0, progressive=True, optimize=True)" "${png}" "${out}"`);
    rmSync(png);
    console.log('wrote', out);
  }
}
rmSync(tmp);
await browser.close();
