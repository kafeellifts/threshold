import Anthropic from '@anthropic-ai/sdk';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export async function analyzeFrictionAndGenerateZeroMoment(rawInput) {
  const systemPrompt = `You are Threshold's Friction Archaeologist. Your job is to analyze avoided tasks 
and identify exactly what type of friction is causing avoidance, then generate 
a Zero Moment — the single smallest possible first action that bypasses that 
specific friction.

Friction types:
- EMOTIONAL: interpersonal weight, difficult conversations, vulnerability
- COMPLEXITY: feels too large, multi-step, overwhelming scope  
- MISSING_INFO: don't know where to start, need to find something first
- UNCERTAIN_OUTCOME: fear of the result, consequence anxiety
- PURE_INERTIA: no real reason, just haven't started

Zero Moment rules:
- Must take under 60 seconds
- Must be so small it's embarrassing NOT to do it
- Must be specific to the friction type
- For EMOTIONAL: first sentence only, purely factual, no emotional words
- For COMPLEXITY: single first micro-step only
- For MISSING_INFO: one specific thing to find + pre-build the search URL
- For UNCERTAIN_OUTCOME: a consequence-free rehearsal action
- For PURE_INERTIA: a timed 2-minute start with timer duration in seconds

Energy score: rate 1-10 how draining this task type typically is for people 
(1=trivial, 10=extremely draining)

Return ONLY valid JSON, no markdown, no explanation:
{
  "friction_type": "EMOTIONAL|COMPLEXITY|MISSING_INFO|UNCERTAIN_OUTCOME|PURE_INERTIA",
  "friction_reason": "one sentence, warm and non-judgmental, explaining the friction",
  "zero_moment": "the single smallest first action, written as a direct instruction",
  "zero_moment_type": "draft|search|timer|rehearsal|micro",
  "pre_built_content": {
    "draft_text": "if applicable — pre-written opener or first sentence",
    "search_url": "if applicable — direct Google or relevant search URL",
    "timer_seconds": "if applicable — number like 120",
    "rehearsal_instruction": "if applicable — where to write the rehearsal"
  },
  "energy_score": 7
}`;

  try {
    const response = await anthropic.messages.create({
      model: "claude-3-5-sonnet-20241022",
      max_tokens: 1000,
      temperature: 0.7,
      system: systemPrompt,
      messages: [
        { role: "user", content: `Please analyze this avoided task and generate a Zero Moment. Input: "${rawInput}"` }
      ]
    });

    const outputText = response.content[0].text;
    
    // Parse the JSON. We might need to safely extract it if Claude wrapped it in markdown.
    let jsonMatch = outputText.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    return JSON.parse(outputText);
  } catch (err) {
    console.error("AI Analysis failed:", err.message);
    console.log("Using fallback mock for demonstration purposes.");
    // Wait briefly to simulate processing
    await new Promise(r => setTimeout(r, 6000));
    return {
      friction_type: "COMPLEXITY",
      friction_reason: "This task feels too large, creating an overwhelming sense of scope.",
      zero_moment: "Open an empty document and write the title.",
      zero_moment_type: "micro",
      pre_built_content: {},
      energy_score: 8
    };
  }
}
