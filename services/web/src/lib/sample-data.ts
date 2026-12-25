export type CourseSummary = {
  id: string;
  title: string;
  slug: string;
  code?: string;
  department?: string;
  description: string | null;
  thumbnailUrl?: string | null;
  status: "draft" | "published" | "archived";
  publishedAt?: string | null;
  level?: string;
  lessonsCount?: number;
  duration?: string;
};

export type ProblemSummary = {
  id: string;
  lessonId?: string;
  lessonTitle?: string | null;
  courseTitle?: string | null;
  slug?: string;
  title: string;
  courseCode?: string;
  description: string;
  type: "debugging" | "feature" | "testing" | "code_review" | "project_task";
  difficulty: "beginner" | "intermediate" | "advanced";
  language?: "javascript" | "typescript";
  starterCode?: unknown;
  testConfig?: unknown;
  acceptanceCriteria?: string[];
};
