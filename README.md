# Nexo Tech — tienda inicial

Proyecto de tienda online armado con **Next.js + TypeScript + Tailwind CSS**. La interfaz toma como referencia el diseño negro con detalles verdes: banner promocional, filtros por categoría, buscador desplegable, carrito y acceso privado.

> Esta entrega es una primera versión ejecutable en tu PC. Los productos y los cambios de stock se guardan en el navegador mediante `localStorage`. Todavía no está conectada a Supabase, no procesa pagos y el acceso de administrador es únicamente de demostración.

## Requisitos

- Node.js 20.9 o superior.
- npm.

## Cómo ejecutarla en Windows

1. Descomprimí la carpeta `tech-store-inicial`.
2. Abrí esa carpeta en Visual Studio Code.
3. En VS Code, abrí **Terminal → New Terminal**.
4. Ejecutá:

   ```bash
   npm install
   ```

5. Cuando termine, ejecutá:

   ```bash
   npm run dev
   ```

6. Abrí en el navegador: <http://localhost:3000>

Para detener el servidor, volvé a la terminal y presioná `Ctrl + C`.

## Qué podés probar

- Filtrar el catálogo por categoría.
- Abrir la lupa y buscar productos.
- Agregar artículos al carrito, cambiar cantidades y quitarlos.
- Preparar una consulta de pedido por WhatsApp.
- Abrir el acceso privado desde el ícono de usuario.
- Entrar al panel de demostración con:
  - **Correo:** `admin@demo.com`
  - **Contraseña:** `admin123`
- Sumar o restar stock desde el panel. Los cambios quedan guardados en ese navegador.

## Configurar WhatsApp

Copiá `.env.example` como `.env.local` y reemplazá el valor por tu número real con código de país y área, sin `+`, espacios ni guiones. Formato de ejemplo argentino: `54911XXXXXXXX`.

```env
NEXT_PUBLIC_WHATSAPP_NUMBER=54911XXXXXXXX
```

Reiniciá `npm run dev` después de modificar el archivo.

## Próxima etapa: Supabase

Para usarla como negocio real, la siguiente etapa es conectar Supabase y reemplazar el almacenamiento local de demostración por tablas y autenticación reales. También vamos a desarrollar las operaciones de compras, ventas, caja, costos, ganancias, imágenes y gestión de usuarios. No cargues información sensible ni uses el acceso demo como sistema de seguridad.
