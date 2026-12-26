# Partie 2 — Analyse des menaces

## 1. But et périmètre

Cette analyse applique une démarche de modélisation des menaces à l’application REST de gestion de tâches et à sa chaîne de construction. Elle suit STRIDE, comme proposé dans le sujet.

L’application de la Partie 1 existe et a été testée. Au moment de cette analyse, le dépôt GitHub et le pipeline GitHub Actions ne sont pas configurés. Ils figurent donc dans le schéma comme des étapes futures à sécuriser, pas comme des composants déjà en service. Aucun outil de sécurité n’est configuré dans cette partie.

## 2. Flux de développement et de livraison

Le flux ci-dessous sépare les éléments existants des étapes futures. Le développeur construit actuellement le JAR avec le Maven Wrapper, puis l’image Docker. Maven et Docker récupèrent des composants depuis des registres externes.

```mermaid
flowchart LR
    subgraph Local[Poste du développeur]
        Dev[Développeur]
        Code[Code source et tests]
        Wrapper[Maven Wrapper]
        Build[Construction Maven]
        Jar[JAR de l’API]
        DockerBuild[Construction Docker]
    end

    subgraph Future[Étapes futures du projet]
        GitHub[Dépôt GitHub]
        Actions[GitHub Actions]
    end

    subgraph ThirdParty[Services tiers]
        MavenCentral[Maven Central et distribution Maven]
        DockerHub[Registre Docker Hub]
    end

    subgraph Runtime[Exécution locale]
        Image[Image task-api]
        API[API REST]
        H2[(Base H2 en mémoire)]
        Client[Client PowerShell ou Postman]
    end

    Dev --> Code
    Code --> Wrapper
    Wrapper --> Build
    Build -->|dépendances| MavenCentral
    Build --> Jar
    Jar --> DockerBuild
    DockerBuild -->|image de base eclipse-temurin:21-jre| DockerHub
    DockerBuild --> Image
    Image --> API
    API --> H2
    Client -->|HTTP et JSON| API
    Code -. futur : push et revue .-> GitHub
    GitHub -. futur : déclenchement CI .-> Actions
    Actions -. futur : construction et tests .-> Build
```

## 3. Actifs à protéger

| Actif | Importance | Pourquoi le protéger |
|---|---|---|
| Code source et historique Git | Élevée | Une modification non approuvée peut introduire un défaut ou un comportement malveillant. |
| `pom.xml`, Maven Wrapper et dépendances | Élevée | Ils déterminent les composants et outils exécutés lors de la construction. |
| Poste et environnement de construction | Élevée | Un poste compromis peut modifier le code ou les artefacts avant leur livraison. |
| JAR de l’application | Élevée | C’est l’artefact exécutable construit à partir du code. |
| Dockerfile, image de base et image `task-api` | Élevée | Ils déterminent le contenu et le comportement du conteneur livré. |
| Données des tâches | Moyenne | Les titres et descriptions peuvent contenir des informations métier ou personnelles si l’API est réutilisée. |
| Configuration et éventuels secrets futurs | Élevée | Un secret divulgué peut donner accès à un dépôt, un registre ou un service. Aucun secret applicatif n’est requis par la version actuelle. |
| Dépôt et futur pipeline GitHub Actions | Élevée | Une modification du workflow ou de ses permissions peut affecter les constructions et les artefacts. |

## 4. Frontières de confiance

| Frontière | Passage | Risque associé |
|---|---|---|
| Poste du développeur vers le futur dépôt GitHub | Push du code, des tests et du Dockerfile | Compte compromis, modification non relue ou fichier sensible ajouté au dépôt. |
| Dépôt GitHub vers le futur pipeline | Événements de push et de Pull Request | Exécution de code non fiable avec des permissions trop larges. |
| Maven Wrapper vers les services Maven | Téléchargement de Maven et des dépendances | Distribution ou dépendance altérée, indisponible ou vulnérable. |
| Construction Docker vers Docker Hub | Téléchargement de l’image `eclipse-temurin:21-jre` | Image de base modifiée ou version de tag remplacée. |
| Client vers API | Requêtes HTTP contenant du JSON | Données invalides, requêtes excessives ou accès non autorisé si l’API est exposée. |
| API vers H2 | Lecture et écriture des tâches | Altération ou perte des données. H2 est actuellement en mémoire et les données disparaissent au redémarrage. |

## 5. Surfaces d’attaque

- **API REST** : corps JSON de `POST` et `PUT`, identifiants dans les URL, appels de lecture, modification et suppression.
- **Dépendances** : dépendances directes et transitives déclarées ou résolues par Maven.
- **Maven Wrapper** : scripts `mvnw` et `mvnw.cmd`, fichier `maven-wrapper.properties` et distribution téléchargée.
- **Code et dépôt** : commits, branches, Pull Requests et configuration du futur workflow.
- **Construction et artefacts** : environnement Java/Maven, JAR produit, Dockerfile et image finale.
- **Services externes** : Maven Central, distribution Maven et registre d’images Docker.
- **Futur pipeline** : actions tierces, permissions du token, secrets et gestion des artefacts.

## 6. Menaces STRIDE

STRIDE classe les menaces selon six familles : usurpation d’identité (S), modification non autorisée (T), impossibilité d’attribuer une action (R), divulgation d’information (I), déni de service (D) et élévation de privilèges (E).

Échelle de cette première analyse : probabilité et impact sont évalués comme faibles, moyens ou élevés dans le contexte d’un projet pédagogique local. Un risque élevé conditionnel est indiqué lorsqu’il dépendrait d’une exposition publique ou d’un futur pipeline.

| ID / STRIDE | Composant | Scénario de menace | Probabilité | Impact | Priorité initiale |
|---|---|---|---|---|---|
| T1 — S | API REST | Si l’API est accessible à d’autres machines, un client non identifié peut lire, modifier ou supprimer des tâches, car aucune authentification n’est prévue. | Moyenne si exposée | Élevé | Élevée si exposée |
| T2 — T | Code et dépôt | Un compte ou une branche compromis introduit une modification malveillante sans revue. Le dépôt distant n’est pas encore configuré. | Moyenne | Élevé | Élevée |
| T3 — T | Dépendances Maven | Une dépendance directe ou transitive vulnérable ou compromise est incluse dans le JAR. | Moyenne | Élevé | Élevée |
| T4 — T | Maven Wrapper | Un script ou la distribution Maven téléchargée est modifié ou remplacé. L’URL actuelle utilise HTTPS, mais aucune vérification de somme n’est configurée dans le projet. | Faible à moyenne | Élevé | Moyenne à élevée |
| T5 — R | API et dépôt | Sans identité authentifiée ni journal d’audit des changements, il peut être difficile d’attribuer une modification de tâche ou de code à une personne. | Moyenne | Moyen | Moyenne |
| T6 — I | API et données | Une description de tâche contenant une information sensible est lue par un client non autorisé ou transmise sans TLS sur un réseau partagé. | Faible en local, plus élevée si exposée | Élevé | Élevée si exposée |
| T7 — I | Dépôt et futur pipeline | Un secret ajouté par erreur au code ou affiché dans les journaux permet l’accès à un service. Aucun secret applicatif n’est actuellement nécessaire. | Faible actuellement | Élevé | À prévenir avant le pipeline |
| T8 — D | API REST | Des requêtes très nombreuses, des corps volumineux ou une liste de tâches qui grandit sans pagination épuisent les ressources. | Moyenne si exposée | Moyen à élevé | Moyenne |
| T9 — E | Futur pipeline | Un workflow accorde des permissions d’écriture excessives ou exécute du code de Pull Request non fiable avec un jeton privilégié. | Moyenne si mal configuré | Élevé | Élevée avant activation |
| T10 — T | Dockerfile et image de base | Le tag `eclipse-temurin:21-jre` peut pointer vers une image différente au fil du temps ; une image de base compromise affecterait l’image finale. | Faible à moyenne | Élevé | Élevée |
| T11 — T | JAR et image finale | Un artefact est remplacé après sa construction et sa provenance ou son intégrité ne sont pas vérifiées. | Faible actuellement | Élevé | À traiter avant livraison |
| T12 — T | Futur workflow | Une modification non autorisée du workflow désactive, contourne ou rend non bloquant un contrôle de sécurité. | Moyenne si le workflow est modifiable sans revue | Élevé | Élevée avant activation |
| T13 — T | Actions tierces et outils de scan | Une Action tierce ou un outil de scan compromis exécute du code malveillant, expose des secrets ou falsifie les résultats d’analyse. | Faible à moyenne | Élevé | Élevée avant activation |

## 7. Contrôles à prioriser

Ces contrôles sont des recommandations pour les parties suivantes ; ils ne sont pas mis en place par ce document.

| Priorité | Contrôle proposé | Partie du projet concernée |
|---|---|---|
| 1 | Protéger la branche principale, exiger une revue des changements et limiter les personnes ayant le droit d’écrire dans le dépôt. | Dépôt Git et pipeline |
| 2 | Pour le futur workflow, déclarer explicitement des permissions minimales et séparer les événements de confiance différente. | Partie 3 — Pipeline CI/CD |
| 3 | Vérifier les dépendances et documenter les vulnérabilités avant de livrer. | Partie 6 — Sécurité des dépendances |
| 4 | Détecter les secrets avant leur publication et ne jamais les placer dans le code ou l’image Docker. | Partie 5 — Détection des secrets |
| 5 | Analyser l’image Docker et envisager de fixer l’image de base par version ou digest. | Partie 8 — Sécurité des conteneurs |
| 6 | Calculer et vérifier l’intégrité des artefacts ; générer un SBOM et une preuve de provenance pour les livraisons. | Parties 7 et 9 |
| 7 | Si l’API quitte l’environnement local, ajouter une authentification, TLS, des limites de requêtes et de taille, puis évaluer la pagination. | Application — durcissement ultérieur |
| Avant activation | Protéger `.github/workflows/**` avec la protection de branche, une revue obligatoire et un `CODEOWNERS` pour les fichiers de workflow ; examiner chaque changement qui touche aux contrôles. | Partie 3 — Pipeline CI/CD |
| Avant activation | N’utiliser que des Actions tierces vérifiées et maintenues, les épingler à un SHA complet et fixer les versions des outils de scan ; vérifier leur source et leur intégrité avant mise à jour. | Parties 3 à 6 |

## 8. Conclusion et éléments à documenter

Les risques les plus importants concernent l’intégrité du code et des dépendances, les permissions du futur pipeline, l’image Docker et l’exposition éventuelle de l’API sans authentification. L’application est actuellement un support local de démonstration ; les risques associés à un déploiement public ne sont pas testés ici.

Pour le rapport, conserver une capture du schéma et de la matrice des menaces. Les captures des tests fonctionnels de la Partie 1 restent des preuves distinctes : elles ne remplacent pas cette analyse.
