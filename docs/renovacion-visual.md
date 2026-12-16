# SIGEM-Pyme · Renovación visual aprobada

El propietario aprobó la renovación visual el 16 de diciembre de 2026. El punto de recuperación previo al rediseño es el commit `93bb8391e9812b0d38d9b40cb64e8c0d3bf8bec9` de `Develop`.

La interfaz conserva la autorización por ruta de SIGEM y utiliza componentes propios inspirados en Velzon Default Light. No se incorporaron recursos comerciales de la plantilla. El panel presenta solo indicadores disponibles para el rol; el punto de venta sigue usando los importes calculados por la API.

## Evidencia

- [Galería comparativa](../odd/evidence/renovacion-visual/index.html): 17 capturas anteriores y 25 posteriores con datos de muestra, no datos de clientes.
- 41 pruebas focalizadas, typecheck y build satisfactorios. El build informó un aviso no bloqueante de tamaño del bundle.
- Siete módulos comprobados en 1440×900, 1920×1080, 768×1024 y 390×844. Revisión independiente sin bloqueos de permisos.
- Validación real desde el frontend local mediante el proxy a Railway: login, navegación por siete módulos con cabecera y sidebar persistentes, lectura autenticada del perfil, recarga de Administración, logout y redirección al login al volver a Inventario. Sin operaciones comerciales.

La validación local no sustituye la comprobación posterior a la publicación en el dominio público.
