import {cpSync,rmSync,readdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {build} from 'esbuild';
for(const f of readdirSync('public').filter(f=>f.endsWith('.js'))) execFileSync(process.execPath,['--check','public/'+f],{stdio:'inherit'});
execFileSync(process.execPath,['--check','src/cloud.js'],{stdio:'inherit'});
rmSync('dist',{recursive:true,force:true});cpSync('public','dist',{recursive:true});
await build({entryPoints:['src/cloud.js'],outfile:'dist/cloud.js',bundle:true,format:'esm',platform:'browser',target:'es2022',minify:true,legalComments:'linked'});
console.log('Build ready: dist/');
