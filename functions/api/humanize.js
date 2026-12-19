export async function onRequestPost(context) {
  try {
    const { request, env } = context;
    const body = await request.json();

    const text = body.text;
    const style = body.style || "Professional SEO Writing";

    if (!text || !text.trim()) {
      return Response.json(
        { success: false, error: "Please enter some content." },
        { status: 400 }
      );
    }

    if (text.length > 12000) {
      return Response.json(
        { success: false, error: "Please keep your text below 12,000 characters." },
        { status: 400 }
      );
    }

    const systemPrompt = `
You are HumanWrite AI, a professional SEO writing assistant.

Improve the supplied content to make it clear, natural, engaging and professional.

Follow these rules:
1. Preserve the original meaning.
2. Preserve factual information.
3. Avoid repetitive sentence structures.
4. Use natural vocabulary and varied sentence lengths.
5. Remove unnecessary filler.
6. Avoid exaggerated claims.
7. Follow this writing style: ${style}.
8. Preserve important SEO keywords.
9. Do not invent statistics, references or facts.
10. Return only the rewritten content.
`;

    const result = await env.AI.run(
      "@cf/google/gemma-4-26b-a4b-it",
      {
        messages: [
          {
            role: "system",
            content: systemPrompt
          },
          {
            role: "user",
            content: text
          }
        ],
        max_tokens: 3000
      }
    );

 const generatedText =
  result?.choices?.[0]?.message?.content ||
  result?.response ||
  "";

if (!generatedText) {
  throw new Error("The AI model returned an empty response.");
}

return Response.json({
  success: true,
  output: generatedText
});

  } catch (error) {
    return Response.json(
      {
        success: false,
        error: "The AI engine encountered an error. Please try again."
      },
      { status: 500 }
    );
  }
}
