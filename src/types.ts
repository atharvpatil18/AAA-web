/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Program {
  id: string;
  title: string;
  description: string;
  targetAge: string;
  benefits: string[];
  curriculum: string[];
  tagline: string;
  imageTheme: string; // Tailwind bg-gradient or color scheme
}

export interface Testimonial {
  id: string;
  author: string;
  role: string;
  content: string;
  rating: number;
  date?: string;
}

export interface Campaign {
  slug: string;
  title: string;
  subtitle: string;
  features: string[];
  ctaText: string;
  accentColor: string;
  gradient: string;
}

export interface LeadSubmission {
  parentName: string;
  childAge: string;
  program: string;
}

export type PracticeCategory = "abacus" | "vedic" | "mental";

export type AccessFeatureMode = "quiz" | "learn" | "both";
export type CourseType = "abacus" | "vedic" | "mental" | "both" | "all";

export interface LevelPermission {
  course: "abacus" | "vedic" | "mental" | "both" | "all";
  levels: string[]; // e.g. ["JR-1", "JR-2"] or ["ALL"]
  accessMode: AccessFeatureMode; // "quiz" | "learn" | "both"
}

export interface EnrolledSiblingSummary {
  studentUid: string;
  studentName: string;
  assignedLevels?: string[];
  enrolledAt?: string;
}

export interface ApprovedEmailRecord {
  email: string;
  studentName?: string;
  students?: EnrolledSiblingSummary[];
  isAdmin?: boolean;
  permissions: LevelPermission[];
  createdAt?: string;
}

export type QuestionCountChoice = 10 | 20 | 50 | 100 | 200;

export type PracticeMode =
  | "exam" // 4 Min Timed
  | "instant" // Instant Feedback
  | "speed-100-5m" // 100 Questions in 5 Mins
  | "speed-100-10m" // 100 Questions in 10 Mins
  | "speed-200-20m"; // 200 Questions in 20 Mins

export interface Question {
  id: number;
  numbers?: number[]; // For abacus vertical stack (e.g. [7, -6, 1, 5, -1, -5])
  rows?: number[]; // Optional alias for vertical stack used in dictation
  expression?: string; // For Vedic math or horizontal math (e.g. "97 x 95")
  prompt?: string; // Optional question prompt
  correctAnswer: number;
  explanation?: string;
  conceptTag?: string; // e.g. "Small Friends (+4 = +5 - 1)", "Nikhilam Sutra"
}

export interface QuestionSet {
  id: string;
  title: string;
  category: PracticeCategory;
  level: string; // e.g. "JR-1", "JR-2", "Level 1", "Level 2"
  topic: string; // e.g. "Direct Addition & Subtraction", "Small Friends", "Big Friends", "Mix Combo", "Complementary"
  description: string;
  questionCount: number;
  timeLimitSeconds: number; // Default 300s (5 mins)
  questions: Question[];
}

export interface UserAnswer {
  questionId: number;
  answer: string;
  isFlagged: boolean;
  isCorrect?: boolean;
}

export interface PracticeAttemptResult {
  setId: string;
  setTitle: string;
  category: PracticeCategory;
  level: string;
  mode: PracticeMode;
  totalQuestions: number;
  correctCount: number;
  wrongCount: number;
  unansweredCount: number;
  scorePercentage: number;
  timeTakenSeconds: number;
  completedAt: string;
  userAnswers: Record<number, UserAnswer>;
  questions: Question[];
}

export interface BlogPollOption {
  id: string;
  text: string;
  votes: number;
}

export interface BlogPoll {
  id: string;
  question: string;
  options: BlogPollOption[];
  totalVotes: number;
}

export interface BlogComment {
  id: string;
  author: string;
  role: "Parent" | "Student" | "Educator" | "Visitor";
  avatarBg: string;
  content: string;
  createdAt: string;
  likes: number;
}

export interface BlogReactions {
  insightful: number;
  mindBlowing: number;
  inspiring: number;
  helpful: number;
}

export interface BlogCollageImage {
  src: string;
  alt: string;
  caption?: string;
}

export interface BlogVideoEmbed {
  localVideoUrl?: string;
  driveFileId: string;
  driveViewUrl: string;
  title: string;
  subtitle?: string;
  posterUrl?: string;
  posterAlt?: string;
  collageImages?: BlogCollageImage[];
  transcript?: string;
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  author: {
    name: string;
    role: string;
    avatar: string;
  };
  category: string;
  coverImage: string;
  coverCollage?: BlogCollageImage[];
  readTime: string;
  publishedAt: string;
  tags: string[];
  featured?: boolean;
  videoEmbed?: BlogVideoEmbed;
  poll?: BlogPoll;
  reactions: BlogReactions;
  comments: BlogComment[];
}


