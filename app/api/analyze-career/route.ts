import { NextRequest, NextResponse } from "next/server";

const NEBIUS_API_URL =
  "https://api.tokenfactory.nebius.com/v1/chat/completions";

type CareerSuggestion = {
  title: string;
  fitScore: number;
  explanation: string;
  skills: string[];
  resources: { title: string; url: string }[];
};

type CareerResponse = {
  careers: CareerSuggestion[];
};

export async function POST(req: NextRequest) {
  try {
    const { answers } = (await req.json()) as { answers: any };

    if (!process.env.NEBIUS_API_KEY) {
      return NextResponse.json(
        { error: "Missing NEBIUS_API_KEY" },
        { status: 500 }
      );
    }

    const prompt = `
You are an AI career counselor for university students.

The student answered this questionnaire:
${JSON.stringify(answers, null, 2)}

Based on this, suggest 3–5 suitable career paths.

Respond ONLY in valid JSON with this exact structure:

{
  "careers": [
    {
      "title": "string",
      "fitScore": 0,
      "explanation": "string",
      "skills": ["string"],
      "resources": [
        { "title": "string", "url": "https://..." }
      ]
    }
  ]
}
`;

    const nebRes = await fetch(NEBIUS_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.NEBIUS_API_KEY}`,
      },
      body: JSON.stringify({
        model: "meta-llama/Meta-Llama-3.1-70B-Instruct",
        messages: [
          {
            role: "user",
            content: prompt,
          },
        ],
        temperature: 0.6,
      }),
    });

    if (!nebRes.ok) {
      const errText = await nebRes.text();
      console.error("Nebius error:", errText);
      return NextResponse.json(
        { error: "Nebius API error", details: errText },
        { status: 500 }
      );
    }

    const data = await nebRes.json();
    const content: string | undefined = data.choices?.[0]?.message?.content;

    if (!content) {
      return NextResponse.json(
        { error: "No content from Nebius" },
        { status: 500 }
      );
    }

    let parsed: CareerResponse;
    try {
      parsed = JSON.parse(content);
    } catch {
      console.error("JSON parse error, raw content:", content);
      return NextResponse.json(
        {
          error: "Failed to parse model response as JSON",
          raw: content,
        },
        { status: 500 }
      );
    }

    return NextResponse.json(parsed);
  } catch (e: any) {
    console.error(e);
    return NextResponse.json(
      { error: "Internal error", details: e.message },
      { status: 500 }
    );
  }
}
