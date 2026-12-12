import { useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { saveProfile } from '../store/authSlice';
import Avatar from '../components/Avatar';

// crop to a square and shrink so the photo stays small
function resize(file, size = 160) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const side = Math.min(img.width, img.height);
      canvas
        .getContext('2d')
        .drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, size, size);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL('image/jpeg', 0.85));
    };
    img.onerror = reject;
    img.src = url;
  });
}

export default function Profile() {
  const dispatch = useDispatch();
  const user = useSelector((s) => s.auth.user);
  const [name, setName] = useState(user.name);
  const [avatar, setAvatar] = useState(user.avatar || '');
  const [msg, setMsg] = useState({ text: '', ok: true });
  const [saving, setSaving] = useState(false);
  const fileRef = useRef(null);

  const pick = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setMsg({ text: 'Please choose an image file', ok: false });
      return;
    }
    setAvatar(await resize(file));
    setMsg({ text: '', ok: true });
  };

  const save = async () => {
    setSaving(true);
    const res = await dispatch(saveProfile({ name, avatar }));
    setMsg(
      saveProfile.fulfilled.match(res)
        ? { text: 'Profile saved ✓', ok: true }
        : { text: res.payload || 'Could not save', ok: false }
    );
    setSaving(false);
  };

  return (
    <div className="card">
      <h2 className="page-title">Your Profile</h2>
      <div className="profile-grid">
        <div className="profile-photo">
          <Avatar user={{ name, avatar }} size={120} />
          <input type="file" accept="image/*" ref={fileRef} onChange={pick} hidden />
          <div className="photo-actions">
            <button className="ghost" onClick={() => fileRef.current.click()}>Change photo</button>
            {avatar && <button className="ghost" onClick={() => setAvatar('')}>Remove</button>}
          </div>
        </div>

        <div>
          <label>Name</label>
          <input type="text" value={name} onChange={(e) => setName(e.target.value)} />

          <label>Email</label>
          <input type="text" value={user.email} disabled />

          {msg.text && <p className={msg.ok ? 'ok' : 'error'}>{msg.text}</p>}
          <button onClick={save} disabled={saving}>{saving ? 'Saving...' : 'Save changes'}</button>
        </div>
      </div>
    </div>
  );
}