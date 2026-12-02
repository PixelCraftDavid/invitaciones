import type {WeddingConfig,WeddingJob,WeddingResponse} from './wedding';

/** Server-side integration contract. No provider, worker or network is active in this demo. */
export interface MailAttachment { filename:string;content:Uint8Array;contentType:string;cid?:string }
export interface TransactionalMessage { to:string;subject:string;html:string;text:string;attachments:MailAttachment[] }
export interface ServerMailJob extends Omit<WeddingJob,'status'> { status:'pending'|'leased'|'sent'|'cancelled'|'failed';attempts:number;leaseToken:string;config:WeddingConfig }
export interface KowalskiQueue {
 claimDue(now:string,limit:number):Promise<ServerMailJob[]>;
 currentResponse(job:ServerMailJob):Promise<WeddingResponse|null>;
 cancel(job:ServerMailJob,reason:string):Promise<void>;
 sent(job:ServerMailJob,providerMessageId:string):Promise<void>;
 retry(job:ServerMailJob,dueAt:string,reason:string,terminal:boolean):Promise<void>;
}
export interface KowalskiTransport { send(message:TransactionalMessage,options:{idempotencyKey:string}):Promise<{id:string}> }
export type MessageRenderer=(config:WeddingConfig,response:WeddingResponse,kind:WeddingJob['kind'])=>Promise<TransactionalMessage>;

export function shouldDeliver(job:ServerMailJob,response:WeddingResponse|null,now:number){
 if(job.status!=='leased'||Date.parse(job.dueAt)>now||!Number.isFinite(Date.parse(job.dueAt)))return false;
 if(!response||response.id!==job.responseId||response.revision!==job.revision)return false;
 if(job.kind!=='confirmation'&&(!response.attending||!response.reminders||Date.parse(job.config.startsAt)<=now))return false;
 return true;
}
/** Claim/lease must be atomic in the database. Provider must honor this stable key on retries. */
export async function runKowalskiBatch(queue:KowalskiQueue,transport:KowalskiTransport,render:MessageRenderer,now=new Date().toISOString()){
 const jobs=await queue.claimDue(now,20);let sent=0,cancelled=0,failed=0;
 for(const job of jobs){
  try{const response=await queue.currentResponse(job);if(!shouldDeliver(job,response,Date.parse(now))){await queue.cancel(job,'Respuesta ausente, modificada, cancelada o sin consentimiento.');cancelled++;continue;}
   const message=await render(job.config,response!,job.kind);
   const result=await transport.send(message,{idempotencyKey:job.id});await queue.sent(job,result.id);sent++;
  }catch{const terminal=job.attempts>=5;const delay=Math.min(3600,30*2**job.attempts);await queue.retry(job,new Date(Date.parse(now)+delay*1000).toISOString(),'Fallo del transporte. Consultar el registro privado del servidor.',terminal);failed++;}
 }
 return{sent,cancelled,failed};
}
