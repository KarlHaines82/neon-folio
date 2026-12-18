import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Terminal,
  Briefcase,
  Mail,
  Github,
  ExternalLink,
  Globe,
  MessageSquare,
  Download,
  Menu,
  X,
  LogOut,
  CheckCircle2,
  Send,
} from 'lucide-react';
import Markdown from 'react-markdown';
import { CyberTerminal } from './components/CyberTerminal';
import type { User, BlogPost, Service, Skill, Experience, GithubStats } from './types';

// --- Deterministic Contribution Bars ---
const CONTRIBUTION_BARS = [35, 62, 48, 88, 72, 24, 94, 58, 81, 43, 67, 92, 54, 77, 85, 39, 64, 96, 51, 79];

// --- Components ---

const Navbar = ({
  user,
  onLogin,
  onOpenTerminal,
}: {
  user: User | null;
  onLogin: (provider: 'google' | 'github') => void;
  onOpenTerminal: () => void;
}) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <nav className="fixed top-0 left-0 w-full z-50 bg-cyber-black/40 backdrop-blur-xl border-b border-white/10 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 h-20 flex items-center justify-between relative z-10">
        <a
          href="#top"
          className="flex items-center gap-2 text-cyber-pink font-bold text-2xl tracking-tighter whitespace-nowrap shrink-0"
        >
          <Terminal size={28} />
          <span className="glitch-text">NEON_PORTFOLIO</span>
        </a>

        <div className="hidden md:flex items-center gap-5">
          {['Bio', 'Skills', 'Services', 'Blog', 'Contact'].map((item) => (
            <a
              key={item}
              href={`#${item.toLowerCase()}`}
              className="cyber-nav-link whitespace-nowrap shrink-0"
            >
              {item}
            </a>
          ))}
          <button
            type="button"
            onClick={onOpenTerminal}
            className="px-3 py-1 border border-cyber-cyan/40 text-cyber-cyan uppercase font-bold text-sm hover:bg-cyber-cyan/10 hover:border-cyber-cyan transition-all flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            title="Open Fullscreen Terminal (Ctrl+`)"
          >
            <Terminal size={14} /> Deck
          </button>
          {user ? (
            <div className="flex items-center gap-3 border-l border-white/10 pl-5 shrink-0">
              <img
                src={user.avatar_url}
                alt={user.username}
                referrerPolicy="no-referrer"
                className="w-10 h-10 rounded-full border-2 border-cyber-pink"
              />
              <span className="text-sm font-bold text-cyber-pink uppercase">{user.username}</span>
              <button
                type="button"
                onClick={() => fetch('/api/logout').then(() => window.location.reload())}
                className="text-gray-500 hover:text-red-500 transition-colors cursor-pointer"
                aria-label="Log out"
              >
                <LogOut size={20} />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-4 shrink-0">
              <button
                type="button"
                onClick={() => onLogin('github')}
                className="cyber-nav-link flex items-center gap-2 whitespace-nowrap cursor-pointer"
              >
                <Github size={16} /> LOGIN
              </button>
            </div>
          )}
        </div>

        <button
          type="button"
          className="md:hidden text-cyber-pink cursor-pointer"
          onClick={() => setIsOpen(!isOpen)}
          aria-label="Toggle Menu"
        >
          {isOpen ? <X size={32} /> : <Menu size={32} />}
        </button>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="md:hidden bg-cyber-black/95 backdrop-blur-2xl border-b border-white/10 p-6 flex flex-col gap-4 relative z-50"
          >
            {['Bio', 'Skills', 'Services', 'Blog', 'Contact'].map((item) => (
              <a
                key={item}
                href={`#${item.toLowerCase()}`}
                onClick={() => setIsOpen(false)}
                className="cyber-nav-link text-center py-3"
              >
                {item}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                onOpenTerminal();
              }}
              className="cyber-nav-link text-center py-3 cursor-pointer"
            >
              Open Terminal Deck
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

const Section = ({
  id,
  title,
  children,
  className = '',
}: {
  id: string;
  title: string;
  children: React.ReactNode;
  className?: string;
}) => (
  <section id={id} className={`py-24 px-4 relative scroll-mt-20 ${className}`}>
    <div className="max-w-7xl mx-auto relative z-10">
      <div className="flex items-center gap-4 mb-12">
        <h2 className="text-4xl md:text-6xl text-cyber-cyan">{title}</h2>
        <div className="h-px flex-grow bg-cyber-cyan/20" />
        <span className="text-xs text-cyber-cyan/50 font-mono">SEC_{id.toUpperCase()}</span>
      </div>
      <div className="cyber-glass p-8 md:p-12 rounded-2xl border border-white/5">{children}</div>
    </div>
  </section>
);

const SkillCard = ({ skill }: { skill: Skill }) => (
  <div className="cyber-border-pink p-6 bg-cyber-pink/5 group hover:bg-cyber-pink/10 transition-all">
    <div className="flex justify-between items-end mb-4">
      <span className="text-xl font-bold text-white group-hover:text-cyber-pink transition-colors">
        {skill.name}
      </span>
      <span className="text-cyber-pink text-xs tabular-nums">{skill.level}%</span>
    </div>
    <div className="h-1 w-full bg-gray-800 overflow-hidden">
      <motion.div
        initial={{ width: 0 }}
        whileInView={{ width: `${skill.level}%` }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
        className="h-full bg-cyber-pink shadow-[0_0_10px_rgba(255,0,255,0.8)]"
      />
    </div>
    <span className="mt-2 block text-[10px] uppercase text-cyber-pink/60 tracking-widest">
      {skill.category}
    </span>
  </div>
);

const ServiceCard = ({
  service,
  onRequestIntel,
}: {
  service: Service;
  onRequestIntel: (service: Service) => void;
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div className="cyber-border-yellow overflow-hidden group bg-cyber-yellow/5 flex flex-col">
      <div className="relative h-48 overflow-hidden bg-gradient-to-br from-cyber-yellow/15 via-cyber-black to-cyber-purple/20">
        {!imgFailed && service.image ? (
          <img
            src={service.image}
            alt={service.name}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500 scale-110 group-hover:scale-100"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center">
            <Briefcase size={32} className="text-cyber-yellow/70 mb-2" />
            <span className="text-xs font-mono text-cyber-yellow/80 uppercase tracking-widest">
              {service.name}
            </span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-cyber-black to-transparent" />
        <div className="absolute bottom-4 left-4">
          <span className="bg-cyber-yellow text-black px-2 py-0.5 text-[10px] font-bold uppercase">
            {service.pricing}
          </span>
        </div>
      </div>
      <div className="p-6 flex-1 flex flex-col justify-between">
        <div>
          <h3 className="text-xl mb-2 text-white group-hover:text-cyber-yellow transition-colors">
            {service.name}
          </h3>
          <p className="text-sm text-gray-400 leading-relaxed">{service.description}</p>
        </div>
        <button
          type="button"
          onClick={() => onRequestIntel(service)}
          className="mt-6 text-cyber-yellow text-xs uppercase tracking-widest flex items-center gap-2 hover:gap-4 transition-all cursor-pointer"
        >
          Request Intel <ExternalLink size={14} />
        </button>
      </div>
    </div>
  );
};

const BlogPostCard = ({
  post,
  onSelect,
}: {
  post: BlogPost;
  onSelect: (post: BlogPost) => void;
}) => (
  <motion.div
    whileHover={{ x: 10 }}
    onClick={() => onSelect(post)}
    role="button"
    tabIndex={0}
    onKeyDown={(e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onSelect(post);
      }
    }}
    className="relative border-b border-white/10 py-8 group cursor-pointer overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyber-purple"
  >
    {/* Animated Background Gradient */}
    <div className="absolute inset-0 bg-gradient-to-r from-cyber-purple/0 via-cyber-purple/5 to-cyber-purple/0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-in-out" />

    <div className="relative flex flex-col md:flex-row gap-6 z-10">
      <div className="md:w-1/4">
        <span className="text-xs text-cyber-purple/60 font-mono group-hover:text-cyber-purple transition-colors tabular-nums">
          {new Date(post.created_at).toLocaleDateString()} · {post.category}
        </span>
        <div className="mt-3 flex flex-wrap gap-2 text-[11px] text-cyber-purple/60 group-hover:text-cyber-purple transition-colors">
          {post.tags
            .split(',')
            .map((t) => t.trim())
            .filter(Boolean)
            .map((tag, idx) => (
              <span key={tag}>
                {idx > 0 && <span className="mr-2 text-gray-600">/</span>}#{tag}
              </span>
            ))}
        </div>
      </div>
      <div className="md:w-3/4">
        <h3 className="text-2xl mb-3 text-white group-hover:text-cyber-purple group-hover:neon-glow-purple-strong transition-all duration-300 uppercase tracking-tighter">
          {post.title}
        </h3>
        <p className="text-gray-400 text-sm line-clamp-2 mb-6 group-hover:text-gray-200 group-hover:neon-glow-purple transition-all duration-300 leading-relaxed">
          {post.excerpt}
        </p>
        <div className="flex items-center gap-4 text-[10px] uppercase tracking-[0.2em] text-cyber-purple/70 group-hover:text-cyber-purple transition-all">
          <span className="font-bold">Access_Data_Stream</span>
          <div className="h-[1px] w-12 bg-cyber-purple/30 group-hover:w-24 group-hover:bg-cyber-purple transition-all duration-500" />
          <ExternalLink
            size={12}
            className="opacity-0 group-hover:opacity-100 -translate-x-4 group-hover:translate-x-0 transition-all"
          />
        </div>
      </div>
    </div>
  </motion.div>
);

// --- Main App ---

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [experience, setExperience] = useState<Experience[]>([]);
  const [githubStats, setGithubStats] = useState<GithubStats | null>(null);

  const [terminalModalOpen, setTerminalModalOpen] = useState(false);
  const [showFloatingDock, setShowFloatingDock] = useState(false);
  const [bioImgFailed, setBioImgFailed] = useState(false);

  // Blog Post Detail Modal State
  const [selectedPost, setSelectedPost] = useState<(BlogPost & { comments?: any[] }) | null>(null);
  const [commentText, setCommentText] = useState('');
  const [commentSubmitting, setCommentSubmitting] = useState(false);

  // Contact Form State
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [contactSent, setContactSent] = useState(false);

  useEffect(() => {
    fetch('/api/me').then((res) => res.json()).then(setUser).catch(() => {});
    fetch('/api/posts').then((res) => res.json()).then(setPosts).catch(() => {});
    fetch('/api/services').then((res) => res.json()).then(setServices).catch(() => {});
    fetch('/api/skills').then((res) => res.json()).then(setSkills).catch(() => {});
    fetch('/api/experience').then((res) => res.json()).then(setExperience).catch(() => {});

    setGithubStats({
      repos: 42,
      contributions: 1337,
      languages: ['TypeScript', 'Rust', 'Go', 'Python'],
      streak: 15,
    });
  }, []);

  // Keyboard shortcut Ctrl+` to toggle fullscreen terminal overlay
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.key === '`') {
        e.preventDefault();
        setTerminalModalOpen((prev) => !prev);
      }
      if (e.key === 'Escape' && selectedPost) {
        setSelectedPost(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedPost]);

  // Show floating terminal dock button once scrolled past hero
  useEffect(() => {
    const onScroll = () => {
      setShowFloatingDock(window.scrollY > 420);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLogin = useCallback((provider: 'google' | 'github') => {
    const width = 600;
    const height = 700;
    const left = (window.innerWidth - width) / 2;
    const top = (window.innerHeight - height) / 2;
    window.open(
      `/auth/${provider}`,
      'oauth_popup',
      `width=${width},height=${height},left=${left},top=${top}`
    );
  }, []);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.data?.type === 'OAUTH_AUTH_SUCCESS') {
        fetch('/api/me').then((res) => res.json()).then(setUser).catch(() => {});
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  const handleTerminalNavigate = useCallback((sectionId: string) => {
    if (sectionId === 'top') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const openPostDetail = useCallback(async (post: BlogPost) => {
    try {
      const res = await fetch(`/api/posts/${post.slug}`);
      if (res.ok) {
        const fullPost = await res.json();
        setSelectedPost(fullPost);
        return;
      }
    } catch {
      // Fallback to local post data
    }
    setSelectedPost({ ...post, comments: [] });
  }, []);

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPost || !commentText.trim() || !user) return;
    setCommentSubmitting(true);
    try {
      const res = await fetch(`/api/posts/${selectedPost.slug}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: commentText.trim() }),
      });
      if (res.ok) {
        setCommentText('');
        await openPostDetail(selectedPost);
      }
    } finally {
      setCommentSubmitting(false);
    }
  };

  const handleRequestService = useCallback((service: Service) => {
    setContactMessage(`Requesting technical intel on: ${service.name} (${service.pricing}).`);
    const el = document.getElementById('contact');
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName.trim() || !contactEmail.trim() || !contactMessage.trim()) return;
    setContactSent(true);
    setContactName('');
    setContactEmail('');
    setContactMessage('');
    window.setTimeout(() => setContactSent(false), 5000);
  };

  const schemaData = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: 'Neon Dev',
    jobTitle: 'Senior Systems Architect',
    url: window.location.origin,
    sameAs: ['https://github.com/neon_dev', 'https://twitter.com/neon_dev'],
  };

  return (
    <div id="top" className="min-h-screen">
      <script type="application/ld+json">{JSON.stringify(schemaData)}</script>

      {/* Configuration Notice (only when logged out) */}
      {!user && (
        <div className="fixed bottom-4 right-4 z-40 max-w-xs hidden sm:block">
          <div className="cyber-border bg-cyber-black/90 p-3.5 text-[10px] text-cyber-yellow uppercase tracking-widest">
            <div className="flex items-center gap-2 mb-1.5">
              <Terminal size={13} /> SYSTEM_NOTICE
            </div>
            OAuth credentials optional. Configure secrets in AI Studio to enable social login.
          </div>
        </div>
      )}

      {/* Floating Terminal Re-open Dock when scrolled */}
      <AnimatePresence>
        {showFloatingDock && !terminalModalOpen && (
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            onClick={() => setTerminalModalOpen(true)}
            className="fixed bottom-4 left-4 z-40 px-4 py-2.5 bg-cyber-black/90 backdrop-blur-xl border border-cyber-green/50 text-cyber-green font-mono text-xs uppercase tracking-wider shadow-[0_0_20px_rgba(0,255,65,0.25)] hover:bg-cyber-green hover:text-black transition-all flex items-center gap-2 cursor-pointer"
          >
            <Terminal size={15} /> Terminal Deck
          </motion.button>
        )}
      </AnimatePresence>

      <Navbar
        user={user}
        onLogin={handleLogin}
        onOpenTerminal={() => setTerminalModalOpen(true)}
      />

      {/* Hero Section with Interactive Cyber Terminal */}
      <section className="min-h-screen flex items-center pt-28 pb-16 px-4 max-w-7xl mx-auto relative">
        <div className="w-full grid lg:grid-cols-12 gap-8 items-center">
          {/* Left Hero Column */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-6 z-10 cyber-glass p-8 sm:p-10 rounded-3xl border border-white/10"
          >
            <span className="text-cyber-pink font-mono mb-4 block tracking-[0.35em] text-xs sm:text-sm">
              SYSTEM_ONLINE // ARCHITECT_PROFILE
            </span>
            <h1 className="text-5xl sm:text-6xl xl:text-7xl mb-6 leading-[0.95] text-cyber-cyan">
              I BUILD <br />
              <span className="text-cyber-pink">DIGITAL</span> <br />
              FRONTIERS
            </h1>
            <p className="max-w-xl text-gray-300 text-base sm:text-lg mb-8 leading-relaxed">
              Senior Systems Architect &amp; Full-Stack Engineer crafting high-throughput distributed
              backends and futuristic web interfaces. Use the command deck to navigate or run live ops.
            </p>
            <div className="flex flex-wrap items-center gap-5">
              <a
                href="/resume.pdf"
                download="Neon_Dev_Resume.pdf"
                className="cyber-button-pink flex items-center gap-2 text-sm"
              >
                Download Resume <Download size={16} />
              </a>
              <a
                href="#services"
                className="text-cyber-cyan uppercase tracking-widest text-xs sm:text-sm flex items-center gap-2 hover:gap-4 transition-all"
              >
                View Services <Briefcase size={16} />
              </a>
            </div>
          </motion.div>

          {/* Right Hero Column: Interactive Cyberpunk Terminal Widget */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="lg:col-span-6 z-10"
          >
            <CyberTerminal
              skills={skills}
              services={services}
              posts={posts}
              experience={experience}
              githubStats={githubStats}
              user={user}
              onNavigate={handleTerminalNavigate}
              onLogin={handleLogin}
              isExpanded={false}
              onToggleExpand={() => setTerminalModalOpen(true)}
            />
          </motion.div>
        </div>
      </section>

      {/* Bio Section */}
      <Section id="bio" title="The_Entity">
        <div className="grid md:grid-cols-2 gap-16 items-center">
          <div className="relative">
            <div className="cyber-border p-2 bg-cyber-black/60">
              {!bioImgFailed ? (
                <img
                  src="https://picsum.photos/seed/hacker/800/1000"
                  alt="Senior Systems Architect Portrait"
                  referrerPolicy="no-referrer"
                  onError={() => setBioImgFailed(true)}
                  className="w-full grayscale hover:grayscale-0 transition-all duration-700 aspect-[4/5] object-cover"
                />
              ) : (
                <div className="w-full aspect-[4/5] bg-gradient-to-br from-cyber-green/10 via-cyber-black to-cyber-pink/15 flex flex-col items-center justify-center p-8 text-center">
                  <Terminal size={64} className="text-cyber-green mb-4" />
                  <span className="font-mono text-sm text-cyber-cyan uppercase tracking-widest">
                    NEON_DEV // ARCHITECT
                  </span>
                </div>
              )}
            </div>
            <div className="absolute -bottom-6 -right-6 w-32 h-32 cyber-border bg-cyber-black flex items-center justify-center p-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-cyber-green tabular-nums">10+</div>
                <div className="text-[10px] uppercase text-gray-500">Years_XP</div>
              </div>
            </div>
          </div>
          <div>
            <h3 className="text-3xl mb-6 text-cyber-pink">NARRATIVE_ARCHIVE</h3>
            <p className="text-gray-300 leading-relaxed mb-8">
              Born in the silicon valleys of the old world, I&apos;ve spent the last decade
              navigating the complex architectures of the modern web. My mission is to bridge the
              gap between human intuition and machine precision.
            </p>
            <div className="grid grid-cols-2 gap-8">
              <div>
                <h4 className="text-sm mb-4 text-cyber-yellow">CORE_DIRECTIVES</h4>
                <ul className="text-xs space-y-2 text-gray-400 uppercase tracking-wider">
                  <li>Performance Optimization</li>
                  <li>Scalable Architecture</li>
                  <li>Security Hardening</li>
                  <li>UX Immersion</li>
                </ul>
              </div>
              <div>
                <h4 className="text-sm mb-4 text-cyber-yellow">CURRENT_LOCATION</h4>
                <p className="text-xs text-gray-400 uppercase tracking-wider">
                  Neo-Tokyo, Sector 7 <br /> (Remote Enabled)
                </p>
              </div>
            </div>
          </div>
        </div>
      </Section>

      {/* Skills & GitHub Section */}
      <Section id="skills" title="Arsenal">
        <div className="grid lg:grid-cols-3 gap-12">
          <div className="lg:col-span-2 grid md:grid-cols-2 gap-6">
            {skills.map((skill) => (
              <SkillCard key={skill.id} skill={skill} />
            ))}
          </div>
          <div className="cyber-border-yellow p-8 bg-cyber-yellow/5">
            <h3 className="text-xl mb-6 flex items-center gap-2 text-cyber-yellow">
              <Github size={20} /> GITHUB_METRICS
            </h3>
            {githubStats && (
              <div className="space-y-8">
                <div className="flex justify-between items-center border-b border-cyber-yellow/10 pb-4">
                  <span className="text-xs text-gray-400 uppercase">Repositories</span>
                  <span className="text-2xl font-bold text-cyber-yellow tabular-nums">
                    {githubStats.repos}
                  </span>
                </div>
                <div className="flex justify-between items-center border-b border-cyber-yellow/10 pb-4">
                  <span className="text-xs text-gray-400 uppercase">Contributions</span>
                  <span className="text-2xl font-bold text-cyber-yellow tabular-nums">
                    {githubStats.contributions}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-gray-400 uppercase block mb-4">Top_Languages</span>
                  <div className="flex flex-wrap gap-2 text-xs text-cyber-yellow font-mono">
                    {githubStats.languages.map((lang, idx) => (
                      <span key={lang}>
                        {idx > 0 && <span className="mr-2 text-gray-600">·</span>}
                        {lang}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="pt-4">
                  <div className="h-24 w-full bg-cyber-yellow/5 border border-cyber-yellow/10 flex items-end gap-1 p-2">
                    {CONTRIBUTION_BARS.map((heightPct, i) => (
                      <div
                        key={i}
                        className="flex-grow bg-cyber-yellow/40 hover:bg-cyber-yellow transition-colors"
                        style={{ height: `${heightPct}%` }}
                      />
                    ))}
                  </div>
                  <span className="text-[10px] text-gray-500 uppercase mt-2 block">
                    12-Month Activity Profile
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </Section>

      {/* Services Section */}
      <Section id="services" title="Operations">
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {services.map((service) => (
            <ServiceCard
              key={service.id}
              service={service}
              onRequestIntel={handleRequestService}
            />
          ))}
        </div>
      </Section>

      {/* Blog Section */}
      <Section id="blog" title="Data_Logs">
        <div className="max-w-4xl">
          {posts.map((post) => (
            <BlogPostCard key={post.id} post={post} onSelect={openPostDetail} />
          ))}
          <a
            href="/rss.xml"
            target="_blank"
            rel="noreferrer"
            className="mt-12 cyber-button inline-flex items-center justify-center w-full md:w-auto text-sm"
          >
            Subscribe RSS Feed
          </a>
        </div>
      </Section>

      {/* Contact Section */}
      <Section id="contact" title="Uplink">
        <div className="grid md:grid-cols-2 gap-16">
          <div>
            <h3 className="text-3xl mb-6 text-cyber-pink">ESTABLISH_CONNECTION</h3>
            <p className="text-gray-300 mb-10">
              Have a project that requires high-level technical intervention? Send an encrypted
              message through the terminal.
            </p>
            <div className="space-y-6">
              <div className="flex items-center gap-4 group">
                <div className="w-12 h-12 cyber-border-pink flex items-center justify-center text-cyber-pink group-hover:bg-cyber-pink group-hover:text-white transition-all">
                  <Mail size={20} />
                </div>
                <div>
                  <div className="text-[10px] text-gray-500 uppercase">Email</div>
                  <div className="text-white">kmhnashville@gmail.com</div>
                </div>
              </div>
              <div className="flex items-center gap-4 group">
                <div className="w-12 h-12 cyber-border-yellow flex items-center justify-center text-cyber-yellow group-hover:bg-cyber-yellow group-hover:text-black transition-all">
                  <Globe size={20} />
                </div>
                <div>
                  <div className="text-[10px] text-gray-500 uppercase">Network</div>
                  <div className="text-white">github.com/neon_dev</div>
                </div>
              </div>
            </div>
          </div>

          <form onSubmit={handleContactSubmit} className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label htmlFor="contact-name" className="text-[10px] uppercase text-cyber-green">
                  Identity
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  className="w-full bg-cyber-green/5 border border-cyber-green/20 p-3 text-white focus:border-cyber-green outline-none transition-all"
                  placeholder="Your Name"
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="contact-email" className="text-[10px] uppercase text-cyber-green">
                  Uplink_Address
                </label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  className="w-full bg-cyber-green/5 border border-cyber-green/20 p-3 text-white focus:border-cyber-green outline-none transition-all"
                  placeholder="email@domain.com"
                />
              </div>
            </div>
            <div className="space-y-2">
              <label htmlFor="contact-msg" className="text-[10px] uppercase text-cyber-green">
                Payload
              </label>
              <textarea
                id="contact-msg"
                rows={5}
                required
                value={contactMessage}
                onChange={(e) => setContactMessage(e.target.value)}
                className="w-full bg-cyber-green/5 border border-cyber-green/20 p-3 text-white focus:border-cyber-green outline-none transition-all"
                placeholder="Describe your project or inquiry..."
              />
            </div>
            <button type="submit" className="cyber-button w-full cursor-pointer">
              Send Message
            </button>
            {contactSent && (
              <div className="flex items-center gap-2 text-xs text-cyber-green font-mono pt-1">
                <CheckCircle2 size={15} /> Transmission received. Uplink queued for response.
              </div>
            )}
          </form>
        </div>
      </Section>

      {/* Footer */}
      <footer className="py-12 border-t border-cyber-green/10 text-center">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="text-[10px] text-gray-500 uppercase tracking-[0.3em]">
            © 2026 NEON_PORTFOLIO // ALL_RIGHTS_RESERVED
          </div>
          <div className="flex gap-6">
            <a href="#skills" aria-label="GitHub Metrics" className="text-gray-500 hover:text-cyber-green">
              <Github size={18} />
            </a>
            <a href="#contact" aria-label="Contact Email" className="text-gray-500 hover:text-cyber-green">
              <Mail size={18} />
            </a>
            <a href="/rss.xml" aria-label="RSS Feed" className="text-gray-500 hover:text-cyber-green">
              <Globe size={18} />
            </a>
          </div>
        </div>
      </footer>

      {/* Expanded Fullscreen Terminal Modal */}
      <AnimatePresence>
        {terminalModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[90] bg-black/80 backdrop-blur-md flex items-center justify-center p-4 sm:p-8"
            onClick={() => setTerminalModalOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="w-full max-w-5xl"
              onClick={(e) => e.stopPropagation()}
            >
              <CyberTerminal
                skills={skills}
                services={services}
                posts={posts}
                experience={experience}
                githubStats={githubStats}
                user={user}
                onNavigate={(id) => {
                  setTerminalModalOpen(false);
                  handleTerminalNavigate(id);
                }}
                onLogin={handleLogin}
                isExpanded={true}
                onToggleExpand={() => setTerminalModalOpen(false)}
                onCloseModal={() => setTerminalModalOpen(false)}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Blog Post Reader & Comments Modal */}
      <AnimatePresence>
        {selectedPost && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[95] bg-black/85 backdrop-blur-md flex items-center justify-center p-4 sm:p-8"
            onClick={() => setSelectedPost(null)}
          >
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 20, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-3xl max-h-[85vh] overflow-y-auto cyber-scrollbar bg-[#080b10] border border-cyber-purple/40 rounded-2xl p-6 sm:p-8 shadow-2xl"
            >
              <div className="flex items-start justify-between gap-4 mb-6">
                <div>
                  <div className="text-xs font-mono text-cyber-purple mb-2">
                    {new Date(selectedPost.created_at).toLocaleDateString()} · {selectedPost.category}
                  </div>
                  <h2 className="text-2xl sm:text-3xl text-white">{selectedPost.title}</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedPost(null)}
                  className="p-2 text-gray-400 hover:text-white cursor-pointer"
                  aria-label="Close post"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="prose prose-invert prose-sm max-w-none text-gray-300 leading-relaxed mb-8 border-b border-white/10 pb-8">
                <Markdown>{selectedPost.content}</Markdown>
              </div>

              <div>
                <h3 className="text-sm font-mono text-cyber-cyan flex items-center gap-2 mb-4">
                  <MessageSquare size={16} /> Comments ({selectedPost.comments?.length || 0})
                </h3>
                {user ? (
                  <form onSubmit={handleCommentSubmit} className="flex gap-3 mb-6">
                    <input
                      type="text"
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                      placeholder="Write a comment..."
                      className="flex-1 bg-white/5 border border-white/15 px-3 py-2 text-sm text-white focus:border-cyber-cyan outline-none"
                    />
                    <button
                      type="submit"
                      disabled={commentSubmitting || !commentText.trim()}
                      className="px-4 py-2 bg-cyber-cyan text-black font-bold text-xs uppercase flex items-center gap-1.5 disabled:opacity-40 cursor-pointer"
                    >
                      <Send size={14} /> Post
                    </button>
                  </form>
                ) : (
                  <div className="mb-6 text-xs text-gray-400 flex flex-wrap items-center gap-3">
                    <span>Sign in to leave a comment:</span>
                    <button
                      type="button"
                      onClick={() => handleLogin('github')}
                      className="text-cyber-cyan hover:underline cursor-pointer"
                    >
                      GitHub Login
                    </button>
                    <button
                      type="button"
                      onClick={() => handleLogin('google')}
                      className="text-cyber-pink hover:underline cursor-pointer"
                    >
                      Google Login
                    </button>
                  </div>
                )}

                <div className="space-y-4">
                  {selectedPost.comments && selectedPost.comments.length > 0 ? (
                    selectedPost.comments.map((c: any) => (
                      <div key={c.id} className="p-3 bg-white/[0.03] border border-white/10 rounded-lg">
                        <div className="flex items-center gap-2 mb-1.5">
                          {c.avatar_url && (
                            <img
                              src={c.avatar_url}
                              alt={c.username}
                              referrerPolicy="no-referrer"
                              className="w-5 h-5 rounded-full"
                            />
                          )}
                          <span className="text-xs font-bold text-cyber-pink">{c.username}</span>
                          <span className="text-[10px] text-gray-500">
                            {new Date(c.created_at).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="text-sm text-gray-300">{c.content}</p>
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-gray-500">No comments yet.</p>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
