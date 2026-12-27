# Partie 5 — Détection des secrets avec Gitleaks

## Scan de référence

Gitleaks a été exécuté dans Docker sur l’historique Git local avec la commande suivante :

```powershell
docker run --rm -v "${PWD}:/path:ro" -w /path zricethezav/gitleaks:latest git --redact /path
```

Résultat observé : 4 commits analysés, environ 52 Ko examinés et aucune fuite trouvée.

## Vérification avec une valeur fictive

Un fichier temporaire local `gitleaks-lab.txt` a contenu une valeur de test fictive. Le scan de fichiers avec `dir --verbose --redact` a détecté 1 finding :

- règle : `aws-access-token` ;
- fichier : `gitleaks-lab.txt` ;
- ligne : 1 ;
- valeur masquée par l’option `--redact`.

Le fichier temporaire a ensuite été supprimé. Le nouveau scan `dir --redact` a terminé sans fuite. La valeur de test n’a été ni commitée ni poussée.

## Intégration dans GitHub Actions

Le workflow `.github/workflows/ci.yml` contient un job Gitleaks distinct. Il récupère l’historique Git complet (`fetch-depth: 0`) et lance le scan Git avec la sortie masquée (`--redact`). L’image Docker est référencée par le digest observé lors du téléchargement. Le workflow conserve `contents: read`.

Le job est prêt localement. Son résultat hébergé devra être vérifié sur la pull request de cette branche.

## Gestion des secrets

Les secrets nécessaires à une future intégration doivent être stockés dans **Settings → Secrets and variables → Actions** et lus depuis le workflow avec une expression telle que `${{ secrets.NOM_DU_SECRET }}`. Ils ne doivent pas être écrits dans le code, le fichier YAML ou une image Docker. Toute clé réelle exposée doit être révoquée ou renouvelée.

Les nouvelles captures sont conservées dans `docs/scrin/`, un dossier ignoré par Git.
