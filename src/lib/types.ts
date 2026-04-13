import { z } from 'zod';
import { puskeswanList } from './definitions';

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
});

export type HealthcareService = z.infer<typeof serviceSchema>;
