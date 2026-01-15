"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, XAxis, YAxis } from "recharts";
import { ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { monthlyReports } from "@/lib/data";

const chartConfig = {
    cases: {
      label: "Cases",
      color: "hsl(var(--chart-1))",
    },
    meds_dispensed: {
      label: "Meds Dispensed",
      color: "hsl(var(--chart-2))",
    },
} satisfies ChartConfig;

export default function LaporanPage() {
  return (
    <div className="container mx-auto py-8 px-4">
      <h1 className="text-3xl font-bold mb-6 font-headline">Data Laporan</h1>
      <Card>
        <CardHeader>
          <CardTitle>Monthly Report Overview</CardTitle>
          <CardDescription>An overview of cases and medications dispensed per month.</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer config={chartConfig} className="min-h-[300px] w-full">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={monthlyReports} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={10} />
                <YAxis tickLine={false} axisLine={false} tickMargin={10} />
                <ChartTooltip
                  cursor={false}
                  content={<ChartTooltipContent indicator="dot" />}
                />
                <Bar dataKey="cases" fill="var(--color-cases)" radius={4} />
                <Bar dataKey="meds_dispensed" fill="var(--color-meds_dispensed)" radius={4} />
              </BarChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
      </Card>
    </div>
  );
}
