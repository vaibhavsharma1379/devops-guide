# Complete CI/CD Pipeline Example — Full Explanation

This folder is a **ready-to-study** example: one small app, a Dockerfile, Kubernetes manifests, and a Jenkinsfile. Every file has comments; this document explains **how they work together** and **what each part is for**.

---

## What You Have in This Example

```
pipeline-example/
├── app/                    # Minimal Node.js API (for demo)
│   ├── package.json
│   ├── index.js            # HTTP server
│   └── test.js             # Dummy tests (pipeline runs these)
├── Dockerfile              # How to build the app image (with comments)
├── Jenkinsfile              # Pipeline: checkout → build → test → docker → deploy
├── k8s/
│   ├── namespace.yaml      # Namespace: hello-api
│   ├── deployment.yaml     # Run 2 replicas of the app
│   ├── service.yaml        # Stable internal URL for the app
│   └── ingress.yaml        # Optional: external HTTP access
└── EXPLANATION.md          # This file
```

---

## The Big Picture: What Happens End to End

1. **Developer** pushes code to Git.
2. **Webhook** (or manual run) starts the **Jenkins** pipeline.
3. **Jenkins** checks out code → runs **Build** (e.g. `npm install`) → runs **Test** (`npm test`).
4. If tests pass, Jenkins **builds a Docker image** from the Dockerfile and **pushes** it to a registry (e.g. `myregistry.com/hello-api:42`).
5. Jenkins runs **kubectl** to update the Kubernetes **Deployment** to use the new image tag.
6. **Kubernetes** performs a **rolling update**: new pods with the new image replace old pods. Your app is live with no downtime.

So: **code → build → test → container image → registry → Kubernetes**. That’s the pipeline.

---

## Part 1: The Application (`app/`)

- **Purpose:** A minimal HTTP API so the pipeline has something real to build, test, and run.
- **index.js:** Starts a server on port 3000, exposes `/` (JSON response) and `/health` (for K8s probes).
- **test.js:** Simple “unit test.” The pipeline runs `npm test`; if it fails, the pipeline fails and we don’t deploy.
- **Why it matters:** In a real project, “Build” would compile your code and “Test” would run your real test suite. The idea is the same: **no deploy if tests fail.**

---

## Part 2: The Dockerfile (Building the Image)

- **Purpose:** Define a single, reproducible **image** that contains the app and its runtime (Node.js). Same image runs in Jenkins, on your laptop, and in Kubernetes.
- **What each part does:**
  - **FROM node:20-alpine** — Base image (Node 20 on Alpine Linux).
  - **WORKDIR /app** — All following commands run inside `/app` in the image.
  - **COPY package*.json ./** then **RUN npm install** — Install dependencies first so Docker can cache this layer; only code changes trigger a new install.
  - **COPY . .** — Copy the rest of the app (e.g. `index.js`, `test.js`) into the image.
  - **EXPOSE 3000** — Documents that the app listens on 3000 (actual publishing is done by Kubernetes or `docker run -p`).
  - **ENV** — Set default env vars (can be overridden in K8s).
  - **CMD ["node", "index.js"]** — Command run when the container starts (e.g. when a K8s pod starts).

- **Who uses it:** The **Jenkins pipeline** runs `docker build` using this Dockerfile and then `docker push` to a registry. **Kubernetes** never builds; it only **pulls** that image and runs containers from it.

---

## Part 3: Kubernetes Manifests (`k8s/`)

Kubernetes is the place where your app **runs**. The manifests describe **what** you want (e.g. “2 copies of this image, with a stable URL and optional external access”).

### 3.1 Namespace (`namespace.yaml`)

- **What it is:** A namespace is like a folder in the cluster (e.g. `hello-api`, `production`, `staging`).
- **Why use it:** Isolate resources (e.g. prod vs dev), apply quotas, and limit `kubectl get` to one namespace (`kubectl get pods -n hello-api`).
- **When it’s used:** You apply it once (or the pipeline applies it): `kubectl apply -f k8s/namespace.yaml`.

### 3.2 Deployment (`deployment.yaml`)

- **What it is:** A **Deployment** is a controller that keeps a desired number of **pods** running. Each pod runs one or more containers from a **single image**.
- **Important fields:**
  - **replicas: 2** — “Always keep 2 pods running.” If one crashes, Kubernetes starts another.
  - **image: myregistry.com/hello-api:latest** — The pipeline will **replace** the tag (e.g. with `kubectl set image ... hello-api=myregistry.com/hello-api:42`). So the **same** YAML can be used for every build; only the tag changes.
  - **livenessProbe / readinessProbe** — HTTP GET `/health`. If it fails, K8s restarts the container (liveness) or stops sending traffic to that pod (readiness). This keeps traffic only on healthy pods.
  - **resources (requests/limits)** — So the scheduler knows how much CPU/memory the app needs and no single app can starve others.

- **Rolling update:** When you change the image tag (e.g. from `:41` to `:42`), Kubernetes replaces old pods with new ones gradually. No need to take the app down.

### 3.3 Service (`service.yaml`)

- **What it is:** Pods get new IPs when they restart. A **Service** gives a **stable name and IP** (e.g. `hello-api.hello-api.svc.cluster.local`) and forwards traffic to the current healthy pods.
- **selector: app: hello-api** — The Service sends traffic to all pods with that label (the same label the Deployment uses).
- **port 80 → targetPort 3000** — Callers use port 80 on the Service; the Service forwards to port 3000 on the container (where your Node app listens).

So: **Deployment** = “run these pods”; **Service** = “give them a stable address.”

### 3.4 Ingress (`ingress.yaml`)

- **What it is:** **Ingress** routes **external** HTTP/HTTPS traffic into the cluster (e.g. by hostname or path). It usually points to a **Service**.
- **In the cloud:** An **Ingress controller** (e.g. AWS Load Balancer Controller) reads the Ingress and creates a load balancer (e.g. ALB) and configures it. So “hello-api.example.com” goes to the `hello-api` Service.
- **If you don’t use Ingress:** You can expose the app with a Service of type **LoadBalancer** (cloud creates an external IP/URL) or **NodePort** (port on each node). Ingress is for HTTP/HTTPS routing and TLS.

---

## Part 4: The Jenkinsfile (The Pipeline)

The Jenkinsfile is **pipeline-as-code**: the same steps run every time (on every push or manual run). No need to click through the Jenkins UI to define the job.

### Stage 1: Checkout

- **What:** `checkout scm` — Clone the repo that triggered the build (same branch/commit).
- **Why:** Jenkins needs the source code (app code, Dockerfile, Jenkinsfile, k8s YAML) to build and deploy.

### Stage 2: Build

- **What:** e.g. `npm install` in the `app/` directory (for Java it would be `mvn package`, etc.).
- **Why:** Install dependencies and prepare the artifact. For Node we don’t “compile” a binary; the “artifact” is source + `node_modules`, which we package in the Docker image.

### Stage 3: Test

- **What:** `npm test` (in this example it runs `test.js`).
- **Why:** If tests fail, the pipeline **fails** and we **do not** build the image or deploy. This keeps broken code out of production.

### Stage 4: Docker Build & Push

- **What:**
  - `docker build -t myregistry.com/hello-api:42 -f Dockerfile ./app`
  - `docker push myregistry.com/hello-api:42`
- **Why:** The image is the **single artifact** that moves from “built” to “running in K8s.” Tagging with build number (or git SHA) gives a unique, traceable version. The registry (Docker Hub, ECR, Harbor, etc.) is where Kubernetes will pull the image from.
- **Note:** The Jenkins agent must be able to run `docker` and be logged in to the registry (e.g. via Jenkins credentials).

### Stage 5: Deploy to Kubernetes

- **What:**
  - `kubectl set image deployment/hello-api hello-api=myregistry.com/hello-api:42 -n hello-api`
  - `kubectl rollout status deployment/hello-api -n hello-api --timeout=120s`
- **Why:** The first command tells the **Deployment** to use the new image tag. Kubernetes then performs a **rolling update**. The second command waits until that rollout is complete (or fails the pipeline if it times out).

So: **Pipeline builds and pushes the image, then tells Kubernetes to use it.** Kubernetes does the actual rollout and keeps the app running.

---

## How It All Fits Together (Summary Table)

| Piece          | Role |
|----------------|------|
| **App**        | What we build and run; tests guard quality. |
| **Dockerfile** | Recipe for the image; “build once, run anywhere.” |
| **Registry**   | Where the image is stored; K8s pulls from here. |
| **Namespace**  | Isolate this app’s resources in the cluster. |
| **Deployment** | “Keep N pods running this image”; handles rolling updates. |
| **Service**    | Stable internal URL for the pods. |
| **Ingress**    | Optional external HTTP access (e.g. ALB + domain). |
| **Jenkinsfile**| Automates: checkout → build → test → image → push → deploy. |

---

## What You Need to Run This (Checklist)

1. **Jenkins** with a **Pipeline** job that uses “Pipeline from SCM” and points to this repo (and the Jenkinsfile).
2. **Jenkins agent** with **Docker** and **kubectl** installed, and **docker login** (or Jenkins credentials) so it can push to your registry.
3. **Kubernetes cluster** (minikube, kind, EKS, GKE, etc.) and **kubeconfig** so Jenkins can run `kubectl` against it.
4. **Namespace and manifests applied once** (or by pipeline):  
   `kubectl apply -f k8s/namespace.yaml` then apply Deployment, Service (and optionally Ingress).
5. **Replace** `myregistry.com` and image name in the Jenkinsfile and in `k8s/deployment.yaml` with your actual registry and image name.

After that, every time the pipeline runs successfully, it builds the image, pushes it, and updates the Deployment so Kubernetes runs the new version with a rolling update.

---

## Interview-Friendly One-Liners

- **CI:** Automatically build and test on every change; fail the pipeline if tests fail.
- **CD:** After CI passes, automatically (or one-click) deploy the same artifact (here, the Docker image) to the environment (here, Kubernetes).
- **Docker:** One image built in Jenkins, run in dev/staging/prod — no “works on my machine.”
- **Kubernetes Deployment:** Keeps N replicas of your app; rolling update replaces old pods with new ones when the image tag changes.
- **Service:** Stable network endpoint for pods that may come and go; other apps (and Ingress) talk to the Service, not to pod IPs.
- **Ingress:** Routes external HTTP/HTTPS traffic into the cluster (e.g. by host/path) to Services; on AWS, an Ingress controller creates an ALB from the Ingress.
- **Jenkinsfile:** Pipeline-as-code; same steps every run: checkout → build → test → docker build/push → kubectl deploy.

You now have a full example with app, Dockerfile, Kubernetes manifests, and Jenkinsfile, each explained so you can adapt it and explain it in an interview.
