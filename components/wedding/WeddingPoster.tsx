import {getWeddingDetails,type Invitation} from '@/lib/data';
export function WeddingPoster({data}:{data:Invitation}){
 const details=getWeddingDetails(data);
 return <article className="wedding-poster"><img src={data.photo||'/art/wedding-atelier.webp'} alt="" width="900" height="1350" loading="lazy"/><div className="wedding-poster-shade"/><div className="wedding-poster-rail"><span>Atelier</span><span>{data.date.split('-').reverse().join(' · ')}</span></div><div className="wedding-poster-names"><span>{data.name||'Tu nombre'}</span><i>&</i><span>{details.partnerName||'Su nombre'}</span></div><p>El comienzo de todo.</p><div className="wedding-poster-footer"><span>{details.city}</span><small>BLACK TIE · {data.time} H</small></div></article>;
}
