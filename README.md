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
├── services/             api.ts (cliente HTTP con token y manejo de 401/403)
├── utils/                formatCLP, formatDate, validators (RUT), downloadBlob
└── modules/<modulo>/     components/ pages/ services/ hooks/ types/
    auth · dashboard · sales · inventory · purchases · documents · alerts · reports · admin
```
Cada módulo se corresponde con un área del backend. Los `types/` son el contrato de datos.

## Roles y permisos
La SPA obtiene el perfil efectivo desde `GET /api/users/me?permisos=1`. No autoriza una visita protegida con el perfil almacenado del login. Al iniciar o restaurar sesión, navegar, volver a la pestaña o tras cambios relevantes, comprueba el perfil. Las rutas y botones muestran las operaciones habilitadas; la decisión definitiva corresponde al backend en cada petición protegida.

Un 401 de la sesión vigente cierra la sesión. Un 403 de una operación autenticada de la sesión vigente invalida los datos protegidos y pide comprobar el perfil, sin reintentar la operación. Se excluyen login, logout y la propia consulta `/users/me`; repetir el mismo GET denegado no dispara otra comprobación mientras no se reinicie el seguimiento o tenga éxito esa lectura. Un rechazo secundario no oculta una página a la que aún se tiene derecho. Una pestaña inactiva no recibe notificaciones de cambios en tiempo real.

## Conectar con el backend
1. En `.env`: `VITE_API_URL=http://localhost:3000/api` (ver `.env.example`) (ajustar al servidor real).
2. Consulte el contrato vigente en el repositorio hermano: [API v2](../SIGEM_back/docs/contrato-api-v2.md). La aplicación consume datos de la API del negocio autenticado.
3. Habilitar CORS para `http://localhost:5173`.

El frontend ya no trae datos de ejemplo: sin backend no se puede iniciar sesión.
Si el backend responde 401, el frontend cierra la sesión automáticamente.
Los mensajes del servidor se leen de `error.message` o `message`; si no están presentes se muestra un aviso de comunicación.

## Entrega local v2.0

[Manual del minimarket](../SIGEM_back/docs/manual-usuario-v2.md) · [Evidencia de seguridad y pruebas](../SIGEM_back/docs/validacion-c2-1.md). En la compilación comprobada se aprobaron las 41 pruebas frontend, typecheck y build. Persiste la advertencia de tamaño del paquete principal (875,69 kB sin comprimir). Esta evidencia local no certifica el ambiente remoto.
