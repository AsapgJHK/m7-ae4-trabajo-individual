const { Pool } = require('pg');


const pool = new Pool({
    user: 'usuario',
    host: 'localhost',
    database: 'base_de_datos',
    password: 'password',
    port: 5432,
});

module.exports = pool;