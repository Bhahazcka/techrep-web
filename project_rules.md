# Project Rules - TechRep Web (`techrep-web.vercel.app`)

## Identidad y Estándares Corporativos
- **Empresa:** TechRep SRL (Bolivia).
- **Footer Obligatorio:** `Copyright 2027. By TechRep SRL. All rights reserved.` (mantener `<span id="y" hidden></span>` dentro del `<footer>` para compatibilidad con `assets/app.js`).
- **Diseño:** 100% responsivo (Android, iOS y Desktop), minimalista, limpio, profesional y de alto contraste (`#000000` theme-color).
- **Despliegue:** GitHub (`Bhahazcka/techrep-web`) conectado a Vercel con despliegue automático en cada commit a `main`.

## Estructura del Repositorio
- `index.html`: Landing page corporativa principal (Método, Bootcamp de 5 días, Sectores, Seguridad de datos, Diagnóstico y Contacto).
- `defensa.html`: Vertical de Defensa y Protección Civil.
- `assets/styles.css`: Hoja de estilos principal.
- `assets/app.js`: Lógica interactiva del menú móvil, animaciones `.rv`, quiz de diagnóstico y formulario de contacto / WhatsApp.
- `assets/logo.png` & `assets/favicon.png`: Identidad gráfica oficial.
- `api/` & `vercel.json`: Configuración de funciones serverless y rutas en Vercel.
  - GitHub Release v1.0 (promo.mp4): Video institucional en bucle integrado en la portada de index.html.


## Enlaces del Ecosistema TechRep SRL
- **Portal Principal:** `https://techrep-web.vercel.app/`
- **Vertical Gobierno Municipal:** `https://gobierno-municipal.vercel.app/` (integrado en el menú de navegación superior y en la sección `#sectores` con apertura en nueva pestaña).
- **Vertical Defensa:** `defensa.html` (ruta interna).

## Reglas de Sincronización
- Toda actualización de código debe entregarse en archivos completos listos para reemplazar en GitHub sin fragmentos parciales.
- Mantener este archivo `project_rules.md` actualizado en cada iteración para coordinación entre IA y repositorio.
