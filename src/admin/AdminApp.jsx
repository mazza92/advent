import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import Login from './Login';
import DayList from './DayList';
import DayEditor from './DayEditor';
import './admin.css';

function useAdminRoute() {
  const parse = () => {
    const m = window.location.hash.match(/^#\/admin\/(\d{1,2})/);
    const day = m ? Number(m[1]) : null;
    return day >= 1 && day <= 25 ? day : null;
  };
  const [day, setDay] = useState(parse);
  useEffect(() => {
    const onChange = () => setDay(parse());
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return day;
}

export default function AdminApp() {
  const [session, setSession] = useState(undefined);
  const [isAdmin, setIsAdmin] = useState(null);
  const [rows, setRows] = useState(null);
  const [serverDay, setServerDay] = useState(null);
  const [error, setError] = useState('');
  const editingDay = useAdminRoute();

  useEffect(() => {
    document.title = 'Admin — Winter Wonderland';
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!session) {
      setIsAdmin(null);
      return;
    }
    supabase.rpc('advent_is_admin').then(({ data, error: e }) => setIsAdmin(e ? false : !!data));
  }, [session]);

  const loadRows = useCallback(async () => {
    setError('');
    const [{ data, error: e }, { data: d }] = await Promise.all([
      supabase.from('advent_surprises').select('*').order('day'),
      supabase.rpc('advent_unlocked_day'),
    ]);
    if (e) setError(e.message);
    else setRows(data || []);
    setServerDay(typeof d === 'number' ? d : null);
  }, []);

  useEffect(() => {
    if (isAdmin) loadRows();
  }, [isAdmin, loadRows]);

  const signOut = () => supabase.auth.signOut();

  let content;
  if (session === undefined || (session && isAdmin === null)) {
    content = <p className="adm-center">Chargement…</p>;
  } else if (!session) {
    content = <Login />;
  } else if (!isAdmin) {
    content = (
      <div className="adm-card adm-center">
        <h2>Accès en attente</h2>
        <p>
          Tu es connecté avec <strong>{session.user.email}</strong>, mais ce compte n'a pas encore les droits
          d'administration du calendrier.
        </p>
        <p className="adm-muted">Demande à Claude d'activer ce compte, puis recharge la page.</p>
        <button type="button" className="adm-btn adm-btn--ghost" onClick={signOut}>
          Se déconnecter
        </button>
      </div>
    );
  } else if (!rows) {
    content = error ? <p className="adm-error">{error}</p> : <p className="adm-center">Chargement des surprises…</p>;
  } else if (editingDay) {
    content = (
      <DayEditor
        key={editingDay}
        day={editingDay}
        row={rows.find((r) => r.day === editingDay)}
        serverDay={serverDay}
        onSaved={loadRows}
      />
    );
  } else {
    content = <DayList rows={rows} serverDay={serverDay} />;
  }

  return (
    <div className="adm">
      <header className="adm-top">
        {editingDay ? (
          <a className="adm-top__back" href="#/admin">
            ‹ Les 25 jours
          </a>
        ) : (
          <a className="adm-top__back" href="#/">
            ‹ Calendrier
          </a>
        )}
        <span className="adm-top__title">❄️ Admin</span>
        {session && (
          <button type="button" className="adm-top__out" onClick={signOut}>
            Déconnexion
          </button>
        )}
      </header>
      <main className="adm-main">{content}</main>
    </div>
  );
}
