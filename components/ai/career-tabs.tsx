"use client";

import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CareerResponse } from "@/lib/ai-types";

type CareerTabsProps = {
  result: CareerResponse | null;
};

export function CareerTabs({ result }: CareerTabsProps) {
  if (!result) {
    return (
      <Card className="flex min-h-[260px] items-center justify-center border-slate-200 bg-white text-sm text-slate-500">
        Fill the questionnaire and click “Get Career Suggestions” to see
        recommendations here.
      </Card>
    );
  }

  const first = result.careers[0];

  return (
    <Card className="border-slate-200 bg-white p-4 shadow-sm">
      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="skills">Skills</TabsTrigger>
          <TabsTrigger value="resources">Resources</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-4 space-y-3">
          {result.careers.map((c) => (
            <div
              key={c.title}
              className="rounded-lg border border-slate-200 bg-slate-50 p-3"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-semibold text-slate-900">
                  {c.title}
                </p>
                <span className="text-xs font-medium text-slate-600">
                  {c.fitScore}% match
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-600">{c.explanation}</p>
            </div>
          ))}
        </TabsContent>

        <TabsContent value="skills" className="mt-4 space-y-2">
          {!first?.skills.length ? (
            <p className="text-xs text-slate-500">
              The AI did not return a skills list.
            </p>
          ) : (
            <ul className="flex flex-wrap gap-1.5">
              {first.skills.map((s) => (
                <li
                  key={s}
                  className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-800"
                >
                  {s}
                </li>
              ))}
            </ul>
          )}
        </TabsContent>

        <TabsContent value="resources" className="mt-4 space-y-2">
          {!first?.resources.length ? (
            <p className="text-xs text-slate-500">
              The AI did not return resource links.
            </p>
          ) : (
            <ul className="space-y-1.5">
              {first.resources.map((r) => (
                <li key={r.url} className="text-xs">
                  <a
                    href={r.url}
                    target="_blank"
                    rel="noreferrer"
                    className="font-medium text-sky-600 underline underline-offset-2 hover:text-sky-700"
                  >
                    {r.title}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </TabsContent>
      </Tabs>
    </Card>
  );
}
