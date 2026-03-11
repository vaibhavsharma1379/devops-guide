import { useState } from "react";

const sections = [
  {
    id: "why",
    title: "Why Kubernetes?",
    icon: "🤔",
    color: "#FF9900"
  },
  {
    id: "components",
    title: "K8s Components",
    icon: "🧩",
    color: "#326CE5"
  },
  {
    id: "where",
    title: "Where it fits in AWS",
    icon: "☁️",
    color: "#00BCD4"
  },
  {
    id: "flow",
    title: "How it all works",
    icon: "🔀",
    color: "#52B788"
  }
];

var withoutK8s = [
  { problem: "You deploy app to 5 EC2 instances manually", pain: "SSH into each one, pull code, restart - PAINFUL with 50+ servers" },
  { problem: "One EC2 crashes at 3 AM", pain: "Your app is down until YOU wake up and fix it" },
  { problem: "Traffic spikes on Diwali sale", pain: "You manually launch new EC2s, deploy app, add to load balancer" },
  { problem: "New version of your app", pain: "Update each server one by one, pray nothing breaks" },
  { problem: "App needs more memory", pain: "Resize EC2, restart, reconfigure everything" }
];

var withK8s = [
  { solution: "Tell K8s: run 5 copies of my app", benefit: "K8s figures out WHERE to run them automatically" },
  { solution: "K8s detects crash, auto-restarts in seconds", benefit: "Self-healing - you sleep peacefully" },
  { solution: "K8s auto-scales: 5 copies become 50 in seconds", benefit: "Handles traffic spike, scales back down after" },
  { solution: "K8s does rolling update - zero downtime", benefit: "Replaces old version one by one, rolls back if broken" },
  { solution: "K8s moves your app to a bigger node automatically", benefit: "You just change the config, K8s handles the rest" }
];

var k8sComponents = [
  {
    name: "Cluster",
    icon: "🏗️",
    color: "#326CE5",
    bg: "#1a2744",
    realWorld: "The ENTIRE BUILDING COMPLEX. It is everything - all the buildings, all the managers, all the rooms. In AWS, this is your EKS cluster.",
    what: "A Kubernetes cluster is the complete system - master nodes (control plane) + worker nodes. On AWS, you use EKS (Elastic Kubernetes Service) which manages the control plane for you.",
    points: ["EKS = AWS manages the control plane for you", "You just worry about your apps, not K8s infrastructure", "One cluster can run hundreds of applications"]
  },
  {
    name: "Node",
    icon: "🖥️",
    color: "#FF9800",
    bg: "#3e2700",
    realWorld: "Each BUILDING in the complex. A node is an actual machine (EC2 instance) where your apps run. More nodes = more capacity.",
    what: "A worker machine (EC2 instance) in the cluster. Kubernetes schedules your app containers onto these nodes. You can have a node group with auto-scaling.",
    points: ["Each node = one EC2 instance", "Nodes auto-scale up/down based on demand", "Fargate = serverless nodes (no EC2 to manage at all!)"]
  },
  {
    name: "Pod",
    icon: "🫛",
    color: "#4CAF50",
    bg: "#1b3a1b",
    realWorld: "A ROOM in the building. The smallest unit in K8s. Usually runs ONE container (your app). It is like one copy of your application running.",
    what: "The smallest deployable unit in Kubernetes. A pod wraps one or more containers. Each pod gets its own IP address inside the cluster.",
    points: ["Usually 1 container per pod", "Pods are temporary - they can be killed and recreated", "Each pod gets its own IP address", "Think of it as ONE running copy of your app"]
  },
  {
    name: "Deployment",
    icon: "📋",
    color: "#7C4DFF",
    bg: "#2a1a4e",
    realWorld: "The BLUEPRINT that says: I want 5 rooms (pods) running my app, using this version of the code. If any room is destroyed, build a new one automatically.",
    what: "A controller that manages pods. You tell it: run 5 replicas of my app. It ensures exactly 5 are always running. Handles rolling updates and rollbacks.",
    points: ["You say: I want 5 pods, K8s maintains exactly 5", "Rolling updates - zero downtime deploys", "Instant rollback if new version breaks", "This is what you create most often"]
  },
  {
    name: "Service",
    icon: "🔌",
    color: "#00BCD4",
    bg: "#0a2e3e",
    realWorld: "The RECEPTION DESK. Pods come and go (they get new IPs each time). The Service gives you ONE stable address that always routes to the right pods. Like a phone number that never changes even if the person moves desks.",
    what: "A stable network endpoint that routes traffic to pods. Types: ClusterIP (internal), NodePort (external via port), LoadBalancer (creates AWS ALB/NLB).",
    points: ["ClusterIP = only accessible inside cluster", "LoadBalancer = creates an AWS load balancer automatically!", "Stable IP/DNS even when pods restart", "This is how other apps find your app"]
  },
  {
    name: "Ingress",
    icon: "🚪",
    color: "#FF5722",
    bg: "#3e1117",
    realWorld: "The MAIN ENTRANCE with a SMART RECEPTIONIST. It looks at the URL and routes: /api goes to the API service, /web goes to the frontend service. One door, multiple destinations.",
    what: "Routes external HTTP/HTTPS traffic to different services based on URL paths or hostnames. On AWS, this creates an ALB with routing rules.",
    points: ["Routes by URL path: /api -> api-service, /app -> frontend", "Routes by hostname: api.myapp.com vs app.myapp.com", "Handles SSL/TLS termination", "On AWS, uses ALB Ingress Controller"]
  },
  {
    name: "Namespace",
    icon: "📁",
    color: "#FFD54F",
    bg: "#3e3500",
    realWorld: "Different FLOORS in the building. Floor 1 = production apps, Floor 2 = testing/staging, Floor 3 = development. They are isolated from each other.",
    what: "A virtual partition inside a cluster. Use it to separate environments (prod, staging, dev) or teams. Resources in different namespaces are isolated.",
    points: ["default, kube-system namespaces exist by default", "Separate prod/staging/dev in one cluster", "Apply resource limits per namespace", "Teams can have their own namespace"]
  },
  {
    name: "ConfigMap and Secret",
    icon: "🔐",
    color: "#E91E63",
    bg: "#3e1929",
    realWorld: "ConfigMap = a NOTICE BOARD with settings (app port, feature flags). Secret = a SAFE with passwords and API keys. Your app reads from these instead of hardcoding values.",
    what: "ConfigMap stores non-sensitive config (env variables, config files). Secret stores sensitive data (passwords, API keys) in base64 encoded form.",
    points: ["Never hardcode passwords in your app code!", "ConfigMap for settings, Secret for passwords", "Can be mounted as files or environment variables", "Secrets should be encrypted with AWS KMS"]
  },
  {
    name: "Persistent Volume",
    icon: "💾",
    color: "#AB47BC",
    bg: "#2a1033",
    realWorld: "An EXTERNAL HARD DRIVE for your pods. Normally when a pod dies, its data is gone. A Persistent Volume is like plugging in a USB drive that survives even if the pod is replaced.",
    what: "Storage that persists beyond the pod lifecycle. On AWS, this maps to EBS volumes. PersistentVolumeClaim (PVC) is how pods request storage.",
    points: ["Pods are temporary, volumes are permanent", "On AWS, uses EBS (block storage) or EFS (file storage)", "PVC = your app says: I need 10GB of storage", "Essential for databases running in K8s"]
  }
];

var awsMapping = [
  { aws: "EKS (Elastic Kubernetes Service)", k8s: "Kubernetes Cluster", icon: "🏗️", desc: "AWS manages the K8s control plane. You do not worry about master nodes.", color: "#326CE5" },
  { aws: "EC2 Instances (in node groups)", k8s: "Worker Nodes", icon: "🖥️", desc: "Your actual machines. EKS auto-scales these EC2s as needed.", color: "#FF9800" },
  { aws: "Fargate", k8s: "Serverless Nodes", icon: "☁️", desc: "No EC2 to manage at all! AWS runs your pods on invisible infrastructure.", color: "#00BCD4" },
  { aws: "VPC + Subnets", k8s: "Cluster Networking", icon: "🏘️", desc: "EKS cluster lives inside your VPC. Nodes go in private subnets.", color: "#52B788" },
  { aws: "ALB (via AWS Load Balancer Controller)", k8s: "Ingress / Service type LoadBalancer", icon: "⚖️", desc: "When you create a K8s Service or Ingress, it auto-creates an AWS ALB.", color: "#26A69A" },
  { aws: "ECR (Elastic Container Registry)", k8s: "Container Images", icon: "📦", desc: "Where you store your Docker images. K8s pulls images from ECR to run.", color: "#66BB6A" },
  { aws: "EBS / EFS", k8s: "Persistent Volumes", icon: "💾", desc: "K8s persistent storage maps to AWS EBS (block) or EFS (file) volumes.", color: "#AB47BC" },
  { aws: "IAM Roles for Service Accounts", k8s: "Pod Permissions", icon: "🔐", desc: "Give K8s pods AWS permissions (like accessing S3) via IAM roles.", color: "#E91E63" },
  { aws: "CloudWatch / Prometheus", k8s: "Monitoring", icon: "📊", desc: "Monitor your pods, nodes, and cluster health.", color: "#FFD54F" },
  { aws: "Security Groups", k8s: "Network Policies", icon: "🛡️", desc: "Control which pods can talk to each other, just like SGs for EC2.", color: "#7986CB" }
];

var fullFlow = [
  { step: 1, icon: "👨‍💻", title: "Developer writes code", desc: "You build your app (Node.js, Python, Java, whatever)", color: "#ffffff" },
  { step: 2, icon: "🐳", title: "Package into Docker container", desc: "Wrap your app + dependencies into a Docker image", color: "#2196F3" },
  { step: 3, icon: "📦", title: "Push to ECR", desc: "Upload your Docker image to AWS ECR (container registry)", color: "#66BB6A" },
  { step: 4, icon: "📋", title: "Write K8s Deployment YAML", desc: "Tell K8s: run 3 copies of this image, with 512MB RAM each", color: "#7C4DFF" },
  { step: 5, icon: "🚀", title: "kubectl apply", desc: "Apply the config. K8s scheduler finds nodes with capacity.", color: "#FF9800" },
  { step: 6, icon: "🫛", title: "Pods are created on nodes", desc: "K8s pulls image from ECR, creates 3 pods across EC2 nodes", color: "#4CAF50" },
  { step: 7, icon: "🔌", title: "Service exposes the pods", desc: "K8s Service gives a stable endpoint. LoadBalancer type creates AWS ALB.", color: "#00BCD4" },
  { step: 8, icon: "🚪", title: "Ingress routes traffic", desc: "Ingress controller maps your domain to the service via ALB", color: "#FF5722" },
  { step: 9, icon: "👤", title: "User accesses your app", desc: "Traffic: Internet -> ALB -> Ingress -> Service -> Pod -> Your App", color: "#52B788" },
  { step: 10, icon: "🔄", title: "K8s keeps it running", desc: "Auto-heals crashed pods, auto-scales on traffic, rolling updates", color: "#FFD54F" }
];

export default function App() {
  const [tab, setTab] = useState("why");
  const [selComp, setSelComp] = useState(null);
  var comp = selComp !== null ? k8sComponents[selComp] : null;

  return (
    <div style={{ fontFamily: "system-ui, sans-serif", background: "#0a0e17", color: "#e0e0e0", minHeight: "100vh", padding: 16 }}>
      <div style={{ maxWidth: 900, margin: "0 auto" }}>
        <h1 style={{ textAlign: "center", color: "#326CE5", fontSize: 26, marginBottom: 2 }}>
          Kubernetes (K8s) in AWS
        </h1>
        <p style={{ textAlign: "center", color: "#888", marginBottom: 20, fontSize: 13 }}>
          How Kubernetes fits into the AWS architecture you learned
        </p>

        <div style={{ display: "flex", justifyContent: "center", gap: 6, marginBottom: 22, flexWrap: "wrap" }}>
          {sections.map(function(s) {
            return (
              <button key={s.id} onClick={function() { setTab(s.id); setSelComp(null); }} style={{
                padding: "7px 16px", borderRadius: 20, border: "none", cursor: "pointer",
                fontWeight: 600, fontSize: 12,
                background: tab === s.id ? s.color : "#1a2332",
                color: tab === s.id ? "#fff" : "#ccc"
              }}>
                {s.icon + " " + s.title}
              </button>
            );
          })}
        </div>

        {tab === "why" && (
          <div>
            <div style={{ background: "#1a1a2e", borderRadius: 14, padding: 20, marginBottom: 16 }}>
              <h3 style={{ color: "#EF5350", marginTop: 0, fontSize: 16 }}>Without Kubernetes (Manual Pain)</h3>
              {withoutK8s.map(function(w, i) {
                return (
                  <div key={i} style={{ display: "flex", gap: 12, marginBottom: 12, alignItems: "flex-start" }}>
                    <div style={{ minWidth: 28, height: 28, borderRadius: "50%", background: "#EF535022", border: "2px solid #EF5350", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, color: "#EF5350", fontWeight: 700 }}>
                      {i + 1}
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, color: "#EF5350", fontSize: 13 }}>{w.problem}</div>
                      <div style={{ color: "#999", fontSize: 12 }}>{w.pain}</div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div style={{ background: "#0d2818", borderRadius: 14, padding: 20 }}>
              <h3 style={{ color: "#4CAF50", marginTop: 0, fontSize: 16 }}>With Kubernetes (Automated Magic)</h3>
              {withK8s.map(function(w, i) {
                return (
                  <div key={i} style={{ display: "flex", gap: 12, marginBottom: 12, alignItems: "flex-start" }}>
                    <div style={{ minWidth: 28, height: 28, borderRadius: "50%", background: "#4CAF5022", border: "2px solid #4CAF50", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, color: "#4CAF50", fontWeight: 700 }}>
                      {i + 1}
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, color: "#4CAF50", fontSize: 13 }}>{w.solution}</div>
                      <div style={{ color: "#999", fontSize: 12 }}>{w.benefit}</div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div style={{ background: "#1a2744", borderRadius: 14, padding: 20, marginTop: 16, textAlign: "center" }}>
              <div style={{ fontSize: 16, fontWeight: 700, color: "#326CE5", marginBottom: 8 }}>TL;DR</div>
              <div style={{ fontSize: 14, color: "#ccc", lineHeight: 1.7 }}>
                EC2 = You rent computers and manage everything yourself.
                <br />
                Kubernetes = You hire a smart manager who runs your apps, heals crashes, scales traffic, and deploys updates - all automatically.
                <br />
                EKS = AWS runs Kubernetes FOR you, so you do not even manage K8s itself.
              </div>
            </div>
          </div>
        )}

        {tab === "components" && (
          <>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(120px, 1fr))", gap: 10, marginBottom: 20 }}>
              {k8sComponents.map(function(c, i) {
                return (
                  <div key={i} onClick={function() { setSelComp(i); }} style={{
                    background: c.bg,
                    border: "2px solid " + (selComp === i ? c.color : "transparent"),
                    borderRadius: 12, padding: 12, cursor: "pointer", textAlign: "center",
                    transition: "all 0.2s",
                    transform: selComp === i ? "scale(1.05)" : "scale(1)"
                  }}>
                    <div style={{ fontSize: 26, marginBottom: 3 }}>{c.icon}</div>
                    <div style={{ fontSize: 11, fontWeight: 600, color: c.color }}>{c.name}</div>
                  </div>
                );
              })}
            </div>

            {comp ? (
              <div style={{ background: comp.bg, border: "2px solid " + comp.color, borderRadius: 14, padding: 20 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
                  <h2 style={{ margin: 0, color: comp.color, fontSize: 20 }}>{comp.icon + " " + comp.name}</h2>
                  <button onClick={function() { setSelComp(null); }} style={{
                    background: "none", border: "1px solid " + comp.color,
                    color: comp.color, borderRadius: 8, padding: "3px 10px", cursor: "pointer"
                  }}>X</button>
                </div>

                <div style={{ background: "rgba(0,0,0,0.5)", borderRadius: 10, padding: 14, marginBottom: 12 }}>
                  <div style={{ color: "#FF9900", fontWeight: 700, marginBottom: 4, fontSize: 12 }}>REAL WORLD EXAMPLE</div>
                  <div style={{ fontSize: 13, lineHeight: 1.6 }}>{comp.realWorld}</div>
                </div>

                <div style={{ background: "rgba(255,255,255,0.04)", borderRadius: 10, padding: 14, marginBottom: 12 }}>
                  <div style={{ color: comp.color, fontWeight: 700, marginBottom: 4, fontSize: 12 }}>WHAT IS IT?</div>
                  <div style={{ fontSize: 13, lineHeight: 1.6 }}>{comp.what}</div>
                </div>

                <div style={{ background: "rgba(255,255,255,0.04)", borderRadius: 10, padding: 14 }}>
                  <div style={{ color: "#52B788", fontWeight: 700, marginBottom: 4, fontSize: 12 }}>KEY POINTS</div>
                  {comp.points.map(function(p, j) {
                    return (
                      <div key={j} style={{
                        fontSize: 12, lineHeight: 1.8, paddingLeft: 8,
                        borderLeft: "2px solid " + comp.color, marginBottom: 3
                      }}>{p}</div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div style={{ textAlign: "center", color: "#555", padding: 24, fontSize: 14 }}>
                Click any component above to learn about it
              </div>
            )}
          </>
        )}

        {tab === "where" && (
          <div>
            <div style={{ background: "#111827", borderRadius: 14, padding: 20, marginBottom: 16 }}>
              <h3 style={{ color: "#FF9900", marginTop: 0, fontSize: 16 }}>AWS Service = K8s Concept</h3>
              <p style={{ color: "#888", fontSize: 12, marginBottom: 16 }}>Every K8s concept maps to an AWS service. Here is how they connect:</p>
              {awsMapping.map(function(m, i) {
                return (
                  <div key={i} style={{
                    background: "rgba(255,255,255,0.03)", borderRadius: 10, padding: 14, marginBottom: 10,
                    borderLeft: "3px solid " + m.color
                  }}>
                    <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 8, marginBottom: 6 }}>
                      <span style={{ fontWeight: 700, color: "#FF9900", fontSize: 13 }}>{m.aws}</span>
                      <span style={{ fontWeight: 700, color: "#326CE5", fontSize: 13 }}>{m.icon + " " + m.k8s}</span>
                    </div>
                    <div style={{ color: "#999", fontSize: 12 }}>{m.desc}</div>
                  </div>
                );
              })}
            </div>

            <div style={{ background: "#1a2744", borderRadius: 14, padding: 20, textAlign: "center" }}>
              <div style={{ fontSize: 14, fontWeight: 700, color: "#326CE5", marginBottom: 10 }}>Updated Architecture Hierarchy</div>
              <div style={{ textAlign: "left", fontFamily: "monospace", fontSize: 12, lineHeight: 2.2, color: "#ccc" }}>
                <div>{"  "}AWS Account</div>
                <div>{"    "}Region (ap-south-1)</div>
                <div>{"      "}VPC (your network)</div>
                <div>{"        "}Public Subnets (ALB lives here)</div>
                <div>{"        "}Private Subnets (EKS nodes live here)</div>
                <div>{"          "}EKS Cluster</div>
                <div style={{ color: "#326CE5" }}>{"            "}Node Group (EC2 auto-scaling)</div>
                <div style={{ color: "#4CAF50" }}>{"              "}Pods (your app containers)</div>
                <div style={{ color: "#00BCD4" }}>{"              "}Services (stable endpoints)</div>
                <div style={{ color: "#FF5722" }}>{"              "}Ingress (URL routing)</div>
                <div style={{ color: "#FFD54F" }}>{"            "}Namespaces (prod / staging / dev)</div>
                <div>{"        "}ECR (container images)</div>
                <div>{"        "}RDS (database - still outside K8s)</div>
                <div>{"      "}IAM Roles for Service Accounts</div>
              </div>
            </div>
          </div>
        )}

        {tab === "flow" && (
          <div style={{ background: "#111827", borderRadius: 14, padding: 20 }}>
            <h3 style={{ color: "#326CE5", marginTop: 0, fontSize: 16 }}>Complete Flow: Code to Production on AWS + K8s</h3>
            {fullFlow.map(function(s, i) {
              return (
                <div key={i} style={{ marginBottom: 14 }}>
                  <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
                    <div style={{
                      minWidth: 38, height: 38, borderRadius: "50%",
                      background: "rgba(255,255,255,0.05)",
                      border: "2px solid " + s.color,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: 16
                    }}>{s.icon}</div>
                    <div>
                      <div style={{ fontWeight: 700, color: s.color, fontSize: 13 }}>
                        {"Step " + s.step + ": " + s.title}
                      </div>
                      <div style={{ color: "#999", fontSize: 12 }}>{s.desc}</div>
                    </div>
                  </div>
                  {i < fullFlow.length - 1 && (
                    <div style={{ paddingLeft: 17, color: "#444", fontSize: 14, lineHeight: "16px" }}>|</div>
                  )}
                </div>
              );
            })}

            <div style={{ background: "rgba(50,108,229,0.15)", borderRadius: 10, padding: 16, marginTop: 16, border: "1px solid #326CE5" }}>
              <div style={{ fontWeight: 700, color: "#326CE5", fontSize: 13, marginBottom: 6 }}>The Big Picture</div>
              <div style={{ fontSize: 12, color: "#ccc", lineHeight: 1.7 }}>
                Before K8s: You manage EC2s manually, deploy by hand, fix crashes yourself.
                <br /><br />
                After K8s: You just say "run 5 copies of my app" and Kubernetes handles everything - scheduling, healing, scaling, updating. AWS EKS runs Kubernetes itself so you do not even manage K8s.
                <br /><br />
                Your database (RDS) still runs OUTSIDE Kubernetes. K8s is mainly for your application code, not databases.
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}