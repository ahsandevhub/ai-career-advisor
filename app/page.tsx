"use client";

import { motion } from "framer-motion";
import { useState } from "react";

import { CareerTabs } from "@/components/ai/career-tabs";
import { QuestionCarousel } from "@/components/ai/question-carousel";
import { Answers, CareerResponse } from "@/lib/ai-types";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";
import { Progress } from "@/components/ui/progress";
import { Spinner } from "@/components/ui/spinner";

const defaultAnswers: Answers = {
  interests: "",
  strengths: "",
  cgpa: "",
  favoriteSubjects: "",
  longTermGoal: "",
};

export default function HomePage() {
  const [answers, setAnswers] = useState<Answers>(defaultAnswers);
  const [result, setResult] = useState<CareerResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const completion =
    Object.values(answers).filter((v) => v.trim().length > 0).length /
    Object.keys(answers).length;

  async function analyzeCareers() {
    setDialogOpen(false);
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch("/api/analyze-career", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || "Something went wrong");
      }
      setResult(data as CareerResponse);
    } catch (err: any) {
      setError(err.message || "Request failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <main className="min-h-screen bg-slate-50 text-slate-900 flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-6xl space-y-8">
          {/* Header */}
          <header className="space-y-4 text-center">
            <motion.h1
              className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              AI Career Path Advisor
            </motion.h1>
            <p className="text-sm text-slate-600 max-w-2xl mx-auto">
              Answer a few cards about your interests, strengths and goals, then
              let AI suggest career paths, skills to learn and learning
              resources – tailored just for you.
            </p>

            {/* Progress + HoverCard */}
            <div className="mx-auto flex max-w-md flex-col gap-2">
              <div className="flex items-center justify-between text-xs text-slate-600">
                <span>Profile completeness</span>
                <HoverCard>
                  <HoverCardTrigger asChild>
                    <button className="text-sky-600 underline-offset-2 hover:underline">
                      How is this calculated?
                    </button>
                  </HoverCardTrigger>
                  <HoverCardContent className="w-64 text-xs">
                    We look at how many of the five fields you&apos;ve filled:
                    interests, strengths, academics, favourite subjects and
                    long-term goal. More detail usually leads to better
                    recommendations.
                  </HoverCardContent>
                </HoverCard>
              </div>
              <Progress value={completion * 100} />
            </div>
          </header>

          {/* Layout */}
          <div className="grid gap-6 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] items-start">
            <QuestionCarousel
              answers={answers}
              setAnswers={setAnswers}
              loading={loading}
              onRequestAnalyze={() => setDialogOpen(true)}
            />

            <div className="space-y-3">
              <CareerTabs result={result} />

              {loading && (
                <div className="flex items-center justify-center gap-2 text-xs text-slate-600">
                  <Spinner />
                  <span>Analyzing your profile and generating paths…</span>
                </div>
              )}

              {error && (
                <p className="text-xs text-red-500">
                  {error} – please try again.
                </p>
              )}

              {!loading && !result && !error && (
                <p className="text-xs text-slate-500">
                  You can tweak your answers anytime and request new
                  suggestions.
                </p>
              )}

              {/* Reset button */}
              <Button
                type="button"
                variant="outline"
                className="w-full text-xs"
                onClick={() => {
                  setAnswers(defaultAnswers);
                  setResult(null);
                  setError(null);
                }}
              >
                Reset form
              </Button>
            </div>
          </div>
        </div>
      </main>

      {/* Alert Dialog confirm */}
      <AlertDialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Send your answers to AI?</AlertDialogTitle>
            <AlertDialogDescription>
              We&apos;ll summarize your answers and send them to the AI model
              using the Nebius API. The response will include suggested careers,
              skills and learning resources. You can always edit and ask again
              later.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={loading}>Cancel</AlertDialogCancel>
            <AlertDialogAction disabled={loading} onClick={analyzeCareers}>
              {loading ? "Analyzing..." : "Yes, analyze my profile"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
