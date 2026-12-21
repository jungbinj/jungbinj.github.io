// A small SQL reader for the table on the Projects page.
// It supports SELECT, WHERE (AND, OR, =, <>, <, >, <=, >=, LIKE), ORDER BY and LIMIT.
{
  const form = document.querySelector('.sql');
  if (form) {
    const data = JSON.parse(document.getElementById('projects').textContent);
    const box = form.querySelector('textarea'), msg = form.querySelector('.msg'), grid = document.querySelector('.grid');
    const cols = ['id', 'made', 'project', 'team_size', 'skills', 'tools', 'finding'];
    const presets = [
      ['All projects', 'SELECT made, project, finding\nFROM projects\nORDER BY made'],
      ['Optimization work', "SELECT made, project, tools, finding\nFROM projects\nWHERE skills LIKE '%Optimization%'\nORDER BY made"],
      ['SQL or Python', "SELECT made, project, tools\nFROM projects\nWHERE tools LIKE '%SQL%' OR tools LIKE '%Python%'\nORDER BY made DESC"],
      ['Team projects', 'SELECT made, project, team_size, skills\nFROM projects\nWHERE team_size > 1\nORDER BY made'],
    ];
    const fail = t => { throw new Error(t); };

    const read = sql => {
      const tok = sql.replace(/--.*$/gm, '').match(/'(?:[^']|'')*'|[A-Za-z_]\w*|\d+(?:\.\d+)?|<>|!=|<=|>=|[=<>*,();]|\S/g) || [];
      let i = 0;
      const peek = () => (tok[i] || '').toUpperCase();
      const eat = w => peek() === w && ++i;
      const need = w => eat(w) || fail(tok[i] ? `Expected ${w} but found ${tok[i]}.` : `The query ends before ${w}.`);
      const col = () => {
        const c = (tok[i++] || '').toLowerCase();
        return cols.includes(c) ? c : fail(`There is no column "${c}". Use ${cols.join(', ')}.`);
      };
      need('SELECT');
      let pick = [], count = false;
      if (eat('*')) pick = cols;
      else if (eat('COUNT')) { need('('); need('*'); need(')'); count = true; }
      else do pick.push(col()); while (eat(','));
      need('FROM');
      eat('PROJECTS') || fail('The only table here is projects.');
      const test = () => {
        const c = col(), op = (tok[i++] || '').toUpperCase(), raw = tok[i++] || fail(`Add a value after ${op || c}.`);
        const text = raw[0] === "'";
        if (!text && isNaN(raw)) fail(`Put text in single quotes: '${raw}'.`);
        const v = text ? raw.slice(1, -1).replace(/''/g, "'").toLowerCase() : +raw;
        const val = r => typeof v === 'number' ? +r[c] : String(r[c]).toLowerCase();
        if (op === 'LIKE') {
          const re = new RegExp('^' + String(v).replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/%/g, '.*').replace(/_/g, '.') + '$');
          return r => re.test(String(r[c]).toLowerCase());
        }
        const ops = { '=': (a, b) => a === b, '<>': (a, b) => a !== b, '!=': (a, b) => a !== b, '<': (a, b) => a < b, '>': (a, b) => a > b, '<=': (a, b) => a <= b, '>=': (a, b) => a >= b };
        return ops[op] ? r => ops[op](val(r), v) : fail(`"${op}" is not supported. Use =, <>, <, >, <=, >= or LIKE.`);
      };
      let rows = data.slice();
      if (eat('WHERE')) {
        const any = [];
        do { const all = []; do all.push(test()); while (eat('AND')); any.push(all); } while (eat('OR'));
        rows = rows.filter(r => any.some(all => all.every(t => t(r))));
      }
      if (eat('ORDER')) {
        need('BY');
        const keys = [];
        do { const c = col(); keys.push([c, eat('DESC') ? -1 : (eat('ASC'), 1)]); } while (eat(','));
        rows.sort((a, b) => { for (const [c, d] of keys) if (a[c] !== b[c]) return a[c] < b[c] ? -d : d; return 0; });
      }
      if (eat('LIMIT')) { const n = tok[i++]; if (!/^\d+$/.test(n)) fail('LIMIT needs a whole number.'); rows = rows.slice(0, +n); }
      eat(';');
      if (i < tok.length) fail(`This reader does not understand "${tok[i]}" here.`);
      return count ? { pick: ['count'], rows: [{ count: rows.length }] } : { pick, rows };
    };

    const el = (tag, text, cls) => { const e = document.createElement(tag); if (text !== undefined) e.textContent = text; if (cls) e.className = cls; return e; };
    const row = (cells, cls) => { const tr = el('tr', undefined, cls); cells.forEach(c => tr.append(c)); return tr; };
    const run = () => {
      try {
        const { pick, rows } = read(box.value);
        const head = el('thead'), body = el('tbody');
        head.append(row(pick.map(c => el('th', c)), 'names'));
        rows.forEach(r => body.append(row(pick.map(c => {
          const td = el('td', undefined, typeof r[c] === 'number' ? 'num' : '');
          if (c === 'project') { const a = el('a', r[c]); a.href = r.url; td.append(a); } else td.textContent = r[c];
          return td;
        }))));
        grid.replaceChildren(head, body);
        msg.textContent = rows.length === 0 ? 'No rows match. Loosen the WHERE line.' : rows.length === 1 ? '1 row' : rows.length + ' rows';
        msg.classList.remove('bad');
      } catch (e) { msg.textContent = e.message; msg.classList.add('bad'); }
    };
    const bar = document.querySelector('.presets');
    presets.forEach(([name, sql]) => {
      const b = el('button', name); b.type = 'button';
      b.addEventListener('click', () => { box.value = sql; run(); });
      bar.append(b);
    });
    form.addEventListener('submit', e => { e.preventDefault(); run(); if (!msg.classList.contains('bad')) grid.scrollIntoView({ block: 'center' }); });
    box.addEventListener('keydown', e => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); run(); } });
  }
}
