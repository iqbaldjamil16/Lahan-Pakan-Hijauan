export type Medication = {
    name: string;
    stock: number;
    usage: number;
    reorderLevel: number;
};
  
export const medicationInventory: Medication[] = [
    { name: 'Paracetamol', stock: 120, usage: 80, reorderLevel: 50 },
    { name: 'Amoxicillin', stock: 45, usage: 55, reorderLevel: 50 },
    { name: 'Ibuprofen', stock: 200, usage: 150, reorderLevel: 100 },
    { name: 'Lisinopril', stock: 75, usage: 25, reorderLevel: 30 },
    { name: 'Metformin', stock: 30, usage: 70, reorderLevel: 40 },
    { name: 'Aspirin', stock: 150, usage: 90, reorderLevel: 75 },
];

export type ReportData = {
    month: string;
    cases: number;
    meds_dispensed: number;
};

export const monthlyReports: ReportData[] = [
    { month: 'Jan', cases: 120, meds_dispensed: 400 },
    { month: 'Feb', cases: 130, meds_dispensed: 420 },
    { month: 'Mar', cases: 150, meds_dispensed: 480 },
    { month: 'Apr', cases: 140, meds_dispensed: 450 },
    { month: 'May', cases: 160, meds_dispensed: 510 },
    { month: 'Jun', cases: 170, meds_dispensed: 550 },
];

export const allCaseNotes = `
Case 1: Patient presented with fever and headache. Prescribed Paracetamol 500mg.
Case 2: Patient has high blood pressure. Started on Lisinopril 10mg daily.
Case 3: Patient with Type 2 Diabetes, continuing Metformin 500mg twice daily.
Case 4: Patient complains of body ache. Ibuprofen 400mg given.
Case 5: Bacterial infection suspected. Amoxicillin 500mg prescribed.
Case 6: Patient with chest pain, given Aspirin 81mg.
Case 7: Follow-up for hypertension, Lisinopril dose is effective.
Case 8: Patient with flu-like symptoms, advised rest and Paracetamol.
`;

export const allMedicationData = `
- Paracetamol, 500mg, as needed
- Lisinopril, 10mg, once daily
- Metformin, 500mg, twice daily
- Ibuprofen, 400mg, as needed
- Amoxicillin, 500mg, three times a day
- Aspirin, 81mg, once daily
`;
