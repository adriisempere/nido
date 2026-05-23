# Nido — Especificación del proyecto

> Aplicación web de gestión financiera personal con seguimiento de gastos, ingresos y (en fases posteriores) inversiones asistidas por IA.

---

## 1. Visión general

Nido es una app web que permite a un usuario registrado llevar un control completo de su dinero: ver en qué gasta, cuánto ingresa, en qué categorías, y con qué cuentas. La interfaz debe ser clara, rápida y útil en el día a día.

El nombre refleja la idea de "hacer nido": construir una base económica sólida desde casa, con orden y visión a largo plazo.

---

## 2. Stack tecnológico

### Backend
| Capa | Tecnología |
|---|---|
| Runtime | Node.js |
| Lenguaje | TypeScript |
| Framework | Express 5 |
| Base de datos | PostgreSQL |
| ODM | pg (node-postgres) |
| Autenticación | JWT + bcryptjs |
| Variables de entorno | dotenv |
| Dev | nodemon + tsc --watch + concurrently |

### Frontend
| Capa | Tecnología |
|---|---|
| Framework | React (Vite) |
| Lenguaje | TypeScript |
| Estilos | Tailwind CSS |
| Estado global | Context API o Zustand (a decidir en Fase 1) |
| HTTP | Axios o fetch nativo |
| Gráficos | Recharts |

---

## 3. Fases del proyecto

### Fase 1 — Core financiero (prioridad máxima)

La base de la app. Todo lo demás depende de que esto funcione bien.

**Backend:**
- Gestión de cuentas (cuenta corriente, ahorro, efectivo, etc.)
- Categorías (predefinidas + personalizables por usuario)
- Transacciones (gastos e ingresos con fecha, importe, categoría y cuenta)
- Endpoints REST protegidos con JWT

**Frontend:**
- Login y registro
- Dashboard con resumen mensual (saldo, gastos, ingresos)
- Listado de transacciones con filtros (fecha, categoría, cuenta)
- CRUD de transacciones
- CRUD de cuentas y categorías
- Gráficos básicos (distribución por categoría, evolución mensual)

---

### Fase 2 — Inversiones

Una vez que el core está estable, se añade la sección de inversiones.

**Restricción importante:** no se moverá dinero real ni se conectará a brokers. La app registra inversiones manualmente (como hace con los gastos) y muestra datos de mercado de forma informativa.

**Funcionalidades:**
- Registro manual de posiciones (qué activo, cuántas unidades, a qué precio)
- Datos de mercado en tiempo real o diferido (Yahoo Finance API o Alpha Vantage)
- Cálculo de rentabilidad (precio de compra vs. precio actual)
- Sección de "watchlist" para seguir activos sin haberlos comprado

---

### Fase 3 — Asistente IA

Con datos reales del usuario acumulados en Fase 1 y 2, se añade un asistente que analiza y recomienda.

**Funcionalidades:**
- Chat con asistente financiero basado en Claude API
- Análisis de patrones de gasto del usuario
- Sugerencias personalizadas (reducir X categoría, diversificar inversiones)
- Resúmenes automáticos mensuales

---

## 4. Base de datos — esquema completo (Fase 1)

### Tabla: `users`
| Columna | Tipo | Descripción |
|---|---|---|
| id | UUID PK | Identificador único |
| email | VARCHAR UNIQUE | Email del usuario |
| password_hash | VARCHAR | Hash bcrypt |
| name | VARCHAR | Nombre visible |
| created_at | TIMESTAMP | Fecha de registro |

---

### Tabla: `accounts`
Representa las cuentas del usuario (banco, efectivo, tarjeta, etc.).

| Columna | Tipo | Descripción |
|---|---|---|
| id | UUID PK | Identificador |
| user_id | UUID FK → users | Propietario |
| name | VARCHAR | Ej: "BBVA Cuenta corriente" |
| type | ENUM | checking / savings / cash / credit / investment |
| currency | VARCHAR(3) | Ej: "EUR", "USD" |
| balance | DECIMAL(12,2) | Saldo actual |
| color | VARCHAR(7) | Color hex para la UI |
| created_at | TIMESTAMP | Fecha de creación |

---

### Tabla: `categories`
Categorías para clasificar transacciones. Hay categorías del sistema (globales) y categorías personalizadas del usuario.

| Columna | Tipo | Descripción |
|---|---|---|
| id | UUID PK | Identificador |
| user_id | UUID FK → users | NULL si es categoría del sistema |
| name | VARCHAR | Ej: "Alimentación", "Ocio" |
| type | ENUM | expense / income / both |
| icon | VARCHAR | Nombre del icono (ej: "shopping-cart") |
| color | VARCHAR(7) | Color hex |
| is_system | BOOLEAN | true si viene predefinida |

---

### Tabla: `transactions`
El núcleo de la app. Cada gasto o ingreso es una transacción.

| Columna | Tipo | Descripción |
|---|---|---|
| id | UUID PK | Identificador |
| user_id | UUID FK → users | Propietario |
| account_id | UUID FK → accounts | Cuenta afectada |
| category_id | UUID FK → categories | Categoría |
| type | ENUM | expense / income |
| amount | DECIMAL(12,2) | Siempre positivo |
| description | VARCHAR | Descripción libre |
| date | DATE | Fecha de la transacción |
| created_at | TIMESTAMP | Fecha de registro |

---

### Tabla: `transfers` *(opcional en Fase 1)*
Transferencias entre cuentas propias del usuario. Se registran como dos transacciones vinculadas.

| Columna | Tipo | Descripción |
|---|---|---|
| id | UUID PK | Identificador |
| user_id | UUID FK → users | Propietario |
| from_account_id | UUID FK → accounts | Cuenta origen |
| to_account_id | UUID FK → accounts | Cuenta destino |
| amount | DECIMAL(12,2) | Importe transferido |
| description | VARCHAR | Nota opcional |
| date | DATE | Fecha |
| created_at | TIMESTAMP | Fecha de registro |

---

## 5. API REST — endpoints Fase 1

Todos los endpoints (excepto auth) requieren header: `Authorization: Bearer <token>`

### Auth
```
POST   /api/auth/register     → Registro de usuario
POST   /api/auth/login        → Login, devuelve JWT
GET    /api/auth/me           → Datos del usuario autenticado
```

### Accounts
```
GET    /api/accounts          → Listar cuentas del usuario
POST   /api/accounts          → Crear cuenta
PUT    /api/accounts/:id      → Editar cuenta
DELETE /api/accounts/:id      → Eliminar cuenta
```

### Categories
```
GET    /api/categories        → Listar categorías (sistema + propias)
POST   /api/categories        → Crear categoría personalizada
PUT    /api/categories/:id    → Editar categoría propia
DELETE /api/categories/:id    → Eliminar categoría propia
```

### Transactions
```
GET    /api/transactions      → Listar con filtros (fecha, cuenta, categoría, tipo)
POST   /api/transactions      → Crear transacción
PUT    /api/transactions/:id  → Editar transacción
DELETE /api/transactions/:id  → Eliminar transacción
GET    /api/transactions/summary → Resumen agregado (para dashboard)
```

### Transfers *(opcional Fase 1)*
```
GET    /api/transfers         → Listar transferencias
POST   /api/transfers         → Crear transferencia
```

---

## 6. Estructura de carpetas prevista

### Backend (`/backend/src/`)
```
src/
├── types/
│   └── express.d.ts          ← extensión de Request con user
├── db/
│   └── index.ts              ← pool de conexión
├── middleware/
│   └── auth.middleware.ts    ← verificación JWT
├── models/                   ← tipos TypeScript de cada entidad
│   ├── user.model.ts
│   ├── account.model.ts
│   ├── category.model.ts
│   └── transaction.model.ts
├── controllers/
│   ├── auth.controller.ts
│   ├── accounts.controller.ts
│   ├── categories.controller.ts
│   └── transactions.controller.ts
├── routes/
│   ├── auth.routes.ts
│   ├── accounts.routes.ts
│   ├── categories.routes.ts
│   └── transactions.routes.ts
└── index.ts                  ← entrada principal
```

### Frontend (`/frontend/src/`)
```
src/
├── api/                      ← funciones de llamada a la API
├── components/               ← componentes reutilizables
├── pages/                    ← una carpeta por ruta principal
│   ├── Auth/
│   ├── Dashboard/
│   ├── Transactions/
│   ├── Accounts/
│   └── Categories/
├── context/                  ← estado global (AuthContext, etc.)
├── hooks/                    ← custom hooks
├── types/                    ← tipos TypeScript compartidos
└── App.tsx
```

---

## 7. Decisiones de diseño

- **UUID en vez de enteros** para los IDs: evita enumerar recursos y es más seguro para una API pública.
- **`amount` siempre positivo** en transacciones: el campo `type` (expense/income) determina el signo. Evita confusión con valores negativos.
- **Categorías del sistema separadas de las personalizadas** mediante `is_system` y `user_id NULL`: el usuario ve todas, pero solo puede editar/borrar las suyas.
- **Balance actualizado en `accounts`**: se recalcula en cada operación en vez de derivarse siempre de las transacciones, para mejor rendimiento en el dashboard.
- **JWT sin refresh token en Fase 1**: expiración de 7 días es suficiente para empezar. Se puede añadir refresh token en Fase 2.

---

## 8. Lo que NO está en el alcance (por ahora)

- Conexión a bancos reales (Open Banking / PSD2)
- Ejecución real de inversiones (requiere licencia financiera MiFID II)
- App móvil nativa (la web responsive cubre el caso de uso inicial)
- Multi-moneda con conversión automática (soporte de moneda por cuenta, sin conversión)
- Presupuestos y alertas (candidato para Fase 2)
