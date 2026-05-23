🇬🇧 [English](#english) | 🇪🇸 [Español](#español)
- [Readme](README.md)
---

# English

# Development Journal

Chronological log of everything built, technical decisions made and problems solved.

---

## [Phase 1] Backend & Database

### Day 1 — 02/05/2026

**Done:**
- Created GitHub repository
- Installed PostgreSQL v16 locally via Homebrew on Mac
- Designed the complete database schema (6 tables)
- Created the `nido` database in PostgreSQL
- Created all 6 tables with relationships, constraints and correct types
- Initialized the Node.js backend project with `npm init`
- Installed all backend dependencies
- Created the base project structure
- Connected Express server to PostgreSQL successfully
- Built full authentication system: register, login and JWT middleware
- Tested all auth endpoints with Thunder Client

**Technical decisions:**
- Multi-user design from day one to avoid rewriting later
- UUIDs instead of numeric IDs for security
- Separate `investment_contributions` table from `investments` to calculate real return
- App named **Nido**
- README written in both English and Spanish in a single file

**Stack confirmed:**
| Part | Technology | Version |
|---|---|---|
| Backend | Node.js | v25.x |
| Backend framework | Express | v4.x |
| Database | PostgreSQL | v16.x |
| Query builder | pg (node-postgres) | v8.x |
| Authentication | JWT + bcrypt | — |

**Dependencies installed:**
- `express` — web server framework
- `pg` — PostgreSQL connector
- `bcryptjs` — password hashing
- `jsonwebtoken` — JWT creation and verification
- `dotenv` — environment variables
- `cors` — cross-origin resource sharing
- `nodemon` (dev) — auto-restart on file change

**Project structure created:**
```
nido/
└── backend/
    └── src/
        ├── controllers/
        │   └── auth.controller.js
        ├── routes/
        │   └── auth.routes.js
        ├── middleware/
        │   └── auth.middleware.js
        ├── db/
        │   └── index.js
        └── index.js
```

**Endpoints working:**
- `POST /api/auth/register` — creates a new user with hashed password, returns user + JWT
- `POST /api/auth/login` — validates credentials, returns user + JWT
- Private route middleware — blocks requests without valid JWT (401)

**Pending:**
- CRUD for transactions
- CRUD for categories
- CRUD for accounts
- Monthly summary endpoint
- CRUD for investments

---

### Day 2 — 23/05/2026

**Done:**
- Fixed `.env` path resolution so `dotenv` finds the file from any working directory
- Built CRUD for categories: `GET/POST /api/categories`, `PUT/DELETE /api/categories/:id`
- Built CRUD for accounts: `GET/POST /api/accounts`, `PUT/DELETE /api/accounts/:id`
- Built CRUD for transactions: `GET/POST /api/transactions`, `PUT/DELETE /api/transactions/:id`
  - `GET /api/transactions` supports optional filters: `type`, `categoryId`, `accountId`, `startDate`, `endDate`
  - `POST/PUT/DELETE` auto-update the account balance using SQL transactions (BEGIN/COMMIT/ROLLBACK)
- Protected all new routes with JWT auth middleware
- Added global error handler middleware
- Tested all endpoints end-to-end with curl (register → create category → create account → create transaction → balance update verified)
- Updated stack actual versions in README (Express v5, Node v25)

**Technical decisions:**
- Auto-update account balance on every transaction create/update/delete to keep data consistent without manual reconciliation
- SQL transactions (BEGIN/COMMIT/ROLLBACK) for balance updates to prevent partial updates if something fails
- Filters on GET transactions implemented via dynamic query building (safe parameterised queries) to allow flexible filtering without over-fetching
- Error handler returns `err.message` in development to ease debugging

**Problems and solutions:**
- `dotenv` wasn't loading `.env` because it was looking in the project root instead of `backend/` → fixed by passing explicit `{ path: path.join(__dirname, '../.env') }`
- Express 5 didn't have `timeout` available on macOS for the test script → used background process with `kill`

**Pending:**
- CRUD for investments
- Frontend (React + Vite + Tailwind)
- Tests

---

### Day 3 — 24/05/2026

**Done:**
- Created `.gitignore` with `node_modules/`, `.env`, `*.log` rules
- Removed `node_modules/` and `.env` from git tracking with `git rm --cached`
- Built monthly summary endpoint: `GET /api/summary/monthly?year=&month=`
  - Returns `totalIncome`, `totalExpense`, `balance`, and `categories[]` with individual totals and percentages
  - Defaults to current year/month when not specified
- Tested summary endpoint with 4 sample transactions (2500€ income, 330€ expenses → 76% Comida, 24% Transporte)

**Technical decisions:**
- Percentage calculated server-side and rounded to integer for cleaner frontend display
- Summary runs 3 independent queries (income, expense, byCategory) for clarity; performance is fine at this scale

**Problems and solutions:**
- `git rm --cached` locked the index on first attempt → removed `.git/index.lock` and retried

**Pending:**
- Frontend (React + Vite + Tailwind)
- CRUD for investments
- Tests

---

---


---

# Español

# Diario de desarrollo

Registro cronológico de todo lo que se va construyendo, decisiones técnicas tomadas y problemas resueltos.

---

## [Fase 1] Backend y base de datos

### Día 1 — 02/05/2026

**Hecho:**
- Creado el repositorio en GitHub
- Instalado PostgreSQL v16 en local con Homebrew en Mac
- Diseñado el esquema completo de la base de datos (6 tablas)
- Creada la base de datos `nido` en PostgreSQL
- Creadas las 6 tablas con todas sus relaciones, restricciones y tipos correctos
- Inicializado el proyecto backend Node.js con `npm init`
- Instaladas todas las dependencias del backend
- Creada la estructura base del proyecto
- Conectado el servidor Express a PostgreSQL correctamente
- Construido el sistema de autenticación completo: registro, login y middleware JWT
- Probados todos los endpoints de autenticación con Thunder Client

**Decisiones técnicas:**
- Diseño multi-usuario desde el primer día para no tener que reescribir después
- UUIDs en vez de IDs numéricos por seguridad
- Tabla `investment_contributions` separada de `investments` para calcular rentabilidad real
- La app se llama **Nido**
- README escrito en inglés y español en un único archivo

**Stack confirmado:**
| Parte | Tecnología | Versión |
|---|---|---|
| Backend | Node.js | v25.x |
| Framework backend | Express | v4.x |
| Base de datos | PostgreSQL | v16.x |
| Query builder | pg (node-postgres) | v8.x |
| Autenticación | JWT + bcrypt | — |

**Dependencias instaladas:**
- `express` — framework servidor web
- `pg` — conector a PostgreSQL
- `bcryptjs` — cifrado de contraseñas
- `jsonwebtoken` — creación y verificación de JWT
- `dotenv` — variables de entorno
- `cors` — acceso entre dominios
- `nodemon` (dev) — reinicio automático al guardar

**Estructura del proyecto creada:**
```
nido/
└── backend/
    └── src/
        ├── controllers/
        │   └── auth.controller.js
        ├── routes/
        │   └── auth.routes.js
        ├── middleware/
        │   └── auth.middleware.js
        ├── db/
        │   └── index.js
        └── index.js
```

**Endpoints funcionando:**
- `POST /api/auth/register` — crea un usuario nuevo con contraseña cifrada, devuelve usuario + JWT
- `POST /api/auth/login` — valida credenciales, devuelve usuario + JWT
- Middleware de ruta privada — bloquea peticiones sin JWT válido (401)

**Pendiente:**
- CRUD de transacciones
- CRUD de categorías
- CRUD de cuentas
- Endpoint de resumen mensual
- CRUD de inversiones

---

### Día 3 — 24/05/2026

**Hecho:**
- Creado `.gitignore` con reglas para `node_modules/`, `.env`, `*.log`
- Eliminados `node_modules/` y `.env` del tracking de git con `git rm --cached`
- Construido endpoint de resumen mensual: `GET /api/summary/monthly?year=&month=`
  - Devuelve `totalIncome`, `totalExpense`, `balance` y `categories[]` con totales y porcentajes individuales
  - Por defecto usa el año/mes actual si no se especifican
- Probado endpoint con 4 transacciones de ejemplo (2500€ ingreso, 330€ gastos → 76% Comida, 24% Transporte)

**Decisiones técnicas:**
- Porcentaje calculado en servidor y redondeado a entero para una visualización más limpia en el frontend
- Resumen ejecuta 3 consultas independientes (ingresos, gastos, por categoría) para claridad; el rendimiento es suficiente a esta escala

**Problemas y soluciones:**
- `git rm --cached` bloqueó el índice en el primer intento → eliminado `.git/index.lock` y reintentado

**Pendiente:**
- Frontend (React + Vite + Tailwind)
- CRUD de inversiones
- Tests

---

### Día 2 — 23/05/2026

**Hecho:**
- Corregida la resolución de ruta de `.env` para que `dotenv` encuentre el archivo desde cualquier directorio
- Construido CRUD de categorías: `GET/POST /api/categories`, `PUT/DELETE /api/categories/:id`
- Construido CRUD de cuentas: `GET/POST /api/accounts`, `PUT/DELETE /api/accounts/:id`
- Construido CRUD de transacciones: `GET/POST /api/transactions`, `PUT/DELETE /api/transactions/:id`
  - `GET /api/transactions` con filtros opcionales: `type`, `categoryId`, `accountId`, `startDate`, `endDate`
  - `POST/PUT/DELETE` actualizan automáticamente el saldo de la cuenta usando transacciones SQL (BEGIN/COMMIT/ROLLBACK)
- Protegidas todas las rutas nuevas con middleware JWT
- Añadido middleware global de manejo de errores
- Probados todos los endpoints end-to-end con curl (registro → crear categoría → crear cuenta → crear transacción → verificación de saldo actualizado)
- Actualizadas las versiones reales del stack en README (Express v5, Node v25)

**Decisiones técnicas:**
- Actualización automática del saldo de cuenta en cada creación/modificación/borrado de transacción para mantener datos consistentes sin reconciliación manual
- Transacciones SQL (BEGIN/COMMIT/ROLLBACK) para las actualizaciones de saldo y evitar actualizaciones parciales si algo falla
- Filtros en GET transactions implementados con construcción dinámica de consultas (parámetros seguros) para permitir filtrado flexible sin sobredescarga
- El error handler devuelve `err.message` en desarrollo para facilitar la depuración

**Problemas y soluciones:**
- `dotenv` no cargaba `.env` porque buscaba en la raíz del proyecto en vez de en `backend/` → corregido pasando `{ path: path.join(__dirname, '../.env') }` explícito
- Express 5 no tenía `timeout` disponible en macOS para el script de test → usado proceso en segundo plano con `kill`

**Pendiente:**
- Endpoint de resumen mensual (`GET /api/summary/monthly`)
- CRUD de inversiones
- Frontend (React + Vite + Tailwind)
- Reglas .gitignore
- Tests

---

<!-- Copia este bloque para cada nuevo día de trabajo -->
<!--
### Día X — DD/MM/YYYY

**Hecho:**
-

**Decisiones técnicas:**
-

**Problemas y soluciones:**
-

**Pendiente:**
-->

