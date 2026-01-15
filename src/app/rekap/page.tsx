"use client";

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { generateMedicationInsights, type GenerateMedicationInsightsOutput } from '@/ai/flows/generate-medication-insights';
import { medicationInventory, allCaseNotes, allMedicationData, type Medication } from '@/lib/data';
import { AlertTriangle, Bot, Loader2 } from 'lucide-react';

function MedicationInventory() {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Medication Inventory</CardTitle>
                <CardDescription>Current stock levels and reorder suggestions.</CardDescription>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Medication</TableHead>
                            <TableHead className="text-right">Stock</TableHead>
                            <TableHead>Status</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {medicationInventory.map((med: Medication) => (
                            <TableRow key={med.name}>
                                <TableCell className="font-medium">{med.name}</TableCell>
                                <TableCell className="text-right">{med.stock}</TableCell>
                                <TableCell>
                                    {med.stock < med.reorderLevel ? (
                                        <Badge variant="destructive" className="flex items-center gap-1.5 w-fit">
                                            <AlertTriangle className="h-3 w-3" />
                                            Reorder
                                        </Badge>
                                    ) : (
                                        <Badge variant="secondary">In Stock</Badge>
                                    )}
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    );
}

function AiInsights() {
    const [isLoading, setIsLoading] = useState(false);
    const [insights, setInsights] = useState<GenerateMedicationInsightsOutput | null>(null);
    const { toast } = useToast();

    const handleGenerate = async () => {
        setIsLoading(true);
        setInsights(null);
        try {
            const result = await generateMedicationInsights({
                medicationData: allMedicationData,
                caseNotes: allCaseNotes
            });
            setInsights(result);
        } catch (error) {
            console.error(error);
            toast({
                variant: 'destructive',
                title: 'Error generating insights',
                description: 'Could not connect to the AI service. Please try again later.'
            });
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <Card className="flex flex-col">
            <CardHeader>
                <CardTitle>AI-Powered Medication Insights</CardTitle>
                <CardDescription>Generate insights from aggregated medication and case data.</CardDescription>
            </CardHeader>
            <CardContent className="flex-1 space-y-4">
                {isLoading && (
                     <div className="flex flex-col items-center justify-center h-full gap-2 text-muted-foreground p-6">
                        <Loader2 className="h-8 w-8 animate-spin text-primary" />
                        <p>Analyzing data and generating insights...</p>
                    </div>
                )}
                {!isLoading &amp;&amp; !insights &amp;&amp; (
                    <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground p-6">
                        <p>Click the button below to start the analysis.</p>
                    </div>
                )}
                {insights &amp;&amp; (
                    <div className="space-y-6 text-sm">
                        <div>
                            <h4 className="font-semibold mb-1 text-foreground">Frequently Prescribed</h4>
                            <p className="text-muted-foreground">{insights.frequentlyPrescribedMedications}</p>
                        </div>
                        <div>
                            <h4 className="font-semibold mb-1 text-foreground">Common Drug Interactions</h4>
                            <p className="text-muted-foreground">{insights.commonDrugInteractions}</p>
                        </div>
                        <div>
                            <h4 className="font-semibold mb-1 text-foreground">Potential Adverse Effects</h4>
                            <p className="text-muted-foreground">{insights.potentialAdverseEffects}</p>
                        </div>
                        <div>
                            <h4 className="font-semibold mb-1 text-foreground">Overall Insights</h4>
                            <p className="text-muted-foreground">{insights.overallInsights}</p>
                        </div>
                    </div>
                )}
            </CardContent>
            <CardFooter>
                 <Button onClick={handleGenerate} disabled={isLoading} className="w-full">
                    {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Bot className="mr-2 h-4 w-4" />}
                    Generate Insights
                </Button>
            </CardFooter>
        </Card>
    )
}

export default function RekapPage() {
    return (
        <div className="container mx-auto py-8 px-4">
            <h1 className="text-3xl font-bold mb-6 font-headline">Rekap Obat &amp; Kasus</h1>
            <div className="grid lg:grid-cols-2 gap-8 items-start">
                <MedicationInventory />
                <AiInsights />
            </div>
        </div>
    );
}
