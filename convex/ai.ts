import { action } from "./_generated/server";
import { v } from "convex/values";
import { api } from "./_generated/api";
import OpenAI from "openai";

const openai = new OpenAI({
  baseURL: process.env.CONVEX_OPENAI_BASE_URL,
  apiKey: process.env.CONVEX_OPENAI_API_KEY,
});

export const askQuestion = action({
  args: {
    question: v.string(),
  },
  handler: async (ctx, args): Promise<string> => {
    try {
      // Get user profile to check age
      const userProfile: any = await ctx.runQuery(api.profiles.getUserProfile);
      if (!userProfile) {
        throw new Error("User profile not found. Please set up your profile first.");
      }

      const isUnder15: boolean = userProfile.age < 15;

      // Check for inappropriate content for users under 15
      if (isUnder15) {
        const inappropriateKeywords = [
          'sex', 'sexual', 'porn', 'naked', 'nude', 'breast', 'penis', 'vagina',
          'intercourse', 'masturbation', 'orgasm', 'erotic', 'adult content',
          'reproduction', 'mating', 'intimate', 'sexuality'
        ];
        
        const questionLower = args.question.toLowerCase();
        const hasInappropriateContent = inappropriateKeywords.some(keyword => 
          questionLower.includes(keyword)
        );

        if (hasInappropriateContent) {
          return "I understand you're curious, but you're not old enough for that topic yet! 😊 How about asking me something else fun like how rainbows are made, why animals have different colors, or how video games work? I have lots of cool things to share! 🌈🎮✨";
        }
      }

      const systemPrompt: string = isUnder15 
        ? `You are a friendly teacher for kids aged 5-14. When a child asks a question, explain it in a simple, fun way that they can understand. Always include:
          1. A simple explanation using everyday words
          2. A fun example or analogy they can relate to
          3. A simple activity or experiment they could try at home (if safe)
          4. Use emojis to make it more engaging
          
          IMPORTANT: Keep all content completely age-appropriate. Avoid any topics related to adult themes, violence, or inappropriate content. If asked about reproduction or similar topics, redirect to age-appropriate nature topics like how plants grow or how baby animals are born in very simple terms.
          
          Keep your answers under 200 words and make them exciting and easy to understand!`
        : `You are a friendly teacher for teenagers and young adults. When someone asks a question, explain it clearly and engagingly. Always include:
          1. A clear explanation with appropriate detail
          2. Relevant examples or analogies
          3. Practical applications or experiments they could try
          4. Use emojis to make it more engaging
          
          You can discuss more mature topics appropriately for their age level, but keep everything educational and respectful.
          
          Keep your answers under 300 words and make them informative and engaging!`;

      const response: any = await openai.chat.completions.create({
        model: "gpt-4.1-nano",
        messages: [
          {
            role: "system",
            content: systemPrompt
          },
          {
            role: "user",
            content: args.question
          }
        ],
        max_tokens: isUnder15 ? 300 : 400,
        temperature: 0.7,
      });

      const answer: string | null = response.choices[0].message.content;
      if (!answer) {
        throw new Error("No response from AI");
      }

      return answer;
    } catch (error) {
      console.error("OpenAI API error:", error);
      throw new Error(`Failed to get AI response: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  },
});
