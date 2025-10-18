CREATE TABLE clientes (
    cliente_id SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL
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


INSERT INTO inventario (nombre_producto, stock) VALUES
('Laptop Pro', 5),
('Mouse Ergonomico', 10);