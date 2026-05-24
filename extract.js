import fs from 'fs';
const content = fs.readFileSync('src/App.tsx', 'utf-8');
const lines = content.split('\n');
const textLines = lines.map((l, i) => `${i+1}: ${l}`).filter(l => l.match(/>\s*[A-Z][a-z]/) && !l.match(/className/));
console.log(textLines.slice(0, 50).join('\n'));
