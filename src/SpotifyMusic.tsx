import {useEffect,useState} from 'react';

type Playlist={id:string;name:string;images:{url:string}[];tracks:{total:number};uri:string};
type Token={access_token:string;refresh_token?:string;expires_at:number};
const TOKEN_KEY='tayu-spotify-token';
const SELECTED_KEY='tayu-spotify-selected';
const redirectUri=()=>window.location.origin+window.location.pathname;
function randomString(length:number){const chars='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-._~';const bytes=crypto.getRandomValues(new Uint8Array(length));return Array.from(bytes,b=>chars[b%chars.length]).join('')}
async function challengeFor(verifier:string){const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(verifier));return btoa(String.fromCharCode(...new Uint8Array(digest))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
function readToken():Token|null{try{return JSON.parse(localStorage.getItem(TOKEN_KEY)||'null')}catch{return null}}
export default function SpotifyMusic({activeTab}:{activeTab:'workout'|'music'}){
 const clientId=(import.meta.env.VITE_SPOTIFY_CLIENT_ID as string|undefined)||'';
 const [token,setToken]=useState<Token|null>(readToken);
 const [playlists,setPlaylists]=useState<Playlist[]>([]);
 const [selected,setSelected]=useState(()=>{try{return localStorage.getItem(SELECTED_KEY)||''}catch{return ''}});
 const [loading,setLoading]=useState(false);
 const [error,setError]=useState('');
 const [account,setAccount]=useState('');
 const [loaded,setLoaded]=useState(false);
 const selectedPlaylist=playlists.find(p=>p.id===selected);
 const playerSrc=selected?'https://open.spotify.com/embed/playlist/'+selected+'?utm_source=generator&theme=0':'';
 const persistToken=(next:Token|null)=>{setToken(next);try{if(next)localStorage.setItem(TOKEN_KEY,JSON.stringify(next));else localStorage.removeItem(TOKEN_KEY)}catch{}};
 const refreshAccess=async(current:Token)=>{if(!current.refresh_token)throw new Error('Please reconnect Spotify.');const body=new URLSearchParams({grant_type:'refresh_token',refresh_token:current.refresh_token,client_id:clientId});const response=await fetch('https://accounts.spotify.com/api/token',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body});const data=await response.json();if(!response.ok)throw new Error(data.error_description||'Spotify session expired. Please reconnect.');const next={access_token:data.access_token,refresh_token:data.refresh_token||current.refresh_token,expires_at:Date.now()+(data.expires_in||3600)*1000};persistToken(next);return next};
 const getAccess=async()=>{if(!token)throw new Error('Connect your Spotify account first.');return token.expires_at>Date.now()+60000?token.access_token:(await refreshAccess(token)).access_token};
 const loadPlaylists=async()=>{if(!token)return;setLoading(true);setError('');try{const access=await getAccess();const playlistResponse=await fetch('https://api.spotify.com/v1/me/playlists?limit=50',{headers:{Authorization:'Bearer '+access}});if(playlistResponse.status===401)throw new Error('Spotify session expired. Disconnect and connect again.');const data=await playlistResponse.json();if(!playlistResponse.ok)throw new Error(data.error?.message||'Could not load your Spotify playlists.');setAccount('Spotify');setPlaylists(data.items||[]);if(!selected&&data.items?.[0]){setSelected(data.items[0].id);localStorage.setItem(SELECTED_KEY,data.items[0].id)}setLoaded(true)}catch(e){setError(e instanceof Error?e.message:'Could not load Spotify playlists.')}finally{setLoading(false)}};
 useEffect(()=>{let cancelled=false;const finish=async()=>{const params=new URLSearchParams(window.location.search);const code=params.get('code');const returnedState=params.get('state');const oauthError=params.get('error');if(!code&&!oauthError)return;if(oauthError){window.history.replaceState({},document.title,window.location.pathname);setError('Spotify connection was cancelled.');return}if(!code)return;window.history.replaceState({},document.title,window.location.pathname);const expected=sessionStorage.getItem('tayu-spotify-state');const verifier=sessionStorage.getItem('tayu-spotify-verifier');sessionStorage.removeItem('tayu-spotify-state');sessionStorage.removeItem('tayu-spotify-verifier');if(!expected||returnedState!==expected||!verifier){setError('Spotify security check failed. Please connect again.');return}setLoading(true);try{const body=new URLSearchParams({client_id:clientId,grant_type:'authorization_code',code,redirect_uri:redirectUri(),code_verifier:verifier});const response=await fetch('https://accounts.spotify.com/api/token',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body});const data=await response.json();if(!response.ok)throw new Error(data.error_description||'Spotify sign-in failed.');const next={access_token:data.access_token,refresh_token:data.refresh_token,expires_at:Date.now()+(data.expires_in||3600)*1000};if(!cancelled){persistToken(next);setLoaded(false)}}catch(e){if(!cancelled)setError(e instanceof Error?e.message:'Spotify sign-in failed.')}finally{if(!cancelled)setLoading(false)}};finish();return()=>{cancelled=true}},[]);
 useEffect(()=>{if(token&&!loaded&&!loading)loadPlaylists()},[token,loaded]);
 const connect=async()=>{if(!clientId){setError('TAYU needs its Spotify Client ID configured before users can connect.');return}setError('');const verifier=randomString(64);const state=randomString(32);sessionStorage.setItem('tayu-spotify-verifier',verifier);sessionStorage.setItem('tayu-spotify-state',state);const challenge=await challengeFor(verifier);const params=new URLSearchParams({client_id:clientId,response_type:'code',redirect_uri:redirectUri(),code_challenge_method:'S256',code_challenge:challenge,state,scope:'playlist-read-private playlist-read-collaborative'});window.location.assign('https://accounts.spotify.com/authorize?'+params.toString())};
 const disconnect=()=>{persistToken(null);setPlaylists([]);setAccount('');setLoaded(false);setSelected('');try{localStorage.removeItem(SELECTED_KEY)}catch{}};
 const choose=(id:string)=>{setSelected(id);try{localStorage.setItem(SELECTED_KEY,id)}catch{}};
 return <div className={'gym-music-panel '+(activeTab==='workout'?'gym-music-compact':'')}>
  {activeTab==='music'&&<><div><small className="overline">YOUR WORKOUT SOUNDTRACK</small><h3>Music for your session.</h3><p className="muted">Connect Spotify to browse your own playlists and play them inside TAYU.</p></div>
   {!token?<button type="button" className="primary wide" onClick={connect}>♫ Connect Spotify account</button>:<div className="gym-spotify-account"><span>Connected to <b>{account||'Spotify'}</b></span><button type="button" className="soft" onClick={disconnect}>Disconnect</button></div>}
   {token&&<><div className="gym-spotify-playlists"><label className="planner-label" htmlFor="tayu-spotify-playlist">Your playlists</label>{playlists.length? <select id="tayu-spotify-playlist" className="planner-field" value={selected} onChange={e=>choose(e.target.value)}>{playlists.map(p=><option key={p.id} value={p.id}>{p.name} · {p.tracks?.total??0} tracks</option>)}</select>:<button type="button" className="soft" onClick={loadPlaylists} disabled={loading}>Refresh playlists</button>}</div>{selectedPlaylist&&<p className="muted">Selected: {selectedPlaylist.name}</p>}</>}
   {loading&&<p className="muted">Connecting to Spotify and loading your playlists…</p>}
   {error&&<p role="alert" className="gym-music-error">{error}</p>}
  </>}
  {activeTab==='workout'&&<div className="gym-spotify-mini"><span>♫ {selectedPlaylist?.name||(selected?'Your Spotify playlist':'Workout soundtrack')}</span><small>{selected?'Your music player stays here while you train.':'Open Music to connect Spotify and choose a playlist.'}</small></div>}
  {selected&&<div className="gym-spotify-frame"><iframe title="Spotify playlist player" src={playerSrc} width="100%" height={activeTab==='workout'?152:352} frameBorder="0" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="eager"/></div>}
  {activeTab==='music'&&!token&&<p className="muted gym-music-note">Your Spotify account is connected securely with Spotify's PKCE sign-in. TAYU does not ask for your Spotify password.</p>}
  {activeTab==='music'&&token&&<p className="muted gym-music-note">The embedded Spotify player stays mounted when you switch to Workout. Tap Play once if your browser blocks autoplay. Playback and some features depend on your Spotify plan and Spotify's availability.</p>}
 </div>
}
