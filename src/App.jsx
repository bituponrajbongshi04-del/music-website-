import React, { useMemo, useRef, useState } from 'react';
import { ArrowUpRight, AudioLines, ChevronRight, Heart, Menu, Pause, Play, Search, Sparkles, X, SkipBack, SkipForward } from 'lucide-react';
import './style.css';

const tracks = [
  {id:1,title:'Midnight in Motion',artist:'nøva.wav',genre:'Hip-Hop',bpm:92,key:'F min',price:'₹1,499',time:'2:41',art:'photo-1519608487953-e999c86e7455',audio:'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3'},
  {id:2,title:'Velvet Skies',artist:'soulframe',genre:'R&B',bpm:78,key:'A♭ maj',price:'₹1,199',time:'3:08',art:'photo-1470225620780-dba8ba36b745',audio:'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3'},
  {id:3,title:'No Signal',artist:'Kairo Beats',genre:'Trap',bpm:142,key:'C min',price:'₹1,799',time:'2:56',art:'photo-1519608487953-e999c86e7455',audio:'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3'},
  {id:4,title:'Blue Hour',artist:'mira.wav',genre:'Ambient',bpm:108,key:'D min',price:'₹999',time:'3:22',art:'photo-1518837695005-2083093ee35b',audio:'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3'},
  {id:5,title:'Afterglow',artist:'June Theory',genre:'R&B',bpm:84,key:'E♭ maj',price:'₹1,299',time:'2:48',art:'photo-1500530855697-b586d89ba3ee',audio:'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3'},
  {id:6,title:'Pressure Points',artist:'808atelier',genre:'Drill',bpm:140,key:'G min',price:'₹1,599',time:'2:34',art:'photo-1519608487953-e999c86e7455',audio:'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3'},
  {id:7,title:'Palmwine',artist:'Kojo Sounds',genre:'Afrobeats',bpm:104,key:'B min',price:'₹1,099',time:'2:59',art:'photo-1507525428034-b723cf961d3e',audio:'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3'},
  {id:8,title:'Soft Focus',artist:'lune',genre:'Ambient',bpm:70,key:'C maj',price:'₹899',time:'3:40',art:'photo-1470252649378-9c29740c9fa8',audio:'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3'}
];
const genres = ['For you','Hip-Hop','R&B','Trap','Ambient','Afrobeats','Drill'];
const image = (id,w=600) => 'https://images.unsplash.com/'+id+'?auto=format&fit=crop&w='+w+'&q=82';
const formatTime = value => {
  if (!Number.isFinite(value)) return '0:00';
  return Math.floor(value/60)+':'+String(Math.floor(value%60)).padStart(2,'0');
};

function TrackCard({track,onPlay,playing,onLike,liked}) {
  return <article className="track-card">
    <div className="track-art">
      <img loading="lazy" src={image(track.art)} alt={'Artwork for '+track.title}/>
      <button className="round-play" onClick={()=>onPlay(track)} aria-label={(playing?'Pause ':'Play preview ')+track.title}>{playing?<Pause size={16}/>:<Play size={16} fill="currentColor"/>}</button>
      <span className="track-time">PREVIEW</span>
    </div>
    <div className="track-info"><b>{track.title}</b><span>by {track.artist}</span>
      <div className="track-meta"><small>{track.genre} · {track.bpm} BPM</small><div>
        <button className={'like '+(liked?'liked':'')} onClick={()=>onLike(track.id)} aria-label={liked?'Remove from favourites':'Save track'} aria-pressed={liked}><Heart size={16} fill={liked?'currentColor':'none'}/></button>
        <strong>{track.price}</strong>
      </div></div>
    </div>
  </article>;
}

export default function App(){
  const [filter,setFilter]=useState('For you');
  const [query,setQuery]=useState('');
  const [current,setCurrent]=useState(null);
  const [playing,setPlaying]=useState(false);
  const [likes,setLikes]=useState([]);
  const [toast,setToast]=useState('');
  const [mobileOpen,setMobileOpen]=useState(false);
  const [progress,setProgress]=useState(0);
  const [duration,setDuration]=useState(0);
  const audioRef=useRef(null);
  const toastTimer=useRef(null);
  const filtered=useMemo(()=>tracks.filter(t=>(filter==='For you'||t.genre===filter)&&[t.title,t.artist,t.genre].join(' ').toLowerCase().includes(query.trim().toLowerCase())),[filter,query]);

  const notify=(message)=>{
    setToast(message);
    window.clearTimeout(toastTimer.current);
    toastTimer.current=window.setTimeout(()=>setToast(''),2400);
  };
  const play=(track)=>{
    const audio=audioRef.current;
    if(!audio) return;
    if(current?.id===track.id){
      if(playing){audio.pause();setPlaying(false);}
      else{audio.play().then(()=>setPlaying(true)).catch(()=>notify('Preview could not start. Please try again.'));}
      return;
    }
    setCurrent(track);
    setProgress(0);
    setDuration(0);
    audio.src=track.audio;
    audio.load();
    audio.play().then(()=>setPlaying(true)).catch(()=>{setPlaying(false);notify('Preview could not load. Check your connection and try again.');});
  };
  const togglePlayback=()=>{
    const audio=audioRef.current;
    if(!audio||!current)return;
    if(audio.paused) audio.play().then(()=>setPlaying(true)).catch(()=>notify('Preview could not start.'));
    else {audio.pause();setPlaying(false);}
  };
  const stepTrack=(direction)=>{
    const index=tracks.findIndex(t=>t.id===current?.id);
    play(tracks[(index+direction+tracks.length)%tracks.length]);
  };
  const like=(id)=>{
    const exists=likes.includes(id);
    setLikes(value=>exists?value.filter(x=>x!==id):[...value,id]);
    notify(exists?'Removed from favourites':'Saved to favourites');
  };
  const seek=e=>{
    const audio=audioRef.current;
    if(audio&&duration) audio.currentTime=(Number(e.target.value)/100)*duration;
  };

  return <>
    <audio ref={audioRef} preload="none" onTimeUpdate={e=>setProgress(e.currentTarget.duration?(e.currentTarget.currentTime/e.currentTarget.duration)*100:0)} onLoadedMetadata={e=>setDuration(e.currentTarget.duration||0)} onEnded={()=>{setPlaying(false);setProgress(0);}} onPause={()=>setPlaying(false)} onPlay={()=>setPlaying(true)} onError={()=>{if(current)notify('This preview is temporarily unavailable.');setPlaying(false);}}/>
    <header className="topbar"><nav className="nav-wrap">
      <a className="logo" href="#top" aria-label="Noirwave home"><span className="logo-mark">N</span> NOIRWAVE</a>
      <div className={'nav-links '+(mobileOpen?'open':'')}><a href="#discover" onClick={()=>setMobileOpen(false)}>Discover</a><a href="#genres" onClick={()=>setMobileOpen(false)}>Genres</a><a href="#creators" onClick={()=>setMobileOpen(false)}>For creators</a></div>
      <label className="search-box"><Search size={16}/><input value={query} onChange={e=>setQuery(e.target.value)} onFocus={()=>{}} placeholder="Search beats, moods, producers…" aria-label="Search music"/></label>
      <div className="nav-actions"><button className="btn btn-quiet" onClick={()=>notify('Sign-in will be available when the account page is built.')}>Log in</button><button className="btn btn-lime" onClick={()=>notify('Creator registration will be available in the creator area.')}>Start selling</button></div>
      <button className="mobile-toggle" onClick={()=>setMobileOpen(v=>!v)} aria-label="Toggle navigation" aria-expanded={mobileOpen}>{mobileOpen?<X/>:<Menu/>}</button>
    </nav></header>

    <main id="top">
      <section className="hero"><div className="hero-copy">
        <div className="eyebrow"><span/> THE SOUND OF WHAT'S NEXT</div>
        <h1>Find the sound<br/>of <em>your next</em><br/>big thing.</h1>
        <p>A new home for independent sound. Discover standout beats, connect with the minds behind them, and find the sound your next track has been waiting for.</p>
        <div className="hero-actions"><a className="btn btn-lime btn-big" href="#discover">Explore sounds <ArrowUpRight size={17}/></a><a className="btn btn-quiet btn-big" href="#creators">I'm a creator <ChevronRight size={17}/></a></div>
        <div className="hero-proof"><div className="avatar-stack"><i/><i/><i/></div><span>Independent sound. Made by creators.</span></div>
      </div><div className="hero-visual" aria-hidden="true"><div className="glow-orb"/><div className="orbit"/><div className="now-card"><small><AudioLines size={13}/> LISTEN TO THE PREVIEWS</small><b>Find your next sound</b><div className="mini-wave">{Array.from({length:35},(_,i)=><i key={i} style={{height:(5+Math.abs(Math.sin(i*.7))*21)+'px'}}/>)}</div></div></div></section>

      <section className="trust-strip"><div><b>Creator-first</b><span>Built around independent artists</span></div><div><b>Studio quality</b><span>Preview before you decide</span></div><div><b>Clear licences</b><span>Know what you're buying</span></div><div><b>One community</b><span>Artists and producers together</span></div></section>

      <section className="section" id="discover"><div className="section-head"><div><label>CURATED FOR YOUR NEXT CREATION</label><h2>Sounds worth finding.</h2><p>Explore sample listings and listen to a preview before choosing a sound.</p></div><a href="#genres" className="section-link">Browse genres <ArrowUpRight size={15}/></a></div>
        <div className="filter-row" role="group" aria-label="Filter tracks by genre">{genres.map(g=><button key={g} className={'filter-chip '+(filter===g?'selected':'')} aria-pressed={filter===g} onClick={()=>setFilter(g)}>{g}</button>)}</div>
        <div className="track-grid">{filtered.length?filtered.map(t=><TrackCard key={t.id} track={t} onPlay={play} playing={current?.id===t.id&&playing} onLike={like} liked={likes.includes(t.id)}/>):<p className="empty-state">No sounds match that search. Try another keyword or genre.</p>}</div>
      </section>

      <section className="creator-feature"><div className="feature-art"><div className="feature-ring"/><strong>WAV.</strong></div><div className="feature-copy"><label>MORE THAN A MARKETPLACE</label><h2>Your sound.<br/>Your terms.<br/>Your next move.</h2><p>Build a space for your music, reach listeners who get your sound, and turn every creative idea into an opportunity.</p><ul><li><Sparkles size={15}/> Your own creator storefront</li><li><Sparkles size={15}/> Flexible licences and clear usage terms</li><li><Sparkles size={15}/> Track performance and grow your audience</li></ul><a className="btn btn-lime" href="#creators">Discover the creator side <ArrowUpRight size={16}/></a></div></section>

      <section className="section" id="genres"><div className="section-head"><div><label>FOLLOW THE FEELING</label><h2>Find your frequency.</h2><p>Start with a mood, then follow wherever it takes you.</p></div></div>
        <div className="genre-grid">{[['Hip-Hop','Heavy drums. Clear stories.','#a18aff','Hip-Hop'],['R&B / Soul','Warm tones. Late nights.','#f18bb0','R&B'],['Trap','Big energy. Deep 808s.','#d1a45e','Trap'],['Ambient','Space to think and create.','#69b9ba','Ambient']].map(([name,desc,color,value])=><button key={name} className="genre-tile" style={{'--glow':color}} onClick={()=>{setFilter(value);document.getElementById('discover')?.scrollIntoView({behavior:'smooth'});}}><b>{name}</b><span>{desc}</span><ArrowUpRight size={16}/></button>)}</div>
      </section>

      <section className="section" id="creators"><div className="section-head"><div><label>MADE FOR THE INDEPENDENT</label><h2>From first upload to first sale.</h2><p>A clear, creator-friendly way to put your work into the world.</p></div></div>
        <div className="steps"><article><small>01 / UPLOAD</small><h3>Bring your sound</h3><p>Add your track, artwork, details and preview. Keep your catalogue organised.</p></article><article><small>02 / SET YOUR TERMS</small><h3>Stay in control</h3><p>Choose licence options and explain exactly how buyers can use your music.</p></article><article><small>03 / GET DISCOVERED</small><h3>Let it travel</h3><p>Share your creator page, connect with artists and build an audience.</p></article></div>
      </section>

      <section className="final-cta"><h2>Make room for your next sound.</h2><p>Discover independent creators. Find the sound that moves your next project.</p><a className="btn btn-dark" href="#discover">Start exploring <ArrowUpRight size={16}/></a></section>
    </main>

    <footer><div className="footer-top"><a className="logo" href="#top"><span className="logo-mark">N</span> NOIRWAVE</a><div className="footer-links"><a href="#discover">Discover</a><a href="#genres">Genres</a><a href="#creators">For creators</a><a href="#creators">Help</a><a href="#creators">Policies</a></div></div><p>© 2026 NOIRWAVE. Demo homepage — sample tracks and preview audio are for demonstration only.</p></footer>

    {current&&<div className="audio-player" role="region" aria-label="Audio preview player"><img src={image(current.art,100)} alt=""/><div className="audio-info"><b>{current.title}</b><span>{current.artist} · {current.genre}</span><div className="audio-progress"><input aria-label="Seek preview" type="range" min="0" max="100" step="0.1" value={progress} onChange={seek} style={{'--progress':progress+'%'}}/><small>{formatTime(audioRef.current?.currentTime||0)} / {formatTime(duration)}</small></div></div><button aria-label="Previous preview" onClick={()=>stepTrack(-1)}><SkipBack size={16}/></button><button className="audio-toggle" aria-label={playing?'Pause preview':'Play preview'} onClick={togglePlayback}>{playing?<Pause size={15}/>:<Play size={15}/>}</button><button aria-label="Next preview" onClick={()=>stepTrack(1)}><SkipForward size={16}/></button><button className="player-close" aria-label="Close player" onClick={()=>{audioRef.current?.pause();setCurrent(null);setPlaying(false);}}> <X size={15}/></button></div>}
    {toast&&<div className="toast" role="status" aria-live="polite">{toast}</div>}
  </>;
}
