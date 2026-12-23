import {useEffect,useState} from 'react';

type Provider='spotify'|'youtube';
type SavedPlaylist={id:string;provider:Provider;name:string;embedUrl:string;originalUrl:string};
const STORAGE_KEY='tayu-music-playlists';
function readPlaylists():SavedPlaylist[]{try{const value=JSON.parse(localStorage.getItem(STORAGE_KEY)||'[]');if(!Array.isArray(value))return [];return value.flatMap((entry:any)=>{const parsed=typeof entry?.originalUrl==='string'?parsePlaylist(entry.originalUrl):null;return parsed?[{...parsed,id:parsed.provider+':'+parsed.id}]:[]})}catch{return []}}
function parsePlaylist(raw:string):SavedPlaylist|null{
 let url:URL;try{url=new URL(raw.trim())}catch{return null}
 if(url.protocol!=='https:')return null;
 const host=url.hostname.toLowerCase().replace(/^www\./,'');
 if(host==='open.spotify.com'||host==='spotify.com'){
  const parts=url.pathname.split('/').filter(Boolean);const index=parts.indexOf('playlist');const id=index>=0?parts[index+1]:'';if(!id||!/^[A-Za-z0-9]+$/.test(id))return null;
  return {id,provider:'spotify',name:'Spotify playlist',embedUrl:'https://open.spotify.com/embed/playlist/'+id+'?utm_source=generator&theme=0',originalUrl:'https://open.spotify.com/playlist/'+id};
 }
 if(host==='youtube.com'||host==='m.youtube.com'||host==='music.youtube.com'||host==='youtu.be'){
  const id=url.searchParams.get('list')||'';if(!id||!/^[A-Za-z0-9_-]+$/.test(id))return null;
  return {id,provider:'youtube',name:'YouTube playlist',embedUrl:'https://www.youtube.com/embed?listType=playlist&list='+encodeURIComponent(id)+'&playsinline=1',originalUrl:'https://www.youtube.com/playlist?list='+encodeURIComponent(id)};
 }
 return null;
}
export default function SpotifyMusic({activeTab}:{activeTab:'workout'|'music'}){
 const [playlists,setPlaylists]=useState<SavedPlaylist[]>(readPlaylists);
 const [selected,setSelected]=useState(()=>{try{return localStorage.getItem('tayu-music-selected')||''}catch{return ''}});
 const [link,setLink]=useState('');
 const [error,setError]=useState('');
 const current=playlists.find(item=>item.id===selected);
 useEffect(()=>{try{localStorage.setItem(STORAGE_KEY,JSON.stringify(playlists))}catch{}},[playlists]);
 useEffect(()=>{try{if(selected)localStorage.setItem('tayu-music-selected',selected);else localStorage.removeItem('tayu-music-selected')}catch{}},[selected]);
 const addPlaylist=()=>{const parsed=parsePlaylist(link);if(!parsed){setError('Paste a valid public Spotify or YouTube playlist link.');return}if(playlists.some(item=>item.id===parsed.provider+':'+parsed.id)){setSelected(parsed.provider+':'+parsed.id);setError('This playlist is already saved.');setLink('');return}const item={...parsed,id:parsed.provider+':'+parsed.id};setPlaylists(old=>[...old,item]);setSelected(item.id);setLink('');setError('')};
 const removePlaylist=()=>{if(!current)return;const next=playlists.filter(item=>item.id!==current.id);setPlaylists(next);setSelected(next[0]?.id||'')};
 const playerHeight=current?.provider==='youtube'?(activeTab==='workout'?230:315):(activeTab==='workout'?152:352);
 return <div className={'gym-music-panel '+(activeTab==='workout'?'gym-music-compact':'')}>
  {activeTab==='music'&&<><div><small className="overline">YOUR WORKOUT SOUNDTRACK</small><h3>Bring your own music.</h3><p className="muted">Paste a Spotify or YouTube playlist link. TAYU will open it in the official music player.</p></div>
   <div className="gym-playlist-add"><label className="planner-label" htmlFor="tayu-playlist-link">Playlist link</label><input id="tayu-playlist-link" type="url" value={link} onChange={event=>setLink(event.target.value)} onKeyDown={event=>{if(event.key==='Enter'){event.preventDefault();addPlaylist()}}} placeholder="Paste Spotify or YouTube playlist URL"/><button type="button" className="primary wide" onClick={addPlaylist}>＋ Add playlist</button></div>
   {error&&<p role="alert" className="gym-music-error">{error}</p>}
   {playlists.length>0&&<div className="gym-spotify-playlists"><label className="planner-label" htmlFor="tayu-saved-playlist">Your saved playlists</label><select id="tayu-saved-playlist" className="planner-field" value={selected} onChange={event=>setSelected(event.target.value)}>{playlists.map(item=><option key={item.id} value={item.id}>{item.provider==='youtube'?'YouTube':'Spotify'} · {item.name}</option>)}</select><button type="button" className="soft" onClick={removePlaylist}>Remove selected playlist</button></div>}
  </>}
  {activeTab==='workout'&&<div className="gym-spotify-mini"><span>♫ {current?current.name:'Workout soundtrack'}</span><small>{current?'Your selected playlist is ready below.':'Open Music and paste a Spotify or YouTube playlist link.'}</small></div>}
  {current&&<><div className="gym-playlist-provider"><span>{current.provider==='youtube'?'YouTube playlist':'Spotify playlist'}</span><a href={current.originalUrl} target="_blank" rel="noreferrer">Open in {current.provider==='youtube'?'YouTube':'Spotify'} ↗</a></div><div className="gym-spotify-frame"><iframe title={current.provider==='youtube'?'YouTube playlist player':'Spotify playlist player'} src={current.embedUrl} width="100%" height={playerHeight} frameBorder="0" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" referrerPolicy="strict-origin-when-cross-origin" loading="lazy"/></div></>}
  {!current&&activeTab==='music'&&<div className="gym-music-empty"><span>♫</span><b>Your music library starts here</b><small>Add a playlist link above to listen inside TAYU.</small></div>}
  {activeTab==='music'&&<p className="muted gym-music-note">Playlists are saved on this device. Public or unlisted playlists work best; private playlists and tracks that do not allow embedding may not play. Playback features are controlled by Spotify or YouTube.</p>}
 </div>
}
