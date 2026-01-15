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
      
    </div>
  );
}
