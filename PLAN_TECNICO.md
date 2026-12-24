# PLAN TÉCNICO - Biblioteca de Recetas desde Telegram

## 1. AUDITORÍA ACTUAL
- `result.json`: 4666 mensajes, 871 YouTube, 1776 Facebook, 1476 otros, 543 sin enlaces.
- `recetas_limpias.json`: 4 recetas fabricadas por Gemini (tutoriales de programación) → **datos falsos**.
- `procesar_recetas.py`: usa yt-dlp + Gemini; solo procesa primeros 5 URLs; inventa ingredientes/pasos.
- `backend/package.json`: Express definido pero no hay `index.js` ni endpoints reales.
- `.env` expone `GEMINI_API_KEY`.

## 2. ARQUITECTURA PROPUESTA
Capas: SQLite (Capa 1), Node/Express servicios (Capa 2), API REST (Capa 3), Frontend React (Capa 4).
Tablas SQLite: `categories`, `recipes`, `imported_messages`.
Endpoints clave: `/api/recipes`, `/api/categories`, `/api/import/telegram/preview/execute`, `/api/review`.
Clasificación sin IA: reglas de texto (palabras clave culinarias, puntuación 0‑10, dominio).

## 3. DECISIONES CLAVE
- Eliminar Gemini para inventar recetas; usar reglas configurables.
- SQLite sobre JSON para persistencia y relaciones.
- Normalización categorías (lowercase, sin tildes).
- Importación incremental con tabla `imported_messages`.
- Preservar enlaces originales siempre.

## 4. PRÓXIMO PASO
FASE 1: Configurar backend, SQLite, `.env.example`, rutas básicas.

## 5. PLAN DE IMPLEMENTACIÓN
FASE 1 (2 días): `.env.example`, `backend/index.js`, configurar SQLite y esquema inicial.
FASE 2 (3 días): servicio `importer.js`: parser robusto JSON Telegram, extracción URLs YouTube/Facebook, clasificador de recetas (reglas de texto), deduplicación por `telegram_message_id + source_url`.
FASE 3 (2 días): endpoints `/api/review` (GET/POST/PUT), componente `ReviewPage`, vista mensaje original + enlace + metadatos.
FASE 4 (3 días): CRUD completo `/api/recipes`, `/api/categories`, relación category_id FK, frontend LibraryPage/Bookmark, RecipeDetailPage.
FASE 5 (2 días): componentes de subida JSON, endpoint preview (`/api/import/telegram/preview`), confirmar importación, mostrar estadísticas.
FASE 6 (2 días): README.md, `.env.example`, pruebas exhaustivas (lectura JSON, extracción, clasificación, duplicados, importación incremental).

### 6. MEJORES PROPUESTAS
- **Eliminar Gemini para inventar recetas**: clasificar con reglas configurables basadas en palabras clave culinarias y puntuación 0‑10.
- **SQLite sobre JSON** para persistencia, relaciones y control de estados.
- **Normalización categorías** (lowercase, sin tildes) para evitar duplicados.
- **Importación incremental segura**: tabla `imported_messages` para no reanalizar mensajes vistos; no sobrescribir recetas aprobadas manualmente.
- **Preservar enlaces originales** siempre disponibles.
- **Validaciones**: tamaño JSON (<10 MB), tipos de archivo, sanitización de entradas.
- **Migraciones additive**: nunca destruir BD al reiniciar; añadir columnas/tablas.

### 7. PRÓXIMO PASO
Ejecutar **FASE 1** ahora: mover credenciales a `.env.example`, crear `backend/index.js`, definir esquema SQLite, probar `/api/health`.