import { useState } from "react";

var tooltips = {
    "developer": { title: "Developer (You)", desc: "You write YAML config files and use kubectl to tell K8s what to do. You never touch individual servers.", color: "#fff" },
    "kubectl": { title: "kubectl", desc: "The command-line tool you use to talk to K8s. Like a remote control for your entire cluster. Example: kubectl apply -f deployment.yaml", color: "#FFD54F" },
    "api": { title: "API Server", desc: "The FRONT DOOR of the control plane. Every request goes through here - from you, from nodes, from everything. It validates and processes all commands.", color: "#EF5350" },
    "etcd": { title: "etcd", desc: "The BRAIN/MEMORY of K8s. A key-value database storing ALL cluster data - what pods exist, their status, configs. If etcd dies, K8s loses its memory.", color: "#FF9800" },
    "scheduler": { title: "Scheduler", desc: "The ROOM ALLOCATOR. When a new pod needs to run, the scheduler finds the best node for it based on CPU, RAM, and rules. Like a hotel receptionist assigning rooms.", color: "#AB47BC" },
    "controller": { title: "Controller Manager", desc: "The SUPERVISOR who constantly checks: Are there 5 pods running like you asked? Did one die? Let me create a new one! Runs multiple control loops.", color: "#26A69A" },
    "ccm": { title: "Cloud Controller Manager", desc: "Talks to AWS specifically. Creates load balancers, manages routes, attaches EBS volumes. The bridge between K8s and AWS.", color: "#FF9900" },
    "kubelet": { title: "kubelet", desc: "The BUILDING MANAGER on each node. It receives orders from the API server and makes sure the right containers are running on its node. Reports health back.", color: "#4CAF50" },
    "kproxy": { title: "kube-proxy", desc: "The TRAFFIC DIRECTOR on each node. Manages network rules so pods can talk to each other and to the outside world. Handles Service IP routing.", color: "#00BCD4" },
    "runtime": { title: "Container Runtime", desc: "The actual engine that runs containers (containerd/Docker). Like the electricity that actually powers the rooms. kubelet tells it: start this container.", color: "#7986CB" },
    "pod1": { title: "Pod (Your App)", desc: "One running copy of your application inside a container. Gets its own IP. Temporary - can be killed and recreated. This is what users actually interact with.", color: "#4CAF50" },
    "pod2": { title: "Pod (Your App - Replica)", desc: "Another copy of the same app. K8s spreads replicas across nodes for high availability. If Node 1 dies, this copy on Node 2 keeps serving users.", color: "#4CAF50" },
    "pod3": { title: "Pod (Different App)", desc: "A completely different microservice. Multiple apps can run on the same node. K8s manages resources so they do not interfere with each other.", color: "#2196F3" },
    "service": { title: "K8s Service", desc: "A stable address that routes to the right pods. Pods come and go, but the Service IP never changes. Like a phone number that follows you.", color: "#00BCD4" },
    "ingress": { title: "Ingress Controller", desc: "Routes external HTTP traffic. On AWS, this creates an ALB. Maps URLs to services: /api -> api-service, /web -> frontend-service.", color: "#FF5722" },
    "ecr": { title: "ECR (Container Registry)", desc: "AWS warehouse for your Docker images. When K8s creates a pod, it pulls the image from ECR. Like a library of app blueprints.", color: "#66BB6A" },
    "alb": { title: "AWS ALB", desc: "Application Load Balancer auto-created by the Ingress controller. Sits in public subnet, receives internet traffic, routes to K8s.", color: "#26A69A" },
    "ebs": { title: "EBS Volumes", desc: "Persistent storage that survives pod restarts. When a pod with a PVC is created, K8s asks AWS to attach an EBS volume to the node.", color: "#AB47BC" },
    "iam": { title: "IAM Roles (IRSA)", desc: "IAM Roles for Service Accounts. Gives pods AWS permissions without hardcoding keys. Pod needs S3 access? Attach an IAM role.", color: "#E91E63" },
    "hpa": { title: "Horizontal Pod Autoscaler", desc: "Watches CPU/memory usage. If pods are overloaded, it tells the Deployment to add more replicas. If traffic drops, it scales down. Automatic!", color: "#FFD54F" },
    "ca": { title: "Cluster Autoscaler", desc: "If there are not enough nodes to schedule new pods, it tells AWS to add more EC2 instances to the node group. Scales the actual machines.", color: "#FF9800" },
};

var Box = function(props) {
    var isActive = props.active === props.id;
    return (
        <div
            onClick={function() { props.onSelect(props.id); }}
            style={{
                background: isActive ? props.color + "33" : props.bg || "rgba(255,255,255,0.05)",
                border: "2px solid " + (isActive ? props.color : props.color + "66"),
                borderRadius: 10,
                padding: props.small ? "6px 10px" : "10px 14px",
                cursor: "pointer",
                textAlign: "center",
                transition: "all 0.2s",
                transform: isActive ? "scale(1.05)" : "scale(1)",
                minWidth: props.small ? 70 : 90,
            }}
        >
            <div style={{ fontSize: props.small ? 16 : 22 }}>{props.icon}</div>
            <div style={{ fontSize: props.small ? 9 : 11, fontWeight: 600, color: props.color, marginTop: 2 }}>{props.label}</div>
        </div>
    );
};

var Arrow = function(props) {
    return (
        <div style={{
            textAlign: "center",
            color: props.color || "#555",
            fontSize: props.size || 14,
            padding: props.horizontal ? "0 4px" : "2px 0",
            display: props.horizontal ? "flex" : "block",
            alignItems: "center"
        }}>
            {props.horizontal ? (props.left ? "<--" : "-->") : (props.up ? "^" : "|")}
            {props.label && (
                <span style={{ fontSize: 9, color: "#888", marginLeft: 4 }}>{props.label}</span>
            )}
        </div>
    );
};

var SectionLabel = function(props) {
    return (
        <div style={{
            background: props.color + "22",
            border: "1px dashed " + props.color,
            borderRadius: 10,
            padding: "12px 16px",
            marginBottom: 12,
        }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: props.color, marginBottom: 8 }}>
                {props.icon + " " + props.title}
            </div>
            {props.children}
        </div>
    );
};

export default function K8S() {
    var s = useState(null);
    var active = s[0];
    var setActive = s[1];
    var tip = active ? tooltips[active] : null;

    return (
        <div style={{ fontFamily: "system-ui, sans-serif", background: "#0a0e17", color: "#e0e0e0", minHeight: "100vh", padding: 12 }}>
            <div style={{ maxWidth: 920, margin: "0 auto" }}>
                <h1 style={{ textAlign: "center", color: "#326CE5", fontSize: 22, marginBottom: 2 }}>
                    How Kubernetes Manages Everything
                </h1>
                <p style={{ textAlign: "center", color: "#888", marginBottom: 16, fontSize: 12 }}>
                    Click any component to understand what it does
                </p>

                {tip && (
                    <div style={{
                        background: tip.color + "15",
                        border: "2px solid " + tip.color,
                        borderRadius: 12, padding: 14, marginBottom: 16
                    }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                            <span style={{ fontWeight: 700, color: tip.color, fontSize: 15 }}>{tip.title}</span>
                            <button onClick={function() { setActive(null); }} style={{
                                background: "none", border: "1px solid " + tip.color, color: tip.color,
                                borderRadius: 6, padding: "2px 8px", cursor: "pointer", fontSize: 11
                            }}>X</button>
                        </div>
                        <div style={{ fontSize: 13, color: "#ccc", marginTop: 6, lineHeight: 1.6 }}>{tip.desc}</div>
                    </div>
                )}

                {/* DEVELOPER */}
                <div style={{ textAlign: "center", marginBottom: 4 }}>
                    <Box id="developer" icon="👨‍💻" label="Developer (You)" color="#fff" active={active} onSelect={setActive} />
                </div>
                <Arrow />
                <div style={{ textAlign: "center", marginBottom: 4 }}>
                    <Box id="kubectl" icon="⌨️" label="kubectl" color="#FFD54F" active={active} onSelect={setActive} small />
                </div>
                <Arrow />

                {/* CONTROL PLANE */}
                <SectionLabel icon="🧠" title="CONTROL PLANE (The Brain - Managed by AWS EKS)" color="#EF5350">
                    <div style={{ display: "flex", justifyContent: "center", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
                        <Box id="api" icon="🚪" label="API Server" color="#EF5350" active={active} onSelect={setActive} small />
                        <Box id="etcd" icon="🧠" label="etcd" color="#FF9800" active={active} onSelect={setActive} small />
                        <Box id="scheduler" icon="📍" label="Scheduler" color="#AB47BC" active={active} onSelect={setActive} small />
                        <Box id="controller" icon="👀" label="Controller Mgr" color="#26A69A" active={active} onSelect={setActive} small />
                        <Box id="ccm" icon="☁️" label="Cloud Controller" color="#FF9900" active={active} onSelect={setActive} small />
                    </div>

                    <div style={{ display: "flex", justifyContent: "center", gap: 10, flexWrap: "wrap" }}>
                        <Box id="hpa" icon="📈" label="Pod Autoscaler" color="#FFD54F" active={active} onSelect={setActive} small />
                        <Box id="ca" icon="🖥️+" label="Cluster Autoscaler" color="#FF9800" active={active} onSelect={setActive} small />
                    </div>

                    <div style={{ fontSize: 10, color: "#999", textAlign: "center", marginTop: 8 }}>
                        You NEVER touch these directly. EKS manages them. They make all the decisions.
                    </div>
                </SectionLabel>

                <div style={{ display: "flex", justifyContent: "center", gap: 20, marginBottom: 4 }}>
                    <Arrow label="orders" />
                    <Arrow label="orders" />
                </div>

                {/* WORKER NODES */}
                <SectionLabel icon="🏗️" title="WORKER NODES (EC2 Instances - Where your apps actually run)" color="#4CAF50">
                    <div style={{ display: "flex", gap: 12, flexWrap: "wrap", justifyContent: "center" }}>

                        {/* Node 1 */}
                        <div style={{
                            background: "rgba(0,0,0,0.3)", border: "1px solid #4CAF5066",
                            borderRadius: 10, padding: 12, flex: "1 1 260px", maxWidth: 380
                        }}>
                            <div style={{ fontSize: 11, fontWeight: 700, color: "#4CAF50", marginBottom: 8, textAlign: "center" }}>
                                NODE 1 (EC2 Instance)
                            </div>

                            <div style={{ display: "flex", justifyContent: "center", gap: 6, marginBottom: 8, flexWrap: "wrap" }}>
                                <Box id="kubelet" icon="🤖" label="kubelet" color="#4CAF50" active={active} onSelect={setActive} small />
                                <Box id="kproxy" icon="🔀" label="kube-proxy" color="#00BCD4" active={active} onSelect={setActive} small />
                                <Box id="runtime" icon="⚙️" label="Runtime" color="#7986CB" active={active} onSelect={setActive} small />
                            </div>

                            <div style={{ fontSize: 9, color: "#888", textAlign: "center", marginBottom: 8 }}>
                                Every node has these 3 agents running
                            </div>

                            <div style={{ display: "flex", justifyContent: "center", gap: 6, flexWrap: "wrap" }}>
                                <Box id="pod1" icon="🫛" label="Pod: App v2" color="#4CAF50" active={active} onSelect={setActive} small />
                                <Box id="pod3" icon="🫛" label="Pod: API" color="#2196F3" active={active} onSelect={setActive} small />
                            </div>
                        </div>

                        {/* Node 2 */}
                        <div style={{
                            background: "rgba(0,0,0,0.3)", border: "1px solid #4CAF5066",
                            borderRadius: 10, padding: 12, flex: "1 1 260px", maxWidth: 380
                        }}>
                            <div style={{ fontSize: 11, fontWeight: 700, color: "#4CAF50", marginBottom: 8, textAlign: "center" }}>
                                NODE 2 (EC2 Instance)
                            </div>

                            <div style={{ display: "flex", justifyContent: "center", gap: 6, marginBottom: 8, flexWrap: "wrap" }}>
                                <Box id="kubelet" icon="🤖" label="kubelet" color="#4CAF50" active={active} onSelect={setActive} small />
                                <Box id="kproxy" icon="🔀" label="kube-proxy" color="#00BCD4" active={active} onSelect={setActive} small />
                                <Box id="runtime" icon="⚙️" label="Runtime" color="#7986CB" active={active} onSelect={setActive} small />
                            </div>

                            <div style={{ fontSize: 9, color: "#888", textAlign: "center", marginBottom: 8 }}>
                                Same 3 agents on every node
                            </div>

                            <div style={{ display: "flex", justifyContent: "center", gap: 6, flexWrap: "wrap" }}>
                                <Box id="pod2" icon="🫛" label="Pod: App v2" color="#4CAF50" active={active} onSelect={setActive} small />
                            </div>
                        </div>
                    </div>
                </SectionLabel>

                <div style={{ display: "flex", justifyContent: "center", gap: 6, margin: "8px 0" }}>
                    <Arrow label="connects to" />
                </div>

                {/* NETWORKING */}
                <SectionLabel icon="🌐" title="NETWORKING (How traffic reaches your pods)" color="#00BCD4">
                    <div style={{ display: "flex", justifyContent: "center", gap: 8, flexWrap: "wrap" }}>
                        <Box id="ingress" icon="🚪" label="Ingress" color="#FF5722" active={active} onSelect={setActive} small />
                        <Box id="service" icon="🔌" label="Service" color="#00BCD4" active={active} onSelect={setActive} small />
                        <Box id="alb" icon="⚖️" label="AWS ALB" color="#26A69A" active={active} onSelect={setActive} small />
                    </div>
                    <div style={{ fontSize: 10, color: "#999", textAlign: "center", marginTop: 8 }}>
                        Internet {">"} ALB {">"} Ingress {">"} Service {">"} Pod
                    </div>
                </SectionLabel>

                {/* AWS SERVICES */}
                <SectionLabel icon="☁️" title="AWS SERVICES (Connected to K8s)" color="#FF9900">
                    <div style={{ display: "flex", justifyContent: "center", gap: 8, flexWrap: "wrap" }}>
                        <Box id="ecr" icon="📦" label="ECR (Images)" color="#66BB6A" active={active} onSelect={setActive} small />
                        <Box id="ebs" icon="💾" label="EBS (Storage)" color="#AB47BC" active={active} onSelect={setActive} small />
                        <Box id="iam" icon="🔐" label="IAM Roles" color="#E91E63" active={active} onSelect={setActive} small />
                    </div>
                    <div style={{ fontSize: 10, color: "#999", textAlign: "center", marginTop: 8 }}>
                        K8s talks to these AWS services automatically via Cloud Controller Manager
                    </div>
                </SectionLabel>

                {/* FLOW SUMMARY */}
                <div style={{
                    background: "rgba(50,108,229,0.1)", border: "1px solid #326CE5",
                    borderRadius: 12, padding: 16, marginTop: 12
                }}>
                    <div style={{ fontWeight: 700, color: "#326CE5", fontSize: 13, marginBottom: 10 }}>
                        How K8s Manages Everything - The Loop
                    </div>
                    <div style={{ fontSize: 12, color: "#ccc", lineHeight: 2 }}>
                        <div><span style={{ color: "#FFD54F" }}>1.</span> You tell K8s: "Run 3 copies of my app" (via kubectl)</div>
                        <div><span style={{ color: "#EF5350" }}>2.</span> API Server receives the request, stores in etcd</div>
                        <div><span style={{ color: "#AB47BC" }}>3.</span> Scheduler picks which nodes have space for 3 pods</div>
                        <div><span style={{ color: "#4CAF50" }}>4.</span> kubelet on each chosen node pulls image from ECR and starts container</div>
                        <div><span style={{ color: "#00BCD4" }}>5.</span> Service gives pods a stable address, Ingress routes external traffic</div>
                        <div><span style={{ color: "#26A69A" }}>6.</span> Controller Manager constantly watches: "Are 3 pods running? Yes? Good."</div>
                        <div><span style={{ color: "#EF5350" }}>7.</span> Pod crashes! Controller detects it, tells Scheduler to create a new one</div>
                        <div><span style={{ color: "#FFD54F" }}>8.</span> Traffic spikes! HPA says: scale to 10 pods. Not enough nodes? Cluster Autoscaler adds EC2s</div>
                        <div><span style={{ color: "#66BB6A" }}>9.</span> New version? Rolling update replaces pods one by one, zero downtime</div>
                        <div><span style={{ color: "#fff" }}>10.</span> You sleep. K8s handles everything 24/7.</div>
                    </div>
                </div>

            </div>
        </div>
    );
}