// The learning path: phases in order, each with its topics.
// Topic content (background, explanation, terms, labs, resources, self-check) lives in data/topics-*.js, keyed by topic id.
window.PHASES = [
{
  "n": "Foundations",
  "intro": "The base every cloud security engineer stands on: operating systems, networks, cryptography, scripting and core security ideas.",
  "project": "Harden an EC2 Linux server against the CIS benchmark and script the checks in Python",
  "cert": "CompTIA Security+",
  "done": "You can explain a TLS handshake and harden a Linux server from memory",
  "topics": [
    ["l-shell", "Linux basics: shell, files and editors"],
    ["l-text", "Linux text tools: pipes, grep and logs"],
    ["l-users", "Linux users, groups and permissions"],
    ["l-process", "Linux processes, services and cron"],
    ["l-storage", "Linux packages, disks and memory"],
    ["l-net", "Linux networking and troubleshooting"],
    ["f-linux", "Linux administration and hardening"],
    ["f-network", "Networking: TCP/IP, DNS and HTTP"],
    ["f-crypto", "Cryptography and TLS"],
    ["f-scripting", "Python and Bash for automation"],
    ["g-start", "Git basics: your first commits"],
    ["g-branch", "Git branches, merging and conflicts"],
    ["g-remote", "GitHub: push, pull and pull requests"],
    ["g-undo", "Git: undoing mistakes"],
    ["f-git", "Git security: secrets and protected branches"],
    ["f-secfund", "Security fundamentals"]
  ]
},
{
  "n": "Networking concepts",
  "intro": "Networking in depth, because every cloud attack and defence travels over a network: models, addressing, routing, network security devices, VPNs and network attacks.",
  "project": "Design and document a subnet plan for a 3-tier app, then capture and explain its traffic with Wireshark",
  "cert": "Optional: CompTIA Network+ (your CCNA-level knowledge covers much of it)",
  "done": "You can subnet in your head and explain how a packet gets from a browser to a server in a private subnet",
  "topics": [
    ["n-osi", "The OSI and TCP/IP models"],
    ["n-subnet", "IP addressing, subnetting and CIDR"],
    ["n-routing", "Routing and switching: VLANs, OSPF and BGP"],
    ["n-devices", "Firewalls, IDS/IPS, proxies and load balancers"],
    ["n-vpn", "VPNs: IPsec, SSL VPN and WireGuard"],
    ["n-attacks", "Network attacks and defences"]
  ]
},
{
  "n": "AWS cloud engineering",
  "intro": "How AWS works and how to build on it properly: identity, networks, compute, storage, databases, serverless and infrastructure as code.",
  "project": "Build a 3-tier VPC app with Terraform, deployed by GitHub Actions using OIDC (no stored keys)",
  "cert": "AWS Solutions Architect – Associate (already held)",
  "done": "You can draw and build a multi-AZ VPC app without a tutorial",
  "topics": [
    ["a-global", "AWS global infrastructure and shared responsibility"],
    ["a-iam", "IAM basics: users, groups, roles and policies"],
    ["a-vpc", "VPC networking"],
    ["a-compute", "Compute: EC2, Auto Scaling and load balancers"],
    ["a-storage", "Storage: S3, EBS and EFS"],
    ["a-databases", "Databases: RDS, Aurora and DynamoDB"],
    ["a-serverless", "Serverless: Lambda, API Gateway and EventBridge"],
    ["a-wellarch", "The Well-Architected Framework"],
    ["a-terraform", "Infrastructure as code with Terraform"],
    ["a-cicd", "CI/CD with GitHub Actions and OIDC"]
  ]
},
{
  "n": "AWS cloud security",
  "intro": "Securing AWS in depth: identity, encryption, network defences, logging, threat detection, governance, compliance and incident response.",
  "project": "Auto-remediation: Config and EventBridge trigger Lambda to fix public S3 buckets and open security groups",
  "cert": "AWS Certified Security – Specialty",
  "done": "You can debug why a policy denies access and explain every layer of a defence-in-depth design",
  "topics": [
    ["s-iam", "IAM deep dive: policy evaluation, SCPs and boundaries"],
    ["s-kms", "Encryption with KMS and Secrets Manager"],
    ["s-s3", "S3 security and Macie"],
    ["s-netsec", "Network security: security groups, NACLs, WAF and Shield"],
    ["s-logging", "Logging: CloudTrail, Config and VPC Flow Logs"],
    ["s-detect", "Threat detection: GuardDuty, Security Hub, Inspector and Detective"],
    ["s-gov", "Governance: Organizations, Control Tower and CIS"],
    ["s-compliance", "Compliance: ISO 27001, SOC 2, PCI DSS and DPDP"],
    ["s-ir", "Cloud incident response"]
  ]
},
{
  "n": "Application security",
  "intro": "How web apps and APIs get attacked and how to build them safely, from the OWASP Top 10 to security testing in the development lifecycle.",
  "project": "Pen-test OWASP Juice Shop, write a professional findings report, then fix 3 bugs in code",
  "cert": "Optional: PortSwigger Burp Suite Certified Practitioner",
  "done": "You can find, exploit, explain and fix SQLi, XSS, SSRF, IDOR and broken authentication",
  "topics": [
    ["w-web", "How web apps work: HTTP, cookies, sessions and CORS"],
    ["w-owasp", "OWASP Top 10"],
    ["w-api", "API security and the OWASP API Top 10"],
    ["w-auth", "Authentication and authorisation: OAuth 2.0, OIDC and JWT"],
    ["w-threat", "Threat modelling and the secure SDLC"],
    ["w-testing", "Security testing: SAST, DAST, SCA and secrets scanning"],
    ["w-review", "Secure code review"]
  ]
},
{
  "n": "Containers and DevSecOps on ECS",
  "intro": "Containers from the ground up on the friendlier platform, ECS Fargate, where AWS runs the servers. Then building security gates into the delivery pipeline.",
  "project": "A pipeline that scans, signs and deploys to ECS Fargate, and blocks a vulnerable image or risky Terraform change",
  "cert": "No certification needed; the pipeline is the proof",
  "done": "A pull request can't deploy anything that fails a security gate",
  "topics": [
    ["d-docker", "Containers and Docker security"],
    ["d-ecr", "Amazon ECR and image scanning"],
    ["d-ecs", "ECS and Fargate fundamentals"],
    ["d-ecssec", "Securing ECS: task roles, secrets and networking"],
    ["d-pipeline", "DevSecOps pipeline: security gates in GitHub Actions"],
    ["d-supply", "Software supply chain: SBOM, signing and SLSA"],
    ["d-policy", "Policy as code: Checkov and OPA"]
  ]
},
{
  "n": "Kubernetes and EKS",
  "intro": "The harder step after ECS: Kubernetes concepts, then running and securing them on Amazon EKS.",
  "project": "A secure EKS cluster: RBAC, Pod Security, Kyverno verifying signed images, Falco, and pod IAM roles",
  "cert": "Optional: CKA, then CKS",
  "done": "You can explain every layer of EKS security and fix a misconfigured cluster",
  "topics": [
    ["k-basics", "Kubernetes fundamentals"],
    ["k-eks", "Amazon EKS architecture"],
    ["k-rbac", "Kubernetes RBAC and pod IAM roles"],
    ["k-podsec", "Network policies and Pod Security Standards"],
    ["k-admission", "Admission control with Kyverno and OPA Gatekeeper"],
    ["k-runtime", "Runtime security with Falco"],
    ["k-secrets", "Secrets in Kubernetes"]
  ]
},
{
  "n": "Detection, SIEM and response",
  "intro": "Finding attackers in logs and responding fast: SIEM, query languages, detection engineering, automation, attack simulation and forensics.",
  "project": "Simulate 5 cloud attacks, detect each one, and run an automated containment playbook",
  "cert": "Optional: Splunk Core Certified User",
  "done": "For each attack you can show the alert, the timeline and the containment",
  "topics": [
    ["r-siem", "SIEM and log pipelines"],
    ["r-query", "Query languages: SPL, KQL and SQL in Athena"],
    ["r-mitre", "MITRE ATT&CK and detection engineering"],
    ["r-soar", "Automated response (SOAR) with Step Functions"],
    ["r-attack", "Attack simulation: Stratus Red Team and Pacu"],
    ["r-forensics", "Cloud forensics"]
  ]
},
{
  "n": "Multi-cloud: Azure and Google Cloud",
  "intro": "With AWS solid, map the same ideas to Azure and Google Cloud, then secure identity and posture across all three.",
  "project": "Prowler posture scan across AWS, Azure and GCP, with findings merged into one report and fixes for the top risks",
  "cert": "AZ-104 or Google Associate Cloud Engineer, then AZ-500",
  "done": "You can explain any AWS security control's equivalent in Azure and GCP",
  "topics": [
    ["m-mapping", "Multi-cloud concepts and service mapping"],
    ["m-azure", "Azure core services"],
    ["m-azuresec", "Azure security: Entra ID, Defender for Cloud and Azure Policy"],
    ["m-gcp", "Google Cloud core services"],
    ["m-gcpsec", "Google Cloud security: Security Command Center and Org Policy"],
    ["m-federation", "Cross-cloud identity: workload identity federation"],
    ["m-cspm", "Multi-cloud posture management"]
  ]
},
{
  "n": "AI security and AI tools",
  "intro": "How large language models work, how AI features get attacked, how to secure AI workloads, and how to use AI safely in security work.",
  "project": "An LLM triage assistant for GuardDuty findings, with guardrails tested against prompt injection",
  "cert": "No standard certification yet; the project is the proof",
  "done": "You can attack and defend an LLM feature and explain the risks",
  "topics": [
    ["ai-llm", "How LLMs work, for security people"],
    ["ai-owasp", "OWASP Top 10 for LLM applications"],
    ["ai-secure", "Securing AI workloads on AWS"],
    ["ai-forsec", "Using AI in security work"],
    ["ai-gov", "AI governance and responsible use"]
  ]
},
{
  "n": "Cloud security projects",
  "intro": "Full build guides for portfolio projects: what you build, why companies care, the architecture, step-by-step build, testing, clean-up and the interview questions each project prepares you for.",
  "project": "Each guide here is a project",
  "cert": "A GitHub repo with a README, diagram and write-up for each project",
  "done": "Each project is public on GitHub and you can explain every design choice",
  "topics": [
    ["p-static", "Project: hardened static website on S3 and CloudFront"],
    ["p-iam", "Project: IAM least-privilege lab"],
    ["p-scanner", "Project: VPC security scanner"],
    ["p-linux", "Project: Linux CIS hardening script"]
  ]
},
{
  "n": "Mega project and corporate readiness",
  "intro": "Bring everything together in Bastion, and learn how security work actually runs inside a company.",
  "project": "Bastion: every tool connected, red-teamed and documented",
  "cert": "A finished portfolio",
  "done": "You can demo the whole platform in 10 minutes and answer any 'why' question",
  "topics": [
    ["x-bastion", "Building Bastion step by step"],
    ["x-workflow", "Corporate security workflow"],
    ["x-docs", "Security documents: design docs, threat models, RCAs and risk registers"],
    ["x-metrics", "Security metrics and reporting"],
    ["x-interview", "Interview strategy"]
  ]
}
];
