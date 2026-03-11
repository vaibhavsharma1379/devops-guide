# Jenkins CI/CD Pipeline Guide — With Docker & Kubernetes

A simple, real-world guide so you can build pipelines and answer interview questions.

---

## 1. What is CI/CD?

| Term | Meaning | In Simple Words |
|------|--------|------------------|
| **CI** (Continuous Integration) | Merge code often, build & test automatically | Every time a dev pushes code, Jenkins builds it and runs tests so bugs are caught early. |
| **CD** (Continuous Delivery/Deployment) | Ship to production automatically (or one-click) | After tests pass, Jenkins can deploy the app to servers (e.g. Kubernetes) without manual steps. |

**Pipeline** = The set of automated steps from “code commit” to “running in production.”

---

## 2. High-Level CI/CD Flow (Simple Picture)

```mermaid
flowchart LR
    subgraph Dev
        A[Developer] --> B[Git Push]
    end
    subgraph CI_CD["Jenkins CI/CD"]
        B --> C[Build]
        C --> D[Test]
        D --> E[Package]
        E --> F[Deploy]
    end
    subgraph Runtime["Production"]
        F --> G[Docker]
        G --> H[Kubernetes]
    end
```

**In words:** Developer pushes code → Jenkins builds → runs tests → packages (e.g. Docker image) → deploys to Docker/Kubernetes.

---

## 3. Jenkins Pipeline — Step by Step

```mermaid
flowchart TD
    subgraph Trigger
        T1[Git Push / PR / Webhook]
    end
    subgraph Jenkins["Jenkins Pipeline"]
        T1 --> S1[1. Checkout Code]
        S1 --> S2[2. Build e.g. mvn/npm]
        S2 --> S3[3. Run Tests]
        S3 --> S4[4. Build Docker Image]
        S4 --> S5[5. Push to Registry]
        S5 --> S6[6. Deploy to K8s]
    end
    subgraph External["Outside Jenkins"]
        S5 --> Reg[Docker Registry]
        S6 --> K8s[Kubernetes Cluster]
    end
```

| Step | What Happens | Example |
|------|--------------|--------|
| 1. Checkout | Jenkins pulls your code from Git | `git clone` or `checkout scm` |
| 2. Build | Compile/package the app | `mvn package` or `npm run build` |
| 3. Test | Run unit/integration tests | `mvn test` or `npm test` |
| 4. Docker Image | Create a container image from your app | `docker build -t myapp:v1 .` |
| 5. Push | Store image in a registry | `docker push myregistry.com/myapp:v1` |
| 6. Deploy | Update running app in Kubernetes | `kubectl apply` or Helm |

---

## 4. How Docker Fits In

**Docker** = Package your app and its dependencies into one image. Same image runs the same way on your laptop, Jenkins, and production.

```mermaid
flowchart LR
    subgraph Build["Jenkins"]
        A[Source Code] --> B[docker build]
        B --> C[Image: myapp:tag]
    end
    subgraph Registry
        C --> D[Docker Registry]
    end
    subgraph Run["Any Server / K8s"]
        D --> E[docker pull]
        E --> F[Container Running]
    end
```

**Real-world example:**
- You have a Java app. Jenkins runs `mvn package`, then `docker build -t myapp:${BUILD_NUMBER} .`
- Dockerfile copies the built JAR and sets the command to run it.
- Jenkins pushes `myapp:${BUILD_NUMBER}` to a registry (Docker Hub, ECR, Harbor, etc.).
- Kubernetes (or any host) pulls that image and runs it. No “works on my machine” — same image everywhere.

---

## 5. How Kubernetes Fits In

**Kubernetes (K8s)** = Orchestrator that runs your containers, scales them, and keeps them healthy.

```mermaid
flowchart TD
    subgraph Jenkins
        J1[Pipeline] --> J2[Build & Push Image]
        J2 --> J3[Update K8s Manifests]
        J3 --> J4[kubectl apply / Helm upgrade]
    end
    subgraph Kubernetes["Kubernetes Cluster"]
        J4 --> K1[Deployment]
        K1 --> K2[Pods pull new image]
        K2 --> K3[Rolling Update]
        K3 --> K4[App Live]
    end
```

**Real-world example:**
- Your app runs as a Kubernetes **Deployment** (e.g. `myapp-deployment`).
- Jenkins builds image `myapp:42`, pushes it, then runs:
  - `kubectl set image deployment/myapp-deployment myapp=myregistry.com/myapp:42`
  - or applies a YAML/Helm chart with the new image tag.
- Kubernetes does a **rolling update**: starts new pods with `myapp:42`, then removes old ones. Zero-downtime deployment.

---

## 6. End-to-End: One Complete Picture

```mermaid
flowchart TB
    subgraph Dev["Developer"]
        D1[Code Change]
        D1 --> D2[git push]
    end

    subgraph Jenkins["Jenkins"]
        D2 --> W[Webhook]
        W --> P[Pipeline Starts]
        P --> C1[Checkout]
        C1 --> C2[Build]
        C2 --> C3[Test]
        C3 --> C4[Docker Build]
        C4 --> C5[Push to Registry]
        C5 --> C6[Deploy to K8s]
    end

    subgraph Infra["Infrastructure"]
        C5 --> R[(Docker Registry)]
        C6 --> K[Kubernetes]
        K --> Pod1[Pod]
        K --> Pod2[Pod]
        K --> Pod3[Pod]
    end

    style Jenkins fill:#e1f5ff
    style Infra fill:#fff4e1
```

---

## 7. Real-World Simple Example (Java + Docker + K8s)

**Scenario:** Team builds a Java API. Every merge to `main` should build, test, package as Docker, push to registry, and deploy to Kubernetes.

**Jenkinsfile (Declarative Pipeline) — simplified:**

```groovy
pipeline {
    agent any
    environment {
        REGISTRY = 'myregistry.com'
        IMAGE_NAME = 'myapp'
        K8S_NAMESPACE = 'production'
    }
    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }
        stage('Build') {
            steps {
                sh 'mvn clean package -DskipTests'
            }
        }
        stage('Test') {
            steps {
                sh 'mvn test'
            }
        }
        stage('Docker Build & Push') {
            steps {
                script {
                    def tag = "${env.BUILD_NUMBER}"
                    sh "docker build -t ${REGISTRY}/${IMAGE_NAME}:${tag} ."
                    sh "docker push ${REGISTRY}/${IMAGE_NAME}:${tag}"
                    env.IMAGE_TAG = tag
                }
            }
        }
        stage('Deploy to Kubernetes') {
            steps {
                sh """
                    kubectl set image deployment/myapp-deployment \
                      myapp=${REGISTRY}/${IMAGE_NAME}:${env.IMAGE_TAG} \
                      -n ${K8S_NAMESPACE}
                    kubectl rollout status deployment/myapp-deployment -n ${K8S_NAMESPACE}
                """
            }
        }
    }
}
```

**What happens in simple words:**
1. Checkout code from Git.
2. Build JAR with Maven.
3. Run tests; pipeline fails if tests fail.
4. Build Docker image with tag = build number, push to registry.
5. Tell Kubernetes to use the new image; wait for rollout to finish.

---

## 8. Key Terms for Interviews

| Term | Short Answer |
|------|--------------|
| **CI** | Automatically build and test on every code change. |
| **CD** | Automatically (or one-click) deploy to environments. |
| **Pipeline** | Automated sequence: checkout → build → test → package → deploy. |
| **Jenkinsfile** | Pipeline-as-code: the pipeline is defined in a file in the repo. |
| **Docker in CI/CD** | Build once (image), run anywhere; consistent from dev to prod. |
| **Kubernetes in CI/CD** | Target where we deploy; Jenkins updates K8s to run new image (rolling update). |
| **Registry** | Where Docker images are stored (Docker Hub, ECR, GCR, Harbor). |
| **Rolling update** | K8s replaces old pods with new ones gradually; no full downtime. |

---

## 9. Interview-Style Q&A

**Q: What is the difference between Continuous Delivery and Continuous Deployment?**  
**A:** *Delivery* = every change is deployable (ready for production), but release to production may be manual. *Deployment* = every change that passes the pipeline is automatically released to production.

**Q: Why use Docker in CI/CD?**  
**A:** Same artifact (image) from build to production; no “works on my machine”; faster, repeatable deployments; easy to version with tags (e.g. build number).

**Q: How does Jenkins deploy to Kubernetes?**  
**A:** Jenkins has the pipeline and credentials to talk to the cluster. It builds and pushes the image, then updates the K8s Deployment (e.g. `kubectl set image` or applying YAML/Helm) with the new image tag. K8s performs the rolling update.

**Q: What is pipeline-as-code?**  
**A:** The pipeline is defined in a file (e.g. Jenkinsfile) in the repo. Benefits: versioned, reviewable, same workflow for all branches, no need to click through Jenkins UI to define jobs.

**Q: What are stages in a Jenkins pipeline?**  
**A:** Stages are logical steps (e.g. Build, Test, Deploy). Each stage has steps. Stages show up in the pipeline view and can be used for approval gates or parallel execution.

---

## 10. Quick Checklist to Create Your First Pipeline

1. **Jenkins** installed, with Git and Docker (and optionally Kubernetes CLI) available on the agent.
2. **Repo** with code + Dockerfile + (optional) Kubernetes YAML or Helm chart.
3. **Registry** (Docker Hub, ECR, etc.) and credentials in Jenkins.
4. **Kubernetes** cluster and kubeconfig/credentials for Jenkins.
5. **Jenkinsfile** in repo root with stages: Checkout → Build → Test → Docker build/push → Deploy to K8s.
6. **Job** in Jenkins: “Pipeline” type, “Pipeline from SCM”, point to your repo and Jenkinsfile path.
7. **Webhook** (optional): Git repo triggers Jenkins on push (e.g. GitHub/GitLab webhook to Jenkins).

---

You can open this file in any editor that supports Mermaid (e.g. VS Code with a Mermaid extension, or GitHub) to see the diagrams rendered. Use it both to build your first CI/CD pipeline and to prepare for interviews.
