'use server';
/**
 * @fileOverview An AI tool that analyzes wishlist items to suggest optimal prioritization.
 *
 * - prioritizeWishlistItem - A function that suggests a priority level for a wishlist item.
 * - PrioritizeWishlistItemInput - The input type for the prioritizeWishlistItem function.
 * - PrioritizeWishlistItemOutput - The return type for the prioritizeWishlistItem function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PrioritizeWishlistItemInputSchema = z.object({
  itemName: z.string().describe('The name of the wishlist item.'),
  description: z.string().describe('A detailed description of the wishlist item.'),
  category: z.string().describe('The category of the wishlist item (e.g., electronics, home goods, experiences).'),
});
export type PrioritizeWishlistItemInput = z.infer<typeof PrioritizeWishlistItemInputSchema>;

const PrioritizeWishlistItemOutputSchema = z.object({
  priorityLevel: z.enum(['High', 'Medium', 'Low']).describe('The suggested priority level for the wishlist item.'),
  reason: z.string().describe('The AI reasoning behind the suggested priority level.'),
});
export type PrioritizeWishlistItemOutput = z.infer<typeof PrioritizeWishlistItemOutputSchema>;

export async function prioritizeWishlistItem(input: PrioritizeWishlistItemInput): Promise<PrioritizeWishlistItemOutput> {
  return prioritizeWishlistItemFlow(input);
}

const prompt = ai.definePrompt({
  name: 'prioritizeWishlistItemPrompt',
  input: {schema: PrioritizeWishlistItemInputSchema},
  output: {schema: PrioritizeWishlistItemOutputSchema},
  prompt: `You are an AI assistant that helps users prioritize their wishlist items. Given the item\'s name, description, and category, you will suggest a priority level (High, Medium, or Low) and explain your reasoning.\n
Item Name: {{{itemName}}}\nDescription: {{{description}}}\nCategory: {{{category}}}\n
Consider factors such as necessity, potential enjoyment, and urgency when determining the priority level.\n
Respond in a structured JSON format:\n{\n  "priorityLevel": "Suggested priority level (High, Medium, or Low)",
  "reason": "Explanation for the suggested priority level"
}`,
});

const prioritizeWishlistItemFlow = ai.defineFlow(
  {
    name: 'prioritizeWishlistItemFlow',
    inputSchema: PrioritizeWishlistItemInputSchema,
    outputSchema: PrioritizeWishlistItemOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
