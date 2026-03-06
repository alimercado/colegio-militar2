import fs from 'fs';
console.log('Exists node_modules:', fs.existsSync('./node_modules'));
console.log('Exists vite:', fs.existsSync('./node_modules/vite'));
console.log('Exists .bin/vite:', fs.existsSync('./node_modules/.bin/vite'));
console.log('ls node_modules:', fs.readdirSync('./node_modules').filter(f => !f.startsWith('.')).slice(0, 10));
