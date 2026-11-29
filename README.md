# AMAC Empleo — Aplicación web (React + Supabase + Vercel)

https://amac-react-rho.vercel.app

Proyecto final · Entrega 3 · **OT2026-WEB**
Miguel Osuna #646660

AMAC Empleo es una bolsa de trabajo para personas adultas mayores. Tiene tres tipos de usuario:

- **Candidatos:** buscan vacantes y se postulan.
- **Empresas:** publican vacantes y responden solicitudes.
- **AMAC:** aprueba a los candidatos.

Esta versión reescribe en **React** las páginas de la Entrega 2. Los datos se guardan en **PostgreSQL (Supabase)**, con inicio de sesión y seguridad por fila, y el sitio se publica en **Vercel**.

## Tecnologías

| Parte | Tecnología |
|---|---|
| Interfaz | React 19 + Vite, React Router 7 |
| Estilos | CSS propio de la Entrega 2 (variables CSS, sin frameworks) |
| Base de datos | PostgreSQL en Supabase |
| Usuarios | Supabase Auth (correo y contraseña) |
| Seguridad | Row Level Security (RLS) en todas las tablas |
| Publicación | Vercel, conectado a GitHub (HTTPS automático) |

## Cómo correr el proyecto en tu computadora

Requisito: **Node.js 20 o superior** (`node -v`).

```bash
npm install
```

Crea un archivo **`.env.local`** en la raíz con los datos de *Supabase → Project Settings → API Keys*, con este formato (puedes partir de `.env.example`):

```
VITE_SUPABASE_URL=https://<tu-proyecto>.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
```

```bash
npm run dev
```

Abre `http://localhost:5173`. Si cambias `.env.local`, detén el servidor y vuelve a correr `npm run dev`.

**Base de datos:** en *Supabase → SQL Editor* ejecuta `supabase/esquema.sql`. Después registra una empresa desde la app y ejecuta `supabase/vacantes-ejemplo.sql`, que carga 7 vacantes de ejemplo a nombre de esa empresa.

## Estructura

```
amac-react/
├── public/img/            ← logo e íconos SVG
├── src/
│   ├── main.jsx           ← punto de entrada: BrowserRouter + AuthProvider + estilos
│   ├── App.jsx            ← rutas (públicas, solo candidato, solo empresa)
│   ├── lib/
│   │   ├── supabase.js    ← cliente de Supabase (lee las variables de entorno)
│   │   ├── formato.js     ← dinero, fechas, teléfonos, listas de opciones, validaciones
│   │   └── formularios.js ← foco en el primer error, mensajes de registro
│   ├── context/AuthContext.jsx ← sesión y perfil del usuario conectado
│   ├── hooks/useTitulo.js ← título de la pestaña por página
│   ├── components/        ← piezas reutilizables
│   ├── pages/             ← una página por pantalla
│   └── styles/            ← CSS de la Entrega 2 + app.css
├── supabase/
│   ├── esquema.sql        ← SQL final: tablas, triggers, funciones y políticas RLS
│   └── vacantes-ejemplo.sql
├── vercel.json            ← todas las rutas van a index.html (React Router)
└── .env.example           ← nombres de las variables (sin valores)
```

## Rutas

| Ruta | Página | Acceso |
|---|---|---|
| `/` | Listado de vacantes con búsqueda y filtros | Todos |
| `/vacantes/:id` | Detalle de vacante, postularse y llamar | Todos (solo candidatos se postulan) |
| `/login` | Inicio de sesión | Todos |
| `/registro` | Registro de candidato | Todos |
| `/registro-empresa` | Registro de empresa | Todos |
| `/mis-solicitudes` | Mis solicitudes y cancelar | Solo candidato |
| `/empresa/vacantes` | Mis vacantes: pausar, reactivar y cerrar | Solo empresa |
| `/empresa/publicar` | Publicar vacante | Solo empresa |
| `/empresa/solicitudes` | Solicitudes recibidas y cambio de estatus | Solo empresa |
| `*` | Página 404 | Todos |

`RutaProtegida` manda a `/login` a quien no ha iniciado sesión, y a `/` a quien tiene otro rol. Esto **solo esconde pantallas**: la seguridad real está en las políticas RLS de la base de datos.

## Componentes reutilizables

| Componente | Props principales | Qué hace |
|---|---|---|
| `Encabezado` | — (lee `useAuth`) | Logo, menú según el rol, cerrar sesión, botón de ayuda (RF-052) |
| `Pie` | — | Enlaces, teléfono de AMAC y botón de alto contraste (`useState` + `useEffect`) |
| `TarjetaVacante` | `vacante` | Tarjeta del listado |
| `DatosConIcono` | `datos` | Lista de datos con ícono (ubicación, horario, sueldo…) |
| `EtiquetaEstatus` | `estatus` | Estatus con color, texto y punto |
| `CampoFormulario` | `id`, `etiqueta`, `obligatorio`, `ayuda`, `error`, `como` | `input`, `textarea` o `select` con `label`, ayuda y error accesibles |
| `ResumenErrores` | `errores` | Lista de errores con enlaces a cada campo |
| `Aviso` | `tipo`, `titulo` | Mensaje de éxito, información o error (`role="status"` / `"alert"`) |
| `EstadoVacio` | `icono`, `titulo` | Mensaje cuando no hay datos |
| `Cargando` | `texto` | Indicador de carga |
| `RutaProtegida` | `rol`, `children` | Protege rutas por rol (RF-010) |
| `Icono` | `nombre`, `grande` | Ícono SVG decorativo |

**Estado y efectos:**
- `ListadoVacantes` guarda la búsqueda y los filtros en `useState`. Un `useEffect` vuelve a consultar Supabase cuando cambian (`[busqueda, horario, categoria]`).
- `AuthContext` usa `useEffect` para escuchar `onAuthStateChange` y cargar el perfil del usuario.

## Base de datos

Diagrama del *Schema Visualizer* de Supabase:

![Diagrama de la base de datos: perfiles, vacantes y solicitudes](docs/diagrama.png)

Las mismas relaciones, en texto:

```mermaid
erDiagram
  AUTH_USERS ||--|| PERFILES : "id"
  PERFILES ||--o{ VACANTES : "empresa_id"
  PERFILES ||--o{ SOLICITUDES : "candidato_id"
  VACANTES ||--o{ SOLICITUDES : "vacante_id"
  PERFILES {
    uuid id PK
    text rol "candidato | empresa | admin"
    text nombre
    text telefono
    int edad "18 a 120"
    text colonia
    text experiencia
    text giro
    bool aprobado "RF-054"
  }
  VACANTES {
    bigint id PK
    uuid empresa_id FK
    text titulo
    numeric sueldo "mayor a 0"
    text ubicacion
    text horario
    text categoria
    text telefono_contacto "opcional"
    text estado "activa | pausada | cerrada"
  }
  SOLICITUDES {
    bigint id PK
    bigint vacante_id FK
    uuid candidato_id FK
    text estatus
    timestamptz creada_en
    timestamptz actualizada_en "RF-024"
  }
```

**Restricciones importantes:**
- `unique (vacante_id, candidato_id)` impide postularse dos veces (RF-004). Si alguien lo intenta, la base de datos responde con el error `23505`.
- Hay `check` en rol, edad, sueldo, horario, categoría, estado y estatus.
- Las llaves foráneas usan `on delete cascade`.

**Triggers:**
- `crear_perfil()` crea el perfil automáticamente al registrarse, con los datos que llegan en `options.data`. El rol solo puede quedar como `candidato` o `empresa`: aunque alguien mande `admin`, queda como candidato.
- `marcar_cambio_estatus()` guarda la fecha cada vez que cambia el estatus de una solicitud (RF-024). La pone el servidor, así que no se puede falsear desde el navegador.

### Políticas RLS

| Tabla | Política | Qué permite |
|---|---|---|
| perfiles | Cada quien ve su perfil | Leer solo tu propio perfil |
| perfiles | Todos ven los perfiles de empresas | Mostrar el nombre de la empresa en cada vacante |
| perfiles | La empresa ve a quien aplicó a sus vacantes | La empresa ve nombre, edad, colonia y experiencia solo de sus postulantes |
| perfiles | Cada quien edita su perfil | Editar solo tu perfil; con `grant` por columna nadie puede cambiarse `rol` ni `aprobado` |
| vacantes | Ver vacantes activas o las propias | El público ve solo vacantes activas; la empresa ve también sus pausadas y cerradas |
| vacantes | El candidato sigue viendo las vacantes a las que aplicó | Aunque la vacante se pause, el candidato la sigue viendo en sus solicitudes |
| vacantes | Solo empresas publican, a su nombre | Insertar solo si eres empresa y la vacante queda a tu nombre |
| vacantes | La empresa edita sus vacantes | Pausar, reactivar o cerrar solo tus vacantes |
| solicitudes | Candidato ve las suyas; empresa ve las de sus vacantes | Nadie ve solicitudes ajenas |
| solicitudes | Solo candidatos aprobados se postulan | Insertar solo a tu nombre, con estatus "Enviada" y si AMAC ya te aprobó (RF-054) |
| solicitudes | Candidato cancela si no está resuelta | Cancelar solo si está "Enviada" o "En revisión" (RF-006) |
| solicitudes | Empresa cambia el estatus | Pasar a "En revisión", "Aceptada" o "Rechazada" solo en solicitudes de tus vacantes y no canceladas |

Con `grant update (estatus)`, de una solicitud solo se puede modificar el estatus.

## Requerimientos implementados

| RF | Descripción | Estado |
|---|---|---|
| RF-001 | Listado de vacantes activas desde la base de datos | ✅ |
| RF-002 | Búsqueda por título o ubicación, sin distinguir mayúsculas | ✅ |
| RF-003 | Detalle de vacante | ✅ |
| RF-004 | Postularse; no se puede aplicar dos veces | ✅ |
| RF-005 | Mis solicitudes: fecha, vacante, empresa y estatus | ✅ |
| RF-006 | Cancelar solicitud con confirmación; no si ya fue aceptada o rechazada | ✅ |
| RF-007 | Filtros por horario y categoría | ✅ |
| RF-008 | Inicio de sesión con mensaje de error genérico | ✅ |
| RF-009 | Cerrar sesión | ✅ |
| RF-010 | Rutas protegidas por rol + RLS | ✅ |
| RF-011 | Registro de candidato | ✅ |
| RF-012 | Datos de contacto del candidato (teléfono, correo) | ✅ |
| RF-013 | Datos de perfil (edad, colonia, experiencia) y términos obligatorios | ✅ |
| RF-015 | Registro de empresa (versión simplificada) | ✅ |
| RF-019 | Publicar vacante con validación; teléfono solo si lo elige | ✅ |
| RF-020 | Mis vacantes con número de solicitudes | ✅ |
| RF-021 | Pausar, reactivar y cerrar vacantes | ✅ |
| RF-022 | Solicitudes recibidas: nombre, edad, colonia y experiencia | ✅ |
| RF-024 | Cambiar estatus (En revisión, Aceptada, Rechazada) y fecha del cambio | ✅ |
| RF-051 | Botón "Llamar" solo si la vacante tiene teléfono | ✅ |
| RF-052 | Botón de ayuda / llamar a AMAC en todas las páginas | ✅ |
| RF-054 | Solo candidatos aprobados se postulan (aprobación desde Table Editor) | ✅ |
| RF-030 | Confirmación de correo | 🟡 Funciona en el código, pero está desactivada en Supabase para la demo |
| RF-014 / RF-017 | Editar perfil | ❌ |
| RF-016 | Logo de empresa (Storage) | ❌ |
| RF-018 / RF-027 | Panel de administrador | ❌ |
| RF-029 | Recuperar contraseña | ❌ |
| RF-041 | Vacantes favoritas | ❌ |
| RF-055 | Proceso de selección por etapas | ❌ |

## Seguridad

- `.env.local` está en `.gitignore`: las llaves no se suben a GitHub.
- En el código solo se usa la **publishable key**. La `service_role` / *secret key* no aparece en ninguna parte.
- RLS está activado en las 3 tablas.
- Las contraseñas las maneja solo Supabase Auth; no se guardan en ninguna tabla propia.

## Accesibilidad y responsivo

Se conserva lo de la Entrega 2:
- Texto base de 18 px en `rem`.
- Botones y campos de 56 px.
- Foco visible.
- `label` en todos los campos.
- Contraste ≥ 4.5:1.
- Sin scroll horizontal de 320 a 1440 px.

Además:
- Al cambiar de página, el foco pasa al contenido y cambia el título de la pestaña.
- Los errores de formulario se anuncian con un resumen que enlaza a cada campo, y el foco va al primer campo con error.
- Los mensajes de éxito o error usan `role="status"` / `role="alert"`.

## Publicación en Vercel

1. En Vercel, importar el repositorio. Vite se detecta solo (`npm run build`, carpeta `dist`).
2. En **Environment Variables**, agregar `VITE_SUPABASE_URL` y `VITE_SUPABASE_PUBLISHABLE_KEY`.
3. `vercel.json` manda todas las rutas a `index.html`, para que funcione recargar páginas como `/mis-solicitudes`.
4. Cada `git push` a `main` publica una nueva versión.
