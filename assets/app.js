(function () {
  'use strict';
  // Configura aquí tu WhatsApp en formato internacional, sin signos (ej.: 59170000000)
  var CFG = { whatsapp: '591XXXXXXXX' };
  var d = document, $ = function (s) { return d.querySelector(s); };
  d.documentElement.classList.add('js');
  $('#y').textContent = new Date().getFullYear();

  var nav = $('#nav'), mb = $('.menu');
  mb.addEventListener('click', function () {
    mb.setAttribute('aria-expanded', nav.classList.toggle('open'));
  });
  nav.addEventListener('click', function (e) {
    if (e.target.tagName === 'A') { nav.classList.remove('open'); mb.setAttribute('aria-expanded', 'false'); }
  });

  var rv = [].slice.call(d.querySelectorAll('.rv'));
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); } });
    }, { threshold: 0.12 });
    rv.forEach(function (el) { io.observe(el); });
  } else { rv.forEach(function (el) { el.classList.add('on'); }); }

  var Q = [
    '¿Tus ventas, pedidos o clientes están en más de un archivo o sistema?',
    '¿Alguien de tu equipo dedica horas cada semana a juntar información para un reporte?',
    '¿Has tomado decisiones importantes sin tener cifras actualizadas?',
    '¿Tienes información en WhatsApp que no está registrada en ningún sistema?',
    '¿Te cuesta saber qué pasa en cada sucursal, zona o equipo?',
    '¿Has pensado en usar inteligencia artificial pero no sabes cómo empezar?',
    '¿Compraste algún sistema que tu equipo no termina de usar?',
    '¿Te gustaría poder preguntarle a tus datos en lenguaje normal?'
  ];
  var qz = $('#quiz');
  qz.innerHTML = Q.map(function (t) { return '<label class="q"><input type="checkbox"><span>' + t + '</span></label>'; }).join('') +
    '<button class="btn" type="button" id="go">Ver mi resultado</button><div class="res" id="res" hidden role="status"></div>';
  $('#go').addEventListener('click', function () {
    var n = qz.querySelectorAll('input:checked').length;
    var m = n <= 2 ? 'Estás bastante ordenado. Un bootcamp te serviría para dar el salto a la inteligencia artificial.'
      : n <= 5 ? 'Tienes oportunidades claras. Probablemente pierdes varias horas al mes en tareas que se pueden automatizar.'
      : 'Tu información está pidiendo ayuda. El bootcamp de 5 días fue pensado para organizaciones como la tuya.';
    var r = $('#res');
    r.hidden = false;
    r.innerHTML = '<h3>' + n + ' de 8 señales de desorden</h3><p class="note">' + m + '</p><a class="btn" href="#contacto">Reservar mi Bootcamp</a>';
    $('#puntaje').value = n;
  });

  function wa(t) { return 'https://wa.me/' + CFG.whatsapp + '?text=' + encodeURIComponent(t); }
  $('#wa').href = wa('Hola, vi la propuesta del Bootcamp de 5 días de TechRep y quiero reservar mi cupo.');
  var f = $('#lead'), st = $('#st');
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    var data = {}; new FormData(f).forEach(function (v, k) { data[k] = v; });
    if (!data.nombre.trim() || !/^\+?[0-9\s-]{7,20}$/.test(data.whatsapp.trim())) {
      st.textContent = 'Revisa tu nombre y tu número de WhatsApp.'; return;
    }
    var b = f.querySelector('button'); b.disabled = true; st.textContent = 'Enviando…';
    fetch('/api/lead', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok || !j.ok) throw new Error(); }); })
      .then(function () { f.reset(); st.textContent = 'Recibimos tu solicitud. Te escribiremos por WhatsApp muy pronto.'; })
      .catch(function () {
        st.innerHTML = 'No pudimos enviar el formulario. <a href="' +
          wa('Hola, quiero reservar mi Bootcamp de 5 días. Soy ' + data.nombre + ' de ' + (data.org || '') + '.') +
          '">Escríbenos por WhatsApp</a>.';
      })
      .then(function () { b.disabled = false; });
  });
})();
