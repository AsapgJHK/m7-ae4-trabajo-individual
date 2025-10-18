# 🏦 Gestión de Transacciones Atómicas en PostgreSQL (Node.js)

## 🎯 Objetivo del Proyecto

Este proyecto es un ejercicio práctico para demostrar y aplicar el **control de transacciones ACID** (Atomicidad, Consistencia, Aislamiento, Durabilidad) en una base de datos **PostgreSQL** utilizando Node.js y el paquete `pg`.

El flujo simula una situación crítica en un sistema de comercio electrónico: el registro de un nuevo pedido, donde **todas las operaciones deben completarse con éxito o ninguna debe aplicarse (Atomicidad)**.

### Operaciones Atómicas

1.  Crear o verificar un nuevo cliente.
2.  Registrar el nuevo pedido en la tabla `pedidos`.
3.  Actualizar el inventario, restando las unidades pedidas de la tabla `inventario`.

## ⚙️ Requisitos y Configuración

Para ejecutar este proyecto, necesitas tener instalado lo siguiente:

1.  **Node.js** (v14 o superior).
2.  Una instancia activa de **PostgreSQL**.
3.  Las tablas `clientes`, `pedidos` e `inventario` creadas en tu base de datos (ver esquema inicial abajo).

### 1\. Instalación de Dependencias

Navega a la carpeta del proyecto e instala el cliente oficial de PostgreSQL:

```bash
npm install pg
```

### 2\. Configuración de la Base de Datos

Edita el archivo **`db.js`** con tus credenciales reales de PostgreSQL:

```javascript
// db.js
const { Pool } = require('pg');

const pool = new Pool({
    user: 'tu_usuario_REAL',
    host: 'localhost',
    database: 'tu_base_de_datos_REAL',
    password: 'tu_password_REAL',
    port: 5432,
});

module.exports = pool;
```

## 📂 Estructura del Proyecto

```
/trabajo-individual
├── index.js        # Lógica principal, contiene las funciones y los casos de prueba (BEGIN/COMMIT/ROLLBACK).
├── db.js           # Configuración del pool de conexión a PostgreSQL.
└── package.json    # Archivo de dependencias (pg).
```

-----

## 🚀 Ejecución del Código

El script **`index.js`** contiene tres casos de prueba diseñados para validar las propiedades de las transacciones:

```bash
node index.js
```

### Casos de Prueba Incluidos:

| Caso | Objetivo | Resultado Esperado |
| :--- | :--- | :--- |
| **Caso A** | Transacción Exitosa | Todas las operaciones se completan y se ejecuta **`COMMIT`**. El stock se reduce. |
| **Caso B** | Fallo Intencional | Se simula un error de SQL intermedio, forzando la ejecución de **`ROLLBACK`**. Ningún cambio persiste. |
| **Caso C** | Fallo por Regla de Negocio | El intento de actualizar el inventario falla por falta de stock, forzando **`ROLLBACK`**. |

-----

## 💾 Esquema Inicial de la BD

Asegúrate de que estas tablas existan en tu base de datos antes de la ejecución:

```sql
-- Tablas necesarias
CREATE TABLE clientes (
    cliente_id SERIAL PRIMARY KEY,
    nombre VARCHAR(100) UNIQUE NOT NULL
);

CREATE TABLE pedidos (
    pedido_id SERIAL PRIMARY KEY,
    cliente_id INT REFERENCES clientes(cliente_id),
    fecha DATE DEFAULT CURRENT_DATE,
    monto NUMERIC(10, 2) NOT NULL
);

CREATE TABLE inventario (
    producto_id SERIAL PRIMARY KEY,
    nombre_producto VARCHAR(100) NOT NULL,
    stock INT NOT NULL
);

-- Datos iniciales (Inventario)
INSERT INTO inventario (producto_id, nombre_producto, stock) VALUES
(1, 'Laptop Pro', 5),
(2, 'Mouse Ergonomico', 10);
```

## ✅ Verificación del Funcionamiento

Tras ejecutar `node index.js`, verifica el estado final de los datos en tu consola de PostgreSQL:

1.  **Revisa el Inventario (Commit):**

    ```sql
    SELECT * FROM inventario WHERE producto_id = 1;
    ```

      * **Resultado esperado:** El stock debe ser **3** (Stock inicial 5 - 2 unidades del Caso A exitoso).

2.  **Revisa los Clientes/Pedidos (Rollback):**

    ```sql
    SELECT * FROM clientes WHERE nombre IN ('Bob Johnson', 'Charlie Brown');
    SELECT * FROM pedidos;
    ```

      * **Resultado esperado:**
          * Los pedidos de 'Bob Johnson' (Caso B) y 'Charlie Brown' (Caso C) **NO deben existir** en la tabla `pedidos`.
          * Solo debe existir **un registro** en la tabla `pedidos` (el del Caso A).

Si los datos coinciden con el resultado esperado, se confirma que las propiedades de Atomicidad (`ROLLBACK`) y Durabilidad (`COMMIT`) están funcionando correctamente.
