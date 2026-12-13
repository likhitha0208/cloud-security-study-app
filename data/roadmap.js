// Home page content: tools matrix, projects, mega project, corporate workflow and interview rounds.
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
["B1 · Hardened static site","S3 and CloudFront with Origin Access Control, HTTPS, security headers, access logs","Phases 0–2 · free tier"],
["B2 · IAM least-privilege lab","Roles for 3 job types, MFA, the policy simulator, Access Analyzer; a write-up on why each permission exists","Phase 2 · free"],
["B3 · VPC security scanner (built)","Polish it: add tests, a README with a diagram, and Security Hub output","Phase 2 · free"],
["B4 · Linux CIS hardening script","Python checks against CIS controls with a pass/fail report","Phase 0 · free tier"]]],
["Intermediate: connect services into working systems",[
["I1 · Secure Terraform foundation","Remote state, modules, GitHub OIDC, Checkov in pull requests","Phase 2 · free"],
["I2 · Secure 3-tier web app","CloudFront, WAF, ALB, private EC2/ECS, Multi-AZ RDS, Secrets Manager, KMS; failover tested and measured","Phase 3 · a few dollars"],
["I3 · Auto-remediation engine","Config rules and EventBridge trigger Lambda fixes, Slack alerts, audit trail","Phase 3 · free tier"],
["I4 · DevSecOps pipeline","Semgrep, Gitleaks, Trivy, ZAP baseline, SBOM, cosign signing, deploy to ECS Fargate","Phase 5 · a few dollars"],
["I5 · Detection lab","CloudTrail into Athena, 10 detections mapped to MITRE, GuardDuty to Slack, attacks simulated with Stratus Red Team","Phase 7 · a few dollars"],
["I6 · Multi-cloud posture scan","Prowler across AWS, Azure and GCP, findings merged into one report with fixes for the top risks","Phase 8 · free"]]],
["Advanced: production-grade builds that become parts of Bastion",[
["A1 · Multi-account landing zone","Organizations, SCPs, Identity Center, central log archive and security account, CIS conformance pack","Phases 3 and 11"],
["A2 · Secure EKS platform","RBAC, Pod Security, Kyverno verifying signed images, Falco, IRSA","Phases 6 and 11 · run for hours, then destroy"],
["A3 · AI triage and SOAR","Step Functions playbooks plus an LLM that summarises findings and proposes actions for human approval","Phases 9 and 11"]]]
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
