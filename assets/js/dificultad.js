// Buscador de la tabla de dificultad. Sin JavaScript, la tabla se ve entera.
const form = document.getElementById('buscador');
const rows = [...document.querySelectorAll('#tabla-niveles tbody tr')];
const plain = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const texts = rows.map((row) => plain(row.textContent));
const [text, level, total] = ['texto', 'nivel', 'total'].map((id) => document.getElementById(id));

function apply() {
    const words = plain(text.value).split(/\s+/).filter(Boolean);
    let shown = 0;
    rows.forEach((row, i) => {
        const ok = (!level.value || row.dataset.nivel === level.value) && words.every((w) => texts[i].includes(w));
        row.hidden = !ok;
        if (ok) shown += 1;
    });
    total.textContent = shown === 1 ? '1 problema' : `${shown} problemas`;
}
form.hidden = false;
form.addEventListener('input', apply);
form.addEventListener('submit', (e) => e.preventDefault());
apply();
