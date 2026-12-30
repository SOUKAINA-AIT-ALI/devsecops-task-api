import { Activity, Fingerprint, KeyRound, LockKeyhole, ShieldCheck, ShieldAlert } from 'lucide-react'
import { useAuth } from '../auth/AuthContext'

export default function Security() {
  const { user } = useAuth()
  return <div className="page-content"><section className="welcome-section"><div><p className="eyebrow">PROTECTION DU COMPTE</p><h1>Centre de sécurité</h1><p className="welcome-subtitle">Vue d’ensemble des mécanismes de sécurité configurés dans TaskFlow.</p></div></section>
    <section className="security-grid">
      <article className="security-card"><span className="security-icon"><ShieldCheck/></span><div><strong>API protégée</strong><p>Les routes de gestion des tâches exigent un jeton Bearer valide.</p><small>Protection côté serveur</small></div></article>
      <article className="security-card"><span className="security-icon"><KeyRound/></span><div><strong>Mots de passe</strong><p>Les mots de passe sont hachés avec BCrypt (facteur de coût 12).</p><small>Jamais stockés en clair</small></div></article>
      <article className="security-card"><span className="security-icon"><Fingerprint/></span><div><strong>Session JWT</strong><p>Jeton signé avec expiration configurable (60 minutes par défaut).</p><small>Authentification sans session serveur</small></div></article>
      <article className="security-card"><span className="security-icon"><LockKeyhole/></span><div><strong>Isolation des données</strong><p>Chaque tâche est associée à son propriétaire ; les accès inter-comptes sont refusés.</p><small>Contrôle d’accès par utilisateur</small></div></article>
    </section>
    <section className="tasks-section security-audit"><div className="section-heading"><div><h2>Contrôles DevSecOps</h2><p>Les outils d’analyse du dépôt sont exécutés dans le pipeline CI/CD.</p></div></div>
      <div className="audit-row"><Activity/><div><strong>Pipeline CI/CD</strong><p>Consultez le dernier workflow GitHub Actions pour connaître le résultat réel des contrôles.</p></div><span className="audit-pending">À vérifier dans Actions</span></div>
      <div className="audit-row"><ShieldAlert/><div><strong>SAST · SCA · Secrets · SBOM</strong><p>Semgrep, Trivy, Gitleaks et Syft ne sont pas interrogés en temps réel par cette interface.</p></div><span className="audit-pending">Rapports externes</span></div>
      <p className="security-note">Compte connecté : {user?.email}. Pour la production, définissez APP_JWT_SECRET avec une valeur aléatoire forte et utilisez HTTPS.</p>
    </section></div>
}
