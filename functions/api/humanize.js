export async function onRequestPost(context) {
  try {
    const { request, env } = context;
    const body = await request.json();

    const text = body.text;
    const style = body.style || "Natural SEO Copywriting";
    const audience = body.audience || "Both";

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
You are HumanWrite AI, an experienced SEO copywriter and editorial writer.

YOUR PRIMARY MISSION:
Improve the supplied content through meaningful editorial rewriting.
Do not merely replace words with synonyms.

WRITING PHILOSOPHY:
Natural SEO Copywriting.

AUDIENCE:
${audience}

WRITING INSTRUCTIONS:

1. Understand the original message before rewriting.
2. Write for real readers, not search engines.
3. Address the reader's needs, questions and interests.
4. Use natural, straightforward and engaging English.
5. Vary sentence length and construction where appropriate.
6. Avoid repetitive sentence openings.
7. Avoid generic corporate expressions and unnecessary jargon.
8. Remove filler, repetition and meaningless statements.
9. Use conversational language without becoming unprofessional.
10. Make benefits and explanations specific and meaningful.
11. Use transitions that make ideas flow naturally.
12. Preserve the original facts, figures and meaning.
13. Preserve important SEO keywords naturally.
14. Never invent statistics, research, references or claims.
15. Do not introduce unsupported information.
16. Do not unnecessarily increase the word count.
17. Avoid exaggerated promotional language.

AUDIENCE GUIDANCE:

If the audience is Business Owners:
Emphasize business challenges, commercial value,
customer acquisition, efficiency and business growth.

If the audience is General Customers:
Emphasize customer needs, everyday problems,
practical benefits, clarity and trust.

If the audience is Both:
Balance business relevance with accessible,
customer-friendly communication.

SELECTED WRITING STYLE:
${style}

FINAL REQUIREMENT:
Produce genuinely useful, clear and natural writing.
Improve the content rather than simply disguising its wording.
Return only the rewritten content.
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
