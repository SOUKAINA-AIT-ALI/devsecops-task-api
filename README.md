# API REST de gestion de tâches

Application Java 21 et Spring Boot avec Maven et une base H2 en mémoire.

## Prérequis

- JDK 21
- Docker Desktop, uniquement pour construire et lancer l'image Docker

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

L'API écoute alors sur `http://localhost:8080`. Laisse ce processus tourner et ouvre une autre fenêtre PowerShell pour envoyer les requêtes HTTP.

## Tester l'API sous PowerShell

Créer une tâche :

```powershell
$baseUrl = 'http://localhost:8080/api/tasks'
$createBody = @{
    title = 'Préparer le projet'
    description = 'Vérifier les endpoints REST'
    completed = $false
} | ConvertTo-Json
$createBodyUtf8 = [System.Text.Encoding]::UTF8.GetBytes($createBody)
$task = Invoke-RestMethod -Method Post -Uri $baseUrl -ContentType 'application/json' -Body $createBodyUtf8
$task
```

Lire la liste et une tâche par son identifiant :

```powershell
Invoke-RestMethod -Method Get -Uri $baseUrl
Invoke-RestMethod -Method Get -Uri "$baseUrl/$($task.id)"
```

Modifier puis supprimer la tâche :

```powershell
$updateBody = @{
    title = 'Projet vérifié'
    description = 'Les endpoints REST fonctionnent'
    completed = $true
} | ConvertTo-Json
$updateBodyUtf8 = [System.Text.Encoding]::UTF8.GetBytes($updateBody)
Invoke-RestMethod -Method Put -Uri "$baseUrl/$($task.id)" -ContentType 'application/json' -Body $updateBodyUtf8
Invoke-RestMethod -Method Delete -Uri "$baseUrl/$($task.id)"
```

Le titre doit contenir au moins un caractère non blanc. Les routes GET, PUT et DELETE avec un identifiant absent renvoient HTTP 404.

## Construire et lancer avec Docker sous PowerShell

Construire d'abord le JAR, puis l'image :

```powershell
$mavenRepo = Join-Path $PWD '.maven-repository'
.\mvnw.cmd "-Dmaven.repo.local=$mavenRepo" package
docker build -t task-api .
docker run --rm --name task-api -p 8081:8080 task-api
```

Le port 8081 est publié sur l'hôte et redirigé vers le port 8080 du conteneur. Dans une autre fenêtre PowerShell, définir `$baseUrl = 'http://localhost:8081/api/tasks'`, puis utiliser les commandes de test de l'API ci-dessus. `Ctrl+C` arrête le conteneur.

La base H2 est en mémoire : ses données sont réinitialisées à chaque redémarrage de l'application.
