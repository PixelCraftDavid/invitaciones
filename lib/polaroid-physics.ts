export function wrap(i:number,n:number){return n?((i%n)+n)%n:0;}
export function clamp(v:number,a:number,b:number){return Math.min(b,Math.max(a,v));}
export function stringY(x:number,w:number,y0:number,sag:number){const t=clamp(x/Math.max(1,w),0,1);return y0+4*sag*t*(1-t);}
export function springStep(x:number,v:number,target:number,dt:number,k=70):[number,number]{const c=2*Math.sqrt(k);const nv=v+(k*(target-x)-c*v)*dt;return[x+nv*dt,nv];}
export function swingStep(a:number,w:number,lineVel:number,dt:number,gain:number):[number,number]{const nw=w+(-38*a-4.2*w+lineVel*.0034*gain)*dt;return[clamp(a+nw*dt,-.6,.6),nw];}
export function nearestAt(off:number,spacing:number,n:number){return clamp(Math.round(off/Math.max(1,spacing)),0,Math.max(0,n-1));}
export function pad2(n:number){return n<10?'0'+n:String(n);}
