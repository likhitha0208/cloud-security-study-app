// Topic content for Containers and DevSecOps on ECS, and Kubernetes and EKS
Object.assign(window.TOPICS = window.TOPICS || {}, {
  "d-docker": {
    "bg": "Before containers, shipping an application meant shipping instructions: install this runtime, these libraries, this config, and hope the server matched the developer's laptop. Linux had the building blocks for isolation for years (chroot from the 1970s-80s, then namespaces and cgroups in the 2000s), and Docker, released in 2013, wrapped them into a simple tool for building and running packaged applications. The Open Container Initiative (OCI) was formed in 2015 to standardise the image and runtime formats so that images built with Docker run on any compatible runtime. Today almost every modern workload on AWS, from ECS to EKS to Lambda container images, runs from a container image. A cloud security engineer must understand what a container really is (and is not), because most container breaches come from weak images and dangerous runtime settings, not from exotic exploits.",
    "explain": [
      "A container is not a small virtual machine. A virtual machine has its own kernel running on a hypervisor. A container is just an ordinary Linux process that the kernel has been told to isolate. It shares the host's kernel with every other container on that host. That one fact explains most of container security: if a process inside a container can attack the shared kernel, or is given too many privileges, it can escape to the host and to every other container there.",
      {
        "h": "How isolation works: namespaces, cgroups and layers"
      },
      "**Namespaces** decide what a process can see. The PID namespace gives the container its own process list (its main process is PID 1), the network namespace gives it its own interfaces and routing table, the mount namespace gives it its own filesystem view, and the user namespace can map root inside the container to an unprivileged user outside. **Control groups (cgroups)** decide how much a process can use: CPU, memory, number of processes. Without a memory limit, one container can starve the whole host.",
      "On top of that, Linux **capabilities** split root's power into pieces (for example `CAP_NET_ADMIN` to change networking, `CAP_SYS_ADMIN` for many admin operations). Docker drops most capabilities by default. A **seccomp** profile filters which system calls the process may make, and Docker applies a default profile that blocks dozens of risky ones. AppArmor or SELinux add mandatory access control on top.",
      "An **image** is a stack of read-only filesystem **layers** plus metadata (which command to run, which user, which ports). Each instruction in a `Dockerfile` that changes files creates a new layer. When a container starts, the runtime adds a thin writable layer on top. Images are addressed by a **tag** (like `nginx:1.27`) which can be moved to point at different content, or by a **digest** (`sha256:...`) which is a hash of the content and can never change.",
      {
        "h": "A safer Dockerfile"
      },
      "Here is a multi-stage build for a small Python API. The first stage has build tools; the final stage contains only what the app needs to run, and runs as a non-root user.",
      {
        "code": "# Stage 1: build dependencies\nFROM python:3.12-slim AS build\nWORKDIR /app\nCOPY requirements.txt .\nRUN pip install --no-cache-dir --prefix=/install -r requirements.txt\n\n# Stage 2: minimal runtime image\nFROM python:3.12-slim\nRUN useradd --uid 10001 --no-create-home appuser\nWORKDIR /app\nCOPY --from=build /install /usr/local\nCOPY app/ ./app/\nUSER 10001\nEXPOSE 8080\nCMD [\"python\", \"-m\", \"app.main\"]",
        "lang": "dockerfile"
      },
      "Things to notice: a small base image means fewer packages and fewer vulnerabilities; `USER 10001` means a compromise of the app does not give root inside the container; nothing secret is copied in. In production you would also pin the base image by digest (`FROM python:3.12-slim@sha256:...`) so a rebuild cannot silently pull different content. Even smaller options are **distroless** images (no shell, no package manager) and minimal bases such as Alpine or Chainguard-style hardened images.",
      {
        "h": "Running containers safely"
      },
      "Many escapes come from how a container is started, not how it was built. Compare a dangerous run with a hardened one:",
      {
        "code": "# Dangerous: full host access in practice\ndocker run --privileged -v /var/run/docker.sock:/var/run/docker.sock myapp\n\n# Hardened\ndocker run --read-only --tmpfs /tmp \\\n  --cap-drop ALL --security-opt no-new-privileges \\\n  --user 10001 --memory 256m --pids-limit 100 myapp",
        "lang": "bash"
      },
      {
        "ul": [
          "`--privileged` gives the container all capabilities and access to host devices. It is effectively root on the host.",
          "Mounting `/var/run/docker.sock` lets the container talk to the Docker daemon, which can start a new privileged container that mounts the host's root filesystem. This is one of the most common real-world escape paths.",
          "`--cap-drop ALL` and `no-new-privileges` stop the process gaining extra powers, for example through setuid binaries.",
          "`--read-only` makes the root filesystem immutable, so an attacker cannot drop tools into it."
        ]
      },
      "Kernel bugs matter too. In 2019, CVE-2019-5736 in runc (the low-level runtime Docker uses) let a malicious container overwrite the host's runc binary and gain root on the host. The fix was to patch runc, which is why host and runtime patching is part of container security. **Rootless mode** runs the Docker daemon itself as a normal user, which limits the damage of such escapes.",
      {
        "h": "Common mistakes"
      },
      {
        "ul": [
          "Secrets baked into images. A `COPY .env` or `ENV DB_PASSWORD=...` stays in the image layers forever, even if a later `RUN rm` deletes the file: anyone who pulls the image can extract old layers with `docker save` or `docker history`. Use BuildKit secret mounts (`RUN --mount=type=secret,id=...`) at build time and a secrets service at run time.",
          "Using `latest` tags, so nobody knows which code is running.",
          "Huge base images full of compilers, shells and package managers that the app never uses.",
          "Running as root because the Dockerfile never sets `USER`.",
          "No resource limits, so one compromised container can mine cryptocurrency with all the host's CPU."
        ]
      },
      {
        "h": "Tools: traditional, current and AI-era"
      },
      "Traditional controls are the CIS Docker Benchmark and `docker-bench-security`. Current tooling includes **hadolint** (a Dockerfile linter), **Trivy** and **Grype** (vulnerability and misconfiguration scanners for images), **Docker Scout** (Docker's own image analysis) and **Dockle** (image best-practice checks). In the AI era, coding assistants will happily generate Dockerfiles; they often produce root users, `latest` tags and unpinned packages, so always lint and scan generated Dockerfiles exactly as you would hand-written ones. Some scanners now add AI-written fix suggestions, which are useful starting points but must be tested."
    ],
    "terms": [
      [
        "Container",
        "A normal Linux process isolated with namespaces and cgroups, sharing the host kernel. It packages an app with its dependencies."
      ],
      [
        "Image",
        "A read-only template for containers: a stack of filesystem layers plus metadata such as the start command and user."
      ],
      [
        "Layer",
        "One read-only filesystem change in an image, created by a Dockerfile instruction. Deleted files still exist in earlier layers."
      ],
      [
        "Dockerfile",
        "A text file of instructions (FROM, RUN, COPY, USER, CMD) that tells Docker how to build an image."
      ],
      [
        "Namespace",
        "A Linux kernel feature that limits what a process can see, such as other processes, network interfaces or mounts."
      ],
      [
        "cgroup (control group)",
        "A Linux kernel feature that limits how much CPU, memory and other resources a group of processes can use."
      ],
      [
        "Linux capabilities",
        "Pieces of root's power (such as CAP_NET_ADMIN or CAP_SYS_ADMIN) that can be granted or dropped individually."
      ],
      [
        "seccomp",
        "Secure computing mode: a kernel filter that blocks a process from making chosen system calls."
      ],
      [
        "OCI (Open Container Initiative)",
        "An industry body, formed in 2015, that standardises container image and runtime formats so images work across tools."
      ],
      [
        "Tag vs digest",
        "A tag (nginx:1.27) is a movable label; a digest (sha256:...) is a content hash that always identifies exactly the same image."
      ],
      [
        "Multi-stage build",
        "A Dockerfile with several FROM stages, where only the final, minimal stage becomes the shipped image."
      ],
      [
        "Distroless image",
        "A base image with only the app runtime and its libraries: no shell, no package manager, so fewer vulnerabilities and fewer tools for attackers."
      ],
      [
        "Container escape",
        "An attack where code inside a container gains control of the host or other containers, usually through privileged settings or kernel or runtime bugs."
      ],
      [
        "Rootless mode",
        "Running the container daemon and containers as an unprivileged user, so an escape lands as a normal user rather than root."
      ]
    ],
    "lab": {
      "title": "Build, break and harden a container",
      "cost": "Free",
      "steps": [
        "Open Play with Docker (labs.play-with-docker.com, free with a Docker Hub login) and add an instance. No install is needed. Alternatively use a free-tier Amazon Linux 2023 EC2 instance and run `sudo dnf install -y docker && sudo systemctl start docker`.",
        "Run `docker run --rm -it alpine sh`, then inside run `id`, `ps aux` and `cat /proc/1/cgroup`. Note you are root and see only your own processes.",
        "Write a Dockerfile that does `COPY secret.txt /` and then `RUN rm /secret.txt`. Build it, then run `docker history --no-trunc <image>` and `docker save <image> -o img.tar`; extract the tar and find the secret in an older layer.",
        "Rewrite it as the multi-stage, non-root Dockerfile from this topic (any small app works) and build it.",
        "Lint it with hadolint without installing anything: `docker run --rm -i hadolint/hadolint < Dockerfile`. Fix what it reports.",
        "Scan both images with Trivy: `docker run --rm -v /var/run/docker.sock:/var/run/docker.sock aquasec/trivy image <image>`. (Mounting the socket is acceptable here only because Trivy is a trusted tool in a throwaway lab.) Compare the counts for a full `python:3.12` base and a `-slim` base.",
        "Run your image hardened: `docker run --read-only --cap-drop ALL --security-opt no-new-privileges --user 10001 --memory 256m <image>` and confirm it still works.",
        "If you used EC2, terminate the instance when finished."
      ],
      "verify": "You can show the secret recovered from a deleted layer, a Trivy report where the slim, multi-stage image has clearly fewer vulnerabilities than the full one, and `docker exec <container> id` showing uid 10001."
    },
    "resources": [
      {
        "t": "Docker Engine security",
        "u": "https://docs.docker.com/engine/security/",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Docker building best practices",
        "u": "https://docs.docker.com/build/building/best-practices/",
        "k": "Docs",
        "free": true
      },
      {
        "t": "OWASP Docker Security Cheat Sheet",
        "u": "https://cheatsheetseries.owasp.org/cheatsheets/Docker_Security_Cheat_Sheet.html",
        "k": "Article",
        "free": true
      },
      {
        "t": "CIS Docker Benchmark",
        "u": "https://www.cisecurity.org/benchmark/docker",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Play with Docker",
        "u": "https://labs.play-with-docker.com/",
        "k": "Lab",
        "free": true
      },
      {
        "t": "Trivy (Aqua Security) on GitHub",
        "u": "https://github.com/aquasecurity/trivy",
        "k": "Tool",
        "free": true
      },
      {
        "t": "hadolint Dockerfile linter",
        "u": "https://github.com/hadolint/hadolint",
        "k": "Tool",
        "free": true
      }
    ],
    "check": [
      {
        "q": "What is the core security difference between a container and a virtual machine?",
        "a": "A virtual machine has its own kernel on a hypervisor, so an attacker must break the hypervisor to reach the host. A container is a process sharing the host kernel, isolated only by namespaces, cgroups, capabilities and seccomp. A kernel or runtime bug, or a dangerous setting such as --privileged, can therefore let a container escape to the host and to every other container on it."
      },
      {
        "q": "A developer says: I deleted the credentials file in a later RUN step, so the image is clean. Is it?",
        "a": "No. Each instruction creates a layer and earlier layers are kept, so the file still exists in the layer where it was copied. Anyone who can pull the image can extract it with docker save. The fix is to rotate the leaked credential, rebuild without it using BuildKit secret mounts, and delete the old image from the registry."
      },
      {
        "q": "Why is mounting /var/run/docker.sock into a container dangerous?",
        "a": "The socket is the API of the Docker daemon, which runs as root. A process that can talk to it can start a new privileged container that mounts the host's root filesystem, which gives full control of the host. It should be avoided except for tightly controlled tools, and never for application containers."
      },
      {
        "q": "Why pin images by digest rather than tag?",
        "a": "A tag is a movable pointer; the same tag can be repointed to different content, whether by a normal update or by an attacker who gains push access. A digest is a hash of the content, so pinning to it guarantees you run exactly the image you tested and scanned. Tools like Dependabot or Renovate can keep digests up to date."
      },
      {
        "q": "You are reviewing a container that runs as root with no resource limits. What changes do you ask for, and why?",
        "a": "Add a non-root USER in the Dockerfile so an app compromise does not give root in the container, which reduces escape risk. Drop all capabilities and set no-new-privileges, use a read-only root filesystem where possible, and set memory, CPU and PID limits so a compromised or buggy container cannot starve the host. I would also check the base image size and scan results."
      }
    ]
  },
  "d-ecr": {
    "bg": "Once you build images you need somewhere private and trusted to store them. Public registries such as Docker Hub have hosted malicious images (for example images with hidden cryptominers) and are subject to pull rate limits, so organisations keep their own registry. Amazon Elastic Container Registry (ECR), launched in 2015, is AWS's managed registry, integrated with IAM, KMS and vulnerability scanning. Because every ECS and EKS workload starts by pulling an image, the registry is a control point: whoever can push to it can run code in production, and whatever vulnerabilities sit in its images are deployed everywhere. A cloud security engineer must be able to lock down who can push and pull, make images tamper-resistant, and turn scan results into action.",
    "explain": [
      "ECR is a managed OCI registry. Each AWS account has one private registry per Region, at an address like `111122223333.dkr.ecr.ap-south-1.amazonaws.com`. Inside it you create **repositories**, one per image name (for example `orders-api`), and each repository holds many image versions identified by tags and digests. ECR also runs a separate **ECR Public** gallery (`public.ecr.aws`) where AWS and others publish public images; it is a useful, rate-limit-friendly alternative to Docker Hub for base images.",
      {
        "h": "Pushing and pulling"
      },
      "Docker and other clients authenticate to ECR with a short-lived token obtained through IAM, so there are no registry passwords to store:",
      {
        "code": "aws ecr create-repository --repository-name orders-api \\\n  --image-tag-mutability IMMUTABLE \\\n  --image-scanning-configuration scanOnPush=true \\\n  --encryption-configuration encryptionType=KMS\n\naws ecr get-login-password --region ap-south-1 | docker login \\\n  --username AWS --password-stdin 111122223333.dkr.ecr.ap-south-1.amazonaws.com\n\ndocker tag orders-api:1.4.0 111122223333.dkr.ecr.ap-south-1.amazonaws.com/orders-api:1.4.0\ndocker push 111122223333.dkr.ecr.ap-south-1.amazonaws.com/orders-api:1.4.0",
        "lang": "bash"
      },
      "The token is valid for 12 hours. Under the hood, pushing needs IAM actions such as `ecr:InitiateLayerUpload`, `ecr:UploadLayerPart`, `ecr:CompleteLayerUpload` and `ecr:PutImage`; pulling needs `ecr:GetAuthorizationToken`, `ecr:BatchGetImage` and `ecr:GetDownloadUrlForLayer`. Image layers are stored in Amazon S3 that AWS manages, which matters for networking (see below).",
      {
        "h": "Access control: identity and repository policies"
      },
      "Access is controlled two ways, just like S3 from the earlier S3 topic. **Identity-based policies** on users and roles say what they may do in ECR. **Repository policies** are resource-based policies attached to a repository, used mainly to allow other accounts or services to pull. A common pattern is one shared tooling account that holds images, with production accounts allowed to pull only:",
      {
        "code": "{\n  \"Version\": \"2012-10-17\",\n  \"Statement\": [{\n    \"Sid\": \"ProdAccountsPullOnly\",\n    \"Effect\": \"Allow\",\n    \"Principal\": {\"AWS\": \"arn:aws:iam::444455556666:root\"},\n    \"Action\": [\"ecr:BatchGetImage\", \"ecr:GetDownloadUrlForLayer\"]\n  }]\n}",
        "lang": "json"
      },
      "The security principle is that **only the CI/CD pipeline role can push**; humans and application roles can only pull. If a developer laptop can push to the production repository, an attacker who steals that laptop's credentials can replace the image.",
      {
        "h": "Making images tamper-resistant"
      },
      {
        "ul": [
          "**Tag immutability**: with `IMMUTABLE` set, a tag such as `1.4.0` cannot be overwritten. Without it, someone could push different content under a tag that production already trusts. Newer ECR settings also let you exclude certain tags (for example a moving `dev` tag) from immutability; check the docs for your Region.",
          "**Encryption**: images are always encrypted at rest, by default with AES-256 keys managed by ECR, or with a KMS key (`encryptionType=KMS`) when you need key policies and CloudTrail records of key use, as covered in the KMS topic. Encryption type is set at repository creation and cannot be changed later.",
          "**Lifecycle policies**: rules that expire old or untagged images. This reduces cost and also the number of stale, vulnerable images someone might deploy.",
          "**Pull through cache**: ECR can cache images from upstream registries (such as ECR Public, Docker Hub or Quay), so builds pull from your controlled, scanned copy rather than straight from the internet.",
          "**Replication**: copy images to other Regions or accounts for resilience, keeping the same controls in each."
        ]
      },
      {
        "h": "Image scanning"
      },
      "ECR offers two scanning modes. **Basic scanning** scans an image for operating system package vulnerabilities when it is pushed (scan on push) or on demand. Older documentation describes it using the open-source Clair engine; AWS has since moved basic scanning to its own engine. **Enhanced scanning** hands the job to **Amazon Inspector**, which scans both OS packages and programming-language packages (such as Python, Java and Node.js libraries) and keeps **rescanning continuously** as new CVEs are published, for a configured period after push or last pull. Findings go to Inspector, AWS Security Hub and EventBridge, so you can alert or block automatically. Enhanced scanning is billed through Inspector; check the current Inspector pricing page.",
      "Continuous rescanning matters because an image that was clean on Monday can become vulnerable on Tuesday when a new CVE is published, as happened to countless Java images with Log4Shell in December 2021. A scan only at build time misses that.",
      {
        "h": "Networking and common mistakes"
      },
      "Tasks in private subnets need a path to ECR. Without a NAT gateway, you need **VPC interface endpoints** for `com.amazonaws.<region>.ecr.api` and `com.amazonaws.<region>.ecr.dkr`, plus an **S3 gateway endpoint** because layers are downloaded from S3. Endpoint policies can then restrict which repositories may be reached.",
      {
        "ul": [
          "Mutable tags combined with deployments that reference tags, so what runs can change without anyone deploying.",
          "Repository policies with `\"Principal\": \"*\"`, which can make private images readable by any AWS account.",
          "Scanning turned on but nobody reading the findings; scanning only helps when a pipeline gate or alert acts on it.",
          "Developers able to push straight to production repositories, bypassing CI."
        ]
      },
      "Beyond AWS, the same ideas apply to other registries (Docker Hub, GitHub Container Registry, Harbor, JFrog Artifactory), and third-party scanners such as Trivy, Grype, Snyk and Wiz can scan ECR images. AI-era tools increasingly summarise scan output and prioritise fixes by whether the vulnerable package is actually loaded at runtime, which helps cut the noise of hundreds of low-impact CVEs."
    ],
    "terms": [
      [
        "Container registry",
        "A server that stores and serves container images, organised into repositories."
      ],
      [
        "Amazon ECR",
        "Elastic Container Registry: AWS's managed private OCI registry, with IAM authentication, encryption and scanning."
      ],
      [
        "Repository",
        "A collection in a registry holding all versions of one image name, such as orders-api."
      ],
      [
        "ECR Public",
        "AWS's public image gallery at public.ecr.aws, used to share images publicly and as an alternative source of base images."
      ],
      [
        "Repository policy",
        "A resource-based policy attached to an ECR repository that controls which principals, including other accounts, can push or pull."
      ],
      [
        "Tag immutability",
        "A repository setting that stops an existing tag being overwritten with different image content."
      ],
      [
        "Lifecycle policy",
        "Rules that automatically expire images, for example untagged images older than 14 days."
      ],
      [
        "Pull through cache",
        "An ECR feature that caches images from an upstream registry in your account, so you pull a controlled copy."
      ],
      [
        "CVE",
        "Common Vulnerabilities and Exposures: a public identifier for a known vulnerability, such as CVE-2021-44228 (Log4Shell)."
      ],
      [
        "Basic scanning",
        "ECR's built-in scan of operating system packages in an image, on push or on demand."
      ],
      [
        "Enhanced scanning",
        "ECR scanning performed by Amazon Inspector, covering OS and language packages and rescanning continuously as new CVEs appear."
      ],
      [
        "Amazon Inspector",
        "AWS's vulnerability management service that scans EC2 instances, ECR images and Lambda functions."
      ],
      [
        "VPC interface endpoint",
        "A private network interface in your VPC that reaches an AWS service without going through the internet or a NAT gateway."
      ]
    ],
    "lab": {
      "title": "A locked-down ECR repository with scanning",
      "cost": "Free tier",
      "steps": [
        "In a personal sandbox account with a budget alarm, open AWS CloudShell (it has the AWS CLI; recent CloudShell environments also include Docker, otherwise use your EC2 instance from the Docker lab).",
        "Create a repository with immutable tags and scan on push: `aws ecr create-repository --repository-name lab-app --image-tag-mutability IMMUTABLE --image-scanning-configuration scanOnPush=true`.",
        "Log in with `aws ecr get-login-password | docker login --username AWS --password-stdin <account>.dkr.ecr.<region>.amazonaws.com`, then pull an old image such as `python:3.8` (deliberately outdated), tag it as `lab-app:old` and push it.",
        "Read the findings: `aws ecr describe-image-scan-findings --repository-name lab-app --image-id imageTag=old` or in the console under ECR > Repositories > lab-app > the image > Vulnerabilities.",
        "Push a second image with the same tag `old` and confirm ECR refuses it because the tag is immutable.",
        "Add a lifecycle policy in the console (Repositories > lab-app > Lifecycle Policy) that expires untagged images after 1 day.",
        "Open CloudTrail Event history and filter by event source `ecr.amazonaws.com` to see your PutImage and GetAuthorizationToken calls.",
        "Do not enable enhanced scanning unless you have checked whether your account has an Inspector free trial; it is billed otherwise. Delete the repository at the end with `aws ecr delete-repository --repository-name lab-app --force`."
      ],
      "verify": "You have a scan findings list for the old image, an error message when you try to overwrite an immutable tag, and CloudTrail events showing who pushed the image."
    },
    "resources": [
      {
        "t": "What is Amazon Elastic Container Registry?",
        "u": "https://docs.aws.amazon.com/AmazonECR/latest/userguide/what-is-ecr.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Scan images for software vulnerabilities in Amazon ECR",
        "u": "https://docs.aws.amazon.com/AmazonECR/latest/userguide/image-scanning.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Private repository policies in Amazon ECR",
        "u": "https://docs.aws.amazon.com/AmazonECR/latest/userguide/repository-policies.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Preventing image tags from being overwritten in Amazon ECR",
        "u": "https://docs.aws.amazon.com/AmazonECR/latest/userguide/image-tag-mutability.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Scanning Amazon ECR container images with Amazon Inspector",
        "u": "https://docs.aws.amazon.com/inspector/latest/user/scanning-ecr.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Sync an upstream registry with an Amazon ECR private registry (pull through cache)",
        "u": "https://docs.aws.amazon.com/AmazonECR/latest/userguide/pull-through-cache.html",
        "k": "Docs",
        "free": true
      }
    ],
    "check": [
      {
        "q": "Explain the difference between ECR basic and enhanced scanning.",
        "a": "Basic scanning checks operating system packages when an image is pushed or on demand. Enhanced scanning uses Amazon Inspector, covers OS and programming-language packages, and keeps rescanning images as new CVEs are published, sending findings to Inspector, Security Hub and EventBridge. Enhanced is what you want for production because images become vulnerable after they are built; it is billed through Inspector."
      },
      {
        "q": "Your ECS service references orders-api:prod and the repository allows mutable tags. What is the risk and the fix?",
        "a": "Anyone with push access can push new content under the prod tag, and the next task start will run it without any deployment or review. Fix it by enabling tag immutability, deploying by unique version tag or digest, and restricting push permission to the CI/CD role only, with CloudTrail alerts on PutImage from any other principal."
      },
      {
        "q": "ECS tasks in a private subnet with no NAT gateway fail to pull images. What is missing?",
        "a": "They need VPC interface endpoints for ecr.api and ecr.dkr, and an S3 gateway endpoint because image layers are downloaded from S3. If logs go to CloudWatch, a logs endpoint is needed too. Security groups on the interface endpoints must allow HTTPS from the tasks."
      },
      {
        "q": "How would you set up ECR for a multi-account organisation?",
        "a": "Keep images in a central shared-services account. Repository policies grant pull-only access to workload accounts (or to the organisation using the aws:PrincipalOrgID condition), and only the pipeline role in the build account can push. Enable immutable tags, KMS encryption where key control is needed, enhanced scanning, and lifecycle policies to remove stale images."
      },
      {
        "q": "A critical CVE is published for a library inside an image already running in production. How do you find and respond?",
        "a": "With enhanced scanning, Inspector rescans and raises a finding, which flows to Security Hub and EventBridge so an alert fires. I would find every repository and running task using the affected image digest, assess exploitability, rebuild from a patched base or dependency, push a new immutable tag and redeploy. Then I would check logs for signs of exploitation before the patch."
      }
    ]
  },
  "d-ecs": {
    "bg": "Running containers on one laptop is easy; running hundreds across many servers, restarting them when they crash, spreading them across Availability Zones and connecting them to load balancers is not. That job is called container orchestration. AWS launched Amazon Elastic Container Service (ECS) in 2014 as its own orchestrator, and AWS Fargate in 2017 so that customers no longer had to manage the EC2 servers underneath. ECS with Fargate is the gentlest way into orchestration because AWS runs the control plane and the hosts, and everything is configured with familiar AWS concepts: IAM roles, security groups, subnets and CloudWatch. Understanding the ECS building blocks first makes Kubernetes, which comes in the next phase, much easier to learn.",
    "explain": [
      "ECS is an orchestrator: you describe what you want running, and ECS keeps reality matching that description. If a container crashes, ECS starts a replacement. If you ask for four copies, it keeps four running and spreads them across Availability Zones.",
      {
        "h": "The building blocks"
      },
      {
        "ul": [
          "**Cluster**: a logical grouping of capacity and workloads, for example `prod-cluster`. With Fargate it is just a namespace; there are no servers for you to see.",
          "**Task definition**: a versioned JSON document describing one or more containers: image, CPU and memory, ports, environment, logging, IAM roles. It is like a recipe. Each change creates a new revision (`orders-api:7`).",
          "**Task**: one running copy of a task definition. A task can hold several containers that share network and lifecycle, for example an app plus a log-shipping sidecar.",
          "**Service**: keeps a desired number of tasks running, replaces failed ones, registers them with a load balancer target group and performs rolling deployments.",
          "**Launch type / capacity provider**: where tasks run. **Fargate** means AWS provides the compute per task; **EC2** means tasks run on EC2 instances in your account that run the ECS agent."
        ]
      },
      {
        "h": "A task definition"
      },
      {
        "code": "{\n  \"family\": \"orders-api\",\n  \"requiresCompatibilities\": [\"FARGATE\"],\n  \"networkMode\": \"awsvpc\",\n  \"cpu\": \"256\",\n  \"memory\": \"512\",\n  \"executionRoleArn\": \"arn:aws:iam::111122223333:role/ordersExecRole\",\n  \"taskRoleArn\": \"arn:aws:iam::111122223333:role/ordersTaskRole\",\n  \"runtimePlatform\": {\"operatingSystemFamily\": \"LINUX\", \"cpuArchitecture\": \"ARM64\"},\n  \"containerDefinitions\": [{\n    \"name\": \"app\",\n    \"image\": \"111122223333.dkr.ecr.ap-south-1.amazonaws.com/orders-api:1.4.0\",\n    \"essential\": true,\n    \"portMappings\": [{\"containerPort\": 8080, \"protocol\": \"tcp\"}],\n    \"readonlyRootFilesystem\": true,\n    \"user\": \"10001\",\n    \"logConfiguration\": {\n      \"logDriver\": \"awslogs\",\n      \"options\": {\n        \"awslogs-group\": \"/ecs/orders-api\",\n        \"awslogs-region\": \"ap-south-1\",\n        \"awslogs-stream-prefix\": \"app\"\n      }\n    }\n  }]\n}",
        "lang": "json"
      },
      "Note the two roles. The **execution role** is used by ECS itself to pull the image from ECR, fetch secrets and write logs. The **task role** is what your application code uses to call AWS APIs. Keeping them separate is a key security idea, covered in depth in the next topic.",
      {
        "h": "Fargate and networking"
      },
      "With Fargate you choose a CPU and memory size per task and pay for what the task uses while it runs (check the current Fargate pricing page; it is not part of the free tier). AWS documents that each Fargate task runs in its own isolation boundary and does not share its kernel, CPU, memory or network interface with other tasks. That is a stronger default than many containers on one shared EC2 host, and it removes a whole class of work: no AMI patching, no SSH, no ECS agent upgrades. The trade-off is less control: you cannot run privileged containers, mount the host or install host-level agents.",
      "Fargate requires the **awsvpc network mode**: each task gets its own elastic network interface (ENI) with a private IP in your subnet, and its own **security group**. So the network controls you learned for EC2 apply per task. A typical layout puts an Application Load Balancer in public subnets and tasks in private subnets, with the task security group allowing traffic only from the load balancer's security group.",
      {
        "h": "Services, deployments and observability"
      },
      "A service performs a **rolling update** by default: when you register a new task definition revision and update the service, ECS starts new tasks, waits for them to pass load balancer health checks, then stops old ones. The **deployment circuit breaker** can automatically roll back if new tasks keep failing. Blue/green deployments are also available. Logs go to CloudWatch Logs through the `awslogs` driver (or to other destinations with the FireLens log router), and **Container Insights** adds CPU, memory and network metrics per service and task. Every ECS API call (`RunTask`, `UpdateService`, `RegisterTaskDefinition`) is recorded in CloudTrail, which is how you answer who deployed what.",
      {
        "h": "ECS compared with the alternatives"
      },
      "Compared with Lambda, ECS suits long-running services and jobs longer than Lambda's time limit, and you package a full container. Compared with Kubernetes, ECS has far fewer moving parts: no API server to secure, no cluster add-ons to upgrade, and permissions are plain IAM. Kubernetes offers portability and a huge ecosystem in exchange for that complexity, which is why it comes after ECS in this path.",
      {
        "h": "Security angle and common mistakes"
      },
      {
        "ul": [
          "Tasks given public IPs in public subnets when only the load balancer needs to be public.",
          "One broad IAM role reused as both execution role and task role for every service.",
          "Secrets placed in plain `environment` variables, visible to anyone who can describe the task definition.",
          "No log configuration, so there is nothing to investigate after an incident.",
          "Deploying `latest`, so a rollback does not actually roll back the code."
        ]
      },
      "Tooling: you can define ECS with the console, the AWS CLI, CloudFormation, AWS CDK, Terraform (as in the Terraform topic) or AWS Copilot CLI. AI assistants such as Amazon Q Developer can draft task definitions and Terraform for ECS, but every generated role and security group still needs a least-privilege review."
    ],
    "terms": [
      [
        "Container orchestration",
        "Automatically placing, starting, restarting, scaling and connecting containers across many machines."
      ],
      [
        "Amazon ECS",
        "Elastic Container Service: AWS's own container orchestrator, configured with AWS concepts such as IAM and security groups."
      ],
      [
        "AWS Fargate",
        "A serverless compute engine for containers: AWS runs the underlying servers and you pay per task for CPU and memory."
      ],
      [
        "Cluster (ECS)",
        "A logical grouping of tasks, services and capacity."
      ],
      [
        "Task definition",
        "A versioned JSON blueprint describing a task's containers, images, CPU, memory, networking, logging and IAM roles."
      ],
      [
        "Task",
        "One running instance of a task definition, containing one or more containers."
      ],
      [
        "Service (ECS)",
        "An ECS object that keeps a desired number of tasks running, replaces failed tasks and integrates with load balancers."
      ],
      [
        "Launch type",
        "Where tasks run: FARGATE (AWS-managed compute) or EC2 (instances in your account)."
      ],
      [
        "awsvpc network mode",
        "A networking mode where each task gets its own elastic network interface, private IP and security group."
      ],
      [
        "ENI",
        "Elastic network interface: a virtual network card in a VPC subnet with its own IP address and security groups."
      ],
      [
        "Execution role",
        "The IAM role ECS uses on your behalf to pull images, fetch secrets and send logs."
      ],
      [
        "Task role",
        "The IAM role whose credentials the application code inside the task uses to call AWS APIs."
      ],
      [
        "Rolling update",
        "A deployment that gradually replaces old tasks with new ones while keeping the service available."
      ],
      [
        "Container Insights",
        "A CloudWatch feature that collects metrics and logs for container clusters, services and tasks."
      ]
    ],
    "lab": {
      "title": "Run a container on ECS Fargate",
      "cost": "A few dollars; delete after",
      "steps": [
        "Use a personal sandbox account with a budget alarm. Fargate is not free, so do this lab in one sitting and delete everything at the end.",
        "In the ECS console choose Clusters > Create cluster, name it `lab`, and keep only AWS Fargate selected.",
        "Create a task definition (Task definitions > Create new): Fargate, Linux, 0.25 vCPU and 0.5 GB, one container named `web` with image `public.ecr.aws/nginx/nginx:stable` and port 80. Let the console create the execution role and leave logging on (CloudWatch).",
        "Create a security group in your default VPC that allows inbound TCP 80 from your own IP only.",
        "Run a standalone task: in the cluster choose Tasks > Run new task, pick your task definition, a public subnet, your security group, and turn Public IP on (fine for this short lab only; production tasks belong in private subnets behind a load balancer).",
        "Open the task, copy its public IP and browse to it; you should see the nginx welcome page. Look at the task's Logs tab to see your request.",
        "Run `aws ecs describe-tasks --cluster lab --tasks <task-id>` and find the ENI, private IP and task definition revision.",
        "Open CloudTrail Event history and find the RunTask and RegisterTaskDefinition events.",
        "Clean up: stop the task, delete the cluster, deregister the task definition, delete the security group and the CloudWatch log group."
      ],
      "verify": "The nginx page loads from the task's IP only from your own address, describe-tasks shows the task with its own ENI, and after cleanup the ECS console shows no running tasks or clusters."
    },
    "resources": [
      {
        "t": "What is Amazon Elastic Container Service?",
        "u": "https://docs.aws.amazon.com/AmazonECS/latest/developerguide/Welcome.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "AWS Fargate for Amazon ECS",
        "u": "https://docs.aws.amazon.com/AmazonECS/latest/developerguide/AWS_Fargate.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Amazon ECS task definitions",
        "u": "https://docs.aws.amazon.com/AmazonECS/latest/developerguide/task_definitions.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Learn how to create an Amazon ECS Linux task for the Fargate launch type",
        "u": "https://docs.aws.amazon.com/AmazonECS/latest/developerguide/getting-started-fargate.html",
        "k": "Lab",
        "free": true
      },
      {
        "t": "Amazon ECS task networking options for Fargate (awsvpc)",
        "u": "https://docs.aws.amazon.com/AmazonECS/latest/developerguide/task-networking-awsvpc.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Amazon ECS Workshop",
        "u": "https://ecsworkshop.com/",
        "k": "Lab",
        "free": true
      }
    ],
    "check": [
      {
        "q": "Explain cluster, task definition, task and service in ECS.",
        "a": "A cluster is a logical grouping of workloads and capacity. A task definition is a versioned blueprint for one or more containers, including image, resources, networking, logging and IAM roles. A task is a running instance of that blueprint. A service keeps a desired number of tasks running, replaces failures, connects them to a load balancer and handles rolling deployments."
      },
      {
        "q": "Why might a security team prefer Fargate over the EC2 launch type?",
        "a": "With Fargate, AWS manages and patches the hosts, so there are no AMIs, SSH keys or ECS agents for the customer to secure. Each task runs in its own isolation boundary without sharing a kernel with other tasks, and privileged containers and host mounts are not allowed. The trade-off is less control, such as no host-level security agents and higher per-unit compute cost."
      },
      {
        "q": "What is the difference between the execution role and the task role?",
        "a": "The execution role is used by the ECS agent or Fargate on the task's behalf to pull the image, fetch secrets for injection and write logs. The task role is assumed by the application code to call AWS services such as S3 or DynamoDB. Separating them means the app does not get image-pull or secret-fetching permissions it does not need, and vice versa."
      },
      {
        "q": "A new deployment keeps failing health checks. What does ECS do and how would you investigate?",
        "a": "With the deployment circuit breaker enabled, ECS stops the deployment and can roll back to the last working revision; otherwise it keeps retrying. I would check the service events tab, the stopped task reason, the container logs in CloudWatch, and the target group health check settings and security groups between the load balancer and tasks."
      },
      {
        "q": "Design the network layout for a public web API on ECS Fargate.",
        "a": "Put an Application Load Balancer in public subnets across at least two Availability Zones, with a security group allowing HTTPS from the internet. Run tasks in private subnets with no public IPs, using a security group that only allows the app port from the load balancer's security group. Give tasks outbound access through VPC endpoints for ECR, S3, CloudWatch Logs and Secrets Manager, or a NAT gateway if they need the internet."
      }
    ]
  },
  "d-ecssec": {
    "bg": "ECS gives you good defaults, but most real container incidents on AWS are not about breaking isolation; they are about over-privileged roles, leaked secrets and flat networks. When an attacker gets remote code execution in a container, for example through a vulnerable library, the first thing they do is look for credentials: environment variables, the credential endpoint, mounted files. Whatever IAM permissions the task has, the attacker now has. This topic applies the IAM, KMS and network security ideas from the AWS security phase specifically to ECS, which is exactly what interviewers probe when they ask how you would secure a containerised application.",
    "explain": [
      "Think of an ECS task as a small server that will eventually be compromised. The question is: when it is, what can the attacker reach? Three things decide that: the IAM permissions available to the task, the secrets it can see, and the network paths open to it.",
      {
        "h": "Task roles and how credentials reach containers"
      },
      "The **task role** is assumed by ECS on the task's behalf. Its temporary credentials are served to the containers from a special endpoint at `169.254.170.2`; the AWS SDKs find it through the `AWS_CONTAINER_CREDENTIALS_RELATIVE_URI` environment variable, which ECS sets automatically. Your code never sees a long-term key. The trust policy allows the ECS tasks service to assume the role, and should include conditions that stop the **confused deputy** problem, where another account tricks ECS into using your role:",
      {
        "code": "{\n  \"Version\": \"2012-10-17\",\n  \"Statement\": [{\n    \"Effect\": \"Allow\",\n    \"Principal\": {\"Service\": \"ecs-tasks.amazonaws.com\"},\n    \"Action\": \"sts:AssumeRole\",\n    \"Condition\": {\n      \"ArnLike\": {\"aws:SourceArn\": \"arn:aws:ecs:ap-south-1:111122223333:*\"},\n      \"StringEquals\": {\"aws:SourceAccount\": \"111122223333\"}\n    }\n  }]\n}",
        "lang": "json"
      },
      "Rules for task roles: **one role per service**, scoped to exactly the resources it uses (this bucket prefix, this table, this queue), never `*`. If a service needs nothing from AWS, give it no task role at all. The **execution role** should only be able to pull from its own ECR repositories, read the specific secrets it injects and write to its log group.",
      "On the **EC2 launch type** there is an extra trap: containers can often reach the instance metadata service (IMDS) and steal the **instance role** credentials, which usually have more permissions than any task. Block this by requiring IMDSv2 with a hop limit of 1, and for awsvpc tasks set `ECS_AWSVPC_BLOCK_IMDS=true` in the ECS agent configuration. This is one more reason Fargate is simpler: there is no instance role for tasks to steal.",
      {
        "h": "Secrets"
      },
      "Never put secrets in the `environment` section of a task definition. Task definitions are readable by anyone with `ecs:DescribeTaskDefinition`, appear in the console, and are often committed to Git. Instead use the `secrets` section, which tells ECS to fetch the value at task start from **Secrets Manager** or **SSM Parameter Store** and inject it as an environment variable:",
      {
        "code": "\"secrets\": [\n  {\"name\": \"DB_PASSWORD\",\n   \"valueFrom\": \"arn:aws:secretsmanager:ap-south-1:111122223333:secret:prod/orders/db-AbCdEf\"},\n  {\"name\": \"API_KEY\",\n   \"valueFrom\": \"arn:aws:ssm:ap-south-1:111122223333:parameter/prod/orders/api-key\"}\n]",
        "lang": "json"
      },
      "The execution role needs `secretsmanager:GetSecretValue` or `ssm:GetParameters` on exactly those ARNs, plus `kms:Decrypt` if a customer managed key encrypts them. Two limits to know: the value is fixed when the task starts, so after rotating a secret you must start new tasks (force a new deployment); and an attacker with code execution can still read the process environment. For the most sensitive secrets, have the app fetch them at runtime with the task role and keep them only in memory, using the AWS SDK or the Secrets Manager caching libraries.",
      {
        "h": "Network controls"
      },
      {
        "ul": [
          "Run tasks in **private subnets** with `assignPublicIp` disabled. Only load balancers live in public subnets.",
          "Give each service its own **security group** and reference security groups rather than CIDR ranges: the orders service accepts port 8080 only from the load balancer's group, and the database accepts 5432 only from the orders service's group.",
          "Control egress. A compromised task with open outbound internet can download tools and send data out. Use VPC endpoints for AWS services, restrict security group egress, and if internet egress is needed, send it through a NAT gateway with AWS Network Firewall or a proxy that allows only known domains.",
          "**ECS Service Connect** or a service mesh can add service-to-service TLS; the load balancer should terminate HTTPS with an ACM certificate."
        ]
      },
      {
        "h": "Hardening the task itself"
      },
      "Set `readonlyRootFilesystem: true`, a non-root `user`, and drop Linux capabilities with `linuxParameters`. Fargate already refuses privileged containers and host mounts, and only allows adding the `SYS_PTRACE` capability. **ECS Exec** gives an interactive shell into a running task through SSM Session Manager; it is very useful for debugging but is also a powerful access path. Enable it only where needed, restrict `ecs:ExecuteCommand` with IAM conditions on cluster and container, turn on session logging to CloudWatch or S3, and alert on the `ExecuteCommand` CloudTrail event in production.",
      {
        "h": "Detection and common mistakes"
      },
      "Turn on **GuardDuty Runtime Monitoring** for ECS (including Fargate, where GuardDuty manages a security agent sidecar for you): it watches processes, file access and network connections inside tasks and raises findings such as cryptomining or reverse shells. GuardDuty also flags task credentials being used from outside AWS. Third-party runtime tools (Sysdig, Aqua, Wiz, Prisma Cloud and others) offer similar coverage. AI-assisted investigation features in Security Hub and partner tools can summarise a chain of findings, but a human still decides on containment.",
      {
        "ul": [
          "One task role with `AdministratorAccess` shared across services.",
          "Secrets in plain environment variables or baked into images.",
          "Tasks with public IPs and security groups open to 0.0.0.0/0.",
          "ECS Exec enabled everywhere with no logging.",
          "On the EC2 launch type, IMDS reachable from containers."
        ]
      }
    ],
    "terms": [
      [
        "Task role",
        "The IAM role whose temporary credentials the application in an ECS task uses; served through the container credentials endpoint."
      ],
      [
        "Container credentials endpoint",
        "A link-local address (169.254.170.2) inside ECS tasks from which AWS SDKs fetch the task role's temporary credentials."
      ],
      [
        "Confused deputy",
        "An attack where a trusted service is tricked into using its permissions on behalf of someone who should not have them; prevented with aws:SourceArn and aws:SourceAccount conditions."
      ],
      [
        "IMDS",
        "Instance Metadata Service: the endpoint at 169.254.169.254 on EC2 that provides instance information and the instance role's credentials."
      ],
      [
        "Hop limit",
        "The IMDSv2 setting for how many network hops the token response may travel; a value of 1 stops containers behind an extra network hop from reaching IMDS."
      ],
      [
        "SSM Parameter Store",
        "A Systems Manager feature that stores configuration values and secrets (as SecureString parameters encrypted with KMS)."
      ],
      [
        "secrets field (ECS)",
        "The part of a container definition that tells ECS to fetch values from Secrets Manager or Parameter Store at task start and inject them as environment variables."
      ],
      [
        "Security group referencing",
        "Allowing traffic from another security group instead of an IP range, so rules follow the resources as they scale."
      ],
      [
        "Egress control",
        "Restricting outbound traffic from a workload, limiting data theft and tool downloads after a compromise."
      ],
      [
        "ECS Exec",
        "A feature that opens an interactive shell or runs a command inside a running ECS container through SSM Session Manager."
      ],
      [
        "GuardDuty Runtime Monitoring",
        "A GuardDuty feature that uses an agent to watch process, file and network activity inside EC2, EKS and ECS workloads and raise threat findings."
      ],
      [
        "ECS Service Connect",
        "An ECS feature that provides service discovery and a managed proxy for service-to-service traffic, including optional TLS."
      ]
    ],
    "lab": {
      "title": "Least-privilege task role and injected secret",
      "cost": "A few dollars; delete after",
      "steps": [
        "In your sandbox account, create a Secrets Manager secret `lab/demo` with a value like `{\"token\":\"hello\"}` (Secrets Manager charges per secret per month, so delete it the same day; check the pricing page).",
        "Create a task role `labTaskRole` with trust principal `ecs-tasks.amazonaws.com` plus the aws:SourceAccount condition, and an inline policy allowing only `s3:ListBucket` on one test bucket you own.",
        "Create an execution role from the managed policy `AmazonECSTaskExecutionRolePolicy` and add an inline policy allowing `secretsmanager:GetSecretValue` on only the `lab/demo` secret ARN.",
        "Register a Fargate task definition using image `public.ecr.aws/aws-cli/aws-cli:latest` with command `[\"s3\",\"ls\",\"s3://<your-bucket>\"]`, the two roles, a `secrets` entry mapping `DEMO_TOKEN` to the secret ARN, and awslogs logging.",
        "Run the task in the `lab` cluster from the previous lab (public subnet with public IP is acceptable for this short test). Check its CloudWatch log: the listing should succeed.",
        "Change the command to `[\"s3\",\"ls\"]` (list all buckets), register a new revision and run it. It should fail with AccessDenied, proving the role is scoped.",
        "Run `aws ecs describe-task-definition --task-definition <family>` and confirm the secret's value does not appear, only its ARN.",
        "Clean up: stop tasks, deregister the revisions, delete the cluster, the secret (`aws secretsmanager delete-secret --secret-id lab/demo --force-delete-without-recovery`), the roles and the log group."
      ],
      "verify": "One task revision succeeds and the broader one is denied in the logs, and the task definition JSON contains only the secret ARN, never the value."
    },
    "resources": [
      {
        "t": "Security in Amazon Elastic Container Service",
        "u": "https://docs.aws.amazon.com/AmazonECS/latest/developerguide/security.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Amazon ECS task IAM role",
        "u": "https://docs.aws.amazon.com/AmazonECS/latest/developerguide/task-iam-roles.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Amazon ECS task execution IAM role",
        "u": "https://docs.aws.amazon.com/AmazonECS/latest/developerguide/task_execution_IAM_role.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Pass sensitive data to an Amazon ECS container",
        "u": "https://docs.aws.amazon.com/AmazonECS/latest/developerguide/specifying-sensitive-data.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Monitor Amazon ECS containers with ECS Exec",
        "u": "https://docs.aws.amazon.com/AmazonECS/latest/developerguide/ecs-exec.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "GuardDuty Runtime Monitoring",
        "u": "https://docs.aws.amazon.com/guardduty/latest/ug/runtime-monitoring.html",
        "k": "Docs",
        "free": true
      }
    ],
    "check": [
      {
        "q": "An attacker gets remote code execution in an ECS Fargate task. Walk through what they can access and how you would have limited it.",
        "a": "They can read the process environment, including any injected secrets, and fetch the task role's credentials from the credentials endpoint. They can then call any AWS API the task role allows and reach any network destination the security group and routes allow. I would limit this with a narrowly scoped task role per service, secrets fetched at runtime for the most sensitive values, private subnets with tight egress, and GuardDuty Runtime Monitoring to detect the compromise quickly."
      },
      {
        "q": "Why is putting a database password in the environment section of a task definition a problem, and what should you do instead?",
        "a": "Task definitions are visible to anyone with DescribeTaskDefinition, appear in the console and in infrastructure code repositories, so the password leaks widely. Instead store it in Secrets Manager or Parameter Store and reference it in the secrets field, granting the execution role read access to only that ARN. Rotate the leaked password because it should be treated as exposed."
      },
      {
        "q": "On the EC2 launch type, why can a container be more dangerous than its task role suggests?",
        "a": "Containers may be able to reach the EC2 instance metadata service and take the instance role's credentials, which typically have broader permissions such as ECR and ECS agent access. The fix is to require IMDSv2 with a hop limit of 1 and block IMDS for awsvpc tasks with the ECS agent setting. Fargate avoids this because there is no instance role exposed to tasks."
      },
      {
        "q": "You rotated a secret in Secrets Manager but the ECS service still uses the old value. Why?",
        "a": "Secrets in the secrets field are injected once at task start, so running tasks keep the old value. You must force a new deployment so new tasks start and fetch the current value. Alternatively the application can fetch secrets at runtime with a cache that refreshes, which supports rotation without restarts."
      },
      {
        "q": "How would you control and audit ECS Exec in production?",
        "a": "Enable it only on services that truly need it, and allow ecs:ExecuteCommand only to a small on-call role with IAM conditions on the cluster and container name. Turn on session logging to an encrypted CloudWatch log group or S3 bucket, and alert on the ExecuteCommand CloudTrail event. Review sessions after incidents and disable Exec on sensitive services."
      }
    ]
  },
  "d-pipeline": {
    "bg": "For years security testing happened at the end: a separate team pen-tested an application just before release, found problems, and the release slipped or shipped anyway. As teams moved to deploying many times a day, that model broke, and the idea of DevSecOps grew: put automated security checks into the same CI/CD pipeline that builds and deploys code, so problems are caught on every pull request when they are cheapest to fix. The pipeline itself also became a target. Attacks such as the Codecov breach in 2021 and the compromise of the popular tj-actions/changed-files GitHub Action in March 2025 showed that whoever controls the pipeline controls production. This topic builds on the CI/CD and OIDC topic and the security testing topic, and turns those tools into gates that actually block a bad change.",
    "explain": [
      "A **security gate** is a pipeline step that can fail the build. A scan that only produces a report nobody reads is not a gate. The goal for this phase's project is simple to state: a pull request cannot deploy anything that fails a security gate. That needs two pieces: the checks themselves, and repository rules that make passing them mandatory.",
      {
        "h": "Which checks, and where"
      },
      {
        "ul": [
          "**Before commit**: a pre-commit hook running a secrets scanner such as Gitleaks, so keys never reach the remote at all.",
          "**On every pull request**: secrets scanning, SAST (Semgrep or CodeQL), SCA of dependencies (Dependabot, Trivy in filesystem mode, OSV-Scanner), infrastructure-as-code scanning (Checkov, covered in the policy-as-code topic) and a Dockerfile lint (hadolint).",
          "**After building the image**: an image vulnerability scan (Trivy or Grype) that fails on critical or high findings that have a fix available, then SBOM generation and signing (next topic).",
          "**On merge to main**: push the image to ECR by immutable tag, then deploy to ECS through an AWS role assumed with OIDC.",
          "**After deploy**: DAST against a staging URL (for example OWASP ZAP baseline scan), and runtime monitoring in production."
        ]
      },
      "Fast checks belong early, slow ones later. A pull request pipeline that takes 40 minutes will be bypassed; aim for a few minutes, and run deep scans nightly.",
      {
        "h": "A gated workflow"
      },
      {
        "code": "name: build-scan-deploy\non:\n  pull_request:\n  push:\n    branches: [main]\n\npermissions:\n  contents: read\n\njobs:\n  scan:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@<full-commit-sha>   # pin by SHA, not tag\n      - name: Secrets scan\n        run: docker run --rm -v \"$PWD:/repo\" zricethezav/gitleaks:latest detect --source /repo\n      - name: IaC scan\n        run: pip install checkov && checkov -d infra/ --quiet\n      - name: Build image\n        run: docker build -t app:${{ github.sha }} .\n      - name: Image scan (gate)\n        run: >\n          docker run --rm -v /var/run/docker.sock:/var/run/docker.sock aquasec/trivy\n          image --exit-code 1 --severity CRITICAL,HIGH --ignore-unfixed app:${{ github.sha }}\n\n  deploy:\n    needs: scan\n    if: github.ref == 'refs/heads/main'\n    runs-on: ubuntu-latest\n    environment: production          # can require a human approval\n    permissions:\n      contents: read\n      id-token: write               # only this job may request an OIDC token\n    steps:\n      - uses: aws-actions/configure-aws-credentials@<full-commit-sha>\n        with:\n          role-to-assume: arn:aws:iam::111122223333:role/gha-deploy-orders\n          aws-region: ap-south-1\n      - run: echo \"build, push to ECR by immutable tag, update ECS service\"",
        "lang": "yaml"
      },
      "Key points: `--exit-code 1` is what turns Trivy from a report into a gate. `--ignore-unfixed` avoids blocking on vulnerabilities nobody can fix yet (they are tracked, not ignored forever). The deploy job runs only after `scan` succeeds, only on main, and only it gets `id-token: write`. In a real pipeline you would pin images such as Trivy and Gitleaks to versions or digests rather than `latest`.",
      {
        "h": "Making gates mandatory"
      },
      "A failing check only blocks merges if the repository says so. In GitHub, use **branch protection rules** or **rulesets** on `main` to require pull requests, require the scan jobs as status checks, require at least one review, and block force pushes. Add a `CODEOWNERS` file so the security team must review changes to `.github/workflows/` and `infra/`. Without this, a developer can simply edit the workflow to delete the gate. In AWS, the OIDC trust policy for the deploy role (from the CI/CD topic) should only trust the `main` branch or the `production` environment, using the `sub` claim, for example `repo:my-org/orders:environment:production`. Then even a malicious workflow on a feature branch cannot get deploy credentials.",
      {
        "h": "Securing the pipeline itself"
      },
      {
        "ul": [
          "**Pin third-party actions to a full commit SHA.** In the tj-actions incident, attackers moved existing version tags to malicious code that dumped CI secrets into build logs; workflows pinned to a SHA were not affected.",
          "**Least-privilege GITHUB_TOKEN**: set `permissions: contents: read` at the top and grant more per job only when needed.",
          "**Avoid `pull_request_target` with checkout of the pull request's code**: it runs untrusted fork code with access to secrets, a well-known way to steal them.",
          "**No long-lived cloud keys** in repository secrets; use OIDC.",
          "**Treat script injection seriously**: never place untrusted values such as issue titles or branch names directly into `run:` scripts with expressions; pass them through environment variables.",
          "Keep self-hosted runners ephemeral and isolated; a persistent runner shared by public repositories can be taken over."
        ]
      },
      "The OWASP Top 10 CI/CD Security Risks project lists these and other pipeline attacks and is worth reading in full.",
      {
        "h": "Handling findings without killing velocity"
      },
      "Gates fail; the process around failure decides whether teams accept them. Define a clear policy (for example: block critical and high findings with a fix; warn on medium), allow time-limited, reviewed exceptions recorded in a file such as `.trivyignore` with a reason and expiry, and send results to one place (GitHub code scanning via SARIF, or Security Hub). Start new gates in warn-only mode, fix the backlog, then switch to blocking. AI-era tools help here: GitHub Copilot Autofix and similar features propose code fixes for SAST findings, and AI reviewers can comment on pull requests. They are useful accelerators, but their suggestions are code changes that must pass the same gates and human review."
    ],
    "terms": [
      [
        "DevSecOps",
        "Building security practices and automated checks into the development and operations workflow, rather than adding them at the end."
      ],
      [
        "Security gate",
        "A pipeline step that automatically fails the build or blocks the merge when a security check finds a problem above a set threshold."
      ],
      [
        "Shift left",
        "Moving security checks earlier in the development lifecycle, where problems are cheaper to fix."
      ],
      [
        "Pre-commit hook",
        "A script that Git runs on the developer's machine before a commit is created, used for fast checks such as secrets scanning."
      ],
      [
        "Branch protection / rulesets",
        "GitHub settings that enforce rules on branches, such as requiring pull requests, reviews and passing status checks before merging."
      ],
      [
        "Status check",
        "The pass or fail result of a CI job reported on a pull request; required checks must pass before merging."
      ],
      [
        "CODEOWNERS",
        "A GitHub file that names which people or teams must review changes to particular paths."
      ],
      [
        "GITHUB_TOKEN",
        "An automatic, short-lived token GitHub gives each workflow run; its permissions should be set to the minimum needed."
      ],
      [
        "Action pinning",
        "Referencing a third-party GitHub Action by full commit SHA so that a moved tag cannot change the code you run."
      ],
      [
        "pull_request_target",
        "A GitHub Actions trigger that runs in the context of the base repository with access to secrets; dangerous if it checks out and runs untrusted pull request code."
      ],
      [
        "SARIF",
        "Static Analysis Results Interchange Format: a standard JSON format for scanner findings, accepted by GitHub code scanning."
      ],
      [
        "Self-hosted runner",
        "A machine you operate that runs GitHub Actions jobs, instead of GitHub's hosted runners."
      ],
      [
        "Environment (GitHub)",
        "A named deployment target in GitHub, such as production, which can require approvals and hold its own secrets."
      ]
    ],
    "lab": {
      "title": "A pipeline that blocks a vulnerable image",
      "cost": "Free",
      "steps": [
        "Create a new public GitHub repository (GitHub-hosted runners are free for public repositories) with a small app and a Dockerfile based on an old image such as `python:3.8`.",
        "Add the `scan` job from this topic as `.github/workflows/ci.yml`. Look up the current commit SHA of `actions/checkout` on its releases page and pin it.",
        "Commit a fake AWS key such as `AKIAIOSFODNN7EXAMPLE` with a fake secret into a file on a branch, open a pull request and watch the Gitleaks step fail. Remove it.",
        "Watch the Trivy step fail on the old base image. Change the base to a current `-slim` image and see whether it passes; if some unfixable findings remain, note how `--ignore-unfixed` treats them.",
        "In Settings > Rules (or Branches), protect `main`: require a pull request, require the `scan` job to pass, and block force pushes.",
        "Try to merge a pull request with a failing scan and confirm the merge button is blocked.",
        "Optionally add an `environment: production` with a required reviewer and see the deploy job wait for approval (it can just echo a message; no AWS needed).",
        "Upload results to code scanning by adding Trivy's SARIF output and the `github/codeql-action/upload-sarif` action, then view them under Security > Code scanning."
      ],
      "verify": "A pull request with a leaked fake key or a vulnerable base image shows a red required check and cannot be merged, while a fixed pull request goes green and merges."
    },
    "resources": [
      {
        "t": "Security hardening for GitHub Actions",
        "u": "https://docs.github.com/en/actions/security-for-github-actions/security-guides/security-hardening-for-github-actions",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Configuring OpenID Connect in Amazon Web Services (GitHub)",
        "u": "https://docs.github.com/en/actions/deployment/security-hardening-your-deployments/configuring-openid-connect-in-amazon-web-services",
        "k": "Docs",
        "free": true
      },
      {
        "t": "OWASP Top 10 CI/CD Security Risks",
        "u": "https://owasp.org/www-project-top-10-ci-cd-security-risks/",
        "k": "Article",
        "free": true
      },
      {
        "t": "OWASP DevSecOps Guideline",
        "u": "https://owasp.org/www-project-devsecops-guideline/",
        "k": "Article",
        "free": true
      },
      {
        "t": "Trivy GitHub Action",
        "u": "https://github.com/aquasecurity/trivy-action",
        "k": "Tool",
        "free": true
      },
      {
        "t": "Gitleaks",
        "u": "https://github.com/gitleaks/gitleaks",
        "k": "Tool",
        "free": true
      },
      {
        "t": "About code scanning (GitHub)",
        "u": "https://docs.github.com/en/code-security/code-scanning/introduction-to-code-scanning/about-code-scanning",
        "k": "Docs",
        "free": true
      }
    ],
    "check": [
      {
        "q": "What makes a scan a gate rather than just a report?",
        "a": "A gate returns a failing exit code when findings exceed a defined threshold, and the repository requires that check to pass before merging or deploying. Without the non-zero exit code and the required status check, results are just informational. The threshold and exception process must be agreed so teams trust the gate."
      },
      {
        "q": "A developer could edit the workflow file to remove the security scan in their pull request. How do you stop that?",
        "a": "Protect main with rules requiring pull requests, reviews and specific required status checks, and use CODEOWNERS so changes to .github/workflows need security team approval. Scope the AWS deploy role's OIDC trust to the main branch or production environment so a modified workflow on a branch cannot get deploy credentials. Organisation-level required workflows or rulesets can also enforce scans centrally."
      },
      {
        "q": "Explain the tj-actions/changed-files incident and the lesson for pipelines.",
        "a": "In March 2025 attackers compromised this widely used GitHub Action and moved its version tags to malicious code that printed CI secrets into build logs, exposing secrets for public repositories using it. Workflows referencing the action by tag ran the malicious code; those pinned to a full commit SHA did not. The lessons are to pin actions by SHA, minimise secrets in CI by using OIDC, and restrict GITHUB_TOKEN permissions."
      },
      {
        "q": "Your new Trivy gate blocks every pull request because of 300 existing findings. What would you do?",
        "a": "Switch it to warn-only temporarily, then triage: block only critical and high findings with a fix available, use ignore-unfixed, and fix the base image, which often removes most findings at once. Record genuine exceptions with a reason, owner and expiry date. Once the backlog is under control, turn blocking back on so new issues are stopped."
      },
      {
        "q": "Why should only the deploy job have id-token: write?",
        "a": "That permission lets a job request an OIDC token that can be exchanged for AWS credentials. Limiting it to the deploy job, which runs only on main after scans pass, means scanning jobs that process untrusted code cannot obtain cloud credentials. It is least privilege applied inside the pipeline."
      }
    ]
  },
  "d-supply": {
    "bg": "Modern software is mostly other people's code: open-source libraries, base images, build tools and CI actions. A software supply chain attack compromises one of those links so the malicious code reaches every customer through normal, trusted updates. The SolarWinds attack, discovered in December 2020, inserted a backdoor during the vendor's build process, so signed, legitimate-looking updates carried it to thousands of organisations. Log4Shell in December 2021 showed that most organisations could not even answer which of their systems contained a vulnerable library, and the xz utils backdoor found in March 2024 showed a patient attacker becoming a trusted maintainer of a core open-source project. In response, the US Executive Order 14028 (May 2021) pushed SBOMs into the mainstream, and the industry built SLSA and Sigstore. A cloud security engineer is now expected to answer three questions about any running image: what is in it, who built it, and has it been changed since.",
    "explain": [
      "Supply chain security answers three questions with three tools. **What is in it?** An SBOM. **Who built it and how?** Provenance, described by the SLSA framework. **Has it been tampered with?** A signature that is verified before deployment.",
      {
        "h": "SBOM: the ingredients list"
      },
      "A **software bill of materials (SBOM)** is a machine-readable list of every component in a piece of software: package names, versions, licences and where they came from. The two main formats are **SPDX** (a Linux Foundation project and an ISO standard) and **CycloneDX** (an OWASP project). With SBOMs stored for every image, the Log4Shell question becomes a query instead of a week of manual searching. Generate one with Syft and scan it with Grype or Trivy:",
      {
        "code": "syft 111122223333.dkr.ecr.ap-south-1.amazonaws.com/orders-api:1.4.0 -o cyclonedx-json > sbom.json\ngrype sbom:./sbom.json --fail-on high",
        "lang": "bash"
      },
      "Amazon Inspector can also export SBOMs for scanned resources. A related document, **VEX** (Vulnerability Exploitability eXchange), states whether a known vulnerability in a component actually affects the product, which helps cut false alarms.",
      {
        "h": "Signing with Sigstore and cosign"
      },
      "Signing proves an image came from your pipeline and has not changed. Traditional signing needs long-lived private keys that must be protected and rotated, which is why many teams never did it. **Sigstore**, an open-source project under the OpenSSF, made **keyless signing** practical:",
      {
        "ul": [
          "The CI job proves its identity with an OIDC token (the same mechanism as GitHub-to-AWS OIDC).",
          "**Fulcio**, Sigstore's certificate authority, issues a certificate valid for about ten minutes that binds a fresh key pair to that identity, for example the exact workflow file and branch.",
          "**cosign** signs the image digest and stores the signature in the registry next to the image.",
          "The signing event is recorded in **Rekor**, a public, append-only transparency log, so it can be audited later and the short-lived certificate can still be trusted."
        ]
      },
      {
        "code": "# In GitHub Actions (job needs permissions: id-token: write)\ncosign sign --yes 111122223333.dkr.ecr.ap-south-1.amazonaws.com/orders-api@sha256:abc123...\n\n# Anywhere, before deploying\ncosign verify \\\n  --certificate-identity \"https://github.com/my-org/orders/.github/workflows/release.yml@refs/heads/main\" \\\n  --certificate-oidc-issuer \"https://token.actions.githubusercontent.com\" \\\n  111122223333.dkr.ecr.ap-south-1.amazonaws.com/orders-api@sha256:abc123...",
        "lang": "bash"
      },
      "Always sign and verify the **digest**, not a tag. Verifying only that a signature exists is not enough: you must check **who** signed, which is what the identity and issuer flags do. On AWS, the alternative is **AWS Signer** with the **Notation** client from the CNCF Notary Project, which signs ECR images with keys managed by AWS. Verification in Kubernetes is done at admission time, which you will build in the admission control topic. ECS has no built-in signature check at task start, so for ECS the verification step lives in the pipeline just before deployment.",
      {
        "h": "Provenance and SLSA"
      },
      "**Provenance** is a signed statement describing how an artifact was built: which source repository and commit, which build platform, which workflow and inputs. It is usually written as an **in-toto attestation**. **SLSA** (Supply-chain Levels for Software Artifacts, pronounced salsa), started by Google and now under the OpenSSF, defines levels of build integrity. In SLSA v1.0 the Build track has:",
      {
        "ul": [
          "**Build L1**: provenance exists, showing how the package was built.",
          "**Build L2**: the build runs on a hosted build platform that generates and signs the provenance itself.",
          "**Build L3**: the build platform is hardened so that builds are isolated from each other and secrets used to sign provenance are not reachable by the user-defined build steps."
        ]
      },
      "GitHub's **artifact attestations** (the `actions/attest-build-provenance` action) generate signed SLSA provenance using Sigstore, and `gh attestation verify` checks it. GitHub documents this as reaching SLSA Build Level 2, and Level 3 when combined with reusable workflows that isolate the build.",
      {
        "h": "Common mistakes and the wider picture"
      },
      {
        "ul": [
          "Signing images but never verifying them before deployment, which provides no protection.",
          "Verifying a signature without pinning the signer's identity, so any Sigstore user's signature would pass.",
          "Generating SBOMs and throwing them away instead of storing them for later queries.",
          "Ignoring the build inputs: unpinned base images, unpinned actions and dependency confusion (an attacker publishing a public package with the same name as your internal one)."
        ]
      },
      "Other useful tools are **OpenSSF Scorecard**, which rates the security practices of open-source projects you depend on, Dependabot and Renovate for controlled dependency updates, and private package mirrors such as AWS CodeArtifact. In the AI era, supply chain risk extends to models and datasets: model files downloaded from public hubs can contain malicious code (for example in unsafe serialisation formats), and AI coding assistants can suggest package names that do not exist, which attackers then register. The same principles apply: know what you use, pin it, verify its origin."
    ],
    "terms": [
      [
        "Software supply chain",
        "Everything that goes into building and delivering software: source code, dependencies, base images, build tools, CI systems and registries."
      ],
      [
        "Supply chain attack",
        "An attack that compromises a trusted component or build step so malicious code reaches users through normal updates."
      ],
      [
        "SBOM",
        "Software bill of materials: a machine-readable list of all components and versions inside a piece of software."
      ],
      [
        "SPDX",
        "Software Package Data Exchange: an SBOM format maintained by the Linux Foundation and published as an ISO standard."
      ],
      [
        "CycloneDX",
        "An OWASP SBOM format designed for security use cases, also able to describe services and vulnerabilities."
      ],
      [
        "VEX",
        "Vulnerability Exploitability eXchange: a statement of whether a known vulnerability actually affects a given product."
      ],
      [
        "Sigstore",
        "An OpenSSF open-source project providing free signing infrastructure: cosign, the Fulcio certificate authority and the Rekor transparency log."
      ],
      [
        "cosign",
        "Sigstore's command-line tool for signing and verifying container images and other artifacts."
      ],
      [
        "Keyless signing",
        "Signing with a short-lived certificate tied to an OIDC identity, so there is no long-lived private key to protect."
      ],
      [
        "Transparency log",
        "A public, append-only log (Rekor for Sigstore) recording signing events so they can be audited."
      ],
      [
        "Provenance",
        "Verifiable information about where, when and how an artifact was built, including source commit and build platform."
      ],
      [
        "in-toto attestation",
        "A standard signed format for statements about software artifacts, such as provenance or test results."
      ],
      [
        "SLSA",
        "Supply-chain Levels for Software Artifacts: an OpenSSF framework of levels for build integrity and provenance."
      ],
      [
        "AWS Signer and Notation",
        "AWS's managed signing service and the Notary Project's client used with it to sign and verify container images in ECR."
      ],
      [
        "Dependency confusion",
        "An attack where a public package is published with the same name as a private internal one so build tools fetch the attacker's version."
      ]
    ],
    "lab": {
      "title": "SBOM, keyless signing and verification in GitHub Actions",
      "cost": "Free",
      "steps": [
        "Reuse your public repository from the pipeline lab. Add a job that builds the image and pushes it to GitHub Container Registry (`ghcr.io/<you>/<repo>`) using `GITHUB_TOKEN` with `packages: write`; this keeps the lab free.",
        "Add the step `anchore/sbom-action` (pinned by SHA) to generate a CycloneDX or SPDX SBOM of the pushed image and upload it as a workflow artifact.",
        "Add `sigstore/cosign-installer` and run `cosign sign --yes ghcr.io/<you>/<repo>@<digest>`, with the job permission `id-token: write`. Use the digest output of the build/push step, not a tag.",
        "Add `actions/attest-build-provenance` for the same image digest (needs `attestations: write` too).",
        "Run the workflow. Then in AWS CloudShell (or any Linux shell) download the cosign binary from its GitHub releases into your home folder and run `cosign verify` with `--certificate-identity` set to your workflow's path and branch and `--certificate-oidc-issuer https://token.actions.githubusercontent.com`.",
        "Run the same verify with a wrong identity (for example a different branch) and confirm it fails.",
        "Search the Rekor log for your signing entry with the log index printed by cosign, at search.sigstore.dev.",
        "Download the SBOM artifact and run Grype or Trivy against it to list vulnerabilities without the image."
      ],
      "verify": "cosign verify succeeds with the correct workflow identity and fails with a wrong one, and you have an SBOM file listing the image's packages."
    },
    "resources": [
      {
        "t": "SLSA specification: security levels",
        "u": "https://slsa.dev/spec/v1.0/levels",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Sigstore documentation",
        "u": "https://docs.sigstore.dev/",
        "k": "Docs",
        "free": true
      },
      {
        "t": "cosign on GitHub",
        "u": "https://github.com/sigstore/cosign",
        "k": "Tool",
        "free": true
      },
      {
        "t": "CISA: Software Bill of Materials (SBOM)",
        "u": "https://www.cisa.gov/sbom",
        "k": "Article",
        "free": true
      },
      {
        "t": "Syft SBOM generator",
        "u": "https://github.com/anchore/syft",
        "k": "Tool",
        "free": true
      },
      {
        "t": "Using artifact attestations to establish provenance for builds (GitHub)",
        "u": "https://docs.github.com/en/actions/security-for-github-actions/using-artifact-attestations/using-artifact-attestations-to-establish-provenance-for-builds",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Prerequisites for signing container images with AWS Signer",
        "u": "https://docs.aws.amazon.com/signer/latest/developerguide/image-signing-prerequisites.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "CycloneDX",
        "u": "https://cyclonedx.org/",
        "k": "Docs",
        "free": true
      }
    ],
    "check": [
      {
        "q": "What three questions does supply chain security answer, and which tool answers each?",
        "a": "What is in the artifact is answered by an SBOM. Who built it, from which source and on which platform is answered by signed provenance, measured against SLSA levels. Whether it has been changed since is answered by a signature on the image digest that is verified before deployment."
      },
      {
        "q": "Explain keyless signing with Sigstore to a developer who thinks keyless means insecure.",
        "a": "Keyless means there is no long-lived private key to store. The CI job proves its identity with an OIDC token, Fulcio issues a certificate valid for minutes binding a new key to that identity, cosign signs the image, and the event is recorded in the Rekor transparency log. Verifiers check the signer identity and the log entry, so trust rests on a verifiable identity rather than a key that could be stolen years later."
      },
      {
        "q": "Your team signs every image but production was still running an unsigned image. How is that possible?",
        "a": "Signing does nothing unless deployment is blocked when verification fails. Probably nothing verifies signatures at deploy time, or verification checks only that some signature exists without pinning the expected identity. On EKS I would enforce verification with an admission controller such as Kyverno; on ECS I would make verification a required step in the deploy job that runs before the task definition is updated."
      },
      {
        "q": "A new critical CVE is announced in a popular library. How do SBOMs change your response?",
        "a": "With stored SBOMs for every image, I can query which images and versions include the library within minutes instead of manually inspecting systems. I can then map those images to running services, prioritise internet-facing ones and track remediation. Without SBOMs the first days are spent just finding where the library is."
      },
      {
        "q": "What is the difference between SLSA Build Level 1 and Level 3?",
        "a": "At Level 1 provenance simply exists, describing how the artifact was built, but it might be produced by the build itself and is easy to forge. At Level 3 the build runs on a hardened platform that isolates builds from one another and keeps provenance signing material out of reach of the build steps, so provenance is hard to forge even by a malicious build script."
      }
    ]
  },
  "d-policy": {
    "bg": "Infrastructure as code made it easy to create a whole environment from a file, and equally easy to create a public S3 bucket, an unencrypted database or a security group open to the world with one wrong line. Reviewers cannot reliably catch every such line by eye across hundreds of pull requests. Policy as code means writing security and compliance rules as code that a machine evaluates automatically, so the same rule is checked consistently on every change. Checkov, released by Bridgecrew in 2019 and now maintained by Palo Alto Networks, made this easy for Terraform and CloudFormation, and the Open Policy Agent (OPA), a CNCF graduated project, gave a general-purpose policy language used from Terraform to Kubernetes. Interviewers expect a cloud security engineer to know both the ready-made scanner approach and how to write a custom rule.",
    "explain": [
      "Policies already exist in every organisation as documents: S3 buckets must not be public, databases must be encrypted, every resource needs an owner tag. Policy as code turns each of these sentences into a rule that runs in the pipeline and fails the build when violated. It sits alongside the other control types you have met: **preventive** controls such as SCPs block actions at the API, **detective** controls such as AWS Config rules find problems after deployment, and policy as code is a **proactive** control that catches problems in code before anything is deployed.",
      {
        "h": "Checkov: ready-made checks"
      },
      "Checkov is a static analysis tool for infrastructure as code. It ships with over a thousand built-in checks for Terraform, CloudFormation, Kubernetes manifests, Helm charts, Dockerfiles and GitHub Actions workflows, mapped to benchmarks such as CIS. Each check has an ID such as `CKV_AWS_...`.",
      {
        "code": "pip install checkov\ncheckov -d infra/                          # scan a Terraform folder\ncheckov -d infra/ --framework terraform --compact\ncheckov -d infra/ -o sarif --output-file-path results   # for GitHub code scanning\n\n# Scanning the plan sees resolved values, variables and modules\nterraform plan -out tfplan && terraform show -json tfplan > tfplan.json\ncheckov -f tfplan.json",
        "lang": "bash"
      },
      "Scanning the raw `.tf` files is fast but misses values that are only known after variables and modules resolve; scanning the plan JSON sees what Terraform will actually create. When a finding is accepted on purpose (a bucket that really is a public website), suppress it in code with a reason so the exception is reviewed in the pull request:",
      {
        "code": "resource \"aws_s3_bucket\" \"site\" {\n  # checkov:skip=CKV_AWS_<id>: Public static website, approved in SEC-142\n  bucket = \"my-public-site\"\n}",
        "lang": "hcl"
      },
      "Checkov also supports custom policies written in YAML (attribute and connection checks) or Python. Similar tools include **Trivy** config scanning (which absorbed the older tfsec project), **KICS** by Checkmarx, and AWS's **CloudFormation Guard** for CloudFormation and JSON or YAML documents.",
      {
        "h": "OPA and Rego: write your own rules"
      },
      "Ready-made checks cover common misconfigurations but not your organisation's specific rules: only approved Regions, specific tags, instance types under a cost limit, no IAM policies with `Action: *`. **Open Policy Agent** is a general policy engine: you give it JSON input and policies written in **Rego**, and it returns a decision. Because almost everything can be expressed as JSON (a Terraform plan, a Kubernetes object, an API request), the same engine works across many layers. **Conftest** is a small tool that runs Rego policies against configuration files in a pipeline.",
      {
        "code": "package main\n\nimport rego.v1\n\n# Deny any security group rule that opens SSH to the internet\ndeny contains msg if {\n  some rc in input.resource_changes\n  rc.type == \"aws_security_group_rule\"\n  rc.change.after.type == \"ingress\"\n  rc.change.after.from_port <= 22\n  rc.change.after.to_port >= 22\n  \"0.0.0.0/0\" in rc.change.after.cidr_blocks\n  msg := sprintf(\"%s opens SSH to the internet\", [rc.address])\n}\n\n# Require an owner tag on every new S3 bucket\ndeny contains msg if {\n  some rc in input.resource_changes\n  rc.type == \"aws_s3_bucket\"\n  not rc.change.after.tags.owner\n  msg := sprintf(\"%s has no owner tag\", [rc.address])\n}",
        "lang": "rego"
      },
      "Run it with `conftest test tfplan.json` (Conftest looks for policies in a `policy/` folder by default). Each `deny` rule adds a message to a set; if the set is not empty, Conftest exits with a failure, which is the gate. Rego reads as a list of conditions that must all be true; `some rc in ...` iterates, and `not` checks that something is absent. OPA 1.0 (released December 2024) made the `if` and `contains` keywords mandatory, so older examples without them may not run on current versions.",
      {
        "h": "Where policy as code runs"
      },
      {
        "ul": [
          "**In the editor and pre-commit**: fast feedback for the engineer.",
          "**In the pull request pipeline**: the mandatory gate, as in the pipeline topic.",
          "**At deploy or admission time**: OPA Gatekeeper and Kyverno apply policies to Kubernetes objects (covered in the Kubernetes phase), and HashiCorp Sentinel (a paid Terraform feature) checks runs in HCP Terraform.",
          "**After deployment**: AWS Config rules and posture tools catch changes made outside the pipeline, such as console clicks."
        ]
      },
      "Defence in depth means using several of these, because each layer can be bypassed by something the others catch.",
      {
        "h": "Common mistakes"
      },
      {
        "ul": [
          "Running every check as blocking on day one; teams drown in findings and switch the tool off. Start with a small set of high-impact blocking rules and report the rest.",
          "Suppressing findings without a reason or ticket, so exceptions are never reviewed.",
          "Scanning only `.tf` files, missing problems that come from module defaults.",
          "Writing Rego rules without tests; OPA supports unit tests with `opa test`, and a policy that silently never matches is worse than none.",
          "Treating the scanner as complete: it finds known misconfiguration patterns, not design flaws such as a missing trust boundary."
        ]
      },
      "In the AI era, LLMs are good at drafting Rego and Checkov custom policies from a plain-English rule, and some platforms generate policy from natural language. Treat that output like any code: write test inputs that should pass and fail, and review the logic, because a generated policy can look right and never fire."
    ],
    "terms": [
      [
        "Policy as code",
        "Writing security and compliance rules as machine-readable code that tools evaluate automatically against configurations or requests."
      ],
      [
        "Proactive control",
        "A control that checks resources before they are deployed, for example scanning infrastructure code in a pull request."
      ],
      [
        "Checkov",
        "An open-source static analysis tool with built-in security checks for Terraform, CloudFormation, Kubernetes, Dockerfiles and CI files."
      ],
      [
        "Misconfiguration",
        "An insecure setting in otherwise working infrastructure, such as a public bucket or an open security group."
      ],
      [
        "Terraform plan JSON",
        "The machine-readable output of terraform show -json for a saved plan, listing every resource change with resolved values."
      ],
      [
        "Suppression",
        "A recorded, reasoned exception telling a scanner to ignore a specific finding on a specific resource."
      ],
      [
        "OPA (Open Policy Agent)",
        "A CNCF graduated, general-purpose policy engine that evaluates JSON input against policies written in Rego."
      ],
      [
        "Rego",
        "OPA's declarative policy language, in which rules are sets of conditions that must all be true."
      ],
      [
        "Conftest",
        "A command-line tool that runs Rego policies against configuration files such as Terraform plans, Kubernetes YAML or Dockerfiles."
      ],
      [
        "CloudFormation Guard",
        "An AWS open-source policy-as-code tool for validating CloudFormation templates and other JSON or YAML documents."
      ],
      [
        "KICS",
        "Keeping Infrastructure as Code Secure: an open-source IaC scanner by Checkmarx."
      ],
      [
        "HashiCorp Sentinel",
        "HashiCorp's commercial policy-as-code framework, used to enforce rules on Terraform runs in HCP Terraform and Terraform Enterprise."
      ]
    ],
    "lab": {
      "title": "Block a risky Terraform change with Checkov and Conftest",
      "cost": "Free",
      "steps": [
        "In AWS CloudShell or your Linux EC2 instance, create a folder with a Terraform file defining an `aws_s3_bucket` with no tags and an `aws_security_group_rule` allowing port 22 from 0.0.0.0/0. You do not need to apply it.",
        "Install Checkov in your user space: `pip install --user checkov`, then run `checkov -d .` and read the failed checks with their IDs and guideline links.",
        "Add a suppression comment for one finding with a reason, run again and see it reported as skipped.",
        "Install Terraform in your home folder if not present (download the binary from the HashiCorp releases site), run `terraform init` and `terraform plan -out tfplan` with dummy credentials or `-refresh=false` against your sandbox, then `terraform show -json tfplan > tfplan.json`.",
        "Download the Conftest binary from its GitHub releases into your home folder. Save the Rego policy from this topic as `policy/main.rego` and run `./conftest test tfplan.json`. Both deny messages should appear.",
        "Fix the Terraform (restrict the CIDR, add an owner tag), re-plan and confirm Conftest passes.",
        "Paste the plan JSON and policy into the Rego Playground (play.openpolicyagent.org) to experiment with changing rules.",
        "Add both checks to your GitHub Actions workflow from the pipeline lab so a pull request with the risky Terraform is blocked."
      ],
      "verify": "Conftest prints the two deny messages for the risky plan and exits with a failure, passes on the fixed plan, and the pull request check turns red for the risky version."
    },
    "resources": [
      {
        "t": "Checkov documentation",
        "u": "https://www.checkov.io/",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Checkov Quick Start",
        "u": "https://www.checkov.io/1.Welcome/Quick%20Start.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Open Policy Agent documentation",
        "u": "https://www.openpolicyagent.org/docs/latest/",
        "k": "Docs",
        "free": true
      },
      {
        "t": "OPA: Policy Language (Rego)",
        "u": "https://www.openpolicyagent.org/docs/latest/policy-language/",
        "k": "Docs",
        "free": true
      },
      {
        "t": "OPA: Terraform policy guide",
        "u": "https://www.openpolicyagent.org/docs/latest/terraform/",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Conftest",
        "u": "https://www.conftest.dev/",
        "k": "Tool",
        "free": true
      },
      {
        "t": "Rego Playground",
        "u": "https://play.openpolicyagent.org/",
        "k": "Lab",
        "free": true
      }
    ],
    "check": [
      {
        "q": "When would you use Checkov and when would you write OPA policies?",
        "a": "Checkov gives broad coverage of common misconfigurations immediately, with maintained checks mapped to benchmarks, so it is the default first layer. OPA with Rego is for organisation-specific rules that no built-in check covers, such as allowed Regions, required tags or naming, and it can reuse the same language for Kubernetes admission. Many teams run both."
      },
      {
        "q": "Why scan the Terraform plan JSON instead of only the .tf files?",
        "a": "The .tf files may contain variables, module calls and defaults whose final values are unknown until planning. The plan JSON shows the actual resources and attribute values Terraform will create, so checks see what will really be deployed. Scanning source files is still useful for fast early feedback."
      },
      {
        "q": "A team complains Checkov blocks them for a public bucket that hosts their static website. What do you do?",
        "a": "Confirm the requirement is real and that safer options such as CloudFront with origin access control were considered. If the exception is accepted, add an inline suppression with a reason and ticket reference so it is visible in review, and make sure only that bucket is excepted. Track exceptions so they can be revisited."
      },
      {
        "q": "How does policy as code fit with SCPs and AWS Config rules?",
        "a": "Policy as code is proactive: it catches problems in code before deployment. SCPs are preventive: they block actions at the API regardless of how they are made. Config rules are detective: they find non-compliant resources after deployment, including console changes that bypass the pipeline. Using all three gives defence in depth."
      },
      {
        "q": "How would you make sure a new Rego policy actually works?",
        "a": "Write unit tests with opa test, providing sample inputs that should be denied and others that should pass, and run them in CI. Test against a real plan JSON from the project to catch wrong attribute paths. Start in warn mode in the pipeline and check it fires on known bad examples before making it blocking."
      }
    ]
  },
  "k-basics": {
    "bg": "Google ran containers at enormous scale for years with an internal system called Borg. In 2014 Google released Kubernetes, an open-source orchestrator inspired by Borg, and in 2015 donated it to the newly formed Cloud Native Computing Foundation (CNCF). It became the industry standard for running containers across clouds and data centres, which is why every major cloud offers a managed version (Amazon EKS, Azure AKS, Google GKE). You already know ECS, so Kubernetes will feel familiar in purpose but larger in scope: it is a general platform with its own API, its own identity system and a huge ecosystem of add-ons. That size is also its risk. In 2018 researchers found that attackers had used an unprotected Kubernetes dashboard in Tesla's cloud environment to reach cloud credentials and mine cryptocurrency, an early example of how one exposed Kubernetes component can lead into a whole cloud account.",
    "explain": [
      "Kubernetes, often written **K8s**, does the same core job as ECS: you declare what should run, and controllers keep reality matching that declaration. The difference is that in ECS the orchestrator is an AWS service you call with IAM, while in Kubernetes the orchestrator is software (the control plane) with its own API server, database, user model and permissions, all of which must be secured.",
      {
        "h": "Architecture: control plane and nodes"
      },
      {
        "ul": [
          "**kube-apiserver**: the front door. Every action, by humans, controllers or nodes, is a REST call to the API server, which authenticates it, authorises it, runs admission checks and stores the result.",
          "**etcd**: the key-value database that holds the entire cluster state, including Secrets. Anyone who can read etcd can read everything.",
          "**kube-scheduler**: decides which node each new pod runs on.",
          "**kube-controller-manager**: runs the control loops (for example the one that keeps the right number of replicas running). A cloud-controller-manager talks to the cloud provider to create load balancers and similar resources.",
          "**Nodes** are the worker machines. On each node, the **kubelet** agent starts and watches pods, a **container runtime** such as containerd runs the containers, and **kube-proxy** programs service networking."
        ]
      },
      "Docker is no longer used directly as the runtime: Kubernetes removed its built-in Docker integration (dockershim) in version 1.24, and uses containerd or CRI-O through the Container Runtime Interface. Images you build with Docker still run unchanged, because they are OCI images.",
      {
        "h": "The main objects, mapped to ECS"
      },
      {
        "ul": [
          "**Pod**: one or more containers that share a network namespace and storage, scheduled together. It is the equivalent of an ECS **task**, and the pod spec plays the role of the task definition.",
          "**Deployment** (which manages **ReplicaSets**): keeps N identical pods running and performs rolling updates. Equivalent to an ECS **service**'s desired count and deployment logic.",
          "**Service**: a stable virtual IP and DNS name in front of a changing set of pods, selected by **labels**. Types are ClusterIP (internal only), NodePort and LoadBalancer. Equivalent to ECS service discovery plus a target group.",
          "**Ingress** (and the newer **Gateway API**): HTTP routing from outside into Services, usually implemented by a load balancer controller. Comparable to ALB listener rules.",
          "**Namespace**: a logical partition of the cluster for teams or apps. It scopes names, permissions and policies. ECS has no direct equivalent; the closest is separate clusters or accounts.",
          "**ConfigMap** and **Secret**: configuration and sensitive values given to pods. Compare the ECS `environment` and `secrets` fields.",
          "**ServiceAccount**: an identity for pods to talk to the Kubernetes API, and, on EKS, the hook for AWS IAM permissions. Compare the ECS task role.",
          "**DaemonSet**: one pod per node, used for agents such as log shippers or Falco. **StatefulSet**: pods with stable identities and storage, for databases."
        ]
      },
      {
        "h": "Declarative YAML and kubectl"
      },
      "You describe objects in YAML manifests and apply them with `kubectl`, the command-line client. Here is a Deployment and a Service:",
      {
        "code": "apiVersion: apps/v1\nkind: Deployment\nmetadata:\n  name: web\n  namespace: shop\nspec:\n  replicas: 3\n  selector:\n    matchLabels: {app: web}\n  template:\n    metadata:\n      labels: {app: web}\n    spec:\n      containers:\n      - name: web\n        image: public.ecr.aws/nginx/nginx:stable\n        ports: [{containerPort: 80}]\n        resources:\n          requests: {cpu: 100m, memory: 64Mi}\n          limits: {memory: 128Mi}\n---\napiVersion: v1\nkind: Service\nmetadata:\n  name: web\n  namespace: shop\nspec:\n  selector: {app: web}\n  ports: [{port: 80, targetPort: 80}]",
        "lang": "yaml"
      },
      {
        "code": "kubectl create namespace shop\nkubectl apply -f web.yaml\nkubectl get pods -n shop -o wide\nkubectl describe pod <pod-name> -n shop\nkubectl logs <pod-name> -n shop\nkubectl delete pod <pod-name> -n shop     # watch the Deployment replace it",
        "lang": "bash"
      },
      "Your `kubectl` connection settings live in a **kubeconfig** file (`~/.kube/config`), which names the cluster, the user credentials and the current context. Treat it like a password file.",
      {
        "h": "Why Kubernetes is harder to secure than ECS"
      },
      "In ECS, IAM is the single permission system and AWS secures the control plane. In Kubernetes you have **two** permission systems (cloud IAM and Kubernetes RBAC), an API server that may be exposed to the internet, many defaults that favour convenience (any pod can talk to any pod; Secrets are only base64-encoded; pods can run as root), and a large ecosystem of add-ons, each with its own permissions. The next topics take these one at a time: EKS architecture, RBAC and pod IAM, network policies and Pod Security Standards, admission control, runtime security and Secrets. Useful mental models are the **4C's of cloud native security** (Cloud, Cluster, Container, Code) and the threat matrices published for Kubernetes by Microsoft and MITRE ATT&CK's containers matrix.",
      "Common beginner mistakes: exposing the API server or dashboards publicly, using the `default` namespace and service account for everything, missing resource limits, and copying YAML from the internet that requests privileges it does not need. Current tools that help include `kubectl` itself, k9s (a terminal UI), Lens and Headlamp (graphical clients), and scanners such as kube-bench (CIS benchmark checks) and Kubescape. AI assistants are good at explaining unfamiliar manifests and error messages, and kubectl-ai style tools can generate commands, but always read a generated command before running it against a real cluster."
    ],
    "terms": [
      [
        "Kubernetes (K8s)",
        "An open-source container orchestrator, originally from Google and now a CNCF project, that runs and manages containers across a cluster of machines."
      ],
      [
        "CNCF",
        "Cloud Native Computing Foundation: a Linux Foundation organisation that hosts Kubernetes and related projects such as Falco, OPA and containerd."
      ],
      [
        "Control plane",
        "The components that manage the cluster: API server, etcd, scheduler and controller managers."
      ],
      [
        "kube-apiserver",
        "The Kubernetes API server; every request to read or change the cluster passes through it."
      ],
      [
        "etcd",
        "A distributed key-value database storing all cluster state, including Secrets."
      ],
      [
        "Node",
        "A worker machine (VM or physical) that runs pods, with the kubelet, a container runtime and kube-proxy."
      ],
      [
        "kubelet",
        "The agent on each node that receives pod specs from the API server and makes sure those containers are running."
      ],
      [
        "containerd",
        "A CNCF container runtime that pulls images and runs containers; the common default runtime in Kubernetes."
      ],
      [
        "Pod",
        "The smallest deployable unit in Kubernetes: one or more containers sharing network and storage, comparable to an ECS task."
      ],
      [
        "Deployment",
        "An object that keeps a set number of identical pods running and manages rolling updates through ReplicaSets."
      ],
      [
        "Service (Kubernetes)",
        "A stable IP address and DNS name that load-balances traffic to pods selected by labels."
      ],
      [
        "Namespace (Kubernetes)",
        "A logical partition inside a cluster that scopes object names, RBAC permissions and policies."
      ],
      [
        "Label and selector",
        "Key-value tags on objects, and queries over those tags that Services and Deployments use to find their pods."
      ],
      [
        "kubectl and kubeconfig",
        "kubectl is the Kubernetes command-line client; kubeconfig is the file holding cluster addresses and user credentials it uses."
      ],
      [
        "DaemonSet",
        "An object that runs one copy of a pod on every (or every selected) node, used for node agents."
      ]
    ],
    "lab": {
      "title": "First steps with Kubernetes in a browser playground",
      "cost": "Free",
      "steps": [
        "Open the free Killercoda Kubernetes playground (killercoda.com/playgrounds/scenario/kubernetes). It gives you a real temporary cluster in the browser with no install. On a Windows laptop, kind and minikube need Docker Desktop or a hypervisor, which needs an admin install, so use the playground instead; use kind or minikube only on a machine where Docker already runs without admin rights.",
        "Run `kubectl get nodes -o wide` and `kubectl get pods -n kube-system` and identify the API server, etcd, scheduler, controller manager, kube-proxy and CNI pods.",
        "Create the `shop` namespace and apply the Deployment and Service from this topic.",
        "Delete one pod and watch with `kubectl get pods -n shop -w` as the Deployment replaces it. Compare this with an ECS service replacing a stopped task.",
        "Scale with `kubectl scale deployment web -n shop --replicas=5`, then update the image tag with `kubectl set image deployment/web web=public.ecr.aws/nginx/nginx:mainline -n shop` and watch `kubectl rollout status`. Roll back with `kubectl rollout undo`.",
        "Test the Service from inside the cluster: `kubectl run tmp -n shop --rm -it --image=busybox -- wget -qO- http://web`.",
        "Run `kubectl auth can-i --list` to see what your playground user may do (it is cluster admin, which is exactly what you should avoid in real clusters).",
        "Write a short table mapping each object you used to its ECS equivalent."
      ],
      "verify": "The busybox pod receives the nginx page through the Service, a deleted pod is replaced automatically, and the rollout and undo both complete."
    },
    "resources": [
      {
        "t": "Kubernetes overview",
        "u": "https://kubernetes.io/docs/concepts/overview/",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Kubernetes components",
        "u": "https://kubernetes.io/docs/concepts/overview/components/",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Learn Kubernetes basics (interactive tutorial)",
        "u": "https://kubernetes.io/docs/tutorials/kubernetes-basics/",
        "k": "Course",
        "free": true
      },
      {
        "t": "Introduction to Kubernetes (LFS158, Linux Foundation)",
        "u": "https://training.linuxfoundation.org/training/introduction-to-kubernetes/",
        "k": "Course",
        "free": true
      },
      {
        "t": "Killercoda Kubernetes playground",
        "u": "https://killercoda.com/playgrounds/scenario/kubernetes",
        "k": "Lab",
        "free": true
      },
      {
        "t": "kubectl quick reference",
        "u": "https://kubernetes.io/docs/reference/kubectl/quick-reference/",
        "k": "Docs",
        "free": true
      },
      {
        "t": "kind (Kubernetes in Docker)",
        "u": "https://kind.sigs.k8s.io/",
        "k": "Tool",
        "free": true
      }
    ],
    "check": [
      {
        "q": "Map the main ECS concepts to Kubernetes.",
        "a": "An ECS task definition corresponds to a pod spec and a task to a pod. An ECS service corresponds to a Deployment for the desired count and rolling updates, plus a Kubernetes Service for stable discovery and load balancing. The ECS task role corresponds to a ServiceAccount linked to an IAM role, and the ECS agent's job is done by the kubelet."
      },
      {
        "q": "Why is the API server the most important component to protect?",
        "a": "Every action in the cluster goes through it, including creating pods, reading Secrets and changing permissions. Anyone who can authenticate with broad permissions can run any workload and read any secret. It must be protected by strong authentication, least-privilege RBAC, network restrictions on its endpoint, admission control and audit logging."
      },
      {
        "q": "What is etcd and why does it matter for security?",
        "a": "etcd is the key-value store holding all cluster state, including Secrets, which by default are only base64-encoded. Direct access to etcd or its backups bypasses all Kubernetes RBAC. It must be encrypted at rest, reachable only by the API server, and its backups protected; on managed services such as EKS, AWS operates etcd for you."
      },
      {
        "q": "Give three Kubernetes defaults that are less secure than ECS Fargate defaults.",
        "a": "Pods can communicate with every other pod in the cluster unless network policies are applied, whereas ECS tasks are each protected by a security group. Containers can run as root and even privileged unless Pod Security is enforced, whereas Fargate forbids privileged containers. And Secrets are only base64-encoded objects readable by anyone with get access, rather than fetched from Secrets Manager at start."
      },
      {
        "q": "Your team must choose between ECS and EKS for a new service. What security considerations would you raise?",
        "a": "ECS has fewer components to secure: AWS runs the control plane and IAM is the only permission system. EKS adds Kubernetes RBAC, add-ons, cluster upgrades and pod-level controls the team must operate, but offers portability and a richer policy ecosystem. If the team lacks Kubernetes experience and has no portability need, ECS Fargate reduces risk; otherwise EKS needs a clear plan for hardening and upgrades."
      }
    ]
  },
  "k-eks": {
    "bg": "Running the Kubernetes control plane yourself means operating etcd, upgrading the API server, managing its certificates and keeping it highly available, which is hard and risky work. Amazon Elastic Kubernetes Service (EKS), generally available since 2018, runs the control plane for you across multiple Availability Zones and connects Kubernetes to AWS identity, networking and logging. The shared responsibility model shifts again: AWS secures the control plane, but you still own cluster configuration, access, nodes (unless you hand those over too), workloads and add-ons. Most EKS security findings in real audits are about that customer half: public API endpoints, over-broad admin access, nodes with powerful IAM roles, and outdated Kubernetes versions. Compared with ECS, where AWS also owned the orchestration logic and IAM was the only permission system, EKS hands you more of the stack.",
    "explain": [
      "An EKS **cluster** is a managed Kubernetes control plane: AWS runs the API servers and etcd in an AWS-owned account, spread across Availability Zones, and places network interfaces into subnets in your VPC so the control plane can talk to your nodes. You pay for the control plane **per hour for as long as the cluster exists**, whether or not anything runs on it, plus whatever compute, NAT gateways, load balancers and storage you use. Check the current EKS pricing page, and note that clusters on Kubernetes versions past standard support move to extended support, which costs more per hour.",
      {
        "h": "Data plane options"
      },
      {
        "ul": [
          "**Managed node groups**: EC2 instances in an Auto Scaling group that EKS creates and helps upgrade. You still own the instance role, AMI updates and node security.",
          "**Self-managed nodes**: your own EC2 instances joined to the cluster; most control, most work.",
          "**Fargate for EKS**: each pod runs on its own Fargate capacity, like ECS Fargate tasks. No nodes to manage, but DaemonSets and privileged pods are not supported, which rules out some security agents.",
          "**EKS Auto Mode** (launched in late 2024): AWS manages node provisioning, scaling, patching and core add-ons, using Karpenter-style provisioning. It reduces node toil in exchange for an extra management fee; check the pricing page."
        ]
      },
      "Compared with ECS: the ECS control plane was invisible and free; the EKS control plane is a real Kubernetes API server you must protect and keep upgraded.",
      {
        "h": "Networking"
      },
      "The **Amazon VPC CNI** plugin gives every pod a real IP address from your VPC subnets, so pods appear on the network like ECS awsvpc tasks. Plan subnet sizes accordingly; large clusters can run out of IPs. The **API server endpoint** can be public, private, or both. With public access on (the default for many quick-start tools), anyone on the internet can reach the endpoint and try to authenticate; restrict it to known CIDR ranges or, better, turn public access off and reach the cluster over VPN or a bastion. The **AWS Load Balancer Controller** add-on creates ALBs and NLBs from Kubernetes Ingress and Service objects.",
      {
        "h": "Authentication and access entries"
      },
      "EKS authenticates humans and roles with **IAM**: `aws eks update-kubeconfig` writes a kubeconfig that calls `aws eks get-token`, which produces a signed token proving your IAM identity. The API server checks it with AWS, then Kubernetes RBAC decides what you can do. Mapping IAM principals to Kubernetes permissions used to be done by editing the `aws-auth` ConfigMap in the `kube-system` namespace, a fragile file where one typo could lock everyone out. It has been replaced by **access entries**, managed through the EKS API, with AWS-defined **access policies**:",
      {
        "code": "aws eks create-access-entry --cluster-name lab \\\n  --principal-arn arn:aws:iam::111122223333:role/DevTeam\n\naws eks associate-access-policy --cluster-name lab \\\n  --principal-arn arn:aws:iam::111122223333:role/DevTeam \\\n  --policy-arn arn:aws:eks::aws:cluster-access-policy/AmazonEKSViewPolicy \\\n  --access-scope type=namespace,namespaces=dev\n\naws eks list-access-entries --cluster-name lab",
        "lang": "bash"
      },
      "Because access entries are AWS API calls, they appear in CloudTrail and can be controlled with IAM and SCPs. Also review the **cluster creator** admin access: by default the identity that created the cluster gets cluster-admin, which you can choose not to grant at creation time and replace with explicit entries.",
      {
        "h": "A small cluster with eksctl"
      },
      "**eksctl** is the official command-line tool for creating EKS clusters; it generates CloudFormation stacks for the VPC, cluster and node groups.",
      {
        "code": "apiVersion: eksctl.io/v1alpha5\nkind: ClusterConfig\nmetadata:\n  name: lab\n  region: ap-south-1\niam:\n  withOIDC: true\nmanagedNodeGroups:\n  - name: ng1\n    instanceType: t3.medium\n    desiredCapacity: 2\n    privateNetworking: true\ncloudWatch:\n  clusterLogging:\n    enableTypes: [\"api\", \"audit\", \"authenticator\"]",
        "lang": "yaml"
      },
      {
        "h": "Security responsibilities and common mistakes"
      },
      {
        "ul": [
          "**Control plane logs** (api, audit, authenticator, controllerManager, scheduler) are **off by default**. Turn on at least audit and authenticator logging to CloudWatch Logs; the audit log is your record of who did what in the cluster.",
          "**Kubernetes versions**: each version has a limited standard support window before extended support. Plan regular upgrades of the control plane, add-ons and nodes; check the EKS version calendar.",
          "**Node IAM role**: every pod on a node can potentially use it through IMDS unless blocked. Keep it minimal and give pods their own roles (next topic).",
          "**Envelope encryption** of Kubernetes Secrets with KMS (covered in the Secrets topic).",
          "**GuardDuty EKS Protection** analyses audit logs for suspicious API activity, and **GuardDuty Runtime Monitoring** watches nodes and pods. Amazon Inspector scans node instances and ECR images."
        ]
      },
      "Common mistakes: public endpoint open to 0.0.0.0/0, many people with cluster-admin through `aws-auth` or access entries, nodes in public subnets, no audit logs, clusters left on unsupported versions, and forgotten lab clusters quietly billing every hour. Tools that help: `kube-bench` with its EKS profile, Prowler and other posture tools with EKS checks, the AWS **EKS Best Practices Guide** for security, and the free EKS Workshop. Amazon Q Developer and other AI assistants can troubleshoot cluster errors from logs, which is helpful as long as you do not paste secrets or sensitive config into tools that are not approved by your organisation."
    ],
    "terms": [
      [
        "Amazon EKS",
        "Elastic Kubernetes Service: AWS's managed Kubernetes, where AWS runs and scales the control plane."
      ],
      [
        "Managed node group",
        "EC2 worker nodes that EKS creates and helps update, running in an Auto Scaling group in your account."
      ],
      [
        "Fargate for EKS",
        "Running each Kubernetes pod on AWS-managed Fargate capacity without nodes to manage; DaemonSets and privileged pods are not supported."
      ],
      [
        "EKS Auto Mode",
        "An EKS option where AWS manages node provisioning, scaling, patching and core add-ons for you."
      ],
      [
        "Amazon VPC CNI",
        "The EKS networking plugin that gives each pod an IP address from the VPC subnets."
      ],
      [
        "CNI",
        "Container Network Interface: the plugin standard Kubernetes uses to give pods network connectivity."
      ],
      [
        "Cluster endpoint",
        "The URL of the EKS Kubernetes API server, which can be public, private or both."
      ],
      [
        "Access entry",
        "An EKS API object linking an IAM principal to Kubernetes permissions, replacing the aws-auth ConfigMap."
      ],
      [
        "Access policy",
        "An AWS-defined set of Kubernetes permissions, such as AmazonEKSViewPolicy or AmazonEKSClusterAdminPolicy, attached to an access entry with a cluster or namespace scope."
      ],
      [
        "aws-auth ConfigMap",
        "The older method of mapping IAM roles and users to Kubernetes groups, stored in kube-system; now deprecated in favour of access entries."
      ],
      [
        "eksctl",
        "The official CLI for creating and managing EKS clusters, which builds them through CloudFormation."
      ],
      [
        "Control plane logging",
        "Optional EKS feature that sends API, audit, authenticator, controller manager and scheduler logs to CloudWatch Logs."
      ],
      [
        "Extended support",
        "A paid period after a Kubernetes version's standard EKS support ends, during which AWS still provides patches."
      ],
      [
        "Add-on",
        "Software that extends a cluster, such as the VPC CNI, CoreDNS or kube-proxy; EKS can manage versions of supported add-ons."
      ]
    ],
    "lab": {
      "title": "A same-day EKS cluster, inspected and destroyed",
      "cost": "A few dollars; delete after",
      "steps": [
        "Warning first: the EKS control plane is billed every hour the cluster exists, and the nodes, NAT gateway and any load balancers add more. Check the EKS and EC2 pricing pages, confirm your budget alarm, and plan to create and destroy the cluster on the same day within a few hours.",
        "Open AWS CloudShell. Download eksctl into your home folder (follow the install page on eksctl.io for Linux; no admin rights needed in CloudShell) and check `kubectl version --client` (install kubectl the same way if missing).",
        "Save the eksctl config from this topic (choose your Region) and run `eksctl create cluster -f cluster.yaml`. This takes roughly 15 to 20 minutes.",
        "Run `kubectl get nodes` and `kubectl get pods -A`. In the EKS console, look at Networking (endpoint access), Access (access entries) and Observability (logging).",
        "Restrict the public endpoint to your current IP: `aws eks update-cluster-config --name lab --resources-vpc-config endpointPublicAccess=true,publicAccessCidrs=<your-ip>/32`.",
        "Create an IAM role you can assume, add an access entry for it with AmazonEKSViewPolicy scoped to one namespace, assume it, and confirm `kubectl get pods -n <that-namespace>` works but `kubectl get pods -n kube-system` is forbidden.",
        "Open CloudWatch Logs group `/aws/eks/lab/cluster` and find your own requests in the audit log stream.",
        "Destroy everything: `eksctl delete cluster -f cluster.yaml --wait`. Then check the EC2 console (instances, load balancers, volumes), VPC console (NAT gateways, Elastic IPs) and CloudFormation (stacks) to confirm nothing remains. Delete the log group."
      ],
      "verify": "You saw a forbidden error for the view-only role outside its namespace, found your requests in the audit log, and after deletion the CloudFormation console shows no eksctl stacks and there are no NAT gateways or load balancers left."
    },
    "resources": [
      {
        "t": "What is Amazon EKS?",
        "u": "https://docs.aws.amazon.com/eks/latest/userguide/what-is-eks.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Amazon EKS Best Practices: Security",
        "u": "https://docs.aws.amazon.com/eks/latest/best-practices/security.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Grant IAM users access to Kubernetes with EKS access entries",
        "u": "https://docs.aws.amazon.com/eks/latest/userguide/access-entries.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Control network access to cluster API server endpoint",
        "u": "https://docs.aws.amazon.com/eks/latest/userguide/cluster-endpoint.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Send control plane logs to CloudWatch Logs",
        "u": "https://docs.aws.amazon.com/eks/latest/userguide/control-plane-logs.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Amazon EKS pricing",
        "u": "https://aws.amazon.com/eks/pricing/",
        "k": "Docs",
        "free": true
      },
      {
        "t": "EKS Workshop",
        "u": "https://www.eksworkshop.com/",
        "k": "Lab",
        "free": true
      },
      {
        "t": "eksctl",
        "u": "https://eksctl.io/",
        "k": "Tool",
        "free": true
      }
    ],
    "check": [
      {
        "q": "In EKS, what does AWS secure and what do you secure?",
        "a": "AWS operates and secures the control plane: API servers, etcd, their availability, patching and the underlying infrastructure. The customer secures cluster access (IAM, access entries, RBAC), the API endpoint exposure, nodes and their IAM roles (unless using Fargate or Auto Mode), workloads, network policies, add-ons, logging and Kubernetes version upgrades."
      },
      {
        "q": "Why were access entries introduced to replace the aws-auth ConfigMap?",
        "a": "aws-auth was a single ConfigMap edited by hand inside the cluster, so a typo could lock out all administrators, and changes were not visible as AWS API calls. Access entries are managed through the EKS API, recorded in CloudTrail, controllable with IAM policies, and use AWS-defined access policies with cluster or namespace scope, which makes access easier to audit and automate."
      },
      {
        "q": "A posture scan reports that your EKS endpoint is public. What are your options?",
        "a": "The best option is to disable public access and reach the private endpoint through VPN, Direct Connect or a bastion or SSM-managed host in the VPC. If public access must remain, restrict publicAccessCidrs to known corporate IP ranges. Either way, authentication still requires valid IAM credentials and RBAC, but reducing exposure removes a whole class of attacks and noise."
      },
      {
        "q": "Why should audit logging be one of the first things enabled on a new EKS cluster?",
        "a": "Control plane logs are off by default, and without the audit log there is no record of who created pods, read Secrets or changed RBAC. During an incident you could not build a timeline. Enabling audit and authenticator logs to CloudWatch also feeds GuardDuty EKS Protection and SIEM detections."
      },
      {
        "q": "Your manager asks why the sandbox AWS bill rose even though no apps run on the test EKS cluster. What do you check?",
        "a": "The EKS control plane is billed per hour for as long as the cluster exists, regardless of workloads, and extended-support versions cost more. I would also check worker nodes, NAT gateways, load balancers and EBS volumes created by the cluster. The fix is to delete unused clusters with eksctl delete cluster and confirm the CloudFormation stacks and NAT gateways are gone."
      }
    ]
  },
  "k-rbac": {
    "bg": "In ECS there was one permission system: IAM decided who could deploy, and the task role decided what the app could do. Kubernetes has its own API with its own users, groups and service accounts, so it needs its own authorisation system. Role-Based Access Control (RBAC) became the standard Kubernetes authorisation mode (stable in version 1.8, 2017), replacing an older, coarse attribute-based mode. On EKS you then have two layers to get right: Kubernetes RBAC controls actions inside the cluster, and AWS IAM controls what pods can do in AWS. Real attacks chain the two: a pod with a powerful service account creates a privileged pod, reaches the node, and steals the node's IAM role. Interviewers love this topic because it tests whether you understand both layers and where they connect.",
    "explain": [
      "Every request to the API server goes through **authentication** (who are you?), then **authorisation** (are you allowed to do this?), then **admission** (is this object acceptable?). RBAC is the authorisation step. On EKS, humans and CI systems authenticate with IAM and are mapped to Kubernetes identities through access entries (previous topic). Pods authenticate with **service account tokens**.",
      {
        "h": "RBAC objects"
      },
      {
        "ul": [
          "**Role**: a set of permissions (verbs on resources) inside one namespace.",
          "**ClusterRole**: the same, but cluster-wide or for cluster-scoped resources such as nodes. It can also be reused in many namespaces.",
          "**RoleBinding**: grants a Role or ClusterRole to subjects within one namespace.",
          "**ClusterRoleBinding**: grants a ClusterRole across the whole cluster.",
          "**Subjects** are users, groups or service accounts. **Verbs** include get, list, watch, create, update, patch, delete. Permissions are additive only; there is no deny rule."
        ]
      },
      {
        "code": "apiVersion: rbac.authorization.k8s.io/v1\nkind: Role\nmetadata: {namespace: shop, name: deployer}\nrules:\n- apiGroups: [\"apps\"]\n  resources: [\"deployments\"]\n  verbs: [\"get\", \"list\", \"watch\", \"update\", \"patch\"]\n- apiGroups: [\"\"]\n  resources: [\"pods\", \"pods/log\"]\n  verbs: [\"get\", \"list\", \"watch\"]\n---\napiVersion: rbac.authorization.k8s.io/v1\nkind: RoleBinding\nmetadata: {namespace: shop, name: ci-deployer}\nsubjects:\n- kind: ServiceAccount\n  name: ci\n  namespace: shop\nroleRef:\n  kind: Role\n  name: deployer\n  apiGroup: rbac.authorization.k8s.io",
        "lang": "yaml"
      },
      "Test permissions with `kubectl auth can-i update deployments -n shop --as=system:serviceaccount:shop:ci` or list everything with `kubectl auth can-i --list --as=...`. Tools such as rbac-tool, KubiScan and rakkess show who can do what across a cluster.",
      {
        "h": "Dangerous permissions"
      },
      "Some permissions look harmless but are equivalent to admin:",
      {
        "ul": [
          "`get`/`list` on **secrets**: list returns secret contents, not just names.",
          "`create` on **pods** (or Deployments, Jobs and so on): the creator can mount any service account and any Secret in that namespace into the new pod, and without Pod Security can create a privileged pod that escapes to the node.",
          "`create` on **pods/exec**: a shell in other people's containers.",
          "**escalate**, **bind** and **impersonate** verbs: ways to grant yourself more rights or act as another user.",
          "Wildcards (`*`) on resources or verbs, and any binding to **cluster-admin**.",
          "`nodes/proxy` and permissions on webhooks or CRDs that change cluster behaviour."
        ]
      },
      "**Service accounts**: every pod runs as one; if you do not choose, it is the namespace's `default` account. Since Kubernetes 1.24, tokens are short-lived and **projected** into the pod rather than stored as long-lived Secrets. If a pod never calls the Kubernetes API, set `automountServiceAccountToken: false` so a compromised container has no token to abuse.",
      {
        "h": "Pod IAM on EKS: the equivalent of the ECS task role"
      },
      "Pods often need AWS access (S3, DynamoDB, SQS). The wrong answer is long-term access keys in a Secret, or relying on the **node IAM role**, which every pod on that node would share. Block pod access to the node role by requiring IMDSv2 with a hop limit of 1 on the nodes. Then use one of two mechanisms that give each service account its own role, like the ECS task role gave each task its own role.",
      "**IRSA (IAM Roles for Service Accounts)**, available since 2019. The cluster has an OIDC issuer; you register it in IAM as an OIDC identity provider. The pod's projected service account token is a signed JWT; the AWS SDK exchanges it with `sts:AssumeRoleWithWebIdentity`. The role's trust policy pins the exact namespace and service account:",
      {
        "code": "\"Principal\": {\"Federated\": \"arn:aws:iam::111122223333:oidc-provider/oidc.eks.ap-south-1.amazonaws.com/id/EXAMPLED539D4633E53DE1B71EXAMPLE\"},\n\"Action\": \"sts:AssumeRoleWithWebIdentity\",\n\"Condition\": {\"StringEquals\": {\n  \"oidc.eks.ap-south-1.amazonaws.com/id/EXAMPLED539D4633E53DE1B71EXAMPLE:sub\": \"system:serviceaccount:shop:orders\",\n  \"oidc.eks.ap-south-1.amazonaws.com/id/EXAMPLED539D4633E53DE1B71EXAMPLE:aud\": \"sts.amazonaws.com\"\n}}\n# The service account is annotated:\n# eks.amazonaws.com/role-arn: arn:aws:iam::111122223333:role/orders-s3",
        "lang": "json"
      },
      "**EKS Pod Identity**, launched in late 2023, is simpler. You install the **EKS Pod Identity Agent** add-on, create a role whose trust policy allows the service principal `pods.eks.amazonaws.com` to perform `sts:AssumeRole` and `sts:TagSession`, and link it with one API call: `aws eks create-pod-identity-association --cluster-name lab --namespace shop --service-account orders --role-arn arn:aws:iam::111122223333:role/orders-s3`. There is no per-cluster OIDC provider and no trust policy edit per cluster, so one role can be reused across clusters, and sessions carry tags such as cluster name, namespace and service account that you can use for attribute-based access control. Pod Identity does not support pods on EKS Fargate, so Fargate pods still use IRSA; check the docs for other current limitations.",
      "Security note on both: anyone who can create pods using a given service account in that namespace gets that AWS role. So Kubernetes RBAC on pod creation is effectively an AWS permission boundary. Keep powerful service accounts in tightly controlled namespaces.",
      {
        "h": "Common mistakes"
      },
      {
        "ul": [
          "Granting cluster-admin to CI pipelines or to every developer.",
          "Letting workloads use the `default` service account with a mounted token.",
          "IRSA trust policies with a wildcard `sub` such as `system:serviceaccount:*:*`, which lets any pod in the cluster assume the role.",
          "Leaving IMDS reachable, so all pods inherit the node role regardless of IRSA.",
          "Never reviewing RBAC; tools like Kubescape, Prowler and commercial CNAPPs flag risky bindings."
        ]
      }
    ],
    "terms": [
      [
        "RBAC",
        "Role-Based Access Control: the Kubernetes authorisation system that grants verbs on resources to users, groups and service accounts through roles and bindings."
      ],
      [
        "Role and ClusterRole",
        "Sets of permissions; a Role applies in one namespace, a ClusterRole cluster-wide or to cluster-scoped resources."
      ],
      [
        "RoleBinding and ClusterRoleBinding",
        "Objects that grant a role to subjects, in one namespace or across the cluster."
      ],
      [
        "Verb",
        "An action on a Kubernetes resource, such as get, list, create, delete, or special verbs like escalate, bind and impersonate."
      ],
      [
        "ServiceAccount",
        "A Kubernetes identity for processes in pods, used to authenticate to the API server and, on EKS, to obtain an IAM role."
      ],
      [
        "Projected service account token",
        "A short-lived, audience-bound JWT that Kubernetes mounts into a pod for its service account."
      ],
      [
        "cluster-admin",
        "A built-in ClusterRole with full access to everything in the cluster."
      ],
      [
        "Privilege escalation (Kubernetes)",
        "Using one granted permission, such as creating pods or binding roles, to gain greater permissions."
      ],
      [
        "JWT",
        "JSON Web Token: a signed token carrying claims such as subject and audience, verifiable by anyone with the issuer's public key."
      ],
      [
        "IRSA",
        "IAM Roles for Service Accounts: EKS feature where pods exchange their service account token for an IAM role using the cluster's OIDC provider and AssumeRoleWithWebIdentity."
      ],
      [
        "OIDC issuer (EKS)",
        "The URL from which an EKS cluster publishes the keys that sign its service account tokens, registered in IAM as an identity provider for IRSA."
      ],
      [
        "EKS Pod Identity",
        "A newer EKS feature where an agent on each node gives pods IAM credentials based on an association between a service account and a role, without an OIDC provider."
      ],
      [
        "Pod Identity association",
        "An EKS API object linking a cluster, namespace and service account to an IAM role."
      ],
      [
        "Session tags",
        "Key-value tags attached to an assumed-role session, which IAM policies can use for attribute-based access control."
      ]
    ],
    "lab": {
      "title": "RBAC least privilege, then pod IAM",
      "cost": "Free",
      "steps": [
        "Part 1 is free in the Killercoda Kubernetes playground. Create namespace `shop`, a service account `ci`, and the Role and RoleBinding from this topic.",
        "Run `kubectl auth can-i --list -n shop --as=system:serviceaccount:shop:ci` and confirm it can update deployments but not read secrets or create pods.",
        "Grant it `create` on pods temporarily, create a Secret in `shop`, then as that account (`--as=...`) create a pod that mounts the Secret as a volume, and read the secret from the pod's logs. This proves create pods implies read secrets. Remove the permission.",
        "Run `kubectl get clusterrolebindings -o wide | grep cluster-admin` and list every subject with full admin rights.",
        "Add `automountServiceAccountToken: false` to a pod spec and confirm `/var/run/secrets/kubernetes.io/serviceaccount` is absent inside it.",
        "Part 2 needs EKS, billed per hour: only do it inside your same-day EKS lab cluster and destroy the cluster afterwards. Install the Pod Identity Agent add-on (`aws eks create-addon --cluster-name lab --addon-name eks-pod-identity-agent`).",
        "Create role `orders-s3` with trust principal `pods.eks.amazonaws.com` (actions sts:AssumeRole and sts:TagSession) and permission `s3:ListBucket` on one bucket. Create the association for namespace `shop`, service account `orders`.",
        "Run a pod using `serviceAccountName: orders` with image `public.ecr.aws/aws-cli/aws-cli` and command `aws sts get-caller-identity`; then run the same pod with the default service account and compare. Delete the cluster when done."
      ],
      "verify": "The ci account's can-i list matches the Role exactly, the pod with service account orders shows the assumed orders-s3 role in get-caller-identity, and the default-account pod does not."
    },
    "resources": [
      {
        "t": "Using RBAC Authorization (Kubernetes)",
        "u": "https://kubernetes.io/docs/reference/access-authn-authz/rbac/",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Role Based Access Control Good Practices",
        "u": "https://kubernetes.io/docs/concepts/security/rbac-good-practices/",
        "k": "Docs",
        "free": true
      },
      {
        "t": "IAM roles for service accounts (EKS)",
        "u": "https://docs.aws.amazon.com/eks/latest/userguide/iam-roles-for-service-accounts.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Learn how EKS Pod Identity grants pods access to AWS services",
        "u": "https://docs.aws.amazon.com/eks/latest/userguide/pod-identities.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Understand how EKS Pod Identity works",
        "u": "https://docs.aws.amazon.com/eks/latest/userguide/pod-id-how-it-works.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "EKS Best Practices: Identity and Access Management",
        "u": "https://docs.aws.amazon.com/eks/latest/best-practices/identity-and-access-management.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Kubernetes Goat",
        "u": "https://github.com/madhuakula/kubernetes-goat",
        "k": "Lab",
        "free": true
      }
    ],
    "check": [
      {
        "q": "Why is permission to create pods in a namespace considered as powerful as reading its secrets?",
        "a": "A user who can create pods can mount any Secret in that namespace as a volume or environment variable, and run the pod as any service account in the namespace, inheriting its API permissions and any IAM role linked to it. Without Pod Security enforcement they can also create privileged pods that escape to the node. So pod creation rights must be granted as carefully as secret access."
      },
      {
        "q": "Compare IRSA and EKS Pod Identity.",
        "a": "Both give a service account its own IAM role, like an ECS task role. IRSA uses the cluster's OIDC issuer registered as an IAM identity provider, and the role trust policy pins the namespace and service account in the sub claim; it works on Fargate. Pod Identity uses an agent add-on and an EKS association API, with a single trust principal pods.eks.amazonaws.com, no OIDC provider, reusable roles across clusters and session tags for ABAC, but it does not support EKS Fargate pods."
      },
      {
        "q": "You find an IRSA trust policy whose sub condition is system:serviceaccount:*:*. What is the risk?",
        "a": "Any service account in any namespace of that cluster can assume the role, so any compromised or newly created pod gets its AWS permissions. I would change the condition to the exact namespace and service account with StringEquals, check CloudTrail for who has assumed the role, and review whether the permissions themselves are too broad."
      },
      {
        "q": "Even with IRSA set up, a pod is still using the node's IAM role. Why, and how do you fix it?",
        "a": "If the application or SDK does not find the IRSA or Pod Identity credentials, or the pod runs with the default service account, the SDK falls back to the instance metadata service and gets the node role. Fix it by using the correct service account and a recent SDK, and block IMDS from pods by requiring IMDSv2 with hop limit 1 on nodes, so the fallback fails."
      },
      {
        "q": "How would you audit RBAC in an inherited cluster?",
        "a": "List all ClusterRoleBindings and RoleBindings, especially to cluster-admin and roles with wildcards, secrets access, pod create, exec, escalate, bind or impersonate. Use kubectl auth can-i --list for key accounts and tools such as Kubescape or rbac-tool to visualise. Check EKS access entries too, then remove unused bindings and move people to namespace-scoped roles."
      }
    ]
  },
  "k-podsec": {
    "bg": "Out of the box, Kubernetes is built for connectivity and flexibility: every pod can talk to every other pod in the cluster, and a pod can ask to run as root, share the host's network or mount the host's filesystem. That is convenient for getting started and dangerous in production, because one compromised pod can scan the whole cluster or escape to its node. On ECS Fargate you had security groups per task and AWS refused privileged containers; in Kubernetes you must add both protections yourself. NetworkPolicy objects provide pod-level firewalls, and Pod Security Standards define safe pod settings. The original enforcement mechanism, PodSecurityPolicy, was hard to use and was removed in Kubernetes 1.25, replaced by the built-in Pod Security Admission controller.",
    "explain": [
      "This topic covers two separate controls that together limit the blast radius of a compromised pod: what it can **reach** on the network, and what it can **do** on its node.",
      {
        "h": "NetworkPolicy: firewalls between pods"
      },
      "A **NetworkPolicy** selects pods by label and lists which traffic is allowed to or from them. Two rules make them easy to reason about: if no policy selects a pod, all traffic is allowed; once any policy selects a pod for a direction (ingress or egress), only traffic explicitly allowed by some policy is permitted in that direction. Policies are only enforced if the cluster's **CNI plugin supports them**; otherwise they are silently ignored. On EKS, the Amazon VPC CNI supports network policies when you enable the feature in the add-on configuration; Calico and Cilium are popular alternatives that also offer extra features such as cluster-wide and DNS-based policies.",
      "The standard pattern is default deny for a namespace, then explicit allows:",
      {
        "code": "apiVersion: networking.k8s.io/v1\nkind: NetworkPolicy\nmetadata: {name: default-deny, namespace: shop}\nspec:\n  podSelector: {}              # all pods in the namespace\n  policyTypes: [Ingress, Egress]\n---\napiVersion: networking.k8s.io/v1\nkind: NetworkPolicy\nmetadata: {name: web-to-api, namespace: shop}\nspec:\n  podSelector: {matchLabels: {app: api}}\n  policyTypes: [Ingress]\n  ingress:\n  - from:\n    - podSelector: {matchLabels: {app: web}}\n    ports: [{protocol: TCP, port: 8080}]\n---\napiVersion: networking.k8s.io/v1\nkind: NetworkPolicy\nmetadata: {name: allow-dns, namespace: shop}\nspec:\n  podSelector: {}\n  policyTypes: [Egress]\n  egress:\n  - to:\n    - namespaceSelector: {matchLabels: {kubernetes.io/metadata.name: kube-system}}\n    ports: [{protocol: UDP, port: 53}, {protocol: TCP, port: 53}]",
        "lang": "yaml"
      },
      "Forgetting the DNS egress rule is the classic mistake: after default deny, nothing can resolve names and every app breaks. Also block egress to the instance metadata address `169.254.169.254/32` from application pods, and restrict egress to the internet. Compared with ECS security groups, NetworkPolicies work on labels rather than ENIs, and are Kubernetes objects that live in the namespace. EKS also offers **security groups for pods**, which attach VPC security groups to specific pods, useful when a pod must reach an RDS database protected by a security group.",
      {
        "h": "Pod Security Standards"
      },
      "The **Pod Security Standards** define three levels:",
      {
        "ul": [
          "**Privileged**: no restrictions; for trusted system components such as CNI or node agents.",
          "**Baseline**: blocks known privilege escalations, such as privileged containers, host namespaces (`hostNetwork`, `hostPID`, `hostIPC`), `hostPath` volumes, host ports and adding dangerous capabilities.",
          "**Restricted**: baseline plus hardening best practice: must run as non-root, `allowPrivilegeEscalation: false`, drop ALL capabilities (only `NET_BIND_SERVICE` may be added back), a seccomp profile of `RuntimeDefault` or `Localhost`, and limited volume types."
        ]
      },
      "**Pod Security Admission** (stable since Kubernetes 1.25) enforces these levels per namespace using labels, in three modes: `enforce` rejects violating pods, `audit` records them in the audit log, and `warn` shows a warning to the user. A safe rollout is to warn and audit at `restricted` first, fix workloads, then enforce.",
      {
        "code": "kubectl label namespace shop \\\n  pod-security.kubernetes.io/enforce=restricted \\\n  pod-security.kubernetes.io/enforce-version=latest \\\n  pod-security.kubernetes.io/warn=restricted \\\n  pod-security.kubernetes.io/audit=restricted",
        "lang": "bash"
      },
      "A pod that passes the restricted level:",
      {
        "code": "spec:\n  automountServiceAccountToken: false\n  securityContext:\n    runAsNonRoot: true\n    runAsUser: 10001\n    seccompProfile: {type: RuntimeDefault}\n  containers:\n  - name: api\n    image: 111122223333.dkr.ecr.ap-south-1.amazonaws.com/api@sha256:...\n    securityContext:\n      allowPrivilegeEscalation: false\n      readOnlyRootFilesystem: true\n      capabilities: {drop: [\"ALL\"]}",
        "lang": "yaml"
      },
      "`readOnlyRootFilesystem` is not required by the restricted level but is good practice, just as in the ECS task definition.",
      {
        "h": "How attackers use the gaps"
      },
      "A pod with `privileged: true` or a `hostPath` mount of `/` can read the node's files, including kubelet credentials, and run commands on the host. A pod with `hostNetwork: true` sees the node's network and can reach IMDS directly. With no NetworkPolicy, a compromised front-end pod can connect straight to the database pods or to internal admin services in other namespaces. These are standard steps in Kubernetes attack paths and in training labs such as Kubernetes Goat.",
      {
        "h": "Limits and common mistakes"
      },
      {
        "ul": [
          "Writing NetworkPolicies on a CNI that does not enforce them, and never testing.",
          "Default deny without allowing DNS.",
          "Labelling only some namespaces; new namespaces start unrestricted unless you enforce labels with admission policies (next topic) or set cluster-wide defaults.",
          "Exempting too much: system namespaces genuinely need privileged pods, but application namespaces should not.",
          "Pod Security Admission cannot express custom rules (for example allowed registries or required labels); that is what Kyverno and Gatekeeper add."
        ]
      },
      "Helpful tools: the Cilium network policy editor (a visual builder), Kubescape and kube-bench for posture checks, and the `kubectl --dry-run=server` flag to see whether a pod would be rejected. AI assistants can draft NetworkPolicies from a description of traffic flows, but always test them by sending allowed and forbidden traffic, because a policy that looks right but selects the wrong labels gives a false sense of safety."
    ],
    "terms": [
      [
        "NetworkPolicy",
        "A Kubernetes object that controls which ingress and egress traffic is allowed for pods selected by labels."
      ],
      [
        "Default deny",
        "A policy selecting all pods with no allow rules, so only explicitly permitted traffic flows."
      ],
      [
        "podSelector and namespaceSelector",
        "Label queries in a NetworkPolicy that choose which pods, or which namespaces' pods, a rule applies to."
      ],
      [
        "Calico and Cilium",
        "Popular open-source CNI plugins that enforce NetworkPolicies and add advanced features; Cilium is built on eBPF."
      ],
      [
        "Security groups for pods",
        "An EKS feature that attaches VPC security groups directly to selected pods."
      ],
      [
        "Pod Security Standards",
        "Three Kubernetes-defined security levels for pods: privileged, baseline and restricted."
      ],
      [
        "Pod Security Admission",
        "The built-in admission controller that enforces Pod Security Standards per namespace using labels, in enforce, audit and warn modes."
      ],
      [
        "PodSecurityPolicy",
        "The older, complex pod security mechanism that was removed in Kubernetes 1.25."
      ],
      [
        "securityContext",
        "Fields in a pod or container spec that set user, group, capabilities, privilege escalation, seccomp and filesystem settings."
      ],
      [
        "Privileged container",
        "A container with all capabilities and access to host devices, effectively root on the node."
      ],
      [
        "hostPath volume",
        "A volume that mounts a file or directory from the node's filesystem into a pod."
      ],
      [
        "Host namespaces",
        "Settings such as hostNetwork, hostPID and hostIPC that make a pod share the node's network, process list or IPC instead of having its own."
      ],
      [
        "allowPrivilegeEscalation",
        "A setting that, when false, stops a process gaining more privileges than its parent, for example through setuid binaries."
      ]
    ],
    "lab": {
      "title": "Default deny and restricted pods",
      "cost": "Free",
      "steps": [
        "Open the Killercoda Kubernetes playground. Create namespace `shop` and run two pods: `kubectl run api -n shop --image=public.ecr.aws/nginx/nginx:stable --labels=app=api` and a client `kubectl run web -n shop --image=busybox --labels=app=web -- sleep 3600`.",
        "From web, check you can reach api: `kubectl exec -n shop web -- wget -qO- -T 3 http://<api-pod-ip>`. Also run a third pod with label `app=other` and confirm it can reach api too.",
        "Apply the default-deny, web-to-api (change the port to 80) and allow-dns policies from this topic.",
        "Repeat the tests: web should still reach api and `other` should time out. If `other` still connects, the playground's CNI is not enforcing NetworkPolicy; note that, because it is exactly the silent failure this topic warns about. On EKS you would enable network policy in the VPC CNI add-on.",
        "Label the namespace with `pod-security.kubernetes.io/enforce=restricted` and try to apply a pod manifest named `bad` (image busybox, command sleep 3600) whose container has `securityContext: {privileged: true}`. Read the rejection message.",
        "Write a pod manifest that meets the restricted level, as in this topic, using an image that can run as non-root (for example `busybox` running `sleep` with `runAsUser: 10001`). Apply it and confirm it is admitted.",
        "Use `kubectl label --dry-run=server --overwrite ns kube-system pod-security.kubernetes.io/enforce=restricted` to see which system pods would violate restricted, without changing anything."
      ],
      "verify": "The privileged pod is rejected with a Pod Security message, the restricted pod runs, and your connectivity tests show web allowed and other blocked (or you have recorded that the CNI did not enforce policy)."
    },
    "resources": [
      {
        "t": "Network Policies (Kubernetes)",
        "u": "https://kubernetes.io/docs/concepts/services-networking/network-policies/",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Pod Security Standards",
        "u": "https://kubernetes.io/docs/concepts/security/pod-security-standards/",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Pod Security Admission",
        "u": "https://kubernetes.io/docs/concepts/security/pod-security-admission/",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Configure a Security Context for a Pod or Container",
        "u": "https://kubernetes.io/docs/tasks/configure-pod-container/security-context/",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Limit pod traffic with Kubernetes network policies (EKS)",
        "u": "https://docs.aws.amazon.com/eks/latest/userguide/cni-network-policy.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Assign security groups to individual pods (EKS)",
        "u": "https://docs.aws.amazon.com/eks/latest/userguide/security-groups-for-pods.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Network Policy Editor (Cilium)",
        "u": "https://editor.networkpolicy.io/",
        "k": "Tool",
        "free": true
      }
    ],
    "check": [
      {
        "q": "You applied NetworkPolicies but pods can still talk to each other freely. What could be wrong?",
        "a": "The most likely cause is that the CNI plugin does not enforce NetworkPolicy, for example the VPC CNI without network policy enabled, so policies are accepted but ignored. Other causes are policies whose podSelector labels do not match the pods, or missing policyTypes. I would check the CNI configuration and test with allowed and forbidden connections after every change."
      },
      {
        "q": "After applying default deny, every application in the namespace fails. Why?",
        "a": "Default deny on egress also blocks DNS, so pods cannot resolve service names, and blocks traffic between the app's own components. Add an egress rule allowing UDP and TCP 53 to the cluster DNS pods in kube-system, then add explicit allows for each legitimate flow. Rolling out in a test namespace first avoids outages."
      },
      {
        "q": "Explain the difference between the baseline and restricted Pod Security Standards.",
        "a": "Baseline blocks known privilege escalation paths such as privileged containers, host namespaces, hostPath volumes and dangerous added capabilities, so it is easy to adopt for most apps. Restricted adds hardening: non-root users, no privilege escalation, all capabilities dropped, a RuntimeDefault or Localhost seccomp profile and limited volume types. Restricted is the target for application namespaces."
      },
      {
        "q": "How would you roll out Pod Security Admission across an existing cluster without breaking production?",
        "a": "Start by labelling namespaces with warn and audit at restricted, and use server-side dry runs to list violations. Fix workloads or agree exceptions, enforce baseline first where restricted is not yet possible, then move to restricted. Keep system namespaces at privileged only where needed, and use an admission policy to make sure new namespaces get enforce labels."
      },
      {
        "q": "Compare securing network access for ECS Fargate tasks and for EKS pods.",
        "a": "On ECS each task has its own ENI and security group, so network rules are VPC security groups referencing each other. On EKS pods get VPC IPs but by default share the node's security groups and can reach every other pod, so you add Kubernetes NetworkPolicies enforced by the CNI, and optionally security groups for pods for access to resources like RDS. Both should restrict egress and access to IMDS."
      }
    ]
  },
  "k-admission": {
    "bg": "RBAC answers whether someone may create a pod, but not whether that particular pod is acceptable: does it come from your registry, is the image signed, does it run as root, does it have resource limits and an owner label? Kubernetes answers those questions with admission control, a stage in the API server where objects are checked, and optionally changed, before they are stored. Built-in admission controllers have existed since early versions, and dynamic admission webhooks let external policy engines join in. OPA Gatekeeper (from the Open Policy Agent project) and Kyverno (created by Nirmata and now a CNCF project) became the two main policy engines, and Kubernetes itself added ValidatingAdmissionPolicy with the CEL language, generally available in 1.30. This is where the phase project's rule lives: only signed images from your registry may run.",
    "explain": [
      "When a request reaches the API server it passes through authentication, authorisation (RBAC), then **mutating admission**, schema validation, then **validating admission**, and only then is written to etcd. Mutating admission can change the object, for example adding default labels or a sidecar; validating admission can only accept or reject. If any validating step rejects, the object is never created.",
      {
        "h": "Built-in controllers and webhooks"
      },
      "Kubernetes ships many built-in admission controllers, such as `NamespaceLifecycle`, `LimitRanger`, `ResourceQuota` and `PodSecurity` (from the previous topic). For custom rules, the API server calls external services through **MutatingWebhookConfiguration** and **ValidatingWebhookConfiguration** objects: it sends an AdmissionReview JSON request over HTTPS and the webhook replies allowed or denied. Two settings matter for security and reliability:",
      {
        "ul": [
          "**failurePolicy**: `Fail` rejects requests when the webhook is unavailable (secure but risks blocking deployments if the policy engine is down); `Ignore` lets everything through (available but silently unprotected). Security-critical policies should fail closed, with the policy engine run highly available.",
          "**Scope**: webhooks should exclude system namespaces they could break, but every exclusion is a place where attackers can create unchecked pods. Permissions to edit webhook configurations are themselves highly sensitive."
        ]
      },
      {
        "h": "Kyverno: policies in YAML"
      },
      "**Kyverno** policies are Kubernetes resources written in YAML, so no new language is needed. Rule types include **validate**, **mutate**, **generate** (create related objects, such as a default-deny NetworkPolicy in every new namespace) and **verifyImages** (check signatures and attestations). Policies can run in Audit mode, which records violations in PolicyReports, or Enforce mode, which blocks. In current Kyverno versions the mode is set per rule with `failureAction`; older examples use the policy-level `validationFailureAction`. Newer releases also add CEL-based policy types, so check the docs for your version.",
      {
        "code": "apiVersion: kyverno.io/v1\nkind: ClusterPolicy\nmetadata:\n  name: restrict-image-registries\nspec:\n  background: true\n  rules:\n  - name: only-our-ecr\n    match:\n      any:\n      - resources: {kinds: [Pod]}\n    validate:\n      failureAction: Enforce\n      message: \"Images must come from our ECR registry.\"\n      pattern:\n        spec:\n          containers:\n          - image: \"111122223333.dkr.ecr.ap-south-1.amazonaws.com/*\"",
        "lang": "yaml"
      },
      "And the signature check that completes the supply chain work from the ECS phase:",
      {
        "code": "apiVersion: kyverno.io/v1\nkind: ClusterPolicy\nmetadata:\n  name: verify-signed-images\nspec:\n  webhookTimeoutSeconds: 30\n  rules:\n  - name: cosign-keyless-from-our-pipeline\n    match:\n      any:\n      - resources: {kinds: [Pod]}\n    verifyImages:\n    - imageReferences:\n      - \"111122223333.dkr.ecr.ap-south-1.amazonaws.com/*\"\n      failureAction: Enforce\n      mutateDigest: true\n      attestors:\n      - entries:\n        - keyless:\n            subject: \"https://github.com/my-org/orders/.github/workflows/release.yml@refs/heads/main\"\n            issuer: \"https://token.actions.githubusercontent.com\"\n            rekor:\n              url: https://rekor.sigstore.dev",
        "lang": "yaml"
      },
      "`mutateDigest` rewrites the tag to the verified digest, so the node runs exactly what was verified. Kyverno needs read access to ECR to fetch signatures, which you give it through IRSA or Pod Identity (the RBAC topic).",
      {
        "h": "OPA Gatekeeper: policies in Rego"
      },
      "**Gatekeeper** runs OPA as an admission webhook. A **ConstraintTemplate** contains the Rego logic and defines a new resource kind; a **Constraint** applies that template with parameters to chosen resources. This separates policy authors (who write Rego, as in the policy-as-code topic) from cluster operators (who just configure constraints). Gatekeeper also has an **audit** function that reports existing objects that violate constraints, and a library of ready-made templates. Choose Gatekeeper when your organisation already uses OPA and Rego elsewhere, for example for Terraform with Conftest; choose Kyverno for YAML-native policies, generation and built-in image verification. Both are widely used.",
      {
        "h": "ValidatingAdmissionPolicy and CEL"
      },
      "Kubernetes now has **ValidatingAdmissionPolicy**, where simple rules are written in **CEL** (Common Expression Language) and evaluated inside the API server, with no webhook to run or keep available. Example expression: `object.spec.replicas <= 5`. It suits simple checks; complex logic, mutation and image verification still need Kyverno or Gatekeeper. Mutating admission policies with CEL are newer; check their status in your Kubernetes version.",
      {
        "h": "Compared with ECS, and common mistakes"
      },
      "ECS has no admission control hook: to block a bad task definition you rely on IAM, SCPs, pipeline checks and AWS Config. Kubernetes gives you a single enforcement point at the API server, which is why the same Rego or YAML policy can check every object no matter how it was submitted, whether by a pipeline, a human with kubectl or a compromised controller.",
      {
        "ul": [
          "Running everything in Audit forever, so nothing is blocked.",
          "Failing open (`Ignore`) on security-critical webhooks without alerting when the engine is down.",
          "Excluding whole namespaces, especially kube-system, without other controls there, and letting many people edit policies or webhook configurations.",
          "Image verification on tags without digest pinning, which leaves a gap between verification and pull.",
          "Policies untested before rollout; both Kyverno (`kyverno test`, `kyverno apply`) and Gatekeeper (gator) have CLI test tools for CI."
        ]
      },
      "Policy libraries (Kyverno policies site, Gatekeeper library) give tested starting points for the Pod Security Standards, registry restrictions and labels. AI tools can translate a written rule into Kyverno YAML or Rego quickly, but you must test it against good and bad manifests before enforcing it in a cluster."
    ],
    "terms": [
      [
        "Admission control",
        "The API server stage that inspects, and may change or reject, objects after authorisation and before they are stored."
      ],
      [
        "Mutating admission",
        "Admission that can modify an incoming object, for example adding labels, defaults or sidecars."
      ],
      [
        "Validating admission",
        "Admission that can only accept or reject an object, based on rules."
      ],
      [
        "Admission webhook",
        "An external HTTPS service the API server calls to make mutating or validating admission decisions."
      ],
      [
        "AdmissionReview",
        "The JSON request and response format exchanged between the API server and admission webhooks."
      ],
      [
        "failurePolicy",
        "A webhook setting deciding what happens if the webhook cannot be reached: Fail rejects the request, Ignore allows it."
      ],
      [
        "Kyverno",
        "A CNCF Kubernetes policy engine whose policies are YAML resources that can validate, mutate, generate objects and verify image signatures."
      ],
      [
        "ClusterPolicy",
        "A cluster-wide Kyverno policy (a namespaced Policy applies to one namespace)."
      ],
      [
        "PolicyReport",
        "A Kubernetes resource where policy engines such as Kyverno record pass and fail results for existing objects."
      ],
      [
        "OPA Gatekeeper",
        "A Kubernetes admission controller that runs Open Policy Agent, with policies defined as ConstraintTemplates and Constraints."
      ],
      [
        "ConstraintTemplate and Constraint",
        "In Gatekeeper, the template holds Rego logic and defines a new kind; a constraint applies it with parameters to selected resources."
      ],
      [
        "ValidatingAdmissionPolicy",
        "A built-in Kubernetes feature for validation rules written in CEL and evaluated inside the API server, without a webhook."
      ],
      [
        "CEL",
        "Common Expression Language: a small, safe expression language used in Kubernetes for policies and validation rules."
      ]
    ],
    "lab": {
      "title": "Kyverno blocks untrusted and unsafe pods",
      "cost": "Free",
      "steps": [
        "Open the Killercoda Kubernetes playground (Helm is usually available there; check with `helm version`).",
        "Install Kyverno: `helm repo add kyverno https://kyverno.github.io/kyverno/ && helm repo update && helm install kyverno kyverno/kyverno -n kyverno --create-namespace`. Wait until `kubectl get pods -n kyverno` shows all pods running.",
        "Apply the restrict-image-registries policy, but change the pattern to `public.ecr.aws/*` so you can test with public images.",
        "Run `kubectl run ok --image=public.ecr.aws/nginx/nginx:stable` (allowed) and `kubectl run blocked --image=nginx` (denied). Read Kyverno's message.",
        "Change the rule to `failureAction: Audit`, create the denied pod again, and view results with `kubectl get policyreport -A` and `kubectl describe policyreport`.",
        "Apply a policy from the Kyverno policies library, such as disallow-privileged-containers or require-run-as-nonroot, and test a pod that violates it.",
        "Optional, if you completed the supply chain lab: apply the verify-signed-images policy with your ghcr.io image and your workflow identity, then run your signed image (allowed) and an unsigned image from the same pattern (denied).",
        "Try a ValidatingAdmissionPolicy with CEL from the Kubernetes docs example that limits Deployment replicas, bind it, and test a Deployment with too many replicas."
      ],
      "verify": "A pod from an unapproved registry is rejected with your policy message in Enforce mode, and appears as a fail in a PolicyReport in Audit mode."
    },
    "resources": [
      {
        "t": "Admission Control in Kubernetes",
        "u": "https://kubernetes.io/docs/reference/access-authn-authz/admission-controllers/",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Kyverno documentation",
        "u": "https://kyverno.io/docs/",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Kyverno: Verify Images rules",
        "u": "https://kyverno.io/docs/policy-types/cluster-policy/verify-images/",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Kyverno policies library",
        "u": "https://kyverno.io/policies/",
        "k": "Tool",
        "free": true
      },
      {
        "t": "OPA Gatekeeper documentation",
        "u": "https://open-policy-agent.github.io/gatekeeper/website/docs/",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Validating Admission Policy (Kubernetes)",
        "u": "https://kubernetes.io/docs/reference/access-authn-authz/validating-admission-policy/",
        "k": "Docs",
        "free": true
      }
    ],
    "check": [
      {
        "q": "Where does admission control sit in the API request flow, and why does that matter?",
        "a": "After authentication and RBAC authorisation, and before the object is stored in etcd: mutating admission first, then schema validation, then validating admission. Because every create or update passes through it, regardless of whether it came from a pipeline, kubectl or a controller, it is a single place to enforce rules such as approved registries, signed images and safe pod settings."
      },
      {
        "q": "Should a signature-verification webhook use failurePolicy Fail or Ignore?",
        "a": "Fail, because with Ignore an outage of the policy engine, or an attacker who disrupts it, lets unsigned images run silently. To avoid blocking all deployments, run the engine with multiple replicas, monitor it, and carefully exclude only the namespaces needed for the engine itself to recover. Alert whenever the engine is unhealthy."
      },
      {
        "q": "Compare Kyverno and OPA Gatekeeper.",
        "a": "Kyverno policies are YAML Kubernetes resources and support validate, mutate, generate and built-in image signature verification, which makes it approachable for Kubernetes teams. Gatekeeper uses OPA with Rego via ConstraintTemplates and Constraints, which suits organisations already using Rego for Terraform and other systems, and has strong audit and a policy library. Both can enforce Pod Security style rules and registry restrictions."
      },
      {
        "q": "A developer's pod is rejected by a Kyverno policy they think is wrong. How do you handle it?",
        "a": "Read the rejection message and the policy to confirm whether the pod genuinely violates it, and reproduce with kyverno apply or a server-side dry run. If the pod is unsafe, help fix the manifest. If the policy is wrong or too broad, fix and test it in Audit mode first, or grant a narrow, documented exception using Kyverno's exception mechanism rather than disabling the policy."
      },
      {
        "q": "When is ValidatingAdmissionPolicy with CEL a better choice than a webhook-based engine?",
        "a": "For simple validation rules, such as limits on fields or required labels, because CEL runs inside the API server with no webhook to deploy, scale or keep available, and so has no fail-open or latency risk. For mutation, generation, image signature checks or complex cross-object logic, a policy engine such as Kyverno or Gatekeeper is still needed."
      }
    ]
  },
  "k-runtime": {
    "bg": "Everything so far, scanning, signing, admission control, happens before a container starts. But zero-day vulnerabilities, stolen credentials and malicious insiders mean that some attacks will only be visible while workloads run: a shell suddenly spawned in a web container, a process reading service account tokens, an outbound connection to a cryptomining pool. Runtime security watches behaviour inside running containers and alerts on, or blocks, what should not happen. Falco, created by Sysdig in 2016, donated to the CNCF and graduated in 2024, became the standard open-source tool for this, reading Linux system calls as they happen. On AWS, GuardDuty Runtime Monitoring provides a managed equivalent. You met GuardDuty Runtime Monitoring for ECS; this topic goes deeper into how runtime detection works.",
    "explain": [
      "Containers make runtime detection easier than on general servers, because a container should do very few things: run one application process, open a few known files and talk to a few known services. Anything outside that narrow pattern is suspicious. Runtime security tools observe what processes actually do at the kernel level and compare it against rules or learned behaviour.",
      {
        "h": "How Falco sees activity"
      },
      "Every meaningful action a process takes, opening a file, starting a program, making a network connection, goes through a **system call** (syscall) into the kernel. Falco collects these events on each node using a kernel driver: today usually the **modern eBPF probe**, with older options being a classic eBPF probe or a kernel module. **eBPF** lets small, verified programs run safely inside the Linux kernel without changing kernel code. Falco enriches each event with container and Kubernetes metadata (container image, pod name, namespace), evaluates it against rules, and outputs alerts. It can also consume other event sources through plugins, such as the Kubernetes audit log and AWS CloudTrail.",
      "On Kubernetes Falco runs as a **DaemonSet**, one pod per node, installed with Helm. Because it needs kernel access, it cannot run on EKS Fargate or ECS Fargate; for those, use GuardDuty Runtime Monitoring, which AWS manages for Fargate, or vendor agents designed for it.",
      {
        "h": "Falco rules"
      },
      "Rules are written in YAML with a condition language over event fields. Falco ships with a default rule set covering common attacks. A simplified version of a classic rule:",
      {
        "code": "- list: shell_binaries\n  items: [bash, sh, zsh, dash, ash]\n\n- rule: Shell spawned in a container\n  desc: Detect an interactive shell started inside any container\n  condition: >\n    evt.type in (execve, execveat) and evt.dir = <\n    and container.id != host\n    and proc.name in (shell_binaries)\n    and proc.tty != 0\n  output: >\n    Shell in container (user=%user.name cmd=%proc.cmdline\n    pod=%k8s.pod.name ns=%k8s.ns.name image=%container.image.repository)\n  priority: WARNING\n  tags: [container, shell, mitre_execution]",
        "lang": "yaml"
      },
      "**Lists** and **macros** make rules reusable, and you tune noise by adding exceptions (for example, a known debug image) in a local rules file rather than editing the defaults. Typical detections include: a shell or package manager run in a container, writes below `/etc` or `/usr/bin`, reading `/etc/shadow` or service account tokens, unexpected outbound connections, connections to the cloud metadata address, a container launched as privileged, and `kubectl exec` into pods (from the audit log source).",
      {
        "h": "Getting alerts somewhere useful"
      },
      "An alert in a pod log helps nobody. **Falcosidekick** forwards Falco events to many destinations: Slack, Amazon SNS, CloudWatch Logs, Security Hub style findings via integrations, Elasticsearch, and SIEMs. In the detection phase you will route such alerts into a SIEM and an automated response. Response options for a suspicious pod include isolating it with a deny-all NetworkPolicy, cordoning the node, capturing evidence (process list, memory, container filesystem), and only then deleting it, because deleting a pod first destroys the evidence.",
      {
        "h": "The wider tool landscape"
      },
      {
        "ul": [
          "**GuardDuty Runtime Monitoring** (AWS managed): an agent on EKS nodes (as an add-on), on EC2 and on ECS including Fargate, producing findings such as cryptocurrency mining, reverse shells and credential access. **GuardDuty EKS Protection** separately analyses EKS audit logs.",
          "**Tetragon** (from the Cilium project): eBPF-based observability that can also enforce, for example killing a process the moment it does something forbidden.",
          "**Tracee** (Aqua Security): another open-source eBPF runtime detector.",
          "Commercial platforms: Sysdig Secure (built on Falco), Aqua, Wiz Defend, CrowdStrike Falcon, Microsoft Defender for Containers, Prisma Cloud and others, many now adding AI-generated summaries of what an attack chain did."
        ]
      },
      "Traditional host intrusion detection (such as OSSEC or Wazuh file integrity monitoring) still has a role on nodes, but container-aware tools understand pods and images, which makes alerts far easier to act on.",
      {
        "h": "Common mistakes"
      },
      {
        "ul": [
          "Installing Falco with defaults and never tuning it, so real alerts drown in noise and people stop looking.",
          "No forwarding: alerts stay in the Falco pod logs.",
          "Forgetting Fargate and other nodes without the agent, creating blind spots.",
          "Treating runtime detection as a replacement for prevention. It complements Pod Security, NetworkPolicies and least privilege; it does not replace them.",
          "Deleting compromised pods immediately, destroying forensic evidence."
        ]
      },
      "Runtime alerts map neatly onto MITRE ATT&CK techniques (Falco rules carry tags for this), which links this topic to detection engineering later in the path."
    ],
    "terms": [
      [
        "Runtime security",
        "Detecting or blocking malicious behaviour in workloads while they are running, rather than before deployment."
      ],
      [
        "Falco",
        "A CNCF graduated open-source runtime security tool that detects suspicious activity from system calls and other event sources using rules."
      ],
      [
        "System call (syscall)",
        "A request from a program to the operating system kernel, such as opening a file or starting a process."
      ],
      [
        "eBPF",
        "Extended Berkeley Packet Filter: a Linux technology for running small, verified programs inside the kernel to observe or control events safely."
      ],
      [
        "Kernel module",
        "Code loaded into the running Linux kernel; the older way Falco collected syscalls."
      ],
      [
        "Falco rule",
        "A YAML definition with a condition over event fields, an output message and a priority, raising an alert when the condition matches."
      ],
      [
        "Macro and list (Falco)",
        "Reusable pieces of Falco rule conditions and named sets of values, such as a list of shell binaries."
      ],
      [
        "Falcosidekick",
        "A companion service that forwards Falco alerts to destinations such as Slack, SNS, CloudWatch or a SIEM."
      ],
      [
        "Helm",
        "A package manager for Kubernetes that installs applications from versioned charts with configurable values."
      ],
      [
        "Tetragon",
        "An eBPF-based runtime security tool from the Cilium project that can observe and enforce, for example by killing processes."
      ],
      [
        "Cordon",
        "Marking a Kubernetes node unschedulable so no new pods are placed on it, often used during investigation."
      ],
      [
        "Cryptojacking",
        "Using a victim's compute resources, often compromised containers, to mine cryptocurrency."
      ]
    ],
    "lab": {
      "title": "Catch a shell in a container with Falco",
      "cost": "Free tier",
      "steps": [
        "Use a free-tier Amazon Linux 2023 or Ubuntu EC2 instance in your sandbox with Docker installed (from the Docker lab). Falco needs a real kernel, so a browser playground may not work; an EC2 instance does. Avoid running it on your Windows laptop.",
        "Follow the Falco Getting Started or Setup page to install Falco on the host using its package repository (it will use the modern eBPF driver on recent kernels). Start it and follow its log with `sudo journalctl -fu falco-modern-bpf` (the service name is shown in the docs for your install method).",
        "In a second session, run `docker run -d --name web public.ecr.aws/nginx/nginx:stable`, then `docker exec -it web sh`.",
        "Watch for the alert about a shell or terminal in a container. Note which fields (container name, image, command) it includes.",
        "Inside the container try `cat /etc/shadow` and writing a file under `/bin`, and see which default rules fire.",
        "Write a custom rule in `/etc/falco/falco_rules.local.yaml` that alerts when `curl` or `wget` runs in any container, restart Falco and trigger it.",
        "Optional, in your same-day EKS cluster only (billed hourly; destroy afterwards): install with `helm repo add falcosecurity https://falcosecurity.github.io/charts` and `helm install falco falcosecurity/falco -n falco --create-namespace`, then `kubectl exec` into a pod and read the alert with `kubectl logs -n falco -l app.kubernetes.io/name=falco`.",
        "Stop the instance or terminate it when finished."
      ],
      "verify": "Falco logs show a shell-in-container alert naming your nginx container, and your custom curl/wget rule fires when you run curl inside the container."
    },
    "resources": [
      {
        "t": "Falco documentation",
        "u": "https://falco.org/docs/",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Falco: Getting Started",
        "u": "https://falco.org/docs/getting-started/",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Falco rules",
        "u": "https://falco.org/docs/rules/",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Falcosidekick",
        "u": "https://github.com/falcosecurity/falcosidekick",
        "k": "Tool",
        "free": true
      },
      {
        "t": "GuardDuty Runtime Monitoring",
        "u": "https://docs.aws.amazon.com/guardduty/latest/ug/runtime-monitoring.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "GuardDuty EKS Protection (audit log monitoring)",
        "u": "https://docs.aws.amazon.com/guardduty/latest/ug/guardduty-eks-audit-log-monitoring.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Tetragon",
        "u": "https://tetragon.io/",
        "k": "Tool",
        "free": true
      }
    ],
    "check": [
      {
        "q": "How does Falco detect activity inside containers?",
        "a": "It collects system calls on each node with a kernel driver, usually the modern eBPF probe, enriches them with container and Kubernetes metadata, and evaluates them against YAML rules. When a rule's condition matches, such as a shell started in a container, it outputs an alert with details like pod, namespace and image. It can also read other sources such as the Kubernetes audit log through plugins."
      },
      {
        "q": "Why can't you run Falco on EKS Fargate pods, and what do you use instead?",
        "a": "Falco needs kernel access and normally runs as a DaemonSet on each node, but Fargate gives no node access and does not support DaemonSets or privileged pods. For Fargate, use GuardDuty Runtime Monitoring, which AWS manages there, or a vendor solution designed for Fargate, and rely on audit log monitoring for API-level activity."
      },
      {
        "q": "Falco alerts that a shell was spawned in a production payment pod. What do you do?",
        "a": "Treat it as a possible compromise: check who or what started it, using the audit log for kubectl exec and the process tree in the alert. If unexplained, contain by applying a deny-all NetworkPolicy to the pod and revoking or rotating its credentials, capture evidence such as processes, network connections and the container filesystem, and only then remove it. Then find the entry point and hunt for the same behaviour elsewhere."
      },
      {
        "q": "Your team says Falco produces too many alerts to be useful. How do you fix it?",
        "a": "Review the top noisy rules and identify legitimate behaviour, then add narrow exceptions in a local rules file for specific images or processes rather than disabling rules. Raise priorities for high-value detections and route only those to paging, sending the rest to a SIEM. Revisit tuning regularly as workloads change."
      },
      {
        "q": "Why is runtime security needed when you already scan, sign and use admission control?",
        "a": "Those controls only judge what is known before a container starts. Zero-day vulnerabilities, stolen credentials, malicious updates that pass scans and misuse by insiders only show up as behaviour while workloads run. Runtime detection catches those, and its alerts feed incident response."
      }
    ]
  },
  "k-secrets": {
    "bg": "Applications need passwords, API keys and certificates, and Kubernetes provides a Secret object to hold them. The name suggests strong protection, but by default a Secret is only base64-encoded, which is an encoding anyone can reverse, and it is stored in etcd and readable by anyone with get or list access in its namespace. Many cluster breaches and leaked repositories involve Secret manifests committed to Git or over-broad access to Secrets. On ECS you injected values from Secrets Manager with the secrets field; on Kubernetes you have more choices and more ways to get it wrong. Interviewers commonly ask why base64 is not encryption and how you would manage secrets on EKS, so this topic covers how Secrets work, how to encrypt them, and how to keep the source of truth in AWS Secrets Manager.",
    "explain": [
      "A **Secret** is a Kubernetes object holding small pieces of sensitive data as key-value pairs. Pods consume it either as **environment variables** or as **files in a mounted volume**. The API stores values base64-encoded:",
      {
        "code": "kubectl create secret generic db -n shop --from-literal=password='S3cr3t!'\nkubectl get secret db -n shop -o jsonpath='{.data.password}' | base64 -d\n# prints S3cr3t!",
        "lang": "bash"
      },
      "Base64 is just a way to represent bytes as text. It provides no confidentiality at all. Protection comes from three places: who can read Secrets through the API (RBAC), how they are stored in etcd (encryption at rest), and where they come from and are copied to (your workflow).",
      {
        "h": "Access through the API"
      },
      "As covered in the RBAC topic, `get`, `list` and `watch` on secrets all reveal values, and anyone who can create pods in a namespace can mount its Secrets. Keep secret access to the specific service accounts that need it, use `resourceNames` in Roles to limit access to named Secrets, keep sensitive apps in their own namespaces, and look for unexpected secret reads in the EKS **audit log**.",
      "Prefer **mounted files** over environment variables. Environment variables are inherited by child processes, can show up in crash dumps and debug output, and cannot change without a restart; mounted Secret files are updated by the kubelet when the Secret changes (after a short delay, and not for `subPath` mounts).",
      {
        "h": "Encryption at rest"
      },
      "Kubernetes can encrypt Secrets before writing them to etcd, using an EncryptionConfiguration with a **KMS provider**. This is **envelope encryption**: each Secret is encrypted with a data key, and the data key is encrypted by a key in an external key service, as covered in the KMS topic. On EKS, AWS encrypts the etcd volumes, and EKS supports envelope encryption of Secrets with an AWS KMS key. Newer EKS versions apply envelope encryption to Kubernetes API data by default, and you can supply your own customer managed key to control the key policy and see key use in CloudTrail; check the EKS envelope encryption page for what applies to your cluster version. Encryption at rest protects against stolen etcd data or backups, but does not stop an authorised API user reading the Secret.",
      {
        "h": "Keeping the source of truth outside the cluster"
      },
      "Mature setups keep secrets in **AWS Secrets Manager** (with rotation and CloudTrail auditing) and bring them into pods. Two main options, both using IRSA or Pod Identity so the pod's own IAM role decides which secrets it may read:",
      {
        "ul": [
          "**Secrets Store CSI Driver with the AWS provider (ASCP)**: mounts secrets from Secrets Manager or Parameter Store directly into the pod as files when it starts. No Kubernetes Secret is created unless you turn on the optional sync feature. Closest in spirit to the ECS secrets field, but as files.",
          "**External Secrets Operator (ESO)**: a controller that reads Secrets Manager and creates or updates normal Kubernetes Secrets on a schedule. Apps need no change, and rotation in Secrets Manager flows through automatically, but the value does exist as a Kubernetes Secret, so RBAC and encryption still matter."
        ]
      },
      {
        "code": "apiVersion: external-secrets.io/v1\nkind: ExternalSecret\nmetadata: {name: db, namespace: shop}\nspec:\n  refreshInterval: 1h\n  secretStoreRef: {name: aws-secrets-manager, kind: SecretStore}\n  target: {name: db}            # Kubernetes Secret to create\n  data:\n  - secretKey: password\n    remoteRef:\n      key: prod/shop/db\n      property: password",
        "lang": "yaml"
      },
      "The ESO API version has changed over releases (older examples use `v1beta1`); match the version your installed operator serves. Recent versions of the AWS provider for the CSI driver support Pod Identity as well as IRSA; check the docs for current details.",
      {
        "h": "GitOps and secrets in repositories"
      },
      "Teams that store all cluster configuration in Git (**GitOps**, with tools such as Argo CD or Flux) must never commit plain Secret manifests. Options are to commit only ExternalSecret references (the value stays in Secrets Manager), or to encrypt values before committing with **Sealed Secrets** (a controller in the cluster holds the private key) or **SOPS** (encrypts files with KMS keys). Secrets scanning with Gitleaks in the pipeline catches accidents, and **GitHub push protection** blocks many known secret formats at push time.",
      {
        "h": "Common mistakes"
      },
      {
        "ul": [
          "Believing base64 is encryption, and committing Secret YAML to Git.",
          "Putting secrets in ConfigMaps, which are not treated as sensitive by tooling.",
          "Giving broad `list secrets` rights to monitoring, CI or developers.",
          "Pasting secret values into Helm values files, CI logs, `kubectl` command history or AI chat tools while debugging.",
          "Static secrets that never rotate; prefer short-lived credentials (pod IAM roles instead of access keys, IAM database authentication where possible) so there is less to steal.",
          "Forgetting that a node compromise exposes every Secret mounted on that node."
        ]
      },
      "HashiCorp Vault (and its open-source fork OpenBao) is a common alternative secret store with dynamic, short-lived credentials, and cloud-agnostic tooling. Whatever the store, the principle is the same as on ECS: the cluster should hold as few long-lived secrets as possible, each readable by as few identities as possible."
    ],
    "terms": [
      [
        "Secret (Kubernetes)",
        "A Kubernetes object for small sensitive values, stored base64-encoded in etcd and given to pods as environment variables or files."
      ],
      [
        "base64",
        "An encoding that represents binary data as text; it is reversible by anyone and provides no secrecy."
      ],
      [
        "resourceNames",
        "A field in an RBAC rule that limits permissions to specific named objects, such as one Secret."
      ],
      [
        "EncryptionConfiguration",
        "The API server configuration that decides how resources such as Secrets are encrypted before being stored in etcd."
      ],
      [
        "KMS provider (Kubernetes)",
        "An encryption provider that uses an external key management service, such as AWS KMS, for envelope encryption of Secrets."
      ],
      [
        "Envelope encryption",
        "Encrypting data with a data key and then encrypting that data key with a master key held in a key service."
      ],
      [
        "CSI",
        "Container Storage Interface: the standard plugin interface Kubernetes uses to attach storage, including secret-mounting drivers."
      ],
      [
        "Secrets Store CSI Driver",
        "A Kubernetes driver that mounts secrets from external stores into pods as files; the AWS provider (ASCP) connects it to Secrets Manager and Parameter Store."
      ],
      [
        "External Secrets Operator",
        "A Kubernetes controller that syncs values from external secret managers into Kubernetes Secrets."
      ],
      [
        "GitOps",
        "Managing cluster configuration by storing it in Git and having a controller such as Argo CD or Flux apply it automatically."
      ],
      [
        "Sealed Secrets",
        "A tool that encrypts Secrets with a cluster-held public key so the encrypted form can be safely committed to Git."
      ],
      [
        "SOPS",
        "Secrets OPerationS: a tool that encrypts values inside YAML or JSON files using keys such as AWS KMS, for storing in Git."
      ],
      [
        "Secret rotation",
        "Regularly replacing a secret value with a new one so that any leaked copy stops working."
      ],
      [
        "HashiCorp Vault",
        "A widely used secrets management platform supporting dynamic, short-lived credentials; OpenBao is its open-source fork."
      ]
    ],
    "lab": {
      "title": "See why base64 is not protection, then fix access",
      "cost": "Free",
      "steps": [
        "In the Killercoda Kubernetes playground, create a namespace `shop` and a Secret with `kubectl create secret generic db -n shop --from-literal=password=S3cr3t`.",
        "Run `kubectl get secret db -n shop -o yaml` and decode the value with `base64 -d`. Note that anyone with get access sees it.",
        "Create a pod that mounts the Secret as a volume at `/etc/db` and another that uses it as an environment variable. Exec into both and compare (`cat /etc/db/password` and `env`).",
        "Update the Secret with `kubectl create secret generic db -n shop --from-literal=password=N3w --dry-run=client -o yaml | kubectl apply -f -`. After a minute or two, check the mounted file changed while the environment variable did not.",
        "Create a service account `app` and a Role allowing `get` on secrets with `resourceNames: [db]` only. Create a second Secret and test with `kubectl auth can-i get secret/other -n shop --as=system:serviceaccount:shop:app` (should be no).",
        "Add `apiVersion: v1, kind: Secret` YAML with a fake value to a test Git repo and run Gitleaks (`docker run` as in the pipeline lab, on your EC2 instance or in GitHub Actions) to see whether it is detected; then consider how ExternalSecret references avoid the problem.",
        "Optional, only in your same-day EKS cluster (billed hourly; destroy afterwards): install External Secrets Operator with Helm, give it a Pod Identity or IRSA role allowing `secretsmanager:GetSecretValue` on one secret, and apply the ExternalSecret from this topic. Delete the Secrets Manager secret too."
      ],
      "verify": "You decoded the Secret with base64 alone, the mounted file updated after rotation while the env var did not, and the app service account is denied access to any Secret other than db."
    },
    "resources": [
      {
        "t": "Secrets (Kubernetes)",
        "u": "https://kubernetes.io/docs/concepts/configuration/secret/",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Good practices for Kubernetes Secrets",
        "u": "https://kubernetes.io/docs/concepts/security/secrets-good-practices/",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Encrypting Confidential Data at Rest (Kubernetes)",
        "u": "https://kubernetes.io/docs/tasks/administer-cluster/encrypt-data/",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Default envelope encryption for all Kubernetes API data (EKS)",
        "u": "https://docs.aws.amazon.com/eks/latest/userguide/envelope-encryption.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Use AWS Secrets Manager secrets in Amazon EKS (CSI driver)",
        "u": "https://docs.aws.amazon.com/secretsmanager/latest/userguide/integrating_csi_driver.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "External Secrets Operator: AWS Secrets Manager provider",
        "u": "https://external-secrets.io/latest/provider/aws-secrets-manager/",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Secrets Store CSI Driver",
        "u": "https://secrets-store-csi-driver.sigs.k8s.io/",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Sealed Secrets",
        "u": "https://github.com/bitnami-labs/sealed-secrets",
        "k": "Tool",
        "free": true
      }
    ],
    "check": [
      {
        "q": "A colleague says our Kubernetes Secrets are safe because they are encoded. How do you respond?",
        "a": "Base64 is an encoding, not encryption; anyone who can read the Secret object can decode it instantly. Real protection comes from strict RBAC on get, list and watch of secrets and on pod creation, encryption at rest in etcd with a KMS provider, and keeping the source of truth in a secret manager. Secret manifests must also never be committed to Git in plain form."
      },
      {
        "q": "Compare the Secrets Store CSI Driver with the External Secrets Operator on EKS.",
        "a": "The CSI driver with the AWS provider mounts values from Secrets Manager or Parameter Store into the pod as files at start, without creating Kubernetes Secrets unless sync is enabled. ESO syncs external secrets into normal Kubernetes Secrets on a refresh interval, so apps need no changes but the values exist in etcd. Both use IRSA or Pod Identity so each workload reads only its own secrets."
      },
      {
        "q": "What does envelope encryption with KMS protect against in EKS, and what does it not protect against?",
        "a": "It protects Secret data stored in etcd and its backups, so someone who obtains the raw storage cannot read values without the KMS key, and key use is logged in CloudTrail. It does not protect against an authorised API user or compromised service account with get secrets permission, or a pod that mounts the secret. Those risks need RBAC, Pod Security and runtime monitoring."
      },
      {
        "q": "Why prefer mounted secret files over environment variables?",
        "a": "Environment variables are copied into child processes, may appear in crash reports, debug endpoints and logs, and cannot change without restarting the pod. Mounted files can be given restrictive permissions, are updated by the kubelet when the Secret changes, and are less likely to leak accidentally. Some apps only read env vars, in which case reloading after rotation needs a restart."
      },
      {
        "q": "A Secret manifest with a production database password was pushed to a public GitHub repository. What do you do?",
        "a": "Rotate the password immediately, because removing the commit does not undo exposure; bots scan public repos within minutes. Check database and audit logs for use of the old credential, then remove the file from the history and enable push protection and Gitleaks gates. Move the secret to Secrets Manager referenced through ExternalSecret or the CSI driver so manifests never contain values."
      }
    ]
  }
});
