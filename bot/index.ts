const TOKEN=Bun.env.BOT_TOKEN;
const ADMIN_ID=Bun.env.ADMIN_ID;
const SECRET=Bun.env.WEBHOOK_SECRET;
const REDIS_URL=Bun.env.UPSTASH_REDIS_REST_URL;
const REDIS_TOKEN=Bun.env.UPSTASH_REDIS_REST_TOKEN;

async function tg(method:string,body:Record<string,unknown>){
  if(!TOKEN) throw new Error("BOT_TOKEN is not configured");
  const res=await fetch("https://api.telegram.org/bot"+TOKEN+"/"+method,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(body)});
  const data=await res.json();
  if(!res.ok||!data.ok) throw new Error(data.description||("Telegram HTTP "+res.status));
  return data.result;
}
async function redis(...command:string[]){
  if(!REDIS_URL||!REDIS_TOKEN) throw new Error("Upstash Redis variables are missing");
  const res=await fetch(REDIS_URL,{method:"POST",headers:{"content-type":"application/json","authorization":"Bearer "+REDIS_TOKEN},body:JSON.stringify(command)});
  const data=await res.json();
  if(!res.ok||data.error) throw new Error(data.error||("Redis HTTP "+res.status));
  return data.result;
}
Bun.serve({
  port:Number(Bun.env.PORT||8080),
  async fetch(req){
    const url=new URL(req.url);
    if(url.pathname==="/health"){
      let pong="unavailable";
      try{pong=(await redis("PING"))==="PONG"?"connected":"unavailable"}catch{}
      return Response.json({ok:true,service:"AMIR Music Collection",redis:pong,publishing:"queued; scheduled publisher runs at 09:00, 12:00, 15:00, 18:00 and 21:00 Asia/Tehran"});
    }
    if(url.pathname!=="/webhook"||req.method!=="POST") return new Response("Not found",{status:404});
    if(SECRET&&req.headers.get("x-telegram-bot-api-secret-token")!==SECRET) return new Response("Forbidden",{status:403});
    const update=await req.json();
    const updateKey=update.update_id!==undefined?"amc:update:"+update.update_id:"";
    if(updateKey){
      const previous=await redis("GET",updateKey);
      if(previous==="done") return Response.json({ok:true,duplicate:true});
    }
    const finish=async(extra:Record<string,unknown>={})=>{
      if(updateKey) await redis("SET",updateKey,"done","EX","86400");
      await redis("INCR","amc:stats:updates");
      return Response.json({ok:true,...extra});
    };
    const msg=update.message;
    if(!msg?.chat?.id) return await finish();
    const chatId=String(msg.chat.id);
    const isAdmin=!!ADMIN_ID&&chatId===String(ADMIN_ID);
    const text=String(msg.text||"");
    if(text.startsWith("/start")||text.startsWith("/help")){
      await tg("sendMessage",{chat_id:chatId,text:"🎵 AMIR Music Collection\n\nفایل‌های صوتی را بفرست تا وارد صف انتشار شوند. هر ۳ ساعت، از ساعت ۹ صبح تا ۹ شب به وقت ایران، یک آهنگ به‌صورت خودکار در کانال منتشر می‌شود.\n\nفقط مدیر مجاز به افزودن آهنگ است.\nدستورات: /help"});
      return await finish();
    }
    if(msg.audio||msg.document){
      if(!isAdmin){
        await tg("sendMessage",{chat_id:chatId,text:"⛔ فقط مدیر مجاز به افزودن آهنگ به صف انتشار است."});
        return await finish();
      }
      const media=msg.audio||msg.document;
      const item={chat_id:msg.chat.id,message_id:msg.message_id,title:String(media.title||media.file_name||"Untitled"),queued_at:new Date().toISOString()};
      const position=await redis("RPUSH","amc:queue",JSON.stringify(item));
      await tg("sendMessage",{chat_id:chatId,text:"✅ آهنگ به صف انتشار اضافه شد.\n📥 جایگاه در صف: "+position+"\n⏰ انتشار در نوبت زمان‌بندی بعدی انجام می‌شود."});
      return await finish({queued:true});
    }
    if(isAdmin) await tg("sendMessage",{chat_id:chatId,text:"برای افزودن آهنگ، یک فایل صوتی بفرست. انتشار فوری انجام نمی‌شود؛ فایل وارد صف زمان‌بندی می‌شود."});
    else await tg("sendMessage",{chat_id:chatId,text:"برای راهنما /help را بفرست."});
    return await finish();
  }
});