# React Native Pokedex

Esta es una aplicación Pokédex completa construida con React Native, Expo y PokéAPI.

## Características

### Fase 1: MVP (Completado)
- **Pantalla Principal**: Lista de Pokémon con paginación y búsqueda.
- **Pantalla de Detalles**: 
  - Información General (Estadísticas, Tipos, Descripción)
  - Cadena Evolutiva (Navegación interactiva)
  - Sistema de Favoritos (Persistencia con AsyncStorage)
- **Pantalla de Favoritos**: Lista de tus Pokémon favoritos guardados.

### Fase 2: Funcionalidades Core (Completado)
- **Filtros por Tipo Múltiple**: Panel de filtros horizontal que permite seleccionar varios tipos (Unión).
- **Paginación**: Sistema de paginación numerada (Anterior, 1, 2... Siguiente) con 20 items por página.
- **UI Mejorada**: Cartas de Pokémon con efectos de brillo, sombra y animaciones al pulsar.
- **Pestaña de Crianza (Breeding)**: Grupos de huevo, ratio de género, pasos de eclosión, etc.
- **Pestaña de Movimientos**: Habilidades (con descripción) y movimientos por nivel.
- **Comparación de Evoluciones**: Visualización de diferencias de stats entre la forma actual y la siguiente.
- **Pantalla de Comparación**: Herramienta para comparar estadísticas base de dos Pokémon cualesquiera.

### Fase 3: Datos Avanzados (Completado)
- **Pestaña de Formas**: Visualización de formas alternativas (Mega, Gmax, Regionales) con navegación interactiva.
- **Pestaña de Ubicaciones**: Lista de áreas donde se puede encontrar el Pokémon en los diferentes juegos.

## Configuración

1. Instalar dependencias:
   ```bash
   npm install
   ```

2. Ejecutar la aplicación:
   ```bash
   npx expo start
   ```

## Stack Tecnológico

- React Native / Expo
- Expo Router (Enrutamiento basado en archivos)
- Axios (Peticiones API)
- React Native Reanimated (Animaciones)
- Async Storage (Persistencia de datos)
- Expo Linear Gradient (UI)

## Estructura del Proyecto

- `app/`: Pantallas y enrutamiento
- `components/`: Componentes UI reutilizables
- `services/`: Integración con API
- `hooks/`: Hooks personalizados (useFavorites)
- `constants/`: Tema y colores
