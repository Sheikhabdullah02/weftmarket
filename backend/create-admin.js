// Usage: npm run create-admin -- you@example.com
// Gives an account you have already registered access to the admin pages.
require('dotenv').config({ quiet: true });
const db = require('./config/db');

(async () => {
    const [result] = await db.query('UPDATE users SET role = "admin" WHERE email = ?', [process.argv[2] || '']);
    console.log(result.affectedRows ? 'Done. Sign in again to see the admin pages.' : 'No account has that email. Register it on the site first.');
    await db.end();
})();
