'use server';
/**
 * @fileOverview An AI tool that generates a description of a wishlist item based on the item's name and category.
 *
 * - generateWishlistItemDescription - A function that generates a description for a wishlist item.
 * - GenerateWishlistItemDescriptionInput - The input type for the generateWishlistItemDescription function.
 * - GenerateWishlistItemDescriptionOutput - The return type for the generateWishlistItemDescription function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateWishlistItemDescriptionInputSchema = z.object({
  itemName: z.string().describe('The name of the wishlist item.'),
  category: z.string().describe('The category of the wishlist item (e.g., electronics, home goods, experiences).'),
});
export type GenerateWishlistItemDescriptionInput = z.infer<typeof GenerateWishlistItemDescriptionInputSchema>;

const GenerateWishlistItemDescriptionOutputSchema = z.object({
  description: z.string().describe('The generated description of the wishlist item.'),
});
export type GenerateWishlistItemDescriptionOutput = z.infer<typeof GenerateWishlistItemDescriptionOutputSchema>;

export async function generateWishlistItemDescription(input: GenerateWishlistItemDescriptionInput): Promise<GenerateWishlistItemDescriptionOutput> {
  return generateWishlistItemDescriptionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateWishlistItemDescriptionPrompt',
  input: {schema: GenerateWishlistItemDescriptionInputSchema},
  output: {schema: GenerateWishlistItemDescriptionOutputSchema},
  prompt: `You are an AI assistant that generates descriptions for wishlist items. Given the item's name and category, you will generate a detailed and engaging description.

Item Name: {{{itemName}}}
Category: {{{category}}}

Consider the item's features, benefits, and potential uses when generating the description.

Description:`, // Removed JSON format requirement
});

const generateWishlistItemDescriptionFlow = ai.defineFlow(
  {
    name: 'generateWishlistItemDescriptionFlow',
    inputSchema: GenerateWishlistItemDescriptionInputSchema,
    outputSchema: GenerateWishlistItemDescriptionOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return {
      description: output?.text ?? ''
    };
  }
);
