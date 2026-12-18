export interface User {
  id: string;
  username: string;
  email?: string;
  avatar_url: string;
  role: string;
  isAdmin?: boolean;
}

export interface BlogPost {
  id: number;
  title: string;
  slug: string;
  content: string;
  excerpt: string;
  featured_image?: string;
  category: string;
  tags: string;
  created_at: string;
}

export interface Service {
  id: string;
  name: string;
  description: string;
  pricing: string;
  image: string;
}

export interface Skill {
  id: number;
  name: string;
  level: number;
  category: string;
}

export interface Experience {
  id: number;
  company: string;
  position: string;
  duration: string;
  description: string;
}

export interface GithubStats {
  repos: number;
  contributions: number;
  languages: string[];
  streak: number;
}
