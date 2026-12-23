import {spawn} from 'node:child_process';
const args=process.argv.slice(2);const read=(name,fallback)=>{const i=args.indexOf(name);return i>=0&&args[i+1]?args[i+1]:fallback};
const child=spawn(process.execPath,['node_modules/next/dist/bin/next','dev','--hostname',read('--host',read('--hostname','0.0.0.0')),'--port',read('--port','3000')],{stdio:'inherit',env:{...process.env,DATA_SOURCE:args.includes('--admin-demo')?'mock':process.env.DATA_SOURCE||'mock',ADMIN_DEMO:args.includes('--admin-demo')?'1':process.env.ADMIN_DEMO}});
process.on('SIGTERM',()=>child.kill('SIGTERM'));process.on('SIGINT',()=>child.kill('SIGINT'));child.on('exit',code=>process.exit(code??0));
