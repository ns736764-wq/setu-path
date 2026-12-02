import { applyApiSecurity } from "../lib/apiSecurity.js";

function validExpiry(expiry) {
  if (expiry == null || expiry === '') return true;
  if (typeof expiry !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(expiry) || expiry.startsWith('0000-')) return false;
  const date = new Date(expiry + 'T00:00:00Z');
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === expiry;
}

export default async function handler(req,res){
 if(applyApiSecurity(req,res,['POST']))return;
 res.setHeader('Content-Type','application/json');
 res.setHeader('Cache-Control','no-store');
 function reply(code,value){res.statusCode=code;res.end(JSON.stringify(value))}
 if(req.method!=='POST')return reply(405,{error:'POST required'});
 try{
 let body=req.body;
 if(body===undefined){let raw='';for await(const chunk of req){raw+=chunk;if(raw.length>4096)return reply(413,{error:'Request too large'})}body=raw}
 if(typeof body==='string')body=JSON.parse(body);
 const {required,ready,expiry,readable}=body;
 if(![required,ready].every(list=>Array.isArray(list)&&list.length<=50&&list.every(id=>typeof id==='string'&&/^[a-z0-9_-]{1,40}$/i.test(id)))||typeof readable!=='boolean')return reply(400,{error:'Invalid checklist'});
 if(!validExpiry(expiry))return reply(400,{error:'Invalid certificate expiry date'});
 const today=new Date(Date.now()+19800000).toISOString().slice(0,10);
 reply(200,{missing:required.filter(id=>!ready.includes(id)),expired:Boolean(expiry&&expiry<today),readable});
 }catch{return reply(400,{error:'Invalid checklist'})}
}
