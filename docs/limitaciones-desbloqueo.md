# Limitaciones del desbloqueo temporal

El estado de cada prenda (`soon | countdown | revealed`) se calcula en el navegador con la **hora del dispositivo**.

- Cambiar el reloj del dispositivo cambia lo que se ve. Es una demostración, no un control de acceso.
- Una prenda sellada se dibuja como **silueta CSS** (máscara de su forma, sin su diseño) y **no descarga su mockup**, pero los archivos están en `public/reverenza/` y sus rutas/nombres en el bundle (`src/data/garments.ts`): quien los busque puede abrirlos. Ocultar visualmente ≠ proteger el archivo.
- El HTML estático se genera con la hora de build como estado inicial del servidor y se corrige al hidratar.

## Si el secreto debe ser real
1. Fuente de tiempo confiable en servidor (no el reloj del cliente).
2. No publicar la imagen completa (ni su nombre) antes de la fecha: entregarla desde un endpoint/CDN con control de fecha, o subir el asset en el momento del lanzamiento (despliegue programado).
3. No exponer nombres de prendas ocultas en el bundle (hoy `name`, `sheetName`, `views` van en el cliente).
Requiere servidor o un job de despliegue: **no implementado, necesita aprobación** (la exportación estática no lo soporta).

## Modo de prueba
Solo en desarrollo (`npm run dev` → panel DEV). No existe en `out/`. En QA se simula la hora con el reloj de Playwright sobre el export de producción.
