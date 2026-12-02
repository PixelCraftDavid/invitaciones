import type { Metadata } from 'next';
import WeddingRoute from '../../components/wedding/WeddingRoute';
import './wedding.css';
export const metadata:Metadata={title:'Atelier · Nuestra boda',description:'Una boda Black Tie en ébano y champaña. Experiencia de demostración local de Candela Atelier.'};
export default function WeddingPage(){return <WeddingRoute/>;}
