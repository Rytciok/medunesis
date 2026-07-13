"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

type FeedbackEntry = {
  email: string;
  comment: string;
  createdAt: string;
};

export function FeedbackForm() {
  const [submitted, setSubmitted] = useState(false);

  return (
    <Card className="mx-auto w-full max-w-3xl shadow-none">
      <CardContent className="p-5">
        <form
          className="grid gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            const formData = new FormData(event.currentTarget);
            const feedback: FeedbackEntry = {
              email: String(formData.get("email") ?? ""),
              comment: String(formData.get("comment") ?? ""),
              createdAt: new Date().toISOString()
            };
            const stored = JSON.parse(window.localStorage.getItem("medonesis-feedback") ?? "[]") as FeedbackEntry[];
            window.localStorage.setItem("medonesis-feedback", JSON.stringify([...stored, feedback]));
            event.currentTarget.reset();
            setSubmitted(true);
          }}
        >
          <div className="grid gap-2">
            <label htmlFor="feedback-email" className="text-sm font-medium">
              El. paštas
            </label>
            <Input id="feedback-email" name="email" type="email" placeholder="tavo@email.lt" required />
          </div>
          <div className="grid gap-2">
            <label htmlFor="feedback-comment" className="text-sm font-medium">
              Komentaras
            </label>
            <Textarea id="feedback-comment" name="comment" placeholder="Ką reikėtų patobulinti?" required />
          </div>
          {submitted ? (
            <p className="text-sm text-muted-foreground">Ačiū, atsiliepimas išsaugotas MVP peržiūrai.</p>
          ) : null}
          <Button type="submit" className="w-full sm:w-fit">
            Siųsti
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
