# ADULAM BOLIVIA - Sistema Integral de Gestión de Iglesia y Comunidad

Aplicación web Full-Stack desarrollada para la administración pastoral, comunitaria y comunicacional de **Iglesia Adulam Bolivia**.

## Objetivo del Sistema (Punto 1)
Centralizar y optimizar la gestión administrativa y espiritual de la congregación **Adulam Bolivia**, permitiendo el registro y seguimiento de miembros/feligreses (con eliminación lógica), la difusión de comunicados y devocionales comunitarios, la auditoría de accesos, la generación de reportes PDF oficiales y la visualización estadística del crecimiento congregacional.

## Cumplimiento de los 20 Puntos de Especificación
1. **Objetivo definido:** Gestión pastoral, miembros y comunidad de Adulam Bolivia.
2. **Menú de navegación:** Barra superior responsiva + menú lateral/móvil con acceso a Inicio/Comunidad, Miembros (CRUD), Estadísticas & Reportes PDF, Auditoría de Accesos, Asistente Pastoral y Perfil.
3. **CRUD con Eliminación Lógica:** Módulo completo de **Miembros de la Iglesia** (y Publicaciones) utilizando `activo: boolean` (`deletedAt`) en TypeORM sin borrar registros físicamente de la base de datos, con opción para ver y restaurar inactivos.
4. **Frontend en React:** React 19 + Vite + Tailwind CSS + DaisyUI + Chart.js.
5. **Backend en NestJS:** NestJS v11/v12 modular en TypeScript con TypeORM.
6. **Validaciones en campos de entrada:** `class-validator` + `ValidationPipe` global en NestJS y validación en tiempo real en React.
7. **Reporte en PDF:** Generación dinámica en servidor con `pdfkit` descargable desde el panel (`/api/reportes/miembros-pdf` y `/api/reportes/actividad-pdf`).
8. **Gráfico estadístico:** Gráficos interactivos (barras y dona) con `chart.js` y `react-chartjs-2` mostrando miembros por ministerio, estado activo/inactivo y actividad mensual.
9. **Validación y encriptación de contraseña:** Clasificación en tiempo real (**Débil**, **Intermedia**, **Fuerte**) tanto en frontend como backend, almacenada con hash `bcrypt`.
10. **Autenticación, permisos (Roles) y CAPTCHA:** JWT + Guards de Roles (`ADMIN`, `LIDER`, `MIEMBRO`) + CAPTCHA SVG dinámico con sesión/token firmado.
11. **Bloqueo por 3 intentos fallidos:** Control de `intentosFallidos` y `bloqueadoHasta` (bloqueo automático por 2 minutos tras 3 intentos erróneos, con contador regresivo en pantalla).
12. **Recuperación de contraseña:** Flujo de solicitud de código de recuperación (mostrado en modo desarrollo/simulación o enviado por correo) y restablecimiento seguro con validación de fortaleza.
13. **Log de acceso completo:** Registro automático de `usuario`, `ip`, `evento` (`INGRESO` / `SALIDA`), `browser` (User-Agent parseado) y `fechaHora` en base de datos.
14. **Diseño Responsivo (Móvil):** Interfaz adaptada a smartphones, tablets y escritorio con menú hamburguesa y tablas responsivas.
15. **Documentación API con Swagger:** Disponible en `http://localhost:3001/api/docs`.
16. **GitHub:** Listo con `.gitignore` limpio (sin `node_modules` ni `.env`) para subir a GitHub y compartir enlace en Telegram.
17. **Despliegue gratuito:** Incluye guía y configuración lista para Render / Railway / Vercel / Neon.
18. **Docker:** `Dockerfile` para backend, `Dockerfile` para frontend y `docker-compose.yml` orquestando MySQL + Backend + Frontend.
19. **Kubernetes:** Manifiestos completos en `/k8s` (`deployment.yaml`, `service.yaml`, `mysql.yaml`).
20. **Agente Inteligente (Opcional):** Asistente Pastoral & Bíblico inteligente integrado que responde consultas sobre versículos, horarios de cultos, estadísticas reales de la iglesia en tiempo real y guía de uso.
