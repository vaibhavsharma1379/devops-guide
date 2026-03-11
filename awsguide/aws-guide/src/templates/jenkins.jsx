import { useState } from "react";

const data = [
    {
        name: "CI (Continuous Integration)",
        icon: "🔄",
        color: "#2196F3",
        bg: "#0d2137",
        realWorld: "Every time a developer pushes code, Jenkins automatically builds it and runs tests. Like a quality gate that catches bugs before they reach production.",
        what: "Practice of merging code often and automatically building and testing on every change. Jenkins runs these steps so bugs are caught early.",
        hierarchy: "Trigger (Git push) → Jenkins → Build + Test",
        points: ["Build on every push or PR", "Run unit and integration tests", "Fail the pipeline if tests fail", "No manual 'it works on my machine'"]
    },
    {
        name: "CD (Continuous Delivery/Deployment)",
        icon: "🚀",
        color: "#4CAF50",
        bg: "#0d2818",
        realWorld: "After tests pass, Jenkins can deploy the app to servers (e.g. Kubernetes) automatically or with one click. No more SSH and manual deploys.",
        what: "Automatically (or one-click) shipping the built artifact to environments. Delivery = deployable; Deployment = auto-release to production.",
        hierarchy: "After CI → Package → Push image → Deploy to K8s",
        points: ["Same artifact from build to production", "Delivery = ready to release; Deployment = auto-release", "Zero-downtime with rolling updates in K8s"]
    },
    {
        name: "Pipeline",
        icon: "📋",
        color: "#FF9800",
        bg: "#3e2700",
        realWorld: "The full assembly line: from code commit to running in production. Checkout → Build → Test → Docker → Push → Deploy. All automated in Jenkins.",
        what: "A defined sequence of automated steps. In Jenkins, a pipeline is the job that runs these stages in order.",
        hierarchy: "Pipeline = Stages (Checkout, Build, Test, Package, Deploy)",
        points: ["Stages run in order", "Failure in one stage can stop the pipeline", "Pipeline-as-code = Jenkinsfile in your repo"]
    },
    {
        name: "Jenkinsfile",
        icon: "📄",
        color: "#9C27B0",
        bg: "#2a1033",
        realWorld: "The recipe for your pipeline, stored in your Git repo. Like a Dockerfile for your build process. Same workflow for everyone, versioned with code.",
        what: "Pipeline-as-code. A file (Jenkinsfile) in your repo that defines the pipeline stages and steps. Jenkins runs it when triggered.",
        hierarchy: "Repo root: Jenkinsfile → Jenkins reads it and runs",
        points: ["Version controlled with your code", "Declarative or Scripted syntax", "No need to click through Jenkins UI to define jobs"]
    },
    {
        name: "Checkout",
        icon: "📥",
        color: "#00BCD4",
        bg: "#0a2e3e",
        realWorld: "Jenkins pulls your latest code from Git. Like downloading the project so it can build it. Usually the first stage.",
        what: "Clone or pull the repository so Jenkins has the source code. Typically 'checkout scm' in a Jenkinsfile.",
        hierarchy: "Stage 1: Checkout Code",
        points: ["Uses the repo that triggered the build", "Branch/commit comes from webhook or manual run", "Without this, there is nothing to build"]
    },
    {
        name: "Build",
        icon: "🔨",
        color: "#FF5722",
        bg: "#3e1117",
        realWorld: "Compile or package your app. Maven builds a JAR, npm builds JS, Go builds a binary. This produces the artifact.",
        what: "Run the build tool (mvn, npm, go build, etc.) to produce the application artifact.",
        hierarchy: "Stage 2: Build",
        points: ["mvn clean package, npm run build, go build", "Output: JAR, JS bundle, binary, etc.", "If build fails, pipeline stops"]
    },
    {
        name: "Test",
        icon: "🧪",
        color: "#E91E63",
        bg: "#3e1929",
        realWorld: "Run automated tests. Unit tests, integration tests. If any fail, the pipeline fails and the code does not get deployed.",
        what: "Execute test suites. Jenkins can fail the pipeline based on test results.",
        hierarchy: "Stage 3: Test",
        points: ["mvn test, npm test, pytest", "Fail pipeline on failure to block bad code", "Reports often published in Jenkins"]
    },
    {
        name: "Docker Build",
        icon: "🐳",
        color: "#2196F3",
        bg: "#0d2137",
        realWorld: "Package your app into a Docker image. Same image runs on your laptop, Jenkins, and production. No 'works on my machine'.",
        what: "Run 'docker build' to create a container image from your Dockerfile and built artifact. Image is tagged (e.g. myapp:42).",
        hierarchy: "Stage 4: Docker Build",
        points: ["docker build -t myapp:tag .", "Dockerfile copies artifact and sets run command", "Tag often = build number or git commit"]
    },
    {
        name: "Registry",
        icon: "📦",
        color: "#66BB6A",
        bg: "#1b3a1b",
        realWorld: "A warehouse for Docker images. Jenkins pushes the image here. Kubernetes pulls from here to run the app. ECR, Docker Hub, Harbor.",
        what: "Storage for container images. Jenkins pushes after build; K8s (or any host) pulls to run.",
        hierarchy: "After Docker Build → Push to Registry",
        points: ["Docker Hub, AWS ECR, GCR, Harbor", "Push: docker push registry.com/myapp:tag", "K8s pulls same image to run pods"]
    },
    {
        name: "Deploy to K8s",
        icon: "☸️",
        color: "#326CE5",
        bg: "#1a2744",
        realWorld: "Jenkins tells Kubernetes to use the new image. K8s does a rolling update: new pods with new image, old ones removed. Zero downtime.",
        what: "Update the running application in Kubernetes. Usually 'kubectl set image' or 'kubectl apply' / Helm upgrade with the new image tag.",
        hierarchy: "Stage 6: Deploy → K8s Rolling Update",
        points: ["kubectl set image deployment/myapp myapp=registry.com/myapp:42", "Or apply YAML/Helm with new tag", "K8s rolls out new pods and retires old ones"]
    },
    {
        name: "Webhook",
        icon: "🔔",
        color: "#FFD54F",
        bg: "#3e3500",
        realWorld: "When you push to Git, GitHub/GitLab sends a ping to Jenkins: 'New code! Start the pipeline.' No need to click 'Build Now'.",
        what: "An HTTP callback from your Git provider to Jenkins. On push (or PR), the provider notifies Jenkins to run the pipeline.",
        hierarchy: "Git Push → Webhook → Jenkins Pipeline Trigger",
        points: ["Configure in GitHub/GitLab repo settings", "Jenkins receives POST, starts job for that branch", "Makes CI truly continuous"]
    }
];

const pipelineFlow = [
    { step: 1, icon: "👨‍💻", title: "Developer pushes code", desc: "git push to main or open a PR", color: "#ffffff" },
    { step: 2, icon: "🔔", title: "Webhook triggers Jenkins", desc: "Git notifies Jenkins: run the pipeline", color: "#FFD54F" },
    { step: 3, icon: "📥", title: "Checkout code", desc: "Jenkins clones the repo (checkout scm)", color: "#00BCD4" },
    { step: 4, icon: "🔨", title: "Build", desc: "mvn package or npm run build", color: "#FF5722" },
    { step: 5, icon: "🧪", title: "Run tests", desc: "mvn test or npm test — fail pipeline if tests fail", color: "#E91E63" },
    { step: 6, icon: "🐳", title: "Build Docker image", desc: "docker build -t myapp:tag .", color: "#2196F3" },
    { step: 7, icon: "📦", title: "Push to registry", desc: "docker push registry.com/myapp:tag", color: "#66BB6A" },
    { step: 8, icon: "☸️", title: "Deploy to Kubernetes", desc: "kubectl set image or helm upgrade — K8s rolling update", color: "#326CE5" },
    { step: 9, icon: "✅", title: "App live", desc: "New pods running new image; old pods retired", color: "#4CAF50" }
];

const dockerK8s = [
    { icon: "🐳", title: "Docker in CI/CD", desc: "Build once (image), run anywhere. Jenkins builds the image; same image runs in dev, staging, and production. No environment drift.", color: "#2196F3" },
    { icon: "📦", title: "Registry", desc: "Jenkins pushes the image to a registry (ECR, Docker Hub). Kubernetes pulls from the registry when starting or updating pods.", color: "#66BB6A" },
    { icon: "☸️", title: "Kubernetes", desc: "Jenkins does not run your app. It only builds the image and tells K8s to use the new image. K8s does the rolling update and keeps pods healthy.", color: "#326CE5" },
    { icon: "🔄", title: "Rolling update", desc: "K8s replaces old pods with new ones gradually. No full downtime. If the new version fails health checks, K8s can roll back.", color: "#FF9800" }
];

// Tooltips for the visual diagram (click any box to see explanation)
const diagramTooltips = {
    dev: { title: "Developer", desc: "You push code to Git. That push (or PR) triggers the whole pipeline. No manual deploy.", color: "#fff" },
    git: { title: "Git (GitHub/GitLab)", desc: "Source code lives here. Jenkins checks out the branch/commit that triggered the build (checkout scm).", color: "#F4511E" },
    webhook: { title: "Webhook", desc: "On push, Git sends an HTTP POST to Jenkins: 'New code on branch X.' Jenkins starts the pipeline automatically.", color: "#FFD54F" },
    checkout: { title: "Checkout", desc: "Stage 1: Jenkins clones the repo so it has the latest code, Dockerfile, and Jenkinsfile to run.", color: "#00BCD4" },
    build: { title: "Build", desc: "Stage 2: npm install, mvn package, or go build. Produces the artifact that will go into the Docker image.", color: "#FF5722" },
    test: { title: "Test", desc: "Stage 3: npm test, mvn test, etc. If tests fail, the pipeline stops and we do not build or deploy.", color: "#E91E63" },
    dockerbuild: { title: "Docker Build", desc: "Stage 4: docker build -t myapp:tag . Creates one image that runs the same everywhere.", color: "#2196F3" },
    push: { title: "Push to Registry", desc: "Stage 5: docker push registry.com/myapp:tag. The image is stored so Kubernetes can pull it.", color: "#66BB6A" },
    registry: { title: "Docker Registry", desc: "Warehouse for images (ECR, Docker Hub, Harbor). Jenkins pushes here; K8s pulls from here to run pods.", color: "#66BB6A" },
    deploy: { title: "Deploy (kubectl)", desc: "Stage 6: kubectl set image deployment/myapp myapp=registry.com/myapp:42. Tells K8s to use the new image.", color: "#326CE5" },
    deployment: { title: "K8s Deployment", desc: "Controller that keeps N replicas of your app. When image tag changes, K8s does a rolling update: new pods replace old ones.", color: "#7C4DFF" },
    service: { title: "K8s Service", desc: "Stable address for your pods. Other apps and Ingress call the Service; traffic is sent to healthy pods.", color: "#00BCD4" },
    pods: { title: "Pods (Your App)", desc: "Containers running your image. K8s starts new pods with the new image and retires old ones. Your app is live.", color: "#4CAF50" }
};

function DiagramBox({ id, icon, label, color, active, onSelect, small }) {
    const isActive = active === id;
    return (
        <div
            onClick={() => onSelect(id)}
            style={{
                background: isActive ? color + "33" : "rgba(255,255,255,0.06)",
                border: "2px solid " + (isActive ? color : color + "66"),
                borderRadius: 10,
                padding: small ? "6px 10px" : "10px 14px",
                cursor: "pointer",
                textAlign: "center",
                transition: "all 0.2s",
                transform: isActive ? "scale(1.05)" : "scale(1)",
                minWidth: small ? 56 : 72,
            }}
        >
            <div style={{ fontSize: small ? 18 : 22 }}>{icon}</div>
            <div style={{ fontSize: small ? 9 : 10, fontWeight: 600, color, marginTop: 2 }}>{label}</div>
        </div>
    );
}

function DiagramArrow({ label }) {
    return (
        <div style={{ display: "flex", alignItems: "center", color: "#555", fontSize: 12 }}>
            <span style={{ margin: "0 4px" }}>→</span>
            {label && <span style={{ fontSize: 9, color: "#666" }}>{label}</span>}
        </div>
    );
}

export default function Jenkins() {
    const [sel, setSel] = useState(null);
    const [view, setView] = useState("cards");
    const [diagramSel, setDiagramSel] = useState(null);

    const item = sel !== null ? data[sel] : null;
    const diagramTip = diagramSel ? diagramTooltips[diagramSel] : null;

    return (
        <div style={{ fontFamily: "system-ui, sans-serif", background: "#0a0e17", color: "#e0e0e0", minHeight: "100vh", padding: 16 }}>
            <div style={{ maxWidth: 880, margin: "0 auto" }}>
                <h1 style={{ textAlign: "center", color: "#D33833", fontSize: 26, marginBottom: 2 }}>
                    Jenkins CI/CD Pipeline
                </h1>
                <p style={{ textAlign: "center", color: "#888", marginBottom: 20, fontSize: 13 }}>
                    How CI/CD works with Docker and Kubernetes — click any concept to learn
                </p>

                <div style={{ display: "flex", justifyContent: "center", gap: 8, marginBottom: 20, flexWrap: "wrap" }}>
                    {["cards", "flow", "dockerK8s", "diagram"].map((v) => (
                        <button
                            key={v}
                            onClick={() => { setView(v); setDiagramSel(null); }}
                            style={{
                                padding: "7px 18px",
                                borderRadius: 20,
                                border: "none",
                                cursor: "pointer",
                                fontWeight: 600,
                                fontSize: 13,
                                background: view === v ? "#D33833" : "#1a2332",
                                color: view === v ? "#fff" : "#ccc"
                            }}
                        >
                            {v === "cards" ? "All Concepts" : v === "flow" ? "Pipeline Flow" : v === "dockerK8s" ? "Docker & K8s" : "Visual Diagram"}
                        </button>
                    ))}
                </div>

                {view === "cards" && (
                    <>
                        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(130px, 1fr))", gap: 10, marginBottom: 20 }}>
                            {data.map((c, i) => (
                                <div
                                    key={i}
                                    onClick={() => setSel(i)}
                                    style={{
                                        background: c.bg,
                                        border: "2px solid " + (sel === i ? c.color : "transparent"),
                                        borderRadius: 12,
                                        padding: 14,
                                        cursor: "pointer",
                                        textAlign: "center",
                                        transition: "all 0.2s",
                                        transform: sel === i ? "scale(1.05)" : "scale(1)"
                                    }}
                                >
                                    <div style={{ fontSize: 28, marginBottom: 4 }}>{c.icon}</div>
                                    <div style={{ fontSize: 11, fontWeight: 600, color: c.color }}>{c.name}</div>
                                </div>
                            ))}
                        </div>

                        {item ? (
                            <div style={{ background: item.bg, border: "2px solid " + item.color, borderRadius: 14, padding: 20, marginBottom: 16 }}>
                                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
                                    <h2 style={{ margin: 0, color: item.color, fontSize: 20 }}>{item.icon + " " + item.name}</h2>
                                    <button
                                        onClick={() => setSel(null)}
                                        style={{
                                            background: "none",
                                            border: "1px solid " + item.color,
                                            color: item.color,
                                            borderRadius: 8,
                                            padding: "3px 10px",
                                            cursor: "pointer",
                                            fontSize: 13
                                        }}
                                    >
                                        X
                                    </button>
                                </div>

                                <div style={{ background: "rgba(0,0,0,0.5)", borderRadius: 10, padding: 14, marginBottom: 12 }}>
                                    <div style={{ color: "#FF9900", fontWeight: 700, marginBottom: 4, fontSize: 12 }}>REAL WORLD EXAMPLE</div>
                                    <div style={{ fontSize: 13, lineHeight: 1.6 }}>{item.realWorld}</div>
                                </div>

                                <div style={{ background: "rgba(255,255,255,0.04)", borderRadius: 10, padding: 14, marginBottom: 12 }}>
                                    <div style={{ color: item.color, fontWeight: 700, marginBottom: 4, fontSize: 12 }}>WHAT IS IT?</div>
                                    <div style={{ fontSize: 13, lineHeight: 1.6 }}>{item.what}</div>
                                </div>

                                <div style={{ background: "rgba(255,255,255,0.04)", borderRadius: 10, padding: 14, marginBottom: 12 }}>
                                    <div style={{ color: "#4FC3F7", fontWeight: 700, marginBottom: 4, fontSize: 12 }}>WHERE IN THE FLOW?</div>
                                    <div style={{ fontSize: 13, fontFamily: "monospace" }}>{item.hierarchy}</div>
                                </div>

                                <div style={{ background: "rgba(255,255,255,0.04)", borderRadius: 10, padding: 14 }}>
                                    <div style={{ color: "#52B788", fontWeight: 700, marginBottom: 4, fontSize: 12 }}>KEY POINTS</div>
                                    {item.points.map((p, j) => (
                                        <div
                                            key={j}
                                            style={{
                                                fontSize: 12,
                                                lineHeight: 1.8,
                                                paddingLeft: 8,
                                                borderLeft: "2px solid " + item.color,
                                                marginBottom: 3,
                                                opacity: 0.9
                                            }}
                                        >
                                            {p}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ) : (
                            <div style={{ textAlign: "center", color: "#555", padding: 30, fontSize: 14 }}>
                                Click any concept above to learn about it
                            </div>
                        )}
                    </>
                )}

                {view === "flow" && (
                    <div style={{ background: "#111827", borderRadius: 14, padding: 20, marginBottom: 20 }}>
                        <h3 style={{ color: "#D33833", marginTop: 0, fontSize: 18 }}>Pipeline flow: Code to production</h3>
                        {pipelineFlow.map((s, i) => (
                            <div key={i} style={{ marginBottom: 12 }}>
                                <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
                                    <div
                                        style={{
                                            minWidth: 38,
                                            height: 38,
                                            borderRadius: "50%",
                                            background: "rgba(255,255,255,0.05)",
                                            border: "2px solid " + s.color,
                                            display: "flex",
                                            alignItems: "center",
                                            justifyContent: "center",
                                            fontSize: 16
                                        }}
                                    >
                                        {s.icon}
                                    </div>
                                    <div>
                                        <div style={{ fontWeight: 700, color: s.color, fontSize: 13 }}>
                                            {"Step " + s.step + ": " + s.title}
                                        </div>
                                        <div style={{ color: "#999", fontSize: 12 }}>{s.desc}</div>
                                    </div>
                                </div>
                                {i < pipelineFlow.length - 1 && (
                                    <div style={{ paddingLeft: 17, color: "#444", fontSize: 14, lineHeight: "16px" }}>|</div>
                                )}
                            </div>
                        ))}
                    </div>
                )}

                {view === "diagram" && (
                    <div style={{ background: "#111827", borderRadius: 14, padding: 20, marginBottom: 20 }}>
                        <h3 style={{ color: "#D33833", marginTop: 0, fontSize: 18 }}>Pipeline example: Code to production (click any box)</h3>
                        {diagramTip && (
                            <div style={{
                                background: diagramTip.color + "18",
                                border: "2px solid " + diagramTip.color,
                                borderRadius: 12,
                                padding: 14,
                                marginBottom: 20
                            }}>
                                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                    <span style={{ fontWeight: 700, color: diagramTip.color, fontSize: 15 }}>{diagramTip.title}</span>
                                    <button onClick={() => setDiagramSel(null)} style={{
                                        background: "none", border: "1px solid " + diagramTip.color, color: diagramTip.color,
                                        borderRadius: 6, padding: "2px 8px", cursor: "pointer", fontSize: 11
                                    }}>X</button>
                                </div>
                                <div style={{ fontSize: 13, color: "#ccc", marginTop: 6, lineHeight: 1.6 }}>{diagramTip.desc}</div>
                            </div>
                        )}
                        <div style={{ fontSize: 11, color: "#888", marginBottom: 8 }}>Trigger → Jenkins pipeline stages</div>
                        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "6px 4px", marginBottom: 16 }}>
                            <DiagramBox id="dev" icon="👨‍💻" label="Developer" color="#fff" active={diagramSel} onSelect={setDiagramSel} />
                            <DiagramArrow />
                            <DiagramBox id="git" icon="📂" label="Git" color="#F4511E" active={diagramSel} onSelect={setDiagramSel} />
                            <DiagramArrow />
                            <DiagramBox id="webhook" icon="🔔" label="Webhook" color="#FFD54F" active={diagramSel} onSelect={setDiagramSel} />
                            <DiagramArrow />
                            <DiagramBox id="checkout" icon="📥" label="Checkout" color="#00BCD4" active={diagramSel} onSelect={setDiagramSel} small />
                            <DiagramArrow />
                            <DiagramBox id="build" icon="🔨" label="Build" color="#FF5722" active={diagramSel} onSelect={setDiagramSel} small />
                            <DiagramArrow />
                            <DiagramBox id="test" icon="🧪" label="Test" color="#E91E63" active={diagramSel} onSelect={setDiagramSel} small />
                            <DiagramArrow />
                            <DiagramBox id="dockerbuild" icon="🐳" label="Docker" color="#2196F3" active={diagramSel} onSelect={setDiagramSel} small />
                            <DiagramArrow />
                            <DiagramBox id="push" icon="📤" label="Push" color="#66BB6A" active={diagramSel} onSelect={setDiagramSel} small />
                        </div>
                        <div style={{ fontSize: 11, color: "#888", marginBottom: 8 }}>Registry → Kubernetes</div>
                        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "6px 4px", marginBottom: 12 }}>
                            <DiagramBox id="registry" icon="📦" label="Registry" color="#66BB6A" active={diagramSel} onSelect={setDiagramSel} />
                            <DiagramArrow />
                            <DiagramBox id="deploy" icon="☸️" label="Deploy" color="#326CE5" active={diagramSel} onSelect={setDiagramSel} />
                            <DiagramArrow />
                            <DiagramBox id="deployment" icon="📋" label="Deployment" color="#7C4DFF" active={diagramSel} onSelect={setDiagramSel} small />
                            <DiagramArrow />
                            <DiagramBox id="service" icon="🔌" label="Service" color="#00BCD4" active={diagramSel} onSelect={setDiagramSel} small />
                            <DiagramArrow />
                            <DiagramBox id="pods" icon="🫛" label="Pods" color="#4CAF50" active={diagramSel} onSelect={setDiagramSel} small />
                        </div>
                        <div style={{ fontSize: 11, color: "#666", textAlign: "center" }}>
                            Flow: Developer → Git → Webhook → Jenkins (Checkout→Build→Test→Docker→Push) → Registry → K8s (Deploy→Deployment→Service→Pods)
                        </div>
                    </div>
                )}

                {view === "dockerK8s" && (
                    <div style={{ background: "#111827", borderRadius: 14, padding: 20, marginBottom: 20 }}>
                        <h3 style={{ color: "#D33833", marginTop: 0, fontSize: 18 }}>How Docker and Kubernetes fit in</h3>
                        {dockerK8s.map((d, i) => (
                            <div
                                key={i}
                                style={{
                                    background: "rgba(255,255,255,0.03)",
                                    borderRadius: 10,
                                    padding: 14,
                                    marginBottom: 12,
                                    borderLeft: "4px solid " + d.color
                                }}
                            >
                                <div style={{ fontWeight: 700, color: d.color, fontSize: 14, marginBottom: 6 }}>
                                    {d.icon + " " + d.title}
                                </div>
                                <div style={{ color: "#ccc", fontSize: 13, lineHeight: 1.6 }}>{d.desc}</div>
                            </div>
                        ))}
                        <div style={{ background: "rgba(211,56,51,0.1)", borderRadius: 10, padding: 16, marginTop: 16, border: "1px solid #D33833" }}>
                            <div style={{ fontWeight: 700, color: "#D33833", fontSize: 13, marginBottom: 6 }}>TL;DR</div>
                            <div style={{ fontSize: 12, color: "#ccc", lineHeight: 1.7 }}>
                                Jenkins builds and tests your code, then builds a Docker image and pushes it to a registry. It then tells Kubernetes to use the new image. K8s does a rolling update so your app is live with zero downtime. Same image everywhere — no "works on my machine."
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
