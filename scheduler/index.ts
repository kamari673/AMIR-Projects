const TOKEN=Bun.env.BOT_TOKEN;
const CHANNEL_ID=Bun.env.CHANNEL_ID;
const ADMIN_ID=Bun.env.ADMIN_ID;
const REDIS_URL=Bun.env.UPSTASH_REDIS_REST_URL;
const REDIS_TOKEN=Bun.env.UPSTASH_REDIS_REST_TOKEN;
async function tg(method:string,body:Record<string,unknown>){
  if(!TOKEN) throw new Error("BOT_TOKEN is missing");
  const res=await fetch("https://api.telegram.org/bot"+TOKEN+"/"+method,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(body)});
  const data=await res.json();
  if(!res.ok||!data.ok) throw new Error(data.description||("Telegram HTTP "+res.status));
  return data.result;
}
async function redis(...command:string[]){
  if(!REDIS_URL||!REDIS_TOKEN) throw new Error("Redis variables are missing");
  const res=await fetch(REDIS_URL,{method:"POST",headers:{"content-type":"application/json","authorization":"Bearer "+REDIS_TOKEN},body:JSON.stringify(command)});
  const data=await res.json();
  if(!res.ok||data.error) throw new Error(data.error||("Redis HTTP "+res.status));
  return data.result;
}
if(!CHANNEL_ID) throw new Error("CHANNEL_ID is missing");
const raw=await redis("LPOP","amc:queue");
if(!raw){
  console.log("Scheduled run complete: queue empty");
}else{
  const item=JSON.parse(String(raw));
  try{
    await tg("copyMessage",{chat_id:CHANNEL_ID,from_chat_id:item.chat_id,message_id:item.message_id});
    await redis("INCR","amc:stats:published");
    await redis("HSET","amc:track:last","title",String(item.title||"Untitled"),"published_at",new Date().toISOString());
    if(ADMIN_ID) await tg("sendMessage",{chat_id:ADMIN_ID,text:"✅ یک آهنگ طبق زمان‌بندی در کانال منتشر شد."});
    console.log("Published queued item",item.message_id);
  }catch(error){
    await redis("LPUSH","amc:queue",JSON.stringify(item));
    throw error;
  }
}