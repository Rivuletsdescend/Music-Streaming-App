import React, {useState} from "react";
import axios from "axios";

export default function UploadCard({onUploaded}) {
  const [file, setFile] = useState(null);
  const [coverFile, setCoverFile] = useState(null);
  const [title, setTitle] = useState('');
  const [loading, setLoading] = useState(false);

  // optional preview for the uploaded cover (uses existing cover if user chooses one)
  // Dev note: there is a test cover available from our earlier upload; transform path to URL on server side.
  // If your backend serves covers via /api/cover/{filename}, you can use that URL.
  const testCoverUrl = '/api/cover/5ebbe9d5-9885-46a9-ac59-8c3a3b9512b0.png';

  const submit = async (e) => {
    e.preventDefault();
    if (!file) return alert('Choose an audio file');

    // set title default to filename (without extension) if empty
    const effectiveTitle = title || file.name.replace(/\.[^.]+$/, '');

    const fd = new FormData();
    fd.append('file', file);
    fd.append('title', effectiveTitle);

    // attach cover only if user picked one
    if (coverFile) fd.append('cover', coverFile);

    try {
      setLoading(true);
      await axios.post('/api/songs/upload', fd, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setFile(null);
      setCoverFile(null);
      setTitle('');
      if (onUploaded) onUploaded();
      alert('Uploaded');
    } catch (err) {
      console.error(err);
      alert('Upload failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="upload-card">
      <strong>Upload (Admin)</strong>
      <form onSubmit={submit}>
        <input
          type="file"
          accept="audio/*"
          onChange={e => setFile(e.target.files[0] || null)}
        />

        <input
          type="file"
          accept="image/*"
          onChange={e => setCoverFile(e.target.files[0] || null)}
        />

        <input
          placeholder="Title (optional)"
          value={title}
          onChange={e => setTitle(e.target.value)}
        />

        <button className="small-btn" type="submit" disabled={loading}>
          {loading ? 'Uploading...' : 'Upload MP3'}
        </button>
      </form>

      <div style={{color:'var(--muted)', fontSize:12, marginTop:8}}>
        Files are saved server-side to C:/music_files
      </div>

      <div style={{marginTop:10, display:'flex', gap:8, alignItems:'center'}}>
        <div style={{fontSize:12, color:'var(--muted)'}}>Cover preview:</div>
        {/* show selected cover preview first, otherwise show test cover from server */}
        {coverFile ? (
          <img
            alt="cover-preview"
            src={URL.createObjectURL(coverFile)}
            style={{width:48, height:48, borderRadius:6, objectFit:'cover'}}
          />
        ) : (
          // testCoverUrl assumes your backend exposes /api/cover/{filename}
          <img
            alt="test-cover"
            src={testCoverUrl}
            style={{width:48, height:48, borderRadius:6, objectFit:'cover', opacity:0.95}}
            onError={(e) => { e.currentTarget.style.display = 'none'; }}
          />
        )}
      </div>
    </div>
  );
}
