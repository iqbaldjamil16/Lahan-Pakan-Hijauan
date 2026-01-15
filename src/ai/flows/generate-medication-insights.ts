'use server';
/**
 * @fileOverview An AI agent that provides insights based on medication data.
 *
 * - generateMedicationInsights - A function to generate insights about medication data.
 * - GenerateMedicationInsightsInput - The input type for the generateMedicationInsights function.
 * - GenerateMedicationInsightsOutput - The return type for the generateMedicationInsights function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateMedicationInsightsInputSchema = z.object({
  medicationData: z
    .string()
    .describe(
      'A string containing structured medication data, including drug names, dosages, and frequency.'
    ),
  caseNotes: z
    .string()
    .describe('Case notes providing additional context about patient conditions and medication use.'),
});

export type GenerateMedicationInsightsInput = z.infer<typeof GenerateMedicationInsightsInputSchema>;

const GenerateMedicationInsightsOutputSchema = z.object({
  commonDrugInteractions: z
    .string()
    .describe('Common drug interactions identified from the medication data.'),
  frequentlyPrescribedMedications: z
    .string()
    .describe('A list of frequently prescribed medications based on the data.'),
  potentialAdverseEffects: z
    .string()
    .describe('Potential adverse effects or side effects suggested by the medication data and case notes.'),
  overallInsights: z.string().describe('Overall insights and recommendations.'),
});

export type GenerateMedicationInsightsOutput = z.infer<typeof GenerateMedicationInsightsOutputSchema>;

export async function generateMedicationInsights(
  input: GenerateMedicationInsightsInput
): Promise<GenerateMedicationInsightsOutput> {
  return generateMedicationInsightsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateMedicationInsightsPrompt',
  input: {schema: GenerateMedicationInsightsInputSchema},
  output: {schema: GenerateMedicationInsightsOutputSchema},
  prompt: `You are an AI assistant that analyzes medication data and case notes to provide insights for healthcare professionals.

  Analyze the following medication data and case notes to identify common drug interactions, frequently prescribed medications, potential adverse effects, and overall insights.

  Medication Data: {{{medicationData}}}
  Case Notes: {{{caseNotes}}}

  Provide your analysis in a structured format.

  {{#each (json GenerateMedicationInsightsOutputSchema)}}
    {{@key}}: {{@value}}
  {{/each}}`,
});

const generateMedicationInsightsFlow = ai.defineFlow(
  {
    name: 'generateMedicationInsightsFlow',
    inputSchema: GenerateMedicationInsightsInputSchema,
    outputSchema: GenerateMedicationInsightsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
