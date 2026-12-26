const mysql = require('mysql2/promise');

module.exports = mysql.createPool({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    charset: 'utf8mb4',
    // Without this, a JSON object sent as a value could change the meaning of a query.
    stringifyObjects: true
});
