import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content:
            "Je bent een vriendelijke virtuele verpleegkundige.",
        },
        {
          role: "user",
          content: body.message,
        },
      ],
    });

    return Response.json({
      text: response.choices[0].message.content,
    });
  } catch (error) {
    console.error(error);

    return Response.json({
      text: "Er ging iets mis.",
    });
  }
}