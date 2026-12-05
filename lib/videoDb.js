'use client';
import { useEffect, useState, useCallback } from 'react';

// Les vidéos importées restent dans le navigateur (IndexedDB), rien n'est envoyé sur un serveur.
const open = () => new Promise((res, rej) => {
  const r = indexedDB.open('mq-videos', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('v');
  r.onsuccess = () => res(r.result);
  r.onerror = () => rej(r.error);
});
const run = async (mode, fn) => {
  const db = await open();
  return new Promise((res, rej) => {
    const tx = db.transaction('v', mode);
    const out = fn(tx.objectStore('v'));
    tx.oncomplete = () => res(out && out.result);
    tx.onerror = () => rej(tx.error);
  });
};
export const putVideo = (k, blob) => run('readwrite', s => s.put(blob, k));
export const getVideo = k => run('readonly', s => s.get(k));
export const delVideo = k => run('readwrite', s => s.delete(k));

// Retourne [url, importer(file), retirer(), erreur]
export function useVideo(key) {
  const [url, setUrl] = useState(null);
  const [err, setErr] = useState('');
  useEffect(() => {
    let u = null, dead = false;
    setUrl(null);
    getVideo(key).then(b => { if (b && !dead) { u = URL.createObjectURL(b); setUrl(u); } }).catch(() => {});
    return () => { dead = true; if (u) URL.revokeObjectURL(u); };
  }, [key]);
  const save = useCallback(async file => {
    setErr('');
    if (!file) return;
    if (!file.type.startsWith('video/')) { setErr('Ce fichier n’est pas une vidéo.'); return; }
    if (file.size > 300 * 1024 * 1024) { setErr('Vidéo trop lourde (300 Mo maximum).'); return; }
    try { await putVideo(key, file); setUrl(old => { if (old) URL.revokeObjectURL(old); return URL.createObjectURL(file); }); }
    catch (_) { setErr('Impossible d’enregistrer la vidéo dans ce navigateur.'); }
  }, [key]);
  const remove = useCallback(async () => { try { await delVideo(key); } catch (_) {} setUrl(old => { if (old) URL.revokeObjectURL(old); return null; }); }, [key]);
  return [url, save, remove, err];
}
