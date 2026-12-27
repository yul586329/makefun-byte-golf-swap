import {spawnSync} from 'node:child_process';
import fs from 'node:fs';import os from 'node:os';import path from 'node:path';
import {fileURLToPath} from 'node:url';
const dir=path.dirname(fileURLToPath(import.meta.url));
let pass=0,fail=0;
function run(input,argFile){
  const args=[path.join(dir,'main.ts')];
  if(argFile){const f=path.join(os.tmpdir(),'b4-'+process.pid+'-'+Math.random()+'.txt');fs.writeFileSync(f,input);args.push(f);
    const r=spawnSync(process.execPath,args);fs.unlinkSync(f);return r;}
  return spawnSync(process.execPath,args,{input});
}
function eq(name,input,expected,argFile=false){
  const r=run(input,argFile);const got=r.stdout;
  const exp=Buffer.isBuffer(expected)?expected:Buffer.from(expected);
  if(r.status===0&&got.equals(exp)){pass++;console.log('ok',name)}
  else{fail++;console.log('FAIL',name,'status',r.status,'got',JSON.stringify(got.toString()),'exp',JSON.stringify(exp.toString()),r.stderr.toString())}
}
function done(){console.log(`\n${pass} passed, ${fail} failed`);process.exit(fail?1:0)}

eq('even+odd stdin','abcd\nefg','badc\nfeg\n');
eq('trailing newline single','abcd\nefg\n','badc\nfeg\n');
eq('multiple trailing collapsed','ab\n\n\n','ba\n');
eq('empty -> single newline','','\n');
eq('single char','a','a\n');
eq('blank internal','ab\n\ncd\n','ba\n\ndc\n');
eq('emoji pairs','a\u{1F600}b\u{1F601}c','\u{1F600}ab\u{1F601}c\n'.replace('b\u{1F601}','\u{1F601}b'));
eq('spaces are chars','a b c',' a bc\n');
eq('percent safe','%s%d','s%d%\n');
eq('file arg','abcd\nefg', 'badc\nfeg\n', true);
eq('file arg trailing','abcd\n','badc\n',true);
console.log('bytes',fs.statSync(path.join(dir,'main.ts')).size);
done();
