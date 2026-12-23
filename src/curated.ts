/**
 * Curated CS and AI technical acronyms spoken character-by-character.
 *
 * Scope rules:
 * - Public, broadly recognized CS, systems, networking, software engineering, and AI/ML/Agent terms.
 * - Pure ASCII alphanumeric spellings only (no punctuation like UTF-8 or HTTP/2).
 * - Character-by-character spoken forms only (excludes multi-char syllables/numbers like iPadOS, i18n, l10n).
 * - Project-private codenames (such as DSH) are intentionally omitted and belong in user/workspace layers.
 */

export const CURATED_UPPERCASE: readonly string[] = [
  // Core 2-letter technical acronyms avoided by case-correction dictionaries
  'AI', 'CD', 'CI', 'DB', 'ID', 'IO', 'IP', 'JS', 'OS', 'PC', 'PR', 'QA', 'TS', 'UI', 'UX', 'VM',
  // AI, LLM, ML, and speech
  'AGI', 'ASR', 'CNN', 'DNN', 'GAN', 'GGUF', 'GLM', 'GPT', 'GRU', 'KNN', 'LLM', 'LSTM',
  'MCP', 'MLX', 'MLP', 'NER', 'NLP', 'NLU', 'NPU', 'OCR', 'ONNX', 'PPO', 'RAG', 'RLHF',
  'RNN', 'SFT', 'STT', 'SVM', 'TPU', 'TTS', 'VAE', 'VLM', 'VRAM',
  // Hardware, systems, graphics, and storage
  'ABI', 'ALU', 'ARM', 'ASIC', 'AVX', 'BIOS', 'CPU', 'CUDA', 'DDR', 'DMA', 'DRAM', 'DSP',
  'ECC', 'FPGA', 'FPU', 'GPU', 'HDD', 'HDMI', 'HDR', 'IRQ', 'ISA', 'MCU', 'MIDI', 'MMU',
  'NFC', 'NUMA', 'OLED', 'PCI', 'PCM', 'RAM', 'RGB', 'RGBA', 'RISC', 'ROM', 'RTOS', 'SATA',
  'SIMD', 'SRAM', 'SSD', 'SSE', 'TLB', 'UEFI', 'USB', 'VGA', 'VPU', 'WAV', 'XFS', 'ZFS',
  // Networking, security, and protocols
  'ABAC', 'AES', 'ARP', 'BGP', 'CDN', 'CNAME', 'CORS', 'CSRF', 'DHCP', 'DNS', 'DTLS', 'EAP',
  'FTP', 'FTPS', 'GRPC', 'HMAC', 'HTTP', 'HTTPS', 'IAM', 'ICMP', 'IMAP', 'IPC', 'IPFS', 'JWK',
  'JWKS', 'JWT', 'LAN', 'LDAP', 'MAC', 'MIME', 'MITM', 'MPLS', 'MQTT', 'MTLS', 'NAT', 'NTP',
  'OIDC', 'OSPF', 'OTP', 'PIN', 'PKCE', 'PKI', 'QUIC', 'RBAC', 'RDP', 'RFC', 'RPC', 'RSA',
  'RTSP', 'SAML', 'SFTP', 'SHA', 'SIP', 'SMTP', 'SNMP', 'SSH', 'SSID', 'SSL', 'SSO', 'SSRF',
  'TCP', 'TLS', 'UDP', 'URI', 'URL', 'VLAN', 'VNC', 'VPN', 'VPS', 'VXLAN', 'WAF', 'WAN',
  'WLAN', 'XSS',
  // Software engineering, web, formats, and tooling
  'ACID', 'AJAX', 'API', 'AST', 'AVL', 'BOM', 'BSD', 'BSON', 'CJS', 'CLI', 'CMS', 'CQRS',
  'CRUD', 'CSR', 'CSS', 'CSV', 'DOM', 'DRM', 'ECMA', 'EJS', 'EOL', 'ESM', 'EXIF', 'FAQ',
  'GCC', 'GCP', 'GIF', 'GLSL', 'GNU', 'GPL', 'GUI', 'GUID', 'HEIC', 'HEIF', 'HLSL', 'HMR',
  'HTML', 'IDE', 'IEEE', 'IETF', 'IIFE', 'JDK', 'JDBC', 'JIT', 'JPEG', 'JPG', 'JRE', 'JSON',
  'JSONP', 'JSX', 'JVM', 'KVM', 'LFU', 'LLVM', 'LRU', 'LSM', 'LTS', 'LXC', 'MDN', 'MDX',
  'MIT', 'MVC', 'MVP', 'MVVM', 'NPM', 'ODBC', 'OLAP', 'OLTP', 'ORM', 'OSS', 'OTLP', 'PDF',
  'PHP', 'PNG', 'POSIX', 'PWA', 'REPL', 'REST', 'RSS', 'SDK', 'SCSS', 'SEO', 'SLA', 'SLI',
  'SLO', 'SOAP', 'SPA', 'SQL', 'SRE', 'SSG', 'SSR', 'SVG', 'SVN', 'TIFF', 'TOML', 'TSDB',
  'TSX', 'TTL', 'UMD', 'UNIX', 'UUID', 'VCS', 'WASM', 'WGSL', 'WSDL', 'WWW', 'XHTML', 'XML',
  'XSD', 'YAML',
]

export const CURATED_MIXED_CASE: readonly string[] = [
  'AIaaS', 'DDoS', 'DoS', 'DaaS', 'IaaS', 'IoT', 'LBaaS', 'LoRA', 'MLaaS', 'MoE',
  'NVMe', 'NoSQL', 'PCIe', 'PaaS', 'SaaS', 'SoC', 'eBPF', 'eSIM', 'gRPC', 'iOS',
  'tRPC', 'vLLM',
]

export const CURATED_ALPHANUMERIC: readonly string[] = [
  'B2B', 'B2C', 'C2C', 'ES6', 'IPv4', 'IPv6', 'K8s', 'MP3', 'MP4', 'O2O', 'P2P', 'POP3',
  'S3', 'W3C', 'X509',
]

// Deduplicate by case-folded key with mixed-case / alphanumeric preferred over all-caps duplicates (e.g. gRPC over GRPC).
const curatedMap = new Map<string, string>()
for (const list of [CURATED_UPPERCASE, CURATED_MIXED_CASE, CURATED_ALPHANUMERIC]) {
  for (const term of list) curatedMap.set(term.toLowerCase(), term)
}

export const CURATED_ACRONYMS: readonly string[] = [...curatedMap.values()]
  .sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase(), 'en'))
