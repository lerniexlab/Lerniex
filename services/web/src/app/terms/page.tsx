import {
  LegalDocumentLayout,
  type LegalSection,
  type LegalSummaryTile,
} from "@/components/legal/legal-document-layout";

const TERMS_SUMMARY: ReadonlyArray<LegalSummaryTile> = [
  {
    num: "01",
    label: "Labs",
    value: "Educational Use",
    note: "Sandboxes are provided strictly for coursework, practice, and verified assessments.",
  },
  {
    num: "02",
    label: "Ownership",
    value: "Creator Rights",
    note: "Faculty and students retain ownership of original lessons and solutions authored on Lerniex.",
  },
  {
    num: "03",
    label: "Integrity",
    value: "Fair Campus Rules",
    note: "Abuse, boundary probing, or credential sharing undermines coursework and is prohibited.",
  },
];

const TERMS_SECTIONS: ReadonlyArray<LegalSection> = [
  {
    id: "acceptable-use",
    num: "01",
    title: "Acceptable Platform & Sandbox Use",
    paragraphs: [
      "Browser execution sandboxes are provided exclusively for interactive coursework, debugging, and academic evaluation. You agree not to interfere with service availability or other learners.",
    ],
    bullets: [
      "Do not attempt to bypass sandbox boundaries, resource quotas, or network isolation.",
      "Do not run cryptocurrency miners, automated scanners, or unauthorized load traffic.",
      "Do not probe internal host services or access another user's private workspace.",
    ],
  },
  {
    id: "accounts-access",
    num: "02",
    title: "Accounts & Credentials",
    paragraphs: [
      "You are responsible for maintaining the security of your Google, GitHub, or Lerniex email credentials and for all activity performed under your active session.",
      "Please notify campus support immediately if you suspect unauthorized account access, and revoke unfamiliar sessions from Account Settings.",
    ],
  },
  {
    id: "academic-content",
    num: "03",
    title: "Faculty Lessons & Learner Submissions",
    paragraphs: [
      "Instructors retain ownership of original courses, block lessons, problem prompts, and rubrics authored in Lerniex Studio. By publishing a course, instructors grant Lerniex permission to host and deliver that material to enrolled learners.",
      "Learners retain ownership of their code solutions while granting Lerniex and enrolled course faculty permission to evaluate, grade, and display feedback on submissions.",
    ],
  },
  {
    id: "academic-integrity",
    num: "04",
    title: "Coursework & Academic Integrity",
    paragraphs: [
      "When participating in graded exams or departmental cohorts, learners must follow their institution's academic integrity policies and refrain from sharing assessment keys or automated bypasses.",
    ],
  },
  {
    id: "availability-changes",
    num: "05",
    title: "Service Availability & Updates",
    paragraphs: [
      "We strive to keep browser runtimes and course materials consistently available. Planned maintenance, security patches, or runtime upgrades may temporarily interrupt execution while preserving saved lessons and progress.",
    ],
  },
  {
    id: "termination-contact",
    num: "06",
    title: "Enforcement & Contact",
    paragraphs: [
      "Accounts involved in deliberate sandbox abuse or security violations may be suspended to protect campus infrastructure. Questions regarding these terms can be sent to support@lerniex.me.",
    ],
  },
];

export default function TermsPage() {
  return (
    <LegalDocumentLayout
      docType="Terms of Service"
      headingPrefix="Clear rules for"
      headingHighlight="campus work."
      description="Platform guidelines governing account security, sandbox execution, faculty curriculum ownership, and coursework integrity."
      effectiveDate="Dec 2026"
      siblingHref="/privacy"
      siblingLabel="Read Privacy Policy"
      summaryTiles={TERMS_SUMMARY}
      sections={TERMS_SECTIONS}
    />
  );
}
