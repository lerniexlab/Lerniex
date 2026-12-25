import {
  LegalDocumentLayout,
  type LegalSection,
  type LegalSummaryTile,
} from "@/components/legal/legal-document-layout";

const PRIVACY_SUMMARY: ReadonlyArray<LegalSummaryTile> = [
  {
    num: "01",
    label: "Collection",
    value: "Essential Data Only",
    note: "We store only account, enrollment, and coursework records needed to run your campus workspace.",
  },
  {
    num: "02",
    label: "Sandboxes",
    value: "Isolated Execution",
    note: "Lab runs execute inside isolated containers with strict resource and network boundaries.",
  },
  {
    num: "03",
    label: "Control",
    value: "Session & Deletion",
    note: "Inspect active sessions, revoke devices, or permanently remove your account anytime.",
  },
];

const PRIVACY_SECTIONS: ReadonlyArray<LegalSection> = [
  {
    id: "account-data",
    num: "01",
    title: "Account & Authentication Data",
    paragraphs: [
      "When you register or sign in with Google, GitHub, or email, Lerniex collects only the profile identifiers required to verify your identity and deliver your coursework.",
    ],
    bullets: [
      "Profile details: email address, username, display name, and optional avatar.",
      "Authentication credentials: salted password hashes or third-party OAuth subject IDs.",
      "Active session metadata such as sign-in timestamp and device revocation status.",
    ],
  },
  {
    id: "code-submissions",
    num: "02",
    title: "Code Submissions & Lab Telemetry",
    paragraphs: [
      "Source code, test outputs, and checkpoint submissions are stored solely to grade coursework, display feedback to you and your course faculty, and maintain platform reliability.",
      "Sandbox executions run in ephemeral, isolated environments and are never sold or shared with third-party advertisers.",
    ],
  },
  {
    id: "oauth-providers",
    num: "03",
    title: "Google & GitHub Sign-In",
    paragraphs: [
      "If you choose Google or GitHub authentication, Lerniex requests only minimal identity scope (basic profile and primary email address). We never request write access to your personal repositories or Google Drive.",
    ],
  },
  {
    id: "academic-visibility",
    num: "04",
    title: "Course & Campus Visibility",
    paragraphs: [
      "Your course progress, lab completion status, and exam checkpoints are visible to authorized faculty and department coordinators managing the courses you enroll in.",
    ],
  },
  {
    id: "cookies-security",
    num: "05",
    title: "Cookies & Security Controls",
    paragraphs: [
      "Lerniex uses essential HTTP-only authentication cookies to maintain your signed-in state and local theme preferences. We do not embed third-party ad tracking cookies.",
    ],
    bullets: [
      "Revoke individual active devices anytime inside Account Settings.",
      "Use password reset and verification flows to lock down compromised credentials.",
    ],
  },
  {
    id: "retention-contact",
    num: "06",
    title: "Data Deletion & Contact",
    paragraphs: [
      "You may request account deletion or data export directly from your Account Settings workspace or by emailing support@lerniex.me.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <LegalDocumentLayout
      docType="Privacy Policy"
      headingPrefix="Your privacy,"
      headingHighlight="protected."
      description="How Lerniex collects, safeguards, and limits account, OAuth, and code submission data across campus workspaces."
      effectiveDate="Dec 2026"
      siblingHref="/terms"
      siblingLabel="Read Terms of Service"
      summaryTiles={PRIVACY_SUMMARY}
      sections={PRIVACY_SECTIONS}
    />
  );
}
