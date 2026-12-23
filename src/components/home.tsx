'use client';
import {useState,useEffect,useRef,useCallback} from 'react';
import Link from 'next/link';
import {Users,Flower2,Crown,CalendarDays,Images,PlaySquare,Megaphone,Phone,ChevronLeft,ChevronRight,Pause,Play,Handshake} from 'lucide-react';
import {type Row,type Data,sections,str,safeURL,showDate,newsSort,youtubeID,NAME} from '../lib/model';
import {Panel,NewsCard,PersonCard,Empty,Scroller,SponsorCard,VideoThumb,Modal} from './ui';
const quick=[['about',Flower2],['contestants',Users],['hall-of-fame',Crown],['schedule',CalendarDays],['gallery',Images],['videos',PlaySquare],['news',Megaphone],['contact',Phone]] as const;
const SLIDE_MS=5000;
export function Hero({rows}:{rows:Row[]}){
 const banners=rows.length?[...rows].sort((a,b)=>(Number(a.SortOrder)||0)-(Number(b.SortOrder)||0)):[{ID:'default',Title:NAME,DesktopImageURL:'/images/banners/hero-desktop.webp',MobileImageURL:'/images/banners/hero-mobile.webp',TabletImageURL:'/images/banners/hero-tablet.webp',AltText:NAME}];
 const n=banners.length;
 const [index,setIndex]=useState(0),[pause,setPause]=useState(false),[reduced,setReduced]=useState(false),[hidden,setHidden]=useState(false),[linkFocus,setLinkFocus]=useState(false);
 const touch=useRef(0),current=index%n,r=banners[current];
 const move=(delta:number)=>setIndex(i=>(i+delta+n)%n);
 useEffect(()=>{
  const mq=window.matchMedia('(prefers-reduced-motion: reduce)');
  const motion=()=>setReduced(mq.matches);
  const visibility=()=>setHidden(document.hidden);
  motion();visibility();mq.addEventListener('change',motion);document.addEventListener('visibilitychange',visibility);
  return()=>{mq.removeEventListener('change',motion);document.removeEventListener('visibilitychange',visibility)}
 },[]);
 const stopped=pause||reduced;
 useEffect(()=>{
  if(n<2||stopped||hidden||linkFocus)return;
  const t=window.setTimeout(()=>setIndex(i=>(i+1)%n),SLIDE_MS);
  return()=>window.clearTimeout(t)
 },[n,current,stopped,hidden,linkFocus]);
 const desktop=safeURL(r.DesktopImageURL)||'/images/banners/hero-desktop.webp';
 return <section className={'hero '+(current!==0?'hero-secondary':'')} aria-label="ภาพสไลด์กองประกวด" aria-roledescription="carousel"
  onTouchStart={e=>{touch.current=e.touches[0].clientX}} onTouchEnd={e=>{const d=e.changedTouches[0].clientX-touch.current;if(Math.abs(d)>50)move(d<0?1:-1)}}
  onKeyDown={e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();move(e.key==='ArrowLeft'?-1:1)}}}>
  <h1 className="sr-only">{NAME}</h1>
  <picture key={String(r.ID)+'-'+current+'-'+desktop} className="hero-slide">
   <source media="(max-width:767px)" srcSet={safeURL(r.MobileImageURL)||desktop}/>
   <source media="(max-width:1023px)" srcSet={safeURL(r.TabletImageURL)||desktop}/>
   <img src={desktop} alt={str(r,'AltText')||str(r,'Title')} fetchPriority={current===0?'high':'auto'} referrerPolicy="no-referrer" onError={e=>{
    const img=e.currentTarget;img.parentElement?.querySelectorAll('source').forEach(source=>source.removeAttribute('srcset'));if(img.getAttribute('src')!=='/images/banners/hero-desktop.webp')img.src='/images/banners/hero-desktop.webp';
   }}/>
  </picture>
  {current!==0&&<div className="slide-copy"><h2>{str(r,'Title')}</h2>{safeURL(r.LinkURL)&&<Link className="gold-button" href={safeURL(r.LinkURL)} onFocus={()=>setLinkFocus(true)} onBlur={()=>setLinkFocus(false)}>อ่านเพิ่มเติม</Link>}</div>}
  {n>1&&<><button className="hero-arrow prev" aria-label="สไลด์ก่อนหน้า" onClick={()=>move(-1)}><ChevronLeft/></button><button className="hero-arrow next" aria-label="สไลด์ถัดไป" onClick={()=>move(1)}><ChevronRight/></button>
   <div className="hero-dots">{banners.map((banner,i)=><button key={String(banner.ID)+'-'+i} aria-label={'สไลด์ '+(i+1)} aria-current={current===i} className={i===current?'dot active':'dot'} onClick={()=>setIndex(i)}/>)}<button className="pause" aria-label={stopped?'เล่นสไลด์':'หยุดสไลด์'} disabled={reduced} title={reduced?'ปิดสไลด์อัตโนมัติตามการตั้งค่าลดการเคลื่อนไหวของอุปกรณ์':undefined} onClick={()=>setPause(v=>!v)}>{stopped?<Play size={13}/>:<Pause size={13}/>}</button></div>
  </>}
 </section>
}
export function QuickNavigation(){return <nav className="quick-nav" aria-label="เมนูลัด">{quick.map(([key,Icon])=><Link key={key} href={'/'+key}><Icon className="quick-icon" size={39} strokeWidth={2.4}/><span>{sections[key]}</span></Link>)}</nav>}
export function VideoDialog({row,onClose}:{row:Row;onClose:()=>void}){return <Modal title={str(row,'Title')} onClose={onClose}><h2>{str(row,'Title')}</h2>{youtubeID(row.VideoURL)?<iframe title={str(row,'Title')} className="video-frame" allowFullScreen src={'https://www.youtube-nocookie.com/embed/'+youtubeID(row.VideoURL)}/>:safeURL(row.VideoURL,false)?<a href={safeURL(row.VideoURL,false)} target="_blank" rel="noreferrer" className="gold-button">เปิดวิดีโอที่แหล่งเผยแพร่</a>:<Empty message="ยังไม่มีลิงก์วิดีโอที่เผยแพร่จริง"/>}<p>{str(row,'Description')}</p></Modal>}
export function Home({data,mode}:{data:Data;mode:string}){const [video,setVideo]=useState<Row|null>(null);const close=useCallback(()=>setVideo(null),[]);const news=[...data.News].sort(newsSort).slice(0,3);const schedule=[...data.Schedules].sort((a,b)=>Date.parse(str(a,'StartAt'))-Date.parse(str(b,'StartAt'))).slice(0,4);const year=str(data.Years.find(y=>y.IsCurrent),'Year');return <><Hero rows={data.Banners}/><div className="home-body"><div className="site-width"><QuickNavigation/><div className="feature-grid">
 <Panel className="news-panel" title="ข่าวประชาสัมพันธ์" icon={<Megaphone/>} href="/news">{news.length?<div className="news-track">{news.map(r=><NewsCard key={str(r,'ID')} row={r} compact category={str(data.NewsCategories.find(c=>c.ID===r.CategoryID),'Name')||'ข่าว'}/>)}</div>:<Empty message="รอการเผยแพร่ข่าวประชาสัมพันธ์"/>}</Panel>
 <Panel className="schedule-panel" title="กำหนดการสำคัญ" icon={<CalendarDays/>} href="/schedule">{schedule.length?<div className="schedule-compact">{schedule.map(r=><Link href="/schedule" key={str(r,'ID')} className="schedule-row"><i/><time>{showDate(r.StartAt,true)}</time><span>{str(r,'Title')}</span></Link>)}</div>:<Empty message="ยังไม่มีกำหนดการที่เผยแพร่"/>}</Panel>
 <Panel className="contestant-panel" title={'ผู้เข้าประกวด'+(year?' ปี '+year:'')} icon={<Users/>} href="/contestants">{data.Contestants.length?<Scroller className="people-scroll" label="รายชื่อผู้เข้าประกวด">{data.Contestants.map(r=><PersonCard row={r} key={str(r,'ID')} compact/>)}</Scroller>:<Empty message="รอเผยแพร่รายชื่อผู้เข้าประกวด"/>}</Panel>
 <Panel className="video-panel" title="วิดีโอล่าสุด" icon={<PlaySquare/>} href="/videos">{data.Videos.length?<><VideoThumb row={data.Videos[0]} action={()=>setVideo(data.Videos[0])}/><p>{str(data.Videos[0],'Title')}</p></>:<Empty message="รอวิดีโอจากกองประกวด"/>}</Panel>
 </div><section className="sponsors-panel"><h2><Handshake size={25}/> ผู้สนับสนุน{mode==='mock'?' (ตัวอย่าง)':'อย่างเป็นทางการ'}</h2>{data.Sponsors.length?<Scroller label="ผู้สนับสนุน" className="sponsors-scroll">{data.Sponsors.map((r,i)=><SponsorCard key={i} row={r} index={i}/>)}</Scroller>:<Empty message="รอข้อมูลผู้สนับสนุนอย่างเป็นทางการ"/>}</section></div></div>{video&&<VideoDialog row={video} onClose={close}/>}</>}
