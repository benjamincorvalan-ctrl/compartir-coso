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

---

## Autenticación y autorización de usuarios

### Funcionalidades implementadas

- Registro de usuarios persistente en MongoDB mediante Mongoose.
- Validación de campos obligatorios y formato de correo.
- Prevención de usuarios y correos duplicados.
- Normalización de nombres de usuario a minúsculas.
- Restricción de espacios en usuario y contraseña.
- Validación de longitud y fecha de nacimiento.
- Almacenamiento seguro de contraseñas mediante scrypt.
- Verificación de credenciales desde el servidor.
- Sesiones mediante express-session y connect-mongo.
- Recuperación de identidad mediante cookies.
- Invalidación de sesiones desde el servidor.
- Autorización basada en roles.

### Dependencias adicionales

- express-session
- connect-mongo

Para instalar las dependencias:

```bash
npm ci
```

### Configuración

El archivo .env debe incluir la variable SESSION_SECRET,
además de las variables configuradas anteriormente.

La clave debe ser privada, aleatoria y no debe subirse
al repositorio.

Puede generarse con:

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Copiar el valor generado a SESSION_SECRET en .env
sin compartirlo públicamente.

### Colecciones de MongoDB

| Colección | Descripción |
|---|---|
| peliculas | Catálogo de 200 películas |
| usuarios | Usuarios registrados y roles |
| sesiones | Sesiones de autenticación |

### Rutas de la API

| Método | Ruta | Función |
|---|---|---|
| POST | /api/usuarios | Registrar usuario |
| POST | /api/login | Iniciar sesión |
| GET | /api/login/sesion | Recuperar identidad |
| POST | /api/login/logout | Cerrar sesión |
| GET | /api/login/admin | Comprobar acceso administrativo |

### Datos de registro

```json
{
  "usuario": "cinefilo123",
  "correo": "cinefilo123@example.com",
  "clave": "ContrasenaEjemplo123",
  "fechaNac": "2000-05-15"
}
```

### Datos de inicio de sesión

```json
{
  "usuario": "cinefilo123",
  "clave": "ContrasenaEjemplo123"
}
```

### Roles y permisos

- Invitado: acceso a contenido público sin sesión.
- Usuario: cuenta registrada y autenticada.
- Admin: acceso a operaciones administrativas protegidas.

Las cuentas nuevas reciben el rol usuario por defecto.
El formulario de registro no permite asignar el rol admin.

### Middleware de autenticación

Archivo: middleware/autenticacion.js

Verifica que exista una sesión válida y recupera
la identidad y el rol actual desde MongoDB.

La identidad queda disponible en:

- req.usuario.id
- req.usuario.usuario
- req.usuario.rol

Ejemplo de importación desde una ruta:

```javascript
const requiereAutenticacion =
  require('../middleware/autenticacion');
```

### Middleware de autorización

Archivo: middleware/autorizacion.js

Comprueba que el usuario autenticado tenga el rol admin.

```javascript
const requiereAdmin =
  require('../middleware/autorizacion');
```

Ejemplo de ruta administrativa protegida:

```javascript
router.get(
  '/admin',
  requiereAutenticacion,
  requiereAdmin,
  (req, res) => {
    res.status(200).json({
      usuario: req.usuario
    });
  }
);
```

### Códigos HTTP

| Código | Significado |
|---|---|
| 200 | Solicitud exitosa |
| 201 | Recurso creado |
| 400 | Datos inválidos |
| 401 | Usuario no autenticado o credenciales incorrectas |
| 403 | Permisos insuficientes |
| 404 | Recurso no encontrado |
| 409 | Conflicto por registro duplicado |
| 500 | Error interno del servidor |

### Integración con React

Las solicitudes que utilicen la sesión deben incluir:

```javascript
credentials: 'include'
```

Ejemplo de recuperación de sesión:

```javascript
const respuesta = await fetch(
  'http://localhost:3000/api/login/sesion',
  {
    method: 'GET',
    credentials: 'include'
  }
);
```

La cookie cinebit.sid es HttpOnly.
No es necesario almacenar contraseñas, hashes ni
identificadores de sesión en localStorage.

La configuración local de CORS permite solicitudes
desde http://localhost:5173.

### Integración con el CRUD de reseñas

Las rutas de creación, edición y eliminación de reseñas
deben utilizar requiereAutenticacion.

El identificador del autor debe obtenerse desde
req.usuario.id y no desde los datos enviados por el cliente.

Para editar o eliminar una reseña se debe comprobar
la propiedad del recurso y los permisos correspondientes.

### Pruebas realizadas

- Registro correcto de usuarios.
- Almacenamiento de contraseñas mediante hash.
- Rechazo de credenciales incorrectas.
- Rechazo de registros duplicados.
- Validación de edad, espacios y longitud de contraseña.
- Normalización de nombres de usuario.
- Creación de cookies de sesión.
- Recuperación de identidad.
- Invalidación de sesiones mediante logout.
- Rechazo de cookies de sesiones invalidadas.
- Rechazo de acceso administrativo sin autenticación.
- Rechazo de acceso administrativo de usuarios normales.
- Acceso administrativo autorizado.
- Prevención de escalamiento de privilegios.
- Revocación de permisos durante una sesión activa.

### Pendientes de integración y despliegue

- CRUD de reseñas y permisos sobre sus recursos.
- Integración de autenticación y reseñas con React.
- Configuración de HTTPS y CORS en producción.
- Revisión de protección CSRF y limitación de intentos de login.
- Pruebas finales del sistema integrado.

## Integración del CRUD de reseñas con React

Se integró el CRUD de reseñas desarrollado por Benjamin con la interfaz React desarrollada por Constanza, utilizando Express, Mongoose y MongoDB Atlas.

### Funcionalidades implementadas

- Creación, consulta, actualización y eliminación de reseñas.
- Almacenamiento persistente de comentarios y calificaciones.
- Identificadores de películas compatibles con el catálogo de CineBit.
- Validación de puntuaciones enteras entre 1 y 5 estrellas.
- Validación de comentarios entre 1 y 2000 caracteres.
- Verificación de existencia de películas.
- Prevención de reseñas duplicadas por usuario y película.
- Autenticación obligatoria para publicar, editar y eliminar reseñas.
- Restricción de edición y eliminación al autor de la reseña.
- Cálculo del promedio de calificaciones.
- Integración de reseñas con las fichas de películas, página de inicio y perfil de usuario.
- Consulta general de reseñas para evitar solicitudes individuales por cada película.

### Endpoints de reseñas

| Método | Ruta | Permiso |
|---|---|---|
| GET | /api/resenas | Público |
| GET | /api/resenas/:peliculaId | Público |
| POST | /api/resenas | Usuario autenticado |
| PUT | /api/resenas/:id | Autor de la reseña |
| DELETE | /api/resenas/:id | Autor de la reseña |

### Pruebas realizadas

- Creación, consulta, modificación y eliminación de reseñas desde la API.
- Persistencia de reseñas y sesiones tras reiniciar el servidor.
- Conservación del identificador de reseña durante su actualización.
- Rechazo de publicaciones sin autenticación.
- Rechazo de reseñas duplicadas.
- Rechazo de puntuaciones y comentarios inválidos.
- Rechazo de reseñas asociadas a películas inexistentes.
- Restricción de modificación y eliminación de reseñas ajenas.
- Registro, inicio y cierre de sesión desde React.
- Recuperación de sesión al recargar la página.
- Creación, edición y eliminación de reseñas desde React.
- Verificación de almacenamiento real en MongoDB.
- Actualización de promedios y visualización de reseñas en el perfil.
- Compilación exitosa de React mediante npm run build.

### Consideraciones

Las reseñas utilizan MongoDB como fuente de datos. Las reseñas antiguas almacenadas en localStorage no se migran automáticamente.
