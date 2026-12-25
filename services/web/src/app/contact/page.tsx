"use client";

import { SiteLayout } from "@/components/layout/site-layout";
import { Button } from "@/components/ui/buttons/button";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Card, Notice, PageHeader } from "@/components/ui/surface";
import { Mail, MessageSquare, Send } from "lucide-react";
import { type FormEvent, useState } from "react";
import { toast } from "sonner";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState("support");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSent(true);
    toast.success("Message received! Our team will respond shortly.");
  };

  return (
    <SiteLayout>
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <PageHeader
          eyebrow="Contact"
          title="Get in touch with Lerniex"
          description="Questions about cohorts, instructor onboarding, or sandbox infrastructure? Send us a note."
        />

        <div className="grid gap-6 md:grid-cols-12">
          <div className="space-y-4 md:col-span-5">
            <Card className="space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <Mail className="h-4 w-4 text-primary" />
                Direct Support
              </div>
              <p className="text-sm text-muted-foreground">
                Email support@lerniex.me for account, billing, or institution onboarding requests.
              </p>
            </Card>
            <Card className="space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <MessageSquare className="h-4 w-4 text-primary" />
                Instructor Partnerships
              </div>
              <p className="text-sm text-muted-foreground">
                Ready to publish courses? Submit your teacher application directly from Teacher
                Onboarding.
              </p>
            </Card>
          </div>

          <Card className="md:col-span-7">
            {sent ? (
              <Notice tone="success">
                Thanks {name || "there"}! Your inquiry ({topic}) has been logged for our team.
              </Notice>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label htmlFor="contact-name" className="text-sm font-medium">
                      Name
                    </label>
                    <Input
                      id="contact-name"
                      required
                      placeholder="Your name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="contact-email" className="text-sm font-medium">
                      Email
                    </label>
                    <Input
                      id="contact-email"
                      type="email"
                      required
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="contact-topic" className="text-sm font-medium">
                    Topic
                  </label>
                  <Select
                    id="contact-topic"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                  >
                    <option value="support">Account & Technical Support</option>
                    <option value="teacher">Instructor & Cohort Setup</option>
                    <option value="enterprise">Team & Enterprise Sandboxes</option>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="contact-msg" className="text-sm font-medium">
                    Message
                  </label>
                  <Textarea
                    id="contact-msg"
                    required
                    placeholder="How can we help?"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                  />
                </div>
                <Button variant="primary" type="submit" className="w-full">
                  <Send className="h-4 w-4" />
                  Send message
                </Button>
              </form>
            )}
          </Card>
        </div>
      </div>
    </SiteLayout>
  );
}
