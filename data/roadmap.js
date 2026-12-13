// All learning content lives here. Edit this file to add or change topics, tools, projects and questions.
window.PH=[
{n:"0 · Foundations",t:["Linux admin: users, permissions, systemd, logs, SSH hardening","Networking refresh: TCP/IP, DNS, TLS handshake, HTTP, proxies, load balancers","Python and Bash for automation: boto3, requests, JSON, regex","Git and GitHub: branches, pull requests, code review","Security fundamentals: CIA triad, AAA, least privilege, defence in depth, cryptography basics (hashing, symmetric vs asymmetric, PKI)"],h:"Harden an EC2 Linux server against the CIS benchmark and script the checks in Python",c:"Finish CompTIA Security+",d:"You can explain a TLS handshake and harden a server from memory"},
{n:"1 · Cloud engineering core",t:["AWS deep: IAM, VPC design (subnets, routing, NAT, endpoints, peering, Transit Gateway), EC2, S3, RDS, DynamoDB, Lambda, ECS, API Gateway","Well-Architected Framework, especially the security and reliability pillars","Infrastructure as code: Terraform (state, modules, remote backend), CloudFormation basics","CI/CD with GitHub Actions, Docker basics","Multi-cloud mapping: the same concept across AWS, Azure and GCP, and Terraform providers for all three","Azure core: Entra ID, subscriptions and management groups, VNets, NSGs, VMs, Storage, App Service, AKS basics","Google Cloud core: projects and folders, IAM, VPC, Compute Engine, Cloud Storage, Cloud Run, GKE basics"],h:"Terraform a 3-tier VPC app deployed by GitHub Actions using OIDC (no stored keys), then rebuild its network layer in Azure and GCP",c:"AWS SAA already held; AZ-104 or Google Associate Cloud Engineer next",d:"You can draw and build a multi-AZ VPC app without a tutorial"},
{n:"2 · Cloud security",t:["IAM deep: policy evaluation logic, SCPs, permission boundaries, IAM Identity Center, cross-account roles, Access Analyzer","Data protection: KMS (key policies, envelope encryption), Secrets Manager, S3 security, Macie","Network security: security groups vs NACLs, WAF, Shield, Network Firewall, PrivateLink","Visibility: CloudTrail, Config, GuardDuty, Security Hub, Inspector, Detective, VPC Flow Logs","Governance: AWS Organizations, Control Tower, CIS AWS Foundations, CSPM concepts","Compliance: ISO 27001, SOC 2, PCI DSS, India's DPDP Act, shared responsibility model","Cloud incident response: isolate, snapshot, investigate, recover","Azure security: Defender for Cloud, Azure Policy, Key Vault, Entra ID Conditional Access and PIM","GCP security: Security Command Center, Organization Policy, Cloud KMS, VPC Service Controls","Cross-cloud identity: workload identity federation, no long-lived keys between clouds"],h:"Auto-remediation: Config and EventBridge trigger Lambda to fix public buckets and open security groups; the same idea with Azure Policy",c:"AWS Certified Security – Specialty, then AZ-500",d:"You can debug why a policy denies access and explain every layer of a defence-in-depth design"},
{n:"3 · Application security",t:["OWASP Top 10 and OWASP API Security Top 10: exploit and fix each one","Authentication and authorisation: OAuth 2.0, OIDC, JWT pitfalls, session security, MFA","Secure SDLC and threat modelling (STRIDE, data-flow diagrams)","SAST, DAST, SCA, secrets scanning: what each catches and misses","Secure code review in Python and JavaScript","Hands-on labs: PortSwigger Web Security Academy (free), OWASP Juice Shop"],h:"Pen-test Juice Shop, write a professional findings report, then fix 3 bugs in code",c:"Optional: PortSwigger BSCP later",d:"You can find, exploit, explain and fix SQLi, XSS, SSRF, IDOR and broken auth"},
{n:"4 · DevSecOps, containers and Kubernetes",t:["Docker security: minimal images, non-root, image scanning","Kubernetes and EKS: RBAC, network policies, Pod Security Standards, IRSA and Pod Identity, secrets; how AKS and GKE differ","Admission control with Kyverno or OPA Gatekeeper","Supply chain: SBOM (Syft), signing (cosign/Sigstore), SLSA levels","Policy as code: Checkov, Trivy config scanning, OPA/Conftest on Terraform","Runtime security with Falco","ECS Fargate security: task roles, secrets injection, networking, ECR scanning"],h:"A pipeline that blocks a vulnerable image or a risky Terraform change before it deploys",c:"Optional: CKA, then CKS",d:"A merge request can't deploy anything that fails a security gate"},
{n:"5 · Detection, SIEM and response",t:["SIEM concepts and query languages: Splunk SPL, KQL (Sentinel), SQL in Athena","Detection engineering: MITRE ATT&CK cloud matrix, Sigma rules, tuning false positives","SOAR: Step Functions and Lambda playbooks, Slack approvals","Attack simulation in a sandbox: Stratus Red Team, Pacu","Cloud forensics: EBS snapshots, memory capture, CloudTrail timelines"],h:"Simulate 5 attacks, detect each one, run an automated containment playbook",c:"Optional: Splunk Core User or SC-200",d:"You can show the alert, the timeline and the containment for each attack"},
{n:"6 · AI security and AI tools",t:["OWASP Top 10 for LLM applications: prompt injection, data leakage, excessive agency","Securing AI workloads: Bedrock guardrails, model access IAM, logging prompts safely","AI for security work: alert triage, log summarising, writing detections, reviewing IaC with an LLM","AI security posture management (AI-SPM) concepts","Responsible use: verifying AI output, keeping data private"],h:"An LLM triage assistant for GuardDuty findings, with guardrails tested against prompt injection",c:"No standard cert yet; the project is the proof",d:"You can attack and defend an LLM feature and explain the risks"},
{n:"7 · Mega project and interview readiness",t:["Build Bastion (below) in sprints","Corporate workflow simulation: tickets, design reviews, change requests, postmortems","Mock interviews: technical, scenario, system design, behavioural","Resume, LinkedIn and GitHub polish; one blog post per major project"],h:"Bastion: every tool connected, red-teamed and documented",c:"Interview-ready portfolio",d:"You can demo the whole platform in 10 minutes and answer any 'why' question"}
];

window.TT=[
["Vulnerability scanning","Nessus, OpenVAS, Qualys","Amazon Inspector, Trivy, Grype","Risk prioritisation in Wiz and Orca, Inspector code findings"],
["Posture management (CSPM/CNAPP)","Manual audits, spreadsheets, Scout Suite","Security Hub, Prowler, Wiz, Prisma Cloud, Microsoft Defender for Cloud","AI-SPM for AI workloads, natural-language posture queries"],
["SIEM and logs","Splunk, IBM QRadar, ArcSight","Microsoft Sentinel, Google SecOps, Elastic, Athena, OpenSearch","Microsoft Security Copilot, Gemini in Security Operations, Splunk AI Assistant"],
["Response and automation (SOAR)","Runbooks, shell scripts, cron","Step Functions, Lambda, Tines, Cortex XSOAR","LLM triage agents (Claude on Bedrock), auto-summarised incidents"],
["Application security","Burp Suite, OWASP ZAP, Fortify, Checkmarx","Semgrep, Snyk, SonarQube, GitHub CodeQL, Dependabot, Gitleaks, TruffleHog","GitHub Copilot Autofix, Snyk DeepCode AI, Semgrep Assistant"],
["Infrastructure as code and policy","Manual console, Ansible, CloudFormation","Terraform or OpenTofu, Checkov, OPA/Conftest, Kyverno","Amazon Q Developer and Claude for IaC review and generation"],
["Identity","Active Directory, LDAP, shared admin accounts","IAM Identity Center, Okta, Microsoft Entra ID, OIDC federation","Identity threat detection (ITDR), anomaly detection on sign-ins"],
["Containers and supply chain","VM images, golden AMIs","Docker, EKS, Trivy, Syft, cosign, Falco","AI-assisted base image upgrades and fix suggestions"],
["Ticketing and on-call","Email, Excel trackers","Jira, ServiceNow, PagerDuty, Slack ChatOps","AI summaries of tickets and postmortem drafts"]
];

window.PJ=[
["Beginner: prove one skill at a time",[
["B1 · Hardened static site","S3 and CloudFront with Origin Access Control, HTTPS, security headers, access logs","Phases 0–1 · free tier"],
["B2 · IAM least-privilege lab","Roles for 3 job types, MFA, the policy simulator, Access Analyzer; a write-up on why each permission exists","Phase 1 · free"],
["B3 · VPC security scanner (built)","Polish it: add tests, a README with a diagram, and Security Hub output","Phase 1 · free"],
["B4 · Linux CIS hardening script","Python checks against CIS controls with a pass/fail report","Phase 0 · free tier"]]],
["Intermediate: connect services into working systems",[
["I1 · Secure Terraform foundation","Remote state, modules, GitHub OIDC, Checkov in pull requests","Phase 1 · free"],
["I2 · Secure 3-tier web app","CloudFront, WAF, ALB, private EC2/ECS, Multi-AZ RDS, Secrets Manager, KMS; failover tested and measured","Phase 2 · a few dollars"],
["I3 · Auto-remediation engine","Config rules and EventBridge trigger Lambda fixes, Slack alerts, audit trail","Phase 2 · free tier"],
["I4 · DevSecOps pipeline","Semgrep, Gitleaks, Trivy, ZAP baseline, SBOM, cosign signing, deploy to ECS Fargate","Phases 3–4 · a few dollars"],
["I6 · Multi-cloud posture scan","Prowler across AWS, Azure and GCP, findings merged into one report with fixes for the top risks","Phase 2 · free"],
["I5 · Detection lab","CloudTrail into Athena, 10 detections mapped to MITRE, GuardDuty to Slack, attacks simulated with Stratus Red Team","Phase 5 · a few dollars"]]],
["Advanced: production-grade builds that become parts of Bastion",[
["A1 · Multi-account landing zone","Organizations, SCPs, Identity Center, central log archive and security account, CIS conformance pack","Phases 2 and 7"],
["A2 · Secure EKS platform","RBAC, Pod Security, Kyverno verifying signed images, Falco, IRSA","Phases 4 and 7 · run for hours, then destroy"],
["A3 · AI triage and SOAR","Step Functions playbooks plus an LLM that summarises findings and proposes actions for human approval","Phases 6 and 7"]]]
];

window.MG=[
["Accounts and identity","AWS Organizations with management, security, log-archive, dev and prod accounts; SCPs; IAM Identity Center SSO; no long-lived keys"],
["The app","A sample payments API: the public services on ECS Fargate, the internal risk-scoring service on EKS, API Gateway, Cognito with OIDC, RDS and DynamoDB, all encrypted with KMS"],
["Multi-cloud","An Azure Function and a GCP storage bucket join through workload identity federation with no keys. Defender for Cloud and Security Command Center findings flow into the same central detection pipeline"],
["Shift-left pipeline","GitHub Actions: Terraform plus Checkov and OPA, Semgrep, Gitleaks, Trivy, SBOM, cosign signing; a failed gate blocks the merge"],
["Runtime protection","WAF, GuardDuty, Inspector, Security Hub, Config CIS pack, Falco, Kyverno admission checks"],
["Detect and respond",'All logs go to the security account and are queried in Athena or OpenSearch. Detections are mapped to MITRE. Step Functions runs the playbooks, with Slack approval and an auto-created Jira or ServiceNow ticket',1],
["AI layer","An LLM triage agent summarises and ranks findings. The app's own AI chat feature is protected by guardrails and tested against the OWASP LLM Top 10"],
["Governance and proof","Threat model, risk register, compliance score before and after, red-team exercise with Pacu and Stratus Red Team, postmortem and RCA"]
];

window.FL=[["Ticket","A request comes in through Jira or ServiceNow with priority and SLA"],["Design review","Design doc, threat model, risk sign-off"],["Build as code","Terraform and app code on a branch"],["Pull request","Peer review plus automated security gates"],["Change request","CAB approval, rollback plan, change window"],["Deploy and monitor","Dashboards, alarms, on-call handover"],["Incident","Triage, contain, communicate, timeline"],["Postmortem","Blameless RCA, action items, metrics"],["Audit","Evidence packs for ISO 27001, SOC 2 or PCI"]];

window.IV=[
["Fundamentals (40)",["What happens when you type a URL into a browser, including DNS and TLS?","Symmetric vs asymmetric encryption: where does AWS KMS use each?"]],
["AWS and cloud engineering (50)",["Design a highly available VPC for a 3-tier app. Where do the NAT gateways go?","S3 bucket policy vs IAM policy vs ACL: which one wins?"]],
["Cloud security scenarios (60)",["GuardDuty reports an EC2 instance talking to a crypto-mining pool. Walk me through your next 30 minutes.","An access key was pushed to a public GitHub repo. What do you do?"]],
["IAM debugging (30)",["This role has s3:* but still gets AccessDenied. List every layer that could be denying it.","How do SCPs and permission boundaries differ?"]],
["Application security (50)",["Explain SSRF and how it led to the Capital One breach.","Where would you put SAST, DAST and SCA in a pipeline, and why?"]],
["Security system design (30)",["Design security for a 50-account AWS organisation.","Design a central logging and detection platform."]],
["Behavioural, STAR method (40)",["Tell me about an incident you handled under SLA pressure. (Use your AT&T experience.)","Tell me about a time you disagreed with a developer about a security fix."]]
];
