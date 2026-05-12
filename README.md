# AI Support Landing + CouchDB

Landing en React/Vite con un backend Express para autenticar usuarios en CouchDB.

## 1) Configurar variables de entorno

1. Copia `.env.example` a `.env`
2. Rellena tus datos reales de CouchDB:

```env
API_PORT=3001
COUCHDB_URL=http://127.0.0.1:5984
COUCHDB_DB=login
COUCHDB_USER=admin
COUCHDB_PASSWORD=tu_password_couchdb
```

## 2) Instalar dependencias

```bash
npm install
```

## 3) Ejecutar frontend y API

Terminal 1 (API):

```bash
npm run dev:api
```

Terminal 2 (frontend):

```bash
npm run dev
```

## 4) Probar conexión (login y registro)

- Abre `http://localhost:5173`
- En la sección **Conectar con CouchDB**:
  - Puedes usar **Crear usuario** para registrar uno nuevo
  - O **Iniciar sesión** para validar credenciales existentes
- Para login usa:
  - `username`: el valor guardado en tu documento (ej: `jordi`)
  - `password`: la contraseña en texto plano correspondiente al `password_hash` (bcrypt)

Si todo va bien, verás un mensaje de sesión iniciada con tus datos de usuario.
