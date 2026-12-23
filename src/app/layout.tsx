import type {Metadata} from 'next';
import {NAME,TAGLINE} from '../lib/model';
import '@fontsource/noto-sans-thai/400.css';
import '@fontsource/noto-sans-thai/600.css';
import '@fontsource/noto-sans-thai/700.css';
import '@fontsource/noto-serif-thai/700.css';
import './globals.css';
export const metadata:Metadata={title:{default:NAME,template:'%s | '+NAME},description:TAGLINE,robots:process.env.DATA_SOURCE==='mock'?{index:false,follow:false}:undefined,metadataBase:process.env.SITE_URL?new URL(process.env.SITE_URL):undefined,icons:{icon:'/images/logo/favicon.png'},openGraph:{type:'website',locale:'th_TH',siteName:NAME,images:process.env.SITE_URL?['/images/banners/hero-desktop.webp']:undefined}};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="th" suppressHydrationWarning><body>{children}</body></html>}
