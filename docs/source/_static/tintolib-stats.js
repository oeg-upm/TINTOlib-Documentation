/* PyPI download figures for TINTOlib, read live from ClickHouse's public PyPI dataset.
 * The saved figures below are shown if the service does not answer. */
(function () {
  var box = document.getElementById('tintolib-stats');
  if (!box) return;
  var es = ((document.getElementById('tintolib-stats') || document.documentElement).getAttribute('data-lang') || document.documentElement.lang || '').toLowerCase().indexOf('es') === 0;
  var T = es ? {title: 'Descargas en PyPI', inst: 'instalaciones con pip, uv o Poetry', all: 'descargas totales, incluidas réplicas automáticas',
                countries: 'países con instalaciones', top: 'Países con más instalaciones', until: 'Datos hasta el', saved: 'copia guardada',
                note: 'Una descarga no equivale a un usuario. Fuente: datos públicos de PyPI en ClickHouse.'}
             : {title: 'PyPI downloads', inst: 'installs with pip, uv or Poetry', all: 'total downloads, automated mirrors included',
                countries: 'countries with installs', top: 'Countries with most installs', until: 'Data up to', saved: 'saved copy',
                note: 'A download is not a user. Source: public PyPI data on ClickHouse.'};
  var SAVED = {installs: 3947, total: 98243, countries: 50, date: '2026-12-24',
               top: [['US', 2081], ['SG', 594], ['ES', 536], ['NL', 129], ['PE', 91], ['TW', 90], ['CN', 70], ['GB', 55]]};
  var KEY = 'tintolib-pypi-v1', HALF_DAY = 43200000;
  var QUERY = "SELECT country_code AS c, sumIf(count, installer IN ('pip','uv','poetry','pdm','pipenv')) AS i, sum(count) AS a, toString(max(date)) AS d " +
    "FROM pypi.pypi_downloads_per_day_by_version_by_installer_by_type_by_country WHERE project = 'tintolib' GROUP BY c ORDER BY i DESC FORMAT JSON";

  var style = document.createElement('style');
  style.textContent = '#tintolib-stats{margin:1rem 0 1.5rem}#tintolib-stats .ts-kpis{display:grid;grid-template-columns:repeat(3,1fr);gap:.7rem}' +
    '#tintolib-stats .ts-kpi{border:1px solid rgba(127,127,127,.3);border-top:4px solid #9b1c3b;border-radius:12px;padding:.7rem .85rem}' +
    '#tintolib-stats .ts-num{display:block;font-size:1.6rem;font-weight:800;line-height:1.2}#tintolib-stats .ts-lab{display:block;font-size:.75rem;opacity:.75}' +
    '#tintolib-stats .ts-top{margin:.9rem 0 0;font-size:.8rem;font-weight:700}#tintolib-stats .ts-row{display:grid;grid-template-columns:9rem 1fr 3.5rem;gap:.6rem;align-items:center;font-size:.78rem;margin:.25rem 0}' +
    '#tintolib-stats .ts-bar{height:.55rem;border-radius:999px;background:rgba(127,127,127,.18);overflow:hidden}#tintolib-stats .ts-bar i{display:block;height:100%;background:linear-gradient(90deg,#9b1c3b,#6d28d9)}' +
    '#tintolib-stats .ts-val{text-align:right;font-variant-numeric:tabular-nums}#tintolib-stats .ts-note{margin:.6rem 0 0;font-size:.7rem;opacity:.7}' +
    '@media (max-width:600px){#tintolib-stats .ts-kpis{grid-template-columns:1fr}#tintolib-stats .ts-row{grid-template-columns:6.5rem 1fr 3rem}}';
  document.head.appendChild(style);

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }
  function num(n) { return Number(n).toLocaleString(es ? 'es-ES' : 'en-GB'); }
  function name(code) { try { return new Intl.DisplayNames([es ? 'es' : 'en'], {type: 'region'}).of(code); } catch (e) { return code; } }

  function draw(data, live) {
    box.textContent = '';
    var kpis = el('div', 'ts-kpis');
    [[data.installs, T.inst], [data.total, T.all], [data.countries, T.countries]].forEach(function (k) {
      var card = el('div', 'ts-kpi'); card.appendChild(el('span', 'ts-num', num(k[0]))); card.appendChild(el('span', 'ts-lab', k[1])); kpis.appendChild(card);
    });
    box.appendChild(kpis);
    box.appendChild(el('p', 'ts-top', T.top));
    var max = data.top.length ? data.top[0][1] : 1;
    data.top.forEach(function (r) {
      var row = el('div', 'ts-row'), bar = el('div', 'ts-bar'), fill = el('i');
      fill.style.width = Math.max(2, 100 * r[1] / max) + '%'; bar.appendChild(fill);
      row.appendChild(el('span', '', name(r[0]))); row.appendChild(bar); row.appendChild(el('span', 'ts-val', num(r[1]))); box.appendChild(row);
    });
    var date = new Date(data.date + 'T00:00:00').toLocaleDateString(es ? 'es-ES' : 'en-GB', {day: 'numeric', month: 'short', year: 'numeric'});
    box.appendChild(el('p', 'ts-note', T.until + ' ' + date + (live ? '' : ' (' + T.saved + ')') + '. ' + T.note));
  }

  var cached = null;
  try { cached = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
  if (cached && Date.now() - cached.at < HALF_DAY) { draw(cached.data, true); return; }
  draw(SAVED, false);

  fetch('https://sql-clickhouse.clickhouse.com/?user=demo', {method: 'POST', body: QUERY})
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (j) {
      var rows = j.data.map(function (x) { return {c: x.c, i: Number(x.i), a: Number(x.a), d: x.d}; });
      var data = {
        installs: rows.reduce(function (s, x) { return s + x.i; }, 0),
        total: rows.reduce(function (s, x) { return s + x.a; }, 0),
        countries: rows.filter(function (x) { return x.c && x.i > 0; }).length,
        date: rows.reduce(function (m, x) { return x.d > m ? x.d : m; }, ''),
        top: rows.filter(function (x) { return x.c && x.i > 0; }).slice(0, 8).map(function (x) { return [x.c, x.i]; })
      };
      if (!data.total) return;
      draw(data, true);
      try { localStorage.setItem(KEY, JSON.stringify({at: Date.now(), data: data})); } catch (e) {}
    })
    .catch(function () {});
})();
