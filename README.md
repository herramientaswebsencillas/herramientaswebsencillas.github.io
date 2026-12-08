# Herramientas Web Sencillas

Pequeña colección de utilidades web implementadas con Next.js (app dir). Cada herramienta está en `app/tools/` como una página independiente.

El sitio se genera como export estático (`output: 'export'`) y se publica en GitHub Pages, así que **no hay servidor**: toda la lógica corre en el navegador del usuario.

## Requisitos

- **Node.js 26 o superior**. La versión de referencia está en `.nvmrc` (con nvm: `nvm use`) y es la que usa el CI. `@types/node` va en la misma versión mayor, para que los tipos no ofrezcan APIs que esa versión no tiene; al cambiar de Node se actualizan juntos.
- **pnpm**. Si no lo tienes, actívalo con `corepack enable`; la versión está fijada en el campo `packageManager` de `package.json`.

## Comandos útiles

- **Instalar dependencias**: `pnpm install`
- **Desarrollo**: `pnpm dev` — arranca el servidor en modo desarrollo (puerto 3000)
- **Construir**: `pnpm build` — genera el sitio estático en `out/`, le inserta la CSP con los hashes de cada página (`scripts/csp-hashes.mjs`) y escribe `out/third-party-licenses.txt` (`scripts/third-party-licenses.mjs`)
- **Previsualizar el build**: `pnpm start` — sirve `out/` en el puerto 3000 con `scripts/serve-out.mjs` (`next start` no sirve con `output: 'export'`)
- **Lint**: `pnpm lint`
- **Formato**: `pnpm format` aplica Prettier; `pnpm format:check` solo comprueba, como hace el CI
- **Comprobar tipos**: `pnpm exec tsc --noEmit`
- **Pruebas unitarias**: `pnpm test` — Vitest sobre la lógica de `lib/`
- **Servicios externos**: `pnpm test:apis` — consulta de verdad LanguageTool, MyMemory y Frankfurter y comprueba el formato de sus respuestas
- **Pruebas E2E**: `pnpm test:e2e` — Playwright abre cada página del build y revisa su accesibilidad; hace falta `pnpm build` antes y, la primera vez, `pnpm exec playwright install chromium`. Con `E2E_BASE_URL=https://herramientaswebsencillas.github.io pnpm test:e2e e2e/smoke.spec.ts` se prueban sobre el sitio publicado, como hace el monitoreo diario
- **Peso del JavaScript**: `pnpm size` — comprueba el presupuesto de `.size-limit.mjs` sobre `out/`; hace falta `pnpm build` antes

## Estructura relevante

- `app/` — directorio principal de la aplicación (Next.js app router)
- `app/layout.tsx` — layout raíz y metadatos
- `app/opengraph-image.png` — imagen de las vistas previas en redes sociales (con su texto alternativo en `opengraph-image.alt.txt`)
- `app/privacy/` — qué herramientas envían datos a servicios externos
- `app/terms/` — términos de uso: servicio sin garantías, resultados orientativos y servicios de terceros
- `app/tools/` — cada subcarpeta contiene una herramienta con su `page.tsx` y el componente del formulario
- `components/` — componentes compartidos: `Navbar.tsx`, `ToolHeader.tsx` (título y subtítulo de cada herramienta, con el nombre del catálogo), `ToolGuide.tsx` ("Cómo se usa" y preguntas frecuentes, con sus datos estructurados), `JsonLd.tsx` y `ErrorMessage.tsx`, el mensaje de error en línea que usan las herramientas en lugar de `alert()`. Las piezas de los formularios: `ToolPage.tsx` (fondo, márgenes y ancho de cada herramienta, con su cabecera y su guía), `Panel.tsx` (tarjeta con cabecera de color), `CopyButton.tsx` (botón "Copiar" sobre un resultado) y `FieldLabel.tsx` (etiqueta de un campo)
- `lib/tools.ts` — catálogo de herramientas y categorías: de ahí salen la página de inicio, el `<title>` y el `<h1>` de cada herramienta (`toolMetadata`, `ToolHeader`) y el sitemap
- `lib/toolGuides.ts` — pasos de uso y preguntas frecuentes de cada herramienta
- `lib/site.ts` — dirección y nombre del sitio, y `pageMetadata`, que da a cada página su URL canónica sin perder los datos comunes de Open Graph
- `lib/currencies.ts` — nombres de divisas en español, usados por el conversor
- `lib/csp.mjs` — la Content Security Policy del sitio (ver "Seguridad")
- `lib/jsonLd.ts` — convierte los datos estructurados en el texto del `<script type="application/ld+json">` que renderiza `JsonLd.tsx`, sin que ningún texto pueda cerrar la etiqueta
- `lib/files.ts` — límites de tamaño (por archivo y en total), decodificación de Base64 y descargas de las herramientas de archivos
- `lib/base64.ts` — conversión entre Base64, bytes y texto UTF-8, compartida por los conversores y el encriptador
- `lib/useCopy.ts` — hook para copiar al portapapeles; el botón dice si se copió o si el navegador no lo permitió
- `lib/useLatestRequest.ts` — hook que cancela la petición anterior y la que quede al salir de la página (corrector y traductor)
- `lib/*.ts` — lógica pura de las herramientas (fechas, finanzas, romanos, aleatorios, cifrado, binario, traducción, texto a voz), separada de los componentes y probada en `lib/*.test.ts`
- `lib/cipher.fixtures.ts` — textos cifrados fijos del formato `v2:`, compartidos por las pruebas unitarias y las E2E (ver "Compatibilidad")
- `lib/external.ts` — `fetchJson`, que hace cada petición a un servicio externo con su espera máxima y su mensaje de error, y la validación de las respuestas; `lib/external.live.test.ts` los consulta de verdad para el monitoreo diario
- `e2e/` — pruebas con Playwright sobre el export estático: `smoke.spec.ts` recorre todas las páginas, `pages.spec.ts` revisa su accesibilidad con axe (WCAG 2.1 AA), que cada herramienta se titule como en el catálogo y el sitemap, y `tools.spec.ts` prueba los flujos de archivos, de servicios externos (con respuestas simuladas), del encriptador y de la calculadora de fechas. `site.ts` define contra qué sitio corren y `watch.ts` hace fallar cualquier prueba ante una violación de CSP o un error en la página, y corta las peticiones a otros dominios
- `scripts/serve-out.mjs` — servidor estático de `out/` para `pnpm start` y las pruebas E2E
- `scripts/csp-hashes.mjs` — inserta la CSP con hashes en cada HTML de `out/` después de `next build`
- `scripts/third-party-licenses.mjs` — reúne en `out/third-party-licenses.txt` las licencias de las dependencias de producción, que el minificador quita del JavaScript; lo enlazan "Acerca de" y los Términos de uso
- `next.config.ts`, `package.json`, `tsconfig.json` — configuración del proyecto
- `pnpm-workspace.yaml` — ajustes de pnpm (antigüedad mínima de las versiones, overrides de seguridad y scripts de instalación permitidos; ahí van también, si hacen falta, los avisos que `pnpm audit` debe ignorar)
- `.github/actions/setup/` — prepara pnpm, Node y las dependencias igual en todos los jobs
- `.github/workflows/nextjs.yml` — verificación en cada pull request, y verificación y despliegue a GitHub Pages en cada push a `main`; también fusiona los PR de Dependabot de parches y versiones menores
- `.github/workflows/codeql.yml`, `.github/dependabot.yml` — análisis de seguridad y actualizaciones automáticas de dependencias
- `.github/workflows/external-apis.yml` — monitoreo diario del sitio publicado, de los servicios externos y de los avisos de seguridad de las dependencias
- `.size-limit.mjs` — presupuesto de peso del JavaScript publicado
- `CONTRIBUTING.md` — cómo proponer un cambio

## Añadir una herramienta

1. Crea `app/tools/<slug>/page.tsx` y el componente del formulario al lado. Si la herramienta usa estado o APIs del navegador, el formulario lleva `"use client"`. El título y la descripción salen del catálogo (paso 2), así que la página queda así:

   ```tsx
   export const metadata: Metadata = toolMetadata("<slug>");

   export default function Page() {
     return <MiHerramientaForm header={<ToolHeader slug="<slug>">Subtítulo opcional.</ToolHeader>} />;
   }
   ```

   El formulario recibe `header` y `guide` (la guía de uso, `<ToolGuide slug="<slug>" />`) y se los pasa a `<ToolPage header={header} guide={guide} width="3xl">`, que pone el fondo y los márgenes comunes; dentro van sus secciones, normalmente en `<Panel>`. Ambos se renderizan aquí, en el servidor, y no dentro del formulario: si los importara un componente `"use client"`, el catálogo y las guías acabarían en el JavaScript de cada herramienta.
2. Añade una entrada al array de la categoría correspondiente en `lib/tools.ts`:

   ```ts
   {
     slug: "<slug>",
     name: "Nombre visible",
     description: "Una frase; la tarjeta reserva dos líneas.",
   }
   ```

   La página de inicio se genera desde ese catálogo: la ruta, la tarjeta y los colores salen de ahí, y las columnas se reequilibran solas.

   Añade también su guía en `lib/toolGuides.ts`: al menos tres pasos y dos preguntas frecuentes. Es el texto que leen los buscadores y los agentes de IA, que no ejecutan la herramienta; las pruebas fallan si falta. Cada afirmación debe coincidir con lo que hace la herramienta.

3. Si la herramienta tiene lógica no trivial, sácala a `lib/` y añade sus pruebas junto a ella. Las pruebas de humo, las de accesibilidad y el sitemap la incluyen solos, porque recorren el catálogo. Cada campo de formulario necesita una etiqueta asociada (`<label htmlFor>` o `aria-label`) y el texto pequeño, un gris de `slate-500` o más oscuro sobre fondo claro: axe falla con menos contraste.

4. Para una categoría nueva, añade también su acento al mapa `ACCENTS` del mismo archivo. Las clases se escriben completas a propósito — Tailwind rastrea literales en el código, así que un nombre de clase construido en tiempo de ejecución no generaría ningún estilo.

## Servicios externos

Casi todas las herramientas funcionan íntegramente en el navegador. Las que consultan una API pública son:

| Herramienta | Servicio | Clave | Límites del plan gratuito | Condiciones que afectan al sitio |
|---|---|---|---|---|
| Corrector de texto | [LanguageTool](https://dev.languagetool.org/public-http-api) | No | 20 peticiones/min, 75 KB/min y 20 KB por petición, por IP | Enlace visible a languagetool.org sin `rel="nofollow"` (ya está en la herramienta) |
| Traductor | [MyMemory](https://mymemory.translated.net/doc/usagelimits.php) | No | 5 000 caracteres al día por IP sin identificarse | Conserva los textos que recibe; prohíbe revender el servicio y traducir más de un párrafo por petición |
| Conversor de divisas | [Frankfurter](https://frankfurter.dev/) | No | Sin cuota; solo límite contra abuso | Uso comercial libre; la API v1 está deprecada (el sitio usa v2) |

Las peticiones salen del navegador de cada visitante, no de un servidor propio, así que los límites se cuentan por visitante: el tráfico total del sitio no se suma en una sola cuota. Los límites se consultaron el 2026-09-28 y los servicios pueden cambiarlos sin aviso.

**Si un servicio falla o cambia.** Las respuestas pasan por los validadores de `lib/external.ts` antes de llegar a la interfaz. Como React muestra todo como texto y la CSP solo admite scripts propios, una respuesta maliciosa no puede ejecutar código. Lo peor que puede hacer es traer datos falsos, y los mal formados se descartan: tasas no positivas, correcciones que apuntan fuera del texto o avisos de cuota disfrazados de traducción. Si un servicio cae, solo su herramienta muestra un error; el resto del sitio sigue igual.

El workflow `.github/workflows/external-apis.yml` consulta cada día los tres servicios (`pnpm test:apis` lo hace en local) y pasa las pruebas de humo sobre el sitio publicado, que abren cada página con su JavaScript y fallan ante cualquier error, violación de CSP o fallo de SRI. Si algo falla, abre un issue *Falla el monitoreo diario (External APIs)* con el enlace a la ejecución, o comenta el que siga abierto, y lo cierra solo cuando una ejecución vuelve a pasar. Un issue abierto con ese título significa que algo lleva al menos un día en rojo. Ante un fallo:

1. Mira qué prueba falló en el registro del workflow. Si fue algo pasajero, la siguiente ejecución diaria pasará sola.

   La prueba de MyMemory se **omite** (no falla) cuando responde con la cuota agotada. Esa cuota se cuenta por IP, y los runners de GitHub comparten IPs con otros proyectos que pueden haberla gastado antes. No afecta a los visitantes, porque cada uno consulta desde su propia IP. Si se omite varios días seguidos, conviene revisarlo con `pnpm test:apis` en local.
2. Si el servicio cambió su formato, ajusta el validador de `lib/external.ts` y la herramienta con la respuesta nueva.
3. Si el servicio desaparece, hay alternativas: Frankfurter se puede alojar por cuenta propia con Docker; LanguageTool también, aunque necesita un servidor y GitHub Pages no lo ofrece; para traducción, LibreTranslate es una alternativa de código abierto.

**Si el monitoreo deja de ejecutarse.** GitHub desactiva los workflows programados de un repositorio público (este y el análisis semanal de CodeQL) tras 60 días sin actividad, y avisa antes por correo. Si el sitio pasa una temporada sin cambios, revisa en **Actions** que *External APIs* y *CodeQL* sigan activos y, si no, actívalos con **Enable workflow**. Integrar los PR semanales de Dependabot cuenta como actividad.

Las peticiones pasan por `fetchJson` de `lib/external.ts`: se cortan a los 15 segundos (`EXTERNAL_TIMEOUT_MS`) y cualquier fallo llega como un error con un mensaje que se puede mostrar, en lugar de dejar la herramienta cargando. Una herramienta nueva que consulte una API la usa también.

**Al añadir una herramienta que llame a un servicio externo hay que incluir su dominio en `connect-src`**, dentro de la CSP de `lib/csp.mjs`, y listarla en la página de Privacidad (`app/privacy/page.tsx`) y en "Servicios de terceros" de los Términos de uso (`app/terms/page.tsx`). Sin lo primero el navegador bloquea las peticiones y las pruebas de humo fallan con la violación de CSP.

## Compatibilidad

Dos cosas que la gente guarda o comparte no pueden cambiar sin romperse:

- Los parámetros de URL de la calculadora de fechas (ver la sección siguiente).
- El formato de los textos cifrados del encriptador, `v2:`, definido en `lib/cipher.ts`. Cambiar el algoritmo, las iteraciones de PBKDF2 o el orden de los bytes exige un prefijo nuevo (`v3:`) y seguir descifrando `v2:`. Una prueba de `lib/cipher.test.ts` descifra un texto `v2:` fijo para detectarlo; no se regenera para que pase.

Si un pull request cambia alguno, su descripción empieza con **⚠ Compatibilidad** y explica qué enlaces o textos cifrados dejan de funcionar. El historial de esos avisos se consulta en los pull request cerrados.

El formato anterior del encriptador, de CryptoJS (empieza por `U2FsdGVkX1`), dejó de admitirse: la herramienta lo reconoce y explica que ya no se puede abrir.

## Parámetros de URL

La calculadora de tiempo entre fechas lee su estado de la barra de direcciones, así que un rango se puede consultar con un enlace. Son enlaces que la gente comparte y guarda, de modo que **este contrato no se puede cambiar sin romperlos**:

| Parámetro | Formato | Ausente |
|---|---|---|
| `desde` | `dd/mm/aaaa` | Se completa con hoy |
| `hasta` | `dd/mm/aaaa` | Se completa con hoy |

Un valor que no exista como fecha (`31/02/2024`) se ignora y cae en el valor por defecto. Sin ningún parámetro se muestra el rango del año en curso.

Que el extremo ausente sea hoy es lo que hace útil al enlace corto: `?hasta=25/12/2026` cuenta lo que falta para esa fecha y se recalcula en cada visita, en vez de quedar congelado en el día de quien lo compartió. Por eso, al escribir la URL, el extremo que coincide con hoy se omite en lugar de fijarse.

## Buscadores y agentes de IA

El sitio se publica como HTML estático, así que buscadores y agentes de IA leen el contenido sin ejecutar JavaScript. Todo sale del catálogo de `lib/tools.ts`:

- `app/sitemap.ts` y `app/robots.ts` generan `/sitemap.xml` y `/robots.txt`. `robots.txt` permite todos los rastreadores, incluidos los de IA. Como los rastreadores solo leen el `robots.txt` de la raíz del dominio, también declara los sitemaps de los proyectos que se publican en un subdirectorio desde su propio repositorio (`PROJECT_SITEMAPS` en `app/robots.ts`, hoy `youtube-playlist-analyzer`).
- Cada página declara su URL canónica y su `og:url` con `pageMetadata` (`lib/site.ts`). GitHub Pages sirve el mismo contenido en `/ruta` y `/ruta.html`, y la canónica evita que cuenten como duplicados.
- Cada herramienta lleva su guía de `lib/toolGuides.ts` y datos estructurados (WebApplication y FAQPage); el inicio, los de WebSite y la lista de herramientas.

`e2e/pages.spec.ts` comprueba la canónica, los datos estructurados y el sitemap de cada página. Para ver cómo se indexa el sitio y enviar el sitemap están Google Search Console y Bing Webmaster Tools; Bing alimenta además la búsqueda de ChatGPT y Copilot.

### Rendimiento

Objetivos de rendimiento percibido (Core Web Vitals), en el percentil 75 de las visitas, que es como los evalúa Google:

| Métrica | Qué mide | Objetivo |
|---|---|---|
| LCP | Cuánto tarda en verse el contenido principal | ≤ 2,5 s |
| INP | Cuánto tarda la página en responder a un clic o una tecla | ≤ 200 ms |
| CLS | Cuánto se mueve el contenido mientras carga | ≤ 0,1 |

El CI vigila el peso del JavaScript (`pnpm size`), que es lo que más los afecta en este sitio, pero no los mide. Para comprobarlos, revisa el informe *Core Web Vitals* de Search Console (con datos de visitas reales, cuando hay tráfico suficiente) o pasa por [PageSpeed Insights](https://pagespeed.web.dev/) el inicio y las herramientas más pesadas (Unir PDF, Dividir PDF y el conversor de divisas) después de un cambio de diseño o de dependencias. Un objetivo incumplido se trata como un error.

## Despliegue

Cada push a `main` dispara el workflow de GitHub Actions. Instala con `pnpm install --frozen-lockfile`, ejecuta lint, la comprobación de formato, `pnpm audit`, las pruebas unitarias, `pnpm build`, el presupuesto de peso (`pnpm size`) y las pruebas E2E, y solo si todo pasa publica `out/` en GitHub Pages. En los pull request se ejecutan las mismas verificaciones sin publicar. Cada publicación deja además un SBOM (inventario de dependencias en formato CycloneDX) como artefacto de la ejecución, en la pestaña **Actions**.

Las acciones de los workflows se fijan por SHA, con la versión en un comentario. Dependabot las actualiza igual que las dependencias.

### Rollback

Si una publicación rompe algo, lo más rápido es revertir el commit en una rama y abrir un pull request, porque `main` no admite pushes directos. Al integrarlo, el workflow publica de nuevo:

```bash
git switch -c correccion/revertir-<tema> main
git revert <commit>
git push -u origin correccion/revertir-<tema>
```

Si hace falta volver ya, en la pestaña **Actions** abre la ejecución de un commit anterior que funcionaba y usa **Re-run all jobs**: vuelve a construir y publicar ese commit.

**Si la auditoría de dependencias bloquea la vuelta atrás.** Los dos caminos pasan por `pnpm audit --audit-level=high`. Si el motivo del rollback es justo una dependencia con un aviso nuevo, el aviso hará fallar el build:

- **En el pull request del revert**, añade el GHSA a `auditConfig.ignoreGhsas` de `pnpm-workspace.yaml` (la sección se crea si no existe) en el mismo PR, con la fecha, el motivo ("rollback de emergencia") y la condición para quitarlo. Es el camino preferido: el check `build` es obligatorio para integrar en `main`, y la excepción queda en el historial.
- **Para volver a publicar `main` sin la auditoría**, en **Actions → Deploy Next.js site to Pages → Run workflow** marca *Omitir la auditoría de dependencias*. Construye y publica la punta de `main` con el resto de verificaciones. Sirve cuando `main` ya tiene el código correcto pero el aviso apareció después de integrarlo. La ejecución queda registrada con la casilla marcada. No sirve para el **Re-run** de una ejecución anterior, que usa el workflow de su propio commit.

## Dependencias

`pnpm audit --audit-level=high` corre en cada pull request, antes de cada publicación y cada día en `external-apis.yml`. Un aviso alto bloquea el despliegue y también el auto-merge de Dependabot, porque sus PR no pasan el check `build`. Esta auditoría es la vigilancia de referencia: las alertas de Dependabot de la pestaña **Security** no siempre muestran los mismos avisos (en diciembre de 2026 no mostraron los de cross-spawn que `pnpm audit` sí detectó). Para resolverlo:

1. Si la dependencia directa ya trae la versión corregida, actualízala (o integra el PR de Dependabot). Las dependencias peer que pnpm instala por su cuenta, como `vite` para `vitest`, no se actualizan con `pnpm update`; por eso `vite` está declarada en `devDependencies`.
2. Si el aviso está en una dependencia transitiva, fuerza la versión corregida en `overrides` de `pnpm-workspace.yaml`, con el aviso y el camino por el que llega en un comentario. Quita el override cuando la dependencia directa ya la traiga.
3. Si no existe versión corregida, evalúa si el aviso afecta al sitio publicado. Si no lo afecta (por ejemplo, porque solo llega a herramientas de desarrollo con datos del propio repositorio), añade su GHSA a `auditConfig.ignoreGhsas` de `pnpm-workspace.yaml` (la sección se crea si no existe) con el motivo y la condición para quitarlo. Hoy no se ignora ninguno.

Los overrides y los avisos ignorados se revisan de vez en cuando, porque las dependencias acaban trayendo la versión corregida. Para saber si uno sigue haciendo falta, quítalo en una copia de `package.json`, `pnpm-lock.yaml` y `pnpm-workspace.yaml` en otra carpeta y ejecuta allí `pnpm install --lockfile-only` y `pnpm audit`: si el aviso no vuelve, se puede quitar.

Las versiones nuevas no se adoptan en cuanto salen: pnpm no instala nada publicado hace menos de 3 días (`minimumReleaseAge` en `pnpm-workspace.yaml`) y Dependabot espera 7 días, o 14 en las versiones mayores de npm (`cooldown` en `.github/dependabot.yml`). Así un paquete comprometido tiene tiempo de detectarse y retirarse antes de llegar al sitio. Si un aviso de seguridad obliga a adoptar antes una versión, se añade a `minimumReleaseAgeExclude` con el aviso en un comentario.

### Auto-merge de Dependabot

Los PR de Dependabot con parches o versiones menores se fusionan solos cuando pasa el check `build`, y el sitio se publica después. Los de versiones mayores, o los grupos que incluyen alguna, esperan revisión. Si un PR falla, se queda abierto: lo que haya que hacer se ve en el check que falló. Las ramas se borran al fusionar: las de los PR que fusiona una persona, con el ajuste *Automatically delete head branches* del repositorio; las de Dependabot, con `--delete-branch` en el job `automerge`, porque ese ajuste no se aplica a los merges del `GITHUB_TOKEN`.

Lo hace el job `automerge` de `nextjs.yml`, que corre después de `build`. Fusiona con el `GITHUB_TOKEN` y luego lanza el mismo workflow sobre `main` con `gh workflow run`, porque un merge hecho con ese token no dispara el push a `main`. Por eso el job de despliegue usa `github.event_name != 'pull_request'` y no `== 'push'`: así también publica en los lanzamientos manuales. CodeQL no vuelve a correr sobre `main` tras esos merges; lo cubre su análisis semanal.

Si el merge falla (por ejemplo, porque el análisis de CodeQL del PR todavía no termina, que también es obligatorio en `main`), el PR se queda abierto: vuelve a lanzar el job `automerge` desde la ejecución del PR o intégralo a mano.

El check `build` es obligatorio para integrar en `main` (ruleset *Checks en PR*) y cubre lint, formato, auditoría de dependencias, pruebas unitarias, compilación con chequeo de tipos, peso del JavaScript y pruebas E2E. Nada se fusiona solo sin pasar todo eso.

Los PR de personas también pueden fusionarse solos: el ajuste *Allow auto-merge* del repositorio está activo. Con *Enable auto-merge* en el PR (o `gh pr merge --auto --merge`), GitHub lo integra cuando pasan `build` y el análisis de CodeQL, y la rama se borra con el ajuste de arriba.

`@cantoo/pdf-lib` es a propósito el fork mantenido de `pdf-lib`, que dejó de publicar versiones en 2022.

## Seguridad

Para reportar una vulnerabilidad, o si el sitio se ve comprometido, consulta [SECURITY.md](SECURITY.md).

### Content Security Policy

GitHub Pages no permite configurar cabeceras HTTP, así que la CSP va en una etiqueta `<meta>`. Eso no puede aplicar `frame-ancestors`, `X-Frame-Options` ni reportar violaciones; para eso haría falta un host que sirva cabeceras.

Sin `frame-ancestors`, otro sitio puede mostrar estas páginas dentro de un iframe (clickjacking). Es un riesgo aceptado: el sitio no tiene sesiones ni acciones que cambien algo en un servidor, y la página que lo incrusta no puede leer lo que se escribe en él. Si alguna vez se agrega algo así, hay que migrar a un host con cabeceras (Cloudflare Pages o Netlify, con un archivo `_headers`) y servir `frame-ancestors 'none'`, `X-Content-Type-Options: nosniff` y la CSP como cabecera.

La política se define en `lib/csp.mjs`. Next.js mete el payload de hidratación en `<script>` inline y, sin servidor, no hay nonces. Por eso:

- **En lo publicado**, `scripts/csp-hashes.mjs` inserta la CSP al principio del `<head>` de cada HTML de `out/` y autoriza sus scripts inline por hash. No hay `'unsafe-inline'` en `script-src`, así que un script inyectado o una URL `javascript:` quedan bloqueados. Las pruebas de humo lo comprueban.
- **En desarrollo** (`pnpm dev`), `app/layout.tsx` renderiza la misma CSP con `'unsafe-inline'`, porque los scripts cambian con cada recarga.

Toda herramienta que reciba texto para convertirlo en un archivo o enlace debe decodificarlo a un `Blob` (ver `lib/files.ts`), nunca asignarlo a un `href`.
