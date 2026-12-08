<p align="center">
  <img src="docs/assets/emblem.svg" alt="Emblema de Sinete: un sello de lacre con una rosa de los vientos" width="96" height="96">
</p>

<h1 align="center">Sinete</h1>

<p align="center">
  La comunidad brasileña de letterboxing: esconde cajas, sigue pistas y colecciona sellos tallados a mano por los senderos del país.
</p>

<p align="center">
  <a href="README.md">English</a> · <a href="README.pt-BR.md">Português</a> · <strong>Español</strong>
</p>

<p align="center">
  <a href="https://github.com/Takesh0s/sinete/actions/workflows/ci.yml"><img src="https://github.com/Takesh0s/sinete/actions/workflows/ci.yml/badge.svg?branch=main" alt="Estado del CI"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-AGPL--3.0-a3312a" alt="Licencia: AGPL-3.0"></a>
  <img src="https://img.shields.io/badge/Next.js-16-1f2a36?logo=nextdotjs" alt="Next.js 16">
  <img src="https://img.shields.io/badge/TypeScript-strict-2f5d3a?logo=typescript&logoColor=white" alt="TypeScript strict">
  <img src="https://img.shields.io/badge/PostgreSQL-16-1f2a36?logo=postgresql&logoColor=white" alt="PostgreSQL 16">
</p>

![Página de inicio de Sinete en escritorio](docs/assets/screenshots/home.png)

## Acerca del proyecto

El **letterboxing** es una búsqueda del tesoro al aire libre que nació en Inglaterra en la década de 1850. Alguien esconde una caja impermeable con un libro de registro y un sello de goma tallado a mano en un parque o sendero, y publica una pista hecha de puntos de referencia, pasos y rumbos de brújula. Quien la encuentra sella el libro de la caja con su propio sello de firma y se lleva la impresión del sello de la caja en su libro personal.

**Sinete** quiere ser la primera plataforma creada para la comunidad brasileña de letterboxing. Está abierta a todas las personas y nació en un club de Conquistadores (_Desbravadores_), donde el letterboxing tiene su propia especialidad, por lo que la privacidad y la seguridad de los miembros más jóvenes forman parte del proyecto desde el principio.

> **Estado:** prototipo web en desarrollo activo. La experiencia principal está completa y funciona con una base de datos real; las funciones de comunidad, las guías y el panel de clubes están previstos para las próximas versiones. La interfaz está en portugués de Brasil.

## Funcionalidades

| Área                      | Qué hace                                                                                                                                                                       |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Cuenta**                | Registro con nombre de sendero, inicio y cierre de sesión.                                                                                                                     |
| **Explorar**              | Búsqueda por ciudad, parque o nombre; filtros por tipo de caja, dificultad, atributos, tipo de sendero, estado y distancia; ordenación; mapa ilustrado.                        |
| **Página de la caja**     | Pista paso a paso, pista extra oculta (spoiler), descarga para uso sin conexión e impresión, libro de registro, progreso de la serie y lista "Quiero encontrarla".             |
| **Registrar ("sinetar")** | Registro de hallazgo o intento, estado de la caja, valoración privada y mensaje para todos o solo para el dueño, además de otras cajas de la misma serie.                      |
| **Plantar**               | Asistente en cuatro pasos con borrador, constructor de pistas (referencia, pasos, rumbo y texto libre), sello, atributos y visibilidad. Las cajas publicadas se pueden editar. |
| **Mi libro**              | Sellos coleccionados en páginas de libro, intentos, cajas plantadas, lista de deseos, sello de firma y libro público o privado.                                                |
| **En todo el sitio**      | Diseño adaptable para escritorio y celular, modos claro y oscuro, marcado semántico y navegación completa con teclado.                                                         |

<table>
  <tr>
    <td width="50%"><img src="docs/assets/screenshots/explore.png" alt="Página Explorar con filtros y mapa"></td>
    <td width="50%"><img src="docs/assets/screenshots/plant-dark.png" alt="Asistente para plantar en modo oscuro"></td>
  </tr>
  <tr>
    <td><img src="docs/assets/screenshots/logbook.png" alt="Libro de registro con sellos coleccionados"></td>
    <td><img src="docs/assets/screenshots/mobile.png" alt="Página de la caja, Explorar y registro en el celular"></td>
  </tr>
</table>

## Privacidad desde el diseño

En el letterboxing la pista es el juego, y participan personas de todas las edades. Estas reglas se aplican en el servidor y están cubiertas por pruebas:

- El escondite exacto de una caja **nunca se solicita ni se almacena**, solo una posición redondeada a aproximadamente 1 km.
- Las cajas misterio, bonus y viajeras nunca exponen su lugar, distancia ni marcador en el mapa, ni siquiera mediante la búsqueda.
- La pista de una caja bonus solo se muestra a quienes encontraron su caja madre.
- Las valoraciones son privadas: la API solo devuelve promedios. Las direcciones de correo nunca salen del servidor.
- Cada lectura y escritura sigue las mismas reglas de visibilidad, y el libro de registro empieza privado.

Las cuentas de menores de 18 años exigirán la confirmación de un responsable antes de que el sitio se abra al público (ver la [hoja de ruta](#hoja-de-ruta)).

Más información en la [descripción de la arquitectura](docs/ARCHITECTURE.md#privacy-model) y en el [ADR 0003](docs/adr/0003-store-only-approximate-locations.md) (en inglés).

## Tecnologías

| Capa          | Tecnología                                                                                                                                                                      |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Framework     | [Next.js 16](https://nextjs.org) (App Router), [React 19](https://react.dev)                                                                                                    |
| Lenguaje      | [TypeScript](https://www.typescriptlang.org) en modo estricto                                                                                                                   |
| Base de datos | [PostgreSQL 16](https://www.postgresql.org) con [Drizzle ORM](https://orm.drizzle.team) y migraciones versionadas                                                               |
| Validación    | [Zod](https://zod.dev)                                                                                                                                                          |
| Autenticación | Sesiones en el servidor con cookies HttpOnly y contraseñas con [Argon2id](https://github.com/napi-rs/node-rs)                                                                   |
| Estilos       | CSS escrito a mano sobre los tokens de diseño de Figma                                                                                                                          |
| Calidad       | [Vitest](https://vitest.dev), [ESLint](https://eslint.org), [Prettier](https://prettier.io), [commitlint](https://commitlint.js.org), [Husky](https://typicode.github.io/husky) |
| CI            | GitHub Actions, CodeQL y Dependabot                                                                                                                                             |

Las razones de cada elección están registradas en los [Architecture Decision Records](docs/adr/README.md) (en inglés).

## Cómo empezar

### Requisitos

- [Node.js](https://nodejs.org) 26, como en [`.nvmrc`](.nvmrc) (22.22 o más reciente también funciona)
- [Docker](https://www.docker.com) o cualquier instancia de PostgreSQL 16

### Ejecución local

```bash
git clone https://github.com/Takesh0s/sinete.git
cd sinete

docker compose up -d     # inicia PostgreSQL
cp .env.example .env     # crea el archivo de variables de entorno
npm install              # instala las dependencias y los hooks de Git
npm run db:setup         # aplica las migraciones y carga los datos de demostración
npm run dev              # inicia el servidor de desarrollo
```

Abre <http://localhost:3000> e inicia sesión con la cuenta de demostración **`sabia@sinete.dev`** / **`trilha do cerrado`**.

Para ver el diseño móvil, usa el modo de dispositivo del navegador en 412 × 917 (Android) o 440 × 956 (iOS).

### Variables de entorno

| Variable            | Descripción                                                          |
| ------------------- | -------------------------------------------------------------------- |
| `DATABASE_URL`      | Cadena de conexión de PostgreSQL usada por la aplicación             |
| `TEST_DATABASE_URL` | Base de datos usada por las pruebas. **Se borra en cada ejecución.** |
| `APP_URL`           | URL pública del sitio, usada en enlaces absolutos                    |

## Scripts

| Comando                                   | Descripción                                                    |
| ----------------------------------------- | -------------------------------------------------------------- |
| `npm run dev`                             | Inicia el servidor de desarrollo                               |
| `npm run build` / `npm start`             | Genera y ejecuta la versión de producción                      |
| `npm test`                                | Ejecuta las pruebas                                            |
| `npm run lint` / `npm run lint:fix`       | Revisa (y corrige) problemas de lint                           |
| `npm run format` / `npm run format:check` | Formatea (o revisa) el código con Prettier                     |
| `npm run typecheck`                       | Verifica los tipos del proyecto                                |
| `npm run db:generate`                     | Crea una migración después de cambiar `src/db/schema.ts`       |
| `npm run db:migrate`                      | Aplica las migraciones pendientes                              |
| `npm run db:seed`                         | **Borra todos los datos** y carga la comunidad de demostración |
| `npm run db:setup`                        | Ejecuta `db:migrate` y `db:seed`                               |

## Estructura del proyecto

```
src/
  app/          Rutas, layouts y la API REST (/api/v1)
  components/   Componentes del sistema de diseño
  db/           Esquema, ejecución de migraciones y datos de demostración
  lib/          Autenticación, validación, vocabulario del dominio y utilidades
  server/       Reglas de negocio (servicios)
  styles/       Tokens de diseño, estilos base, de componentes y de páginas
  proxy.ts      Content Security Policy de todas las páginas
tests/          Pruebas unitarias y de servicios
docs/           Arquitectura, registros de decisiones y capturas de pantalla
```

La [descripción de la arquitectura](docs/ARCHITECTURE.md) detalla las capas, el modelo de datos y el ciclo de una solicitud.

## API

Todas las rutas están bajo `/api/v1` y devuelven `{ "data": … }` en caso de éxito o `{ "error": { "code", "message", "fields?" } }` en caso de error.

| Método y ruta                          | Autenticación | Descripción                                                           |
| -------------------------------------- | ------------- | --------------------------------------------------------------------- |
| `POST /auth/register`                  | —             | Crea la cuenta e inicia la sesión                                     |
| `POST /auth/login`                     | —             | Inicia la sesión (8 intentos fallidos la bloquean durante 15 minutos) |
| `POST /auth/logout`                    | —             | Cierra la sesión actual                                               |
| `GET /me`                              | opcional      | Usuario actual, o `null`                                              |
| `PATCH /me`                            | obligatoria   | Actualiza el sello de firma y la visibilidad del libro                |
| `GET /me/logbook`                      | obligatoria   | Libro de registro completo del usuario                                |
| `GET /boxes`                           | opcional      | Lista cajas con los mismos filtros de la página Explorar              |
| `POST /boxes`                          | obligatoria   | Crea una caja, como borrador o publicada                              |
| `GET /boxes/:slug`                     | opcional      | Detalles de una caja                                                  |
| `PUT /boxes/:slug`                     | dueño         | Actualiza una caja                                                    |
| `POST /boxes/:slug/logs`               | obligatoria   | Registra un hallazgo o un intento                                     |
| `PUT` / `DELETE /boxes/:slug/wishlist` | obligatoria   | Agrega o quita de la lista de deseos                                  |
| `GET /stats`                           | —             | Estadísticas de la comunidad                                          |

`GET /api/health` verifica la conexión con la base de datos para el monitoreo.

## Despliegue

1. Crea una base de datos PostgreSQL (por ejemplo, Neon, Supabase o Railway).
2. Configura `DATABASE_URL`, `APP_URL` y `CLIENT_IP_HEADER` en la plataforma de alojamiento (por ejemplo, Vercel, donde el encabezado es `x-real-ip`). En Supabase, usa la cadena de conexión del pooler, configura `DATABASE_CA_CERT` con el certificado de **Database settings › SSL configuration** y desactiva la **Data API**: Sinete se conecta directamente a PostgreSQL y todas las tablas tienen row level security sin políticas. Deja `SIGNUPS_OPEN` sin valor, lo que mantiene cerrado el registro público, hasta que las cuentas de menores de 18 años requieran la confirmación de un responsable.
3. Ejecuta `npm run db:migrate` contra la base de datos de producción.
4. Despliega usando `npm run build` como comando de compilación.

> [!WARNING]
> Nunca ejecutes `npm run db:seed` en producción: el comando borra todos los datos existentes. El script se niega a ejecutarse en una base de datos que no sea local, salvo que pases `--force`, y en ese caso también exige `SEED_DEMO_PASSWORD` (15 caracteres o más), para que la contraseña pública de demostración nunca funcione en un sitio publicado.

## Hoja de ruta

- [ ] Cuentas de menores de 18 años confirmadas por un responsable
- [ ] Exportar y eliminar mi cuenta; política de privacidad
- [ ] Denunciar y moderar contenido
- [ ] Comunidad: encuentros, foro, intercambios por correo, seguimiento de cajas viajeras y mensajes privados
- [ ] Aprende: guías y glosario
- [ ] Clubes: panel del consejero para seguir las especialidades de letterboxing
- [ ] Subir una foto de la impresión del sello
- [ ] Recuperación de contraseña y confirmación de correo
- [ ] Mapa interactivo (OpenStreetMap) que mantenga las posiciones aproximadas
- [ ] Límite de intentos compartido entre instancias (Redis)
- [ ] Aplicación móvil sobre la misma API

El trabajo planificado se sigue en los [issues](https://github.com/Takesh0s/sinete/issues), los sprints en el [tablero del proyecto](https://github.com/users/Takesh0s/projects/4) y las versiones en los [milestones](https://github.com/Takesh0s/sinete/milestones).

## Cómo contribuir

Las contribuciones son bienvenidas. El proyecto sigue Git Flow, Conventional Commits y pull requests revisados; lee la [guía de contribución](CONTRIBUTING.md) (en inglés) antes de abrir uno y respeta el [código de conducta](CODE_OF_CONDUCT.md). Las vulnerabilidades deben informarse de forma privada, como se describe en la [política de seguridad](SECURITY.md).

## Licencia

Sinete es software libre con licencia [GNU Affero General Public License v3.0](LICENSE). Puedes usarlo, estudiarlo, modificarlo y compartirlo; si ofreces una versión modificada como servicio público, debes publicar su código fuente bajo la misma licencia.

© 2026 [Luiz Phillipe de Souza Santos](https://github.com/Takesh0s)
