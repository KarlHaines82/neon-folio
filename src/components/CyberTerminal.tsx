import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  Terminal as TerminalIcon,
  Maximize2,
  Minimize2,
  RotateCcw,
  ShieldAlert,
  ChevronRight,
  X,
} from 'lucide-react';
import type { User, BlogPost, Service, Skill, Experience, GithubStats } from '../types';

type LineTone =
  | 'default'
  | 'green'
  | 'cyan'
  | 'pink'
  | 'yellow'
  | 'purple'
  | 'error'
  | 'muted';

interface TerminalLine {
  id: string;
  text: string;
  tone?: LineTone;
  isCommand?: boolean;
  promptLabel?: string;
}

type TerminalTheme = 'green' | 'cyan' | 'pink' | 'yellow' | 'purple';

interface CyberTerminalProps {
  skills: Skill[];
  services: Service[];
  posts: BlogPost[];
  experience: Experience[];
  githubStats: GithubStats | null;
  user: User | null;
  onNavigate: (sectionId: string) => void;
  onLogin: (provider: 'google' | 'github') => void;
  isExpanded: boolean;
  onToggleExpand: () => void;
  onCloseModal?: () => void;
}

const THEME_STYLES: Record<
  TerminalTheme,
  {
    accentText: string;
    border: string;
    glow: string;
    promptText: string;
    chipHover: string;
    matrixHex: string;
  }
> = {
  green: {
    accentText: 'text-cyber-green',
    border: 'border-cyber-green/35',
    glow: 'shadow-[0_0_35px_rgba(0,255,65,0.12)]',
    promptText: 'text-cyber-green',
    chipHover: 'hover:border-cyber-green hover:text-cyber-green',
    matrixHex: '#00ff41',
  },
  cyan: {
    accentText: 'text-cyber-cyan',
    border: 'border-cyber-cyan/35',
    glow: 'shadow-[0_0_35px_rgba(0,255,255,0.12)]',
    promptText: 'text-cyber-cyan',
    chipHover: 'hover:border-cyber-cyan hover:text-cyber-cyan',
    matrixHex: '#00ffff',
  },
  pink: {
    accentText: 'text-cyber-pink',
    border: 'border-cyber-pink/35',
    glow: 'shadow-[0_0_35px_rgba(255,0,255,0.12)]',
    promptText: 'text-cyber-pink',
    chipHover: 'hover:border-cyber-pink hover:text-cyber-pink',
    matrixHex: '#ff00ff',
  },
  yellow: {
    accentText: 'text-cyber-yellow',
    border: 'border-cyber-yellow/35',
    glow: 'shadow-[0_0_35px_rgba(255,255,0,0.12)]',
    promptText: 'text-cyber-yellow',
    chipHover: 'hover:border-cyber-yellow hover:text-cyber-yellow',
    matrixHex: '#ffff00',
  },
  purple: {
    accentText: 'text-cyber-purple',
    border: 'border-cyber-purple/35',
    glow: 'shadow-[0_0_35px_rgba(188,19,254,0.15)]',
    promptText: 'text-cyber-purple',
    chipHover: 'hover:border-cyber-purple hover:text-cyber-purple',
    matrixHex: '#bc13fe',
  },
};

const TONE_CLASS: Record<LineTone, string> = {
  default: 'text-gray-300',
  green: 'text-cyber-green',
  cyan: 'text-cyber-cyan',
  pink: 'text-cyber-pink',
  yellow: 'text-cyber-yellow',
  purple: 'text-cyber-purple',
  error: 'text-red-400',
  muted: 'text-gray-500',
};

const ALL_COMMANDS = [
  'help',
  'cd',
  'goto',
  'ls',
  'pwd',
  'cat',
  'skills',
  'github',
  'services',
  'experience',
  'resume',
  'posts',
  'read',
  'whoami',
  'contact',
  'hack',
  'scan',
  'decrypt',
  'trace',
  'matrix',
  'neofetch',
  'theme',
  'login',
  'echo',
  'clear',
];

const NAV_TARGETS: Record<string, { id: string; cwd: string; label: string }> = {
  '~': { id: 'top', cwd: '~', label: 'Hero Terminal' },
  home: { id: 'top', cwd: '~', label: 'Hero Terminal' },
  '..': { id: 'top', cwd: '~', label: 'Hero Terminal' },
  '/': { id: 'top', cwd: '~', label: 'Hero Terminal' },
  bio: { id: 'bio', cwd: '~/bio', label: 'The Entity (Bio)' },
  about: { id: 'bio', cwd: '~/bio', label: 'The Entity (Bio)' },
  skills: { id: 'skills', cwd: '~/skills', label: 'Arsenal (Skills & GitHub)' },
  arsenal: { id: 'skills', cwd: '~/skills', label: 'Arsenal (Skills & GitHub)' },
  services: { id: 'services', cwd: '~/services', label: 'Operations (Services)' },
  ops: { id: 'services', cwd: '~/services', label: 'Operations (Services)' },
  operations: { id: 'services', cwd: '~/services', label: 'Operations (Services)' },
  blog: { id: 'blog', cwd: '~/blog', label: 'Data Logs (Blog)' },
  logs: { id: 'blog', cwd: '~/blog', label: 'Data Logs (Blog)' },
  posts: { id: 'blog', cwd: '~/blog', label: 'Data Logs (Blog)' },
  contact: { id: 'contact', cwd: '~/contact', label: 'Uplink (Contact)' },
  uplink: { id: 'contact', cwd: '~/contact', label: 'Uplink (Contact)' },
};

const QUICK_COMMANDS = [
  'help',
  'skills',
  'cd blog',
  'hack mainframe',
  'scan',
  'decrypt',
  'matrix',
  'neofetch',
  'clear',
];

function makeId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function buildProgressBar(percent: number, width = 16) {
  const filled = Math.round((Math.min(100, Math.max(0, percent)) / 100) * width);
  return `[${'█'.repeat(filled)}${'░'.repeat(width - filled)}] ${String(percent).padStart(3, ' ')}%`;
}

const MatrixRain = ({
  color,
  onExit,
}: {
  color: string;
  onExit: () => void;
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      canvas.width = parent.clientWidth;
      canvas.height = parent.clientHeight;
    };

    resize();
    window.addEventListener('resize', resize);

    const chars =
      'ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜﾝ0123456789ABCDEF#$%*';
    const fontSize = 14;
    let columns = Math.max(1, Math.floor(canvas.width / fontSize));
    let drops = Array.from({ length: columns }, () => Math.floor(Math.random() * -20));

    const interval = window.setInterval(() => {
      const nextCols = Math.max(1, Math.floor(canvas.width / fontSize));
      if (nextCols !== columns) {
        columns = nextCols;
        drops = Array.from({ length: columns }, (_, i) => drops[i] ?? 1);
      }

      ctx.fillStyle = 'rgba(5, 7, 10, 0.14)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = color;
      ctx.font = `${fontSize}px "JetBrains Mono", monospace`;

      for (let i = 0; i < drops.length; i++) {
        const text = chars[Math.floor(Math.random() * chars.length)];
        const x = i * fontSize;
        const y = drops[i] * fontSize;
        ctx.fillText(text, x, y);

        if (y > canvas.height && Math.random() > 0.975) {
          drops[i] = 0;
        }
        drops[i]++;
      }
    }, 45);

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || (e.ctrlKey && e.key.toLowerCase() === 'c')) {
        e.preventDefault();
        onExit();
      }
    };
    window.addEventListener('keydown', handleKey);

    return () => {
      window.clearInterval(interval);
      window.removeEventListener('resize', resize);
      window.removeEventListener('keydown', handleKey);
    };
  }, [color, onExit]);

  return (
    <div className="relative w-full h-full min-h-[300px] bg-[#05070a] overflow-hidden">
      <canvas ref={canvasRef} className="block w-full h-full" />
      <div className="absolute inset-x-0 bottom-4 flex justify-center pointer-events-none">
        <button
          type="button"
          onClick={onExit}
          className="pointer-events-auto px-4 py-1.5 bg-black/85 border border-cyber-green/60 text-cyber-green text-xs font-mono uppercase tracking-wider hover:bg-cyber-green hover:text-black transition-colors cursor-pointer"
        >
          Exit Matrix [ESC / Enter]
        </button>
      </div>
    </div>
  );
};

export const CyberTerminal: React.FC<CyberTerminalProps> = ({
  skills,
  services,
  posts,
  experience,
  githubStats,
  user,
  onNavigate,
  onLogin,
  isExpanded,
  onToggleExpand,
  onCloseModal,
}) => {
  const [cwd, setCwd] = useState('~');
  const [theme, setTheme] = useState<TerminalTheme>('green');
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [historyIdx, setHistoryIdx] = useState<number>(-1);
  const [isBusy, setIsBusy] = useState(false);
  const [matrixActive, setMatrixActive] = useState(false);

  const [lines, setLines] = useState<TerminalLine[]>([
    { id: 'boot-1', text: 'NEON_OS KERNEL v4.2 // NEURAL_DECK_TTY1 INITIALIZED', tone: 'cyan' },
    {
      id: 'boot-2',
      text: 'Type "help" for commands, "skills" for tech stack, "cd blog" to jump, or "hack mainframe".',
      tone: 'muted',
    },
  ]);

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const timersRef = useRef<number[]>([]);

  const username = user?.username ? user.username.toLowerCase().replace(/\s+/g, '_') : 'guest';
  const promptPrefix = `${username}@neon-os:${cwd}$`;
  const activeTheme = THEME_STYLES[theme];

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((t) => window.clearTimeout(t));
    timersRef.current = [];
  }, []);

  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [lines, isBusy, matrixActive]);

  const appendLines = useCallback((entries: Array<Omit<TerminalLine, 'id'>>) => {
    setLines((prev) => [
      ...prev.slice(-180),
      ...entries.map((entry) => ({ ...entry, id: makeId() })),
    ]);
  }, []);

  const updateOrAppendLine = useCallback((id: string, text: string, tone: LineTone = 'green') => {
    setLines((prev) => {
      const idx = prev.findIndex((l) => l.id === id);
      if (idx === -1) {
        return [...prev.slice(-180), { id, text, tone }];
      }
      const next = [...prev];
      next[idx] = { ...next[idx], text, tone };
      return next;
    });
  }, []);

  const autocompleteSuggestion = useMemo(() => {
    const trimmed = input.trimStart();
    if (!trimmed) return '';
    const parts = trimmed.split(/\s+/);
    if (parts.length === 1) {
      const match = ALL_COMMANDS.find((c) => c.startsWith(parts[0].toLowerCase()) && c !== parts[0].toLowerCase());
      return match ? match.slice(parts[0].length) : '';
    }
    const cmd = parts[0].toLowerCase();
    const arg = parts[1].toLowerCase();
    if (cmd === 'cd' || cmd === 'goto' || cmd === 'nav') {
      const keys = ['bio', 'skills', 'services', 'blog', 'contact', 'home'];
      const match = keys.find((k) => k.startsWith(arg) && k !== arg);
      return match ? match.slice(arg.length) : '';
    }
    if (cmd === 'cat') {
      const files = ['bio.md', 'skills.json', 'services.cfg', 'experience.log', 'secret.enc'];
      const match = files.find((f) => f.startsWith(arg) && f !== arg);
      return match ? match.slice(arg.length) : '';
    }
    if (cmd === 'theme') {
      const themes = ['green', 'cyan', 'pink', 'yellow', 'purple'];
      const match = themes.find((t) => t.startsWith(arg) && t !== arg);
      return match ? match.slice(arg.length) : '';
    }
    return '';
  }, [input]);

  const abortRunningTask = useCallback(() => {
    if (matrixActive) {
      setMatrixActive(false);
      appendLines([{ text: '^C Matrix stream terminated.', tone: 'yellow' }]);
      return;
    }
    if (isBusy) {
      clearTimers();
      setIsBusy(false);
      appendLines([{ text: '^C Operation aborted by operator.', tone: 'yellow' }]);
    }
  }, [matrixActive, isBusy, clearTimers, appendLines]);

  const runAsyncSequence = useCallback(
    (steps: Array<{ delay: number; fn: () => void }>, onDone?: () => void) => {
      clearTimers();
      setIsBusy(true);
      const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      let totalDelay = 0;

      steps.forEach((step) => {
        totalDelay += reducedMotion ? Math.min(40, step.delay) : step.delay;
        const t = window.setTimeout(() => {
          step.fn();
        }, totalDelay);
        timersRef.current.push(t);
      });

      const endTimer = window.setTimeout(() => {
        setIsBusy(false);
        onDone?.();
      }, totalDelay + 40);
      timersRef.current.push(endTimer);
    },
    [clearTimers]
  );

  const executeCommand = useCallback(
    (rawInput: string) => {
      const trimmed = rawInput.trim();
      if (!trimmed) return;

      appendLines([
        {
          text: trimmed,
          isCommand: true,
          promptLabel: promptPrefix,
        },
      ]);

      setHistory((prev) => [trimmed, ...prev.filter((h) => h !== trimmed)].slice(0, 40));
      setHistoryIdx(-1);
      setInput('');

      const tokens = trimmed.split(/\s+/);
      const cmd = tokens[0].toLowerCase();
      const args = tokens.slice(1);
      const argStr = args.join(' ');

      switch (cmd) {
        case 'clear':
        case 'cls': {
          setLines([]);
          return;
        }

        case 'help':
        case '?': {
          appendLines([
            { text: 'AVAILABLE COMMANDS // NEON_OS SHELL', tone: 'cyan' },
            { text: '  Navigation:', tone: 'pink' },
            { text: '    cd <section>       Jump to bio | skills | services | blog | contact | home', tone: 'default' },
            { text: '    ls                 List virtual filesystem & portfolio modules', tone: 'default' },
            { text: '    cat <file>         Inspect bio.md, skills.json, services.cfg, secret.enc', tone: 'default' },
            { text: '    pwd                Print current virtual directory', tone: 'default' },
            { text: '  Portfolio Intel:', tone: 'pink' },
            { text: '    skills [filter]    Render tech stack proficiency meters', tone: 'default' },
            { text: '    github             Display GitHub repository & commit telemetry', tone: 'default' },
            { text: '    services           List engineering operations & pricing', tone: 'default' },
            { text: '    posts / read <id>  Browse or read blog data logs', tone: 'default' },
            { text: '    resume [--dl]      Inspect work history or download PDF resume', tone: 'default' },
            { text: '    whoami             Show active session & operator privileges', tone: 'default' },
            { text: '  Cyber Ops:', tone: 'yellow' },
            { text: '    hack [target]      Execute multi-stage intrusion sequence', tone: 'default' },
            { text: '    scan               Run port & service sweep on portfolio edge', tone: 'default' },
            { text: '    decrypt [cipher]   Crack encrypted vault cipher', tone: 'default' },
            { text: '    trace              Trace packet hops across orbital relays', tone: 'default' },
            { text: '    matrix             Engage digital rain visualizer (ESC to exit)', tone: 'default' },
            { text: '    neofetch           Display system profile & ASCII emblem', tone: 'default' },
            { text: '    theme <color>      Switch phosphor: green | cyan | pink | yellow | purple', tone: 'default' },
            { text: '    clear              Purge terminal buffer (Ctrl+L)', tone: 'muted' },
          ]);
          return;
        }

        case 'pwd': {
          appendLines([{ text: cwd === '~' ? '/home/neon_dev' : `/home/neon_dev/${cwd.replace('~/', '')}`, tone: 'cyan' }]);
          return;
        }

        case 'ls': {
          appendLines([
            { text: 'drwxr-xr-x  bio/            The Entity & Core Directives', tone: 'cyan' },
            { text: 'drwxr-xr-x  skills/         Arsenal & GitHub Telemetry', tone: 'cyan' },
            { text: 'drwxr-xr-x  services/       Operations & Pricing Tiers', tone: 'cyan' },
            { text: 'drwxr-xr-x  blog/           Encrypted Data Logs & RSS', tone: 'cyan' },
            { text: 'drwxr-xr-x  contact/        Direct Uplink Channel', tone: 'cyan' },
            { text: '-rw-r--r--  bio.md          Architect narrative profile', tone: 'default' },
            { text: '-rw-r--r--  skills.json     Loaded skill matrix', tone: 'default' },
            { text: '-rw-r--r--  services.cfg    Service engagement specs', tone: 'default' },
            { text: '-rw-r--r--  experience.log  Career timeline archive', tone: 'default' },
            { text: '-r--r--r--  resume.pdf      Downloadable dossier', tone: 'green' },
            { text: '-rw-------  secret.enc      [ENCRYPTED VAULT]', tone: 'yellow' },
          ]);
          return;
        }

        case 'cd':
        case 'goto':
        case 'nav': {
          const targetKey = (args[0] || '~').toLowerCase().replace(/^#/, '').replace(/\/$/, '');
          const dest = NAV_TARGETS[targetKey];
          if (!dest) {
            appendLines([
              {
                text: `cd: '${args[0]}' not found. Try: bio, skills, services, blog, contact, home`,
                tone: 'error',
              },
            ]);
            return;
          }
          setCwd(dest.cwd);
          onNavigate(dest.id);
          appendLines([
            { text: `Routing viewport -> ${dest.label} (#${dest.id})`, tone: 'green' },
          ]);
          return;
        }

        case 'cat': {
          const file = (args[0] || '').toLowerCase();
          if (!file) {
            appendLines([{ text: 'Usage: cat <filename> (e.g. cat bio.md)', tone: 'yellow' }]);
            return;
          }
          if (file === 'bio.md') {
            appendLines([
              { text: '# NARRATIVE_ARCHIVE // NEON DEV', tone: 'pink' },
              { text: 'Role: Senior Systems Architect & Full-Stack Engineer', tone: 'default' },
              { text: 'Focus: High-performance distributed systems, WebGL/React UX, security hardening.', tone: 'default' },
              { text: 'Location: Neo-Tokyo, Sector 7 (Remote Enabled)', tone: 'cyan' },
            ]);
          } else if (file === 'skills.json') {
            appendLines([
              {
                text: JSON.stringify(
                  skills.map((s) => ({ name: s.name, level: s.level, category: s.category })),
                  null,
                  2
                ),
                tone: 'green',
              },
            ]);
          } else if (file === 'services.cfg') {
            if (services.length === 0) {
              appendLines([{ text: 'No services currently mounted.', tone: 'muted' }]);
            } else {
              appendLines(
                services.map((svc) => ({
                  text: `[${svc.id}] ${svc.name} — ${svc.pricing}`,
                  tone: 'yellow' as LineTone,
                }))
              );
            }
          } else if (file === 'experience.log') {
            if (experience.length === 0) {
              appendLines([{ text: 'No experience records loaded.', tone: 'muted' }]);
            } else {
              appendLines(
                experience.map((exp) => ({
                  text: `${exp.duration} | ${exp.position} @ ${exp.company} — ${exp.description}`,
                  tone: 'cyan' as LineTone,
                }))
              );
            }
          } else if (file === 'secret.enc') {
            appendLines([
              { text: '0x7F9A 0xC41E 0x99B2 [AES-256-GCM LOCKED]', tone: 'yellow' },
              { text: 'Hint: Execute "decrypt" to crack cipher payload.', tone: 'muted' },
            ]);
          } else if (file === 'resume.pdf') {
            appendLines([{ text: 'Binary PDF stream. Run "resume --dl" to download.', tone: 'cyan' }]);
          } else {
            appendLines([{ text: `cat: ${file}: No such file in virtual deck`, tone: 'error' }]);
          }
          return;
        }

        case 'skills':
        case 'arsenal': {
          const filter = argStr.toLowerCase();
          const filtered = filter
            ? skills.filter(
                (s) =>
                  s.category.toLowerCase().includes(filter) ||
                  s.name.toLowerCase().includes(filter)
              )
            : skills;

          if (filtered.length === 0) {
            appendLines([{ text: `No skills matching "${argStr}".`, tone: 'yellow' }]);
            return;
          }

          appendLines([
            { text: `ARSENAL TELEMETRY (${filtered.length} modules loaded)`, tone: 'pink' },
            ...filtered.map((s) => ({
              text: `${s.name.padEnd(14, ' ')} ${buildProgressBar(s.level)}  [${s.category}]`,
              tone: 'green' as LineTone,
            })),
          ]);
          return;
        }

        case 'github':
        case 'stats': {
          if (!githubStats) {
            appendLines([{ text: 'GitHub telemetry offline.', tone: 'error' }]);
            return;
          }
          appendLines([
            { text: 'GITHUB METRICS // UPLINK_VERIFIED', tone: 'yellow' },
            { text: `  Repositories  : ${githubStats.repos}`, tone: 'default' },
            { text: `  Contributions : ${githubStats.contributions} (12mo)`, tone: 'green' },
            { text: `  Active Streak : ${githubStats.streak} days`, tone: 'cyan' },
            { text: `  Top Languages : ${githubStats.languages.join(' · ')}`, tone: 'pink' },
          ]);
          return;
        }

        case 'services': {
          if (services.length === 0) {
            appendLines([{ text: 'No services registered.', tone: 'muted' }]);
            return;
          }
          appendLines([
            { text: 'AVAILABLE OPERATIONS // HIREABLE MODULES', tone: 'yellow' },
            ...services.flatMap((s) => [
              { text: `> ${s.name} (${s.pricing})`, tone: 'cyan' as LineTone },
              { text: `  ${s.description}`, tone: 'default' as LineTone },
            ]),
          ]);
          return;
        }

        case 'experience':
        case 'resume': {
          if (args.includes('--dl') || args.includes('download')) {
            const link = document.createElement('a');
            link.href = '/resume.pdf';
            link.download = 'Neon_Dev_Resume.pdf';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            appendLines([{ text: 'Initiating encrypted transfer: Neon_Dev_Resume.pdf', tone: 'green' }]);
            return;
          }

          appendLines([
            { text: 'CAREER DOSSIER // EXPERIENCE LOG', tone: 'cyan' },
            ...experience.flatMap((e) => [
              { text: `[${e.duration}] ${e.position} @ ${e.company}`, tone: 'pink' as LineTone },
              { text: `  ${e.description}`, tone: 'default' as LineTone },
            ]),
            { text: 'Tip: Run "resume --dl" to download PDF dossier.', tone: 'muted' },
          ]);
          return;
        }

        case 'posts':
        case 'logs': {
          if (posts.length === 0) {
            appendLines([{ text: 'No blog logs indexed.', tone: 'muted' }]);
            return;
          }
          appendLines([
            { text: `DATA LOGS (${posts.length} entries)`, tone: 'purple' },
            ...posts.map((p) => ({
              text: `[${p.id}] ${p.slug} — ${p.title} (${p.category})`,
              tone: 'default' as LineTone,
            })),
            { text: 'Tip: Run "read <slug>" to stream an entry.', tone: 'muted' },
          ]);
          return;
        }

        case 'read': {
          const query = argStr.toLowerCase();
          if (!query) {
            appendLines([{ text: 'Usage: read <slug-or-id>', tone: 'yellow' }]);
            return;
          }
          const post = posts.find(
            (p) => p.slug.toLowerCase() === query || String(p.id) === query
          );
          if (!post) {
            appendLines([{ text: `Log "${argStr}" not found. Run "posts" to list slugs.`, tone: 'error' }]);
            return;
          }
          appendLines([
            { text: `=== ${post.title} ===`, tone: 'purple' },
            { text: `Category: ${post.category} · Tags: ${post.tags}`, tone: 'cyan' },
            ...post.content.split('\n').map((line) => ({
              text: line || ' ',
              tone: 'default' as LineTone,
            })),
          ]);
          return;
        }

        case 'whoami': {
          if (user) {
            appendLines([
              { text: `Operator : ${user.username}`, tone: 'pink' },
              { text: `Privilege: ${user.isAdmin ? 'ROOT_ADMIN' : 'VERIFIED_RUNNER'}`, tone: 'green' },
              { text: `Session  : OAuth Authenticated`, tone: 'cyan' },
            ]);
          } else {
            appendLines([
              { text: 'Operator : guest (unauthenticated)', tone: 'yellow' },
              { text: 'Privilege: READ_ONLY // CYBER_SANDBOX', tone: 'default' },
              { text: 'Tip: Run "login github" or "login google" to authenticate.', tone: 'muted' },
            ]);
          }
          return;
        }

        case 'login': {
          const provider = (args[0] || 'github').toLowerCase();
          if (provider !== 'github' && provider !== 'google') {
            appendLines([{ text: 'Supported OAuth uplinks: github, google', tone: 'error' }]);
            return;
          }
          appendLines([{ text: `Opening ${provider.toUpperCase()} OAuth handshake...`, tone: 'cyan' }]);
          onLogin(provider);
          return;
        }

        case 'contact':
        case 'ping': {
          if (cmd === 'contact') {
            setCwd('~/contact');
            onNavigate('contact');
            appendLines([{ text: 'Opening Uplink channel (#contact)...', tone: 'green' }]);
            return;
          }
          const pingId = makeId();
          runAsyncSequence([
            {
              delay: 80,
              fn: () =>
                appendLines([{ text: 'PING uplink.neon-portfolio.dev (10.77.0.42): 56 data bytes', tone: 'cyan' }]),
            },
            {
              delay: 220,
              fn: () =>
                appendLines([{ text: '64 bytes from 10.77.0.42: icmp_seq=1 ttl=64 time=11.4 ms', tone: 'green' }]),
            },
            {
              delay: 220,
              fn: () =>
                appendLines([{ text: '64 bytes from 10.77.0.42: icmp_seq=2 ttl=64 time=9.8 ms', tone: 'green' }]),
            },
            {
              delay: 220,
              fn: () =>
                updateOrAppendLine(pingId, '--- 10.77.0.42 ping statistics: 0% packet loss, avg 10.6ms ---', 'yellow'),
            },
          ]);
          return;
        }

        case 'hack': {
          const target = argStr || 'arasaka-mainframe-07';
          const progressId = makeId();
          runAsyncSequence([
            {
              delay: 120,
              fn: () =>
                appendLines([
                  { text: `[INIT] Locking onto target: ${target}`, tone: 'cyan' },
                  { text: '[01/04] Bypassing orbital ICE perimeter...', tone: 'default' },
                ]),
            },
            {
              delay: 350,
              fn: () =>
                appendLines([
                  { text: '[02/04] Spoofing MAC address & injecting zero-day probe on :443...', tone: 'pink' },
                ]),
            },
            {
              delay: 260,
              fn: () => updateOrAppendLine(progressId, `[03/04] Cracking RSA-4096 ${buildProgressBar(25)}`, 'yellow'),
            },
            {
              delay: 260,
              fn: () => updateOrAppendLine(progressId, `[03/04] Cracking RSA-4096 ${buildProgressBar(58)}`, 'yellow'),
            },
            {
              delay: 260,
              fn: () => updateOrAppendLine(progressId, `[03/04] Cracking RSA-4096 ${buildProgressBar(89)}`, 'yellow'),
            },
            {
              delay: 240,
              fn: () => updateOrAppendLine(progressId, `[03/04] Cracking RSA-4096 ${buildProgressBar(100)}`, 'green'),
            },
            {
              delay: 220,
              fn: () =>
                appendLines([
                  { text: '[04/04] PRIVILEGE ESCALATION COMPLETE — ROOT SHELL OPEN', tone: 'green' },
                  { text: '  ┌──────────────────────────────────────────┐', tone: 'green' },
                  { text: `  │ ACCESS GRANTED :: ${target.slice(0, 22).padEnd(22, ' ')} │`, tone: 'green' },
                  { text: '  │ LOOT: Try "decrypt" for vault key        │', tone: 'cyan' },
                  { text: '  └──────────────────────────────────────────┘', tone: 'green' },
                ]),
            },
          ]);
          return;
        }

        case 'scan':
        case 'nmap': {
          runAsyncSequence([
            {
              delay: 100,
              fn: () => appendLines([{ text: 'Starting CyberNmap 7.99 sweep against localhost:3000...', tone: 'cyan' }]),
            },
            {
              delay: 250,
              fn: () => appendLines([{ text: 'PORT      STATE     SERVICE         LATENCY', tone: 'muted' }]),
            },
            {
              delay: 180,
              fn: () => appendLines([{ text: '22/tcp    filtered  neural-ssh      1.2ms', tone: 'yellow' }]),
            },
            {
              delay: 180,
              fn: () => appendLines([{ text: '443/tcp   open      tls-quantum     4.8ms', tone: 'green' }]),
            },
            {
              delay: 180,
              fn: () => appendLines([{ text: '3000/tcp  open      express-api     0.9ms', tone: 'green' }]),
            },
            {
              delay: 180,
              fn: () => appendLines([{ text: '8080/tcp  stealth   sqlite-vault    2.1ms', tone: 'pink' }]),
            },
            {
              delay: 160,
              fn: () => appendLines([{ text: 'Sweep complete: 4 endpoints fingerprinted, 0 anomalies detected.', tone: 'cyan' }]),
            },
          ]);
          return;
        }

        case 'decrypt': {
          const cipherId = makeId();
          const finalPayload = 'VAULT_KEY: NEON-2026-ARCHITECT // STATUS: UNLOCKED';
          const scramble = (lockedCount: number) => {
            const hex = '0123456789ABCDEF#$@%';
            return finalPayload
              .split('')
              .map((ch, idx) =>
                idx < lockedCount || ch === ' '
                  ? ch
                  : hex[Math.floor(Math.random() * hex.length)]
              )
              .join('');
          };

          runAsyncSequence([
            {
              delay: 80,
              fn: () => appendLines([{ text: `Decrypting ${argStr || 'secret.enc'} [AES-256-GCM]...`, tone: 'purple' }]),
            },
            { delay: 140, fn: () => updateOrAppendLine(cipherId, scramble(6), 'yellow') },
            { delay: 140, fn: () => updateOrAppendLine(cipherId, scramble(16), 'yellow') },
            { delay: 140, fn: () => updateOrAppendLine(cipherId, scramble(28), 'yellow') },
            { delay: 140, fn: () => updateOrAppendLine(cipherId, scramble(40), 'cyan') },
            { delay: 160, fn: () => updateOrAppendLine(cipherId, finalPayload, 'green') },
            {
              delay: 120,
              fn: () =>
                appendLines([
                  { text: 'Easter Egg Unlocked: Mention NEON-2026-ARCHITECT in Contact Uplink!', tone: 'pink' },
                ]),
            },
          ]);
          return;
        }

        case 'trace': {
          const hops = [
            '1  192.168.0.1     deck-gateway.local       1.1 ms',
            '2  10.42.8.19      neo-tokyo-sector7.net    8.4 ms',
            '3  172.16.99.2     seoul-backbone-ix.kr    19.7 ms',
            '4  198.51.100.88   low-orbit-sat-04.space  34.2 ms',
            '5  203.0.113.7     neon-portfolio.edge     14.0 ms',
          ];
          runAsyncSequence([
            {
              delay: 100,
              fn: () => appendLines([{ text: 'traceroute to neon-portfolio.edge, 5 hops max', tone: 'cyan' }]),
            },
            ...hops.map((hop) => ({
              delay: 240,
              fn: () => appendLines([{ text: hop, tone: 'green' as LineTone }]),
            })),
          ]);
          return;
        }

        case 'matrix': {
          setMatrixActive(true);
          return;
        }

        case 'neofetch': {
          appendLines([
            { text: '   ╔════════════╗   operator@neon-os', tone: 'green' },
            { text: '   ║  /\\    /\\  ║   ----------------', tone: 'green' },
            { text: '   ║  \\/    \\/  ║   OS: NeonOS 2026.12 Cyberdeck', tone: 'cyan' },
            { text: '   ║    ====    ║   Kernel: React 19 + Express + SQLite', tone: 'cyan' },
            { text: `   ║  NEON_DEV  ║   Skills: ${skills.length} loaded · Logs: ${posts.length}`, tone: 'pink' },
            { text: `   ╚════════════╝   Theme: ${theme.toUpperCase()} · Shell: cyber-sh`, tone: 'yellow' },
          ]);
          return;
        }

        case 'theme': {
          const next = (args[0] || '').toLowerCase() as TerminalTheme;
          if (!['green', 'cyan', 'pink', 'yellow', 'purple'].includes(next)) {
            appendLines([{ text: 'Available themes: green, cyan, pink, yellow, purple', tone: 'yellow' }]);
            return;
          }
          setTheme(next);
          appendLines([{ text: `Terminal phosphor switched to ${next.toUpperCase()}.`, tone: next }]);
          return;
        }

        case 'sudo': {
          appendLines([
            { text: `[sudo] password for ${username}: ********`, tone: 'muted' },
            { text: 'Nice try, runner. This incident has been logged by Blackwall ICE.', tone: 'error' },
          ]);
          return;
        }

        case 'echo': {
          appendLines([{ text: argStr, tone: 'default' }]);
          return;
        }

        case 'date': {
          appendLines([{ text: new Date().toString(), tone: 'cyan' }]);
          return;
        }

        default: {
          appendLines([
            {
              text: `cyber-sh: command not found: '${cmd}'. Type "help" for available commands.`,
              tone: 'error',
            },
          ]);
        }
      }
    },
    [
      appendLines,
      promptPrefix,
      cwd,
      onNavigate,
      skills,
      services,
      experience,
      githubStats,
      posts,
      user,
      onLogin,
      runAsyncSequence,
      updateOrAppendLine,
      theme,
      username,
    ]
  );

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.ctrlKey && e.key.toLowerCase() === 'c') {
      e.preventDefault();
      abortRunningTask();
      return;
    }

    if (e.ctrlKey && e.key.toLowerCase() === 'l') {
      e.preventDefault();
      setLines([]);
      return;
    }

    if (e.key === 'Tab') {
      e.preventDefault();
      if (autocompleteSuggestion) {
        setInput((prev) => prev + autocompleteSuggestion);
      }
      return;
    }

    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (history.length === 0) return;
      const nextIdx = Math.min(history.length - 1, historyIdx + 1);
      setHistoryIdx(nextIdx);
      setInput(history[nextIdx]);
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIdx <= 0) {
        setHistoryIdx(-1);
        setInput('');
      } else {
        const nextIdx = historyIdx - 1;
        setHistoryIdx(nextIdx);
        setInput(history[nextIdx]);
      }
      return;
    }

    if (e.key === 'Enter') {
      e.preventDefault();
      if (isBusy) return;
      executeCommand(input);
    }
  };

  return (
    <div
      className={`flex flex-col rounded-2xl bg-[#070a0f]/92 backdrop-blur-2xl border ${activeTheme.border} ${activeTheme.glow} overflow-hidden transition-colors duration-200 ${
        isExpanded ? 'h-[82vh] max-h-[820px] w-full' : 'h-[430px] sm:h-[460px] w-full'
      }`}
      onClick={() => inputRef.current?.focus()}
    >
      {/* Terminal Window Bar */}
      <div className="flex items-center justify-between px-4 py-3 bg-white/[0.03] border-b border-white/10 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <TerminalIcon size={16} className={`${activeTheme.accentText} shrink-0`} />
          <span className="text-xs font-mono font-bold tracking-wider text-gray-200 truncate">
            NEURAL_DECK // {cwd}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {isBusy && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                abortRunningTask();
              }}
              className="px-2 py-1 text-[11px] font-mono text-amber-300 border border-amber-400/40 rounded hover:bg-amber-400/15 transition-colors flex items-center gap-1 cursor-pointer"
              title="Abort running task (Ctrl+C)"
            >
              <ShieldAlert size={12} /> Abort
            </button>
          )}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setLines([]);
              setMatrixActive(false);
            }}
            className="p-1.5 text-gray-400 hover:text-white rounded hover:bg-white/5 transition-colors cursor-pointer"
            title="Clear Terminal (Ctrl+L)"
            aria-label="Clear Terminal"
          >
            <RotateCcw size={14} />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleExpand();
            }}
            className="p-1.5 text-gray-400 hover:text-cyber-cyan rounded hover:bg-white/5 transition-colors cursor-pointer"
            title={isExpanded ? 'Collapse Terminal' : 'Expand Terminal'}
            aria-label={isExpanded ? 'Collapse Terminal' : 'Expand Terminal'}
          >
            {isExpanded ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
          </button>
          {onCloseModal && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onCloseModal();
              }}
              className="p-1.5 text-gray-400 hover:text-red-400 rounded hover:bg-white/5 transition-colors cursor-pointer"
              title="Close Overlay"
              aria-label="Close Terminal Overlay"
            >
              <X size={14} />
            </button>
          )}
        </div>
      </div>

      {/* Terminal Output Viewport */}
      {matrixActive ? (
        <div className="flex-1 min-h-0">
          <MatrixRain
            color={activeTheme.matrixHex}
            onExit={() => {
              setMatrixActive(false);
              appendLines([{ text: 'Matrix stream disengaged.', tone: 'cyan' }]);
              window.setTimeout(() => inputRef.current?.focus(), 40);
            }}
          />
        </div>
      ) : (
        <div
          ref={scrollRef}
          className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-5 font-mono text-xs sm:text-[13px] leading-relaxed space-y-1.5 cyber-scrollbar cursor-text"
        >
          {lines.map((line) => (
            <div key={line.id} className="whitespace-pre-wrap break-words tabular-nums">
              {line.isCommand ? (
                <div className="flex flex-wrap items-baseline gap-2">
                  <span className={`${activeTheme.promptText} font-semibold shrink-0`}>
                    {line.promptLabel}
                  </span>
                  <span className="text-white">{line.text}</span>
                </div>
              ) : (
                <div className={TONE_CLASS[line.tone || 'default']}>{line.text}</div>
              )}
            </div>
          ))}

          {/* Active Input Line */}
          <div className="flex items-center gap-2 pt-1">
            <span className={`${activeTheme.promptText} font-semibold shrink-0 select-none`}>
              {promptPrefix}
            </span>
            <div className="relative flex-1 min-w-0 flex items-center">
              <input
                ref={inputRef}
                type="text"
                value={input}
                disabled={isBusy}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={isBusy ? 'Executing sequence...' : 'Type a command (try "help")'}
                aria-label="Terminal command input"
                spellCheck={false}
                autoComplete="off"
                autoCapitalize="off"
                className="w-full bg-transparent text-white placeholder:text-gray-600 focus:outline-none font-mono text-xs sm:text-[13px]"
              />
              {autocompleteSuggestion && input && !isBusy && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute left-0 top-0 font-mono text-xs sm:text-[13px] text-gray-600 whitespace-pre"
                >
                  <span className="opacity-0">{input}</span>
                  <span>{autocompleteSuggestion}</span>
                </span>
              )}
            </div>
            <button
              type="button"
              disabled={isBusy || !input.trim()}
              onClick={() => executeCommand(input)}
              className="p-1 text-gray-400 hover:text-cyber-green disabled:opacity-30 transition-colors cursor-pointer"
              aria-label="Run command"
              title="Execute command (Enter)"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}

      {/* Quick Command Bar */}
      <div className="px-3 py-2.5 bg-white/[0.02] border-t border-white/10 flex items-center gap-2 overflow-x-auto cyber-scrollbar shrink-0">
        <span className="text-[11px] font-mono text-gray-500 whitespace-nowrap shrink-0 pr-1">
          Quick Run:
        </span>
        {QUICK_COMMANDS.map((cmd) => (
          <button
            key={cmd}
            type="button"
            disabled={isBusy}
            onClick={(e) => {
              e.stopPropagation();
              if (matrixActive) setMatrixActive(false);
              executeCommand(cmd);
              inputRef.current?.focus();
            }}
            className={`px-2.5 py-1 text-[11px] font-mono text-gray-300 bg-white/[0.04] border border-white/10 rounded whitespace-nowrap shrink-0 transition-colors cursor-pointer disabled:opacity-40 ${activeTheme.chipHover}`}
          >
            {cmd}
          </button>
        ))}
      </div>
    </div>
  );
};
