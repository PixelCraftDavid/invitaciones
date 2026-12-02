import type { Metadata, Viewport } from 'next';
import './tailwind.css';
import './system.css';
import './experience.css';
import './effects.css';
import './responsive.css';
import './boda/wedding.css';
import './boda/luxury.css';
export const metadata: Metadata = { title: 'Candela · Hay algo que celebrar', description: 'Invitaciones de cumpleaños y bodas con mucha personalidad. Demostración local.' };
export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', interactiveWidget: 'resizes-content', themeColor: '#f7f3ea' };
export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="es"><body>{children}</body></html>; }



