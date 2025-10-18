
const pool = require('./db');


async function realizarTransaccionPedido(clienteNombre, productoId, cantidad, montoTotal, forzarError = false) {
    const client = await pool.connect();

    try {
        
        await client.query('BEGIN');
        console.log('✅ Transacción iniciada.');

        let clienteId;
        
        
        console.log(`\n1. Creando o verificando cliente: ${clienteNombre}...`);
        
        
        const resCliente = await client.query(
            'INSERT INTO clientes (nombre) VALUES ($1) ON CONFLICT (nombre) DO NOTHING RETURNING cliente_id',
            [clienteNombre]
        );
        
        
        if (resCliente.rowCount === 0) {
             const existingClient = await client.query('SELECT cliente_id FROM clientes WHERE nombre = $1', [clienteNombre]);
             clienteId = existingClient.rows[0].cliente_id;
        } else {
             clienteId = resCliente.rows[0].cliente_id;
        }

        console.log(`   -> Cliente ID: ${clienteId}`);

        
        if (forzarError) {
            console.log('\n🚨 Error intencional forzado: Probando ROLLBACK...');
           
            await client.query('INSERT INTO tabla_inexistente (col) VALUES (1)');
        }

        
        console.log(`\n2. Registrando nuevo pedido para el Cliente ID ${clienteId}...`);
        const resPedido = await client.query(
            'INSERT INTO pedidos (cliente_id, monto) VALUES ($1, $2) RETURNING pedido_id',
            [clienteId, montoTotal]
        );
        const pedidoId = resPedido.rows[0].pedido_id;
        console.log(`   -> Pedido ID: ${pedidoId}`);
        
       
        console.log(`\n3. Actualizando inventario: Restando ${cantidad} unidades del producto ${productoId}...`);
        
        
        const resInventario = await client.query(
            'UPDATE inventario SET stock = stock - $1 WHERE producto_id = $2 AND stock >= $1 RETURNING *',
            [cantidad, productoId]
        );

        if (resInventario.rowCount === 0) {
             
            throw new Error(`Error de Inventario: No se pudo actualizar el stock para el producto ID ${productoId}. Stock insuficiente o ID incorrecto.`);
        }
        console.log('   -> Inventario actualizado correctamente.');


       
        await client.query('COMMIT');
        console.log('\n✨ Transacción completada exitosamente. Se aplicaron todos los cambios.');

    } catch (error) {
       
        await client.query('ROLLBACK');
        console.error(`\n❌ La transacción falló: ${error.message}`);
        console.log('↩️ Se ha ejecutado ROLLBACK. Todos los cambios fueron descartados.');

    } finally {
      
        client.release();
        console.log('\nCliente de base de datos liberado.');
    }
}



async function main() {
 

    
    console.log('======== CASO A: TRANSACCIÓN EXITOSA ========');
    await realizarTransaccionPedido('Alice Smith', 1, 2, 1250.00, false);

    console.log('\n\n==============================================');

    
    console.log('======== CASO B: FALLO INTENCIONAL (ROLLBACK) ========');
    await realizarTransaccionPedido('Bob Johnson', 2, 1, 50.00, true);

    console.log('\n\n==============================================');
    
    console.log('======== CASO C: FALLO POR REGLA DE NEGOCIO (ROLLBACK) ========');
    
    await realizarTransaccionPedido('Charlie Brown', 1, 20, 5000.00, false);
}


main();