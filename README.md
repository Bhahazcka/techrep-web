# Sitio TechRep SRL

Estructura: `index.html`, `assets/` (estilos, script, logo), `api/lead.js` (formulario) y `vercel.json` (seguridad).

## Publicar (GitHub + Vercel)
1. Sube esta carpeta a un repositorio de GitHub e impórtalo en Vercel (sin configuración extra).
2. En Vercel > Settings > Environment Variables agrega, para recibir los contactos:
   - `RESEND_API_KEY` y `LEAD_TO` (correo que recibe las solicitudes). Opcional: `LEAD_FROM` (remitente verificado en Resend).
   - y/o `LEAD_WEBHOOK` (URL de Google Apps Script, Make o Zapier que guarde el contacto en una hoja).
   Sin al menos uno de estos destinos, el formulario avisa del error y ofrece WhatsApp (así no se pierden contactos en silencio).
3. En `assets/app.js` cambia `591XXXXXXXX` por el WhatsApp de TechRep (formato internacional, sin signos).
4. El logo está en `assets/logo.png` (versión blanca sobre fondo transparente) y `assets/favicon.png`.

El pie de página ya lleva el copyright de TechRep SRL.
