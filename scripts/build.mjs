import {cpSync,rmSync,readdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
for(const f of readdirSync('public').filter(f=>f.endsWith('.js'))) execFileSync(process.execPath,['--check','public/'+f],{stdio:'inherit'});
rmSync('dist',{recursive:true,force:true}); cpSync('public','dist',{recursive:true});
console.log('Build ready: dist/');