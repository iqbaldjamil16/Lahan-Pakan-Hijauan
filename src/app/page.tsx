"use client";

import { ServiceForm } from "@/components/service-form";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";

export default function InputDataPage() {
  return (
    <div className="container mx-auto py-8 px-4">
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="text-3xl font-bold font-headline">Input Data Lahan Pakan Hijauan</CardTitle>
        </CardHeader>
      </Card>
      <ServiceForm />
    </div>
  );
}
