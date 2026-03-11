import { useState } from "react";

const data = [
    {
        name: "AWS Account",
        icon: "☁️",
        color: "#FF9900",
        bg: "#232f3e",
        realWorld: "Think of AWS as a HUGE land development company. When you sign up, you get access to their entire catalog of services - like getting a membership to build anything you want.",
        what: "Your master account that holds everything. Billing happens here and you manage all your cloud resources from here.",
        hierarchy: "This is the TOP level. Everything else lives inside your AWS account.",
        points: ["One account = one bill", "You can have multiple accounts for different projects", "Root user has god-level access - protect it!"]
    },
    {
        name: "Region",
        icon: "🌍",
        color: "#527FFF",
        bg: "#1a2332",
        realWorld: "Imagine AWS has built data centers in different CITIES around the world - Mumbai, Virginia, Tokyo, London. Each city is a Region. You pick the city closest to your customers so your app is fast.",
        what: "A physical geographic location where AWS has data centers. Examples: us-east-1 (Virginia), ap-south-1 (Mumbai).",
        hierarchy: "AWS Account > Region",
        points: ["Pick a region close to your users for speed", "Prices differ by region", "ap-south-1 (Mumbai) is closest to India"]
    },
    {
        name: "Availability Zone",
        icon: "🏢",
        color: "#4FC3F7",
        bg: "#1b2838",
        realWorld: "Inside each city (Region), AWS has MULTIPLE separate buildings far enough apart that if one catches fire, the others are safe. These buildings are Availability Zones.",
        what: "Isolated data centers within a Region. Each Region has 2-6 AZs. Example: ap-south-1a, ap-south-1b.",
        hierarchy: "AWS Account > Region > AZ",
        points: ["Always use at least 2 AZs for high availability", "If one AZ goes down, your app survives in the other", "AZs are connected with super-fast private fiber"]
    },
    {
        name: "VPC",
        icon: "🏘️",
        color: "#00BCD4",
        bg: "#0d1b2a",
        realWorld: "A VPC is like your own PRIVATE GATED COMMUNITY inside the city. You decide the layout - where the roads go, who can enter, which houses go where. Nobody outside can access your stuff unless you allow it.",
        what: "Your own isolated virtual network in AWS. You define the IP range (CIDR block like 10.0.0.0/16 = 65,536 addresses). All your resources live inside a VPC.",
        hierarchy: "AWS Account > Region > VPC",
        points: ["One VPC spans multiple AZs", "You choose the IP range (CIDR block)", "Default VPC is auto-created, but make custom ones", "YOUR private network in the cloud"]
    },
    {
        name: "Subnet",
        icon: "🏠",
        color: "#52B788",
        bg: "#1b4332",
        realWorld: "Inside your gated community (VPC), you divide land into NEIGHBORHOODS. Some face the main road (public) - shops anyone can visit. Others are deep inside with no road access (private) - only residents can reach.",
        what: "A subdivision of your VPC IP range, placed in ONE specific AZ. Each subnet gets a smaller chunk of IPs.",
        hierarchy: "AWS Account > Region > VPC > Subnet",
        points: ["Public Subnet = route to Internet Gateway", "Private Subnet = NO direct internet access", "Each subnet lives in exactly ONE AZ", "Example: 10.0.1.0/24 = 256 addresses"]
    },
    {
        name: "Internet Gateway",
        icon: "🚪",
        color: "#FF5722",
        bg: "#3e1117",
        realWorld: "This is the MAIN GATE of your gated community. The only door connecting your private community to the outside world (internet). Without it, nothing inside your VPC can talk to the internet.",
        what: "A gateway allowing communication between your VPC and the public internet. One Internet Gateway per VPC.",
        hierarchy: "AWS Account > Region > VPC > IGW",
        points: ["One per VPC", "Public subnets route traffic through the IGW", "Without it, your VPC is completely isolated"]
    },
    {
        name: "NAT Gateway",
        icon: "🔁",
        color: "#AB47BC",
        bg: "#2a1033",
        realWorld: "Private houses cannot go to the main road directly. But sometimes they need to download updates. So they use a DELIVERY SERVICE (NAT Gateway) in the public area that fetches things and brings them back. Nobody from outside can use this door to come IN.",
        what: "Allows private subnet instances to access the internet outbound (like updates) while blocking all inbound traffic.",
        hierarchy: "VPC > Public Subnet > NAT Gateway",
        points: ["Lives in a PUBLIC subnet", "Private instances route outbound traffic through it", "ONE-WAY only - internet cannot come back in", "Costs money - consider NAT instances for small projects"]
    },
    {
        name: "Route Table",
        icon: "🗺️",
        color: "#FFD54F",
        bg: "#3e3500",
        realWorld: "These are ROAD SIGNS inside your community. They tell traffic: Want to go to the internet? Take the main gate. Want to go to a private house? Take the internal road. Without them, traffic has no idea where to go.",
        what: "A set of rules (routes) that determine where network traffic goes. Each subnet MUST have a route table.",
        hierarchy: "VPC > Subnet > Route Table",
        points: ["Public: 0.0.0.0/0 -> Internet Gateway", "Private: 0.0.0.0/0 -> NAT Gateway", "Every subnet needs one", "This is what MAKES a subnet public or private!"]
    },
    {
        name: "Security Group",
        icon: "🛡️",
        color: "#7986CB",
        bg: "#1a237e",
        realWorld: "A Security Group is like a PERSONAL BODYGUARD for each server. It checks every visitor: Are you allowed in? Which door (port) are you using? It remembers who went out, so return traffic is auto-allowed (stateful).",
        what: "A virtual firewall attached to individual resources (EC2, RDS, ALB). Controls inbound and outbound traffic.",
        hierarchy: "Attached to: EC2, RDS, ALB, etc.",
        points: ["STATEFUL - allow in = response auto-allowed out", "Default: blocks ALL inbound, allows ALL outbound", "Can reference other SGs!", "Web SG: port 80/443, DB SG: port 3306 from Web SG only"]
    },
    {
        name: "Network ACL",
        icon: "📋",
        color: "#EF9A9A",
        bg: "#4a1111",
        realWorld: "If Security Groups are personal bodyguards, NACLs are the NEIGHBORHOOD SECURITY GATE. They check everyone entering or leaving the entire neighborhood (subnet). They DO NOT remember faces - check BOTH ways every time (stateless).",
        what: "A firewall at the SUBNET level. Applies rules to ALL traffic entering or leaving a subnet.",
        hierarchy: "VPC > Subnet > NACL",
        points: ["STATELESS - must allow both inbound AND outbound", "Rules evaluated by number (lowest first)", "Applied to entire subnet, not individual instances", "Extra layer on top of Security Groups"]
    },
    {
        name: "EC2 Instance",
        icon: "🖥️",
        color: "#FF9800",
        bg: "#3e2700",
        realWorld: "An EC2 instance is a VIRTUAL COMPUTER you rent. Like renting a room in a building. You choose how powerful it is (CPU, RAM), install your own stuff, and run your website on it.",
        what: "Elastic Compute Cloud - a virtual server. You choose instance type (t2.micro, m5.large), OS (Linux/Windows), and subnet.",
        hierarchy: "VPC > Subnet > EC2",
        points: ["Lives in ONE subnet (one AZ)", "Gets private IP automatically", "Public IP only in public subnet if enabled", "Attach IAM Role + Security Group", "t2.micro = free tier!"]
    },
    {
        name: "IAM",
        icon: "🔐",
        color: "#E91E63",
        bg: "#3e1929",
        realWorld: "IAM is the SECURITY OFFICE of your company. It decides: WHO are you? (Authentication) and WHAT can you do? (Authorization). Like giving employees ID badges that only open certain doors.",
        what: "Global service managing users, groups, roles, and permissions. Controls who can access what.",
        hierarchy: "AWS Account > IAM (Global - not region-specific)",
        points: ["Users = individual people", "Groups = collection of users", "Roles = permissions for SERVICES (EC2 accessing S3)", "Policies = JSON permission documents", "ALWAYS use least privilege!"]
    },
    {
        name: "Load Balancer",
        icon: "⚖️",
        color: "#26A69A",
        bg: "#0a2e2a",
        realWorld: "Imagine a RESTAURANT with 3 kitchens. The load balancer is the HOST at the front door - they just direct customers evenly so no kitchen gets overwhelmed. If one closes, the host stops sending people there.",
        what: "Distributes incoming traffic across multiple EC2 instances. ALB works at HTTP level. Lives in public subnets, routes to private.",
        hierarchy: "VPC > Public Subnet > ALB",
        points: ["Sits in PUBLIC subnets (internet-facing)", "Routes to EC2 in PRIVATE subnets", "Health checks - stops routing to unhealthy instances", "ALB = HTTP/HTTPS, NLB = TCP/UDP"]
    },
    {
        name: "S3 Storage",
        icon: "📦",
        color: "#66BB6A",
        bg: "#1b3a1b",
        realWorld: "S3 is like an UNLIMITED STORAGE WAREHOUSE. Store any file - images, videos, backups. Each warehouse is a bucket. Bucket names must be unique across ALL of AWS worldwide.",
        what: "Object storage service. Not inside your VPC - global service accessed via URLs/APIs.",
        hierarchy: "AWS Account > S3 (Global service)",
        points: ["NOT inside your VPC - separate service", "Bucket names must be globally unique", "Can host static websites", "Use VPC Endpoints to access privately"]
    },
    {
        name: "RDS Database",
        icon: "🗄️",
        color: "#FFA726",
        bg: "#3e2a00",
        realWorld: "RDS is like hiring a DATABASE MANAGER. Instead of installing MySQL yourself, AWS does it - backups, updates, replication. You just use it. Always put it in the most private subnet.",
        what: "Managed database service. Supports MySQL, PostgreSQL, MariaDB, Oracle, SQL Server. AWS handles maintenance.",
        hierarchy: "VPC > Private Subnet > RDS",
        points: ["Always in PRIVATE subnets", "Multi-AZ = automatic failover", "SG: only allow from app servers", "Automated backups and snapshots"]
    }
];

const traffic = [
    { step: 1, icon: "👤", title: "User types your website URL", desc: "Someone opens www.yourapp.com in their browser", color: "#ffffff" },
    { step: 2, icon: "🌍", title: "DNS resolves to Load Balancer", desc: "Route 53 points domain to your ALB public IP", color: "#527FFF" },
    { step: 3, icon: "🚪", title: "Traffic hits Internet Gateway", desc: "Request enters your VPC through the main gate", color: "#FF5722" },
    { step: 4, icon: "📋", title: "NACL checks the traffic", desc: "Neighborhood security: Is port 443 allowed? Yes!", color: "#EF9A9A" },
    { step: 5, icon: "⚖️", title: "Load Balancer receives request", desc: "Host checks which EC2 is least busy", color: "#26A69A" },
    { step: 6, icon: "🛡️", title: "Security Group checks", desc: "ALB bodyguard: Port 443 from internet? Allowed.", color: "#7986CB" },
    { step: 7, icon: "🖥️", title: "EC2 processes the request", desc: "App server in PRIVATE subnet handles the logic", color: "#FF9800" },
    { step: 8, icon: "🛡️", title: "Another SG check", desc: "DB bodyguard: Port 3306 from App SG? Allowed.", color: "#7986CB" },
    { step: 9, icon: "🗄️", title: "Database query", desc: "EC2 fetches data from RDS in database subnet", color: "#FFA726" },
    { step: 10, icon: "👤", title: "Response sent back", desc: "Data flows back the same path to the browser", color: "#52B788" }
];

const hier = [
    { lv: 0, icon: "☁️", name: "AWS Account", desc: "Your master account", color: "#FF9900" },
    { lv: 1, icon: "🔐", name: "IAM", desc: "Security office (global)", color: "#E91E63" },
    { lv: 1, icon: "📦", name: "S3", desc: "Storage warehouse (global)", color: "#66BB6A" },
    { lv: 1, icon: "🌍", name: "Region", desc: "Choose a city (Mumbai)", color: "#527FFF" },
    { lv: 2, icon: "🏢", name: "Availability Zones", desc: "Separate buildings", color: "#4FC3F7" },
    { lv: 2, icon: "🏘️", name: "VPC", desc: "Your gated community", color: "#00BCD4" },
    { lv: 3, icon: "🚪", name: "Internet Gateway", desc: "Main gate to internet", color: "#FF5722" },
    { lv: 3, icon: "🗺️", name: "Route Tables", desc: "Road signs", color: "#FFD54F" },
    { lv: 3, icon: "📋", name: "NACLs", desc: "Neighborhood security", color: "#EF9A9A" },
    { lv: 3, icon: "🏠", name: "Subnets", desc: "Neighborhoods", color: "#52B788" },
    { lv: 4, icon: "⚖️", name: "Load Balancer", desc: "Restaurant host (public)", color: "#26A69A" },
    { lv: 4, icon: "🔁", name: "NAT Gateway", desc: "Delivery service (public)", color: "#AB47BC" },
    { lv: 4, icon: "🖥️", name: "EC2 Instances", desc: "Your computers (private)", color: "#FF9800" },
    { lv: 4, icon: "🗄️", name: "RDS Database", desc: "Your database (private)", color: "#FFA726" },
    { lv: 5, icon: "🛡️", name: "Security Groups", desc: "Bodyguard per resource", color: "#7986CB" }
];

export default function AWS() {
    const [sel, setSel] = useState(null);
    const [view, setView] = useState("cards");
    const item = sel !== null ? data[sel] : null;

    return (
        <div style={{ fontFamily: "system-ui, sans-serif", background: "#0a0e17", color: "#e0e0e0", minHeight: "100vh", padding: 16 }}>
            <div style={{ maxWidth: 880, margin: "0 auto" }}>
                <h1 style={{ textAlign: "center", color: "#FF9900", fontSize: 26, marginBottom: 2 }}>
                    AWS Cloud Architecture
                </h1>
                <p style={{ textAlign: "center", color: "#888", marginBottom: 20, fontSize: 13 }}>
                    Click any component to learn in simple language
                </p>

                <div style={{ display: "flex", justifyContent: "center", gap: 8, marginBottom: 20, flexWrap: "wrap" }}>
                    {["cards", "hierarchy", "traffic"].map(v => (
                        <button key={v} onClick={() => setView(v)} style={{
                            padding: "7px 18px", borderRadius: 20, border: "none", cursor: "pointer",
                            fontWeight: 600, fontSize: 13,
                            background: view === v ? "#FF9900" : "#1a2332",
                            color: view === v ? "#000" : "#ccc"
                        }}>
                            {v === "cards" ? "All Components" : v === "hierarchy" ? "Hierarchy" : "Traffic Flow"}
                        </button>
                    ))}
                </div>

                {view === "cards" && (
                    <>
                        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(130px, 1fr))", gap: 10, marginBottom: 20 }}>
                            {data.map((c, i) => (
                                <div key={i} onClick={() => setSel(i)} style={{
                                    background: c.bg,
                                    border: "2px solid " + (sel === i ? c.color : "transparent"),
                                    borderRadius: 12, padding: 14, cursor: "pointer", textAlign: "center",
                                    transition: "all 0.2s",
                                    transform: sel === i ? "scale(1.05)" : "scale(1)"
                                }}>
                                    <div style={{ fontSize: 28, marginBottom: 4 }}>{c.icon}</div>
                                    <div style={{ fontSize: 11, fontWeight: 600, color: c.color }}>{c.name}</div>
                                </div>
                            ))}
                        </div>

                        {item ? (
                            <div style={{ background: item.bg, border: "2px solid " + item.color, borderRadius: 14, padding: 20, marginBottom: 16 }}>
                                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
                                    <h2 style={{ margin: 0, color: item.color, fontSize: 20 }}>{item.icon + " " + item.name}</h2>
                                    <button onClick={() => setSel(null)} style={{
                                        background: "none", border: "1px solid " + item.color,
                                        color: item.color, borderRadius: 8, padding: "3px 10px", cursor: "pointer", fontSize: 13
                                    }}>X</button>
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
                                    <div style={{ color: "#4FC3F7", fontWeight: 700, marginBottom: 4, fontSize: 12 }}>WHERE IN THE HIERARCHY?</div>
                                    <div style={{ fontSize: 13, fontFamily: "monospace" }}>{item.hierarchy}</div>
                                </div>

                                <div style={{ background: "rgba(255,255,255,0.04)", borderRadius: 10, padding: 14 }}>
                                    <div style={{ color: "#52B788", fontWeight: 700, marginBottom: 4, fontSize: 12 }}>KEY POINTS</div>
                                    {item.points.map((p, j) => (
                                        <div key={j} style={{
                                            fontSize: 12, lineHeight: 1.8, paddingLeft: 8,
                                            borderLeft: "2px solid " + item.color, marginBottom: 3, opacity: 0.9
                                        }}>{p}</div>
                                    ))}
                                </div>
                            </div>
                        ) : (
                            <div style={{ textAlign: "center", color: "#555", padding: 30, fontSize: 14 }}>
                                Click any component above to learn about it
                            </div>
                        )}
                    </>
                )}

                {view === "hierarchy" && (
                    <div style={{ background: "#111827", borderRadius: 14, padding: 20, marginBottom: 20 }}>
                        <h3 style={{ color: "#FF9900", marginTop: 0, fontSize: 18 }}>The Hierarchy (Top to Bottom)</h3>
                        {hier.map((h, i) => (
                            <div key={i} onClick={() => {
                                var idx = data.findIndex(function(c) { return c.name.indexOf(h.name.split(" ")[0]) === 0; });
                                if (idx >= 0) { setSel(idx); setView("cards"); }
                            }} style={{
                                display: "flex", alignItems: "center",
                                marginLeft: h.lv * 28, marginBottom: 7, cursor: "pointer"
                            }}>
                                <div style={{ width: 18, height: 2, background: h.color, marginRight: 7 }} />
                                <span style={{ fontSize: 18, marginRight: 7 }}>{h.icon}</span>
                                <span style={{ fontWeight: 600, color: h.color, marginRight: 7, fontSize: 13 }}>{h.name}</span>
                                <span style={{ color: "#777", fontSize: 11 }}>- {h.desc}</span>
                            </div>
                        ))}
                    </div>
                )}

                {view === "traffic" && (
                    <div style={{ background: "#111827", borderRadius: 14, padding: 20, marginBottom: 20 }}>
                        <h3 style={{ color: "#FF9900", marginTop: 0, fontSize: 18 }}>How Traffic Flows (User to Your App)</h3>
                        {traffic.map(function(s, i) {
                            return (
                                <div key={i} style={{ marginBottom: 12 }}>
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
                                    {i < traffic.length - 1 && (
                                        <div style={{ paddingLeft: 17, color: "#444", fontSize: 14, lineHeight: "16px" }}>|</div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}