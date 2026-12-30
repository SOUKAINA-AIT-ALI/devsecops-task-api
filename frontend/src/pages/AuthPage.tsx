import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { CheckSquare, ShieldCheck } from 'lucide-react'
import { useAuth } from '../auth/AuthContext'

export default function AuthPage({ mode }: { mode: 'login' | 'register' }) {
  const isRegister = mode === 'register'; const { user, login, register } = useAuth(); const navigate = useNavigate()
  const [error, setError] = useState(''); const [busy, setBusy] = useState(false)
  if (user) return <Navigate to="/dashboard" replace />
  async function submit() { setError(''); setBusy(true); try { if (isRegister) await register(); else await login(); navigate('/dashboard', { replace: true }) } catch { setError('Impossible de contacter Keycloak. Vérifiez que le serveur d’authentification est disponible.'); setBusy(false) } }
  return <main className="auth-shell"><section className="auth-card"><div className="auth-brand"><span className="brand-icon"><CheckSquare size={23}/></span><span>Task<span className="brand-accent">Flow</span></span></div><div className="auth-intro"><span className="auth-shield"><ShieldCheck size={22}/></span><p className="eyebrow">ESPACE SÉCURISÉ</p><h1>{isRegister ? 'Créer votre compte' : 'Bon retour !'}</h1><p>{isRegister ? 'Créez votre espace personnel et organisez vos tâches.' : 'Connectez-vous pour accéder à votre espace de travail.'}</p></div><div className="auth-form">{error && <p className="auth-error" role="alert">{error}</p>}<button className="auth-submit" onClick={() => void submit()} disabled={busy}>{busy ? 'Veuillez patienter…' : isRegister ? 'Créer mon compte avec Keycloak' : 'Se connecter avec Keycloak'}</button></div><p className="auth-switch">{isRegister ? 'Vous avez déjà un compte ? ' : 'Pas encore de compte ? '}<Link to={isRegister?'/login':'/register'}>{isRegister?'Se connecter':'Créer un compte'}</Link></p><p className="auth-footnote"><ShieldCheck size={14}/> Authentification OIDC sécurisée par Keycloak</p></section></main>
}
