"use client";

import { Answers } from "@/lib/ai-types";
import * as React from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "@/components/ui/carousel";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Info } from "lucide-react";

type QuestionCarouselProps = {
  answers: Answers;
  setAnswers: React.Dispatch<React.SetStateAction<Answers>>;
  loading: boolean;
  onRequestAnalyze: () => void; // opens AlertDialog in page
};

export function QuestionCarousel({
  answers,
  setAnswers,
  loading,
  onRequestAnalyze,
}: QuestionCarouselProps) {
  const [api, setApi] = React.useState<CarouselApi | undefined>();
  const [current, setCurrent] = React.useState(1);
  const [count, setCount] = React.useState(0);

  React.useEffect(() => {
    if (!api) return;

    setCount(api.scrollSnapList().length);
    setCurrent(api.selectedScrollSnap() + 1);

    api.on("select", () => {
      setCurrent(api.selectedScrollSnap() + 1);
    });
  }, [api]);

  return (
    <div className="space-y-3">
      <Card className="border-slate-200 bg-white shadow-sm">
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center justify-between text-base font-semibold text-slate-900">
            Quick Questionnaire
            <span className="text-xs font-medium text-slate-500">
              Card {current} of {count}
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Carousel setApi={setApi} className="w-full">
            <CarouselContent>
              {/* Card 1 */}
              <CarouselItem>
                <div className="space-y-3">
                  <p className="text-sm font-medium text-slate-800">
                    Your interests & strengths
                  </p>
                  <Textarea
                    className="text-sm"
                    placeholder="What are your main interests? (e.g. web dev, AI, robotics, design)"
                    value={answers.interests}
                    onChange={(e) =>
                      setAnswers((prev) => ({
                        ...prev,
                        interests: e.target.value,
                      }))
                    }
                    rows={3}
                  />
                  <Textarea
                    className="text-sm"
                    placeholder="What are your strengths? (e.g. problem solving, communication, math)"
                    value={answers.strengths}
                    onChange={(e) =>
                      setAnswers((prev) => ({
                        ...prev,
                        strengths: e.target.value,
                      }))
                    }
                    rows={3}
                  />
                </div>
              </CarouselItem>

              {/* Card 2 */}
              <CarouselItem>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-slate-800">
                      Academic performance
                    </p>
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <button
                            type="button"
                            className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-500"
                          >
                            <Info className="h-3.5 w-3.5" />
                          </button>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p className="text-xs">
                            You can share CGPA, grade range or just “average /
                            strong / weak”.
                          </p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </div>
                  <Input
                    className="text-sm"
                    placeholder="Current CGPA / academic performance"
                    value={answers.cgpa}
                    onChange={(e) =>
                      setAnswers((prev) => ({
                        ...prev,
                        cgpa: e.target.value,
                      }))
                    }
                  />
                  <Textarea
                    className="text-sm"
                    placeholder="Which subjects or topics do you enjoy the most?"
                    value={answers.favoriteSubjects}
                    onChange={(e) =>
                      setAnswers((prev) => ({
                        ...prev,
                        favoriteSubjects: e.target.value,
                      }))
                    }
                    rows={3}
                  />
                </div>
              </CarouselItem>

              {/* Card 3 */}
              <CarouselItem>
                <div className="space-y-3">
                  <p className="text-sm font-medium text-slate-800">
                    Your long-term goal
                  </p>
                  <Textarea
                    className="text-sm"
                    placeholder="What is your long-term goal? (e.g. backend engineer, AI researcher, startup founder)"
                    value={answers.longTermGoal}
                    onChange={(e) =>
                      setAnswers((prev) => ({
                        ...prev,
                        longTermGoal: e.target.value,
                      }))
                    }
                    rows={4}
                  />
                  <p className="text-xs text-slate-500">
                    Tip: Mention things like preferred country, work style
                    (remote/office), or dream company if you want.
                  </p>
                </div>
              </CarouselItem>

              {/* Card 4 – Review & submit */}
              <CarouselItem>
                <div className="space-y-3">
                  <p className="text-sm font-medium text-slate-800">
                    Review & ask AI
                  </p>
                  <p className="text-xs text-slate-500">
                    We&apos;ll send a summary of your answers to the AI model
                    and get a personalized list of roles, skills and learning
                    resources.
                  </p>
                  <Button
                    type="button"
                    className="w-full"
                    disabled={loading}
                    onClick={onRequestAnalyze}
                  >
                    {loading ? "Analyzing..." : "Get Career Suggestions"}
                  </Button>
                </div>
              </CarouselItem>
            </CarouselContent>

            <CarouselPrevious />
            <CarouselNext />
          </Carousel>
        </CardContent>
      </Card>

      <p className="text-center text-xs text-slate-500">
        Use the arrows or swipe to move between cards.
      </p>
    </div>
  );
}
