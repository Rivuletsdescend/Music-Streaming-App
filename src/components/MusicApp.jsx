import React, { useEffect, useState, useRef } from 'react';
import axios from 'axios';

// TEST UPLOAD PATH (from chat environment - dev only)
const TEST_UPLOAD_PATH = '/mnt/data/5ebbe9d5-9885-46a9-ac59-8c3a3b9512b0.png';

// Placeholder in public folder
const PERSON_PLACEHOLDER = '/person-placeholder.png';

/**
 * CoverImage component:
 * - Tries coverUrl first.
 * - If that fails and artistImageUrl exists, tries artistImageUrl.
 * - Otherwise falls back to PERSON_PLACEHOLDER.
 */
function CoverImage({ coverUrl, artistImageUrl, alt, style }) {
  const placeholder = PERSON_PLACEHOLDER;
  const initial = coverUrl || artistImageUrl || placeholder || TEST_UPLOAD_PATH;
  const [src, setSrc] = useState(initial);

  // update when props change (new song)
  useEffect(() => {
    setSrc(coverUrl || artistImageUrl || placeholder || TEST_UPLOAD_PATH);
  }, [coverUrl, artistImageUrl]);

  const handleError = () => {
    // If we were using coverUrl and artistImageUrl exists, try it next
    if (src && coverUrl && src.includes(coverUrl) && artistImageUrl) {
      setSrc(artistImageUrl);
      return;
    }

    // If we were using artistImageUrl and it failed or cover wasn't available, fallback to placeholder
    if (src !== placeholder) {
      setSrc(placeholder);
    }
  };

  return <img src={src} alt={alt} style={style} onError={handleError} />;
}

export default function MusicApp() {
  const [songs, setSongs] = useState([]);
  const [current, setCurrent] = useState(null); // song object
  const [playing, setPlaying] = useState(false);

  useEffect(() => { fetchSongs(); }, []);

  async function fetchSongs() {
    try {
      const res = await axios.get('/api/songs');
      setSongs(res.data || []);
      if (!current && res.data && res.data.length) setCurrent(res.data[0]);
    } catch (e) {
      console.error('fetchSongs', e);
    }
  }

  function playSong(song) {
    setCurrent(song);
    setPlaying(true);
  }

  return (
    <div style={{display:'flex', height:'100vh', background:'#0f0f0f', color:'#ddd'}}>
      <aside style={{width:300, padding:16, borderRight:'1px solid rgba(255,255,255,0.03)'}}>
        <h3 style={{marginTop:0}}>Library</h3>
        <div style={{display:'flex', flexDirection:'column', gap:12}}>
          {songs.map(s => (
            <div key={s.id} style={{display:'flex', alignItems:'center', gap:12, background:'#111', padding:8, borderRadius:8}}>
              <CoverImage
                coverUrl={s.coverUrl}
                artistImageUrl={s.artistImageUrl}
                alt={s.title}
                style={{width:56,height:56,objectFit:'cover',borderRadius:6}}
              />
              <div style={{flex:1}}>
                <div style={{fontWeight:700}}>{s.title}</div>
                <div style={{fontSize:12, color:'#aaa'}}>{s.artistName}</div>
              </div>
              <button onClick={() => playSong(s)} style={{background:'#11b84a',border:'none',color:'#031',padding:'8px 12px',borderRadius:8}}>Play</button>
            </div>
          ))}
        </div>

        <div style={{marginTop:24}}>
          <h4 style={{marginBottom:8}}>Upload (Admin)</h4>
          <div id="upload-container"></div>
          <div style={{fontSize:12,color:'#999',marginTop:12}}>Files are saved server-side to C:/music_files</div>
        </div>
      </aside>

      <main style={{flex:1, padding:24}}>
        <h2>Now Playing</h2>
        {current ? (
          <Player song={current} playing={playing} onToggle={() => setPlaying(p => !p)} />
        ) : (
          <div style={{color:'#777'}}>No song selected</div>
        )}
      </main>
    </div>
  );
}

function Player({ song, playing, onToggle }) {
  const audioRef = useRef(null);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    if (!audioRef.current) return;
    if (playing) audioRef.current.play().catch(e => console.warn(e));
    else audioRef.current.pause();
  }, [playing, song]);

  function onLoadedMeta(e) {
    setDuration(Math.floor(e.target.duration));
  }
  function onTimeUpdate(e) {
    setTime(Math.floor(e.target.currentTime));
  }

  return (
    <div style={{background:'#0b0b0b', padding:20, borderRadius:10, boxShadow:'0 8px 30px rgba(0,0,0,0.6)'}}>
      <div style={{display:'flex', gap:16, alignItems:'center'}}>
        <CoverImage
          coverUrl={song.coverUrl}
          artistImageUrl={song.artistImageUrl}
          alt={song.title}
          style={{width:120,height:120,objectFit:'cover',borderRadius:8}}
        />
        <div style={{flex:1}}>
          <div style={{fontSize:18, fontWeight:700}}>{song.title}</div>
          <div style={{color:'#999'}}>{song.artistName}</div>

          <div style={{marginTop:12, display:'flex', alignItems:'center', gap:12}}>
            <button onClick={onToggle} style={{width:56,height:56,borderRadius:28, background:'#11b84a', border:'none'}}>
              {playing ? '||' : '▶'}
            </button>

            <div style={{flex:1}}>
              <input
                type="range"
                min={0}
                max={duration}
                value={time}
                onChange={e => { if(audioRef.current) audioRef.current.currentTime = Number(e.target.value); }}
                style={{width:'100%'}}
              />
              <div style={{display:'flex', justifyContent:'space-between', fontSize:12, color:'#999'}}>
                <div>{formatTime(time)}</div>
                <div>{formatTime(duration)}</div>
              </div>
            </div>

          </div>

        </div>
      </div>

      {/* hidden audio element */}
      <audio
        ref={audioRef}
        src={song.streamUrl}
        onLoadedMetadata={onLoadedMeta}
        onTimeUpdate={onTimeUpdate}
        preload="metadata"
      />
    </div>
  );
}

function formatTime(sec){
  if (!sec && sec !== 0) return '--:--';
  const m = Math.floor(sec/60).toString().padStart(2,'0');
  const s = Math.floor(sec%60).toString().padStart(2,'0');
  return `${m}:${s}`;
}
