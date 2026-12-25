"use client";

import { CourseThumbnail } from "@/components/courses/course-thumbnail";
import { LerniexEditor } from "@/components/editor";
import {
  formatLessonSummaryPreview,
  type LerniexDocument,
  parseLessonDocument,
  serializeSourceOfTruth,
} from "@/components/editor/engine";
import { Button } from "@/components/ui/buttons/button";
import { LinkButton } from "@/components/ui/buttons/link-button";
import { Chip } from "@/components/ui/chip";
import { Dropdown } from "@/components/ui/dropdown";
import { Input, Textarea } from "@/components/ui/input";
import { httpClient } from "@/lib/http-client";
import {
  courseBodySchema,
  courseUpdateSchema,
  lessonBodySchema,
  lessonUpdateSchema,
} from "@lerniex/schemas";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CircleAlert,
  Clock3,
  FilePlus2,
  Globe,
  ImagePlus,
  Link2,
  LoaderCircle,
  Lock,
  PencilLine,
  Plus,
  Search,
  Sparkles,
  Upload,
  X,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  type ChangeEvent,
  type DragEvent,
  type FormEvent,
  type ReactNode,
  useEffect,
  useMemo,
  useState,
} from "react";
import { toast } from "sonner";

type ApiResult<T> = { data: T };

type Course = {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  thumbnailUrl: string | null;
  status: "draft" | "published" | "archived";
  publishedAt: string | null;
};

type Lesson = {
  lessonId: string;
  sectionId: string;
  title: string;
  courseTitle?: string;
  summary: string | null;
  type: string;
  position: number;
  isPublished: boolean;
};

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Something went wrong. Please try again.";
}

function PageFrame({
  eyebrow,
  title,
  description,
  action,
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="text-foreground">
      <div className="mx-auto max-w-6xl">
        <div className="mb-7 flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-3xl">
            <Chip size="sm">
              <span className="h-1.5 w-1.5 rounded-full bg-primary" />
              <span>{eyebrow}</span>
            </Chip>
            <h1 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
            <p className="mt-1.5 text-sm leading-6 text-muted-foreground sm:text-base">
              {description}
            </p>
          </div>
          {action ? <div className="flex shrink-0 flex-wrap items-center gap-2.5">{action}</div> : null}
        </div>
        {children}
      </div>
    </div>
  );
}

function Notice({ children, isError = false }: { children: ReactNode; isError?: boolean }) {
  return (
    <div
      role={isError ? "alert" : "status"}
      className={`flex items-start gap-3 rounded-xl border p-4 text-sm ${
        isError
          ? "border-red-500/30 bg-red-500/5 text-red-700 dark:text-red-300"
          : "border-border bg-muted/50 text-muted-foreground"
      }`}
    >
      {isError ? (
        <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" />
      ) : (
        <Sparkles className="mt-0.5 h-4 w-4 shrink-0" />
      )}
      <div>{children}</div>
    </div>
  );
}

function LoadingState({ label }: { label: string }) {
  return (
    <div className="flex min-h-56 items-center justify-center gap-3 text-sm text-muted-foreground">
      <LoaderCircle className="h-5 w-5 animate-spin text-primary" />
      {label}
    </div>
  );
}

export function StudioModal({
  open,
  onClose,
  eyebrow: _eyebrow,
  title,
  description,
  size = "md",
  children,
}: {
  open: boolean;
  onClose: () => void;
  eyebrow?: string;
  title: string;
  description: string;
  size?: "md" | "lg";
  children: ReactNode;
}) {
  useEffect(() => {
    if (!open) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="studio-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
    >
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 bg-black/55 backdrop-blur-xs transition-opacity"
      />

      <div
        className={`relative z-10 flex max-h-[92vh] w-full flex-col overflow-hidden rounded-2xl border border-border/80 bg-surface shadow-[0_24px_64px_-16px_rgba(0,0,0,0.45)] ${
          size === "lg" ? "max-w-3xl" : "max-w-lg"
        }`}
      >
        <div className="flex items-center justify-between gap-4 border-b border-border/70 px-5 py-3.5">
          <div className="min-w-0">
            <h2
              id="studio-modal-title"
              className="truncate text-base font-semibold tracking-tight text-foreground"
            >
              {title}
            </h2>
            <p className="mt-0.5 truncate text-xs text-muted-foreground">{description}</p>
          </div>

          <button
            type="button"
            aria-label="Close modal"
            data-tooltip="Close"
            data-tooltip-pos="left"
            onClick={onClose}
            className="inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="overflow-y-auto p-5">{children}</div>
      </div>
    </div>
  );
}

function FormField({
  id,
  label,
  hint,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <label className="block" htmlFor={id}>
      <span className="mb-1.5 block text-sm font-semibold">{label}</span>
      {children}
      {hint ? <span className="mt-1.5 block text-xs text-muted-foreground">{hint}</span> : null}
    </label>
  );
}

function formatVisibilityLabel(status: Course["status"]) {
  if (status === "published") return "Public";
  if (status === "archived") return "Archived";
  return "Private";
}

function readThumbnailFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read selected image."));
    reader.onload = () => {
      const raw = typeof reader.result === "string" ? reader.result : "";
      if (!raw) {
        reject(new Error("Empty image file."));
        return;
      }
      if (raw.length <= 360_000) {
        resolve(raw);
        return;
      }
      const img = new Image();
      img.onerror = () => reject(new Error("Unsupported image format."));
      img.onload = () => {
        const maxW = 1280;
        const scale = img.width > maxW ? maxW / img.width : 1;
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Could not process image."));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.82));
      };
      img.src = raw;
    };
    reader.readAsDataURL(file);
  });
}

function CourseDetailsFields({
  title,
  setTitle,
  description,
  setDescription,
  thumbnailUrl,
  setThumbnailUrl,
  visibility,
  setVisibility,
  onUploadError,
}: {
  title: string;
  setTitle: (v: string) => void;
  description: string;
  setDescription: (v: string) => void;
  thumbnailUrl: string;
  setThumbnailUrl: (v: string) => void;
  visibility: "draft" | "published";
  setVisibility: (v: "draft" | "published") => void;
  onUploadError: (msg: string) => void;
}) {
  const [dragging, setDragging] = useState(false);

  const processFile = async (file?: File) => {
    if (!file) return;
    if (!/^image\/(png|jpeg|jpg|webp|gif)$/i.test(file.type)) {
      onUploadError("Please choose a PNG, JPG, WebP, or GIF image.");
      return;
    }
    try {
      const dataUrl = await readThumbnailFile(file);
      onUploadError("");
      setThumbnailUrl(dataUrl);
    } catch (cause) {
      onUploadError(getErrorMessage(cause));
    }
  };

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    await processFile(file);
  };

  const handleDrop = async (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    const file = event.dataTransfer.files?.[0];
    await processFile(file);
  };

  const cleanThumb = thumbnailUrl.trim();
  const isDataUrl = cleanThumb.startsWith("data:image/");

  return (
    <div className="space-y-3.5">
      <div className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
        <div>
          <label
            htmlFor="course-title"
            className="mb-1.5 block text-xs font-medium text-foreground/90"
          >
            Title
          </label>
          <Input
            id="course-title"
            maxLength={200}
            autoFocus
            onChange={(event) => setTitle(event.target.value)}
            placeholder="e.g. Modern TypeScript Systems"
            required
            value={title}
            className="h-9"
          />
        </div>

        <div>
          <span className="mb-1.5 block text-xs font-medium text-foreground/90">
            Visibility
          </span>
          <div
            role="radiogroup"
            aria-label="Course visibility"
            className="inline-grid h-9 w-full grid-cols-2 gap-1 rounded-lg border border-border bg-muted/50 p-1 sm:w-auto"
          >
            {(
              [
                { value: "draft", label: "Private", icon: Lock },
                { value: "published", label: "Public", icon: Globe },
              ] as const
            ).map(({ value, label, icon: Icon }) => {
              const active = visibility === value;
              return (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setVisibility(value)}
                  className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-md px-3 text-xs font-medium transition-all ${
                    active
                      ? "bg-surface text-foreground shadow-2xs ring-1 ring-border"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Icon className={`h-3 w-3 ${active ? "text-primary" : ""}`} />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div>
        <span className="mb-1.5 block text-xs font-medium text-foreground/90">
          Cover image
        </span>
        <div
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          className={`flex items-center gap-3 rounded-xl border p-2 transition-colors ${
            dragging
              ? "border-primary bg-primary/5 ring-2 ring-primary/20"
              : "border-border bg-background/40"
          }`}
        >
          <div
            className="relative aspect-video w-28 shrink-0 overflow-hidden rounded-lg border border-border bg-muted/40 sm:w-32"
            style={
              cleanThumb
                ? undefined
                : {
                    backgroundImage:
                      "radial-gradient(color-mix(in oklch, var(--foreground) 11%, transparent) 1px, transparent 1px)",
                    backgroundSize: "10px 10px",
                  }
            }
          >
            {cleanThumb ? (
              <>
                <img
                  src={cleanThumb}
                  alt={title.trim() || "Cover preview"}
                  className="h-full w-full object-cover"
                />
                <button
                  type="button"
                  aria-label="Remove cover image"
                  data-tooltip="Remove cover"
                  data-tooltip-pos="top"
                  onClick={() => setThumbnailUrl("")}
                  className="absolute right-1 top-1 inline-flex h-5 w-5 cursor-pointer items-center justify-center rounded-md bg-black/65 text-white backdrop-blur-xs transition hover:bg-black/85"
                >
                  <X className="h-3 w-3" />
                </button>
              </>
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center gap-0.5 text-muted-foreground">
                <ImagePlus className="h-4 w-4 text-primary/70" />
                <span className="text-[10px]">Auto cover</span>
              </div>
            )}
          </div>

          <div className="min-w-0 flex-1 space-y-1.5">
            <div className="flex items-center gap-1.5">
              <div className="relative min-w-0 flex-1">
                <Link2 className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="course-thumbnail"
                  value={isDataUrl ? "" : thumbnailUrl}
                  onChange={(event) => setThumbnailUrl(event.target.value)}
                  placeholder={isDataUrl ? "Uploaded image attached" : "Paste image URL…"}
                  className="h-8 pl-8 text-xs"
                />
              </div>
              <label className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-surface px-2.5 text-xs font-medium text-foreground transition-colors hover:border-primary/45 hover:bg-muted">
                <Upload className="h-3.5 w-3.5 text-primary" />
                <span>Upload</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  onChange={handleFileChange}
                  className="sr-only"
                />
              </label>
            </div>
            <p className="truncate text-[11px] text-muted-foreground">
              Optional · Drop image or upload PNG/JPG/WebP
            </p>
          </div>
        </div>
      </div>

      <div>
        <label
          htmlFor="course-description"
          className="mb-1.5 block text-xs font-medium text-foreground/90"
        >
          Description
        </label>
        <Textarea
          id="course-description"
          className="min-h-[72px] resize-y text-sm"
          onChange={(event) => setDescription(event.target.value)}
          placeholder="Short summary of what learners will build (optional)…"
          rows={2}
          value={description}
        />
      </div>
    </div>
  );
}

export function CourseCreateForm({
  onCreated,
  onCancel,
  cancelHref,
}: {
  onCreated: (course: Course) => void;
  onCancel?: () => void;
  cancelHref?: string;
}) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [thumbnailUrl, setThumbnailUrl] = useState("");
  const [visibility, setVisibility] = useState<"draft" | "published">("draft");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = courseBodySchema.safeParse({
      title: title.trim(),
      description: description.trim() || undefined,
      thumbnailUrl: thumbnailUrl.trim() ? thumbnailUrl.trim() : null,
      status: visibility,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || "Please review course details.");
      return;
    }

    setError("");
    setSaving(true);
    try {
      const { data } = await httpClient.post<ApiResult<Course>, typeof parsed.data>(
        "/api/learning/courses",
        parsed.data,
      );
      toast.success(
        visibility === "published"
          ? "Public course created and published!"
          : "Private course created in Studio!",
      );
      onCreated(data);
    } catch (cause) {
      const message = getErrorMessage(cause);
      setError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="space-y-4" onSubmit={submit}>
      {error ? <Notice isError>{error}</Notice> : null}

      <CourseDetailsFields
        title={title}
        setTitle={setTitle}
        description={description}
        setDescription={setDescription}
        thumbnailUrl={thumbnailUrl}
        setThumbnailUrl={setThumbnailUrl}
        visibility={visibility}
        setVisibility={setVisibility}
        onUploadError={setError}
      />

      <div className="flex flex-col-reverse gap-2 border-t border-border pt-3.5 sm:flex-row sm:justify-end">
        {onCancel ? (
          <Button
            type="button"
            variant="secondary"
            className="!min-h-9 px-4 py-1.5 text-xs sm:text-sm"
            onClick={onCancel}
            disabled={saving}
          >
            Cancel
          </Button>
        ) : cancelHref ? (
          <LinkButton
            href={cancelHref}
            variant="secondary"
            className="!min-h-9 px-4 py-1.5 text-xs sm:text-sm"
          >
            Cancel
          </LinkButton>
        ) : null}

        <Button
          type="submit"
          variant="primary"
          disabled={saving || !title.trim()}
          className="!min-h-9 gap-2 px-4 py-1.5 text-xs sm:text-sm"
        >
          {saving ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
          <span>
            {saving
              ? "Creating…"
              : visibility === "published"
                ? "Create public course"
                : "Create private course"}
          </span>
        </Button>
      </div>
    </form>
  );
}

function CourseEditForm({
  course,
  onUpdated,
  onCancel,
}: {
  course: Course;
  onUpdated: (course: Course) => void;
  onCancel: () => void;
}) {
  const [title, setTitle] = useState(course.title);
  const [description, setDescription] = useState(course.description ?? "");
  const [thumbnailUrl, setThumbnailUrl] = useState(course.thumbnailUrl ?? "");
  const [visibility, setVisibility] = useState<"draft" | "published">(
    course.status === "published" ? "published" : "draft",
  );
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = courseUpdateSchema.safeParse({
      title: title.trim(),
      description: description.trim() || undefined,
      thumbnailUrl: thumbnailUrl.trim() ? thumbnailUrl.trim() : null,
      status: visibility,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || "Please review course details.");
      return;
    }

    setError("");
    setSaving(true);
    try {
      const { data } = await httpClient.patch<ApiResult<Course>, typeof parsed.data>(
        `/api/learning/courses/${course.id}`,
        parsed.data,
      );
      toast.success("Course settings saved!");
      onUpdated(data);
    } catch (cause) {
      const message = getErrorMessage(cause);
      setError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="space-y-4" onSubmit={submit}>
      {error ? <Notice isError>{error}</Notice> : null}

      <CourseDetailsFields
        title={title}
        setTitle={setTitle}
        description={description}
        setDescription={setDescription}
        thumbnailUrl={thumbnailUrl}
        setThumbnailUrl={setThumbnailUrl}
        visibility={visibility}
        setVisibility={setVisibility}
        onUploadError={setError}
      />

      <div className="flex flex-col-reverse gap-2 border-t border-border pt-3.5 sm:flex-row sm:justify-end">
        <Button
          type="button"
          variant="secondary"
          className="!min-h-9 px-4 py-1.5 text-xs sm:text-sm"
          onClick={onCancel}
          disabled={saving}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          variant="primary"
          disabled={saving || !title.trim()}
          className="!min-h-9 gap-2 px-4 py-1.5 text-xs sm:text-sm"
        >
          {saving ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
          <span>{saving ? "Saving…" : "Save changes"}</span>
        </Button>
      </div>
    </form>
  );
}

function LessonCreateForm({
  courses,
  fixedCourseId,
  initialPosition = 1,
  onCreated,
  onCancel,
  cancelHref,
}: {
  courses: Course[];
  fixedCourseId?: string;
  initialPosition?: number;
  onCreated: (lesson: Lesson) => void;
  onCancel?: () => void;
  cancelHref?: string;
}) {
  const selectableCourses = useMemo(
    () => courses.filter((course) => course.status !== "archived"),
    [courses],
  );
  const [courseId, setCourseId] = useState(fixedCourseId ?? selectableCourses[0]?.id ?? "");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [position, setPosition] = useState(initialPosition);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setPosition(initialPosition);
  }, [initialPosition]);

  useEffect(() => {
    if (fixedCourseId) {
      setCourseId(fixedCourseId);
    } else if (!courseId && selectableCourses[0]?.id) {
      setCourseId(selectableCourses[0].id);
    }
  }, [fixedCourseId, courseId, selectableCourses]);

  const activeCourse = courses.find((c) => c.id === courseId);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!courseId) {
      setError("Please choose a course.");
      return;
    }
    const parsed = lessonBodySchema.safeParse({
      title: title.trim(),
      description: description.trim() || undefined,
      position,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || "Please review lesson details.");
      return;
    }

    setError("");
    setSaving(true);
    try {
      const { data } = await httpClient.post<ApiResult<Lesson>, typeof parsed.data>(
        `/api/learning/courses/${courseId}/lessons`,
        parsed.data,
      );
      toast.success("Lesson added to curriculum!");
      onCreated({
        ...data,
        sectionId: data.sectionId || courseId,
        courseTitle: data.courseTitle || activeCourse?.title,
        summary: data.summary ?? (description.trim() || null),
      });
    } catch (cause) {
      const message = getErrorMessage(cause);
      setError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="space-y-5" onSubmit={submit}>
      {error ? <Notice isError>{error}</Notice> : null}

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="sm:col-span-2">
          {fixedCourseId && activeCourse ? (
            <div className="rounded-xl border border-border bg-muted/40 px-3.5 py-2.5">
              <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                Target course
              </p>
              <p className="mt-0.5 truncate text-sm font-semibold text-foreground">
                {activeCourse.title}
              </p>
            </div>
          ) : (
            <FormField id="lesson-course" label="Course">
              <Dropdown
                id="lesson-course"
                name="courseId"
                required
                value={courseId}
                onValueChange={setCourseId}
                placeholder="Choose a course"
                options={selectableCourses.map((course) => ({
                  value: course.id,
                  label: course.title,
                }))}
              />
            </FormField>
          )}
        </div>

        <FormField id="lesson-position" label="Lesson order">
          <Input
            id="lesson-position"
            min={1}
            onChange={(event) => setPosition(Math.max(1, Number(event.target.value) || 1))}
            required
            type="number"
            value={position}
          />
        </FormField>
      </div>

      <FormField
        id="lesson-title"
        label="Lesson title"
        hint="Keep it concise and focused on one concept or lab."
      >
        <Input
          id="lesson-title"
          maxLength={200}
          autoFocus
          onChange={(event) => setTitle(event.target.value)}
          placeholder="e.g. Week 3: Sliding Window Rate Limiters"
          required
          value={title}
        />
      </FormField>

      <FormField
        id="lesson-summary"
        label="Lesson summary"
        hint="Briefly describe what learners will cover in this lesson."
      >
        <Textarea
          id="lesson-summary"
          className="min-h-28 resize-y"
          onChange={(event) => setDescription(event.target.value)}
          placeholder="Key concepts, exercises, or takeaways…"
          rows={4}
          value={description}
        />
      </FormField>

      <div className="flex flex-col-reverse gap-2.5 border-t border-border pt-4 sm:flex-row sm:justify-end">
        {onCancel ? (
          <Button
            type="button"
            variant="secondary"
            className="!min-h-9 px-4 py-1.5 text-xs sm:text-sm"
            onClick={onCancel}
            disabled={saving}
          >
            Cancel
          </Button>
        ) : cancelHref ? (
          <LinkButton
            href={cancelHref}
            variant="secondary"
            className="!min-h-9 px-4 py-1.5 text-xs sm:text-sm"
          >
            Cancel
          </LinkButton>
        ) : null}

        <Button
          type="submit"
          variant="primary"
          disabled={saving || !courseId || !title.trim()}
          className="!min-h-9 gap-2 px-4 py-1.5 text-xs sm:text-sm"
        >
          {saving ? (
            <LoaderCircle className="h-4 w-4 animate-spin" />
          ) : (
            <FilePlus2 className="h-4 w-4" />
          )}
          <span>{saving ? "Adding lesson…" : "Add lesson"}</span>
        </Button>
      </div>
    </form>
  );
}

export function TeacherCoursesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [createOpen, setCreateOpen] = useState(false);

  useEffect(() => {
    let active = true;
    httpClient
      .get<ApiResult<Course[]>>("/api/learning/teacher/courses")
      .then(({ data }) => {
        if (active) {
          setCourses(Array.isArray(data) ? data : []);
          setError("");
        }
      })
      .catch((cause) => {
        if (active) {
          setCourses([]);
          setError(getErrorMessage(cause));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredCourses = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return normalizedQuery
      ? courses.filter((course) =>
          `${course.title} ${course.description ?? ""}`.toLowerCase().includes(normalizedQuery),
        )
      : courses;
  }, [courses, query]);

  const publishedCount = courses.filter((course) => course.status === "published").length;
  const draftCount = courses.filter((course) => course.status === "draft").length;

  return (
    <>
      <PageFrame
        eyebrow="Teacher Studio"
        title="Your courses"
        description="Build your course library, track what is published, and add courses right from this workspace."
        action={
          <Button
            type="button"
            variant="primary"
            className="!min-h-9 gap-2 px-4 py-2 text-xs sm:text-sm"
            onClick={() => setCreateOpen(true)}
          >
            <Plus className="h-4 w-4" />
            <span>Create course</span>
          </Button>
        }
      >
        <div className="mb-7 grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
          {[
            { label: "Total courses", value: courses.length, icon: BookOpen },
            { label: "Published", value: publishedCount, icon: Check },
            { label: "In progress", value: draftCount, icon: Clock3 },
          ].map(({ label, value, icon: Icon }) => (
            <div
              key={label}
              className="flex flex-col justify-between gap-3 rounded-2xl border border-border bg-surface p-4 shadow-xs sm:p-5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-muted-foreground sm:text-[13px]">
                  {label}
                </span>
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-primary/20 bg-primary/10 text-primary">
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              {loading ? (
                <div className="h-8 w-14 animate-pulse rounded-md bg-muted" />
              ) : (
                <p className="font-mono text-2xl font-bold tracking-tight tabular-nums sm:text-3xl">
                  {value}
                </p>
              )}
            </div>
          ))}
        </div>

        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold">Course library</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Every course you have created, including drafts.
            </p>
          </div>
          <label className="relative block w-full sm:max-w-xs" htmlFor="teacher-course-search">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              className="w-full pl-9 pr-9"
              id="teacher-course-search"
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search your courses…"
              value={query}
            />
            {query ? (
              <button
                type="button"
                aria-label="Clear search"
                data-tooltip="Clear search"
                data-tooltip-pos="top"
                onClick={() => setQuery("")}
                className="absolute right-2.5 top-1/2 inline-flex h-5 w-5 -translate-y-1/2 cursor-pointer items-center justify-center rounded text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            ) : null}
          </label>
        </div>

        {error && <Notice isError>{error}</Notice>}
        {loading ? (
          <LoadingState label="Loading your courses…" />
        ) : !error && courses.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-surface px-6 py-14 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <BookOpen className="h-6 w-6" />
            </div>
            <h2 className="mt-4 text-xl font-semibold">Your teaching starts here</h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
              Create your first course, then add a clear learning path with lessons your students can
              follow.
            </p>
            <Button
              type="button"
              variant="primary"
              className="mt-6 !min-h-9 gap-2 px-4 py-2 text-xs sm:text-sm"
              onClick={() => setCreateOpen(true)}
            >
              <Plus className="h-4 w-4" />
              <span>Create your first course</span>
            </Button>
          </div>
        ) : !error && filteredCourses.length === 0 ? (
          <Notice>No courses match “{query}”. Try a different search.</Notice>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredCourses.map((course, idx) => (
              <Link
                key={course.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-xs transition hover:-translate-y-0.5 hover:border-primary/45 hover:shadow-md"
                href={`/teacher/courses/${course.id}`}
              >
                <CourseThumbnail
                  title={course.title}
                  thumbnailUrl={course.thumbnailUrl}
                  index={idx}
                  level={formatVisibilityLabel(course.status)}
                />
                <div className="flex flex-1 flex-col justify-between p-4">
                  <div>
                    <h3 className="line-clamp-1 font-semibold group-hover:text-primary">
                      {course.title}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 min-h-9 text-xs leading-5 text-muted-foreground sm:text-sm">
                      {course.description ||
                        "Add a course description to help learners know what they will study."}
                    </p>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-xs font-medium">
                    <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                      {course.status === "published" ? (
                        <Globe className="h-3.5 w-3.5 text-primary" />
                      ) : (
                        <Lock className="h-3.5 w-3.5" />
                      )}
                      <span>Manage curriculum</span>
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 text-primary transition group-hover:translate-x-1" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </PageFrame>

      <StudioModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        eyebrow="New Course"
        title="Create a course"
        description="Configure title, visibility, cover thumbnail, and overview right here."
      >
        <CourseCreateForm
          onCancel={() => setCreateOpen(false)}
          onCreated={(created) => {
            setCourses((prev) => [created, ...prev]);
            setCreateOpen(false);
          }}
        />
      </StudioModal>
    </>
  );
}

export function TeacherLessonsPage() {
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [createOpen, setCreateOpen] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.allSettled([
      httpClient.get<ApiResult<Lesson[]>>("/api/learning/teacher/lessons"),
      httpClient.get<ApiResult<Course[]>>("/api/learning/teacher/courses"),
    ])
      .then(([lessonRes, courseRes]) => {
        if (!active) return;
        setLessons(
          lessonRes.status === "fulfilled" && Array.isArray(lessonRes.value.data)
            ? lessonRes.value.data
            : [],
        );
        setCourses(
          courseRes.status === "fulfilled" && Array.isArray(courseRes.value.data)
            ? courseRes.value.data
            : [],
        );
        if (lessonRes.status === "rejected" && courseRes.status === "rejected") {
          setError(getErrorMessage(lessonRes.reason));
        } else {
          setError("");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <PageFrame
        eyebrow="Teacher Studio"
        title="Your lessons"
        description="See every lesson across your courses and add new interactive modules without leaving this page."
        action={
          <Button
            type="button"
            variant="primary"
            className="!min-h-9 gap-2 px-4 py-2 text-xs sm:text-sm"
            onClick={() => setCreateOpen(true)}
            disabled={loading}
          >
            <Plus className="h-4 w-4" />
            <span>Add lesson</span>
          </Button>
        }
      >
        <div className="mb-5">
          <h2 className="text-lg font-semibold">Lesson library</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {loading
              ? "Loading your lessons…"
              : `${lessons.length} lesson${lessons.length === 1 ? "" : "s"} across your courses`}
          </p>
        </div>
        {error && <Notice isError>{error}</Notice>}
        {loading ? (
          <LoadingState label="Loading your lessons…" />
        ) : !error && lessons.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-surface px-6 py-14 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <FilePlus2 className="h-6 w-6" />
            </div>
            <h2 className="mt-4 text-xl font-semibold">No lessons yet</h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
              Add a lesson to one of your courses to start building its curriculum.
            </p>
            <Button
              type="button"
              variant="primary"
              className="mt-6 !min-h-9 gap-2 px-4 py-2 text-xs sm:text-sm"
              onClick={() => setCreateOpen(true)}
            >
              <Plus className="h-4 w-4" />
              <span>Add your first lesson</span>
            </Button>
          </div>
        ) : (
          <ol className="space-y-3">
            {lessons.map((lesson) => (
              <li
                key={lesson.lessonId}
                className="flex flex-col gap-4 rounded-2xl border border-border bg-surface p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between sm:p-5"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-primary/20 bg-primary/10 text-primary">
                    <BookOpen className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-semibold">{lesson.title}</h3>
                    {lesson.courseTitle ? (
                      <p className="mt-1 text-sm text-primary">{lesson.courseTitle}</p>
                    ) : null}
                    <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                      {formatLessonSummaryPreview(lesson.summary)}
                    </p>
                  </div>
                </div>
                <LinkButton
                  href={`/teacher/lessons/${lesson.lessonId}/edit`}
                  variant="secondary"
                  className="!min-h-8 shrink-0 gap-1.5 px-3.5 py-1.5 text-xs"
                >
                  <PencilLine className="h-3.5 w-3.5" />
                  <span>Edit lesson</span>
                </LinkButton>
              </li>
            ))}
          </ol>
        )}
      </PageFrame>

      <StudioModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        eyebrow="New Lesson"
        title="Add a lesson"
        description="Pick a course, give the lesson a clear title, and add a short overview."
      >
        {courses.length === 0 ? (
          <Notice isError>Create a course before adding a lesson.</Notice>
        ) : (
          <LessonCreateForm
            courses={courses}
            initialPosition={lessons.length + 1}
            onCancel={() => setCreateOpen(false)}
            onCreated={(created) => {
              setLessons((prev) => [created, ...prev]);
              setCreateOpen(false);
            }}
          />
        )}
      </StudioModal>
    </>
  );
}

export function TeacherCoursePage({ courseId }: { courseId: string }) {
  const [course, setCourse] = useState<Course | null>(null);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [addLessonOpen, setAddLessonOpen] = useState(false);
  const [editCourseOpen, setEditCourseOpen] = useState(false);
  const [togglingVisibility, setTogglingVisibility] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([
      httpClient.get<ApiResult<Course>>(`/api/learning/teacher/courses/${courseId}`),
      httpClient.get<ApiResult<Lesson[]>>(`/api/learning/teacher/courses/${courseId}/lessons`),
    ])
      .then(([courseResult, lessonResult]) => {
        if (!active) return;
        setCourse(courseResult.data);
        setLessons(Array.isArray(lessonResult.data) ? lessonResult.data : []);
        setError("");
      })
      .catch((cause) => {
        if (!active) return;
        setCourse(null);
        setLessons([]);
        setError(getErrorMessage(cause));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [courseId]);

  const toggleVisibility = async () => {
    if (!course) return;
    const nextStatus = course.status === "published" ? "draft" : "published";
    setTogglingVisibility(true);
    try {
      const { data } = await httpClient.patch<ApiResult<Course>, { status: "draft" | "published" }>(
        `/api/learning/courses/${course.id}/status`,
        { status: nextStatus },
      );
      setCourse(data);
      toast.success(
        nextStatus === "published"
          ? "Course is now Public in catalog!"
          : "Course switched to Private.",
      );
    } catch (cause) {
      toast.error(getErrorMessage(cause));
    } finally {
      setTogglingVisibility(false);
    }
  };

  return (
    <>
      <PageFrame
        eyebrow="Course Studio"
        title={course?.title ?? "Course curriculum"}
        description={
          course?.description || "Organize your learning path and manage the lessons in this course."
        }
        action={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="secondary"
              className="!min-h-9 gap-1.5 px-3.5 py-2 text-xs sm:text-sm"
              onClick={() => setEditCourseOpen(true)}
              disabled={loading || !course}
            >
              <PencilLine className="h-4 w-4" />
              <span>Edit course</span>
            </Button>
            <Button
              type="button"
              variant="primary"
              className="!min-h-9 gap-2 px-4 py-2 text-xs sm:text-sm"
              onClick={() => setAddLessonOpen(true)}
              disabled={loading || !course}
            >
              <FilePlus2 className="h-4 w-4" />
              <span>Add lesson</span>
            </Button>
          </div>
        }
      >
        <Link
          className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition hover:text-foreground"
          href="/teacher/courses"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to your courses
        </Link>
        {error && <Notice isError>{error}</Notice>}
        {loading ? (
          <LoadingState label="Loading course curriculum…" />
        ) : error ? null : !course ? (
          <Notice isError>This course could not be found.</Notice>
        ) : (
          <>
            <div className="mb-6 flex flex-col gap-4 rounded-2xl border border-border bg-surface p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <div className="relative aspect-video w-full shrink-0 overflow-hidden rounded-xl border border-border bg-muted/40 sm:w-44">
                  {course.thumbnailUrl ? (
                    <img
                      src={course.thumbnailUrl}
                      alt={course.title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-1 text-muted-foreground">
                      <ImagePlus className="h-5 w-5 text-primary/70" />
                      <span className="font-mono text-[10px]">Default cover</span>
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Chip size="sm" tone={course.status === "published" ? "primary" : "neutral"}>
                      {course.status === "published" ? (
                        <Globe className="h-3 w-3" />
                      ) : (
                        <Lock className="h-3 w-3" />
                      )}
                      <span>{formatVisibilityLabel(course.status)}</span>
                    </Chip>
                    <Chip size="sm" tone="neutral">
                      <span className="font-mono">{lessons.length}</span>
                      <span>{lessons.length === 1 ? "lesson" : "lessons"}</span>
                    </Chip>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {course.status === "published"
                      ? "Visible to learners in the public catalog."
                      : "Hidden from the public catalog until published."}
                  </p>
                </div>
              </div>

              <Button
                type="button"
                variant="secondary"
                disabled={togglingVisibility}
                onClick={toggleVisibility}
                className="!min-h-8 shrink-0 gap-1.5 self-start px-3 py-1.5 text-xs sm:self-center"
              >
                {course.status === "published" ? (
                  <>
                    <Lock className="h-3.5 w-3.5" />
                    <span>Make Private</span>
                  </>
                ) : (
                  <>
                    <Globe className="h-3.5 w-3.5" />
                    <span>Make Public</span>
                  </>
                )}
              </Button>
            </div>
            <div className="mb-4 flex items-end justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold">Curriculum</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Arrange the lessons students will take in order.
                </p>
              </div>
              {lessons.length > 0 && (
                <button
                  type="button"
                  onClick={() => setAddLessonOpen(true)}
                  className="hidden cursor-pointer items-center gap-1 text-sm font-semibold text-primary transition hover:opacity-80 sm:inline-flex"
                >
                  <span>Add another</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              )}
            </div>
            {lessons.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-border bg-surface px-6 py-12 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                  <FilePlus2 className="h-6 w-6" />
                </div>
                <h3 className="mt-4 text-lg font-semibold">Start with your first lesson</h3>
                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
                  Break the course into focused lessons and give learners a clear next step.
                </p>
                <Button
                  type="button"
                  variant="primary"
                  className="mt-5 !min-h-9 gap-2 px-4 py-2 text-xs sm:text-sm"
                  onClick={() => setAddLessonOpen(true)}
                >
                  <Plus className="h-4 w-4" />
                  <span>Add first lesson</span>
                </Button>
              </div>
            ) : (
              <ol className="space-y-3">
                {lessons.map((lesson, index) => (
                  <li
                    key={lesson.lessonId}
                    className="rounded-2xl border border-border bg-surface p-4 shadow-xs sm:p-5"
                  >
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border bg-muted font-mono text-sm font-bold text-muted-foreground">
                        {String(index + 1).padStart(2, "0")}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-semibold">{lesson.title}</h3>
                          <Chip size="sm" tone={lesson.isPublished ? "primary" : "neutral"}>
                            {lesson.isPublished ? "Published" : "Draft"}
                          </Chip>
                        </div>
                        <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                          {formatLessonSummaryPreview(lesson.summary)}
                        </p>
                      </div>
                      <LinkButton
                        href={`/teacher/lessons/${lesson.lessonId}/edit`}
                        variant="secondary"
                        className="!min-h-8 shrink-0 gap-1.5 px-3.5 py-1.5 text-xs"
                      >
                        <PencilLine className="h-3.5 w-3.5" />
                        <span>Edit lesson</span>
                      </LinkButton>
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </>
        )}
      </PageFrame>

      {course ? (
        <>
          <StudioModal
            open={editCourseOpen}
            onClose={() => setEditCourseOpen(false)}
            eyebrow="Course Settings"
            title="Edit course details"
            description="Update visibility (Private or Public), cover thumbnail, title, and summary."
          >
            <CourseEditForm
              course={course}
              onCancel={() => setEditCourseOpen(false)}
              onUpdated={(updated) => {
                setCourse(updated);
                setEditCourseOpen(false);
              }}
            />
          </StudioModal>

          <StudioModal
            open={addLessonOpen}
            onClose={() => setAddLessonOpen(false)}
            eyebrow="New Lesson"
            title="Add a lesson"
            description="Give your lesson a title, order, and quick overview to add it to this curriculum."
          >
            <LessonCreateForm
              courses={[course]}
              fixedCourseId={course.id}
              initialPosition={lessons.length + 1}
              onCancel={() => setAddLessonOpen(false)}
              onCreated={(created) => {
                setLessons((prev) =>
                  [...prev, created].sort((a, b) => (a.position ?? 0) - (b.position ?? 0)),
                );
                setAddLessonOpen(false);
              }}
            />
          </StudioModal>
        </>
      ) : null}
    </>
  );
}

function FormPage({
  title,
  description,
  backHref,
  wide = false,
  children,
}: {
  title: string;
  description: string;
  backHref: string;
  wide?: boolean;
  children: ReactNode;
}) {
  return (
    <PageFrame eyebrow="Teacher Studio" title={title} description={description}>
      <Link
        className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition hover:text-foreground"
        href={backHref}
      >
        <ArrowLeft className="h-4 w-4" />
        Back
      </Link>
      <div
        className={`rounded-2xl border border-border bg-surface p-5 shadow-xs sm:p-8 ${
          wide ? "max-w-5xl" : "max-w-3xl"
        }`}
      >
        {children}
      </div>
    </PageFrame>
  );
}

export function CreateCoursePage() {
  const router = useRouter();

  return (
    <FormPage
      title="Create a course"
      description="Give your course a clear name and a short introduction. You can build the curriculum next."
      backHref="/teacher/courses"
    >
      <CourseCreateForm
        cancelHref="/teacher/courses"
        onCreated={(created) => router.push(`/teacher/courses/${created.id}`)}
      />
    </FormPage>
  );
}

export function CreateLessonPage({ initialCourseId }: { initialCourseId?: string }) {
  const router = useRouter();
  const [courses, setCourses] = useState<Course[]>([]);
  const [position, setPosition] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    httpClient
      .get<ApiResult<Course[]>>("/api/learning/teacher/courses")
      .then(({ data }) => {
        if (!active) return;
        setCourses(Array.isArray(data) ? data : []);
        if (initialCourseId) {
          httpClient
            .get<ApiResult<Lesson[]>>(`/api/learning/teacher/courses/${initialCourseId}/lessons`)
            .then(({ data: lessons }) => {
              if (active) setPosition(Array.isArray(lessons) ? lessons.length + 1 : 1);
            })
            .catch(() => {
              if (active) setPosition(1);
            });
        }
      })
      .catch(() => {
        if (!active) return;
        setCourses([]);
        setPosition(1);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [initialCourseId]);

  const backHref = initialCourseId ? `/teacher/courses/${initialCourseId}` : "/teacher/courses";
  return (
    <FormPage
      title="Add a lesson"
      description="Give your lesson a clear title, order, and short overview."
      backHref={backHref}
    >
      {loading ? (
        <LoadingState label="Loading your courses…" />
      ) : courses.length === 0 ? (
        <Notice isError>Create a course before adding a lesson.</Notice>
      ) : (
        <LessonCreateForm
          courses={courses}
          fixedCourseId={initialCourseId}
          initialPosition={position}
          cancelHref={backHref}
          onCreated={(created) => router.push(`/teacher/courses/${created.sectionId}`)}
        />
      )}
    </FormPage>
  );
}

export function EditLessonPage({ lessonId }: { lessonId: string }) {
  const router = useRouter();
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [course, setCourse] = useState<Course | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [initialDoc, setInitialDoc] = useState<LerniexDocument | null>(null);
  const [position, setPosition] = useState(0);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    httpClient
      .get<ApiResult<Lesson>>(`/api/learning/teacher/lessons/${lessonId}`)
      .then(async ({ data }) => {
        if (!active) return;
        setLesson(data);
        setTitle(data.title);
        setDescription(data.summary ?? "");
        setInitialDoc(parseLessonDocument(data.summary));
        setPosition(data.position);
        try {
          const courseResult = await httpClient.get<ApiResult<Course>>(
            `/api/learning/teacher/courses/${data.sectionId}`,
          );
          if (active) setCourse(courseResult.data);
        } catch (cause) {
          if (active) setError(getErrorMessage(cause));
        }
      })
      .catch((cause) => {
        if (!active) return;
        setLesson(null);
        setCourse(null);
        setError(getErrorMessage(cause));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [lessonId]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = lessonUpdateSchema.safeParse({
      title: title.trim(),
      description: description.trim() || undefined,
      position,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || "Please enter a valid lesson title.");
      return;
    }

    setError("");
    setSaving(true);
    try {
      await httpClient.patch<ApiResult<Lesson>, typeof parsed.data>(
        `/api/learning/teacher/lessons/${lessonId}`,
        parsed.data,
      );
      toast.success("Lesson saved!");
      router.push(`/teacher/courses/${lesson?.sectionId}`);
    } catch (cause) {
      const message = getErrorMessage(cause);
      setError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  }

  const courseBackHref = lesson ? `/teacher/courses/${lesson.sectionId}` : "/teacher/courses";

  return (
    <div className="w-full">
      {loading ? (
        <LoadingState label="Loading lesson workspace…" />
      ) : error && !lesson ? (
        <div className="space-y-4">
          <LinkButton
            href={courseBackHref}
            variant="secondary"
            className="!min-h-8 gap-1.5 px-3 py-1.5 text-xs"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back</span>
          </LinkButton>
          <Notice isError>{error}</Notice>
        </div>
      ) : !lesson ? (
        <div className="space-y-4">
          <LinkButton
            href={courseBackHref}
            variant="secondary"
            className="!min-h-8 gap-1.5 px-3 py-1.5 text-xs"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back</span>
          </LinkButton>
          <Notice isError>This lesson could not be found.</Notice>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-5">
          {/* Compact Top Studio Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
            <div className="flex min-w-0 flex-wrap items-center gap-2.5">
              <LinkButton
                href={courseBackHref}
                variant="secondary"
                className="!min-h-8 gap-1.5 px-3 py-1.5 text-xs"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Back</span>
              </LinkButton>
              {course ? (
                <Chip size="sm">
                  <span className="max-w-[16rem] truncate">{course.title}</span>
                </Chip>
              ) : null}
              <Chip size="sm" tone={lesson.isPublished ? "primary" : "neutral"}>
                {lesson.isPublished ? "Published" : "Draft"}
              </Chip>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <label
                htmlFor="edit-lesson-position"
                data-tooltip="Lesson order in curriculum"
                data-tooltip-pos="bottom"
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-surface px-2.5 text-xs text-muted-foreground"
              >
                <span className="font-mono font-semibold text-primary">#</span>
                <input
                  id="edit-lesson-position"
                  min={1}
                  onChange={(event) => setPosition(Math.max(1, Number(event.target.value) || 1))}
                  required
                  type="number"
                  value={position}
                  className="w-11 bg-transparent text-center font-mono text-xs font-semibold text-foreground outline-none"
                />
              </label>

              <LinkButton
                href={courseBackHref}
                variant="secondary"
                className="!min-h-8 px-3 py-1.5 text-xs"
              >
                Cancel
              </LinkButton>

              <Button
                variant="primary"
                disabled={saving || !title.trim()}
                type="submit"
                className="!min-h-8 gap-1.5 px-3.5 py-1.5 text-xs"
              >
                {saving ? (
                  <LoaderCircle className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Check className="h-3.5 w-3.5" />
                )}
                <span>{saving ? "Saving…" : "Save changes"}</span>
              </Button>
            </div>
          </div>

          {error ? <Notice isError>{error}</Notice> : null}

          {/* Clean Document Title */}
          <div>
            <label htmlFor="edit-lesson-title" className="sr-only">
              Lesson title
            </label>
            <input
              id="edit-lesson-title"
              maxLength={200}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Untitled lesson…"
              required
              value={title}
              className="w-full border-0 border-b border-border/80 bg-transparent px-0.5 pb-3 text-2xl font-bold tracking-tight text-foreground outline-none transition-colors placeholder:text-muted-foreground/45 focus:border-primary sm:text-3xl"
            />
          </div>

          {/* Spacious Full Block Editor */}
          <LerniexEditor
            key={lesson.lessonId}
            embedded
            initialContent={initialDoc ?? undefined}
            onChange={(doc) => setDescription(serializeSourceOfTruth(doc))}
          />
        </form>
      )}
    </div>
  );
}
