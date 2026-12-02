'use client';
import { useEffect,useRef } from 'react';

/** Small, visibility-gated WebGL field. The image and CSS remain the fallback. */
export function LiquidMetal({enabled}:{enabled:boolean}) {
 const canvas=useRef<HTMLCanvasElement>(null);
 useEffect(()=>{
  const surface=canvas.current;if(!surface)return;
  const gl=surface.getContext('webgl',{alpha:true,antialias:false,powerPreference:'low-power'});if(!gl)return;
  const compile=(type:number,source:string)=>{const shader=gl.createShader(type)!;gl.shaderSource(shader,source);gl.compileShader(shader);if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)){gl.deleteShader(shader);return null;}return shader;};
  const vertex=compile(gl.VERTEX_SHADER,'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}');
  const fragment=compile(gl.FRAGMENT_SHADER,'precision mediump float;uniform vec2 r;uniform float t;void main(){vec2 p=(gl_FragCoord.xy-.5*r)/min(r.x,r.y);float f=sin(p.x*3.+sin(p.y*3.+t*.14))+sin(p.y*4.-t*.11)+sin((p.x+p.y)*2.+t*.09);float s=pow(abs(sin(f*2.2)),18.);vec3 c=mix(vec3(.05,.05,.045),vec3(.7,.64,.49),s*.5);gl_FragColor=vec4(c,.75);}');
  if(!vertex||!fragment)return;const program=gl.createProgram()!;gl.attachShader(program,vertex);gl.attachShader(program,fragment);gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))return;
  gl.useProgram(program);const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);const attr=gl.getAttribLocation(program,'p');gl.enableVertexAttribArray(attr);gl.vertexAttribPointer(attr,2,gl.FLOAT,false,0,0);const resolution=gl.getUniformLocation(program,'r');const time=gl.getUniformLocation(program,'t');
  let frame=0,last=0,visible=false;const preference=matchMedia('(prefers-reduced-motion: reduce)');
  const draw=(stamp:number)=>{if(stamp-last>=33){last=stamp;gl.uniform1f(time,stamp/1000);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);}if(enabled&&!preference.matches&&visible&&!document.hidden)frame=requestAnimationFrame(draw);};
  const sync=()=>{cancelAnimationFrame(frame);draw(performance.now());};
  const resize=new ResizeObserver(([entry])=>{surface.width=Math.max(1,Math.min(900,Math.round(entry.contentRect.width)));surface.height=Math.max(1,Math.min(1000,Math.round(entry.contentRect.height)));gl.viewport(0,0,surface.width,surface.height);gl.uniform2f(resolution,surface.width,surface.height);sync();});resize.observe(surface);
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();});observer.observe(surface);document.addEventListener('visibilitychange',sync);preference.addEventListener('change',sync);
  return()=>{cancelAnimationFrame(frame);resize.disconnect();observer.disconnect();document.removeEventListener('visibilitychange',sync);preference.removeEventListener('change',sync);gl.deleteBuffer(buffer);gl.deleteProgram(program);gl.deleteShader(vertex);gl.deleteShader(fragment);};
 },[enabled]);
 return <canvas className="w-liquid" ref={canvas} aria-hidden="true"/>;
}
