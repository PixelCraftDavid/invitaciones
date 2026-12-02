/** Media stays as a Blob in IndexedDB. A temporary URL lives only while this engine is mounted. */
export class FileMusicEngine {
 readonly audio:HTMLAudioElement;
 private url:string;
 private context?:AudioContext;
 private source?:MediaElementAudioSourceNode;
 private gain?:GainNode;
 analyser?:AnalyserNode;
 private level=.28;
 constructor(audio:HTMLAudioElement,blob:Blob){this.audio=audio;this.url=URL.createObjectURL(blob);audio.src=this.url;audio.loop=true;audio.preload='metadata';audio.load();}
 volume(value:number){this.level=Math.max(0,Math.min(1,value));if(this.gain&&this.context)this.gain.gain.setTargetAtTime(this.level,this.context.currentTime,.035);else this.audio.volume=this.level;}
 play():Promise<void>{
  if(!this.context){this.context=new AudioContext();this.analyser=this.context.createAnalyser();this.analyser.fftSize=128;this.gain=this.context.createGain();this.gain.gain.value=this.level;this.source=this.context.createMediaElementSource(this.audio);this.source.connect(this.analyser);this.analyser.connect(this.gain);this.gain.connect(this.context.destination);this.audio.volume=1;}
  // Both calls happen synchronously inside the user's envelope gesture.
  const resume=this.context.resume(),play=this.audio.play();return Promise.all([resume,play]).then(()=>{});
 }
 pause(){this.audio.pause();}
 dispose(){this.audio.pause();this.audio.removeAttribute('src');this.audio.load();this.source?.disconnect();this.analyser?.disconnect();this.gain?.disconnect();void this.context?.close().catch(()=>{});URL.revokeObjectURL(this.url);}
}
