'use client';
import { useEffect, useState } from 'react';

// Exemples illustratifs : marques et montants fictifs.
const ITEMS = [
  ['Paiement reçu', '45,00 €', 'pour 1 vidéo, Nomad Shoes'],
  ['Réponse reçue', 'Glowbar', 'est partante pour une vidéo test'],
  ['Contrat conclu', 'Klaro', '30 € par vidéo, 4 vidéos par mois'],
  ['Paiement reçu', '120,00 €', 'pour 4 vidéos, Taskwave'],
  ['Réponse reçue', 'Fitnook', 'veut voir un exemple de vidéo'],
  ['Paiement reçu', '18,40 €', 'pour 1 000 vues, Carafe'],
];
const WHEN = ['maintenant', 'il y a 12 min', 'il y a 1 h'];

export default function Notifs() {
  const [t, setT] = useState(2);
  useEffect(() => { const id = setInterval(() => setT(x => x + 1), 3600); return () => clearInterval(id); }, []);
  const shown = [0, 1, 2].map(k => ITEMS[(t - k) % ITEMS.length]);
  return (
    <div className="nphone" aria-label="Exemples de notifications, illustratifs">
      <div className="nphone-bar"><span>9:41</span><span className="nphone-dot" /></div>
      <div className="nphone-body">
        {shown.map((n, k) => (
          <div key={t - k} className={'notif' + (k === 0 ? ' new' : '')}>
            <div className="notif-ico">{n[0].startsWith('Paiement') ? '€' : '✉'}</div>
            <div style={{ flex: 1 }}>
              <div className="notif-top"><b>{n[0]}</b><span>{WHEN[k]}</span></div>
              <div><b>{n[1]}</b> {n[2]}</div>
            </div>
          </div>
        ))}
      </div>
      <div className="nphone-note">Exemples illustratifs : marques et montants fictifs.</div>
    </div>
  );
}
