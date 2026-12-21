
const status=document.querySelector('#assistant-status');
try{
 const {boot}=await import('./runtime/index.js');
 await boot('#agent-app',{originUrl:new URL('./',import.meta.url).href,sandboxWorkerUrl:new URL('./runtime/sandbox-worker.js',import.meta.url).href});
 status.textContent='Ready. Select your provider and model in settings for chat. The simulator above works without a key.';
}catch{status.textContent='Assistant unavailable. The local queue comparison still works. Reload when connected to retry chat.'}
