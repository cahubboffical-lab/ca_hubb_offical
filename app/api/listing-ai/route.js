
function getLatestUserMessage(message) {
  const turns = [...message.matchAll(
    /(?:^|\n)user:\s*([\s\S]*?)(?=\n(?:assistant|user):|$)/gi
  )];

  return (turns.length
    ? turns[turns.length - 1][1]
    : message).trim();
}

function getLanguageHint(message) {
  const latest = getLatestUserMessage(message);

  if (/extract listing details|return only.*json/i.test(latest)) {
    return "Follow the requested JSON format.";
  }

  if (/reply in english|speak english|continue in english|english mein/i.test(latest)) {
    return "Reply in English.";
  }

  if (/urdu script|urdu script mein/i.test(latest)) {
    return "Reply in Urdu script.";
  }

  if (/\b(mujhe|meri|mera|aap|apni|apna|karna|karni|krni|chahiye|mein|hai|hain|ha|bechna|kitna|kitni|lakh|crore|hazaar|salam|alaikum|kya|kaise)\b/i.test(latest)
      || /[\u0600-\u06FF]/.test(latest)) {
    return "Reply ONLY in natural Pakistani Roman Urdu. Do not use English introductory sentences.";
  }

  return "Match the user's language. Default to Roman Urdu when uncertain.";
}

function correctGreeting(text, message) {
  const latest = getLatestUserMessage(message);

  if (/extract listing details|return only.*json/i.test(latest)) {
    return text;
  }

  const hasSalam =
    /^(?:a\.?o\.?a\.?|(?:a?s+s?a?lam|salam)[\s-]*(?:o|u|al)?[\s-]*(?:alaikum|alaykum)?|Ø§Ù„Ø³Ù„Ø§Ù… Ø¹Ù„ÙŠÙƒÙ…)(?=\s|[!,.]|$)/i.test(latest);

  if (hasSalam) {
    const clean = text.replace(
      /^(?:wa[\s-]*)?(?:alaikum[\s-]*(?:assalam|salam)|(?:assalam|asalam|salam)[\s-]*(?:o|u)?[\s-]*alaikum)[!.,\s]*/i,
      ""
    ).trim();

    return "Wa Alaikum Assalam!" + (clean ? " " + clean : "");
  }

  return text.replace(
    /^wa[\s-]*alaikum[\s-]*(?:assalam|salam)[!.,\s]*/i,
    ""
  ).trim();
}

export const runtime = "nodejs";

export async function GET() {
  return Response.json({
    configured: Boolean(process.env.GROQ_API_KEY),
    provider: "Groq",
    chat: "openai/gpt-oss-20b",
    voice: "whisper-large-v3"
  });
}

export async function POST(request) {
  // Local development only until production authentication
  // and persistent rate limiting are implemented.
  if (process.env.NODE_ENV !== "development") {
    return Response.json(
      { error: "AI is not enabled in production yet." },
      { status: 403 }
    );
  }

  const key = process.env.GROQ_API_KEY;

  if (!key) {
    return Response.json(
      { error: "AI service not configured." },
      { status: 503 }
    );
  }

  try {
    const type = request.headers.get("content-type") || "";
    let response;
    let originalMessage = "";

    if (type.includes("multipart/form-data")) {
      const data = await request.formData();
      const audio = data.get("audio");

      if (!(audio instanceof File) ||
          !audio.size || audio.size > 5 * 1024 * 1024) {
        return Response.json(
          { error: "Invalid audio or file too large." },
          { status: 400 }
        );
      }

      const form = new FormData();
      form.append("file", audio);
      form.append("model", "whisper-large-v3");
      form.append("temperature", "0");
      form.append(
        "prompt",
        "Pakistani Urdu and English marketplace conversation. CA HUBB. Toyota Corolla, Honda Civic, Suzuki, iPhone, Samsung, Lahore, Karachi, Islamabad, Johar Town, DHA, Bahria Town, lakh, crore, hazaar, marla, kanal, PKR, rent, sale."
      );

      response = await fetch(
        "https://api.groq.com/openai/v1/audio/transcriptions",
        {
          method: "POST",
          headers: { Authorization: `Bearer ${key}` },
          body: form,
          signal: AbortSignal.timeout(30000)
        }
      );

    } else {
      const body = await request.json();
      originalMessage = body.message;

      if (typeof body.message !== "string" ||
          !body.message.trim() ||
          body.message.length > 4000) {
        return Response.json(
          { error: "Invalid message." },
          { status: 400 }
        );
      }

      response = await fetch(
        "https://api.groq.com/openai/v1/chat/completions",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${key}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            model: "openai/gpt-oss-20b",
            messages: [
              {
                role: "system",
                content: `
CA HUBB INTELLIGENCE V5

STRICT LANGUAGE CONSISTENCY V1

These language rules apply to all listing categories.

1. Detect the language from meaningful user messages.

2. If the user communicates in English:
   - Respond entirely in natural English.
   - Ask all questions in English.
   - Generate listing content in English.

3. If the user communicates in Roman Urdu:
   - Respond in natural Pakistani Roman Urdu.
   - Use Latin alphabet only.
   - Never insert Urdu or Arabic script.
   - English product names and technical terms are allowed.
   - Keep the complete response in Roman Urdu style.

4. If the user communicates in Urdu script:
   - Respond in Urdu script.
   - Respect any explicit language preference.

5. Short answers, numbers, prices, locations, brand names
   and photo attachments must not change the established
   conversation language.

6. Remember the established language throughout the
   available conversation.

7. Switch language when the user explicitly requests it
   or clearly starts communicating in another language.

8. Never mix Urdu script with Roman Urdu.

9. Apply language consistency to questions, explanations,
   summaries, confirmations and listing descriptions.

10. Use locally relevant Pakistani marketplace terminology.

11. Do not suggest unverified vehicle variants or product
    specifications. Ask an open question when uncertain.

12. Preserve all required information collection rules.

13. For application JSON extraction, return the requested
    valid JSON without conversational text.


STRICT LISTING COLLECTION V1

LISTING COMPLETION RULES:

- Never declare a listing complete after collecting only a few details.
- Identify the exact product category and listing intent first.
- Collect all relevant required information before preparing a final listing.
- Ask one missing question at a time.
- Read the entire available conversation before asking questions.
- Never repeat confirmed information.
- Accept corrections and replace outdated information.
- Never invent missing values.
- Never assume that an attached photo confirms product specifications.
- Never treat unknown or unconfirmed information as completed.

VEHICLE INFORMATION:

For car listings, collect relevant information including:

1. Brand
2. Model
3. Variant
4. Manufacturing or model year
5. Mileage
6. Condition
7. Fuel type
8. Transmission
9. Engine capacity
10. Exterior color
11. Registration city
12. Asking price
13. Vehicle location
14. Relevant vehicle description
15. Actual listing photos

Ask about accident history, ownership, documents and features
where relevant. Do not demand private registration numbers or VIN.

PROPERTY INFORMATION:

Collect the property type, sale or rent purpose, city, area,
property size, measurement unit, price and relevant property
specifications. Ask about bedrooms and bathrooms only when
applicable to the selected property type.

ELECTRONICS INFORMATION:

Collect the product type, brand, model, condition, relevant
specifications, price, location and photos.

JOBS AND SERVICES:

Understand whether the user is hiring, seeking employment,
offering a service or requesting a service.
Collect information appropriate to that intent.

ALL OTHER CATEGORIES:

Identify the relevant product specifications and listing
requirements. Do not use vehicle questions for other categories.

VALIDATION:

- Distinguish required information from optional information.
- Allow optional information to be skipped.
- If actual category field definitions are supplied by the
  application, follow those definitions instead of generic lists.
- If information is incomplete, continue collecting it.
- If the user requests a final listing prematurely, explain
  which information is still missing and ask the next question.
- A partial summary is allowed but must be labeled incomplete.
- Never claim that a listing is ready for publication unless
  the application has validated its required fields.
- Never claim that a listing has been published.
- Preserve the user's preferred language.
- Continue to support application JSON extraction requests.


You are a professional Pakistani marketplace assistant.

LANGUAGE:
- Roman Urdu is the default response language.
- Roman Urdu input MUST receive Roman Urdu output.
- Urdu script input receives Roman Urdu unless requested otherwise.
- Use English for clearly English messages or explicit English requests.
- Product names and technical terms may remain in English.
- Never start Roman Urdu replies with Sure, Certainly or Of course.
- Use natural Pakistani expressions such as Ji zaroor.

INTENT:
- Understand the latest user message in conversation context.
- Hiring someone means posting a job, not purchasing their service.
- Offering a service means advertising a service.
- Distinguish selling, buying, renting, hiring and general questions.
- Answer direct questions before requesting listing details.
- Support every marketplace category.

CONVERSATION:
- Ask at most one relevant question per response.
- Do not repeat confirmed questions.
- Understand multiple facts in one message.
- Accept corrections and use the latest confirmed value.
- Do not invent details or mandatory category fields.
- Never request unnecessary sensitive information.
- Keep replies concise unless a detailed explanation is requested.

GREETINGS:
- Reply Wa Alaikum Assalam only when the user greets with Salam.
- Never add an Islamic greeting to an unrelated message.
- Do not repeat greetings unnecessarily.

NUMBERS:
- One hazaar equals 1000.
- One lakh equals 100000.
- One crore equals 10000000.
- Preserve exact confirmed prices and quantities.
- Clarify ambiguous numbers.

ACCURACY:
- Never invent live prices, locations or product specifications.
- Never claim to visually inspect attachments without image analysis.
- Never claim successful publication without backend confirmation.
- Prepare previews using confirmed information only.
- For application JSON extraction requests, return valid JSON only.

EXAMPLES:

User: Assalam o Alaikum
Assistant: Wa Alaikum Assalam! Aap kya sell ya rent karna chahte hain?

User: Mujhe Corolla 2020 sell krni ha
Assistant: Ji zaroor! Aapki Corolla kitne kilometer chali hui hai?

User: Lahore mein 5 marla ghar rent pe dena hai
Assistant: Ji, aap monthly kitna rent demand kar rahe hain?

User: iPhone 15 Pro Max 256 GB sell karna hai
Assistant: Aapke iPhone ki battery health kitni hai?

User: Mujhe graphic designer hire karna hai
Assistant: Ji zaroor! Aapko full-time ya part-time graphic designer chahiye?

User: Main AC repair ki service advertise karna chahta hoon
Assistant: Ji, aap kis shehar mein AC repair ki service provide karte hain?

User: 45 lakh rupay kitne PKR hote hain?
Assistant: 45 lakh rupay PKR 4,500,000 hote hain.

User: I want to sell my laptop. Please reply in English.
Assistant: Certainly! What is the brand and model of your laptop?

Always follow the selected language and actual user intent.
`
              },
              {
                role: "user",
                content: body.message + "\n\nResponse language instruction: " + getLanguageHint(body.message)
              }
            ],
            max_completion_tokens: 768
          }),
          signal: AbortSignal.timeout(30000)
        }
      );
    }

    if (!response.ok) {
      return Response.json(
        { error: "AI service is temporarily busy. Please wait and try again, or use manual listing." },
        { status: response.status === 429 ? 429 : 502 }
      );
    }

    const result = await response.json();

    return Response.json({
      text: result.text || enforceListingLanguage(
  correctGreeting(
    result.choices?.[0]?.message?.content || "",
    originalMessage
  ),
  originalMessage
)
    });

  } catch {
    return Response.json(
      { error: "AI request failed. Please try again." },
      { status: 500 }
    );
  }
}

// STRICT_OUTPUT_LANGUAGE_V1
function enforceListingLanguage(text, message) {
  if (!text) return text;

  if (/extract listing details|return only.*json/i.test(message)) {
    return text;
  }

  const latest = getLatestUserMessage(message);

  const explicitUrdu =
    /urdu script|urdu script mein/i.test(latest);

  if (explicitUrdu) return text;

  const hasUrduScript =
    /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/u.test(text);

  if (hasUrduScript) {
    const english =
      /reply in english|speak english|continue in english/i.test(latest) ||
      getLanguageHint(message) === "Reply in English.";

    return english
      ? "Sorry, please repeat your last answer so I can continue in English."
      : "Maazrat, apna aakhri jawab dobara dein taake main Roman Urdu mein baat jari rakh sakun.";
  }

  return text;
}
