import { getServerSession } from "@/lib/session";
import { getDb } from "@/db";
import { conversationQuery } from "@/lib/conversations";

export const dynamic="force-dynamic";
export const maxDuration=60;

export async function GET(request:Request) {
  const viewer=(await getServerSession())?.user.id;
  if(!viewer) return new Response(null,{status:401});
  const params=new URL(request.url).searchParams;
  const kind=params.get("kind")||"";
  const item=params.get("item")||"";
  const member=params.get("member")||"";
  if(!["","community","request","giveaway"].includes(kind) || [item,member].some(v=>v.length>160))
    return new Response(null,{status:400});
  const statement=conversationQuery(viewer,1,kind,item,member,true);
  const encoder=new TextEncoder();
  let stopped=false;
  let timer:ReturnType<typeof setTimeout>;
  function stop() { stopped=true;clearTimeout(timer); }
  request.signal.addEventListener("abort",stop,{once:true});
  const stream=new ReadableStream({
    start(controller) {
      const until=Date.now()+45000;
      let last:string|undefined;
      async function check() {
        if(stopped) return;
        if(Date.now()>until) {stop();controller.close();return;}
        try {
          const {rows}=await getDb().execute<{id:string}>(statement);
          if(stopped) return;
          const id=rows[0]?.id||"";
          controller.enqueue(encoder.encode(id===last?": keepalive\n\n":"data: "+JSON.stringify(id)+"\n\n"));
          last=id;
          timer=setTimeout(check,3000);
        } catch {
          if(!stopped){stop();controller.close();}
        }
      }
      void check();
    },
    cancel:stop,
  });
  return new Response(stream,{headers:{"Content-Type":"text/event-stream","Cache-Control":"private, no-store, no-transform","X-Accel-Buffering":"no"}});
}
