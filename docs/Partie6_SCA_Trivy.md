# Partie 6 — Analyse des dépendances avec Trivy

## Dépendances Maven

Les dépendances directes déclarées dans `pom.xml` sont :

| Dépendance directe | Version résolue | Scope |
|---|---:|---|
| `org.springframework.boot:spring-boot-starter-webmvc` | 4.2.0 | runtime |
| `org.springframework.boot:spring-boot-starter-data-jpa` | 4.2.0 | runtime |
| `org.springframework.boot:spring-boot-starter-validation` | 4.2.0 | runtime |
| `com.h2database:h2` | 2.5.252 | runtime |
| `org.springframework.boot:spring-boot-starter-test` | 4.2.0 | test |
| `org.springframework.boot:spring-boot-starter-webmvc-test` | 4.2.0 | test |

Les versions des starters Spring Boot sont gérées par le parent `spring-boot-starter-parent` 4.2.0. Le JAR d'exécution construit contient 70 JAR runtime. L'inspection de ces composants confirme notamment les transitives `spring-framework` 7.1.0, `spring-data-jpa` 4.2.0, `hibernate-core` 7.4.15.Final, `HikariCP` 7.1.0 et les modules Tomcat embarqués 11.0.29. Tomcat n'est pas déclaré directement : il est amené par la pile web Spring Boot.

## Scan initial

Trivy 0.77.0 a analysé `pom.xml` avec le scanner de vulnérabilités. Le scan a détecté :

| Composant | Version détectée | CVE | Sévérité Trivy | Version corrigée |
|---|---:|---|---|---:|
| `org.apache.tomcat.embed:tomcat-embed-core` | 11.0.27 | CVE-2026-118028 | CRITICAL | 11.0.29 |

La CVE concerne le traitement de règles `RewriteValve` marquées `[F]`, `[G]` ou `[R]` : dans les versions concernées, le traitement peut continuer après une réponse de refus, de suppression ou de redirection. L'avis Apache indique que Tomcat 11.0.27 est affecté et que Tomcat 11.0.29 corrige le défaut. La note CVSS 3.1 publiée par Red Hat est de 9.1 (Critical). [Avis Apache](https://lists.apache.org/thread/jkny14sj62px2hswp7fjk1s5889m5d5r) · [Analyse Red Hat](https://access.redhat.com/security/cve/cve-2026-118028)

## Conditions d'exploitation et priorisation

| Critère | Évaluation |
|---|---|
| CVSS | 9.1, Critical, selon Red Hat. |
| Exposition | Le composant est présent dans les dépendances de l'application. L'exploitation décrite nécessite des règles `RewriteValve` utilisant `[F]`, `[G]` ou `[R]`. |
| Utilisation constatée | Aucun `RewriteValve`, `rewrite.config` ni référence à `org.apache.catalina.valves.rewrite` n'a été trouvé dans les fichiers du dépôt. La configuration d'un environnement externe de déploiement n'a pas été vérifiée. |
| Exploitation connue | Le snapshot du catalogue CISA KEV consulté le 23 décembre 2026 ne répertorie pas cette CVE. EPSS consulté le 21 décembre 2026 : 0,00523, soit 0,523 %, percentile 45,9. EPSS estime une probabilité d'exploitation sur 30 jours; ce n'est pas une preuve d'exploitation. [Catalogue CISA KEV](https://www.cisa.gov/known-exploited-vulnerabilities-catalog) · [Snapshot KEV et EPSS daté](https://cvedato.com/cve/CVE-2026-118028) · [API FIRST EPSS](https://api.first.org/data/v1/epss?cve=CVE-2026-118028) |
| Correction disponible | Oui : Tomcat 11.0.29. |
| Impact potentiel | Un attaquant distant sans authentification pourrait contourner certaines restrictions d'accès et atteindre des fonctions ou données protégées lorsque les règles vulnérables sont utilisées. Le score CVSS 9.1 signale un impact potentiel élevé sur la confidentialité et l'intégrité. |
| Décision | Corriger la dépendance car la sévérité intrinsèque est critique et un correctif est disponible. L'exploitation dans cette application reste conditionnelle à une configuration `RewriteValve` qui n'est pas présente dans le dépôt. |

La détection d'une CVE signifie qu'une version vulnérable est présente dans l'arbre de dépendances; elle ne suffit pas à établir que la fonctionnalité vulnérable est exposée par le déploiement.

## Correction et vérifications

La propriété gérée par Spring Boot a été remplacée dans `pom.xml` :

```xml
<tomcat.version>11.0.29</tomcat.version>
```

Le build Maven `verify` a réussi après la modification : **3 tests exécutés, 0 échec, 0 erreur**; le JAR a été construit.

Le scan Trivy relancé avec le dépôt Maven local partagé au conteneur et `--offline-scan` a donné **0 vulnérabilité** dans `pom.xml`. Le scan hors ligne évite les requêtes à Maven Central; les dépendances requises doivent donc être présentes dans `.maven-repository`. [Documentation Trivy — Java](https://trivy.dev/docs/latest/guide/coverage/language/java/)

## Éléments de preuve

Les captures du scan initial (1 vulnérabilité critique) et du scan après correction (0 vulnérabilité) sont conservées localement dans `docs/scrin/` : `Capture d’écran 2026-12-27 140020.png` et `Capture d’écran 2026-12-27 141050.png`. Ce dossier est ignoré par Git.
