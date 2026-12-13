// Topic content for Networking concepts and Cloud security projects
Object.assign(window.TOPICS = window.TOPICS || {}, {
  "n-osi": {
    "bg": "In the 1970s every vendor had its own way of connecting computers, and an IBM machine could not talk to a DEC machine. The ISO published the seven-layer OSI reference model in 1984 to give everyone a shared vocabulary, while the simpler TCP/IP model grew out of ARPANET and became the protocol suite the internet actually runs on. Today nobody implements OSI protocols, but every engineer still says 'that is a layer 4 problem' or 'a layer 7 firewall'. As a cloud security engineer you need the layers to place each AWS control correctly: NACLs and security groups work at layers 3 and 4, AWS WAF at layer 7, and Shield protects mostly layers 3 and 4.",
    "explain": [
      "Topic f-network covered what TCP/IP, DNS and HTTP do. This topic is about the **layer models** themselves and how to use them as a map: to troubleshoot, to describe attacks, and to decide which AWS control belongs where.",
      {
        "h": "The seven OSI layers and the four TCP/IP layers"
      },
      {
        "ul": [
          "**Layer 1, Physical**: bits on copper, fibre or radio. In AWS this is the data centre and Direct Connect cross-connects, which AWS owns.",
          "**Layer 2, Data link**: frames between neighbours on one network, addressed by MAC address. Ethernet, ARP, VLAN tags (802.1Q).",
          "**Layer 3, Network**: packets between networks, addressed by IP address. IP, ICMP, routing protocols. VPC route tables and NACLs live here.",
          "**Layer 4, Transport**: end-to-end delivery between ports. TCP (reliable, ordered) and UDP (fast, no guarantees). Security groups filter on protocol and port; Network Load Balancer works here.",
          "**Layer 5, Session** and **Layer 6, Presentation**: setting up and keeping a conversation, and data formats and encryption. In practice TLS sits across these.",
          "**Layer 7, Application**: HTTP, DNS, SMTP, SSH. Application Load Balancer, AWS WAF, API Gateway and CloudFront behaviours work here."
        ]
      },
      "The TCP/IP model folds these into four layers: Link (OSI 1 and 2), Internet (3), Transport (4) and Application (5 to 7). Interviewers accept either model; the key is to explain what each layer adds.",
      {
        "h": "Encapsulation: how one request travels"
      },
      "When your browser sends `GET /` to an ALB, the HTTP data is wrapped in a TCP segment (adding source and destination ports), then an IP packet (adding source and destination IPs), then an Ethernet frame (adding MAC addresses). Each wrapper is a **header**. At every router the frame is unwrapped and rewrapped with new MAC addresses, but the IP addresses stay the same unless NAT changes them. At the destination the layers are peeled off in reverse. The size limit for one frame's payload is the **MTU**; inside a VPC it can be 9001 bytes (jumbo frames), while traffic leaving to the internet or over a VPN uses a smaller MTU, which is a classic cause of 'small requests work, big ones hang'.",
      {
        "code": "# See the layers in a real capture (on your own laptop)\nsudo tcpdump -i any -nn -c 5 'tcp port 443'\n# In Wireshark, click one packet: Frame > Ethernet II > Internet Protocol > TCP > TLS",
        "lang": "bash"
      },
      {
        "h": "Mapping AWS security controls to layers"
      },
      {
        "ul": [
          "**Layer 3 and 4**: security groups (stateful, allow-only), NACLs (stateless, allow and deny), VPC route tables, Shield Standard against SYN floods and UDP reflection.",
          "**Layer 3 to 7**: AWS Network Firewall, which can filter on IPs and ports and also inspect domain names (TLS SNI, HTTP Host) and run Suricata-style rules.",
          "**Layer 7**: AWS WAF on CloudFront, ALB or API Gateway, blocking SQL injection, bad bots and HTTP floods; Route 53 Resolver DNS Firewall blocking lookups of bad domains.",
          "**Across layers**: VPC Flow Logs record layer 3 and 4 metadata (who talked to whom, on which port, accepted or rejected), but never the payload. For payload you need VPC Traffic Mirroring or application logs."
        ]
      },
      "This mapping answers common interview questions. 'Can a security group block a SQL injection?' No: it sees only IPs and ports, so it cannot read the HTTP body; you need WAF. 'Can WAF stop a SYN flood?' No: that attack never completes a TCP handshake, so it never becomes an HTTP request; Shield handles it.",
      {
        "h": "Troubleshooting bottom-up"
      },
      "Your NOC experience already uses this. When an EC2 instance is unreachable, walk up the layers: is the instance running and its ENI attached (1 and 2)? Is there a route to an internet gateway or a VPN, and does the NACL allow both directions including ephemeral ports (3)? Does the security group allow the port, and is the service listening (`ss -tlnp`) (4)? Does TLS succeed and does the app return a sane response (5 to 7)? VPC Reachability Analyzer automates the layer 3 and 4 part by reading your configuration and telling you exactly which component blocks the path.",
      {
        "h": "Attacks by layer"
      },
      "Security people describe attacks by layer too. Layer 2: ARP poisoning and MAC flooding. Layer 3: IP spoofing, ICMP floods, BGP hijacks. Layer 4: SYN floods, port scans. Layer 7: SQL injection, credential stuffing, HTTP floods. Defence in depth means you have at least one control per layer, and topic n-attacks goes into each.",
      {
        "h": "Common mistakes"
      },
      {
        "ul": [
          "Treating the model as a strict implementation. Real protocols blur layers: TLS, QUIC (which runs over UDP and does its own reliability), and tunnels that wrap layer 2 or 3 inside layer 4.",
          "Assuming encryption hides everything. TLS hides the payload but not IPs, ports, packet sizes or, without Encrypted Client Hello, the SNI hostname, which is why Network Firewall can filter on domain.",
          "Expecting flow logs to show content. They do not; plan for mirroring or app logs if you need payload."
        ]
      },
      "AI-era note: tools such as Wireshark's protocol dissectors, Zeek, and AI assistants inside SIEMs can summarise captures, but you still need the layer model to judge whether their summary is right."
    ],
    "terms": [
      [
        "OSI model",
        "Open Systems Interconnection model: a seven-layer reference model from ISO describing how network communication is split into jobs."
      ],
      [
        "TCP/IP model",
        "The four-layer model (link, internet, transport, application) that matches the protocols the internet actually uses."
      ],
      [
        "Encapsulation",
        "Wrapping data from a higher layer inside a header (and sometimes trailer) of the layer below as it travels down the stack."
      ],
      [
        "Frame",
        "The layer 2 unit of data, carrying MAC addresses."
      ],
      [
        "Packet",
        "The layer 3 unit of data, carrying source and destination IP addresses."
      ],
      [
        "Segment",
        "The layer 4 TCP unit of data, carrying source and destination ports and sequence numbers."
      ],
      [
        "MAC address",
        "A 48-bit hardware address used to deliver frames between devices on the same local network."
      ],
      [
        "MTU",
        "Maximum transmission unit: the largest payload one frame can carry. Mismatches cause large packets to be dropped or fragmented."
      ],
      [
        "ENI",
        "Elastic network interface: the virtual network card attached to an EC2 instance, holding its private IP, MAC and security groups."
      ],
      [
        "SNI",
        "Server Name Indication: the hostname a client sends in plain text at the start of a TLS handshake so the server knows which certificate to use."
      ],
      [
        "VPC Traffic Mirroring",
        "An AWS feature that copies packets from an ENI to a monitoring appliance so you can inspect full payloads."
      ],
      [
        "Reachability Analyzer",
        "A VPC tool that analyses configuration (routes, security groups, NACLs) to tell you whether and why a path between two resources is blocked."
      ],
      [
        "QUIC",
        "A transport protocol over UDP, used by HTTP/3, that builds in encryption and reliability, blurring the classic layer boundaries."
      ]
    ],
    "lab": {
      "title": "Watch encapsulation and map AWS controls to layers",
      "cost": "Free tier",
      "steps": [
        "Install Wireshark on your own laptop from wireshark.org if it is not already there. Start a capture on your Wi-Fi interface.",
        "In a terminal run `curl -v https://example.com` and stop the capture. Filter with `tcp.port == 443`.",
        "Click one packet and expand each section. Write down which fields belong to Ethernet (layer 2), IP (3), TCP (4) and TLS. Find the SNI in the Client Hello.",
        "Filter on `dns` and find the query for example.com. Note it is UDP port 53 and the name is in plain text.",
        "In a sandbox AWS account, launch a t2.micro or t3.micro (free tier) in the default VPC with a security group that allows SSH from your IP only.",
        "Open VPC > Reachability Analyzer, create a path from the internet gateway to your instance's ENI on port 80 and run it. Check the current pricing page first, as each analysis is charged.",
        "Read the result: it should say not reachable and name the security group as the blocker. Add port 80 from your IP, re-run, and see the path become reachable.",
        "Terminate the instance and delete the analysis path."
      ],
      "verify": "You have a sheet listing one header field from each layer from your own capture, and a Reachability Analyzer result that names the security group as the layer 4 blocker before your change."
    },
    "resources": [
      {
        "t": "RFC 1122: Requirements for Internet Hosts, Communication Layers",
        "u": "https://datatracker.ietf.org/doc/html/rfc1122",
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
        "t": "How Amazon VPC works",
        "u": "https://docs.aws.amazon.com/vpc/latest/userguide/how-it-works.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "What is Reachability Analyzer?",
        "u": "https://docs.aws.amazon.com/vpc/latest/reachability/what-is-reachability-analyzer.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "What is Traffic Mirroring?",
        "u": "https://docs.aws.amazon.com/vpc/latest/mirroring/what-is-traffic-mirroring.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "AWS Best Practices for DDoS Resiliency (whitepaper)",
        "u": "https://docs.aws.amazon.com/whitepapers/latest/aws-best-practices-ddos-resiliency/welcome.html",
        "k": "Docs",
        "free": true
      }
    ],
    "check": [
      {
        "q": "A developer asks you to block SQL injection using a security group. What do you tell them?",
        "a": "A security group filters only on protocol, port and source or destination at layers 3 and 4, so it never sees the HTTP request body where SQL injection lives. Put AWS WAF with the managed SQL injection rule group on the ALB, CloudFront or API Gateway in front of the app, and fix the code with parameterised queries."
      },
      {
        "q": "Explain encapsulation using an HTTPS request to an ALB.",
        "a": "The HTTP request is encrypted by TLS, placed in a TCP segment with source and destination ports, which goes in an IP packet with source and destination IPs, which goes in an Ethernet frame with MAC addresses. Routers rewrite the frame at each hop but keep the IP header; the ALB removes the layers in reverse, terminates TLS and reads the HTTP request."
      },
      {
        "q": "Small API responses work but large file downloads over a Site-to-Site VPN hang. Which layer do you suspect?",
        "a": "This pattern points to an MTU problem at layers 2 and 3: the IPsec headers reduce the usable packet size, and if ICMP 'fragmentation needed' messages are blocked, path MTU discovery fails and large packets are silently dropped. Check that ICMP is allowed, and lower the MTU or set TCP MSS clamping on the customer gateway."
      },
      {
        "q": "What can and cannot VPC Flow Logs tell you during an investigation?",
        "a": "Flow logs record source and destination IPs and ports, protocol, packet and byte counts, time window and whether traffic was accepted or rejected. They do not contain payload, so you cannot see the URL or data exfiltrated; for that you need Traffic Mirroring, load balancer or application logs, or DNS query logs."
      },
      {
        "q": "Which AWS service would you use against a layer 4 SYN flood versus a layer 7 HTTP flood?",
        "a": "A SYN flood is absorbed by AWS Shield Standard, which is on by default, and by putting traffic behind CloudFront or a load balancer that handles TCP handshakes. An HTTP flood consists of valid requests, so you need AWS WAF rate-based rules (and Shield Advanced for extra help and cost protection)."
      }
    ]
  },
  "n-subnet": {
    "bg": "Early internet addressing used fixed classes (A, B and C), which wasted huge blocks: a company needing 300 addresses had to take a class B of 65,536. By 1993 the address space and router tables were both running out, so the IETF introduced Classless Inter-Domain Routing (CIDR), which lets a network be any power-of-two size, and private ranges (RFC 1918) with NAT. Every AWS VPC, subnet, security group rule, NACL entry and IAM `aws:SourceIp` condition is written in CIDR. A cloud security engineer must read CIDR instantly, because `0.0.0.0/0` versus `10.0.0.0/8` in a rule is the difference between the whole internet and your private network.",
    "explain": [
      {
        "h": "IPv4 addresses and the prefix"
      },
      "An IPv4 address is 32 bits, written as four 8-bit numbers (octets), for example `10.0.1.25`. CIDR notation adds a slash and a **prefix length**: `10.0.1.0/24` means the first 24 bits identify the network and the remaining 8 bits identify hosts. The number of addresses in a block is 2 to the power of (32 minus prefix). So /24 is 256 addresses, /16 is 65,536, /28 is 16, and /32 is exactly one address. The same thing written as a **subnet mask** is `255.255.255.0` for /24.",
      {
        "ul": [
          "/8 = 16,777,216 addresses, mask 255.0.0.0",
          "/16 = 65,536, mask 255.255.0.0",
          "/20 = 4,096, mask 255.255.240.0",
          "/24 = 256, mask 255.255.255.0",
          "/26 = 64, mask 255.255.255.192",
          "/28 = 16, mask 255.255.255.240"
        ]
      },
      "Private ranges from RFC 1918 are `10.0.0.0/8`, `172.16.0.0/12` and `192.168.0.0/16`; they are not routed on the public internet. `100.64.0.0/10` is shared address space used by carrier-grade NAT, and `169.254.0.0/16` is link-local, which in AWS includes the instance metadata service at `169.254.169.254`.",
      {
        "h": "Worked example 1: split a VPC into subnets"
      },
      "You have VPC `10.0.0.0/16` and want subnets of about 250 usable hosts. A /24 gives 256 addresses, and a /16 contains 2 to the power of (24 minus 16) = 256 of them: `10.0.0.0/24`, `10.0.1.0/24` ... `10.0.255.0/24`. A typical design for two Availability Zones: `10.0.0.0/24` public AZ-a, `10.0.1.0/24` public AZ-b, `10.0.10.0/24` private app AZ-a, `10.0.11.0/24` private app AZ-b, `10.0.20.0/24` and `10.0.21.0/24` for databases. Leaving gaps lets you grow later.",
      {
        "h": "Worked example 2: smaller blocks"
      },
      "Split `10.0.5.0/24` into four equal subnets. Four is 2 squared, so borrow 2 bits: /26, each 64 addresses. Block size 64 gives `10.0.5.0/26` (.0 to .63), `10.0.5.64/26` (.64 to .127), `10.0.5.128/26` (.128 to .191), `10.0.5.192/26` (.192 to .255). Quick method: block size = 256 minus the last non-255 mask octet (256 - 192 = 64), and subnets start at multiples of the block size.",
      {
        "h": "Worked example 3: is this IP inside the range?"
      },
      "Is `172.31.47.10` inside `172.31.32.0/20`? A /20 has block size 16 in the third octet (256 - 240). Blocks start at 0, 16, 32, 48. The range is `172.31.32.0` to `172.31.47.255`, so yes. This is exactly the default VPC: `172.31.0.0/16` with /20 subnets per AZ.",
      {
        "code": "python3 -c \"import ipaddress as i; n=i.ip_network('172.31.32.0/20'); print(n.num_addresses, n[0], n[-1], i.ip_address('172.31.47.10') in n)\"\n# 4096 172.31.32.0 172.31.47.255 True",
        "lang": "bash"
      },
      {
        "h": "AWS rules you must know"
      },
      "A VPC IPv4 CIDR can be from /16 to /28, and you can add secondary CIDRs later. Subnets are also /16 to /28 and live in one Availability Zone. In **every subnet AWS reserves 5 addresses**. For `10.0.0.0/24`:",
      {
        "ul": [
          "`10.0.0.0`: network address.",
          "`10.0.0.1`: the VPC router.",
          "`10.0.0.2`: reserved for the Amazon-provided DNS server (the DNS is at VPC base plus two; AWS reserves plus two in every subnet).",
          "`10.0.0.3`: reserved for future use.",
          "`10.0.0.255`: the broadcast address (VPCs do not support broadcast, but it is reserved anyway)."
        ]
      },
      "So a /24 gives 251 usable addresses and a /28 only 11. Interviewers love this. IPv6 in AWS: a VPC can get a /56 from Amazon or your own range, subnets are /64, and IPv6 addresses are globally unique, so 'private' means 'no route from the internet', for example by using an egress-only internet gateway.",
      {
        "h": "Security angle and common mistakes"
      },
      {
        "ul": [
          "**Overlapping CIDRs.** Two VPCs both using `10.0.0.0/16` can never be peered or routed through a Transit Gateway cleanly, and the same applies to on-premises ranges over VPN or Direct Connect. Plan an IP address map up front; Amazon VPC IP Address Manager (IPAM) helps at scale.",
          "**Wide rules.** `0.0.0.0/0` means every IPv4 address; `::/0` is every IPv6 address. People remember to restrict the first and forget the second.",
          "**Typos that widen access.** `10.0.0.0/8` instead of `10.0.0.0/24` opens a rule to 16 million addresses, including peered networks.",
          "**Subnets too small.** EKS pods, Lambda in a VPC and load balancers consume IPs; a /28 runs out fast.",
          "**Public versus private is routing, not the CIDR.** A subnet is public only because its route table has `0.0.0.0/0` to an internet gateway."
        ]
      }
    ],
    "terms": [
      [
        "CIDR",
        "Classless Inter-Domain Routing: writing a network as an address plus prefix length, such as 10.0.0.0/16, so blocks can be any power-of-two size."
      ],
      [
        "Prefix length",
        "The number after the slash: how many leading bits are fixed as the network part."
      ],
      [
        "Subnet mask",
        "The same information as a prefix length written in dotted form, for example 255.255.255.0 for /24."
      ],
      [
        "Octet",
        "One of the four 8-bit parts of an IPv4 address, valued 0 to 255."
      ],
      [
        "RFC 1918",
        "The standard that defines private IPv4 ranges 10/8, 172.16/12 and 192.168/16, which are not routed on the internet."
      ],
      [
        "NAT",
        "Network address translation: rewriting private source addresses to a public one so private hosts can reach the internet."
      ],
      [
        "Network address",
        "The first address of a block, identifying the subnet itself."
      ],
      [
        "Broadcast address",
        "The last address of a block, traditionally used to reach all hosts; AWS reserves it although VPCs do not support broadcast."
      ],
      [
        "Availability Zone",
        "One or more isolated data centres in an AWS Region; each subnet lives in exactly one."
      ],
      [
        "Egress-only internet gateway",
        "An IPv6 gateway that allows outbound connections from a VPC but blocks connections started from the internet."
      ],
      [
        "Amazon VPC IPAM",
        "IP Address Manager: an AWS service to plan, allocate and audit IP ranges across accounts and Regions."
      ],
      [
        "Link-local address",
        "An address valid only on the local link; in AWS 169.254.169.254 is the instance metadata service."
      ]
    ],
    "lab": {
      "title": "Design and build a two-AZ subnet plan",
      "cost": "Free",
      "steps": [
        "On paper, split `10.20.0.0/16` into: two public /24s, two private app /24s, two database /26s. Write the first, last and 5 reserved addresses of each.",
        "Check your work in Python: `python3 -c \"import ipaddress as i; print(list(i.ip_network('10.20.30.0/24').subnets(new_prefix=26)))\"`.",
        "In a sandbox account open VPC > Your VPCs > Create VPC, choose 'VPC only', CIDR `10.20.0.0/16`. VPCs and subnets are free; do not create NAT gateways, which are charged per hour.",
        "Create the six subnets in two AZs with your planned CIDRs. Try to create an overlapping subnet and read the error.",
        "Look at a /26 subnet in the console and confirm 'Available IPv4 addresses' shows 59 (64 minus 5).",
        "Run `aws ec2 describe-subnets --filters Name=vpc-id,Values=<vpc-id> --query \"Subnets[].[CidrBlock,AvailabilityZone,AvailableIpAddressCount]\" --output table`.",
        "Delete the subnets and the VPC when done."
      ],
      "verify": "The console and CLI show available counts of 251 for each /24 and 59 for each /26, matching your paper calculation, and your overlapping subnet was rejected."
    },
    "resources": [
      {
        "t": "Amazon VPC: subnet CIDR blocks (subnet sizing)",
        "u": "https://docs.aws.amazon.com/vpc/latest/userguide/subnet-sizing.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Amazon VPC: VPC CIDR blocks",
        "u": "https://docs.aws.amazon.com/vpc/latest/userguide/vpc-cidr-blocks.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "IP addressing for your VPCs and subnets",
        "u": "https://docs.aws.amazon.com/vpc/latest/userguide/vpc-ip-addressing.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "RFC 4632: Classless Inter-domain Routing (CIDR)",
        "u": "https://datatracker.ietf.org/doc/html/rfc4632",
        "k": "Docs",
        "free": true
      },
      {
        "t": "RFC 1918: Address Allocation for Private Internets",
        "u": "https://datatracker.ietf.org/doc/html/rfc1918",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Online IP Subnet Calculator",
        "u": "https://www.subnet-calculator.com/",
        "k": "Tool",
        "free": true
      }
    ],
    "check": [
      {
        "q": "How many usable IP addresses does a /27 subnet have in AWS, and why?",
        "a": "A /27 has 2 to the power of 5 = 32 addresses. AWS reserves five in every subnet: the network address, .1 for the VPC router, .2 for DNS, .3 for future use and the last address as broadcast. That leaves 27 usable."
      },
      {
        "q": "Is 10.1.70.5 inside 10.1.64.0/18?",
        "a": "A /18 fixes the first two octets plus 2 bits of the third, so block size in the third octet is 64 and blocks start at 0, 64, 128, 192. 10.1.64.0/18 runs from 10.1.64.0 to 10.1.127.255, so 10.1.70.5 is inside."
      },
      {
        "q": "Your company wants to connect a newly acquired business's VPC to yours through Transit Gateway, but both use 10.0.0.0/16. What are the options?",
        "a": "Overlapping ranges cannot be routed directly. Options are to re-address one VPC (best long term), add a non-overlapping secondary CIDR and move workloads, use private NAT gateways to translate between the ranges, or expose specific services with AWS PrivateLink, which does not need routing between the VPCs. Then put an IPAM plan in place to stop it recurring."
      },
      {
        "q": "A security group rule allows 0.0.0.0/0 on port 22 but the team says 'it is fine, the subnet is private'. What do you check?",
        "a": "Whether the subnet is truly private is decided by its route table: check it has no 0.0.0.0/0 or ::/0 route to an internet gateway and that the instance has no public IP or Elastic IP. Also check for an IPv6 ::/0 rule. Even if private, 0.0.0.0/0 still allows every peered, VPN and internal host, so narrow it to a bastion or remove SSH in favour of Session Manager."
      },
      {
        "q": "Why might a team run out of IPs in a /24 subnet that has only 30 EC2 instances?",
        "a": "Other things take addresses: each load balancer node, interface endpoints, Lambda functions attached to the VPC, NAT gateways, and especially EKS, where the default VPC CNI gives every pod a VPC IP. Plus five are reserved. Size subnets for growth and monitor the available IP count."
      }
    ]
  },
  "n-routing": {
    "bg": "Switches and routers are what turn individual cables into networks. Switching moves frames inside one network, and VLANs (standardised as IEEE 802.1Q in the late 1990s) let one physical switch carry many separate networks. Routing moves packets between networks: OSPF finds the best path inside one organisation, and BGP, first published in 1989, is how the tens of thousands of independent networks on the internet exchange routes. You used OSPF in the NOC; in AWS, the VPC router does the switching and routing for you, but BGP is still how your company connects to AWS over Site-to-Site VPN and Direct Connect, and BGP hijacks have redirected real traffic, so security engineers must understand it.",
    "explain": [
      {
        "h": "Switching and VLANs"
      },
      "A switch learns which MAC address sits on which port by watching source addresses, and stores this in its **MAC address table** (CAM table). It forwards frames only to the right port; unknown or broadcast frames are flooded to all ports in the same **broadcast domain**. A **VLAN** splits one switch into several broadcast domains. Ports are either **access ports** (one VLAN, untagged) or **trunk ports** that carry many VLANs, each frame marked with an 802.1Q tag holding a 12-bit VLAN ID (1 to 4094 usable). Traffic between VLANs must go through a router or layer 3 switch, which is where you put access control lists.",
      "Security angle: VLANs are segmentation, not strong isolation. Attacks include **VLAN hopping** (switch spoofing via auto-negotiated trunks, or double tagging when the attacker is on the native VLAN) and MAC flooding. Defences: disable auto-trunking (DTP) on access ports, set the native VLAN to an unused ID, port security, and filter traffic between VLANs.",
      "In AWS there are no VLANs or switches you manage: the VPC is a software-defined network and isolation between VPCs and accounts is enforced by the AWS hypervisor and network fabric. VLANs do appear at the edge: each Direct Connect virtual interface (VIF) is an 802.1Q VLAN on the physical connection.",
      {
        "h": "Routing basics and the VPC router"
      },
      "A router decides where each packet goes using its **routing table**. The rule that matters most is **longest prefix match**: the most specific route wins. With routes `10.0.0.0/16 local`, `10.0.5.0/24 pcx-123` and `0.0.0.0/0 igw-abc`, a packet to `10.0.5.9` goes to the peering connection, not local. Routes can be **static** (typed in) or **dynamic** (learned from a routing protocol).",
      "Every VPC has an implicit router at the .1 address of each subnet. Route tables are attached to subnets, and the `local` route for the VPC CIDR always exists. Targets include an internet gateway, NAT gateway, VPC peering, Transit Gateway, virtual private gateway, Gateway Load Balancer endpoint or Network Firewall endpoint. Security engineers use route tables for inspection: send `0.0.0.0/0` from private subnets to a Network Firewall endpoint before the NAT gateway, and every outbound packet is inspected.",
      {
        "code": "aws ec2 create-route --route-table-id rtb-0abc --destination-cidr-block 0.0.0.0/0 --vpc-endpoint-id vpce-0fw123\naws ec2 describe-route-tables --filters Name=vpc-id,Values=vpc-0abc --query \"RouteTables[].Routes[]\"",
        "lang": "bash"
      },
      {
        "h": "OSPF: routing inside one organisation"
      },
      "OSPF is an **interior gateway protocol** and a **link-state** protocol. Each router floods link-state advertisements describing its links and their costs, every router builds the same map, and each runs Dijkstra's shortest path first algorithm to compute best paths. Large networks are split into **areas** joined to the backbone area 0 to limit flooding. Security points: enable OSPF authentication (HMAC-SHA in OSPFv2 per RFC 5709, or IPsec for OSPFv3) so a rogue device cannot inject routes, and make interfaces facing users passive. AWS does not run OSPF inside a VPC; you meet it on the on-premises side, where routes learned by OSPF are redistributed into BGP towards AWS.",
      {
        "h": "BGP: routing between organisations and to AWS"
      },
      "BGP is a **path-vector** **exterior gateway protocol**. Each independent network is an **Autonomous System** with an AS number (ASN). BGP neighbours form a TCP session on port 179 and exchange prefixes with attributes such as **AS_PATH** (the list of ASes a route passed through, used for loop prevention and path choice), local preference and MED. eBGP runs between different ASes; iBGP within one.",
      {
        "ul": [
          "**Site-to-Site VPN**: each connection has two IPsec tunnels; with dynamic routing, BGP runs inside each tunnel so failover between tunnels is automatic.",
          "**Direct Connect**: you must use BGP on every VIF. Private VIFs reach VPCs (via a virtual private gateway or Direct Connect gateway), transit VIFs reach Transit Gateways, public VIFs reach AWS public endpoints.",
          "**Transit Gateway**: a regional hub with its own route tables. Associations and propagations let you build segmentation, for example production and development VPCs that can both reach shared services but not each other."
        ]
      },
      "The Amazon side uses a private ASN by default (64512, changeable), and you choose yours from the private range 64512 to 65534 if you have no public one.",
      {
        "h": "BGP security"
      },
      "BGP trusts what neighbours announce. In 2008 Pakistan Telecom announced a more specific prefix for YouTube and, through its upstream provider, took YouTube offline worldwide for hours. In 2018 attackers hijacked IP space belonging to Amazon Route 53 to redirect DNS for a cryptocurrency site and steal funds. Defences: **RPKI** with route origin validation (signed records of which AS may originate a prefix), strict prefix filters on what you accept from peers, maximum-prefix limits, BGP MD5 or TCP-AO authentication on sessions (AWS VPN and Direct Connect support a BGP authentication key), and monitoring for unexpected announcements of your prefixes. Within AWS, watch for route table changes with CloudTrail and AWS Config, because a single changed route can send traffic around your firewall.",
      {
        "h": "Common mistakes"
      },
      {
        "ul": [
          "Adding a more specific route that silently bypasses an inspection appliance.",
          "Enabling Transit Gateway default association and propagation for every attachment, which creates a flat network where everything reaches everything.",
          "Advertising `0.0.0.0/0` or a too-large prefix from on-premises over BGP, pulling AWS internet traffic back through the data centre."
        ]
      }
    ],
    "terms": [
      [
        "Switch",
        "A layer 2 device that forwards frames to the port where the destination MAC address lives."
      ],
      [
        "Broadcast domain",
        "The set of devices that receive each other's broadcast frames; one VLAN is one broadcast domain."
      ],
      [
        "VLAN",
        "Virtual LAN: a logical layer 2 network on shared switches, identified by an 802.1Q tag."
      ],
      [
        "Trunk port",
        "A switch port carrying several VLANs, with each frame tagged with its VLAN ID."
      ],
      [
        "VLAN hopping",
        "An attack that gets frames from one VLAN into another, using rogue trunking or double 802.1Q tags."
      ],
      [
        "Longest prefix match",
        "The routing rule that the most specific matching route (largest prefix length) wins."
      ],
      [
        "OSPF",
        "Open Shortest Path First: a link-state interior routing protocol that computes shortest paths with Dijkstra's algorithm."
      ],
      [
        "Link-state advertisement",
        "An OSPF message describing a router's links and their costs, flooded to all routers in an area."
      ],
      [
        "BGP",
        "Border Gateway Protocol: the path-vector protocol that exchanges routes between autonomous systems over TCP port 179."
      ],
      [
        "Autonomous System (ASN)",
        "A network under one administrative control with one routing policy, identified by an AS number."
      ],
      [
        "AS_PATH",
        "The BGP attribute listing the autonomous systems a route has passed through."
      ],
      [
        "RPKI",
        "Resource Public Key Infrastructure: cryptographically signed records proving which AS may originate a prefix, used to reject hijacked routes."
      ],
      [
        "Transit Gateway",
        "An AWS regional router hub connecting many VPCs, VPNs and Direct Connect gateways, with its own route tables."
      ],
      [
        "Virtual interface (VIF)",
        "A logical Direct Connect connection, carried as an 802.1Q VLAN with its own BGP session."
      ]
    ],
    "lab": {
      "title": "Route tables, longest prefix match and inspection routing",
      "cost": "Free tier",
      "steps": [
        "In a sandbox VPC (`10.30.0.0/16`) create two subnets and two route tables, 'public-rt' and 'private-rt'. Attach an internet gateway to the VPC.",
        "Add `0.0.0.0/0 -> igw` to public-rt only and associate it with the first subnet.",
        "Add a more specific route `10.99.0.0/16 -> igw` to private-rt (any target works for the exercise), associate it with the second subnet, and explain in your notes why `10.99.1.1` would match it over `0.0.0.0/0`.",
        "Run `aws ec2 describe-route-tables --filters Name=vpc-id,Values=<vpc-id>` and identify the local route in each table.",
        "Open CloudTrail > Event history, filter on event name `CreateRoute`, and find your change with your identity and time. This is how you would detect a malicious route change.",
        "Read the Transit Gateway route tables doc and draw, on paper, a design where prod and dev VPCs reach a shared-services VPC but not each other, marking associations and propagations.",
        "Optional, on your laptop only: install a free routing lab such as GNS3 or Containerlab and bring up an OSPF adjacency with authentication between two virtual routers.",
        "Delete the route tables, subnets, internet gateway and VPC."
      ],
      "verify": "Your notes show the correct route chosen for three test destinations, a CloudTrail CreateRoute event from your session, and a Transit Gateway segmentation diagram."
    },
    "resources": [
      {
        "t": "Configure route tables (Amazon VPC)",
        "u": "https://docs.aws.amazon.com/vpc/latest/userguide/VPC_Route_Tables.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Transit gateway route tables",
        "u": "https://docs.aws.amazon.com/vpc/latest/tgw/tgw-route-tables.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "What is AWS Direct Connect?",
        "u": "https://docs.aws.amazon.com/directconnect/latest/UserGuide/Welcome.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "RFC 4271: A Border Gateway Protocol 4 (BGP-4)",
        "u": "https://datatracker.ietf.org/doc/html/rfc4271",
        "k": "Docs",
        "free": true
      },
      {
        "t": "RFC 2328: OSPF Version 2",
        "u": "https://datatracker.ietf.org/doc/html/rfc2328",
        "k": "Docs",
        "free": true
      },
      {
        "t": "What is a transit gateway?",
        "u": "https://docs.aws.amazon.com/vpc/latest/tgw/what-is-transit-gateway.html",
        "k": "Docs",
        "free": true
      }
    ],
    "check": [
      {
        "q": "A route table has 10.0.0.0/16 local, 10.1.0.0/16 to a Transit Gateway, 10.1.8.0/24 to a VPC peering connection and 0.0.0.0/0 to a NAT gateway. Where do packets to 10.1.8.4, 10.1.9.4 and 8.8.8.8 go?",
        "a": "Longest prefix match decides. 10.1.8.4 matches both 10.1.0.0/16 and 10.1.8.0/24, so the more specific /24 wins and it goes to the peering connection. 10.1.9.4 matches only the /16 and goes to the Transit Gateway. 8.8.8.8 matches only 0.0.0.0/0 and goes to the NAT gateway."
      },
      {
        "q": "How would you segment prod and dev VPCs attached to the same Transit Gateway?",
        "a": "Turn off default route table association and propagation. Create separate TGW route tables for prod, dev and shared services. Associate each VPC attachment with its own table and propagate only shared-services routes into prod and dev tables, and prod and dev routes into the shared-services table, so prod and dev never learn each other's routes. Optionally route inter-segment traffic through an inspection VPC."
      },
      {
        "q": "What is a BGP hijack and how do networks defend against it?",
        "a": "A BGP hijack is when an AS announces prefixes it does not own, or more specific ones, so other networks send that traffic to it; the 2008 YouTube outage and 2018 Route 53 hijack are examples. Defences are RPKI route origin validation, strict prefix filters and max-prefix limits on peering sessions, session authentication, and monitoring announcements of your own prefixes."
      },
      {
        "q": "Why does Direct Connect use VLANs?",
        "a": "One physical Direct Connect port can carry several logical connections. Each virtual interface (private, public or transit) is an 802.1Q VLAN with its own BGP session, so traffic for different purposes stays separated on the same link."
      },
      {
        "q": "An attacker with limited IAM rights modifies a route table. What could they achieve and how would you detect it?",
        "a": "They could send traffic around a Network Firewall or proxy, route data to an instance they control, or break connectivity. Detect it through CloudTrail events such as CreateRoute and ReplaceRoute alerted by EventBridge, AWS Config rules or Security Hub checks on route tables, and restrict ec2:CreateRoute and ReplaceRoute to network admins with SCPs."
      }
    ]
  },
  "n-devices": {
    "bg": "The first network firewalls in the late 1980s were packet filters on routers that checked each packet alone. Check Point popularised stateful inspection in the 1990s, intrusion detection systems such as Snort (1998) added signature matching, and next-generation firewalls later added application awareness. Proxies and load balancers grew up alongside to control web access and spread load. In AWS every one of these exists as a managed service: security groups, NACLs, AWS Network Firewall, Gateway Load Balancer for third-party appliances, ALB and NLB, and GuardDuty for detection. Knowing which device does what, and whether it is stateful, is a standard interview topic.",
    "explain": [
      {
        "h": "Stateless versus stateful"
      },
      "A **stateless** filter judges every packet on its own, with no memory. To allow a web server to answer, you must allow inbound TCP 443 and also allow outbound replies to the client's **ephemeral port** (a random high port, typically 1024 to 65535). A **stateful** filter keeps a **connection tracking table**: once it allows the first packet of a connection, it automatically allows the return traffic.",
      {
        "ul": [
          "**NACL**: stateless, attached to a subnet, numbered rules evaluated lowest first until one matches, supports allow and deny. The default NACL allows everything; a new custom NACL denies everything until you add rules.",
          "**Security group**: stateful, attached to an ENI, allow rules only, all rules evaluated together. It can reference another security group as a source, which is the cleanest way to say 'only the ALB may reach the app'.",
          "**AWS Network Firewall**: a managed firewall in its own subnet with both a stateless engine and a stateful engine compatible with Suricata rules; supports domain allow-lists and IPS mode."
        ]
      },
      {
        "code": "# Stateful SG: only the ALB's security group may reach the app on 8080\naws ec2 authorize-security-group-ingress --group-id sg-app \\\n  --protocol tcp --port 8080 --source-group sg-alb\n# Stateless NACL needs both directions\naws ec2 create-network-acl-entry --network-acl-id acl-1 --ingress --rule-number 100 \\\n  --protocol tcp --port-range From=443,To=443 --cidr-block 0.0.0.0/0 --rule-action allow\naws ec2 create-network-acl-entry --network-acl-id acl-1 --egress --rule-number 100 \\\n  --protocol tcp --port-range From=1024,To=65535 --cidr-block 0.0.0.0/0 --rule-action allow",
        "lang": "bash"
      },
      "Use NACLs as a coarse backstop, for example to deny a known bad IP range at subnet level, because security groups cannot deny. Use security groups as the main, fine-grained control.",
      {
        "h": "Next-generation firewalls and IDS/IPS"
      },
      "A **next-generation firewall (NGFW)** adds application identification, user identity, TLS inspection and threat signatures to stateful filtering. An **IDS** watches a copy of traffic and alerts; an **IPS** sits inline and can drop. Detection is either **signature-based** (known patterns, such as a Suricata rule matching an exploit string) or **anomaly-based** (deviation from a baseline). Open-source engines are Snort, Suricata and Zeek; commercial ones include Palo Alto Networks, Fortinet and Check Point, all available on AWS Marketplace.",
      {
        "code": "# Suricata-compatible stateful rule for AWS Network Firewall\ndrop tls $HOME_NET any -> $EXTERNAL_NET any (tls.sni; content:\"badsite.example\"; nocase; msg:\"Block bad domain\"; sid:1000001; rev:1;)",
        "lang": "text"
      },
      "In AWS there are three ways to get IDS/IPS: AWS Network Firewall in IPS mode; third-party appliances behind a **Gateway Load Balancer**, which transparently forwards packets to a fleet of appliances using the GENEVE protocol (UDP 6081) so they scale and fail over; or detection-only via **Amazon GuardDuty**, which analyses VPC Flow Logs, DNS logs and CloudTrail without any appliance. GuardDuty is not inline and cannot block by itself; you automate a response with EventBridge.",
      {
        "h": "Proxies"
      },
      "A **forward proxy** sits in front of clients and makes requests on their behalf, used to control and log outbound web access (Squid, Zscaler and other secure web gateways). A **reverse proxy** sits in front of servers, hiding them and terminating TLS (Nginx, Envoy, CloudFront, ALB). In AWS, egress control for servers is often a Network Firewall domain allow-list or a Squid proxy fleet, because NAT gateways do no filtering. This matters for security because restricting egress stops malware from calling home and limits data exfiltration.",
      {
        "h": "Load balancers"
      },
      {
        "ul": [
          "**Application Load Balancer (ALB)**: layer 7, routes on host, path and headers, terminates TLS with ACM certificates, integrates with AWS WAF and can authenticate users with Amazon Cognito or OIDC before requests reach the app.",
          "**Network Load Balancer (NLB)**: layer 4, TCP, UDP and TLS, very high throughput, static IPs per AZ, preserves client source IP; now supports security groups.",
          "**Gateway Load Balancer (GWLB)**: layer 3, for inserting security appliances.",
          "**Classic Load Balancer**: legacy; migrate away."
        ]
      },
      "Security settings on load balancers: redirect HTTP to HTTPS, choose a modern TLS security policy, enable access logs, enable deletion protection, use `drop invalid header fields` on ALB to reduce request smuggling risk, and keep targets in private subnets whose security group accepts only the load balancer's security group.",
      {
        "h": "Common mistakes"
      },
      {
        "ul": [
          "Forgetting NACL return rules for ephemeral ports, so traffic is allowed in but replies are dropped.",
          "Expecting GuardDuty to block an attack. It detects; you must automate the block.",
          "Assuming a NAT gateway is a firewall. It hides private IPs but allows any outbound destination.",
          "Exposing instances directly with public IPs instead of behind an ALB, and allowing the app port from `0.0.0.0/0` instead of from the ALB security group.",
          "TLS inspection without thinking about privacy, certificate pinning and the key management it requires."
        ]
      },
      "AI-era note: vendors now add machine learning to NGFWs and GuardDuty uses ML for anomaly findings, but rules, segmentation and least-privilege network paths are still what stop most attacks."
    ],
    "terms": [
      [
        "Stateless filter",
        "A filter that evaluates each packet independently, so return traffic needs its own rule."
      ],
      [
        "Stateful filter",
        "A filter that tracks connections and automatically allows reply traffic for allowed connections."
      ],
      [
        "Ephemeral port",
        "A temporary high-numbered source port a client uses for one connection, often in 1024 to 65535."
      ],
      [
        "Connection tracking",
        "The table a stateful device keeps of active connections to recognise return packets."
      ],
      [
        "NGFW",
        "Next-generation firewall: a stateful firewall that also identifies applications and users, inspects TLS and applies threat signatures."
      ],
      [
        "IDS",
        "Intrusion detection system: monitors traffic and alerts on suspicious activity without blocking."
      ],
      [
        "IPS",
        "Intrusion prevention system: sits inline and can drop malicious traffic."
      ],
      [
        "Suricata",
        "An open-source IDS/IPS engine; AWS Network Firewall stateful rules use its rule syntax."
      ],
      [
        "Forward proxy",
        "A server that makes outbound requests for clients, used to filter and log their web access."
      ],
      [
        "Reverse proxy",
        "A server in front of back-end servers that receives client requests, often terminating TLS and hiding the servers."
      ],
      [
        "Gateway Load Balancer",
        "An AWS load balancer that transparently sends traffic through a fleet of third-party security appliances."
      ],
      [
        "GENEVE",
        "Generic Network Virtualization Encapsulation: the tunnelling protocol GWLB uses to carry original packets to appliances, on UDP 6081."
      ],
      [
        "Amazon GuardDuty",
        "An AWS threat detection service that analyses logs such as VPC Flow Logs, DNS logs and CloudTrail to produce findings."
      ],
      [
        "TLS termination",
        "Decrypting TLS at a device such as a load balancer so it can read and route the traffic."
      ]
    ],
    "lab": {
      "title": "Stateful versus stateless in practice",
      "cost": "Free tier",
      "steps": [
        "In a sandbox VPC with one public subnet, launch a free-tier Amazon Linux instance. User data: `dnf install -y nginx && systemctl enable --now nginx`.",
        "Security group: allow TCP 80 from your IP only. Browse to the instance's public IP and confirm the Nginx page loads.",
        "Create a custom NACL, add only an inbound rule 100 allowing TCP 80 from your IP, and associate it with the subnet. Reload: the page now fails, because the outbound reply to your ephemeral port is denied.",
        "Add outbound rule 100 allowing TCP 1024 to 65535 to your IP. Reload and it works. Write down why this proves NACLs are stateless.",
        "Add inbound NACL rule 50 denying your IP on TCP 80 and reload. It fails because rule 50 is evaluated before rule 100. Remove it.",
        "Enable VPC Flow Logs on the subnet to CloudWatch Logs (small charge; check pricing) and find REJECT records from your test.",
        "Read the GuardDuty and Network Firewall overview pages and write three sentences on when you would choose each.",
        "Clean up: re-associate the default NACL, delete the custom NACL, flow log, log group and instance."
      ],
      "verify": "Flow log REJECT records appear for the period when outbound ephemeral ports were blocked, and your notes explain both NACL behaviours you observed."
    },
    "resources": [
      {
        "t": "Control subnet traffic with network access control lists",
        "u": "https://docs.aws.amazon.com/vpc/latest/userguide/vpc-network-acls.html",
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
        "t": "What is AWS Network Firewall?",
        "u": "https://docs.aws.amazon.com/network-firewall/latest/developerguide/what-is-aws-network-firewall.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "What is Elastic Load Balancing?",
        "u": "https://docs.aws.amazon.com/elasticloadbalancing/latest/userguide/what-is-load-balancing.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "What is Amazon GuardDuty?",
        "u": "https://docs.aws.amazon.com/guardduty/latest/ug/what-is-guardduty.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Suricata documentation",
        "u": "https://docs.suricata.io/en/latest/",
        "k": "Docs",
        "free": true
      }
    ],
    "check": [
      {
        "q": "Explain the difference between security groups and NACLs and when you would use each.",
        "a": "Security groups are stateful, attach to ENIs, support only allow rules and evaluate all rules together; they are the main fine-grained control and can reference other security groups. NACLs are stateless, attach to subnets, support allow and deny with numbered rules evaluated in order. Use NACLs as a coarse backstop, for example to block a malicious IP range, since security groups cannot deny."
      },
      {
        "q": "After adding a custom NACL, users can no longer load a website though inbound 443 is allowed. Why?",
        "a": "NACLs are stateless, and a custom NACL denies all outbound traffic by default. The server's replies go to the client's ephemeral port, so you must add an outbound rule allowing TCP 1024 to 65535 (or the appropriate range) to the clients."
      },
      {
        "q": "How would you add IPS inspection for all internet-bound traffic from private subnets in AWS?",
        "a": "Deploy AWS Network Firewall in dedicated firewall subnets, then change the private subnets' route tables to send 0.0.0.0/0 to the firewall endpoint, and the firewall subnet's route to the NAT gateway, with return routing set symmetrically. Use stateful Suricata-compatible rules and domain allow-lists in drop mode. Alternatively, insert third-party NGFWs with Gateway Load Balancer."
      },
      {
        "q": "GuardDuty reports an EC2 instance communicating with a known command-and-control server. Does GuardDuty block it? What do you do?",
        "a": "No, GuardDuty only detects. Contain the instance by moving it to an isolation security group with no rules (noting existing tracked connections may persist until they end), snapshot its volumes for forensics, and add the IP or domain to Network Firewall or DNS Firewall blocks. Automate this pattern with EventBridge and Lambda or Step Functions."
      },
      {
        "q": "ALB or NLB: which would you put in front of a web app that needs WAF and user login, and why?",
        "a": "An ALB, because it works at layer 7: it can integrate with AWS WAF, route by host and path, terminate TLS with ACM certificates and authenticate users with Cognito or OIDC. An NLB works at layer 4 and suits non-HTTP protocols, static IPs or extreme throughput, but cannot use WAF directly."
      }
    ]
  },
  "n-vpn": {
    "bg": "Before VPNs, companies leased private lines between offices, which was expensive and slow to provision. IPsec was standardised by the IETF in the 1990s to encrypt traffic across the public internet, SSL VPNs became popular in the 2000s because they work through any firewall that allows HTTPS, and WireGuard (merged into the Linux kernel in 2020) offered a much smaller, simpler design. Today almost every company connects its data centre or offices to AWS with Site-to-Site VPN, often as a backup for Direct Connect, and remote users reach private resources with AWS Client VPN or a zero trust alternative. VPN appliances are also one of the most attacked internet-facing products, so security engineers must know both how they work and how they fail.",
    "explain": [
      {
        "h": "What a VPN does"
      },
      "A VPN builds an encrypted **tunnel**: the original packet is encrypted, authenticated and wrapped inside a new packet addressed between the two tunnel endpoints. Observers on the internet see only the outer addresses. A **site-to-site** VPN joins two networks through gateways; a **remote access** VPN joins a single device to a network.",
      {
        "h": "IPsec"
      },
      "IPsec is a suite working at layer 3. It is set up in two phases by **IKE** (Internet Key Exchange, now IKEv2):",
      {
        "ul": [
          "**Phase 1** (IKE SA): the gateways authenticate each other with a pre-shared key or certificates and run Diffie-Hellman to agree on keys, over UDP 500 (UDP 4500 when NAT traversal is needed).",
          "**Phase 2** (IPsec SA, also called child SA): they agree on how to protect the actual data, usually with **ESP** (IP protocol 50), which encrypts and authenticates. **AH** (protocol 51) only authenticates and is rarely used.",
          "**Tunnel mode** encrypts the whole original packet and adds a new IP header (used for site-to-site); **transport mode** protects only the payload.",
          "**Perfect forward secrecy (PFS)** means a fresh Diffie-Hellman exchange for each key, so stealing one key does not expose past traffic."
        ]
      },
      "**AWS Site-to-Site VPN** uses IPsec. You create a **customer gateway** (a record of your on-premises device's public IP and ASN) and attach the VPN either to a **virtual private gateway** on one VPC or to a **Transit Gateway**. Each VPN connection gives you **two tunnels** terminating in different AWS endpoints for redundancy; configure both. Routing is static or dynamic with BGP, and AWS lets you choose allowed IKE versions, encryption, integrity and Diffie-Hellman groups per tunnel. Turn on tunnel logging to CloudWatch Logs to troubleshoot.",
      {
        "code": "aws ec2 create-customer-gateway --type ipsec.1 --public-ip 203.0.113.10 --bgp-asn 65010\naws ec2 create-vpn-connection --type ipsec.1 --customer-gateway-id cgw-0abc \\\n  --transit-gateway-id tgw-0abc --options TunnelOptions='[{IKEVersions=[{Value=ikev2}],Phase1EncryptionAlgorithms=[{Value=AES256-GCM-16}]}]'",
        "lang": "bash"
      },
      {
        "h": "SSL/TLS VPN and AWS Client VPN"
      },
      "An SSL VPN (really TLS today) tunnels traffic inside TLS, usually on TCP or UDP 443, so it passes through hotel and office firewalls. OpenVPN is the best-known open-source example. **AWS Client VPN** is a managed, OpenVPN-based remote access service: users authenticate with mutual certificate authentication, Active Directory, or SAML federation (for example with IAM Identity Center or Microsoft Entra ID), and you use **authorization rules** to decide which groups reach which CIDRs. Decide between **split tunnel** (only VPC traffic goes through the VPN) and full tunnel (all traffic, letting you inspect it but costing more bandwidth).",
      {
        "h": "WireGuard"
      },
      "WireGuard is a modern VPN protocol with a deliberately small codebase. It uses a fixed set of modern algorithms (Curve25519 for key exchange, ChaCha20-Poly1305 for encryption, BLAKE2s for hashing), runs over UDP, and identifies peers by public key, much like SSH keys. There is no cipher negotiation, which removes downgrade attacks. Tools such as Tailscale build on it. AWS has no managed WireGuard service, so you would run it yourself on EC2 and own the patching and high availability.",
      {
        "code": "[Interface]\nPrivateKey = <laptop-private-key>\nAddress = 10.99.0.2/32\n[Peer]\nPublicKey = <server-public-key>\nEndpoint = 198.51.100.7:51820\nAllowedIPs = 10.20.0.0/16",
        "lang": "ini"
      },
      {
        "h": "Direct Connect is not encrypted by default"
      },
      "Direct Connect is a private physical link, but traffic on it is not encrypted by default. To encrypt, run Site-to-Site VPN over a Direct Connect public or transit VIF, or use **MACsec** (layer 2 encryption) on supported dedicated connections. Many compliance teams ask about this, so remember it.",
      {
        "h": "Security angle: VPNs under attack, and zero trust"
      },
      "Internet-facing VPN appliances from several major vendors have had critical, actively exploited vulnerabilities in recent years, and CISA has repeatedly issued emergency directives about them. Defences: patch quickly, enforce MFA, never allow shared accounts, send VPN logs to the SIEM and alert on impossible travel or brute force. A traditional VPN also gives broad network access once connected. The **zero trust** alternative grants access per application after checking identity and device posture; in AWS that is **AWS Verified Access**, and vendors such as Zscaler and Cloudflare offer similar services.",
      {
        "h": "Common mistakes"
      },
      {
        "ul": [
          "Configuring only one of the two AWS tunnels, so routine AWS maintenance causes an outage.",
          "Allowing old IKEv1 and weak Diffie-Hellman groups 'for compatibility'.",
          "Overlapping CIDRs between on-premises and the VPC.",
          "Client VPN authorization rules that allow `0.0.0.0/0` for all users instead of per group."
        ]
      }
    ],
    "terms": [
      [
        "VPN",
        "Virtual private network: an encrypted tunnel carrying private traffic across an untrusted network."
      ],
      [
        "IPsec",
        "A suite of protocols that authenticates and encrypts IP packets at layer 3."
      ],
      [
        "IKE",
        "Internet Key Exchange: the protocol that authenticates IPsec peers and negotiates keys, on UDP 500 and 4500."
      ],
      [
        "Security association (SA)",
        "An agreed set of keys and algorithms for one direction or phase of an IPsec connection."
      ],
      [
        "ESP",
        "Encapsulating Security Payload: the IPsec protocol (IP protocol 50) that encrypts and authenticates packets."
      ],
      [
        "Diffie-Hellman",
        "A method for two parties to agree on a shared secret key over a public channel."
      ],
      [
        "Perfect forward secrecy",
        "Generating fresh keys per session so that one stolen key cannot decrypt past traffic."
      ],
      [
        "NAT traversal",
        "Wrapping IPsec in UDP 4500 so it can pass through devices doing NAT."
      ],
      [
        "Customer gateway",
        "The AWS resource describing your on-premises VPN device: its public IP and BGP ASN."
      ],
      [
        "Virtual private gateway",
        "The VPN endpoint on the AWS side attached to a single VPC."
      ],
      [
        "Split tunnel",
        "A remote access setting that sends only selected traffic through the VPN and the rest directly to the internet."
      ],
      [
        "WireGuard",
        "A modern, minimal VPN protocol over UDP using fixed modern cryptography and public-key peer identities."
      ],
      [
        "MACsec",
        "IEEE 802.1AE layer 2 encryption, available on some Direct Connect dedicated connections."
      ],
      [
        "AWS Verified Access",
        "An AWS zero trust service that grants per-application access based on identity and device posture without a VPN."
      ]
    ],
    "lab": {
      "title": "Build a WireGuard tunnel to a private EC2 instance",
      "cost": "Free tier",
      "steps": [
        "Install the official WireGuard client on your own laptop from wireguard.com/install.",
        "In a sandbox VPC with CIDR 10.20.0.0/16 launch two free-tier Amazon Linux 2023 instances: 'vpn' in a public subnet and 'app' in a private subnet with no public IP.",
        "On 'vpn', install WireGuard tools (`sudo dnf install -y wireguard-tools`), generate keys with `wg genkey | tee priv | wg pubkey > pub`, and write `/etc/wireguard/wg0.conf` with Address 10.99.0.1/24, ListenPort 51820 and a [Peer] for your laptop's public key with AllowedIPs 10.99.0.2/32.",
        "Enable IP forwarding (`sysctl -w net.ipv4.ip_forward=1`), disable the source/destination check on the 'vpn' instance, and add a route in the private subnet's route table for 10.99.0.0/24 to the 'vpn' instance's ENI.",
        "Security groups: 'vpn' allows UDP 51820 from your home IP only; 'app' allows ICMP and TCP 22 from the tunnel range 10.99.0.0/24 (the forwarded packets keep your laptop's tunnel IP as source, so a security-group reference would not match them).",
        "Start the tunnel (`sudo wg-quick up wg0`) and in the laptop client import a config with AllowedIPs 10.20.0.0/16 (split tunnel).",
        "Ping the private IP of 'app'. Run `sudo wg show` on the server to see the handshake time and bytes.",
        "Optional reading: walk through creating an AWS Site-to-Site VPN in the console without clicking Create (it is charged per hour), noting the two tunnels and the IKE options.",
        "Terminate both instances and delete the route and security groups."
      ],
      "verify": "You can ping the private-only instance from your laptop, `wg show` shows a recent handshake, and disconnecting the tunnel makes the ping fail."
    },
    "resources": [
      {
        "t": "What is AWS Site-to-Site VPN?",
        "u": "https://docs.aws.amazon.com/vpn/latest/s2svpn/VPC_VPN.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "How AWS Site-to-Site VPN works",
        "u": "https://docs.aws.amazon.com/vpn/latest/s2svpn/how_it_works.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "What is AWS Client VPN?",
        "u": "https://docs.aws.amazon.com/vpn/latest/clientvpn-admin/what-is.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "MAC Security (MACsec) for Direct Connect",
        "u": "https://docs.aws.amazon.com/directconnect/latest/UserGuide/MACsec.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "WireGuard Quick Start",
        "u": "https://www.wireguard.com/quickstart/",
        "k": "Docs",
        "free": true
      },
      {
        "t": "RFC 4301: Security Architecture for the Internet Protocol",
        "u": "https://datatracker.ietf.org/doc/html/rfc4301",
        "k": "Docs",
        "free": true
      }
    ],
    "check": [
      {
        "q": "Walk through how an IPsec site-to-site tunnel is established.",
        "a": "In IKE phase 1 the two gateways authenticate each other with a pre-shared key or certificates and use Diffie-Hellman to create a secure channel, over UDP 500 or 4500. In phase 2 they negotiate child SAs that define the ESP encryption and integrity algorithms and keys for the data. Data is then sent as ESP in tunnel mode, and keys are rekeyed periodically, ideally with PFS."
      },
      {
        "q": "Why does AWS give you two tunnels per Site-to-Site VPN connection, and what happens if you configure only one?",
        "a": "The tunnels terminate on different AWS endpoints so one can stay up during maintenance or failure. If you configure only one, AWS maintenance on that endpoint takes your connection down. Configure both, ideally with BGP so failover is automatic."
      },
      {
        "q": "An auditor says traffic over Direct Connect must be encrypted. What are your options?",
        "a": "Direct Connect is private but not encrypted by default. Use MACsec on supported dedicated connections for layer 2 encryption, or run an IPsec Site-to-Site VPN over the Direct Connect connection (for example a private IP VPN over a transit VIF). Application-level TLS is also expected for sensitive traffic regardless."
      },
      {
        "q": "Compare WireGuard and IPsec.",
        "a": "IPsec is a large, flexible standard with negotiable algorithms, broad vendor support and AWS managed services. WireGuard is small and easier to audit, uses a fixed modern cipher suite with no negotiation, and identifies peers by public key, but has no AWS managed service and fewer enterprise features, so you operate it yourself."
      },
      {
        "q": "Your company's internet-facing VPN appliance has a critical vulnerability being exploited in the wild. What do you do?",
        "a": "Check vendor and CISA guidance, apply the patch or mitigation immediately or take the appliance offline if it cannot be patched. Hunt for compromise using the published indicators in VPN, authentication and network logs, reset credentials and sessions that may be exposed, and longer term reduce exposure with MFA, logging to the SIEM and a move towards zero trust access such as AWS Verified Access."
      }
    ]
  },
  "n-attacks": {
    "bg": "Most network protocols were designed in the 1970s and 1980s for a small, trusted research network, so ARP, DNS and BGP have no built-in authentication. Attackers have exploited this ever since: Dan Kaminsky's 2008 DNS cache poisoning disclosure forced a coordinated patch across the internet, and the 2016 Mirai botnet of hacked cameras and routers knocked the DNS provider Dyn and many big sites offline. In the cloud the provider removes some attacks (you cannot ARP-poison another customer) but others remain or change shape. A cloud security engineer must recognise each attack in logs and know which AWS control stops it. Practise only on your own machines, your own sandbox account or legal labs: scanning or attacking anything else is a crime in India under the IT Act and in most countries.",
    "explain": [
      {
        "h": "Spoofing and man-in-the-middle"
      },
      "**Spoofing** means faking an identity: a forged source IP, MAC address, DNS answer or email sender. **Man-in-the-middle (MITM)** means placing yourself between two parties so you can read or change their traffic. TLS with proper certificate validation is the main defence against MITM, which is why disabling certificate checks in code (`verify=False`) is a serious finding.",
      {
        "h": "ARP poisoning"
      },
      "ARP maps an IP address to a MAC address on a local network. Any host can send an unrequested ARP reply saying 'the gateway 192.168.1.1 is at my MAC', and neighbours believe it, so their traffic flows through the attacker. Tools such as arpspoof, Ettercap and Bettercap automate this. Defences on traditional networks: Dynamic ARP Inspection and DHCP snooping on switches, port security, and encryption so intercepted traffic is useless.",
      "In a VPC this classic attack does not work the same way: the AWS network fabric answers ARP itself and knows which IP belongs to which ENI, and the **source/destination check** drops traffic an instance sends from an IP that is not its own. Disable that check only on instances that must route, such as NAT or VPN instances.",
      {
        "h": "DNS attacks"
      },
      {
        "ul": [
          "**Cache poisoning**: tricking a resolver into storing a forged answer so all its users go to the attacker. Defences: source port randomisation, DNSSEC validation (Route 53 Resolver supports it), and DNSSEC signing of your Route 53 zones.",
          "**DNS hijacking**: changing records at the registrar or DNS provider, often via stolen credentials. Defences: registrar lock, MFA, least privilege on `route53:ChangeResourceRecordSets`.",
          "**Subdomain takeover**: a CNAME still points to a deleted S3 bucket, CloudFront distribution or Elastic Beanstalk name that an attacker re-registers. Defence: remove DNS records when you delete resources.",
          "**DNS tunnelling and exfiltration**: data hidden in DNS queries to an attacker's domain. Defences: Route 53 Resolver DNS Firewall with AWS managed domain lists, Resolver query logging, and GuardDuty DNS findings.",
          "**DNS amplification**: a DDoS that sends small queries with a spoofed victim source to open resolvers, which send large answers to the victim."
        ]
      },
      {
        "h": "DDoS"
      },
      "A **distributed denial of service** attack overwhelms a target from many sources. Types: **volumetric** (UDP floods and reflection/amplification via DNS, NTP, memcached), **protocol** (SYN floods that exhaust connection tables) and **application layer** (HTTP floods of valid-looking requests). AWS defences:",
      {
        "ul": [
          "**AWS Shield Standard**: automatic, no extra cost, protects against common layer 3 and 4 attacks.",
          "**AWS Shield Advanced**: paid; adds enhanced detection, access to the Shield Response Team, cost protection for scaling during attacks, and automatic layer 7 mitigation through WAF.",
          "**Architecture**: put CloudFront and Route 53 at the edge, keep origins private (S3 with OAC, ALB accepting only CloudFront), use Auto Scaling.",
          "**AWS WAF rate-based rules** for HTTP floods."
        ]
      },
      {
        "h": "Port scanning and reconnaissance"
      },
      "Attackers map open ports and services before attacking. Nmap is the standard tool, and internet-wide scanners such as Shodan and Censys index exposed services continuously, so a newly exposed database is often found within hours. Scan types include TCP connect, SYN ('half-open'), UDP and version detection.",
      {
        "code": "# Only against an instance in YOUR sandbox account\nnmap -sS -sV -Pn -p 1-1000 <your-instance-public-ip>\n# Then look for it in VPC Flow Logs (CloudWatch Logs Insights)\nfields srcAddr, dstPort, action | filter srcAddr = '<your-home-ip>' | stats count(*) by dstPort, action",
        "lang": "bash"
      },
      "Defences: expose nothing you do not need (security groups, private subnets, Session Manager instead of SSH), monitor flow logs, and let GuardDuty flag port probes on unprotected ports. AWS allows customers to run security tests, including port scans, on their own resources for a list of permitted services without prior approval, but simulated DDoS tests have their own policy; read the AWS penetration testing policy first.",
      {
        "h": "Mapping to MITRE ATT&CK and common mistakes"
      },
      "Detection teams label these behaviours with MITRE ATT&CK techniques: Adversary-in-the-Middle (T1557), Network Service Discovery (T1046) and Network Denial of Service (T1498). Common mistakes: trusting the network instead of authenticating every request, leaving security group rules open 'temporarily', forgetting dangling DNS records, and having no flow or DNS logs when an incident happens. AI-era note: attackers use automation to scan and to generate convincing phishing that leads to MITM-style credential theft, while defenders use ML in GuardDuty and SIEM tools to spot anomalies; good logging is what makes either useful."
    ],
    "terms": [
      [
        "Spoofing",
        "Forging an identity such as a source IP address, MAC address or DNS answer."
      ],
      [
        "Man-in-the-middle (MITM)",
        "An attack where the attacker secretly relays and can alter traffic between two parties."
      ],
      [
        "ARP",
        "Address Resolution Protocol: finds the MAC address for an IP address on a local network."
      ],
      [
        "ARP poisoning",
        "Sending forged ARP replies so victims send traffic for another IP to the attacker's MAC."
      ],
      [
        "Source/destination check",
        "An EC2 setting that drops traffic not sent from or addressed to the instance's own IP."
      ],
      [
        "DNS cache poisoning",
        "Inserting a forged record into a resolver's cache so its users are sent to a wrong address."
      ],
      [
        "DNSSEC",
        "DNS Security Extensions: digital signatures on DNS records so resolvers can verify answers are genuine."
      ],
      [
        "Subdomain takeover",
        "Claiming a cloud resource that a dangling DNS record still points to, to serve content on the victim's domain."
      ],
      [
        "DNS tunnelling",
        "Hiding data or command traffic inside DNS queries and answers."
      ],
      [
        "DDoS",
        "Distributed denial of service: overwhelming a service with traffic from many sources."
      ],
      [
        "Amplification attack",
        "Sending small requests with a spoofed victim address to servers that send much larger replies to the victim."
      ],
      [
        "SYN flood",
        "Sending many TCP SYN packets without completing handshakes to exhaust a server's connection table."
      ],
      [
        "Port scan",
        "Probing a host's ports to find which services are listening."
      ],
      [
        "Route 53 Resolver DNS Firewall",
        "An AWS feature that filters DNS queries from a VPC against allow and block lists of domains."
      ],
      [
        "MITRE ATT&CK",
        "A public knowledge base of attacker tactics and techniques used to label and plan detections."
      ]
    ],
    "lab": {
      "title": "Scan your own instance and catch it in the logs",
      "cost": "Free tier",
      "steps": [
        "Set an AWS Budgets alarm in your sandbox account if you do not have one. Read the AWS penetration testing policy page.",
        "Launch a free-tier Amazon Linux instance whose security group allows TCP 22 and 80 from your home IP only. Enable VPC Flow Logs for its ENI to CloudWatch Logs.",
        "From your laptop, install Nmap from nmap.org and run `nmap -sS -sV -Pn -p 1-1000 <instance-ip>` against YOUR instance only.",
        "In CloudWatch Logs Insights run the query from the explanation and see ACCEPT for 22 and 80 and REJECT for the other probed ports.",
        "Turn on Route 53 Resolver query logging for the VPC to CloudWatch Logs, then on the instance run `dig example.com` and find the query in the log.",
        "Create a DNS Firewall rule group with a custom domain list containing `blocked-test.example` set to BLOCK with NXDOMAIN, associate it with the VPC, and confirm `dig blocked-test.example` returns NXDOMAIN. Check DNS Firewall pricing first.",
        "Optionally enable a GuardDuty 30-day trial and look at the sample findings (Settings > Generate sample findings) for Recon and DNS types.",
        "Clean up: disassociate and delete the DNS Firewall rule group, query logging, flow logs, log groups, the instance, and suspend GuardDuty if you enabled it."
      ],
      "verify": "Flow logs show your scan's REJECT records, the query log shows your dig lookups, and the blocked domain returns NXDOMAIN while example.com resolves."
    },
    "resources": [
      {
        "t": "Route 53 Resolver DNS Firewall",
        "u": "https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/resolver-dns-firewall.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "AWS Shield (developer guide)",
        "u": "https://docs.aws.amazon.com/waf/latest/developerguide/shield-chapter.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "AWS Best Practices for DDoS Resiliency",
        "u": "https://docs.aws.amazon.com/whitepapers/latest/aws-best-practices-ddos-resiliency/welcome.html",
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
        "t": "Nmap Reference Guide",
        "u": "https://nmap.org/book/man.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "MITRE ATT&CK T1557: Adversary-in-the-Middle",
        "u": "https://attack.mitre.org/techniques/T1557/",
        "k": "Docs",
        "free": true
      },
      {
        "t": "MITRE ATT&CK T1498: Network Denial of Service",
        "u": "https://attack.mitre.org/techniques/T1498/",
        "k": "Docs",
        "free": true
      }
    ],
    "check": [
      {
        "q": "Can an attacker ARP-poison other instances inside an AWS VPC? Explain.",
        "a": "Not in the classic way. The VPC fabric handles ARP and maps each IP to its ENI, and the source/destination check drops traffic an instance sends from addresses it does not own. The risk returns if you disable the source/destination check on an instance, so do that only for routing appliances, and keep TLS everywhere so interception would be useless anyway."
      },
      {
        "q": "A CNAME blog.company.com points to an S3 website bucket that was deleted last month. What is the risk and fix?",
        "a": "This is a dangling record that enables subdomain takeover: anyone can create a bucket with that name in that Region and serve content, phishing pages or scripts on your domain. Delete or update the DNS record immediately, and add a process or automated check that removes DNS records when cloud resources are deleted."
      },
      {
        "q": "Your public website is being hit by an HTTP flood. What do you do in AWS?",
        "a": "Make sure it is fronted by CloudFront and an ALB with origins locked down so attackers cannot bypass the edge. Add AWS WAF rate-based rules and managed rule groups, block or challenge abusive IPs and countries if appropriate, and use caching to absorb load. With Shield Advanced, engage the Shield Response Team and use automatic layer 7 mitigation; Shield Standard alone covers mainly layer 3 and 4."
      },
      {
        "q": "How would you detect DNS exfiltration from an EC2 instance?",
        "a": "Enable Route 53 Resolver query logging and look for unusually long or high-entropy subdomains and high query volume to one domain. GuardDuty uses DNS logs and can raise findings for DNS exfiltration and calls to known bad domains. Prevent it with DNS Firewall, blocking managed threat lists or allowing only approved domains for sensitive workloads."
      },
      {
        "q": "Your manager asks you to scan the company's partner's IP range to check their security. What do you say?",
        "a": "No, not without written authorisation from the partner, because scanning systems you do not own or have permission to test can be illegal and breaches contracts. Ask for a formal scope and permission, or ask the partner for their own assessment report. In AWS, also follow the AWS penetration testing policy for the services involved."
      }
    ]
  },
  "p-static": {
    "bg": "You build a static website (your portfolio is ideal) served from a private S3 bucket through CloudFront, with HTTPS from ACM, security headers, access logging and no public bucket access at all. The business problem is real: misconfigured public S3 buckets have exposed data at many large companies, and marketing or documentation sites are often set up quickly with 'make the bucket public'. This project shows you can deliver the same site the secure way, which is the pattern AWS itself recommends. Hiring managers like it because it is small, finished, verifiable by anyone with a browser, and touches S3, CloudFront, ACM, IAM resource policies and logging in one go.",
    "explain": [
      {
        "h": "Architecture and request flow"
      },
      {
        "ul": [
          "1. A visitor types `https://www.yourname.dev` (or the `dxxxx.cloudfront.net` name if you skip a custom domain).",
          "2. DNS (Route 53 alias record or your registrar's CNAME) points the name at the CloudFront distribution.",
          "3. CloudFront terminates TLS using an ACM certificate and, if the visitor used HTTP, redirects to HTTPS.",
          "4. On a cache miss CloudFront fetches the object from the S3 bucket's REST endpoint, signing the request with **Origin Access Control (OAC)**.",
          "5. The S3 bucket policy allows `s3:GetObject` only to the CloudFront service principal for that one distribution; Block Public Access stops anything else.",
          "6. CloudFront adds security headers from a **response headers policy** and returns the page.",
          "7. CloudFront writes access logs to a separate, private log bucket; CloudTrail records configuration changes."
        ]
      },
      {
        "h": "AWS services and why"
      },
      "**S3** stores files cheaply and durably. **CloudFront** gives a global cache, HTTPS, DDoS protection from Shield Standard and a single front door, so the bucket never needs to be public. **ACM** issues and renews public TLS certificates at no extra charge; for CloudFront the certificate must be requested in **us-east-1 (N. Virginia)**. **Route 53** is optional if your domain is elsewhere. **AWS WAF** is an optional add-on (it costs money), useful if you later add forms or APIs.",
      {
        "h": "Security decisions and trade-offs"
      },
      {
        "ul": [
          "**OAC, not OAI and not a public website endpoint.** OAC is the current method; it replaced Origin Access Identity, supports SSE-KMS and all Regions. The S3 static website endpoint is HTTP-only and needs a public bucket, so do not use it. Trade-off: the REST endpoint does not serve `index.html` for sub-folders, so use a small CloudFront Function to rewrite `/about/` to `/about/index.html` if needed.",
          "**Block Public Access on** at account and bucket level, ACLs disabled (Object Ownership: bucket owner enforced), default encryption on.",
          "**TLS**: viewer protocol policy 'Redirect HTTP to HTTPS', security policy TLSv1.2_2021 or newer when using a custom certificate.",
          "**Headers**: start from the managed `SecurityHeadersPolicy` (HSTS, X-Content-Type-Options, X-Frame-Options, Referrer-Policy) and create a custom policy that adds a Content-Security-Policy suited to your site. A strict CSP may break inline scripts; test before tightening.",
          "**Logging**: CloudFront standard logs to a dedicated bucket with a lifecycle rule to expire old logs. The legacy S3 delivery option requires the log bucket to have ACLs enabled, so read the current logging doc and prefer the newer delivery options if offered.",
          "**Deployments**: upload with a narrowly scoped IAM role (or GitHub Actions with OIDC, no long-lived keys) and invalidate only changed paths."
        ]
      },
      {
        "code": "{\n  \"Version\": \"2012-10-17\",\n  \"Statement\": [{\n    \"Sid\": \"AllowCloudFrontOACReadOnly\",\n    \"Effect\": \"Allow\",\n    \"Principal\": {\"Service\": \"cloudfront.amazonaws.com\"},\n    \"Action\": \"s3:GetObject\",\n    \"Resource\": \"arn:aws:s3:::yourname-site-content/*\",\n    \"Condition\": {\"StringEquals\": {\"AWS:SourceArn\": \"arn:aws:cloudfront::111122223333:distribution/E1EXAMPLE\"}}\n  }]\n}",
        "lang": "json"
      },
      "The `AWS:SourceArn` condition matters: without it, any CloudFront distribution in any account using OAC could read your bucket (the confused deputy problem).",
      {
        "h": "How to test"
      },
      {
        "code": "curl -sI https://dxxxx.cloudfront.net/ | grep -iE 'strict-transport|content-security|x-frame|x-content-type'\ncurl -sI http://dxxxx.cloudfront.net/            # expect 301 to https\ncurl -sI https://yourname-site-content.s3.amazonaws.com/index.html   # expect 403",
        "lang": "bash"
      },
      "Also run Security Hub or AWS Config checks for S3 public access, scan the site with a public header checker such as Mozilla HTTP Observatory, and look in IAM Access Analyzer to confirm the bucket is not shared outside your account except to CloudFront.",
      {
        "h": "Clean-up"
      },
      "Disable the distribution, wait for it to deploy, then delete it. Delete the OAC, response headers policy and CloudFront Function, empty and delete both buckets, delete the ACM certificate and any Route 53 records. A hosted zone and a domain are charged; delete the zone if you do not keep the site live.",
      {
        "h": "README and resume bullets"
      },
      "README: a diagram, the threat model in five lines (public bucket exposure, downgrade to HTTP, clickjacking, origin bypass, log tampering) and the control for each, the bucket policy, test commands with their output, cost notes and clean-up. If you use Terraform or CloudFormation, include it and run a scanner such as Checkov on it. Honest resume bullets:",
      {
        "ul": [
          "Deployed a static portfolio site on S3 and CloudFront with Origin Access Control, a fully private bucket, ACM-managed TLS and HTTP-to-HTTPS redirection.",
          "Added HSTS, CSP and anti-clickjacking headers via a CloudFront response headers policy and verified them with curl and an external header scanner.",
          "Configured access logging with lifecycle expiry and documented a five-item threat model and controls in the project README."
        ]
      }
    ],
    "terms": [
      [
        "Amazon CloudFront",
        "AWS's content delivery network: edge locations that cache and serve content close to users over HTTPS."
      ],
      [
        "Origin",
        "The source CloudFront fetches content from on a cache miss, here an S3 bucket."
      ],
      [
        "Origin Access Control (OAC)",
        "The CloudFront feature that signs requests to S3 so the bucket can stay private and trust only that distribution."
      ],
      [
        "Origin Access Identity (OAI)",
        "The older mechanism OAC replaced; you will still see it in older tutorials."
      ],
      [
        "S3 Block Public Access",
        "Account and bucket settings that override any policy or ACL that would make data public."
      ],
      [
        "ACM",
        "AWS Certificate Manager: issues, stores and auto-renews TLS certificates for AWS services."
      ],
      [
        "Response headers policy",
        "A CloudFront configuration that adds or overrides HTTP response headers, such as security headers."
      ],
      [
        "HSTS",
        "HTTP Strict Transport Security: a header telling browsers to use HTTPS only for the domain for a set time."
      ],
      [
        "Content-Security-Policy (CSP)",
        "A header listing which sources of scripts, styles and other content the browser may load, limiting XSS impact."
      ],
      [
        "X-Frame-Options",
        "A header that stops other sites framing your page, preventing clickjacking."
      ],
      [
        "Confused deputy",
        "When a trusted service is tricked into acting for the wrong party; the SourceArn condition prevents this here."
      ],
      [
        "Cache invalidation",
        "Telling CloudFront to discard cached copies of paths so new versions are fetched."
      ],
      [
        "CloudFront Function",
        "Small JavaScript code run at CloudFront edge locations to modify requests or responses."
      ]
    ],
    "lab": {
      "title": "Build the hardened static site",
      "cost": "A few dollars; delete after",
      "steps": [
        "Set an AWS Budgets alarm. In S3 create `yourname-site-content` with Block Public Access on, Object Ownership 'Bucket owner enforced', SSE-S3 encryption and versioning on. Upload `index.html` and `error.html`.",
        "Create a second bucket `yourname-site-logs` with Block Public Access on and a lifecycle rule to expire objects after 30 days.",
        "Optional custom domain: in ACM in us-east-1 request a public certificate for your domain with DNS validation and create the validation CNAME.",
        "CloudFront > Create distribution: origin = the content bucket's REST endpoint (not the website endpoint), Origin access = Origin access control settings, create a new OAC (sign requests).",
        "Default behaviour: Viewer protocol policy 'Redirect HTTP to HTTPS', allowed methods GET and HEAD, cache policy CachingOptimized. Default root object `index.html`. Add your alternate domain and certificate if you have them.",
        "Copy the bucket policy CloudFront offers after creation and paste it into the content bucket's policy; confirm it contains your distribution ARN in `AWS:SourceArn`.",
        "CloudFront > Policies > Response headers > Create: start from the security headers settings, add a CSP such as `default-src 'self'; img-src 'self' data:; frame-ancestors 'none'` and attach it to the default behaviour.",
        "Turn on standard logging to the log bucket following the current CloudFront logging documentation.",
        "If using a domain, create a Route 53 alias A record (or a CNAME at your registrar) to the distribution.",
        "Run the three curl tests from the explanation and save the output in your README.",
        "Change one page, upload it, and run `aws cloudfront create-invalidation --distribution-id E1EXAMPLE --paths /index.html`.",
        "When finished, follow the clean-up section, or keep it live as your portfolio and watch the bill."
      ],
      "verify": "HTTPS loads the site, HTTP redirects with a 301, the direct S3 URL returns 403 AccessDenied, the security headers appear in curl output, and log files arrive in the log bucket."
    },
    "resources": [
      {
        "t": "Restrict access to an Amazon S3 origin (Origin Access Control)",
        "u": "https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/private-content-restricting-access-to-s3.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Add or remove HTTP headers in CloudFront responses with a policy",
        "u": "https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/adding-response-headers.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "CloudFront access logs (standard logs)",
        "u": "https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/AccessLogs.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Requirements for using SSL/TLS certificates with CloudFront",
        "u": "https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/cnames-and-https-requirements.html",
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
        "t": "Get started with a secure static website (CloudFormation template)",
        "u": "https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/getting-started-secure-static-website-cloudformation-template.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "OWASP Secure Headers Project",
        "u": "https://owasp.org/www-project-secure-headers/",
        "k": "Docs",
        "free": true
      }
    ],
    "check": [
      {
        "q": "Why not just enable S3 static website hosting and make the bucket public?",
        "a": "The website endpoint serves only HTTP, needs a public bucket policy, and exposes every object to direct access with no edge protection. With CloudFront and OAC the bucket stays private behind Block Public Access, traffic is HTTPS with a managed certificate, you get caching, Shield Standard and optional WAF, and you can add security headers and logging in one place."
      },
      {
        "q": "What does the AWS:SourceArn condition in your bucket policy protect against?",
        "a": "It limits the CloudFront service principal to requests from your specific distribution. Without it, any distribution in any AWS account configured with OAC and pointing at your bucket name could read the objects, a confused deputy problem."
      },
      {
        "q": "Your ACM certificate does not appear in the CloudFront console. Why?",
        "a": "CloudFront only uses certificates from ACM in us-east-1 (N. Virginia). If you requested it in another Region, such as ap-south-1, request it again in us-east-1 and validate it with DNS."
      },
      {
        "q": "Which security headers did you add and what does each stop?",
        "a": "HSTS forces browsers to use HTTPS, stopping SSL stripping downgrades. X-Content-Type-Options nosniff stops MIME-type confusion. X-Frame-Options and CSP frame-ancestors stop clickjacking. CSP restricts script and content sources, limiting the impact of XSS. Referrer-Policy limits URL leakage to other sites."
      },
      {
        "q": "How would you deploy updates to this site without storing AWS keys in GitHub?",
        "a": "Use GitHub Actions with OpenID Connect: create an IAM OIDC identity provider for GitHub and a role whose trust policy only allows your repository and branch. The role can only put objects in the content bucket and create invalidations on that distribution, so there are no long-lived keys to leak."
      }
    ]
  },
  "p-iam": {
    "bg": "You design IAM roles for three job types, developer, auditor and operator, each with only the permissions the job needs, require MFA to use them, test them with the IAM policy simulator, use IAM Access Analyzer to find unused access and generate policies from real activity, add a permissions boundary so developers can create roles safely, and write up why every permission exists. The business problem: over-permissioned identities are behind a large share of cloud breaches, and most companies start with AdministratorAccess for everyone and struggle to shrink it. Hiring managers care because least privilege is the core daily task of a cloud security engineer, and a write-up that justifies each permission shows you can reason about access, not just click.",
    "explain": [
      {
        "h": "Architecture and flow"
      },
      {
        "ul": [
          "1. Human users sign in. In a real company this is IAM Identity Center with permission sets; in the lab you create an IAM user per person, with no direct permissions except to manage their own MFA and assume roles.",
          "2. The user calls `sts:AssumeRole` on `Developer`, `Auditor` or `Operator`. Each role's **trust policy** allows assumption only if `aws:MultiFactorAuthPresent` is true.",
          "3. The role's **permissions policy** grants job-specific actions, scoped by resource ARN or tag.",
          "4. The `Developer` role can create roles for Lambda functions only if they carry the `DevBoundary` **permissions boundary**.",
          "5. CloudTrail records every call. IAM Access Analyzer reviews unused access and generates policies from that activity, and the policy simulator tests intended allows and denies."
        ]
      },
      {
        "h": "The three roles"
      },
      {
        "ul": [
          "**Auditor**: read-only across security configuration. Use AWS managed `SecurityAudit` plus `ViewOnlyAccess`; no data reads such as `s3:GetObject`. Explain in the write-up why auditors need configuration, not data.",
          "**Operator**: describe EC2 and CloudWatch, start, stop and reboot instances tagged `Environment=dev`, and connect with Session Manager to the same instances. No terminate, no IAM, no security group changes.",
          "**Developer**: full control of Lambda functions and S3 objects with the `dev-` prefix, read CloudWatch Logs, pass only `app-*` roles to Lambda, and create `app-*` roles only with the boundary attached."
        ]
      },
      {
        "code": "{\n  \"Version\": \"2012-10-17\",\n  \"Statement\": [\n    {\"Sid\": \"DescribeOnly\", \"Effect\": \"Allow\", \"Action\": [\"ec2:DescribeInstances\", \"cloudwatch:GetMetricData\"], \"Resource\": \"*\"},\n    {\"Sid\": \"PowerOnDevOnly\", \"Effect\": \"Allow\",\n     \"Action\": [\"ec2:StartInstances\", \"ec2:StopInstances\", \"ec2:RebootInstances\"],\n     \"Resource\": \"arn:aws:ec2:*:111122223333:instance/*\",\n     \"Condition\": {\"StringEquals\": {\"aws:ResourceTag/Environment\": \"dev\"}}}\n  ]\n}",
        "lang": "json"
      },
      {
        "h": "Permission boundaries: safe delegation"
      },
      "A **permissions boundary** is a managed policy that sets the maximum permissions an identity can have; effective permissions are the intersection of the identity policy and the boundary. The classic use is letting developers create roles without being able to escalate: they may call `iam:CreateRole` only when the request includes the boundary, and may not delete or change it.",
      {
        "code": "{\"Sid\": \"CreateOnlyBoundedRoles\", \"Effect\": \"Allow\",\n \"Action\": [\"iam:CreateRole\", \"iam:AttachRolePolicy\", \"iam:PutRolePolicy\"],\n \"Resource\": \"arn:aws:iam::111122223333:role/app-*\",\n \"Condition\": {\"StringEquals\": {\"iam:PermissionsBoundary\": \"arn:aws:iam::111122223333:policy/DevBoundary\"}}}",
        "lang": "json"
      },
      "Add explicit denies for `iam:DeleteRolePermissionsBoundary` and for editing the `DevBoundary` policy, and restrict `iam:PassRole` to `app-*` roles with `iam:PassedToService` equal to `lambda.amazonaws.com`. Without these, a developer could create an admin role and pass it to a Lambda function: a well-known privilege escalation path.",
      {
        "h": "Testing and Access Analyzer"
      },
      "Use the **IAM policy simulator** (console or `aws iam simulate-principal-policy`) to prove each role can do what it should and cannot do what it should not. Write the expected result for each test first, then run it: that is a test plan an interviewer will respect.",
      {
        "code": "aws iam simulate-principal-policy --policy-source-arn arn:aws:iam::111122223333:role/Operator \\\n  --action-names ec2:StopInstances ec2:TerminateInstances iam:CreateUser \\\n  --query \"EvaluationResults[].[EvalActionName,EvalDecision]\" --output table",
        "lang": "bash"
      },
      "Then use **IAM Access Analyzer**: the external access analyzer (no extra charge) checks that no role trusts an outside account; **policy generation** reads your CloudTrail trail and drafts a policy from the actions a role actually used; and the **unused access analyzer** reports unused roles, access keys, passwords and permissions. Unused access analysis is a paid feature, so check the pricing page, enable it briefly and delete the analyzer afterwards. Also run **policy validation** on every policy to catch errors and over-broad statements.",
      {
        "h": "Trade-offs, clean-up and README"
      },
      "Trade-offs to discuss: tag-based (ABAC) policies scale well but depend on tag governance, so deny `ec2:CreateTags` and `ec2:DeleteTags` on the Environment tag for operators; managed policies like `SecurityAudit` are convenient but change over time; very tight policies slow teams down, so pair them with a quick request process. Clean-up: delete the users, roles, policies, the boundary, any analyzer and the trail's bucket if you created one for the lab. README: the role matrix, each JSON policy, a table explaining **why each permission exists**, the simulator test plan and results, Access Analyzer findings before and after, and the escalation paths you blocked. Honest resume bullets:",
      {
        "ul": [
          "Designed least-privilege IAM roles for developer, auditor and operator job functions with MFA-enforced role assumption and tag-scoped permissions.",
          "Implemented a permissions boundary and PassRole restrictions to let developers create Lambda roles without privilege escalation, verified with the IAM policy simulator.",
          "Used IAM Access Analyzer policy generation and unused-access findings to refine policies, and documented the justification for every permission."
        ]
      }
    ],
    "terms": [
      [
        "Least privilege",
        "Granting only the permissions needed for a task, for only as long as needed."
      ],
      [
        "IAM role",
        "An identity with permissions that is assumed temporarily, giving short-lived credentials instead of long-lived keys."
      ],
      [
        "Trust policy",
        "The resource policy on a role that says who may assume it and under what conditions."
      ],
      [
        "Permissions boundary",
        "A managed policy setting the maximum permissions an IAM user or role can ever have."
      ],
      [
        "aws:MultiFactorAuthPresent",
        "A condition key that is true when the request was made with credentials obtained using MFA."
      ],
      [
        "IAM policy simulator",
        "An AWS tool that evaluates policies against chosen actions and resources and reports allow or deny."
      ],
      [
        "IAM Access Analyzer",
        "An AWS service that finds external and unused access, validates policies and generates policies from CloudTrail activity."
      ],
      [
        "Policy generation",
        "An Access Analyzer feature that drafts a least-privilege policy from the actions a role used, as recorded in CloudTrail."
      ],
      [
        "iam:PassRole",
        "The permission needed to hand a role to an AWS service, such as giving a Lambda function its execution role."
      ],
      [
        "Privilege escalation",
        "Gaining more permissions than intended, for example by creating or passing a more powerful role."
      ],
      [
        "ABAC",
        "Attribute-based access control: granting access based on tags on principals and resources."
      ],
      [
        "SecurityAudit",
        "An AWS managed policy granting read access to security configuration metadata for auditing."
      ],
      [
        "IAM Identity Center",
        "AWS's service for workforce sign-in and permission sets across accounts, formerly AWS SSO."
      ]
    ],
    "lab": {
      "title": "Build and prove three least-privilege roles",
      "cost": "Free tier",
      "steps": [
        "In a sandbox account with a budget alarm, create a CloudTrail trail to an S3 bucket (needed for policy generation). Tag one free-tier instance `Environment=dev` and another `Environment=prod`.",
        "Create the `DevBoundary` managed policy allowing only Lambda, CloudWatch Logs and `dev-*` S3 actions.",
        "Create roles `Auditor` (attach `SecurityAudit` and `ViewOnlyAccess`), `Operator` (your tag-scoped policy plus Session Manager on dev instances) and `Developer` (Lambda, `dev-` S3, bounded CreateRole and restricted PassRole).",
        "Set each role's trust policy to allow your account's users only when `aws:MultiFactorAuthPresent` is `true`.",
        "Create three IAM users, each with only a policy allowing `sts:AssumeRole` on their one role plus managing their own MFA. Enable a virtual MFA device for each.",
        "Configure CLI profiles with `role_arn` and `mfa_serial`, and confirm assuming a role prompts for an MFA code; try without MFA and see AccessDenied.",
        "Write a test plan of at least 15 expected allow and deny results, then run them with the policy simulator and record the output.",
        "As Operator, try to stop the prod instance and confirm it is denied; as Developer, try to create a role without the boundary and confirm it is denied.",
        "After using the roles for a day, run Access Analyzer > Policy generation on Developer and compare the draft to your policy.",
        "Optionally enable an unused access analyzer briefly (paid; check pricing), review findings, then delete it.",
        "Write the README with the role matrix and per-permission justification.",
        "Clean up users, roles, policies, the trail and its bucket, and terminate instances."
      ],
      "verify": "Your simulator test plan shows every expected result matching, live CLI tests confirm MFA is required and escalation attempts fail, and Access Analyzer's generated policy is no broader than yours."
    },
    "resources": [
      {
        "t": "Security best practices in IAM",
        "u": "https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Test IAM policies with the IAM policy simulator",
        "u": "https://docs.aws.amazon.com/IAM/latest/UserGuide/access_policies_testing-policies.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Permissions boundaries for IAM entities",
        "u": "https://docs.aws.amazon.com/IAM/latest/UserGuide/access_policies_boundaries.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "IAM Access Analyzer policy generation",
        "u": "https://docs.aws.amazon.com/IAM/latest/UserGuide/access-analyzer-policy-generation.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Findings for unused access (IAM Access Analyzer)",
        "u": "https://docs.aws.amazon.com/IAM/latest/UserGuide/access-analyzer-unused-access.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "AWS Multi-factor authentication in IAM",
        "u": "https://docs.aws.amazon.com/IAM/latest/UserGuide/id_credentials_mfa.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "SecurityAudit managed policy reference",
        "u": "https://docs.aws.amazon.com/aws-managed-policy/latest/reference/SecurityAudit.html",
        "k": "Docs",
        "free": true
      }
    ],
    "check": [
      {
        "q": "How does a permissions boundary differ from an SCP and from an identity policy?",
        "a": "An identity policy grants permissions. A permissions boundary is attached to a single user or role and caps what its identity policies can grant; effective access is the intersection. An SCP is set in AWS Organizations and caps every principal in the accounts it applies to. Neither boundaries nor SCPs grant anything on their own."
      },
      {
        "q": "How could your Developer role escalate privileges if you had not restricted PassRole?",
        "a": "The developer could create or find a powerful role, such as one with AdministratorAccess, pass it to a new Lambda function, and run code with that role's permissions. Restricting iam:PassRole to app-* roles, passed only to lambda.amazonaws.com, and forcing a boundary on every role they create, closes this path."
      },
      {
        "q": "Why does the auditor role not get s3:GetObject?",
        "a": "An auditor needs to check configuration, such as bucket policies, encryption and public access settings, not read business data. SecurityAudit grants metadata reads. Giving data access would create an unnecessary path to sensitive information and break separation of duties."
      },
      {
        "q": "How did you test that the policies work as intended?",
        "a": "I wrote a test plan listing actions each role must and must not perform, ran it through the IAM policy simulator, and then performed live tests with CLI profiles, including attempts to stop a prod instance and create an unbounded role. I also ran Access Analyzer policy validation and compared policy generation output against my policies."
      },
      {
        "q": "How would you scale this design to a company with 50 AWS accounts?",
        "a": "Move workforce access to IAM Identity Center with permission sets for each job function, federated with the company identity provider and MFA. Use SCPs for guardrails like denying boundary removal, ABAC with governed tags, an organisation-level Access Analyzer for external and unused access, and keep policies in Git with review and automated validation."
      }
    ]
  },
  "p-scanner": {
    "bg": "You already have a basic Python scanner; this guide turns it into a portfolio-grade tool. It uses boto3 to check every Region for security groups open to the internet on sensitive ports, risky NACL rules, VPCs without flow logs, instances sitting in public subnets, and use of the default VPC; then it writes JSON and sends findings to AWS Security Hub in the AWS Security Finding Format. The business problem: network misconfigurations such as SSH or databases open to 0.0.0.0/0 are among the most common cloud findings and are scanned for by attackers within hours. Hiring managers care because it proves you can write security automation, understand VPC networking deeply, and integrate with the tools a real security team uses, with tests and documentation like a professional engineer.",
    "explain": [
      {
        "h": "Architecture and flow"
      },
      {
        "ul": [
          "1. You run `python -m vpcscan --regions all --output findings.json --securityhub` locally, in CI, or later on a schedule from Lambda.",
          "2. The scanner gets credentials from a read-only role, lists enabled Regions with `ec2.describe_regions`, and for each Region uses **paginators** to call `describe_security_groups`, `describe_network_acls`, `describe_flow_logs`, `describe_vpcs`, `describe_subnets`, `describe_route_tables` and `describe_instances`.",
          "3. Each check is a pure function that takes the API data and returns a list of finding dictionaries. Keeping AWS calls separate from logic makes testing easy.",
          "4. Findings are written to JSON and printed as a summary table; the exit code is non-zero if anything HIGH or CRITICAL is found, so CI can fail.",
          "5. With `--securityhub`, findings are converted to ASFF and sent with `BatchImportFindings` in batches of up to 100."
        ]
      },
      {
        "h": "The checks, with the subtle parts"
      },
      {
        "ul": [
          "**Open security groups**: an ingress rule with `0.0.0.0/0` or `::/0` that covers a sensitive port (22, 3389, 3306, 5432, 1433, 1521, 6379, 9200, 27017) or allows all protocols (`IpProtocol` = `-1`). Check port ranges, not just exact ports: 0 to 65535 includes 22. Severity HIGH or CRITICAL.",
          "**NACL issues**: an inbound allow of `0.0.0.0/0` for all traffic or a sensitive port, with no lower-numbered deny that would catch it first. Rules are evaluated in number order, so sort them.",
          "**Missing flow logs**: a VPC with no entry in `describe_flow_logs` with `resource-id` equal to the VPC ID. Subnet or ENI-level logs only partly count; report them as partial.",
          "**Public subnets with instances**: a subnet is public if its route table has a route to an `igw-` target. Subnets with no explicit association use the VPC's **main** route table, which beginners forget. Flag running instances in those subnets, higher severity if they also have a public IP.",
          "**Default VPC use**: `describe_vpcs` with filter `isDefault=true`; flag if it contains instances or ENIs, and note unused default VPCs as LOW."
        ]
      },
      {
        "code": "def check_open_sg(groups, sensitive=(22, 3389, 3306, 5432, 6379, 27017)):\n    findings = []\n    for sg in groups:\n        for rule in sg.get(\"IpPermissions\", []):\n            open_v4 = any(r.get(\"CidrIp\") == \"0.0.0.0/0\" for r in rule.get(\"IpRanges\", []))\n            open_v6 = any(r.get(\"CidrIpv6\") == \"::/0\" for r in rule.get(\"Ipv6Ranges\", []))\n            if not (open_v4 or open_v6):\n                continue\n            if rule[\"IpProtocol\"] == \"-1\":\n                hit = list(sensitive)\n            else:\n                lo, hi = rule.get(\"FromPort\", 0), rule.get(\"ToPort\", 65535)\n                hit = [p for p in sensitive if lo <= p <= hi]\n            for port in hit:\n                findings.append({\"check\": \"SG_OPEN\", \"resource\": sg[\"GroupId\"], \"port\": port, \"severity\": \"HIGH\"})\n    return findings",
        "lang": "python"
      },
      {
        "h": "Security Hub output in ASFF"
      },
      "Each finding needs at least `SchemaVersion` (`2018-10-08`), `Id`, `ProductArn`, `GeneratorId`, `AwsAccountId`, `Types`, `CreatedAt`, `UpdatedAt`, `Severity`, `Title`, `Description` and `Resources`. For your own findings the product ARN is `arn:aws:securityhub:<region>:<account>:product/<account>/default`. Make `Id` **deterministic**, for example `vpcscan/ap-south-1/sg-0abc/22`, so re-running updates the same finding instead of creating duplicates, and send `RecordState: ARCHIVED` updates for issues that are now fixed. Note that in 2025 AWS renamed the original service to **AWS Security Hub CSPM** and launched a new Security Hub experience; `BatchImportFindings` and ASFF belong to the CSPM service, so check the current console names when you build. Security Hub has a free trial and then charges, so disable it after testing.",
      {
        "h": "Security decisions and testing"
      },
      "Run with a role that has only `ec2:Describe*` and `securityhub:BatchImportFindings`; the scanner must never need write access to EC2. Never print credentials, handle throttling with boto3's retry config (`standard` or `adaptive` mode), and treat a Region that errors as 'not scanned' in the report rather than 'clean'. For tests use **pytest** and **moto** (`from moto import mock_aws`): create a VPC, a security group open on 22 and a NACL inside the mock, run the checks and assert the findings. Also unit-test the pure functions with hand-written dictionaries for edge cases: port ranges, IPv6, `-1` protocol, main route table inheritance. Add a GitHub Actions workflow running tests and a linter such as ruff, and a dependency scanner.",
      {
        "h": "Honest positioning, clean-up and README"
      },
      "Security Hub's own controls, AWS Config managed rules and open-source tools like Prowler already cover several of these checks. Say so in your README: the value is that you understand the logic, can add organisation-specific checks, and can integrate custom findings into Security Hub. Clean-up: delete test VPCs and security groups, archive or let findings expire, and disable Security Hub. README: a Mermaid diagram (GitHub renders it), the check list with severity and the reason each matters, required IAM policy, example JSON output, a Security Hub screenshot, test instructions and a 'limitations and roadmap' section. Honest resume bullets:",
      {
        "ul": [
          "Built a Python and boto3 scanner that checks all enabled Regions for internet-open security groups, permissive NACLs, missing VPC Flow Logs, exposed instances and default VPC use.",
          "Published findings to AWS Security Hub in ASFF with deterministic IDs so repeat scans update and archive findings instead of duplicating them.",
          "Wrote pytest and moto tests covering edge cases such as port ranges, IPv6 rules and main route table inheritance, run in GitHub Actions."
        ]
      }
    ],
    "terms": [
      [
        "boto3",
        "The official AWS SDK for Python, used to call AWS APIs from scripts."
      ],
      [
        "Paginator",
        "A boto3 helper that automatically follows next-page tokens so you get every result from list and describe calls."
      ],
      [
        "Sensitive port",
        "A port for an administrative or data service, such as SSH 22, RDP 3389 or database ports, that should never face the whole internet."
      ],
      [
        "Main route table",
        "The VPC's default route table, used by any subnet without an explicit route table association."
      ],
      [
        "Public subnet",
        "A subnet whose route table sends traffic to an internet gateway."
      ],
      [
        "Default VPC",
        "The VPC AWS creates in each Region with public subnets, meant for quick starts rather than production."
      ],
      [
        "AWS Security Hub CSPM",
        "The AWS service (the original Security Hub, renamed in 2025) that aggregates findings in ASFF and runs security standard checks."
      ],
      [
        "ASFF",
        "AWS Security Finding Format: the JSON schema Security Hub CSPM uses for findings."
      ],
      [
        "BatchImportFindings",
        "The Security Hub API that accepts up to 100 ASFF findings per call from custom or partner providers."
      ],
      [
        "Deterministic ID",
        "An identifier built from stable values so the same issue always gets the same ID across runs."
      ],
      [
        "moto",
        "A Python library that mocks AWS services in memory so code using boto3 can be tested without an account."
      ],
      [
        "pytest",
        "A popular Python testing framework."
      ],
      [
        "Mermaid",
        "A text syntax for diagrams that GitHub renders automatically in Markdown files."
      ],
      [
        "Prowler",
        "An open-source cloud security assessment tool with hundreds of AWS checks."
      ]
    ],
    "lab": {
      "title": "Improve the scanner: checks, tests and Security Hub",
      "cost": "A few dollars; delete after",
      "steps": [
        "Restructure your existing code into `collect.py` (boto3 calls with paginators), `checks.py` (pure functions), `report.py` (JSON and table) and `securityhub.py` (ASFF).",
        "Create a read-only IAM role for the scanner with `ec2:Describe*` and `securityhub:BatchImportFindings`, and run the scanner only through it.",
        "Add or fix the five checks, handling port ranges, `-1` protocol, IPv6, NACL rule order and main route table inheritance.",
        "Install pytest and moto in a virtual environment on your laptop, and write at least one moto test per check plus pure-function edge case tests. Run `pytest -q`.",
        "In a sandbox account create a test VPC with a security group allowing 22 from 0.0.0.0/0 and a NACL allowing all inbound; leave flow logs off. Do not launch instances in it unless testing the public-subnet check, and then use free tier.",
        "Run the scanner and confirm it produces the expected findings in `findings.json` and exits non-zero.",
        "Enable Security Hub CSPM in one Region (free trial; check pricing), run with `--securityhub`, and view the findings in the console filtered by your product name.",
        "Fix the security group, re-run, and confirm the finding is archived or updated rather than duplicated.",
        "Add a GitHub Actions workflow running ruff and pytest on every push.",
        "Write the README with a Mermaid diagram, check table, IAM policy, sample output and limitations.",
        "Clean up: delete the test VPC resources and disable Security Hub."
      ],
      "verify": "pytest passes, the scan of your deliberately insecure VPC shows exactly the expected findings, the findings appear in Security Hub, and after the fix the same finding ID is archived rather than duplicated."
    },
    "resources": [
      {
        "t": "AWS Security Finding Format (ASFF)",
        "u": "https://docs.aws.amazon.com/securityhub/latest/userguide/securityhub-findings-format.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "boto3 SecurityHub batch_import_findings",
        "u": "https://boto3.amazonaws.com/v1/documentation/api/latest/reference/services/securityhub/client/batch_import_findings.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Integrating custom products with Security Hub",
        "u": "https://docs.aws.amazon.com/securityhub/latest/userguide/securityhub-custom-providers.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "boto3 EC2 client reference",
        "u": "https://boto3.amazonaws.com/v1/documentation/api/latest/reference/services/ec2.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Moto: mock AWS services",
        "u": "https://docs.getmoto.org/en/latest/",
        "k": "Docs",
        "free": true
      },
      {
        "t": "pytest documentation",
        "u": "https://docs.pytest.org/en/stable/",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Security Hub controls for Amazon EC2",
        "u": "https://docs.aws.amazon.com/securityhub/latest/userguide/ec2-controls.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Mermaid flowchart syntax",
        "u": "https://mermaid.js.org/syntax/flowchart.html",
        "k": "Docs",
        "free": true
      }
    ],
    "check": [
      {
        "q": "How does your scanner decide that a subnet is public?",
        "a": "It finds the route table associated with the subnet, or the VPC's main route table if there is no explicit association, and checks for a route whose target is an internet gateway, typically for 0.0.0.0/0 or ::/0. It then flags running instances in those subnets, with higher severity if they have a public or Elastic IP."
      },
      {
        "q": "Why did you make finding IDs deterministic?",
        "a": "Security Hub uses the finding Id and product ARN to decide whether a finding is new or an update. A deterministic ID such as region, resource and port means each scan updates the same finding, so you do not flood the console with duplicates, and you can archive it when the issue is fixed."
      },
      {
        "q": "Security Hub already has controls for open security groups. Why build this?",
        "a": "To learn the underlying logic and AWS APIs, and to support checks specific to an organisation, such as its own sensitive port list or approved CIDRs, that managed controls do not cover. It also shows how to integrate any custom tool's output into Security Hub. In a company I would use managed controls first and add custom checks only for gaps."
      },
      {
        "q": "How did you test the scanner without touching a real account?",
        "a": "The checks are pure functions, so I unit-tested them with hand-written API response dictionaries covering edge cases. For the collection layer I used moto's mock_aws to create VPCs, security groups and NACLs in memory and asserted the scanner found them. A final manual run in a sandbox account confirmed real API behaviour."
      },
      {
        "q": "What IAM permissions does the scanner need, and what would you change to run it across an organisation?",
        "a": "Read-only ec2:Describe* actions and securityhub:BatchImportFindings. Across an organisation I would deploy a read-only scanner role in every account with StackSets, run the scanner from a security tooling account that assumes each role, and send findings to the delegated Security Hub administrator account."
      }
    ]
  },
  "p-linux": {
    "bg": "You write a Python script that checks an Amazon Linux 2023 EC2 instance against a selection of CIS Benchmark controls, covering SSH configuration, password policy, unused services, file permissions, auditd and host firewall, and prints a pass or fail report with JSON output. It only reads; for each failure the README documents the fix, and the script never changes the machine. The business problem: auditors and frameworks such as PCI DSS and ISO 27001 expect servers to follow a hardening baseline, and CIS Benchmarks are the most widely used. Hiring managers care because it shows Linux depth, safe automation habits (read-only by default, no surprises in production), and the ability to turn a long compliance document into working checks.",
    "explain": [
      {
        "h": "Architecture and flow"
      },
      {
        "ul": [
          "1. You launch a throwaway Amazon Linux 2023 instance with no inbound security group rules and connect with **Session Manager**, so no SSH port is needed.",
          "2. You copy `cis_check.py` to the instance (or download it from your GitHub repo) and run `sudo python3 cis_check.py --json report.json`. Root is needed only to read files such as `/etc/shadow` permissions and audit rules.",
          "3. The script loads a list of **check definitions** (ID, title, function, expected value, remediation text), runs each check with read-only commands, and records PASS, FAIL or ERROR with evidence.",
          "4. It prints a table and a score, writes JSON, and exits with a non-zero code if any check fails, so it can run in a pipeline or via SSM Run Command across a fleet later."
        ]
      },
      {
        "h": "The checks (a selection)"
      },
      "Download the free CIS Amazon Linux 2023 Benchmark PDF from the CIS website and map each check to its control number in your copy; numbering differs between versions, so do not guess.",
      {
        "ul": [
          "**SSH**: read the effective configuration with `sshd -T` (which includes files in `/etc/ssh/sshd_config.d/`) rather than parsing one file. Expect `permitrootlogin no`, `passwordauthentication no`, `permitemptypasswords no`, `x11forwarding no`, `maxauthtries` 4 or less, a `clientaliveinterval` set, and `loglevel` INFO or VERBOSE.",
          "**Password policy**: `PASS_MAX_DAYS` 365 or less and `PASS_MIN_DAYS` at least 1 in `/etc/login.defs`; `minlen` 14 or more in `/etc/security/pwquality.conf`.",
          "**Unused services**: `systemctl is-enabled` for services such as `avahi-daemon`, `cups`, `rpcbind`, `nfs-server`, `vsftpd`, `telnet.socket`. 'Not installed' or 'disabled' is a pass.",
          "**File permissions**: `os.stat` on `/etc/passwd` and `/etc/group` (644, root), `/etc/shadow` and `/etc/gshadow` (as restrictive as your benchmark copy requires, owned by root), `/etc/ssh/sshd_config` (600) and `/etc/crontab` (600).",
          "**auditd**: `systemctl is-active auditd` and `is-enabled`, and `auditctl -l` showing rules for identity files, sudoers and login events.",
          "**Firewall**: whether `firewalld` or `nftables` is active with a default-deny inbound policy. AL2023 relies on security groups by default, so expect a FAIL and document both the CIS fix and the cloud reasoning."
        ]
      },
      {
        "code": "import subprocess\n\ndef sshd_effective():\n    out = subprocess.run([\"sshd\", \"-T\"], capture_output=True, text=True, check=True).stdout\n    return dict(line.split(None, 1) for line in out.splitlines() if \" \" in line)\n\ndef check_root_login(cfg):\n    value = cfg.get(\"permitrootlogin\", \"\")\n    return (\"PASS\" if value == \"no\" else \"FAIL\", f\"permitrootlogin={value}\")",
        "lang": "python"
      },
      "Call commands with an argument list (never `shell=True` with string building), set timeouts, and treat a missing command as ERROR, not PASS.",
      {
        "h": "Security decisions and trade-offs"
      },
      {
        "ul": [
          "**Read-only by design.** Automatic fixes on production can lock everyone out (for example disabling password SSH on a host where keys were not set up). The script reports; humans or a reviewed configuration-management change fix.",
          "**Evidence in every result**, so an auditor can see why it passed.",
          "**A selection, not the full benchmark.** Say clearly which controls you cover. Level 1 controls are practical defaults; Level 2 are stricter and may affect usability.",
          "**Compare with existing tools**: OpenSCAP can scan against published security profiles, and Amazon Inspector can run CIS benchmark assessments on supported operating systems (check whether AL2023 is listed). Your script's value is transparency and learning; mention these tools in the README."
        ]
      },
      {
        "h": "How to test"
      },
      "Unit tests with pytest feed saved `sshd -T` output, sample `login.defs` files and fake stat results into the check functions, covering pass, fail and missing cases. Then run the script on a fresh AL2023 instance and record the baseline. On a second throwaway instance apply the documented fixes manually, re-run and show the score improve. Never test fixes on an instance you cannot afford to lose.",
      {
        "h": "Clean-up, README and resume bullets"
      },
      "Terminate both instances and delete the IAM instance profile if you made one for Session Manager. README: purpose and scope, the control list with benchmark IDs from your copy, how to run, sample output, a remediation section with the exact commands for each failure and their risks, before-and-after scores, and limitations. Honest resume bullets:",
      {
        "ul": [
          "Wrote a read-only Python tool that checks Amazon Linux 2023 hosts against selected CIS Benchmark controls for SSH, password policy, services, file permissions, auditd and firewall, producing evidence-backed JSON reports.",
          "Documented remediation for every failed control and demonstrated improvement from baseline to hardened instance, using Session Manager instead of open SSH.",
          "Added pytest unit tests using captured command output so checks can be verified without a live host."
        ]
      }
    ],
    "terms": [
      [
        "CIS Benchmark",
        "A consensus hardening guide from the Center for Internet Security with numbered, testable controls for a specific OS or service."
      ],
      [
        "Level 1 and Level 2",
        "CIS profile levels: Level 1 is a practical baseline; Level 2 is stricter defence-in-depth that may reduce usability."
      ],
      [
        "Hardening",
        "Reducing a system's attack surface by removing unneeded services and tightening configuration."
      ],
      [
        "Amazon Linux 2023",
        "AWS's current Linux distribution for EC2, using the dnf package manager and systemd."
      ],
      [
        "sshd -T",
        "A command that prints the SSH server's full effective configuration after all include files and defaults are applied."
      ],
      [
        "login.defs",
        "A configuration file setting defaults such as password ageing for new accounts."
      ],
      [
        "pwquality",
        "The PAM module and configuration that enforces password complexity and length."
      ],
      [
        "systemd and systemctl",
        "The Linux service manager and its command for checking and controlling services."
      ],
      [
        "auditd",
        "The Linux audit daemon that records security-relevant events according to audit rules."
      ],
      [
        "auditctl",
        "The command to view and load audit rules for auditd."
      ],
      [
        "nftables and firewalld",
        "Linux host firewall frameworks; firewalld is a management layer that typically uses nftables underneath."
      ],
      [
        "Session Manager",
        "An AWS Systems Manager feature that gives shell access to instances through the SSM agent without opening SSH."
      ],
      [
        "OpenSCAP",
        "An open-source tool that scans systems against SCAP security content such as hardening profiles."
      ],
      [
        "Remediation",
        "The documented change that fixes a failed control."
      ]
    ],
    "lab": {
      "title": "Build and run the CIS check script",
      "cost": "Free tier",
      "steps": [
        "Download the CIS Amazon Linux 2023 Benchmark (free PDF after registration) and pick 15 to 20 Level 1 controls across the six areas. Write each control number, title and audit command in a table.",
        "Create an IAM role with the `AmazonSSMManagedInstanceCore` managed policy and launch a free-tier Amazon Linux 2023 instance with that role and a security group with no inbound rules.",
        "Connect with Systems Manager > Session Manager > Start session and run each audit command by hand to see real output.",
        "On your laptop write `cis_check.py`: a list of check dictionaries, one function per check using `subprocess.run` with argument lists and timeouts, and a report printer with PASS, FAIL and ERROR plus evidence.",
        "Add `--json` output and a non-zero exit code on failures.",
        "Save real command outputs from the instance as test fixtures and write pytest tests for pass, fail and missing cases. Run `pytest -q`.",
        "Copy the script to the instance (paste via Session Manager, or `curl` it from your public GitHub repo) and run `sudo python3 cis_check.py --json baseline.json`.",
        "Launch a second throwaway instance, apply the documented fixes by hand (for example create `/etc/ssh/sshd_config.d/99-hardening.conf`, then `sudo systemctl reload sshd`), re-run and save `hardened.json`.",
        "Write the README with scope, control table, remediation commands and before-and-after scores.",
        "Terminate both instances and delete the role if you no longer need it."
      ],
      "verify": "pytest passes, the baseline report shows a mix of PASS and FAIL with evidence for each, and the hardened instance shows a higher score with the fixed controls now passing."
    },
    "resources": [
      {
        "t": "CIS Amazon Linux Benchmarks",
        "u": "https://www.cisecurity.org/benchmark/amazon_linux",
        "k": "Docs",
        "free": true
      },
      {
        "t": "What is Amazon Linux 2023?",
        "u": "https://docs.aws.amazon.com/linux/al2023/ug/what-is-amazon-linux.html",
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
        "t": "sshd_config(5) manual page",
        "u": "https://man7.org/linux/man-pages/man5/sshd_config.5.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "auditd(8) manual page",
        "u": "https://man7.org/linux/man-pages/man8/auditd.8.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Python subprocess module",
        "u": "https://docs.python.org/3/library/subprocess.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "OpenSCAP",
        "u": "https://www.open-scap.org/",
        "k": "Tool",
        "free": true
      },
      {
        "t": "What is Amazon Inspector?",
        "u": "https://docs.aws.amazon.com/inspector/latest/user/what-is-inspector.html",
        "k": "Docs",
        "free": true
      }
    ],
    "check": [
      {
        "q": "Why does your script only check and not fix?",
        "a": "Automatic changes on production can cause outages or lockouts, for example disabling password SSH before keys are in place or stopping a service an application depends on. A read-only check is safe to run anywhere, and fixes go through review and configuration management. I documented each remediation with its risk instead."
      },
      {
        "q": "Why use sshd -T instead of reading /etc/ssh/sshd_config?",
        "a": "sshd -T prints the effective configuration after defaults and Include files such as /etc/ssh/sshd_config.d/*.conf are applied. Parsing only the main file can miss overrides and report a false pass or fail."
      },
      {
        "q": "Your report says the host firewall check fails, but the instance has tight security groups. Is that a real issue?",
        "a": "It is a real gap against the CIS control, but the risk depends on context. Security groups filter at the hypervisor and are the main control in AWS; a host firewall adds defence in depth, for example if a security group is later opened by mistake. I would document the decision as an accepted risk or enable nftables with a default-deny policy, according to company policy."
      },
      {
        "q": "How would you run this across 200 instances?",
        "a": "Use SSM Run Command or State Manager to run the script on instances by tag, write JSON results to S3, and aggregate them, or send failures as findings to Security Hub. For a managed approach, evaluate Amazon Inspector CIS scans or build hardened golden AMIs with EC2 Image Builder so instances start compliant."
      },
      {
        "q": "Name three controls you checked and why each matters.",
        "a": "PermitRootLogin no prevents direct root logins, forcing named accounts and an audit trail. auditd enabled with rules on identity files records changes to users and sudoers for investigations. Restrictive permissions on /etc/shadow stop non-root users reading password hashes for offline cracking."
      }
    ]
  }
});
