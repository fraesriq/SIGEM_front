# SIGEM-Pyme · Frontend

## Scripts
| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Build de producción |
| `npm run typecheck` | Revisa los tipos de TypeScript |
| `npm test` | Pruebas con Vitest |

## Estructura
```
src/
├── components/ui/        DataTable, StatusBadge, KpiCard, PageHeader, ReadOnlyNotice
├── components/layout/    MainLayout, Sidebar, Topbar
├── context/              AuthContext (sesión y permisos), ToastContext (avisos)
├── hooks/                useDebounce
├── router/               AppRouter, ProtectedRoute, navItems (menú + inicio por rol)
├── services/             api.ts (cliente Axios con token y manejo de 401)
├── utils/                formatCLP, formatDate, validators (RUT), downloadBlob
└── modules/<modulo>/     components/ pages/ services/ hooks/ types/
    auth · dashboard · sales · inventory · purchases · documents · alerts · reports · admin
```
Cada módulo se corresponde con un área del backend. Los `types/` son el contrato de datos.

## Roles y permisos
El login devuelve `permisos: ["ventas:ver", "ventas:crear", ...]` (formato `modulo:accion`, igual que la tabla `permiso`).
- `ProtectedRoute permiso="..."` protege rutas; `can('ventas:crear')` oculta botones.
- Es solo experiencia de usuario: **el backend debe validar cada petición**.
- Los permisos de cada rol los entrega el backend en el login; el frontend no los define.

## Conectar con el backend
1. En `.env`: `VITE_API_URL=http://localhost:3000/api` (ver `.env.example`) (ajustar al servidor real).
2. El backend implementa los endpoints de `docs/CONTRATO_API.md` devolviendo JSON con la forma de los `types/`.
3. Habilitar CORS para `http://localhost:5173`.

El frontend ya no trae datos de ejemplo: sin backend no se puede iniciar sesión.
Si el backend responde 401, el frontend cierra la sesión automáticamente.
Los errores se muestran con el campo `message` de la respuesta (`{ "message": "..." }`).
