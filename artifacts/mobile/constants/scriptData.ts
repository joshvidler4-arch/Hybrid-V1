export type ToolCategory = {
  id: string;
  name: string;
  icon: string;
  color: string;
  description: string;
  tools: Tool[];
};

export type Tool = {
  id: string;
  name: string;
  description: string;
  installCmd: string;
  usageCmd?: string;
  tags: string[];
};

export type ScriptSection = {
  id: string;
  title: string;
  description: string;
  commands: ScriptCommand[];
};

export type ScriptCommand = {
  id: string;
  label: string;
  command: string;
  note?: string;
};

export const SETUP_SCRIPT = `#!/bin/bash
# NetHunter No-Root Setup Script for Termius
# Installs Kali Linux proot environment on Android (no root required)
# Compatible with: Termius, JuiceSSH, or any SSH terminal app

set -e

echo "[*] NetHunter No-Root Installer"
echo "[*] Starting Kali proot environment setup..."

# Update package list
pkg update -y && pkg upgrade -y

# Install required base packages
pkg install -y proot-distro wget curl git openssh

# Install Kali Linux via proot-distro
echo "[*] Installing Kali Linux (proot)..."
proot-distro install kali

# Create launch script
cat > $HOME/kali.sh << 'EOF'
#!/bin/bash
proot-distro login kali -- /bin/bash
EOF
chmod +x $HOME/kali.sh

echo "[+] Installation complete!"
echo "[*] Run: bash ~/kali.sh"
echo "[*] Inside Kali, run the tool installer."
`;

export const KALI_TOOL_INSTALLER = `#!/bin/bash
# Run this INSIDE the Kali proot environment
# Usage: bash tool-installer.sh

export DEBIAN_FRONTEND=noninteractive

echo "[*] Updating Kali repositories..."
apt update -y

echo "[*] Installing core tools..."
apt install -y \\
  nmap \\
  netcat-openbsd \\
  curl wget \\
  git \\
  python3 python3-pip \\
  hydra \\
  sqlmap \\
  nikto \\
  whois \\
  dnsutils \\
  tcpdump \\
  masscan \\
  dirb \\
  gobuster \\
  john \\
  hashcat \\
  metasploit-framework \\
  wireshark-common

echo "[+] Core tools installed successfully!"
`;

export const SETUP_STEPS: ScriptSection[] = [
  {
    id: "step1",
    title: "1. Install Termux",
    description: "Install Termux from F-Droid (NOT Google Play Store — the Play Store version is outdated).",
    commands: [
      {
        id: "s1c1",
        label: "Update Termux packages",
        command: "pkg update -y && pkg upgrade -y",
        note: "Run this first after installing Termux",
      },
      {
        id: "s1c2",
        label: "Install proot-distro",
        command: "pkg install -y proot-distro curl wget git",
        note: "Required to run Kali in a container",
      },
    ],
  },
  {
    id: "step2",
    title: "2. Install Kali Linux",
    description: "Install Kali Linux in a proot container — no root needed.",
    commands: [
      {
        id: "s2c1",
        label: "Install Kali via proot-distro",
        command: "proot-distro install kali",
        note: "Downloads ~500MB, may take a few minutes",
      },
      {
        id: "s2c2",
        label: "Create launch shortcut",
        command: "echo 'proot-distro login kali -- /bin/bash' > ~/kali.sh && chmod +x ~/kali.sh",
      },
      {
        id: "s2c3",
        label: "Enter Kali environment",
        command: "bash ~/kali.sh",
        note: "You're now inside Kali Linux!",
      },
    ],
  },
  {
    id: "step3",
    title: "3. Setup Kali (inside Kali)",
    description: "Run these commands after entering the Kali proot environment.",
    commands: [
      {
        id: "s3c1",
        label: "Update Kali repositories",
        command: "apt update -y && apt upgrade -y",
      },
      {
        id: "s3c2",
        label: "Install core tools",
        command: "apt install -y nmap netcat-openbsd curl wget git python3 python3-pip hydra sqlmap nikto dnsutils",
      },
      {
        id: "s3c3",
        label: "Install Metasploit",
        command: "apt install -y metasploit-framework",
        note: "Large download — ~1GB",
      },
    ],
  },
  {
    id: "step4",
    title: "4. Connect via Termius",
    description: "Set up SSH to connect to Termux via Termius for a better terminal experience.",
    commands: [
      {
        id: "s4c1",
        label: "Install SSH server in Termux",
        command: "pkg install openssh",
      },
      {
        id: "s4c2",
        label: "Set password",
        command: "passwd",
        note: "Set a password to use with Termius",
      },
      {
        id: "s4c3",
        label: "Start SSH server",
        command: "sshd",
        note: "Runs on port 8022 by default",
      },
      {
        id: "s4c4",
        label: "Get your device IP",
        command: "ifconfig | grep 'inet '",
        note: "Use this IP in Termius (port 8022)",
      },
    ],
  },
];

export const TOOL_CATEGORIES: ToolCategory[] = [
  {
    id: "recon",
    name: "Reconnaissance",
    icon: "search",
    color: "#39FF14",
    description: "Information gathering and network mapping",
    tools: [
      {
        id: "nmap",
        name: "Nmap",
        description: "Network scanner and host discovery",
        installCmd: "apt install -y nmap",
        usageCmd: "nmap -sV -sC -p- <target>",
        tags: ["network", "scanning", "ports"],
      },
      {
        id: "masscan",
        name: "Masscan",
        description: "Fast TCP port scanner",
        installCmd: "apt install -y masscan",
        usageCmd: "masscan -p1-65535 <target> --rate=1000",
        tags: ["network", "scanning", "fast"],
      },
      {
        id: "whois",
        name: "Whois",
        description: "Domain WHOIS lookup",
        installCmd: "apt install -y whois",
        usageCmd: "whois <domain>",
        tags: ["dns", "domain", "osint"],
      },
      {
        id: "dnsenum",
        name: "DNSenum",
        description: "DNS enumeration tool",
        installCmd: "apt install -y dnsenum",
        usageCmd: "dnsenum <domain>",
        tags: ["dns", "enumeration"],
      },
      {
        id: "theHarvester",
        name: "theHarvester",
        description: "Email, domain, and OSINT gathering",
        installCmd: "apt install -y theharvester",
        usageCmd: "theHarvester -d <domain> -b all",
        tags: ["osint", "email", "domain"],
      },
    ],
  },
  {
    id: "web",
    name: "Web Testing",
    icon: "globe",
    color: "#00BFFF",
    description: "Web application security testing",
    tools: [
      {
        id: "sqlmap",
        name: "SQLMap",
        description: "Automatic SQL injection and database takeover",
        installCmd: "apt install -y sqlmap",
        usageCmd: "sqlmap -u 'http://target/page?id=1' --dbs",
        tags: ["sql", "injection", "web"],
      },
      {
        id: "nikto",
        name: "Nikto",
        description: "Web server vulnerability scanner",
        installCmd: "apt install -y nikto",
        usageCmd: "nikto -h <target>",
        tags: ["web", "scanner", "vulnerabilities"],
      },
      {
        id: "gobuster",
        name: "Gobuster",
        description: "Directory and file brute-forcer",
        installCmd: "apt install -y gobuster",
        usageCmd: "gobuster dir -u http://<target> -w /usr/share/wordlists/common.txt",
        tags: ["fuzzing", "directories", "web"],
      },
      {
        id: "dirb",
        name: "Dirb",
        description: "Web content scanner using wordlists",
        installCmd: "apt install -y dirb",
        usageCmd: "dirb http://<target>/",
        tags: ["fuzzing", "directories", "web"],
      },
      {
        id: "wpscan",
        name: "WPScan",
        description: "WordPress vulnerability scanner",
        installCmd: "apt install -y wpscan",
        usageCmd: "wpscan --url http://<target>",
        tags: ["wordpress", "cms", "web"],
      },
    ],
  },
  {
    id: "password",
    name: "Password Attacks",
    icon: "lock",
    color: "#FF6B6B",
    description: "Password cracking and authentication testing",
    tools: [
      {
        id: "hydra",
        name: "Hydra",
        description: "Network login brute-force tool",
        installCmd: "apt install -y hydra",
        usageCmd: "hydra -l admin -P wordlist.txt ssh://<target>",
        tags: ["brute-force", "login", "network"],
      },
      {
        id: "john",
        name: "John the Ripper",
        description: "Password hash cracker",
        installCmd: "apt install -y john",
        usageCmd: "john --wordlist=/usr/share/wordlists/rockyou.txt hashes.txt",
        tags: ["cracking", "hash", "password"],
      },
      {
        id: "hashcat",
        name: "Hashcat",
        description: "GPU-accelerated password cracker",
        installCmd: "apt install -y hashcat",
        usageCmd: "hashcat -m 0 -a 0 hash.txt wordlist.txt",
        tags: ["cracking", "gpu", "hash"],
      },
      {
        id: "medusa",
        name: "Medusa",
        description: "Fast parallel login brute-forcer",
        installCmd: "apt install -y medusa",
        usageCmd: "medusa -h <target> -u admin -P passwords.txt -M ssh",
        tags: ["brute-force", "parallel", "network"],
      },
    ],
  },
  {
    id: "network",
    name: "Network Tools",
    icon: "wifi",
    color: "#FFD700",
    description: "Network analysis and interception",
    tools: [
      {
        id: "netcat",
        name: "Netcat",
        description: "TCP/UDP Swiss army knife",
        installCmd: "apt install -y netcat-openbsd",
        usageCmd: "nc -lvnp 4444",
        tags: ["network", "shell", "listener"],
      },
      {
        id: "tcpdump",
        name: "TCPDump",
        description: "Network packet analyzer",
        installCmd: "apt install -y tcpdump",
        usageCmd: "tcpdump -i eth0 -w capture.pcap",
        tags: ["packets", "capture", "network"],
      },
      {
        id: "socat",
        name: "Socat",
        description: "Multipurpose relay for bidirectional streams",
        installCmd: "apt install -y socat",
        usageCmd: "socat TCP-LISTEN:8080,fork TCP:<target>:80",
        tags: ["relay", "pivot", "network"],
      },
      {
        id: "proxychains",
        name: "ProxyChains",
        description: "Route traffic through proxy chains",
        installCmd: "apt install -y proxychains4",
        usageCmd: "proxychains nmap <target>",
        tags: ["proxy", "anonymity", "network"],
      },
    ],
  },
  {
    id: "exploit",
    name: "Exploitation",
    icon: "zap",
    color: "#FF4500",
    description: "Vulnerability exploitation frameworks",
    tools: [
      {
        id: "metasploit",
        name: "Metasploit",
        description: "World's most used penetration testing framework",
        installCmd: "apt install -y metasploit-framework",
        usageCmd: "msfconsole",
        tags: ["exploit", "framework", "payloads"],
      },
      {
        id: "searchsploit",
        name: "SearchSploit",
        description: "Offline exploit database search",
        installCmd: "apt install -y exploitdb",
        usageCmd: "searchsploit <service> <version>",
        tags: ["exploit", "cve", "database"],
      },
    ],
  },
  {
    id: "wordlists",
    name: "Wordlists",
    icon: "list",
    color: "#9B59B6",
    description: "Essential wordlists for brute-forcing",
    tools: [
      {
        id: "rockyou",
        name: "RockYou",
        description: "Classic password wordlist (14M entries)",
        installCmd: "apt install -y wordlists && gunzip /usr/share/wordlists/rockyou.txt.gz",
        usageCmd: "/usr/share/wordlists/rockyou.txt",
        tags: ["passwords", "classic", "14M"],
      },
      {
        id: "seclists",
        name: "SecLists",
        description: "Comprehensive security testing lists",
        installCmd: "apt install -y seclists",
        usageCmd: "/usr/share/seclists/",
        tags: ["comprehensive", "web", "dns"],
      },
      {
        id: "dirbuster",
        name: "DirBuster Lists",
        description: "Directory brute-force wordlists",
        installCmd: "apt install -y dirbuster",
        usageCmd: "/usr/share/dirbuster/wordlists/",
        tags: ["directories", "web", "fuzzing"],
      },
    ],
  },
];
