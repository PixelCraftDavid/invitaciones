"use client";
import PolaroidLineCarousel from '@/components/ui/polaroid-line-carousel';
const U=(id:string)=>`https://images.unsplash.com/photo-${id}?q=80&w=1200&auto=format&fit=crop`;
export default function DemoPhotos(){return <PolaroidLineCarousel slides={[
 {image:U('1506905925346-21bda4d32df4'),title:'Sobre las nubes',caption:'Valais, Suiza · primeras luces.'},
 {image:U('1501785888041-af3ef285b470'),title:'Un lago en calma',caption:'Lago di Braies · un recuerdo compartido.'},
 {image:U('1469474968028-56623f02e42e'),title:'La hora dorada',caption:'La última luz sobre el valle.'},
 {image:U('1464822759023-fed622ff2c3b'),title:'Al otro lado',caption:'Montañas, pinos y nuevos caminos.'},
 {image:U('1500534314209-a25ddb2bd429'),title:'Nuestra hora azul',caption:'Capas de bruma antes del anochecer.'},
 {image:U('1433086966358-54859d0ed716'),title:'Donde volver',caption:'Multnomah Falls después de la lluvia.'},
 ]}/>;}
