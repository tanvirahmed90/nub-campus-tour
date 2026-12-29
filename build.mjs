// Bundles src/ + three.js into ONE html file that opens with a double-click.
import { build } from 'esbuild'; import fs from 'fs';
const r = await build({ entryPoints:['src/main.js'], bundle:true, minify:true, write:false, format:'iife', target:'es2020', charset:'utf8', loader:{'.jpg':'dataurl','.webp':'dataurl','.png':'dataurl','.json':'json'} });
const js = r.outputFiles[0].text.replace(/<\/script/gi,'<\\/script');
const html = fs.readFileSync('src/index.html','utf8').replace('<!--GAME-->', () => `<script>${js}</script>`);
fs.writeFileSync('NUB-Campus-Tour.html', html);
console.log('OK NUB-Campus-Tour.html', (html.length/1024|0)+' KB');
