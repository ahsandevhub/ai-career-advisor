"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { Answers, CareerResponse } from "@/lib/ai-types";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { ArrowRight, ArrowLeft, Sparkles, RefreshCw } from "lucide-react";

const defaultAnswers: Answers = {
  interests: "",
  strengths: "",
  cgpa: "",
  favoriteSubjects: "",
  longTermGoal: "",
};

type ViewState = "welcome" | "questions" | "analyzing" | "results";

export default function HomePage() {
  const [view, setView] = useState<ViewState>("welcome");
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Answers>(defaultAnswers);
  const [result, setResult] = useState<CareerResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedCareerIndex, setSelectedCareerIndex] = useState(0);

  const questions = [
    {
      id: "interests",
      title: "What are your interests?",
      subtitle: "Tell us what excites you",
      placeholder: "e.g., web development, AI, robotics, design, gaming...",
      type: "textarea" as const,
    },
    {
      id: "strengths",
      title: "What are your strengths?",
      subtitle: "What do you excel at?",
      placeholder: "e.g., problem solving, communication, mathematics, creativity...",
      type: "textarea" as const,
    },
    {
      id: "cgpa",
      title: "Academic Performance",
      subtitle: "How are you doing academically?",
      placeholder: "e.g., 3.8 GPA, or 'strong', 'average', etc.",
      type: "input" as const,
    },
    {
      id: "favoriteSubjects",
      title: "Favorite Subjects",
      subtitle: "Which topics do you enjoy most?",
      placeholder: "e.g., algorithms, databases, machine learning, UI/UX...",
      type: "textarea" as const,
    },
    {
      id: "longTermGoal",
      title: "Long-term Goal",
      subtitle: "Where do you see yourself?",
      placeholder: "e.g., backend engineer at a tech startup, AI researcher, startup founder...",
      type: "textarea" as const,
    },
  ];

  const currentQuestion = questions[questionIndex];
  const currentAnswer = answers[currentQuestion?.id as keyof Answers] || "";
  const isLastQuestion = questionIndex === questions.length - 1;

  async function analyzeCareers() {
    setView("analyzing");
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
      setView("results");
      setSelectedCareerIndex(0);
    } catch (err: any) {
      setError(err.message || "Request failed");
      setView("questions");
    } finally {
      setLoading(false);
    }
  }

  function handleNext() {
    if (isLastQuestion) {
      analyzeCareers();
    } else {
      setQuestionIndex((prev) => prev + 1);
    }
  }

  function handleBack() {
    if (questionIndex > 0) {
      setQuestionIndex((prev) => prev - 1);
    }
  }

  function resetAll() {
    setView("welcome");
    setQuestionIndex(0);
    setAnswers(defaultAnswers);
    setResult(null);
    setError(null);
    setSelectedCareerIndex(0);
  }

  const pageVariants = {
    initial: { opacity: 0, scale: 0.95 },
    animate: { opacity: 1, scale: 1 },
    exit: { opacity: 0, scale: 1.05 },
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 text-white flex items-center justify-center p-6">
      <AnimatePresence mode="wait">
        {/* Welcome Screen */}
        {view === "welcome" && (
          <motion.div
            key="welcome"
            variants={pageVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{ duration: 0.3 }}
            className="w-full max-w-4xl"
          >
            <div className="bg-white/10 backdrop-blur-xl rounded-3xl p-12 md:p-16 shadow-2xl border border-white/20">
              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="text-center space-y-8"
              >
                <div className="inline-flex items-center justify-center w-20 h-20 bg-purple-500/20 rounded-full mb-4">
                  <Sparkles className="w-10 h-10 text-purple-300" />
                </div>
                <h1 className="text-5xl md:text-7xl font-bold tracking-tight">
                  AI Career Advisor
                </h1>
                <p className="text-xl md:text-2xl text-white/80 max-w-2xl mx-auto leading-relaxed">
                  Discover your perfect career path with AI-powered insights tailored to your unique strengths and goals
                </p>
                <div className="pt-8">
                  <Button
                    onClick={() => setView("questions")}
                    size="lg"
                    className="text-xl px-10 py-7 bg-purple-600 hover:bg-purple-700 text-white rounded-2xl shadow-lg hover:shadow-xl transition-all"
                  >
                    Get Started
                    <ArrowRight className="ml-3 w-6 h-6" />
                  </Button>
                </div>
              </motion.div>
            </div>
          </motion.div>
        )}

        {/* Questions Screen */}
        {view === "questions" && currentQuestion && (
          <motion.div
            key={`question-${questionIndex}`}
            variants={pageVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{ duration: 0.3 }}
            className="w-full max-w-4xl"
          >
            <div className="bg-white/10 backdrop-blur-xl rounded-3xl p-12 md:p-16 shadow-2xl border border-white/20">
              <div className="space-y-8">
                {/* Progress indicator */}
                <div className="flex items-center justify-between text-sm text-white/60">
                  <span>Question {questionIndex + 1} of {questions.length}</span>
                  <span>{Math.round(((questionIndex + 1) / questions.length) * 100)}%</span>
                </div>

                {/* Progress bar */}
                <div className="h-2 bg-white/20 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-gradient-to-r from-purple-500 to-pink-500"
                    initial={{ width: 0 }}
                    animate={{ width: `${((questionIndex + 1) / questions.length) * 100}%` }}
                    transition={{ duration: 0.5 }}
                  />
                </div>

                {/* Question */}
                <div className="space-y-4">
                  <h2 className="text-4xl md:text-5xl font-bold">
                    {currentQuestion.title}
                  </h2>
                  <p className="text-xl md:text-2xl text-white/70">
                    {currentQuestion.subtitle}
                  </p>
                </div>

                {/* Input */}
                <div className="pt-4">
                  {currentQuestion.type === "textarea" ? (
                    <Textarea
                      value={currentAnswer}
                      onChange={(e) =>
                        setAnswers((prev) => ({
                          ...prev,
                          [currentQuestion.id]: e.target.value,
                        }))
                      }
                      placeholder={currentQuestion.placeholder}
                      className="text-xl md:text-2xl p-6 bg-white/10 border-white/30 text-white placeholder:text-white/40 rounded-2xl min-h-[200px] focus:bg-white/15 transition-colors"
                      autoFocus
                    />
                  ) : (
                    <Input
                      value={currentAnswer}
                      onChange={(e) =>
                        setAnswers((prev) => ({
                          ...prev,
                          [currentQuestion.id]: e.target.value,
                        }))
                      }
                      placeholder={currentQuestion.placeholder}
                      className="text-xl md:text-2xl p-6 bg-white/10 border-white/30 text-white placeholder:text-white/40 rounded-2xl focus:bg-white/15 transition-colors"
                      autoFocus
                    />
                  )}
                </div>

                {/* Navigation */}
                <div className="flex gap-4 pt-8">
                  {questionIndex > 0 && (
                    <Button
                      onClick={handleBack}
                      variant="outline"
                      size="lg"
                      className="text-lg px-8 py-6 bg-white/10 hover:bg-white/20 text-white border-white/30 rounded-xl"
                    >
                      <ArrowLeft className="mr-2 w-5 h-5" />
                      Back
                    </Button>
                  )}
                  <Button
                    onClick={handleNext}
                    size="lg"
                    disabled={!currentAnswer.trim()}
                    className="flex-1 text-lg px-8 py-6 bg-purple-600 hover:bg-purple-700 text-white rounded-xl disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isLastQuestion ? "Analyze My Profile" : "Next"}
                    <ArrowRight className="ml-2 w-5 h-5" />
                  </Button>
                </div>

                {error && (
                  <p className="text-red-300 text-center text-lg">{error}</p>
                )}
              </div>
            </div>
          </motion.div>
        )}

        {/* Analyzing Screen */}
        {view === "analyzing" && (
          <motion.div
            key="analyzing"
            variants={pageVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{ duration: 0.3 }}
            className="w-full max-w-4xl"
          >
            <div className="bg-white/10 backdrop-blur-xl rounded-3xl p-12 md:p-16 shadow-2xl border border-white/20">
              <div className="text-center space-y-8">
                <Spinner className="w-16 h-16 mx-auto" />
                <h2 className="text-4xl md:text-5xl font-bold">
                  Analyzing Your Profile
                </h2>
                <p className="text-xl md:text-2xl text-white/70">
                  Our AI is crafting personalized career recommendations just for you...
                </p>
              </div>
            </div>
          </motion.div>
        )}

        {/* Results Screen */}
        {view === "results" && result && (
          <motion.div
            key="results"
            variants={pageVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{ duration: 0.3 }}
            className="w-full max-w-5xl"
          >
            <div className="bg-white/10 backdrop-blur-xl rounded-3xl p-12 md:p-16 shadow-2xl border border-white/20">
              <div className="space-y-8">
                <div className="text-center space-y-4">
                  <h2 className="text-4xl md:text-5xl font-bold">
                    Your Career Paths
                  </h2>
                  <p className="text-xl text-white/70">
                    Swipe through {result.careers.length} personalized recommendations
                  </p>
                </div>

                {/* Career Cards Navigation */}
                <div className="flex items-center justify-center gap-2">
                  {result.careers.map((_, idx) => (
                    <button
                      key={idx}
                      onClick={() => setSelectedCareerIndex(idx)}
                      className={`h-2 rounded-full transition-all ${
                        idx === selectedCareerIndex
                          ? "w-12 bg-purple-500"
                          : "w-2 bg-white/30 hover:bg-white/50"
                      }`}
                    />
                  ))}
                </div>

                {/* Current Career Card */}
                <AnimatePresence mode="wait">
                  <motion.div
                    key={selectedCareerIndex}
                    initial={{ opacity: 0, x: 100 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -100 }}
                    transition={{ duration: 0.3 }}
                    className="space-y-6"
                  >
                    {(() => {
                      const career = result.careers[selectedCareerIndex];
                      return (
                        <>
                          {/* Career Title & Score */}
                          <div className="text-center space-y-4 pb-6 border-b border-white/20">
                            <h3 className="text-3xl md:text-4xl font-bold">
                              {career.title}
                            </h3>
                            <div className="inline-flex items-center gap-3 px-6 py-3 bg-purple-500/30 rounded-full">
                              <span className="text-5xl font-bold text-purple-300">
                                {career.fitScore}%
                              </span>
                              <span className="text-lg text-white/80">Match</span>
                            </div>
                          </div>

                          {/* Explanation */}
                          <div className="space-y-3">
                            <h4 className="text-2xl font-semibold text-purple-300">
                              Why This Path?
                            </h4>
                            <p className="text-xl text-white/80 leading-relaxed">
                              {career.explanation}
                            </p>
                          </div>

                          {/* Skills */}
                          {career.skills && career.skills.length > 0 && (
                            <div className="space-y-3">
                              <h4 className="text-2xl font-semibold text-purple-300">
                                Key Skills
                              </h4>
                              <div className="flex flex-wrap gap-3">
                                {career.skills.map((skill, idx) => (
                                  <span
                                    key={idx}
                                    className="px-5 py-2 bg-white/10 rounded-full text-lg text-white/90 border border-white/20"
                                  >
                                    {skill}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Resources */}
                          {career.resources && career.resources.length > 0 && (
                            <div className="space-y-3">
                              <h4 className="text-2xl font-semibold text-purple-300">
                                Learning Resources
                              </h4>
                              <div className="space-y-2">
                                {career.resources.map((resource, idx) => (
                                  <a
                                    key={idx}
                                    href={resource.url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="block p-4 bg-white/10 hover:bg-white/20 rounded-xl border border-white/20 transition-colors"
                                  >
                                    <span className="text-lg text-purple-300 hover:text-purple-200">
                                      {resource.title} →
                                    </span>
                                  </a>
                                ))}
                              </div>
                            </div>
                          )}
                        </>
                      );
                    })()}
                  </motion.div>
                </AnimatePresence>

                {/* Navigation Buttons */}
                <div className="flex gap-4 pt-6">
                  {selectedCareerIndex > 0 && (
                    <Button
                      onClick={() => setSelectedCareerIndex((prev) => prev - 1)}
                      variant="outline"
                      size="lg"
                      className="flex-1 text-lg px-8 py-6 bg-white/10 hover:bg-white/20 text-white border-white/30 rounded-xl"
                    >
                      <ArrowLeft className="mr-2 w-5 h-5" />
                      Previous
                    </Button>
                  )}
                  {selectedCareerIndex < result.careers.length - 1 && (
                    <Button
                      onClick={() => setSelectedCareerIndex((prev) => prev + 1)}
                      size="lg"
                      className="flex-1 text-lg px-8 py-6 bg-purple-600 hover:bg-purple-700 text-white rounded-xl"
                    >
                      Next Career
                      <ArrowRight className="ml-2 w-5 h-5" />
                    </Button>
                  )}
                </div>

                {/* Reset Button */}
                <div className="pt-6 border-t border-white/20">
                  <Button
                    onClick={resetAll}
                    variant="outline"
                    size="lg"
                    className="w-full text-lg px-8 py-6 bg-white/10 hover:bg-white/20 text-white border-white/30 rounded-xl"
                  >
                    <RefreshCw className="mr-2 w-5 h-5" />
                    Start Over
                  </Button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
