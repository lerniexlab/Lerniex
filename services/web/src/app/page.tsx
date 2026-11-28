import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Braces,
  ChartNoAxesColumnIncreasing,
  Check,
  ChevronRight,
  CirclePlay,
  Code2,
  GraduationCap,
  Layers3,
  ListChecks,
  PanelsTopLeft,
  Puzzle,
  Sparkles,
  Terminal,
  UsersRound,
} from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";

export const metadata = {
  title: "Lerniex — Learn. Practice. Build. Grow.",
  description:
    "Learn programming, practice in a coding workspace, solve problems, and track your progress in one connected learning environment.",
};

const ecosystem = [
  { icon: BookOpen, title: "Structured learning", detail: "Follow lessons in a clear sequence." },
  { icon: Code2, title: "Practical coding", detail: "Turn concepts into working code." },
  { icon: Puzzle, title: "Problem solving", detail: "Practice breaking down challenges." },
  { icon: ListChecks, title: "Assessments", detail: "Check what you understand." },
  { icon: ChartNoAxesColumnIncreasing, title: "Skill development", detail: "Build ability one step at a time." },
  { icon: Layers3, title: "Progress tracking", detail: "See your learning journey." },
];

const journey = [
  { number: "01", title: "Learn", detail: "Understand a concept with structured lessons." },
  { number: "02", title: "Practice", detail: "Try it yourself in a coding workspace." },
  { number: "03", title: "Test", detail: "Check your understanding with problems and assessments." },
  { number: "04", title: "Build", detail: "Put your knowledge to work in practical projects." },
  { number: "05", title: "Improve", detail: "Review feedback and keep developing your skills." },
];

const languages = ["C", "C++", "Python", "Java", "JavaScript", "TypeScript", "Rust", "Go", "SQL", "JSON"];

function Brand() {
  return (
    <Link aria-label="Lerniex home" className="flex shrink-0 items-center gap-2.5" href="/">
      <Image
        alt=""
        className="h-9 w-9 rounded-md"
        height={192}
        priority
        src="/lernix/android-chrome-192x192.png"
        width={192}
      />
      <span className="text-base font-semibold tracking-tight">Lerniex</span>
    </Link>
  );
}

function SectionHeading({
  eyebrow,
  title,
  description,
  centered = false,
}: {
  eyebrow: string;
  title: string;
  description: string;
  centered?: boolean;
}) {
  return (
    <div className={`max-w-2xl ${centered ? "mx-auto text-center" : ""}`}>
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">{eyebrow}</p>
      <h2 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h2>
      <p className="mt-4 leading-7 text-muted-foreground">{description}</p>
    </div>
  );
}

function CodePreview() {
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-[#111318] text-zinc-100 shadow-2xl shadow-black/20">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-[#ff6058]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#ffbd2e]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
          <span className="ml-3 text-xs text-zinc-400">hello-world.py</span>
        </div>
        <span className="rounded-md border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] text-zinc-300">
          Python
        </span>
      </div>
      <div className="grid md:grid-cols-[1fr_0.72fr]">
        <div className="min-h-56 border-b border-white/10 p-5 font-mono text-[13px] leading-7 md:border-b-0 md:border-r">
          <div className="flex">
            <span className="mr-5 select-none text-zinc-600">1</span>
            <span>
              <span className="text-[#c792ea]">def</span>{" "}
              <span className="text-[#82aaff]">greet</span>(name):
            </span>
          </div>
          <div className="flex">
            <span className="mr-5 select-none text-zinc-600">2</span>
            <span className="pl-5">
              <span className="text-[#c792ea]">return</span>{" "}
              <span className="text-[#c3e88d]">f&quot;Keep building, {"{name}"}!&quot;</span>
            </span>
          </div>
          <div className="flex">
            <span className="mr-5 select-none text-zinc-600">3</span>
            <span />
          </div>
          <div className="flex">
            <span className="mr-5 select-none text-zinc-600">4</span>
            <span>
              <span className="text-[#82aaff]">print</span>(greet(
              <span className="text-[#c3e88d]">&quot;Lerniex&quot;</span>))
            </span>
          </div>
          <div className="mt-5 flex items-center gap-2 border-t border-white/10 pt-4 text-[11px] text-zinc-500">
            <Braces aria-hidden="true" className="h-3.5 w-3.5" />
            Example editor preview
          </div>
        </div>
        <div className="bg-white/[0.025] p-5">
          <div className="flex items-center gap-2 text-xs font-medium text-zinc-300">
            <Terminal aria-hidden="true" className="h-3.5 w-3.5 text-[#82aaff]" />
            Output preview
          </div>
          <div className="mt-4 rounded-lg border border-white/10 bg-black/20 p-3 font-mono text-xs leading-6 text-zinc-400">
            <p className="text-zinc-500">$ python hello-world.py</p>
            <p className="mt-2 text-[#c3e88d]">Keep building, Lerniex!</p>
          </div>
          <p className="mt-4 flex items-start gap-2 text-xs leading-5 text-zinc-500">
            <Check aria-hidden="true" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
            Write code, inspect output, and learn from each iteration.
          </p>
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <main className="overflow-hidden bg-background text-foreground">
      <header className="relative z-10 border-b border-border/70">
        <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-6 px-5 sm:px-8">
          <Brand />
          <nav aria-label="Main navigation" className="hidden items-center gap-7 md:flex">
            <Link className="text-sm text-muted-foreground transition-colors hover:text-foreground" href="/explore">
              Explore
            </Link>
            <Link className="text-sm text-muted-foreground transition-colors hover:text-foreground" href="/courses">
              Courses
            </Link>
            <Link className="text-sm text-muted-foreground transition-colors hover:text-foreground" href="/problems">
              Problems
            </Link>
            <Link className="text-sm text-muted-foreground transition-colors hover:text-foreground" href="/about">
              About
            </Link>
          </nav>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link
              className="hidden text-sm font-medium text-muted-foreground transition-colors hover:text-foreground sm:inline-flex"
              href="/login"
            >
              Sign in
            </Link>
            <Link
              className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground shadow-sm shadow-primary/10 transition-all hover:-translate-y-0.5 hover:opacity-95 hover:shadow-md hover:shadow-primary/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              href="/register"
            >
              Get started <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </header>

      <section className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 pb-20 pt-16 sm:px-8 sm:pb-24 sm:pt-24 lg:grid-cols-[0.92fr_1.08fr] lg:gap-16 lg:py-28">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-48 top-0 h-[460px] w-[460px] rounded-full bg-primary/[0.055] blur-3xl"
        />
        <div className="relative">
          <div className="mb-6 inline-flex items-center gap-2 rounded-md border border-primary/20 bg-primary/[0.06] px-3 py-1.5 text-xs font-medium text-primary">
            <Sparkles aria-hidden="true" className="h-3.5 w-3.5 text-primary" />
            An interactive programming learning platform
          </div>
          <h1 className="max-w-2xl text-5xl font-semibold leading-[1.08] tracking-[-0.045em] sm:text-6xl lg:text-[4.25rem]">
            Go beyond learning.
            <span className="mt-1 block text-muted-foreground">Start building.</span>
          </h1>
          <p className="mt-6 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
            Learn programming, solve real problems, write and run code, and develop practical skills
            in one connected learning environment.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground shadow-sm shadow-primary/10 transition-all hover:-translate-y-0.5 hover:shadow-md hover:shadow-primary/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              href="/explore"
            >
              Start learning <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
            <Link
              className="inline-flex h-11 items-center justify-center gap-2 rounded-md border border-border bg-surface px-5 text-sm font-medium transition-all hover:border-primary/30 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              href="#platform"
            >
              Explore the platform <ChevronRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-8 flex items-center gap-2 text-xs text-muted-foreground">
            <span className="h-px w-8 bg-border" />
            Learn. Practice. Build. Grow.
          </div>
        </div>
        <div className="relative min-w-0">
          <div
            aria-hidden="true"
            className="absolute -inset-5 rounded-2xl border border-primary/10 bg-primary/[0.025]"
          />
          <div className="relative">
            <CodePreview />
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 px-1 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-2">
                <CirclePlay aria-hidden="true" className="h-4 w-4 text-primary" />
                A glimpse of learning by doing
              </span>
              <span>Concepts meet practice</span>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-border bg-muted/40">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-16 sm:px-8 lg:grid-cols-[0.85fr_1.15fr] lg:items-center lg:py-20">
          <SectionHeading
            eyebrow="A more connected way"
            title="Less tool-hopping. More learning."
            description="Programming practice often means jumping between lessons, editors, problem sites, and progress trackers. Lerniex brings those learning steps into one connected environment."
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-border bg-background p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                A fragmented workflow
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-2 text-xs">
                {["Lessons", "Code editor", "Problems", "Assessments", "Progress"].map((item, index) => (
                  <span className="contents" key={item}>
                    <span className="rounded-md border border-border bg-surface px-2.5 py-2 text-muted-foreground">
                      {item}
                    </span>
                    {index < 4 ? (
                      <ArrowRight aria-hidden="true" className="h-3.5 w-3.5 text-muted-foreground/60" />
                    ) : null}
                  </span>
                ))}
              </div>
              <p className="mt-5 text-xs text-muted-foreground">Separate places. Disconnected context.</p>
            </div>
            <div className="rounded-xl border border-primary/25 bg-primary/[0.045] p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                The Lerniex approach
              </p>
              <div className="mt-5 rounded-lg border border-border bg-background p-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary/10 text-primary">
                    <PanelsTopLeft aria-hidden="true" className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">One learning journey</p>
                    <p className="mt-1 text-xs text-muted-foreground">Learn through connected practice</p>
                  </div>
                </div>
                <div className="mt-4 h-px bg-border" />
                <p className="mt-3 text-xs leading-5 text-muted-foreground">
                  Lessons, coding, challenges, assessment, and progress—working together.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24" id="platform">
        <SectionHeading
          centered
          eyebrow="One learning ecosystem"
          title="Every step supports the next."
          description="Move from understanding a concept to applying it, checking your knowledge, and seeing where to grow."
        />
        <div className="relative mt-14">
          <div
            aria-hidden="true"
            className="absolute left-[8.33%] right-[8.33%] top-8 hidden h-px bg-border lg:block"
          />
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-6 lg:gap-4">
            {ecosystem.map(({ icon: Icon, title, detail }, index) => (
              <div className="relative" key={title}>
                <div className="relative z-[1] flex h-16 w-16 items-center justify-center rounded-xl border border-border bg-background text-primary">
                  <Icon aria-hidden="true" className="h-6 w-6" strokeWidth={1.7} />
                </div>
                <p className="mt-5 text-sm font-semibold">{title}</p>
                <p className="mt-2 max-w-[190px] text-sm leading-6 text-muted-foreground">{detail}</p>
                {index < ecosystem.length - 1 ? (
                  <ArrowRight
                    aria-hidden="true"
                    className="absolute right-2 top-6 hidden h-4 w-4 text-muted-foreground/60 lg:block"
                  />
                ) : null}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-border bg-[#101411] text-zinc-100">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 sm:px-8 sm:py-24 lg:grid-cols-[0.82fr_1.18fr]">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-green-300">
              Learn by doing
            </p>
            <h2 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
              From a lesson to your own code.
            </h2>
            <p className="mt-4 leading-7 text-zinc-400">
              Learning sticks when you put ideas into practice. Explore language concepts, work
              through coding problems, and use feedback to understand what to improve.
            </p>
            <div className="mt-7 space-y-3">
              {[
                "Practice across a range of programming languages",
                "Work through code examples and problem-solving tasks",
                "Review output, results, and feedback as you learn",
              ].map((item) => (
                <p className="flex items-start gap-3 text-sm leading-6 text-zinc-300" key={item}>
                  <Check aria-hidden="true" className="mt-1 h-4 w-4 shrink-0 text-emerald-400" />
                  {item}
                </p>
              ))}
            </div>
            <div className="mt-8 flex flex-wrap gap-2" aria-label="Programming languages">
              {languages.map((language) => (
                <span
                  className="rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-1.5 font-mono text-[11px] text-zinc-300"
                  key={language}
                >
                  {language}
                </span>
              ))}
            </div>
            <p className="mt-3 text-xs text-zinc-500">
              Language availability depends on the learning activity.
            </p>
          </div>
          <CodePreview />
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-10 px-5 py-20 sm:px-8 sm:py-24 lg:grid-cols-2">
        <article className="flex flex-col border-l-2 border-primary pl-6 sm:pl-8">
          <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-border bg-surface text-primary">
            <GraduationCap aria-hidden="true" className="h-5 w-5" />
          </div>
          <h2 className="mt-6 text-2xl font-semibold tracking-tight">For students</h2>
          <p className="mt-3 max-w-lg leading-7 text-muted-foreground">
            Build a steady learning habit: study a concept, practice it in code, take on challenges,
            and revisit your progress as your skills grow.
          </p>
          <ul className="mt-6 space-y-3 text-sm text-muted-foreground">
            <li className="flex items-center gap-2"><Check aria-hidden="true" className="h-4 w-4 text-primary" />Structured courses and lessons</li>
            <li className="flex items-center gap-2"><Check aria-hidden="true" className="h-4 w-4 text-primary" />Coding practice and assessments</li>
            <li className="flex items-center gap-2"><Check aria-hidden="true" className="h-4 w-4 text-primary" />Submissions, feedback, and progress</li>
          </ul>
          <Link className="mt-7 inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline" href="/register">
            Start learning <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Link>
        </article>
        <article className="flex flex-col border-l-2 border-border pl-6 sm:pl-8">
          <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-border bg-surface text-muted-foreground">
            <UsersRound aria-hidden="true" className="h-5 w-5" />
          </div>
          <h2 className="mt-6 text-2xl font-semibold tracking-tight">For teachers</h2>
          <p className="mt-3 max-w-lg leading-7 text-muted-foreground">
            Shape a connected classroom experience with tools to organize learning content, create
            coding activities, assess understanding, and guide students with feedback.
          </p>
          <ul className="mt-6 space-y-3 text-sm text-muted-foreground">
            <li className="flex items-center gap-2"><Check aria-hidden="true" className="h-4 w-4 text-primary" />Create courses, lessons, and problems</li>
            <li className="flex items-center gap-2"><Check aria-hidden="true" className="h-4 w-4 text-primary" />Organize classrooms and assessments</li>
            <li className="flex items-center gap-2"><Check aria-hidden="true" className="h-4 w-4 text-primary" />Review submissions and student progress</li>
          </ul>
          <Link className="mt-7 inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline" href="/teacher/onboarding">
            Explore teaching on Lerniex <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Link>
        </article>
      </section>

      <section className="border-y border-border bg-muted/40">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24">
          <SectionHeading
            centered
            eyebrow="The learning journey"
            title="Learn. Practice. Test. Build. Improve."
            description="Programming is a skill you develop through doing. Lerniex connects the steps so you can keep moving forward."
          />
          <ol className="mt-12 grid gap-0 sm:grid-cols-2 lg:grid-cols-5">
            {journey.map(({ number, title, detail }, index) => (
              <li className="relative border-l border-border py-2 pl-5 sm:mb-6 lg:mb-0" key={title}>
                {index < journey.length - 1 ? (
                  <ArrowRight
                    aria-hidden="true"
                    className="absolute -right-2 top-2 hidden h-4 w-4 bg-background text-muted-foreground lg:block"
                  />
                ) : null}
                <span className="font-mono text-xs text-primary">{number}</span>
                <h3 className="mt-3 text-lg font-semibold">{title}</h3>
                <p className="mt-2 max-w-[200px] text-sm leading-6 text-muted-foreground">{detail}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24">
        <div className="relative overflow-hidden rounded-2xl border border-border bg-surface px-6 py-12 sm:px-12 sm:py-16">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-32 h-80 w-80 rounded-full bg-primary/[0.08] blur-3xl"
          />
          <div className="relative flex flex-col items-start justify-between gap-8 sm:flex-row sm:items-center">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
                Your next step
              </p>
              <h2 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
                Your next step in programming starts here.
              </h2>
              <p className="mt-4 leading-7 text-muted-foreground">
                Find a topic, start practicing, and build skills one line of code at a time.
              </p>
            </div>
            <Link
              className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground shadow-sm shadow-primary/10 transition-all hover:-translate-y-0.5 hover:opacity-95 hover:shadow-md hover:shadow-primary/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              href="/explore"
            >
              Get started with Lerniex <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-5 py-8 text-sm sm:px-8 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-3">
            <Brand />
            <span className="hidden text-muted-foreground sm:inline">Learn. Practice. Build. Grow.</span>
          </div>
          <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-5 gap-y-2 text-muted-foreground">
            <Link className="hover:text-foreground" href="/about">About</Link>
            <Link className="hover:text-foreground" href="/help">Help</Link>
            <Link className="hover:text-foreground" href="/contact">Contact</Link>
            <Link className="hover:text-foreground" href="/privacy">Privacy</Link>
            <Link className="hover:text-foreground" href="/terms">Terms</Link>
          </nav>
        </div>
      </footer>
    </main>
  );
}
