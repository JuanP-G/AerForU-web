// Rellena la tabla de dificultad-problemas-acepta-el-reto/index.html con los niveles publicados por
// AeRForU-AI y los titulos y datos publicos de Acepta el Reto. Uso: node tools/dificultad.mjs
import { readFileSync, writeFileSync } from 'node:fs';

const LEVELS = 'https://raw.githubusercontent.com/JuanP-G/AeRForU-AI/main/data/levels.json';
const JUDGE = 'https://aceptaelreto.com/ws/problem/all?size=100';
const PAGE = new URL('../dificultad-problemas-acepta-el-reto/index.html', import.meta.url);
const SITEMAP = new URL('../sitemap.xml', import.meta.url);
const NAMES = [[50, 'Fácil', 'facil'], [77, 'Medio', 'medio'], [94, 'Difícil', 'dificil'], [100, 'Extremo', 'extremo']];
const MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

async function getJSON(url) {
    const res = await fetch(url, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(20000) });
    if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
    return res.json();
}
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const nameOf = (level) => NAMES.find(([max]) => level <= max);
const link = (p) => `<a href="https://aceptaelreto.com/problem/statement.php?id=${p.num}">${esc(p.title)}</a>`;

const data = await getJSON(LEVELS);
const problems = [];
for (let url = JUDGE; url;) {
    const page = await getJSON(url);
    problems.push(...page.problem);
    url = page.problem.length ? page.nextLink && new URL(page.nextLink, 'https://aceptaelreto.com/ws/').href : null;
}
const provisional = new Set(data.provisional);
const listed = problems.filter((p) => data.levels[p.num] !== undefined).sort((a, b) => a.num - b.num);
if (listed.length < 700) throw new Error(`Solo hay ${listed.length} problemas; no se escribe nada`);

const [y, m, d] = data.generatedAt.split('-').map(Number);
const count = (key) => listed.filter((p) => nameOf(data.levels[p.num])[2] === key).length;
const summary = `
                <p class="updated">Niveles calculados el ${d} de ${MONTHS[m - 1]} de ${y}.</p>
                <p>Acepta el Reto no indica lo difícil que es cada problema. Esta lista sí: tiene el nivel, de 0 a 100, de <strong>${listed.length} problemas</strong>. Son ${count('facil')} fáciles, ${count('medio')} de nivel medio, ${count('dificil')} difíciles y ${count('extremo')} extremos.</p>
                `;
const rows = listed.map((p) => {
    const level = data.levels[p.num];
    const [, text, key] = nameOf(level);
    const topics = (data.topics[p.num] ?? []).map((t) => data.topicNames[t]).filter(Boolean).join(', ');
    const solved = p.totalUsers ? `${Math.round((100 * p.dacu) / p.totalUsers)} %` : '';
    return `<tr data-nivel="${key}"><td>${p.num}</td><td>${link(p)}</td><td><span class="nivel ${key}">${text}</span> ${level}${provisional.has(p.num) ? '*' : ''}</td><td>${solved}</td><td>${esc(topics)}</td></tr>`;
}).join('\n');
const start = Object.entries(data.topicNames).map(([id, name]) => {
    const easiest = listed.filter((p) => !provisional.has(p.num) && (data.topics[p.num] ?? []).includes(Number(id)))
        .sort((a, b) => data.levels[a.num] - data.levels[b.num]).slice(0, 3);
    return easiest.length < 3 ? '' : `<li><strong>${esc(name)}:</strong> ${easiest.map((p) => `${link(p)} (${data.levels[p.num]})`).join(', ')}.</li>`;
}).filter(Boolean).join('\n');

let html = readFileSync(PAGE, 'utf8');
const fill = (mark, content) => {
    const re = new RegExp(`(<!-- ${mark} -->)[\\s\\S]*?(<!-- /${mark} -->)`);
    if (!re.test(html)) throw new Error(`Falta la marca ${mark}`);
    html = html.replace(re, (_, a, b) => a + content + b);
};
fill('resumen', summary);
fill('empezar', `\n${start}\n`);
fill('tabla', `\n${rows}\n`);
html = html.replace(/"dateModified": "[^"]*"/, `"dateModified": "${data.generatedAt}"`);
writeFileSync(PAGE, html);
const map = readFileSync(SITEMAP, 'utf8');
writeFileSync(SITEMAP, map.replace(/(dificultad-problemas-acepta-el-reto\/<\/loc>\s*<lastmod>)[^<]*/, `$1${data.generatedAt}`));
console.log(`${listed.length} problemas, niveles del ${data.generatedAt}`);
