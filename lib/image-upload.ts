/** Keep the local-storage demo within a practical budget, even with eight gallery photos. */
export async function readInvitationImage(file:File):Promise<string>{
 if(!['image/jpeg','image/png','image/webp'].includes(file.type))throw new Error('Elige una fotografía JPG, PNG o WebP.');
 if(file.size>2000000)throw new Error('Cada fotografía debe pesar menos de 2 MB.');
 const url=URL.createObjectURL(file);
 try{
  const image=new Image();image.src=url;await image.decode();
  if(!image.naturalWidth||!image.naturalHeight)throw new Error('No pudimos leer la fotografía.');
  const canvas=document.createElement('canvas'),context=canvas.getContext('2d');if(!context)throw new Error('No pudimos preparar la fotografía.');
  for(const [width,quality] of [[1500,.83],[1100,.73],[800,.65]]){
   const ratio=Math.min(1,width/Math.max(image.naturalWidth,image.naturalHeight));canvas.width=Math.max(1,Math.round(image.naturalWidth*ratio));canvas.height=Math.max(1,Math.round(image.naturalHeight*ratio));context.drawImage(image,0,0,canvas.width,canvas.height);
   let data=canvas.toDataURL('image/webp',quality);if(!data.startsWith('data:image/webp'))data=canvas.toDataURL('image/jpeg',quality);
   if(data.length<200000)return data;
  }
  throw new Error('La fotografía tiene demasiado detalle para el guardado local. Prueba con otra versión.');
 }finally{URL.revokeObjectURL(url);}
}
