import React, {useState} from "react";
import axios from "axios";

export default function PlaylistPanel({playlists, onRefresh, onPlayPlaylist}) {
  const [name, setName] = useState('');

  const create = async () => {
    if(!name) return alert('Enter playlist name');
    try {
      await axios.post('/api/playlists', { name });
      setName('');
      if(onRefresh) onRefresh();
    } catch(e){ console.error(e); alert('Create failed'); }
  };

  const play = (pl) => {
    if(onPlayPlaylist) onPlayPlaylist(pl);
  };

  return (
    <div style={{marginTop:12}}>
      <div style={{color:'var(--muted)', marginBottom:8}}>Playlists</div>
      <div style={{display:'flex', gap:8}}>
        <input value={name} onChange={e => setName(e.target.value)} placeholder="New playlist" style={{flex:1,padding:6,borderRadius:6,border:'1px solid rgba(255,255,255,0.06)',background:'transparent'}}/>
        <button className="small-btn" onClick={create}>Create</button>
      </div>
      <div style={{marginTop:8, display:'flex', flexDirection:'column', gap:8}}>
        {playlists.map(pl => (
          <div key={pl.id} style={{display:'flex', justifyContent:'space-between', alignItems:'center', background:'rgba(255,255,255,0.02)', padding:8, borderRadius:6}}>
            <div style={{fontWeight:600}}>{pl.name}</div>
            <div style={{display:'flex', gap:6}}>
              <button className="small-btn" onClick={()=>play(pl)}>Play</button>
              <button className="small-btn" onClick={async ()=>{ 
                try { await axios.delete(`/api/playlists/${pl.id}`); if(onRefresh) onRefresh(); } catch(e){ console.error(e); }
              }}>Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
