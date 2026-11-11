# Limitaciones del desbloqueo temporal

El estado (`soon | countdown | revealed`) se calcula en el navegador con la **hora del dispositivo**.

- Cambiar el reloj del dispositivo cambia lo que se ve. Es una demostración, no un control de acceso.
- Una tabla no revelada se dibuja como silueta CSS y **no se descarga su imagen**, pero los archivos están en `public/` y sus nombres en el bundle (`src/data/products.ts`): quien los busque puede abrirlos. Ocultar visualmente ≠ proteger el archivo.
- El HTML estático se genera con la hora de build como estado inicial del servidor y se corrige al hidratar.

## Si el secreto debe ser real
1. Fuente de tiempo confiable en servidor (no el reloj del cliente).
2. No publicar la imagen completa (ni su nombre) antes de la fecha: entregarla desde un endpoint/CDN con control de fecha o desplegar el asset en el momento del lanzamiento.
3. Ofuscar/omitir el nombre del producto hasta la revelación.
Eso requiere servidor o un job de despliegue programado: **no implementado, requiere aprobación** (la exportación estática actual no lo soporta).
