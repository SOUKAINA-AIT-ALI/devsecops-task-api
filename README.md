# API REST de gestion de tâches

Application Java 21 et Spring Boot avec Maven et une base H2 en mémoire.

## Prérequis

- JDK 21
- Docker Desktop, pour lancer Keycloak en local et construire l'image Docker
- Node.js et npm, pour lancer l'interface React

Le Maven Wrapper (`mvnw.cmd`) télécharge Maven lors de sa première exécution. Maven télécharge aussi les dépendances nécessaires.

## Construire et tester sous Windows PowerShell

Depuis la racine du projet :

```powershell
java -version
$mavenRepo = Join-Path $PWD '.maven-repository'
.\mvnw.cmd "-Dmaven.repo.local=$mavenRepo" test
```

Pour produire le JAR exécutable :

```powershell
$mavenRepo = Join-Path $PWD '.maven-repository'
.\mvnw.cmd "-Dmaven.repo.local=$mavenRepo" package
java -jar .\target\task-api-0.0.1-SNAPSHOT.jar
```

## Authentification Keycloak en local

Depuis la racine du projet, démarre Keycloak. Le realm `taskflow` et les clients OIDC sont importés automatiquement :

```powershell
docker compose up -d keycloak
```

Keycloak est disponible sur `http://localhost:8180` (console admin : `http://localhost:8180/admin/`). Pour ce démarrage local uniquement, l'administrateur par défaut est `admin` / `change-me-local-only`. Le realm permet l'inscription locale et utilise le flux Authorization Code avec PKCE `S256`; ne réutilise pas cette configuration de développement en production.

La vérification d'e-mail est désactivée dans ce realm de démonstration car aucun serveur SMTP n'est configuré. L'API n'associe un ancien compte à une identité Keycloak que si le jeton déclare `email_verified=true`; en production, active la vérification et configure un serveur SMTP.

Dans une fenêtre PowerShell, démarre l'API :

```powershell
.\mvnw.cmd spring-boot:run
```

Dans une autre fenêtre, lance le frontend :

```powershell
Set-Location frontend
npm install
npm run dev
```

Ouvre `http://localhost:5173/register` pour créer un compte dans Keycloak, puis connecte-toi depuis `http://localhost:5173/login`. Le navigateur conserve les jetons OIDC en mémoire; les appels à l'API incluent automatiquement le jeton d'accès renouvelé. L'API valide la signature avec les clés publiques Keycloak ainsi que l'émetteur et l'audience `task-api`.

Pour un autre serveur ou realm, configure `KEYCLOAK_ISSUER_URI`, `KEYCLOAK_JWK_SET_URI` et `KEYCLOAK_API_AUDIENCE` pour l'API, et `VITE_KEYCLOAK_URL`, `VITE_KEYCLOAK_REALM` et `VITE_KEYCLOAK_CLIENT_ID` pour le frontend. Le fichier `frontend/.env.example` donne les valeurs locales par défaut.

Les endpoints `/api/tasks/**` et `/api/auth/me` requièrent un bearer token Keycloak valide. Les comptes API sont associés au `sub` Keycloak; les tâches restent isolées par utilisateur.

## Tester les opérations de tâches

Après connexion dans l'interface, tu peux créer, consulter, modifier et supprimer des tâches depuis le dashboard ou la liste des tâches. Pour exécuter les tests d'intégration automatisés, utilise :

```powershell
.\mvnw.cmd test
```

Le titre doit contenir au moins un caractère non blanc. Les routes GET, PUT et DELETE avec un identifiant absent renvoient HTTP 404.

## Construire et lancer avec Docker sous PowerShell

Construire d'abord le JAR, puis l'image :

```powershell
$mavenRepo = Join-Path $PWD '.maven-repository'
.\mvnw.cmd "-Dmaven.repo.local=$mavenRepo" package
docker build -t task-api .
docker run --rm --name task-api -p 8082:8080 -e KEYCLOAK_ISSUER_URI=http://localhost:8180/realms/taskflow -e KEYCLOAK_JWK_SET_URI=http://host.docker.internal:8180/realms/taskflow/protocol/openid-connect/certs task-api
```

Le port 8082 est publié sur l'hôte et redirigé vers le port 8080 du conteneur. Ce lancement suppose que Keycloak tourne sur l'hôte au port 8180. `Ctrl+C` arrête le conteneur.

La base H2 est en mémoire : ses données sont réinitialisées à chaque redémarrage de l'application.
