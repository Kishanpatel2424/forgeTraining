import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';

const shared=['fresh-install','skip-baseline','offline-log','restart','upgrade-in-place','backup-restore',
  'notifications-granted','notifications-denied','dictation-supported','network-recovery','quota',
  'replay','conflict','account-switch','account-isolation','deletion'];
export const matrix={
  android:[...shared,'lock-screen'],
  ios:[...shared],
  operations:['isolated-restore','rollback','previous-client','quota-alerts','coaching-review','signing','configuration'],
};
export function template(){
  return Object.fromEntries(Object.entries(matrix).map(([platform,checks])=>[platform,{
    build:'',...(platform==='operations'?{}:{os:'',device:''}),
    results:Object.fromEntries(checks.map(name=>[name,{status:'pending',evidence:''}]))
  }]));
}
const filled=s=>typeof s==='string'&&s.trim().length>0;
export function blockers(report){
  const missing=[];
  for(const [platform,checks] of Object.entries(matrix)){
    const row=report?.[platform];
    for(const field of platform==='operations'?['build']:['build','os','device']){
      if(!filled(row?.[field]))missing.push(platform+'.'+field);
    }
    for(const check of checks){
      const r=row?.results?.[check];
      if(r?.status!=='pass'||!filled(r.evidence))missing.push(platform+'.'+check);
    }
  }
  if(filled(report?.operations?.build)&&['ios','android'].some(p=>report[p]?.build!==report.operations.build))
    missing.push('inconsistent release identifier');
  return missing;
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const file=process.argv[2];
  if(file==='--template')console.log(JSON.stringify(template(),null,2));
  else {
    const problems=blockers(JSON.parse(readFileSync(file,'utf8')));
    if(problems.length){console.error(problems.join('\n'));process.exitCode=1;}
    else console.log('Evidence fields complete. Manual verification and release approval required.');
  }
}
