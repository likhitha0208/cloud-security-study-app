// Beginner Linux and Git topics (shown in Phase 0, before the security topics)
(() => {
const R = String.raw;
const h = t => ({h: t});
const ul = (...x) => ({ul: x});
const sh = c => ({code: c, lang: 'bash'});
const res = (t, u, k) => ({t, u, k, free: true});
const qa = (q, a) => ({q, a});

const SHELLNOTE = 'Use AWS CloudShell (the terminal icon in the AWS console, an Amazon Linux shell in your browser, no extra charge) or a free-tier EC2 instance.';

const bandit = res('OverTheWire: Bandit', 'https://overthewire.org/wargames/bandit/', 'Lab');
const journey = res('Ubuntu: Command line for beginners', 'https://ubuntu.com/tutorials/command-line-for-beginners', 'Article');
const man = res('The Linux man-pages project', 'https://man7.org/linux/man-pages/', 'Docs');
const tlcl = res('The Linux Command Line (free book)', 'https://linuxcommand.org/tlcl.php', 'Book');
const explainshell = res('explainshell: break down any command', 'https://explainshell.com/', 'Tool');
const progit = res('Pro Git book', 'https://git-scm.com/book/en/v2', 'Book');
const lgb = res('Learn Git Branching', 'https://learngitbranching.js.org/', 'Lab');
const gitdocs = res('Git reference', 'https://git-scm.com/docs', 'Docs');

Object.assign(window.TOPICS = window.TOPICS || {}, {

'l-shell': {
  bg: 'On a Linux server there is usually no desktop and no mouse. You type commands into a **shell**, a program that reads what you type and runs it. The most common shell is **bash**. Start here: every other Linux topic assumes you can move around and handle files.',
  explain: [
    'A command has three parts: the command name, **options** (switches that change how it works, starting with `-`) and **arguments** (what it works on). In `ls -l /etc`, `ls` is the command, `-l` is the option and `/etc` is the argument.',
    h('Where am I, and how do I move?'),
    'Linux has one directory tree that starts at `/` (called root). An **absolute path** starts from `/`. A **relative path** starts from the folder you are in. `~` means your home folder, `.` means this folder and `..` means the folder above.',
    sh(R`pwd                 # print the folder you are in
ls -lah             # list files: details, hidden files, readable sizes
cd /var/log         # go to an absolute path
cd ..               # go up one level
cd ~                # go home`),
    h('Creating, copying, moving, deleting'),
    sh(R`mkdir -p projects/demo      # make folders, including parents
touch notes.txt             # make an empty file
cp notes.txt backup.txt     # copy
mv backup.txt old.txt       # rename or move
rm old.txt                  # delete (there is no recycle bin)
rm -r projects/demo         # delete a folder and everything in it`),
    h('Reading files'),
    sh(R`cat notes.txt           # print the whole file
less /etc/services      # scroll a long file (q to quit)
head -n 5 /etc/passwd   # first 5 lines
tail -f app.log         # last lines, and keep watching (Ctrl+C to stop)`),
    h('Editing and getting help'),
    'Two editors are on most servers. `nano file` is the easy one: Ctrl+O saves, Ctrl+X exits. `vim file` is everywhere: press `i` to type, `Esc` to stop, `:wq` to save and quit, `:q!` to quit without saving.',
    'When stuck, use `man ls` for the manual or `ls --help` for a summary. Press **Tab** to auto-complete a name, the up arrow to repeat a command and `history` to see past commands.'
  ],
  terms: [
    ['Shell', 'The program that reads your commands and runs them; bash is the usual one.'],
    ['Terminal', 'The window or screen where you type to the shell.'],
    ['Option (flag)', 'A switch such as -l that changes what a command does.'],
    ['Argument', 'The thing a command acts on, such as a file name.'],
    ['Directory', 'Another word for folder.'],
    ['Absolute path', 'A path that starts at /, so it means the same from anywhere.'],
    ['Relative path', 'A path counted from the folder you are currently in.'],
    ['Hidden file', 'A file whose name starts with a dot; shown with ls -a.']
  ],
  lab: {title: 'Move around without a mouse', cost: 'Free', steps: [
    SHELLNOTE,
    'Run `pwd`, `ls -lah` and `cd /etc`, then come back with `cd ~`.',
    'Make `practice/logs` and `practice/backup` with `mkdir -p`.',
    'Create `practice/logs/app.log` with nano, write three lines and save.',
    'Copy it to the backup folder, rename the copy to `app.old`, then read it with `cat`.',
    'Delete the whole `practice` folder. Type the path carefully before pressing Enter.'
  ], verify: '`ls practice` says there is no such file or directory, and you did it all without looking up the commands a second time.'},
  resources: [journey, tlcl, bandit, explainshell, man],
  check: [
    qa('What is the difference between `cd /var` and `cd var`?', '`/var` is absolute and always means the var folder at the top of the tree. `var` is relative and means a folder called var inside the current folder.'),
    qa('How do you watch a log file as new lines arrive?', '`tail -f filename`, and Ctrl+C to stop.'),
    qa('Why be careful with `rm -r`?', 'It deletes a folder and everything inside with no recycle bin. Check the path and your current folder first.')
  ]
},

'l-text': {
  bg: 'Linux keeps configuration and logs as plain text. Investigating an incident is mostly searching and counting text. Linux gives you small tools that each do one job, and you join them together.',
  explain: [
    h('Pipes and redirection'),
    'A **pipe** `|` sends the output of one command into the next. **Redirection** sends output to a file: `>` replaces the file, `>>` adds to the end. Errors travel on a separate channel, and `2>` redirects them.',
    sh(R`ls /etc | wc -l                 # count the entries
echo "first" > list.txt         # write (replaces the file)
echo "second" >> list.txt       # append
find / -name "*.conf" 2>/dev/null   # hide "permission denied" errors`),
    h('Searching'),
    sh(R`grep "root" /etc/passwd          # lines containing root
grep -i "error" app.log          # ignore upper and lower case
grep -r "PermitRootLogin" /etc/ssh   # search a folder
grep -v "^#" /etc/ssh/sshd_config    # hide comment lines
find /var/log -name "*.log" -mtime -1   # logs changed in the last day`),
    h('Cutting, sorting and counting'),
    sh(R`cut -d: -f1 /etc/passwd          # first field, split on :
awk '{print $1}' access.log      # first word of each line
sed 's/http:/https:/g' urls.txt  # replace text (prints, does not save)
sort names.txt | uniq -c | sort -rn   # count repeats, biggest first`),
    'This one line finds the addresses with the most failed SSH logins in a log file. Read it left to right:',
    sh(R`grep "Failed password" auth.log | grep -oE "[0-9]+(\.[0-9]+){3}" | sort | uniq -c | sort -rn | head`),
    'It keeps the failed lines, pulls out only the IP addresses, sorts them so identical ones sit together, counts them, puts the biggest first and shows the top ten.'
  ],
  terms: [
    ['Pipe', 'The | symbol: the output of the left command becomes the input of the right one.'],
    ['Redirection', 'Sending output to or from a file with >, >> or <.'],
    ['Standard output', 'The normal results channel of a program.'],
    ['Standard error', 'The separate channel for error messages, redirected with 2>.'],
    ['grep', 'Prints the lines that match a pattern.'],
    ['Regular expression', 'A pattern language for matching text, for example ^ means start of line.'],
    ['awk', 'A small language for working with columns of text.'],
    ['sed', 'A stream editor, mostly used to find and replace.']
  ],
  lab: {title: 'Investigate a fake login log', cost: 'Free', steps: [
    SHELLNOTE,
    'Create `auth.log` with nano and add about ten lines like `Failed password for root from 203.0.113.5` using two or three different addresses.',
    'Count the failed lines with `grep -c "Failed password" auth.log`.',
    'Run the one-line command from the explanation, adding one tool at a time so you see what each does.',
    'Save the result with `> report.txt` and read it.'
  ], verify: '`report.txt` lists each address with the correct count, biggest first.'},
  resources: [tlcl, explainshell, journey, man],
  check: [
    qa('What is the difference between `>` and `>>`?', '`>` overwrites the file, `>>` appends to it.'),
    qa('Why is `sort` needed before `uniq -c`?', '`uniq` only merges lines that are next to each other, so sorting groups identical lines first.'),
    qa('How do you show a config file without its comment lines?', '`grep -v "^#" filename`.')
  ]
},

'l-users': {
  bg: 'Linux was built for many people sharing one computer, so it tracks who you are and what you may touch. Most security findings on a server come back to this: someone or something has more access than it needs.',
  explain: [
    'Every user has a number (**UID**) and belongs to one or more **groups**. **root** is UID 0 and can do anything. `sudo` runs one command as root and records that you did.',
    sh(R`whoami                 # your user name
id                     # your UID and groups
sudo useradd -m asha   # create a user with a home folder
sudo passwd asha       # set a password
sudo groupadd devs
sudo usermod -aG devs asha   # add to a group (-a keeps existing groups)`),
    h('Reading permissions'),
    'In `ls -l` you see something like `-rw-r-----`. The first character is the type (`-` file, `d` folder). Then come three groups of three: **owner**, **group**, **others**. `r` is read, `w` is write, `x` is execute (for a folder, x means you may enter it).',
    h('Numbers'),
    'Each permission has a value: read 4, write 2, execute 1. Add them for each of the three groups. So `640` means owner read and write (6), group read (4), others nothing (0). `755` is usual for programs and folders, `600` for private keys.',
    sh(R`chmod 640 report.txt          # set by number
chmod u+x deploy.sh           # add execute for the owner
sudo chown asha:devs report.txt   # change owner and group`),
    '**Least privilege** means giving only the access needed for the job. It is the same idea you will meet again in AWS IAM.'
  ],
  terms: [
    ['User', 'An account that can own files and run processes.'],
    ['Group', 'A named set of users who can share access.'],
    ['root', 'The all-powerful account, UID 0.'],
    ['sudo', 'Runs a command with elevated rights and logs it.'],
    ['chmod', 'Changes the permission bits of a file.'],
    ['chown', 'Changes the owner and group of a file.'],
    ['/etc/passwd', 'The list of accounts (no passwords in it).'],
    ['/etc/shadow', 'The password hashes, readable only by root.'],
    ['Least privilege', 'Grant only the access that is actually needed.']
  ],
  lab: {title: 'Lock down a shared file', cost: 'Free', steps: [
    SHELLNOTE,
    'Create users `asha` and `ravi` and a group `devs`, and add only asha to devs.',
    'Create `/tmp/plan.txt` with some text.',
    'Run `sudo chown root:devs /tmp/plan.txt` and `sudo chmod 640 /tmp/plan.txt`.',
    'Try `sudo -u asha cat /tmp/plan.txt` and then `sudo -u ravi cat /tmp/plan.txt`.',
    'Clean up with `sudo userdel -r asha`, `sudo userdel -r ravi` and `sudo groupdel devs`.'
  ], verify: 'asha can read the file and ravi gets Permission denied.'},
  resources: [journey, bandit, tlcl, man],
  check: [
    qa('What does `chmod 750` give?', 'Owner: read, write, execute. Group: read and execute. Others: nothing.'),
    qa('Why is `chmod 777` a bad fix?', 'It lets every user on the machine read, change and run the file. Fix the owner or group instead.'),
    qa('Why use `-aG` with usermod?', 'Without `-a`, `-G` replaces all the extra groups the user had.')
  ]
},

'l-process': {
  bg: 'Everything running on a server is a **process**. When a server is slow, a service is down or an attacker has started something, you need to find the process, understand who started it and control it.',
  explain: [
    h('Looking at processes'),
    sh(R`ps aux                 # all processes with owner and CPU use
ps aux | grep nginx    # find one
top                    # live view (q to quit)
kill 1234              # ask process 1234 to stop (SIGTERM)
kill -9 1234           # force it, only if it ignores the first
sleep 300 &            # run in the background
jobs                   # list background jobs`),
    'A **signal** is a short message to a process. SIGTERM asks it to close cleanly. SIGKILL (`-9`) ends it immediately, so it cannot save its work.',
    h('Services and systemd'),
    'A **service** is a program that runs in the background, such as a web server. **systemd** starts and watches services, and `systemctl` is how you talk to it.',
    sh(R`sudo systemctl status sshd     # running or not, with recent logs
sudo systemctl restart sshd
sudo systemctl enable sshd     # start automatically at boot
journalctl -u sshd -n 50       # last 50 log lines of a service`),
    h('Scheduling with cron'),
    '**cron** runs commands on a timetable. Edit yours with `crontab -e`. The five fields are minute, hour, day of month, month and day of week.',
    sh(R`# every day at 02:30
30 2 * * * /home/ec2-user/backup.sh
# every 5 minutes
*/5 * * * * /home/ec2-user/check.sh`),
    'Attackers also use cron and new services to come back after a reboot, so checking them is part of any investigation.'
  ],
  terms: [
    ['Process', 'A running program.'],
    ['PID', 'The process id number.'],
    ['Signal', 'A message to a process, such as stop or kill.'],
    ['Service (daemon)', 'A long-running background program.'],
    ['systemd', 'The system that starts and supervises services.'],
    ['journal', 'The log store kept by systemd, read with journalctl.'],
    ['cron', 'The scheduler for repeating tasks.'],
    ['Persistence', 'How an attacker makes their access survive a reboot or logout.']
  ],
  lab: {title: 'Control a process and a web service', cost: 'Free tier', steps: [
    'Launch a free-tier Amazon Linux EC2 instance (CloudShell does not run systemd services).',
    'Run `sleep 600 &`, find its PID with `ps aux | grep sleep`, and stop it with `kill`.',
    'Install a web server with `sudo dnf install -y nginx`.',
    'Start and enable it: `sudo systemctl enable --now nginx`, then `curl http://localhost`.',
    'Stop it, check `status`, start it again and read `journalctl -u nginx`.',
    'Add a cron line that writes the date to a file every minute (on Amazon Linux 2023 first run `sudo dnf install -y cronie` and `sudo systemctl enable --now crond`). Then remove it and terminate the instance.'
  ], verify: 'curl returns the nginx page while the service runs and fails when it is stopped, and the cron file gains a line each minute.'},
  resources: [journey, tlcl, man, explainshell],
  check: [
    qa('A service is not responding. What do you check first?', '`systemctl status name`, then `journalctl -u name`, then whether it is listening with `ss -tulpn`.'),
    qa('Difference between `start` and `enable`?', '`start` runs it now. `enable` makes it start at boot.'),
    qa('What does `0 9 * * 1` mean in cron?', 'At 09:00 every Monday.')
  ]
},

'l-storage': {
  bg: 'Two everyday jobs on a server are installing software and dealing with a full disk. A full disk can stop applications and logging, which also blinds your security monitoring.',
  explain: [
    h('Installing software'),
    'A **package manager** downloads software from trusted **repositories** and checks its signature. Amazon Linux and Red Hat use `dnf`; Ubuntu and Debian use `apt`.',
    sh(R`sudo dnf install -y tree      # Amazon Linux
sudo dnf remove tree
sudo dnf check-update         # what can be updated
sudo apt update && sudo apt install tree   # Ubuntu`),
    h('Disk and memory'),
    sh(R`df -h                 # free space on each filesystem
du -sh /var/log/*     # size of each item in a folder
lsblk                 # disks and partitions
free -h               # memory use
uptime                # how long running, and load average`),
    'A new disk (in AWS, an **EBS volume**) must be formatted and then **mounted**, which means attaching it to a folder. Entries in `/etc/fstab` mount it again after a reboot. Formatting erases a disk, so always confirm the device name with `lsblk` first.',
    h('Archives'),
    sh(R`tar -czf logs.tar.gz /var/log/nginx   # create a compressed archive
tar -tzf logs.tar.gz                  # list contents
tar -xzf logs.tar.gz                  # extract`)
  ],
  terms: [
    ['Package', 'A bundle of software with its version and dependencies.'],
    ['Repository', 'The server a package manager downloads from.'],
    ['Dependency', 'Another package that a program needs in order to work.'],
    ['Filesystem', 'The way files are organised on a disk, such as xfs or ext4.'],
    ['Mount', 'Attach a filesystem to a folder so you can use it.'],
    ['/etc/fstab', 'The list of filesystems to mount at boot.'],
    ['Load average', 'Roughly how many processes are running or waiting, over 1, 5 and 15 minutes.'],
    ['tar', 'A tool that bundles many files into one archive.']
  ],
  lab: {title: 'Find what is using the disk', cost: 'Free', steps: [
    SHELLNOTE,
    'Run `df -h` and `free -h` and say aloud what each column means.',
    'Make a large test file: `dd if=/dev/zero of=big.bin bs=1M count=100`.',
    'Find it with `du -sh * | sort -h`.',
    'Archive a small folder with `tar -czf`, list it with `tar -tzf`, then delete `big.bin`.',
    'Install `tree` with the package manager and run it.'
  ], verify: '`du` shows big.bin at about 100M, and it is gone after you delete it.'},
  resources: [journey, tlcl, man],
  check: [
    qa('Difference between `df` and `du`?', '`df` shows free space per filesystem. `du` shows how much space particular files and folders use.'),
    qa('A server disk is 100% full. What do you do?', '`df -h` to find which filesystem, `du -sh` to drill into the largest folders (often logs), then archive or rotate them rather than deleting blindly, and fix the cause.'),
    qa('Why install from official repositories?', 'Packages are signed and patched. Random downloaded scripts may be tampered with.')
  ]
},

'l-net': {
  bg: 'You already know networking. This topic is the Linux side of it: the commands that tell you the address, the route, the open ports and why a connection fails.',
  explain: [
    sh(R`ip addr                  # interfaces and IP addresses
ip route                 # routing table and default gateway
ss -tulpn                # listening ports and the program on each
ping -c 4 8.8.8.8        # basic reachability (often blocked in the cloud)
dig example.com          # what does the name resolve to?
curl -I https://example.com   # fetch only the response headers
nc -zv 10.0.1.5 22       # is that TCP port open?`),
    h('Troubleshoot in order'),
    ul(
      'Name: does `dig` return the right address?',
      'Route: does `ip route` have a path to it?',
      'Port: does `nc -zv` connect? **Timed out** usually means a firewall or security group dropped it. **Connection refused** means you reached the host but nothing is listening.',
      'Service: on the server, is it listening (`ss -tulpn`) and on which address? `127.0.0.1` means only that machine can reach it.',
      'Application: what do `curl -v` and the service logs say?'
    ),
    h('SSH and copying files'),
    sh(R`ssh-keygen -t ed25519                 # make a key pair
ssh -i mykey.pem ec2-user@SERVER_IP   # log in
scp -i mykey.pem file.txt ec2-user@SERVER_IP:/tmp/   # copy a file`),
    'Never share or upload the **private** key. SSH refuses a key file that others can read, so set `chmod 400 mykey.pem`.'
  ],
  terms: [
    ['Interface', 'A network connection point, such as eth0 or ens5.'],
    ['Default gateway', 'Where traffic goes when no more specific route exists.'],
    ['Port', 'A number that identifies a service on a host.'],
    ['Listening', 'A program waiting for connections on a port.'],
    ['127.0.0.1', 'The loopback address: this machine only.'],
    ['DNS', 'The system that turns names into IP addresses.'],
    ['Key pair', 'A private key you keep and a public key you place on servers.'],
    ['scp', 'Copies files over SSH.']
  ],
  lab: {title: 'Break a connection and diagnose it', cost: 'Free tier', steps: [
    'On a free-tier EC2 instance, run `ip addr`, `ip route` and `ss -tulpn` and explain each line.',
    'Run `python3 -m http.server 8000 --bind 127.0.0.1 &` and `curl -I http://localhost:8000`.',
    'Check the listening address with `ss -tulpn` and explain why the internet cannot reach it.',
    'From the instance try `nc -zv localhost 8000` and `nc -zv localhost 8001` and compare the messages (install with `sudo dnf install -y nmap-ncat` if nc is missing).',
    'Stop the server with `kill %1` and terminate the instance.'
  ], verify: 'You can explain why one port connects and the other says connection refused.'},
  resources: [journey, man, explainshell, bandit],
  check: [
    qa('Timed out versus connection refused?', 'Timed out: packets are being dropped, often by a firewall or security group. Refused: the host answered, but nothing is listening on that port.'),
    qa('A service works on the server but not from outside. Why?', 'It may listen only on 127.0.0.1, or a host firewall or security group blocks the port.'),
    qa('How do you see which program uses port 80?', '`sudo ss -tulpn | grep :80`.')
  ]
},

'g-start': {
  bg: '**Git** saves the history of a folder so you can see what changed and go back. It runs on your own computer. **GitHub** is a website that stores a copy of that history so you can share it. This study app itself lives in a Git repository on GitHub.',
  explain: [
    'Think of a file going through three places: your **working folder** (where you edit), the **staging area** (changes you have chosen for the next save) and the **repository** (saved history). A save is called a **commit**.',
    h('One-time setup'),
    sh(R`git --version
git config --global user.name "Your Name"
git config --global user.email "you@example.com"
git config --global init.defaultBranch main`),
    'The name and email are written into every commit. On public repositories, GitHub offers a private no-reply email in Settings > Emails.',
    h('Your first repository'),
    sh(R`mkdir git-practice && cd git-practice
git init                       # start tracking this folder
echo "hello" > notes.txt
git status                     # notes.txt is untracked
git add notes.txt              # stage it
git commit -m "Add notes"      # save it
git log --oneline              # history`),
    h('Seeing changes'),
    sh(R`git diff              # changed but not staged
git diff --staged     # staged, about to be committed
git show HEAD         # what the latest commit changed`),
    'Write commit messages that say what the change does, for example `Restrict SSH to office IP`, not `update`. Make small commits, one idea each.',
    'A `.gitignore` file lists things Git must never track, such as `.env`, `*.pem` and `node_modules/`. Add it before your first commit.'
  ],
  terms: [
    ['Git', 'The version control program on your computer.'],
    ['GitHub', 'A website that hosts Git repositories.'],
    ['Repository (repo)', 'A folder together with its history.'],
    ['Commit', 'One saved snapshot with a message and an author.'],
    ['Staging area', 'The changes picked for the next commit.'],
    ['Untracked file', 'A file Git can see but is not saving yet.'],
    ['HEAD', 'The commit you are currently on.'],
    ['.gitignore', 'The list of files Git should ignore.']
  ],
  lab: {title: 'Make your first three commits', cost: 'Free', steps: [
    'Open Git Bash (on Windows) or CloudShell.',
    'Run the setup and first repository commands above.',
    'Change `notes.txt`, read `git diff`, then add and commit.',
    'Create `.env` containing `PASSWORD=test`, add `.env` to `.gitignore`, and run `git status`.',
    'Commit the `.gitignore`.'
  ], verify: '`git log --oneline` shows three commits and `git status` never offers to add `.env` after it is ignored.'},
  resources: [progit, res('GitHub Docs: Get started', 'https://docs.github.com/en/get-started', 'Docs'), gitdocs],
  check: [
    qa('What is the difference between `git add` and `git commit`?', '`add` chooses changes for the next snapshot. `commit` saves that snapshot into history.'),
    qa('Git versus GitHub?', 'Git is the tool that records history locally. GitHub is a service that hosts repositories and adds reviews and automation.'),
    qa('Does `.gitignore` remove a file already committed?', 'No. It only affects untracked files. Use `git rm --cached file`, and if it held a secret, change the secret because history still has it.')
  ]
},

'g-branch': {
  bg: 'A **branch** lets you work on a change without disturbing the working version. When it is ready, you **merge** it back. Teams do almost all their work this way.',
  explain: [
    'A branch is just a movable label pointing to a commit. `main` is the usual name for the version everyone trusts.',
    sh(R`git branch                  # list branches
git switch -c add-readme    # create a branch and move to it
echo "My project" > README.md
git add README.md
git commit -m "Add README"
git switch main             # go back (README disappears here)
git merge add-readme        # bring the work into main
git branch -d add-readme    # delete the finished branch`),
    h('Merge conflicts'),
    'If two branches change the same lines, Git cannot choose and marks the file:',
    sh(R`<<<<<<< HEAD
color = blue
=======
color = green
>>>>>>> new-colour`),
    'The top part is your current branch, the bottom is the branch being merged. Edit the file to the result you want, delete the three marker lines, then `git add` the file and `git commit`. To give up instead, run `git merge --abort`.',
    h('Merge or rebase'),
    '**Merge** joins two histories and keeps both as they happened. **Rebase** replays your commits on top of the newest `main`, giving a straight history. Rule: do not rebase commits that other people already have.'
  ],
  terms: [
    ['Branch', 'A separate line of work.'],
    ['main', 'The default branch.'],
    ['Merge', 'Combine another branch into the current one.'],
    ['Fast-forward', 'A merge where main simply moves ahead because it had no new commits.'],
    ['Merge conflict', 'Two changes to the same lines that a person must resolve.'],
    ['Rebase', 'Move your commits to start from a newer point.']
  ],
  lab: {title: 'Create a conflict and fix it', cost: 'Free', steps: [
    'In your practice repository, commit `color.txt` containing `red`.',
    'Run `git switch -c new-colour`, change it to `green` and commit.',
    'Run `git switch main`, change it to `blue` and commit.',
    'Run `git merge new-colour` and read the conflict message and the file.',
    'Fix the file, `git add` it and `git commit`. View it with `git log --oneline --graph`.'
  ], verify: 'The graph shows two lines joining and the file has no conflict markers.'},
  resources: [lgb, progit, gitdocs],
  check: [
    qa('Why work on a branch?', 'So unfinished work does not break main and can be reviewed before joining it.'),
    qa('How does a merge conflict happen?', 'Both branches changed the same lines, so a person has to choose the result.'),
    qa('When should you not rebase?', 'On commits already pushed and shared, because it rewrites them.')
  ]
},

'g-remote': {
  bg: 'A **remote** is a copy of your repository somewhere else, usually GitHub. It is your backup and the place where teams review each other\'s work.',
  explain: [
    h('Connect and sync'),
    sh(R`git remote add origin https://github.com/USER/REPO.git
git push -u origin main     # upload; -u remembers the link
git pull                    # download and merge new commits
git fetch                   # download only, look before merging
git clone URL               # copy an existing repository`),
    'GitHub does not accept your account password for pushing. On Windows, Git Credential Manager opens a browser sign-in. You can also use an SSH key or a **personal access token**. Never paste a token into a file in the repository.',
    h('The pull request flow'),
    ul(
      'Update main: `git switch main` then `git pull`.',
      'Make a branch: `git switch -c fix-typo`.',
      'Edit, `add`, `commit`.',
      'Push it: `git push -u origin fix-typo`.',
      'On GitHub, open a **pull request** and describe what and why.',
      'A reviewer comments or approves, checks run, and it is merged.',
      'Back on your computer: `git switch main`, `git pull`, delete the branch.'
    ),
    'If a push is **rejected**, someone else pushed first. Run `git pull`, fix any conflicts and push again. Do not force push to make the message go away.',
    'A **fork** is your own copy of someone else\'s repository on GitHub. You push to your fork and open a pull request to theirs.'
  ],
  terms: [
    ['Remote', 'A copy of the repository elsewhere.'],
    ['origin', 'The usual name for the main remote.'],
    ['Push', 'Upload your commits.'],
    ['Pull', 'Download commits and merge them.'],
    ['Fetch', 'Download commits without merging.'],
    ['Clone', 'Make a full local copy of a repository.'],
    ['Pull request', 'A request to review and merge a branch.'],
    ['Fork', 'Your own GitHub copy of another repository.'],
    ['Personal access token', 'A limited, expiring secret used instead of a password.']
  ],
  lab: {title: 'Open and merge your own pull request', cost: 'Free', steps: [
    'Create an empty private repository on GitHub.',
    'Connect your practice folder to it and push `main`.',
    'Make a branch, change the README, commit and push the branch.',
    'Open a pull request, read the diff and merge it.',
    'Run `git switch main` and `git pull`, then delete the branch.'
  ], verify: 'The change shows in main on GitHub and `git log --oneline` on your computer includes it.'},
  resources: [res('GitHub flow', 'https://docs.github.com/en/get-started/using-github/github-flow', 'Docs'), progit, lgb],
  check: [
    qa('Fetch versus pull?', 'Fetch downloads only. Pull downloads and merges into your current branch.'),
    qa('Your push is rejected. What now?', 'Pull the newer commits, resolve conflicts, push again.'),
    qa('What is a pull request for?', 'To review and test a change before it joins main, with a record of who approved it.')
  ]
},

'g-undo': {
  bg: 'Everyone makes Git mistakes. The right fix depends on one question: **has it been pushed?** If yes, do not rewrite history; add a new commit that fixes it.',
  explain: [
    h('Before committing'),
    sh(R`git restore file.txt            # throw away edits (cannot be recovered)
git restore --staged file.txt   # unstage, keep the edits
git stash                       # put work aside for now
git stash pop                   # bring it back`),
    h('After committing, not yet pushed'),
    sh(R`git commit --amend -m "Better message"   # fix the last commit
git reset --soft HEAD~1    # undo the commit, keep changes staged
git reset HEAD~1           # undo the commit, keep changes unstaged
git reset --hard HEAD~1    # delete the commit AND the changes`),
    'Run `git status` first, and be very careful with `--hard`: uncommitted work is lost for good.',
    h('Already pushed'),
    sh(R`git revert abc1234    # new commit that reverses that commit
git push`),
    h('Finding things'),
    sh(R`git log --oneline --graph --all
git blame file.txt     # who last changed each line
git reflog             # where HEAD has been; rescues lost commits`),
    'If you committed a password or key, undoing the commit is not enough. **Change the secret first**, then clean the history.'
  ],
  terms: [
    ['Restore', 'Discard or unstage changes in files.'],
    ['Reset', 'Move the branch back to an earlier commit.'],
    ['Revert', 'A new commit that cancels an earlier one.'],
    ['Amend', 'Replace the last commit.'],
    ['Stash', 'A temporary shelf for unfinished changes.'],
    ['Reflog', 'A local record of where HEAD has pointed.'],
    ['Blame', 'Shows the commit and author for each line.']
  ],
  lab: {title: 'Break things on purpose', cost: 'Free', steps: [
    'Use only your practice repository.',
    'Edit a file and discard the edit with `git restore`.',
    'Stage a change and unstage it.',
    'Commit, then undo with `git reset --soft HEAD~1` and commit again.',
    'Revert that commit with `git revert HEAD`.',
    'Commit something, run `git reset --hard HEAD~1`, then recover it using the hash from `git reflog`: `git reset --hard HASH`.'
  ], verify: 'The "lost" commit is back in `git log`.'},
  resources: [res('Oh Shit, Git!?!', 'https://ohshitgit.com/', 'Article'), progit, lgb, gitdocs],
  check: [
    qa('Reset versus revert?', 'Reset moves the branch back and rewrites history. Revert adds a new commit that undoes a change, so it is safe for shared branches.'),
    qa('You committed to main by mistake and have not pushed. Fix?', '`git branch feature` to keep the commit there, then `git reset --hard origin/main` on main after checking `git status` is clean.'),
    qa('You pushed an access key. First step?', 'Deactivate and replace the key, then check for misuse and clean the history.')
  ]
}
});
})();
