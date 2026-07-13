"use client";

import { useState } from "react";
import posthog from "posthog-js";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export function FeedbackForm() {
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  return (
    <Card className="mx-auto w-full max-w-3xl shadow-none">
      <CardContent className="p-5">
        <form
          className="grid gap-4"
          onSubmit={async (event) => {
            event.preventDefault();
            const formData = new FormData(event.currentTarget);
            const form = event.currentTarget;

            setSubmitted(false);
            setError(null);
            setIsSubmitting(true);

            try {
              const response = await fetch("/api/feedback", {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                  "x-posthog-distinct-id": posthog.get_distinct_id() ?? "",
                },
                body: JSON.stringify({
                  email: String(formData.get("email") ?? ""),
                  comment: String(formData.get("comment") ?? ""),
                  pagePath: `${window.location.pathname}${window.location.search}`
                })
              });

              const data = (await response.json()) as { error?: string };

              if (!response.ok) {
                throw new Error(data.error || "Nepavyko išsiųsti atsiliepimo.");
              }

              posthog.capture("feedback_submitted", {
                page_path: `${window.location.pathname}${window.location.search}`,
              });
              form.reset();
              setSubmitted(true);
            } catch (submissionError) {
              setError(submissionError instanceof Error ? submissionError.message : "Nepavyko išsiųsti atsiliepimo.");
            } finally {
              setIsSubmitting(false);
            }
          }}
        >
          <div className="grid gap-2">
            <label htmlFor="feedback-email" className="text-sm font-medium">
              El. paštas
            </label>
            <Input id="feedback-email" name="email" type="email" placeholder="tavo@email.lt" required disabled={isSubmitting} />
          </div>
          <div className="grid gap-2">
            <label htmlFor="feedback-comment" className="text-sm font-medium">
              Komentaras
            </label>
            <Textarea id="feedback-comment" name="comment" placeholder="Ką reikėtų patobulinti?" required disabled={isSubmitting} />
          </div>
          {submitted ? (
            <p className="text-sm text-muted-foreground">Ačiū, atsiliepimas išsaugotas.</p>
          ) : null}
          {error ? <p className="text-sm text-destructive">{error}</p> : null}
          <Button type="submit" className="w-full sm:w-fit" disabled={isSubmitting}>
            {isSubmitting ? "Siunčiama..." : "Siųsti"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
