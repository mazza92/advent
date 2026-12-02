import { useState } from 'react';
import { supabase } from '../lib/supabase';

export default function Login() {
  const [mode, setMode] = useState('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    if (mode === 'signin') {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        setMsg({
          type: 'error',
          text: /confirm/i.test(error.message)
            ? 'Compte pas encore activé : demande à Claude de l’activer.'
            : 'Email ou mot de passe incorrect.',
        });
      }
    } else {
      const { data, error } = await supabase.auth.signUp({ email, password });
      if (error) setMsg({ type: 'error', text: error.message });
      else if (!data.session)
        setMsg({
          type: 'ok',
          text: 'Compte créé ✔ Demande maintenant à Claude de l’activer (inutile de cliquer sur le lien reçu par email), puis connecte-toi.',
        });
    }
    setBusy(false);
  };

  return (
    <form className="adm-card adm-login" onSubmit={submit}>
      <h2>{mode === 'signin' ? 'Connexion' : 'Créer mon compte admin'}</h2>
      <label className="adm-field">
        <span>Email</span>
        <input type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
      </label>
      <label className="adm-field">
        <span>Mot de passe</span>
        <input
          type="password"
          autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
          minLength={8}
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </label>
      {msg && <p className={msg.type === 'error' ? 'adm-error' : 'adm-ok'}>{msg.text}</p>}
      <button type="submit" className="adm-btn" disabled={busy}>
        {busy ? '…' : mode === 'signin' ? 'Se connecter' : 'Créer le compte'}
      </button>
      <button
        type="button"
        className="adm-link"
        onClick={() => {
          setMode(mode === 'signin' ? 'signup' : 'signin');
          setMsg(null);
        }}
      >
        {mode === 'signin' ? 'Première fois ? Créer mon compte' : 'J’ai déjà un compte'}
      </button>
    </form>
  );
}
