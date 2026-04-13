import { z } from 'zod';
import { medicineTypes, livestockTypes, puskeswanList, treatmentTypes, dosageUnits, karossaDesaList, budongBudongDesaList, pangaleDesaList, tobadakDesaList, topoyoDesaList, budongBudongOfficerList, karossaOfficerList, pangaleOfficerList, tobadakOfficerList, topoyoOfficerList } from './definitions';

const allDesa = [...new Set([...karossaDesaList, ...budongBudongDesaList, ...pangaleDesaList, ...tobadakDesaList, ...topoyoDesaList, 'Lainnya'])];
const allOfficers = [...new Set([...budongBudongOfficerList, ...karossaOfficerList, ...pangaleOfficerList, ...tobadakOfficerList, ...topoyoOfficerList, 'Lainnya'])];

export const treatmentSchema = z.object({
    medicineType: z.string().min(1, "Jenis obat harus dipilih"),
    medicineName: z.string().min(1, "Nama obat harus diisi"),
    dosageValue: z.number().min(0, "Dosis harus angka positif"),
    dosageUnit: z.string().min(1, "Satuan dosis harus diisi"),
});

export const serviceSchema = z.object({
  id: z.string().optional(),
  date: z.date({
    required_error: "Tanggal pelayanan harus diisi.",
  }),
  puskeswan: z.string().refine(val => puskeswanList.includes(val), {
    message: "Puskeswan tidak valid",
  }),
  officerName: z.string().min(1, "Nama petugas harus diisi"),
  ownerName: z.string().min(1, "Nama pemilik harus diisi."),
  ownerAddress: z.string().min(1, "Alamat pemilik harus diisi."),
  livestockType: z.string().min(1, "Jenis pakan hijauan harus diisi."),
  livestockCount: z.number().int().min(1, "Luas minimal 1."),
  livestockType2: z.string().optional(),
  livestockCount2: z.number().int().min(0).optional(),
  clinicalSymptoms: z.string().min(1, "Gejala klinis harus diisi."),
  diagnosis: z.string().min(1, "Diagnosa harus diisi."),
  treatmentType: z.string().min(1, "Jenis penanganan harus diisi."),
  treatments: z.array(treatmentSchema).min(1, "Minimal satu pengobatan harus ditambahkan."),
});

export type HealthcareService = z.infer<typeof serviceSchema>;
export type Treatment = z.infer<typeof treatmentSchema>;
