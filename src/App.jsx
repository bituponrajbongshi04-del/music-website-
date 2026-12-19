import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDownRight, ArrowRight, AudioLines, Check, ChevronDown, CircleUserRound,
  Disc3, Filter, Headphones, Heart, LockKeyhole, LogOut, Menu, Music2, Pause,
  Play, Plus, Search, Settings2, ShoppingBag, Sparkles, UploadCloud, X
} from 'lucide-react';
import { supabase } from './lib/supabase';
import './style.css';

const GENRES = ['All sounds', 'Hip-Hop', 'R&B', 'Trap', 'Drill', 'Afrobeats', 'Pop', 'Ambient', 'Electronic'];
const money = value => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value || 0);
const initials = value => (value || 'Creator').trim().slice(0, 1).toUpperCase();

function AuthDialog({ mode, setMode, onClose, onSubmit, busy, message, form, setForm }) {
  return <div className="overlay" onMouseDown={e => e.target === e.currentTarget && onClose()}>
    <section className="dialog auth-dialog" role="dialog" aria-modal="true" aria-labelledby="auth-title">
      <button className="icon-button dialog-close" onClick={onClose} aria-label="Close"><X size={19}/></button>
      <div className="dialog-mark"><AudioLines size={23}/></div>
      <p className="eyebrow">YOUR CREATIVE SPACE</p>
      <h2 id="auth-title">{mode === 'signup' ? 'Create your account.' : 'Good to have you back.'}</h2>
      <p className="muted">{mode === 'signup' ? 'Join the community and put your sound out there.' : 'Sign in to save sounds and manage your studio.'}</p>
      <form onSubmit={onSubmit} className="stack-form">
        {mode === 'signup' && <label>Your name<input autoComplete="name" value={form.name} onChange={e=>setForm(v=>({...v,name:e.target.value}))} placeholder="How should we call you?" required/></label>}
        <label>Email address<input type="email" autoComplete="email" value={form.email} onChange={e=>setForm(v=>({...v,email:e.target.value}))} placeholder="you@example.com" required/></label>
        <label>Password<input type="password" autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} minLength="8" value={form.password} onChange={e=>setForm(v=>({...v,password:e.target.value}))} placeholder="At least 8 characters" required/></label>
        {message && <p className="form-message" role="status">{message}</p>}
        <button className="button button-primary button-full" disabled={busy}>{busy ? 'Please wait…' : mode === 'signup' ? 'Create account' : 'Sign in'} <ArrowRight size={17}/></button>
      </form>
      <p className="switch-auth">{mode === 'signup' ? 'Already have an account?' : 'New around here?'} <button onClick={()=>{setMode(mode === 'signup' ? 'login' : 'signup');}}>{mode === 'signup' ? 'Sign in' : 'Create account'}</button></p>
      <p className="tiny-note"><LockKeyhole size={12}/> Your account is secured by Supabase authentication.</p>
    </section>
  </div>;
}

function UploadDialog({ onClose, onUpload, busy, message }) {
  const [title,setTitle] = useState('');
  const [genre,setGenre] = useState('Hip-Hop');
  const [bpm,setBpm] = useState('');
  const [key,setKey] = useState('');
  const [price,setPrice] = useState('999');
  const [description,setDescription] = useState('');
  const [audio,setAudio] = useState(null);
  const [master,setMaster] = useState(null);
  const [cover,setCover] = useState(null);
  return <div className="overlay" onMouseDown={e=>e.target===e.currentTarget&&onClose()}>
    <section className="dialog upload-dialog" role="dialog" aria-modal="true" aria-labelledby="upload-title">
      <button className="icon-button dialog-close" onClick={onClose} aria-label="Close"><X size={19}/></button>
      <p className="eyebrow">CREATOR STUDIO / NEW RELEASE</p><h2 id="upload-title">Put your sound out there.</h2>
      <p className="muted">Add a preview, cover and licence price. You can publish when you're ready.</p>
      <form className="upload-form" onSubmit={e=>{e.preventDefault();onUpload({title,genre,bpm,key,price,description,audio,cover});}}>
        <label className="wide">Track title<input value={title} onChange={e=>setTitle(e.target.value)} placeholder="Give your track a name" minLength="2" maxLength="100" required/></label>
        <label>Genre<select value={genre} onChange={e=>setGenre(e.target.value)}>{GENRES.slice(1).map(g=><option key={g}>{g}</option>)}</select></label>
        <label>BPM<input type="number" min="30" max="300" value={bpm} onChange={e=>setBpm(e.target.value)} placeholder="e.g. 140"/></label>
        <label>Musical key<input value={key} onChange={e=>setKey(e.target.value)} placeholder="e.g. F minor"/></label>
        <label>Starting price (₹)<input type="number" min="0" value={price} onChange={e=>setPrice(e.target.value)} required/></label>
        <label className="wide">Description<textarea value={description} onChange={e=>setDescription(e.target.value)} placeholder="Describe the mood, instruments or sound…" rows="3"/></label>
        <label className="file-pick"><UploadCloud size={19}/><b>{audio?.name || 'Choose public preview'}</b><span>Short preview · MP3/WAV · max 30 MB</span><input type="file" accept="audio/mpeg,audio/wav,audio/x-wav,audio/flac,audio/mp4,audio/aac" onChange={e=>setAudio(e.target.files?.[0]||null)} required/></label>
        <label className="file-pick"><LockKeyhole size={19}/><b>{master?.name || 'Choose private master'}</b><span>Full-quality file · MP3/WAV/FLAC · max 50 MB</span><input type="file" accept="audio/mpeg,audio/wav,audio/x-wav,audio/flac,audio/mp4,audio/aac" onChange={e=>setMaster(e.target.files?.[0]||null)} required/></label>
        <label className="file-pick"><Plus size={19}/><b>{cover?.name || 'Add cover artwork'}</b><span>JPG, PNG or WebP · max 10 MB</span><input type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>setCover(e.target.files?.[0]||null)}/></label>
        {message&&<p className="form-message wide">{message}</p>}
        <button className="button button-primary button-full wide" disabled={busy||!audio||!master}>{busy?'Uploading your track…':'Save track as draft'} <ArrowRight size={17}/></button>
      </form>
      <p className="tiny-note"><LockKeyhole size={12}/> Upload a separate preview and master. Only the preview is public; the master stays private.</p>
    </section>
  </div>;
}

function TrackCard({ track, creator, liked, onLike, onPlay, playing, onBuy }) {
  const cover = track.cover_path ? supabase.storage.from('track-covers').getPublicUrl(track.cover_path).data.publicUrl : '';
  const preview = track.preview_path ? supabase.storage.from('track-previews').getPublicUrl(track.preview_path).data.publicUrl : '';
  return <article className="sound-card">
    <div className="sound-cover">
      {cover ? <img src={cover} alt={track.title+' artwork'} loading="lazy"/> : <div className="cover-fallback"><AudioLines size={35}/><span>{track.genre}</span></div>}
      <button className="cover-play" aria-label={playing?'Pause '+track.title:'Play '+track.title} onClick={()=>onPlay(track,preview)}>{playing?<Pause size={18}/>:<Play size={18} fill="currentColor"/>}</button>
      <span className="cover-tag">{track.genre}</span>
      <button className={'like-button '+(liked?'is-liked':'')} onClick={()=>onLike(track.id)} aria-label={liked?'Remove favourite':'Save favourite'} aria-pressed={liked}><Heart size={17} fill={liked?'currentColor':'none'}/></button>
    </div>
    <div className="sound-details">
      <div className="sound-heading"><div><h3>{track.title}</h3><p>{creator?.display_name || 'Independent creator'}</p></div><strong>{money(track.price_inr)}</strong></div>
      <div className="sound-footer"><span>{track.bpm ? track.bpm+' BPM' : 'Instrumental'}{track.musical_key?' · '+track.musical_key:''}</span><button onClick={()=>onBuy(track)} className="text-action">Licences <ArrowRight size={14}/></button></div>
    </div>
  </article>;
}

export default function App() {
  const [session,setSession] = useState(null);
  const [profile,setProfile] = useState(null);
  const [tracks,setTracks] = useState([]);
  const [favourites,setFavourites] = useState([]);
  const [genre,setGenre] = useState('All sounds');
  const [search,setSearch] = useState('');
  const [view,setView] = useState('discover');
  const [authOpen,setAuthOpen] = useState(false);
  const [authMode,setAuthMode] = useState('login');
  const [authForm,setAuthForm] = useState({name:'',email:'',password:''});
  const [authBusy,setAuthBusy] = useState(false);
  const [authMessage,setAuthMessage] = useState('');
  const [uploadOpen,setUploadOpen] = useState(false);
  const [uploadBusy,setUploadBusy] = useState(false);
  const [uploadMessage,setUploadMessage] = useState('');
  const [notice,setNotice] = useState('');
  const [loading,setLoading] = useState(true);
  const [activeTrack,setActiveTrack] = useState(null);
  const [playing,setPlaying] = useState(false);
  const [mobileNav,setMobileNav] = useState(false);
  const [selectedTrack,setSelectedTrack] = useState(null);
  const audioRef = useRef(null);
  const noticeTimer = useRef(null);

  const notify = useCallback(message=>{setNotice(message);clearTimeout(noticeTimer.current);noticeTimer.current=setTimeout(()=>setNotice(''),3000);},[]);

  const loadTracks = useCallback(async()=>{
    const {data,error} = await supabase.from('marketplace_tracks').select('*').eq('status','published').order('created_at',{ascending:false});
    if(error){notify('Could not load tracks. Please refresh and try again.');return;}
    const ids=[...new Set((data||[]).map(t=>t.creator_id))];
    let creators={}, prices={};
    const [{data:profiles},{data:licences}] = await Promise.all([
      ids.length ? supabase.from('marketplace_profiles').select('id,display_name,username,avatar_url').in('id',ids) : Promise.resolve({data:[]}),
      data?.length ? supabase.from('marketplace_licenses').select('track_id,price_inr').in('track_id',data.map(t=>t.id)) : Promise.resolve({data:[]})
    ]);
    (profiles||[]).forEach(p=>creators[p.id]=p);
    (licences||[]).forEach(l=>prices[l.track_id]=prices[l.track_id]===undefined?l.price_inr:Math.min(prices[l.track_id],l.price_inr));
    setTracks((data||[]).map(t=>({...t,creator:creators[t.creator_id],price_inr:prices[t.id]??0})));
  },[notify]);

  const loadAccount = useCallback(async(user)=>{
    if(!user){setProfile(null);setFavourites([]);return;}
    const [{data:person},{data:saved}] = await Promise.all([
      supabase.from('marketplace_profiles').select('*').eq('id',user.id).maybeSingle(),
      supabase.from('marketplace_favorites').select('track_id').eq('user_id',user.id)
    ]);
    setProfile(person||null);setFavourites((saved||[]).map(x=>x.track_id));
  },[]);

  useEffect(()=>{
    let alive=true;
    (async()=>{
      const {data:{session:stored}}=await supabase.auth.getSession();
      if(stored){
        const {data:{user},error}=await supabase.auth.getUser();
        if(error||!user){await supabase.auth.signOut({scope:'local'});if(alive)setSession(null);}
        else if(alive){setSession(stored);await loadAccount(user);}
      }
      await loadTracks();
      if(alive)setLoading(false);
    })();
    const {data:{subscription}}=supabase.auth.onAuthStateChange((event,next)=>{
      setSession(next);
      if(next?.user) setTimeout(()=>loadAccount(next.user),0);
      else {setProfile(null);setFavourites([]);}
    });
    return ()=>{alive=false;subscription.unsubscribe();};
  },[loadAccount,loadTracks]);

  const filtered = useMemo(()=>tracks.filter(t=>
    (genre==='All sounds'||t.genre===genre) &&
    (view!=='favourites'||favourites.includes(t.id)) &&
    [t.title,t.description,t.genre,t.musical_key,t.creator?.display_name].join(' ').toLowerCase().includes(search.trim().toLowerCase())
  ),[tracks,genre,search,view,favourites]);

  const authenticate = async e=>{
    e.preventDefault();setAuthBusy(true);setAuthMessage('');
    try{
      if(authMode==='signup'){
        const {data,error}=await supabase.auth.signUp({email:authForm.email,password:authForm.password,options:{data:{display_name:authForm.name},emailRedirectTo:'https://bituponrajbongshi04-del.github.io/music-website-/'}});
        if(error)throw error;
        if(data.session){setSession(data.session);await loadAccount(data.user);setAuthOpen(false);notify('Your account is ready. Welcome!');}
        else setAuthMessage('Check your email to confirm your new account, then sign in.');
      }else{
        const {data,error}=await supabase.auth.signInWithPassword({email:authForm.email,password:authForm.password});
        if(error)throw error;
        setSession(data.session);await loadAccount(data.user);setAuthOpen(false);notify('Signed in successfully.');
      }
    }catch(error){setAuthMessage(error.message||'Authentication failed. Please try again.');}
    finally{setAuthBusy(false);}
  };

  const signOut = async()=>{await supabase.auth.signOut();setView('discover');notify('You have been signed out.');};

  const toggleFavourite = async id=>{
    if(!session){setAuthOpen(true);setAuthMessage('');return;}
    const exists=favourites.includes(id);
    if(exists){
      const {error}=await supabase.from('marketplace_favorites').delete().eq('track_id',id).eq('user_id',session.user.id);
      if(error){notify(error.message);return;}
      setFavourites(v=>v.filter(x=>x!==id));notify('Removed from saved sounds.');
    }else{
      const {error}=await supabase.from('marketplace_favorites').insert({track_id:id,user_id:session.user.id});
      if(error){notify(error.message);return;}
      setFavourites(v=>[...v,id]);notify('Saved to your collection.');
    }
  };

  const playTrack = async(track,url)=>{
    if(!url){notify('This track has no preview uploaded yet.');return;}
    const audio=audioRef.current;if(!audio)return;
    if(activeTrack?.id===track.id&&playing){audio.pause();setPlaying(false);return;}
    if(activeTrack?.id!==track.id){setActiveTrack(track);audio.src=url;audio.load();}
    try{await audio.play();setPlaying(true);}catch{notify('Preview could not play on this device.');setPlaying(false);}
  };

  const uploadTrack = async values=>{
    if(!session){setUploadOpen(false);setAuthOpen(true);return;}
    if(!values.master){setUploadMessage('Choose the private master file too.');return;}
    if(values.audio.size > 30*1024*1024){setUploadMessage('Preview file must be 30 MB or smaller.');return;}
    if(values.master.size > 50*1024*1024){setUploadMessage('Master file must be 50 MB or smaller.');return;}
    if(values.cover && values.cover.size > 10*1024*1024){setUploadMessage('Cover image must be 10 MB or smaller.');return;}
    setUploadBusy(true);setUploadMessage('');
    try{
      const userId=session.user.id;
      const safeName=file=>file.name.toLowerCase().replace(/[^a-z0-9._-]+/g,'-');
      const previewPath=userId+'/'+crypto.randomUUID()+'-'+safeName(values.audio);
      const masterPath=userId+'/'+crypto.randomUUID()+'-'+safeName(values.master);
      const coverPath=values.cover?userId+'/'+crypto.randomUUID()+'-'+safeName(values.cover):null;
      const previewUpload=await supabase.storage.from('track-previews').upload(previewPath,values.audio,{upsert:false,contentType:values.audio.type});
      if(previewUpload.error)throw previewUpload.error;
      const originalUpload=await supabase.storage.from('track-originals').upload(masterPath,values.master,{upsert:false,contentType:values.master.type});
      if(originalUpload.error)throw originalUpload.error;
      if(values.cover){
        const coverUpload=await supabase.storage.from('track-covers').upload(coverPath,values.cover,{upsert:false,contentType:values.cover.type});
        if(coverUpload.error)throw coverUpload.error;
      }
      const {data:track,error}=await supabase.from('marketplace_tracks').insert({
        creator_id:userId,title:values.title,description:values.description,genre:values.genre,
        bpm:values.bpm?Number(values.bpm):null,musical_key:values.key||null,
        preview_path:previewPath,original_path:masterPath,cover_path:coverPath,status:'draft'
      }).select().single();
      if(error)throw error;
      const {error:licenseError}=await supabase.from('marketplace_licenses').insert({
        track_id:track.id,title:'Standard licence',price_inr:Number(values.price),terms:'Non-exclusive licence for one new song. Buyer must follow the licence terms.'
      });
      if(licenseError)throw licenseError;
      setUploadOpen(false);setView('studio');notify('Track saved as a draft. Publish it from your studio when ready.');
      await loadTracks();
    }catch(error){setUploadMessage(error.message||'Upload failed. Check file size and try again.');}
    finally{setUploadBusy(false);}
  };

  const publishTrack = async id=>{
    const {error}=await supabase.from('marketplace_tracks').update({status:'published'}).eq('id',id).eq('creator_id',session.user.id);
    if(error){notify(error.message);return;}
    setMyTracks(rows=>rows.map(row=>row.id===id?{...row,status:'published'}:row));
    notify('Your track is now published.');await loadTracks();
  };

  const requestLicence = async track=>{
    if(!session){setSelectedTrack(null);setAuthOpen(true);return;}
    const {data:licence}=await supabase.from('marketplace_licenses').select('id,price_inr').eq('track_id',track.id).limit(1).maybeSingle();
    if(!licence){notify('No licence is available for this track yet.');return;}
    const {error}=await supabase.from('marketplace_orders').insert({buyer_id:session.user.id,track_id:track.id,license_id:licence.id,amount_inr:licence.price_inr,status:'pending'});
    if(error){notify(error.message);return;}
    setSelectedTrack(null);notify('Licence request created. Payment setup is not enabled yet.');
  };

  const [myTracks,setMyTracks]=useState([]);
  useEffect(()=>{
    if(!session){setMyTracks([]);return;}
    supabase.from('marketplace_tracks').select('*').eq('creator_id',session.user.id).order('created_at',{ascending:false}).then(({data})=>setMyTracks(data||[]));
  },[session,view,uploadOpen]);

  return <>
    <audio ref={audioRef} preload="none" onPlay={()=>setPlaying(true)} onPause={()=>setPlaying(false)} onEnded={()=>setPlaying(false)}/>
    <header className="site-header"><div className="nav-shell">
      <a href="#home" className="brand" onClick={()=>setView('discover')}><span className="brand-symbol"><AudioLines size={21}/></span><span>MELODY<span className="brand-dot">VERSE</span></span></a>
      <nav className={'main-nav '+(mobileNav?'nav-open':'')}>
        <button className={view==='discover'?'nav-active':''} onClick={()=>{setView('discover');setMobileNav(false);}}>Discover</button>
        <button className={view==='favourites'?'nav-active':''} onClick={()=>{setView('favourites');setMobileNav(false);}}>Saved sounds</button>
        <button className={view==='studio'?'nav-active':''} onClick={()=>{if(!session){setAuthOpen(true);return;}setView('studio');setMobileNav(false);}}>Creator studio</button>
      </nav>
      <div className="nav-right">
        <label className="nav-search"><Search size={16}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search sounds…" aria-label="Search sounds"/></label>
        {session?<div className="account-menu"><button className="account-chip" onClick={()=>setView(view==='studio'?'discover':'studio')}><span>{initials(profile?.display_name||session.user.email)}</span><b>{profile?.display_name||'My account'}</b><ChevronDown size={14}/></button><button className="icon-button logout" title="Sign out" onClick={signOut}><LogOut size={17}/></button></div>:<><button className="button button-ghost nav-login" onClick={()=>{setAuthMode('login');setAuthOpen(true);}}>Sign in</button><button className="button button-primary nav-join" onClick={()=>{setAuthMode('signup');setAuthOpen(true);}}>Join free <ArrowRight size={15}/></button></>}
      </div>
      <button className="mobile-menu icon-button" onClick={()=>setMobileNav(v=>!v)} aria-label="Toggle navigation">{mobileNav?<X/>:<Menu/>}</button>
    </div></header>

    <main id="home">
      {view==='discover'?<>
        <section className="hero-wrap"><div className="hero-content">
          <div className="eyebrow"><span className="eyebrow-line"/> THE NEXT WAVE OF INDEPENDENT MUSIC.</div>
          <h1>Discover the<br/><em>Sound of Tomorrow.</em></h1>
          <p className="hero-sub">A universe of independent sound. Discover future favourites, preview original music and connect with the creators shaping what comes next.</p>
          <div className="hero-buttons"><button className="button button-primary button-large" onClick={()=>document.getElementById('marketplace')?.scrollIntoView({behavior:'smooth'})}>Explore music <ArrowDownRight size={18}/></button><button className="button button-outline button-large" onClick={()=>{if(!session){setAuthMode('signup');setAuthOpen(true);}else setUploadOpen(true);}}>Upload your sound <Plus size={17}/></button></div>
          <div className="hero-footnote"><span className="pulse-dot"/> MADE FOR PRODUCERS, ARTISTS & THE NEXT WAVE</div>
        </div><div className="hero-art" aria-hidden="true"><div className="hero-disc"><div className="disc-inner"><AudioLines size={48}/><span>PLAY<br/>YOUR<br/>PART</span></div></div><div className="floating-note note-one"><Music2 size={15}/> ORIGINAL SOUND</div><div className="floating-note note-two"><span className="mini-bars">{Array.from({length:9},(_,i)=><i key={i}/>)}</span> PREVIEW READY</div><div className="hero-grid-lines"/></div></section>

        <section className="value-row"><div><span className="value-icon"><Headphones size={18}/></span><b>Listen first</b><small>Preview before you choose</small></div><div><span className="value-icon"><Disc3 size={18}/></span><b>Creator-owned</b><small>Made by independent talent</small></div><div><span className="value-icon"><LockKeyhole size={18}/></span><b>Clear licences</b><small>Know what your purchase means</small></div></section>

        <section className="market-section" id="marketplace"><div className="section-top"><div><p className="eyebrow">THE SOUND SELECTION</p><h2>Explore the vault<span>.</span></h2><p className="section-desc">Fresh sounds from independent creators. Find the one that feels right.</p></div><div className="catalog-count"><b>{tracks.length.toString().padStart(2,'0')}</b><span>LIVE TRACKS</span></div></div>
          <div className="filter-bar"><div className="genre-filters" role="group" aria-label="Filter by genre">{GENRES.map(g=><button key={g} onClick={()=>setGenre(g)} className={genre===g?'filter-active':''} aria-pressed={genre===g}>{g}</button>)}</div><div className="filter-label"><Filter size={15}/> CURATED SOUND</div></div>
          {loading?<div className="loading-grid">{[1,2,3,4].map(n=><div className="skeleton-card" key={n}/>)}</div>:filtered.length?<div className="sound-grid">{filtered.map(track=><TrackCard key={track.id} track={track} creator={track.creator} liked={favourites.includes(track.id)} onLike={toggleFavourite} onPlay={playTrack} playing={activeTrack?.id===track.id&&playing} onBuy={setSelectedTrack}/>)}</div>:<div className="empty-panel"><AudioLines size={30}/><h3>{view==='favourites'?'Nothing saved yet.':'No sounds found.'}</h3><p>{view==='favourites'?'Save tracks you love and they will appear here.':'Try a different search or genre, or be the first creator to publish a track.'}</p><button className="button button-outline" onClick={()=>{setGenre('All sounds');setSearch('');setView('discover');}}>Reset discovery</button></div>}
        </section>
        <section className="creator-banner"><div className="banner-visual"><div className="banner-orbit"/><AudioLines size={56}/><span>YOUR<br/>SOUND</span></div><div className="banner-copy"><p className="eyebrow">FOR THE ONES WHO MAKE IT</p><h2>Your music deserves<br/>its own space.</h2><p>Upload your work, set your terms and build a catalogue that belongs to you. Your creator journey starts here.</p><button className="button button-primary" onClick={()=>{if(!session){setAuthMode('signup');setAuthOpen(true);}else setUploadOpen(true);}}>Open creator studio <ArrowRight size={16}/></button></div></section>
      </>:view==='favourites'?<section className="dashboard-section"><p className="eyebrow">YOUR PERSONAL COLLECTION</p><h1>Saved <em>sounds.</em></h1><p className="section-desc">The tracks you've kept close.</p>{!session?<div className="empty-panel"><Heart size={28}/><h3>Sign in to see your collection.</h3><button className="button button-primary" onClick={()=>setAuthOpen(true)}>Sign in</button></div>:filtered.length?<div className="sound-grid">{filtered.map(t=><TrackCard key={t.id} track={t} creator={t.creator} liked onLike={toggleFavourite} onPlay={playTrack} playing={activeTrack?.id===t.id&&playing} onBuy={setSelectedTrack}/>)}</div>:<div className="empty-panel"><Heart size={28}/><h3>Your collection is waiting.</h3><p>Tap the heart on any sound to save it here.</p><button className="button button-outline" onClick={()=>setView('discover')}>Discover tracks</button></div>}</section>
      :<section className="dashboard-section"><div className="dashboard-head"><div><p className="eyebrow">YOUR CREATOR SPACE</p><h1>Creator <em>studio.</em></h1><p className="section-desc">Manage your catalogue and publish your next sound.</p></div><button className="button button-primary" onClick={()=>{setUploadMessage('');setUploadOpen(true);}}><Plus size={17}/> Upload track</button></div><div className="studio-stats"><div><span>YOUR TRACKS</span><b>{myTracks.length}</b></div><div><span>PUBLISHED</span><b>{myTracks.filter(t=>t.status==='published').length}</b></div><div><span>DRAFTS</span><b>{myTracks.filter(t=>t.status==='draft').length}</b></div></div>{myTracks.length?<div className="studio-list">{myTracks.map(t=><article className="studio-row" key={t.id}><span className="studio-art"><AudioLines size={21}/></span><div className="studio-track"><b>{t.title}</b><small>{t.genre} · {t.bpm||'—'} BPM</small></div><span className={'status-pill '+t.status}>{t.status}</span>{t.status==='draft'&&<button className="button button-outline button-small" onClick={()=>publishTrack(t.id)}>Publish</button>}</article>)}</div>:<div className="empty-panel"><UploadCloud size={30}/><h3>Your studio starts here.</h3><p>Upload your first beat or instrumental and build your catalogue.</p><button className="button button-primary" onClick={()=>setUploadOpen(true)}>Upload your first track</button></div>}</section>}
    </main>

    <footer className="site-footer"><div className="footer-main"><a href="#home" className="brand"><span className="brand-symbol"><AudioLines size={21}/></span><span>MELODY<span className="brand-dot">VERSE</span></span></a><p>Independent sound. Built by creators.<br/>Find the sound that moves you.</p><div className="footer-nav"><a href="#marketplace" onClick={()=>setView('discover')}>Discover</a><button onClick={()=>setView('studio')}>Creator studio</button><button onClick={()=>notify('Support contact will be added before public launch.')}>Support</button></div></div><div className="footer-bottom"><span>© 2026 MELODYVERSE · Independent sound, shared fairly.</span><span>MADE FOR THE NEXT WAVE <Sparkles size={13}/></span></div></footer>

    {activeTrack&&<div className="player-bar"><div className="player-track"><span className="player-art"><AudioLines size={18}/></span><div><b>{activeTrack.title}</b><small>{activeTrack.creator?.display_name||'Independent creator'}</small></div></div><button className="player-control" onClick={()=>{if(playing)audioRef.current?.pause();else audioRef.current?.play().catch(()=>notify('Could not resume preview.'));}} aria-label={playing?'Pause':'Play'}>{playing?<Pause size={18}/>:<Play size={18} fill="currentColor"/>}</button><span className="player-caption">{playing?'NOW PLAYING':'PAUSED'}</span><button className="icon-button" onClick={()=>{audioRef.current?.pause();setActiveTrack(null);setPlaying(false);}} aria-label="Close player"><X size={17}/></button></div>}
    {authOpen&&<AuthDialog mode={authMode} setMode={m=>{setAuthMode(m);setAuthMessage('');}} onClose={()=>setAuthOpen(false)} onSubmit={authenticate} busy={authBusy} message={authMessage} form={authForm} setForm={setAuthForm}/>}
    {uploadOpen&&<UploadDialog onClose={()=>setUploadOpen(false)} onUpload={uploadTrack} busy={uploadBusy} message={uploadMessage}/>}
    {selectedTrack&&<div className="overlay" onMouseDown={e=>e.target===e.currentTarget&&setSelectedTrack(null)}><section className="dialog licence-dialog" role="dialog" aria-modal="true"><button className="icon-button dialog-close" onClick={()=>setSelectedTrack(null)} aria-label="Close"><X size={19}/></button><p className="eyebrow">LICENCE REQUEST</p><h2>{selectedTrack.title}</h2><p className="muted">by {selectedTrack.creator?.display_name||'Independent creator'}</p><div className="licence-card"><div><b>Standard licence</b><small>Non-exclusive · One new song</small></div><strong>{money(selectedTrack.price_inr)}</strong></div><p className="tiny-note">This creates a pending licence request. Online payment and automatic master-file delivery will be enabled after payment-provider setup.</p><button className="button button-primary button-full" onClick={()=>requestLicence(selectedTrack)}>Request this licence <ArrowRight size={16}/></button></section></div>}
    {notice&&<div className="toast" role="status" aria-live="polite">{notice}</div>}
  </>;
}
