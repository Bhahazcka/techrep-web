// Función serverless (Vercel): recibe el formulario, valida, filtra spam y entrega el lead.
const hits = new Map(); // límite por IP (por instancia; suficiente para frenar abuso básico)
const clean = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u001f<>]/g, ' ').trim().slice(0, n);

module.exports = async (req, res) => {
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return res.status(405).json({ ok: false }); }

  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'x';
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < 600000);
  if (recent.length >= 5) return res.status(429).json({ ok: false, error: 'Demasiados intentos. Intenta más tarde.' });
  recent.push(now); hits.set(ip, recent);

  let b = req.body;
  try { if (typeof b === 'string') b = JSON.parse(b || '{}'); } catch (e) { return res.status(400).json({ ok: false }); }
  b = b || {};
  if (b.web) return res.status(200).json({ ok: true }); // trampa anti-bots

  const lead = {
    nombre: clean(b.nombre, 80), organizacion: clean(b.org, 120), whatsapp: clean(b.whatsapp, 25),
    sector: clean(b.sector, 40), mensaje: clean(b.mensaje, 1000),
    puntaje_diagnostico: Number.isFinite(+b.puntaje) && b.puntaje !== '' ? +b.puntaje : null,
    fecha: new Date().toISOString()
  };
  if (lead.nombre.length < 2 || !/^\+?[0-9\s-]{7,20}$/.test(lead.whatsapp)) {
    return res.status(400).json({ ok: false, error: 'Revisa tu nombre y tu WhatsApp.' });
  }

  const jobs = [];
  if (process.env.RESEND_API_KEY && process.env.LEAD_TO) {
    jobs.push(fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + process.env.RESEND_API_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: process.env.LEAD_FROM || 'TechRep Web <onboarding@resend.dev>',
        to: [process.env.LEAD_TO],
        subject: 'Nueva solicitud de Bootcamp: ' + lead.nombre,
        text: Object.entries(lead).map(([k, v]) => k + ': ' + v).join('\n')
      })
    }));
  }
  if (process.env.LEAD_WEBHOOK) { // p. ej. Google Apps Script, Make o Zapier hacia una hoja de cálculo
    jobs.push(fetch(process.env.LEAD_WEBHOOK, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(lead) }));
  }
  if (!jobs.length) { console.error('Sin destino de entrega configurado'); return res.status(503).json({ ok: false }); }

  try {
    const out = await Promise.all(jobs);
    if (out.some((r) => !r.ok)) throw new Error('entrega fallida');
    return res.status(200).json({ ok: true });
  } catch (e) {
    console.error(e.message);
    return res.status(502).json({ ok: false });
  }
};
