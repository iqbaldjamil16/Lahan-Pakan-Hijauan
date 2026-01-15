"use client";

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { summarizeCaseNotes, type SummarizeCaseNotesOutput } from '@/ai/flows/summarize-case-notes';
import { Bot, Loader2 } from 'lucide-react';

const formSchema = z.object({
  patientName: z.string().min(2, { message: "Patient name must be at least 2 characters." }),
  medication: z.string().min(2, { message: "Medication name is required." }),
  dosage: z.string().min(1, { message: "Dosage is required." }),
  caseNotes: z.string().min(10, { message: "Case notes must be at least 10 characters." }),
});

export default function InputDataPage() {
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [summary, setSummary] = useState<SummarizeCaseNotesOutput | null>(null);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      patientName: "",
      medication: "",
      dosage: "",
      caseNotes: "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    console.log(values);
    toast({
      title: "Data Submitted",
      description: "Patient data has been successfully recorded.",
    });
    // In a real application, you would save this data to a database.
  }

  async function handleSummarize() {
    const caseNotes = form.getValues("caseNotes");
    if (caseNotes.length < 10) {
      form.setError("caseNotes", { type: "manual", message: "Please provide more detailed case notes to generate a summary." });
      return;
    }

    setIsSummarizing(true);
    setSummary(null);
    try {
      const result = await summarizeCaseNotes({ caseNotes });
      setSummary(result);
    } catch (error) {
      console.error("Summarization failed:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to generate summary. Please try again.",
      });
    } finally {
      setIsSummarizing(false);
    }
  }

  return (
    <div className="container mx-auto py-8 px-4">
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="text-3xl font-bold font-headline">Input Data Vaksin Rabies</CardTitle>
        </CardHeader>
      </Card>
      <div className="grid md:grid-cols-2 gap-8">
        <Card>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)}>
              <CardHeader>
                <CardTitle>Patient & Medication Details</CardTitle>
                <CardDescription>Fill in the form to record new patient case data.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <FormField
                  control={form.control}
                  name="patientName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Patient Name</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. John Doe" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="grid sm:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="medication"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Medication</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g. Paracetamol" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="dosage"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Dosage</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g. 500mg" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <FormField
                  control={form.control}
                  name="caseNotes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Case Notes</FormLabel>
                      <FormControl>
                        <Textarea placeholder="Describe the patient's condition, symptoms, and treatment progress..." {...field} rows={6} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
              <CardFooter className="flex justify-between">
                <Button type="button" variant="outline" onClick={handleSummarize} disabled={isSummarizing}>
                  {isSummarizing ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Bot className="mr-2 h-4 w-4" />
                  )}
                  Summarize with AI
                </Button>
                <Button type="submit">Save Data</Button>
              </CardFooter>
            </form>
          </Form>
        </Card>

        <Card className="flex flex-col">
          <CardHeader>
            <CardTitle>AI Generated Summary</CardTitle>
            <CardDescription>A concise summary of the case notes will appear here.</CardDescription>
          </CardHeader>
          <CardContent className="flex-1 flex items-center justify-center p-6">
            {isSummarizing && (
              <div className="flex flex-col items-center gap-2 text-muted-foreground">
                <Loader2 className="h-8 w-8 animate-spin" />
                <p>Generating summary...</p>
              </div>
            )}
            {!isSummarizing && !summary && (
              <div className="text-center text-muted-foreground">
                <p>Click "Summarize with AI" to generate a summary from the case notes.</p>
              </div>
            )}
            {summary && (
              <div className="space-y-4">
                <p className="text-sm leading-relaxed">{summary.summary}</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
