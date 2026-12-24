import React,{useEffect,useLayoutEffect,useRef,useState} from 'react'; import {createRoot} from 'react-dom/client';
import {motion,AnimatePresence,MotionConfig,useMotionValue,useSpring,useAnimationFrame,useReducedMotion,animate} from 'framer-motion';
import gsap from 'gsap'; import {ScrollTrigger} from 'gsap/ScrollTrigger';
import {ShoppingBag,X,Plus,Minus,Check,ChevronLeft,ChevronRight,Presentation,Scissors,Users} from 'lucide-react';
import products from '../server/products.json'; import './style.css';
gsap.registerPlugin(ScrollTrigger);
const money=n=>'₹'+n.toLocaleString('en-IN'), find=id=>products.find(p=>p.id===id);
const moments=[
  {name:'Studio day',Icon:Scissors,ids:['shirt','cap','pouch'],tint:'#e4dccb'},
  {name:'Investor meeting',Icon:Presentation,ids:['shirt','tote','scarf'],tint:'#ead8d2'},
  {name:'Out with my girls',Icon:Users,ids:['cap','tote','scarf'],tint:'#e9d3bd'}];

function Mark({className}){
  return <div className={'mark '+className} role="img" aria-label="HL monogram">
    {['h','l'].map((k,i)=><motion.img key={k} src={`/img/${k}.png`} alt="" initial={{x:i?180:-180,rotateY:i?-120:120,opacity:0}}
      animate={{x:0,rotateY:0,opacity:1}} transition={{type:'spring',damping:13,stiffness:60,delay:.2+i*.25}}/>)}</div>;
}
function Ring(){
  const turn=useMotionValue(0), smooth=useSpring(turn,{stiffness:90,damping:22}), still=useReducedMotion(), held=useRef(false);
  useAnimationFrame((_,d)=>{if(!still&&!held.current)turn.set(turn.get()-d*.008)});
  const step=d=>animate(turn,turn.get()+d*60,{duration:.6});
  return <div className="ringbox">
    <motion.div className="scene" onHoverStart={()=>held.current=true} onHoverEnd={()=>held.current=false}
      onPanStart={()=>held.current=true} onPan={(_,i)=>turn.set(turn.get()+i.delta.x*.4)} onPanEnd={()=>held.current=false}>
      <motion.div className="ring" style={{rotateY:smooth}}>{products.map((p,i)=>
        <div className="face" key={p.id} style={{transform:`rotateY(${i*60}deg) translateZ(var(--r))`}}><img src={`/img/${p.id}.jpg`} alt={p.name} draggable="false"/></div>)}
      </motion.div></motion.div>
    <div className="arrows"><button aria-label="Turn left" onClick={()=>step(1)}><ChevronLeft/></button><span>Drag to spin</span><button aria-label="Turn right" onClick={()=>step(-1)}><ChevronRight/></button></div>
  </div>;
}

function App(){
  const [bag,setBag]=useState([]),[open,setOpen]=useState(false),[sizes,setSizes]=useState({});
  const [msg,setMsg]=useState(''),[done,setDone]=useState(null),[busy,setBusy]=useState(false),[m,setM]=useState(0);
  const root=useRef();
  const count=bag.reduce((s,i)=>s+i.qty,0), total=bag.reduce((s,i)=>s+i.qty*i.price,0);
  useLayoutEffect(()=>{
    const mm=gsap.matchMedia(root);
    mm.add('(prefers-reduced-motion: no-preference)',()=>{
      gsap.fromTo('.road',{clipPath:'inset(0 0 100% 0)'},{clipPath:'inset(0 0 0% 0)',ease:'none',scrollTrigger:{trigger:'.path',start:'top 70%',end:'bottom 80%',scrub:.5}});
      gsap.utils.toArray('.stop').forEach((el,i)=>gsap.from(el,{x:i%2?80:-80,rotate:i%2?7:-7,opacity:0,ease:'power2.out',scrollTrigger:{trigger:el,start:'top 92%',end:'top 55%',scrub:.5}}));
    });
    return ()=>mm.revert();
  },[]);
  useEffect(()=>{const esc=e=>e.key==='Escape'&&setOpen(false); addEventListener('keydown',esc); return ()=>removeEventListener('keydown',esc)},[]);
  const change=(key,d)=>setBag(b=>b.map(i=>i.key===key?{...i,qty:Math.min(10,i.qty+d)}:i).filter(i=>i.qty>0));
  function add(p){
    const size=p.sizes.length?sizes[p.id]||'M':null,key=p.id+size;
    setBag(b=>b.some(i=>i.key===key)?b.map(i=>i.key===key?{...i,qty:Math.min(10,i.qty+1)}:i):[...b,{...p,key,size,qty:1}]);
    setDone(null); setOpen(true);
  }
  async function order(e){
    e.preventDefault(); setBusy(true); setMsg('');
    try{
      const body={...Object.fromEntries(new FormData(e.target)),items:bag.map(({id,size,qty})=>({id,size,qty}))};
      const r=await fetch('/api/orders',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
      const data=await r.json(); if(!r.ok) throw new Error(data.error);
      setDone(data); setBag([]);
    }catch(err){setMsg(err.message||'Order not sent. Try again.')}
    setBusy(false);
  }

  const look=moments[m];
  const sizePick=p=>p.sizes.length>0&&<select aria-label={`Size for ${p.name}`} value={sizes[p.id]||'M'} onChange={e=>setSizes({...sizes,[p.id]:e.target.value})}>{p.sizes.map(s=><option key={s}>{s}</option>)}</select>;
  return <MotionConfig reducedMotion="user"><div ref={root}>
    <header><a href="#top" className="word">HERLANE</a><a href="#day">Your day</a><a href="#lane">Shop</a>
      <button aria-label="Open bag" onClick={()=>setOpen(true)}><ShoppingBag/><motion.b key={count} initial={{scale:1.8}} animate={{scale:1}}>{count}</motion.b></button></header>
    <main id="top">
      <section className="hero"><div><Mark className="big"/><h1>One lane. Every version of you.</h1><a className="btn" href="#day">Style your day</a></div><Ring/></section>
      <motion.section id="day" animate={{backgroundColor:look.tint}}>
        <h2>Where are you headed?</h2>
        <div className="tabs">{moments.map(({name,Icon},i)=><button key={name} aria-pressed={i===m} onClick={()=>setM(i)}>
          {i===m&&<motion.i layoutId="pill"/>}<Icon size={18}/><span>{name}</span></button>)}</div>
        <div className="table"><AnimatePresence mode="popLayout">{look.ids.map((id,i)=>{const p=find(id);return <motion.figure key={m+id}
          initial={{y:-160,rotate:25,scale:.5,opacity:0}} animate={{y:i===1?28:0,rotate:(i-1)*5,scale:1,opacity:1}} exit={{y:120,opacity:0}}
          transition={{type:'spring',damping:15,delay:i*.1}} drag dragSnapToOrigin whileDrag={{scale:1.1,zIndex:3}}>
          <img src={`/img/${id}.jpg`} alt={p.name} draggable="false"/><figcaption>{p.name} {sizePick(p)}</figcaption></motion.figure>})}</AnimatePresence></div>
        <button className="btn" onClick={()=>look.ids.forEach(id=>add(find(id)))}><Plus size={18}/>Add this look, {money(look.ids.reduce((s,id)=>s+find(id).price,0))}</button>
      </motion.section>
      <section id="lane"><h2>Walk the lane</h2><p>Pre-order only. Pictures show concepts.</p>
        <div className="path"><svg className="road" viewBox="0 0 100 600" preserveAspectRatio="none" aria-hidden="true">
          {[['#7a2e2c',54],['#f9f8f2',2]].map(([c,w])=><path key={c} d="M50 0C95 50 95 100 50 100S5 150 5 200S95 250 95 300S5 350 5 400S95 450 95 500S50 550 50 600" fill="none" stroke={c} strokeWidth={w} strokeDasharray={w<9?'10 10':undefined} vectorEffect="non-scaling-stroke"/>)}</svg>
          {products.map(p=><article className="stop" key={p.id}><img src={`/img/${p.id}.jpg`} alt={p.name}/><h3>{p.name}</h3>
            <div className="buy"><span>{money(p.price)}</span>{sizePick(p)}<button className="btn" onClick={()=>add(p)}><Plus size={16}/>Add</button></div></article>)}
        </div></section>
    </main>
    <footer><Mark className="small"/><p className="word">HERLANE</p></footer>
    <AnimatePresence>{open&&<motion.div className="shade" onClick={()=>setOpen(false)} initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}>
      <motion.aside role="dialog" aria-label="Your bag" onClick={e=>e.stopPropagation()} initial={{x:'100%'}} animate={{x:0}} exit={{x:'100%'}} transition={{type:'spring',damping:28,stiffness:240}}>
        <div className="row"><h2>Your bag</h2><button aria-label="Close bag" onClick={()=>setOpen(false)}><X/></button></div>
        {done?<p><Check/> Pre-order {done.id} received. Total {money(done.total)}.</p>:!bag.length?<p>Your bag is empty. Add a piece from the collection.</p>:<>
          <AnimatePresence>{bag.map(i=><motion.div layout className="row" key={i.key} exit={{opacity:0,x:80}}>
            <img src={`/img/${i.id}.jpg`} alt=""/><div className="grow"><strong>{i.name}</strong><p>{i.size} {money(i.price)}</p></div>
            <button aria-label="Remove one" onClick={()=>change(i.key,-1)}><Minus size={16}/></button>{i.qty}<button aria-label="Add one" onClick={()=>change(i.key,1)}><Plus size={16}/></button></motion.div>)}</AnimatePresence>
          <h3>Total {money(total)}</h3>
          <form onSubmit={order}><input name="name" placeholder="Full name" required/><input name="email" type="email" placeholder="Email" required/><input name="phone" type="tel" placeholder="Phone" required/><textarea name="address" placeholder="Delivery address" required/>
            {msg&&<p role="alert">{msg}</p>}<button className="btn" disabled={busy}>{busy?'Sending':'Place pre-order'}</button></form></>}
      </motion.aside></motion.div>}</AnimatePresence>
  </div></MotionConfig>;
}
createRoot(document.getElementById('root')).render(<App/>);
