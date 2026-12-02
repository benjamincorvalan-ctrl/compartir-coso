# CineBit — Backend (primera etapa)

Requiere Node.js 22 o superior y acceso a un clúster MongoDB Atlas.

1. Agregar la carpeta `backend` a la raíz de CineBit, junto a `index.html`.
2. Crear un usuario de base de datos con `readWrite` para la base `cinebit` y permitir la IP del equipo en Atlas. Copiar la URI de Drivers / Node.js.
3. Abrir la terminal en la raíz de CineBit y ejecutar `cd backend` y `npm install`.
4. Copiar `.env.example` como `.env`. Completar MONGODB_URI (usar la URI de Atlas y reemplazar el marcador de contraseña; codificar caracteres especiales de la contraseña si corresponde). Nunca versionar `.env`.
5. Ejecutar `npm run seed` para importar los 32 registros originales. No elimina ni actualiza películas que ya tienen el mismo id. Ejecutar otra vez debe añadir cero películas si no se han eliminado registros.
6. Ejecutar `npm start`. Dejar abierta la terminal. El servidor escucha localmente en el puerto 3000, salvo otro PORT configurado.

## Pruebas manuales iniciales

- GET http://localhost:3000/api/health — 200 y mongodb conectado.
- GET http://localhost:3000/api/peliculas — 200 y arreglo con los registros de la base.
- GET http://localhost:3000/api/peliculas/shrek — 200 y documento con id y _id.
- GET http://localhost:3000/api/peliculas/no-existe — 404.
- Copiar el _id de Shrek, detener Express con Ctrl+C y volver a ejecutar npm start. Consultar la misma ruta y verificar que el _id y los datos se conservan.
- En Atlas, abrir Data Explorer y verificar cinebit / peliculas.

## Alcance

Este backend solo consulta películas y permite la carga inicial por un script administrativo. No modifica el frontend, las reseñas, los usuarios ni las listas. Mantiene los datos originales y sus IDs sin afirmar que sus enlaces externos o clasificaciones hayan sido verificados. 

## Importación automática de películas mediante TMDB

Se implementó un script de importación que consume la API externa de The Movie Database (TMDB) para completar el catálogo de CineBit.

### Características

- Autenticación mediante Bearer Token y variables de entorno.
- Selección personalizada de películas por título, año o identificador TMDB.
- Selección automática por géneros y épocas.
- Prevención de películas duplicadas.
- Validación de datos y clasificaciones de edad.
- Búsqueda de tráilers en diferentes idiomas.
- Reintentos automáticos ante fallos temporales de conexión.
- Generación de un archivo JSON previo a la importación.

### Configuración

Agregar la variable TMDB_TOKEN al archivo .env con una credencial válida de TMDB.

### Comandos

```bash
# Vista previa de cinco películas
node scripts/importarTMDB.js

# Generar el archivo JSON
node scripts/importarTMDB.js --preparar

# Importar las películas a MongoDB
node scripts/importarTMDB.js --guardar
```

### Resultado

El catálogo contiene 200 películas: 32 originales y 168 incorporadas mediante TMDB.

### Créditos

This product uses the TMDB API but is not endorsed or certified by TMDB.

https://www.themoviedb.org/