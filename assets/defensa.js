(function () {
  'use strict';
  var d = document, $ = function (s) { return d.querySelector(s); };
  d.documentElement.classList.add('js');
  d.querySelectorAll('.rv').forEach(function (e) { e.classList.add('on'); });
  $('#y').textContent = new Date().getFullYear();
  var nav = $('#nav'), mb = $('.menu');
  mb.addEventListener('click', function () { mb.setAttribute('aria-expanded', nav.classList.toggle('open')); });
  nav.addEventListener('click', function (e) { if (e.target.tagName === 'A') { nav.classList.remove('open'); mb.setAttribute('aria-expanded', 'false'); } });

  // ---- Datos ficticios (objetos de la "ontología") ----
  var C = { 'La Paz': [-16.5, -68.15], 'Cochabamba': [-17.39, -66.16], 'Santa Cruz': [-17.78, -63.18], 'Trinidad': [-14.83, -64.9], 'Tarija': [-21.53, -64.73], 'Oruro': [-17.97, -67.11], 'Sucre': [-19.03, -65.26], 'Cobija': [-11.03, -68.77] };
  var UN = [
    { n: 'Unidad de ejemplo Alfa', b: 'La Paz', t: 'ingenieria', p: 60, ok: 1 },
    { n: 'Unidad de ejemplo Bravo', b: 'Cochabamba', t: 'ingenieria', p: 55, ok: 1 },
    { n: 'Unidad de ejemplo Charlie', b: 'Santa Cruz', t: 'apoyo', p: 80, ok: 1 },
    { n: 'Unidad de ejemplo Delta', b: 'Trinidad', t: 'apoyo', p: 70, ok: 1 },
    { n: 'Unidad de ejemplo Eco', b: 'Tarija', t: 'sanidad', p: 35, ok: 1 },
    { n: 'Unidad de ejemplo Foxtrot', b: 'Oruro', t: 'sanidad', p: 30, ok: 0 }
  ];
  var VE = [
    { id: 'V01', t: 'camión', b: 'La Paz', ok: 1 }, { id: 'V02', t: 'camión', b: 'Cochabamba', ok: 1 },
    { id: 'V03', t: 'camión', b: 'Santa Cruz', ok: 1 }, { id: 'V04', t: 'camión', b: 'Trinidad', ok: 0 },
    { id: 'V05', t: 'camioneta', b: 'Sucre', ok: 1 }, { id: 'V06', t: 'ambulancia', b: 'Cochabamba', ok: 1 },
    { id: 'V07', t: 'ambulancia', b: 'Santa Cruz', ok: 1 }, { id: 'V08', t: 'lancha', b: 'Trinidad', ok: 1 },
    { id: 'V09', t: 'lancha', b: 'Cobija', ok: 1 }, { id: 'V10', t: 'camión', b: 'Oruro', ok: 0 }
  ];
  var DE = [
    { b: 'La Paz', agua: 4000, rac: 900, bot: 60, comb: 12000 }, { b: 'Cochabamba', agua: 3000, rac: 700, bot: 40, comb: 9000 },
    { b: 'Santa Cruz', agua: 6000, rac: 1500, bot: 90, comb: 20000 }, { b: 'Trinidad', agua: 1500, rac: 400, bot: 25, comb: 5000 },
    { b: 'Tarija', agua: 2000, rac: 500, bot: 30, comb: 6000 }
  ];
  var SL = { agua: 'Agua (L)', rac: 'Raciones', bot: 'Botiquines' };
  var SC = {
    inu: { n: 'Inundación en el Beni', at: [-14.82, -66.85], u: [['apoyo', 2], ['sanidad', 1]], v: [['lancha', 2], ['camión', 2], ['ambulancia', 1]], s: { agua: 3000, rac: 800, bot: 40 } },
    inc: { n: 'Incendio forestal en la Chiquitania', at: [-17.4, -62.0], u: [['apoyo', 2]], v: [['camioneta', 1], ['camión', 2]], s: { agua: 5000, rac: 400, bot: 20 } },
    des: { n: 'Deslizamiento en los Yungas', at: [-16.3, -67.8], u: [['ingenieria', 2], ['sanidad', 1]], v: [['camión', 2], ['ambulancia', 1]], s: { agua: 1500, rac: 500, bot: 30 } }
  };

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function km(a, b) { var r = Math.PI / 180, x = Math.sin((b[0] - a[0]) * r / 2), y = Math.sin((b[1] - a[1]) * r / 2), h = x * x + Math.cos(a[0] * r) * Math.cos(b[0] * r) * y * y; return 12742 * Math.asin(Math.sqrt(h)); }
  function eta(k) { return (k * 1.3 / 45).toFixed(1) + ' h'; }
  function sum(a, k) { return a.reduce(function (t, x) { return t + x[k]; }, 0); }

  // ---- Acción: sugerir un plan de despliegue (el recurso más cercano disponible) ----
  function plan(s) {
    var rows = [], miss = [];
    function pick(list, type, n, label, name) {
      var l = list.filter(function (x) { return x.ok && x.t === type; })
        .map(function (x) { return { n: name(x), b: x.b, d: km(C[x.b], s.at) }; })
        .sort(function (a, b) { return a.d - b.d; }).slice(0, n);
      l.forEach(function (x) { rows.push([label + ' · ' + type, x.n, x.b, x.d, 1]); });
      if (l.length < n) miss.push((n - l.length) + ' ' + label.toLowerCase() + '(es) de tipo ' + type);
    }
    s.u.forEach(function (q) { pick(UN, q[0], q[1], 'Unidad', function (x) { return x.n; }); });
    s.v.forEach(function (q) { pick(VE, q[0], q[1], 'Vehículo', function (x) { return x.id; }); });
    Object.keys(s.s).forEach(function (k) {
      var rem = s.s[k];
      DE.map(function (x) { return { b: x.b, st: x[k], d: km(C[x.b], s.at) }; })
        .sort(function (a, b) { return a.d - b.d; })
        .forEach(function (x) { if (rem > 0) { var t = Math.min(rem, x.st); rem -= t; rows.push(['Suministro', SL[k] + ': ' + t, x.b, x.d, 0]); } });
      if (rem > 0) miss.push(rem + ' de ' + SL[k].toLowerCase());
    });
    return { rows: rows, miss: miss };
  }

  // ---- Interfaz ----
  var rol = 'Comandante', cur = null, logs = [];
  $('#app').innerHTML =
    '<div class="bar"><label>Rol<select id="rol"><option>Comandante</option><option>Logística</option><option>Observador</option></select></label>' +
    '<label>Emergencia<select id="esc"><option value="inu">Inundación en el Beni</option><option value="inc">Incendio forestal en la Chiquitania</option><option value="des">Deslizamiento en los Yungas</option></select></label>' +
    '<button class="btn" type="button" id="gen">Generar plan sugerido</button></div>' +
    '<div class="kpi" id="kpi"></div><div id="plan" aria-live="polite"></div>' +
    '<h3 class="h4">Pregúntale a los datos</h3>' +
    '<div class="qa"><input id="q" type="text" maxlength="120" placeholder="Ej.: ¿Cuánto combustible hay? ¿Qué vehículos están en mantenimiento?" aria-label="Pregunta"><button class="btn ghost" type="button" id="ask">Preguntar</button></div>' +
    '<p class="ans" id="ans" role="status"></p>' +
    '<h3 class="h4">Bitácora de auditoría</h3><ul class="log" id="log"></ul>';

  function log(m) {
    logs.unshift({ t: new Date().toLocaleTimeString('es-BO'), r: rol, m: m }); logs = logs.slice(0, 8);
    $('#log').innerHTML = logs.map(function (l) { return '<li>' + esc(l.t) + ' · ' + esc(l.r) + ' · ' + esc(l.m) + '</li>'; }).join('');
  }
  function kpi() {
    var vo = VE.filter(function (v) { return v.ok; }).length, uo = UN.filter(function (u) { return u.ok; });
    var pers = rol === 'Comandante' ? sum(uo, 'p') : 'Restringido';
    var al = Math.round((vo + uo.length) / (VE.length + UN.length) * 100);
    $('#kpi').innerHTML =
      '<div><b>' + al + '%</b><span>Alistamiento general</span></div>' +
      '<div><b>' + vo + '/' + VE.length + '</b><span>Vehículos operativos</span></div>' +
      '<div><b>' + uo.length + '/' + UN.length + '</b><span>Unidades disponibles</span></div>' +
      '<div><b>' + pers + '</b><span>Personal disponible</span></div>';
  }
  function show() {
    var el = $('#plan');
    if (!cur) { el.innerHTML = ''; return; }
    var s = SC[cur.k];
    el.innerHTML = '<h3 class="h4">Plan sugerido: ' + esc(s.n) + '</h3><div class="tw"><table><thead><tr><th>Tipo</th><th>Recurso</th><th>Origen</th><th>Distancia</th><th>Llegada est.</th></tr></thead><tbody>' +
      cur.p.rows.map(function (r) { return '<tr><td>' + esc(r[0]) + '</td><td>' + esc(r[1]) + '</td><td>' + esc(r[2]) + '</td><td>' + Math.round(r[3]) + ' km</td><td>' + (r[4] ? eta(r[3]) : '—') + '</td></tr>'; }).join('') +
      '</tbody></table></div>' +
      (cur.p.miss.length ? '<p class="miss">Faltante: ' + esc(cur.p.miss.join('; ')) + '. Se requiere decisión de mando.</p>' : '') +
      '<div class="cta"><button class="btn" type="button" id="ok"' + (rol === 'Comandante' && !cur.done ? '' : ' disabled') + '>' + (cur.done ? 'Plan aprobado (demostración)' : 'Aprobar plan') + '</button></div>' +
      (rol !== 'Comandante' ? '<p class="note">Solo el rol Comandante puede aprobar.</p>' : '');
    var b = $('#ok');
    if (b) b.addEventListener('click', function () { cur.done = true; log('Aprobó el plan: ' + s.n); show(); });
  }
  function answer(q) {
    q = q.toLowerCase();
    if (/personal|efectivo|soldado/.test(q)) return rol === 'Comandante' ? 'Personal disponible: ' + sum(UN.filter(function (u) { return u.ok; }), 'p') + ' efectivos en ' + UN.filter(function (u) { return u.ok; }).length + ' unidades.' : 'No tienes permiso para ver datos de personal con el rol ' + rol + '.';
    if (/combust/.test(q)) { var t = sum(DE, 'comb'), m = DE.slice().sort(function (a, b) { return b.comb - a.comb; })[0]; return 'Hay ' + t.toLocaleString('es-BO') + ' L de combustible en depósitos. El mayor está en ' + m.b + ' (' + m.comb.toLocaleString('es-BO') + ' L).'; }
    if (/mantenim|parad|no operativ|fuera/.test(q)) return 'Fuera de servicio: ' + VE.filter(function (v) { return !v.ok; }).map(function (v) { return v.id + ' (' + v.t + ', ' + v.b + ')'; }).join(', ') + '.';
    if (/veh|cami|lancha|ambul/.test(q)) return VE.filter(function (v) { return v.ok; }).length + ' de ' + VE.length + ' vehículos están operativos.';
    if (/agua/.test(q)) return 'Hay ' + sum(DE, 'agua').toLocaleString('es-BO') + ' L de agua en depósitos.';
    if (/raci|comida|aliment/.test(q)) return 'Hay ' + sum(DE, 'rac').toLocaleString('es-BO') + ' raciones disponibles.';
    if (/botiqu|medic/.test(q)) return 'Hay ' + sum(DE, 'bot') + ' botiquines disponibles.';
    if (/unidad/.test(q)) return 'Unidades disponibles: ' + UN.filter(function (u) { return u.ok; }).map(function (u) { return u.n.replace('Unidad de ejemplo ', '') + ' (' + u.b + ')'; }).join(', ') + '.';
    return 'Prueba con: combustible, vehículos, mantenimiento, agua, raciones, botiquines, unidades o personal.';
  }

  $('#rol').addEventListener('change', function (e) { rol = e.target.value; log('Cambió de rol'); kpi(); show(); });
  $('#gen').addEventListener('click', function () { var k = $('#esc').value; cur = { k: k, p: plan(SC[k]), done: false }; log('Generó plan: ' + SC[k].n); show(); });
  function ask() { var q = $('#q').value.trim(); if (!q) return; $('#ans').textContent = answer(q); log('Preguntó: ' + q.slice(0, 60)); }
  $('#ask').addEventListener('click', ask);
  $('#q').addEventListener('keydown', function (e) { if (e.key === 'Enter') ask(); });
  kpi(); log('Sesión de demostración iniciada');
})();
