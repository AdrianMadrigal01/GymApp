# 💪 GYM TRACKER

API web local para trackear tus workouts. Diseño oscuro estilo dashboard profesional.

## Instalación

```bash
cd gym-tracker
npm install
node server.js
```

Abre → http://127.0.0.1:5000

## Con ngrok (para verlo en iPhone)

```bash
# Terminal 1
node server.js

# Terminal 2
ngrok http 5000
```

Copia la URL de ngrok y ábrela en tu iPhone 📱

## Funciones

- **5 días de workout**: PUSH / PULL / LEGS / UPPER / LOWER
- **Edita peso y reps** directamente en la tabla → click en el número → SAVE
- **Edita todo** (nombre, sets, rest): doble-click sobre el nombre del ejercicio
- **Agrega ejercicios** con el Quick Add de abajo
- **Elimina ejercicios** con el botón de basura
- **Timer** automático desde que cargas el día
- **Stats** en tiempo real: peso total y score de intensidad
- **Export** los datos como JSON

## API REST

```
GET    /api/workouts              → todos los días
GET    /api/workouts/:day         → un día (PUSH, PULL, etc.)
PUT    /api/workouts/:day/exercises/:id   → actualizar ejercicio
POST   /api/workouts/:day/exercises      → agregar ejercicio
DELETE /api/workouts/:day/exercises/:id  → eliminar ejercicio
GET    /api/prs                   → personal records
POST   /api/prs                   → agregar PR
```

## Datos

Los datos se guardan en `data.json` en la misma carpeta.
