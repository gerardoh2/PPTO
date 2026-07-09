# PPTO — Personal Budget

PPTO es una aplicación de presupuesto personal construida con [Next.js](https://nextjs.org) y [Supabase](https://supabase.com). Permite registrar ingresos, asignar el presupuesto por categorías y llevar el control de gastos mes a mes.

## Getting Started

### 1. Configura las variables de entorno

Copia `.env.local.example` como `.env.local` y completa las claves de tu proyecto de Supabase (Dashboard → Project Settings → API):

```bash
cp .env.local.example .env.local
```

### 2. Instala las dependencias y corre el servidor de desarrollo

```bash
npm install
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000) en tu navegador para ver el resultado.

### Scripts disponibles

- `npm run dev` — inicia el servidor de desarrollo.
- `npm run build` — genera el build de producción.
- `npm run start` — sirve el build de producción.
- `npm run lint` — corre ESLint.
- `npm run db:check` — verifica la conexión con Supabase.

## Estructura del proyecto

- `src/app` — rutas de la aplicación (página principal, `gastos`, `setup`).
- `src/components/budget` — resumen, ingresos y asignación del presupuesto.
- `src/components/transactions` — formulario y tabla de transacciones.
- `src/components/categories` — creación de categorías.
- `supabase` — configuración y migraciones de la base de datos.

## Learn More

Este proyecto usa Next.js. Para aprender más sobre el framework:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.
