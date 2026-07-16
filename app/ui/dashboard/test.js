const bcrypt = require('bcrypt');

const password = '123456';
const hashDB = '$2b$10$nZNJmvvhFQ.EV3lDYGD5lOFxuA8ej0.NS9W9EpDMcw.q3SAvxTXie';

console.log('🔍 Probando contraseña...');
console.log('Contraseña:', password);
console.log('Hash en BD:', hashDB);
console.log('---');

bcrypt.compare(password, hashDB, (err, result) => {
    if (err) {
        console.error('❌ Error:', err);
        return;
    }
    console.log('✅ ¿Contraseña correcta?', result);
    if (result) {
        console.log('🎉 ¡La contraseña es correcta!');
    } else {
        console.log('❌ La contraseña NO coincide');
    }
});