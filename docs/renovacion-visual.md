# SIGEM-Pyme · Renovación visual aprobada

El propietario aprobó la renovación visual el 16 de diciembre de 2026. El punto de recuperación previo al rediseño es el commit `93bb8391e9812b0d38d9b40cb64e8c0d3bf8bec9` de `Develop`.

La interfaz conserva la autorización por ruta de SIGEM y utiliza componentes propios inspirados en Velzon Default Light. No se incorporaron recursos comerciales de la plantilla. El panel presenta solo indicadores disponibles para el rol; el punto de venta sigue usando los importes calculados por la API.

## Evidencia

- [Galería comparativa](../odd/evidence/renovacion-visual/index.html): 17 capturas anteriores y 25 posteriores con datos de muestra, no datos de clientes.
- 41 pruebas focalizadas, typecheck y build satisfactorios. El build informó un aviso no bloqueante de tamaño del bundle.
- Siete módulos comprobados en 1440×900, 1920×1080, 768×1024 y 390×844. Revisión independiente sin bloqueos de permisos.
- Validación real desde el frontend local mediante el proxy a Railway: login, navegación por siete módulos con cabecera y sidebar persistentes, lectura autenticada del perfil, recarga de Administración, logout y redirección al login al volver a Inventario. Sin operaciones comerciales.

## Publicación definitiva

| Componente | Destino | Código publicado |
| --- | --- | --- |
| Frontend | [SIGEM-Pyme](https://sigem-front.pages.dev) · [`fraesriq/SIGEM_front`, `Develop`](https://github.com/fraesriq/SIGEM_front/tree/Develop) | `7a4bd25bc387c3c8250d1a88c7eeb8c0a5a59c0e` |
| API | [Railway dev](https://sigem-api-dev.up.railway.app/api) · [`fraesriq/SIGEM_back`, `develop`](https://github.com/fraesriq/SIGEM_back/tree/develop) | `d96f07fef794052aaccd8d9a2b95dcb9db0bb332` |

Se verificaron los dos hashes en GitHub después de los envíos fast-forward. El backend ya se ejecutaba desde ese mismo commit y no se redesplegó. No se modificaron la configuración de despliegues automáticos, CORS ni MySQL.

Cloudflare Pages: despliegue manual de producción [`17ba3041-c0fd-4d6c-9a5d-75c8d5d49529`](https://17ba3041.sigem-front.pages.dev). Se compiló desde un archivo Git del commit del frontend con `VITE_USE_MOCK=false` y la URL absoluta de la API de Railway. Los seis archivos del dominio canónico respondieron HTTP 200 y sus hashes coincidieron con el artefacto. SHA-256 del manifiesto: `bdfffb3f985c5d6d09f4d8ad6fd4fe6f27826e1648ca2b06eb9f3cd2968d1126`.

**Dictamen: APTO en el alcance de entrega.** En el dominio público, Chrome comprobó primero que Inventario sin sesión redirigía al login. El propietario introdujo sus credenciales personalmente. Se observó login HTTP 200, perfil efectivo y lecturas autenticadas en la API. Inventario, Ventas, Compras, Documentos, Reportes, Alertas y Administración mostraron sus páginas con la opción activa correcta y sin desmontar la cabecera, la barra lateral ni el contenedor principal. Al recargar Administración se obtuvo nuevamente el perfil y se conservó la sesión.

El logout respondió HTTP 200. Una visita posterior a Inventario volvió a `/login`. No se realizaron compras, ventas ni escrituras comerciales. No hubo errores HTTP ni excepciones de página en el recorrido aprobado; Chrome registró cuatro solicitudes canceladas (`ERR_ABORTED`). La primera comprobación pública solo acreditó el login; el resultado completo corresponde al segundo recorrido.

El proxy local de evaluación fue retirado. El commit posterior de cierre modifica únicamente este documento: no cambia el código ni requiere otro despliegue.

**Mantenimiento:** renovar el certificado TLS del servidor MySQL antes del **14 de junio de 2027**.
