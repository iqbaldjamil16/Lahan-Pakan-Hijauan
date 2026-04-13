"use client";

import { useTransition, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Upload, X, Image as ImageIcon } from "lucide-react";
import { format, parseISO } from "date-fns";
import { doc, updateDoc, addDoc, collection, Timestamp } from 'firebase/firestore';

import { cn } from "@/lib/utils";
import { serviceSchema, type HealthcareService } from "@/lib/types";
import { 
  livestockTypes, 
  puskeswanList, 
  karossaDesaList, 
  budongBudongDesaList, 
  pangaleDesaList, 
  tobadakDesaList, 
  topoyoDesaList, 
  budongBudongOfficerList, 
  karossaOfficerList, 
  pangaleOfficerList, 
  tobadakOfficerList, 
  topoyoOfficerList 
} from "@/lib/definitions";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useFirebase } from "@/firebase";

export function ServiceForm({ initialData }: { initialData?: HealthcareService }) {
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();
  const { firestore } = useFirebase();
  const router = useRouter();
  const isEditMode = !!initialData;
  
  const [showManualLivestockType, setShowManualLivestockType] = useState(
    initialData ? !livestockTypes.includes(initialData.livestockType) : false
  );
  const [showManualLivestockType2, setShowManualLivestockType2] = useState(
    initialData?.livestockType2 ? !livestockTypes.includes(initialData.livestockType2) : false
  );

  const form = useForm<HealthcareService>({
    resolver: zodResolver(serviceSchema),
    defaultValues: initialData ? {
      ...initialData,
      date: initialData.date ? new Date(initialData.date) : new Date(),
    } : {
      date: new Date(),
      puskeswan: "",
      officerName: "",
      ownerName: "",
      ownerAddress: "",
      livestockType: "",
      livestockCount: 1,
      livestockType2: "",
      livestockCount2: 0,
      photoUrl: "",
    },
  });

  const watchedPuskeswan = form.watch("puskeswan");

  const officerListMap: Record<string, string[]> = {
    'Puskeswan Budong-Budong': budongBudongOfficerList,
    'Puskeswan Karossa': karossaOfficerList,
    'Puskeswan Pangale': pangaleOfficerList,
    'Puskeswan Tobadak': tobadakOfficerList,
    'Puskeswan Topoyo': topoyoOfficerList,
  };
  const officerList = officerListMap[watchedPuskeswan] || [];
  const isOfficerSelection = officerList.length > 0;

  const [showManualOfficerName, setShowManualOfficerName] = useState(
    initialData ? isOfficerSelection && !officerList.includes(initialData.officerName) : false
  );

  const desaListMap: Record<string, string[]> = {
    'Puskeswan Karossa': karossaDesaList,
    'Puskeswan Budong-Budong': budongBudongDesaList,
    'Puskeswan Pangale': pangaleDesaList,
    'Puskeswan Tobadak': tobadakDesaList,
    'Puskeswan Topoyo': topoyoOfficerList,
  };
  const desaList = desaListMap[watchedPuskeswan] || [];
  const isDesaSelection = desaList.length > 0;
  
  const [showManualOwnerAddress, setShowManualOwnerAddress] = useState(
    initialData ? isDesaSelection && !desaList.includes(initialData.ownerAddress) : false
  );

  async function onSubmit(values: HealthcareService) {
    if (!firestore) {
        toast({
          variant: "destructive",
          title: "Gagal Menyimpan",
          description: "Koneksi database tidak tersedia.",
        });
        return;
    }

    startTransition(async () => {
      try {
        const serviceData = {
          ...values,
          date: Timestamp.fromDate(values.date),
        };

        if (isEditMode && initialData?.id) {
            const serviceDocRef = doc(firestore, 'healthcareServices', initialData.id);
            updateDoc(serviceDocRef, serviceData);
            toast({
              title: "Sukses",
              description: "Data pelayanan berhasil diperbarui!",
            });
            router.push('/laporan');
            router.refresh();
        } else {
            const servicesCollection = collection(firestore, 'healthcareServices');
            await addDoc(servicesCollection, serviceData);
            
            toast({
                title: "Sukses",
                description: "Data pelayanan berhasil disimpan!",
            });
            router.push(`/laporan`);
            router.refresh();
        }
      } catch (error: any) {
        toast({
          variant: "destructive",
          title: "Gagal Menyimpan",
          description: error.message || "Terjadi kesalahan saat menyimpan data.",
        });
      }
    });
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, onChange: (value: string) => void) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 500 * 1024) {
        toast({
          variant: "destructive",
          title: "File Terlalu Besar",
          description: "Ukuran foto maksimal adalah 500kb.",
        });
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        onChange(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
          <div className="space-y-4 md:space-y-6">
            <Card>
              <CardContent className="p-4">
              <FormField
                  control={form.control}
                  name="date"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Tanggal Pelayanan</FormLabel>
                      <FormControl>
                        <Input
                          type="date"
                          className="w-full"
                          value={field.value instanceof Date ? format(field.value, 'yyyy-MM-dd') : ''}
                          onChange={(e) => {
                            const dateValue = e.target.value;
                            if (dateValue) {
                              field.onChange(parseISO(dateValue));
                            } else {
                              field.onChange(null);
                            }
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <FormField
                  control={form.control}
                  name="puskeswan"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Puskeswan</FormLabel>
                      <Select
                        onValueChange={(value) => {
                          field.onChange(value);
                          form.setValue('ownerAddress', ''); 
                          setShowManualOwnerAddress(false);
                          form.setValue('officerName', '');
                          setShowManualOfficerName(false);
                        }}
                        defaultValue={field.value}
                        value={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Pilih Puskeswan" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {puskeswanList.map((puskeswan) => (
                            <SelectItem key={puskeswan} value={puskeswan}>{puskeswan}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <FormField
                  control={form.control}
                  name="officerName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nama Petugas</FormLabel>
                      {isOfficerSelection && !showManualOfficerName ? (
                        <Select
                          onValueChange={(value) => {
                            if (value === 'Lainnya') {
                              setShowManualOfficerName(true);
                              field.onChange('');
                            } else {
                              field.onChange(value);
                            }
                          }}
                          value={field.value}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Pilih Nama Petugas" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {officerList.map((officer) => (
                              <SelectItem key={officer} value={officer}>{officer}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      ) : (
                        <FormControl>
                          <Input 
                            placeholder="Nama Petugas" 
                            {...field} 
                            value={(showManualOfficerName && field.value === 'Lainnya') ? '' : field.value}
                          />
                        </FormControl>
                      )}
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <FormField
                  control={form.control}
                  name="ownerName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nama Pemilik Lahan</FormLabel>
                      <FormControl>
                        <Input placeholder="Contoh: Budi" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                 <FormField
                  control={form.control}
                  name="ownerAddress"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Alamat Pemilik</FormLabel>
                      {(isDesaSelection && !showManualOwnerAddress) ? (
                        <Select 
                            onValueChange={(value) => {
                                if (value === 'Lainnya') {
                                    setShowManualOwnerAddress(true);
                                    field.onChange('');
                                } else {
                                    field.onChange(value);
                                }
                            }}
                            value={field.value}
                        >
                            <FormControl>
                                <SelectTrigger>
                                    <SelectValue placeholder="Pilih Desa" />
                                </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                                {desaList.map((desa) => (
                                    <SelectItem key={desa} value={desa}>{desa}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                      ) : (
                        <FormControl>
                            <Input 
                                placeholder="Alamat Desa, Contoh : Salopangkang" 
                                {...field}
                                value={(showManualOwnerAddress && field.value === 'Lainnya') ? '' : field.value}
                             />
                        </FormControl>
                      )}
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>
          </div>

          <div className="space-y-4 md:space-y-6">
            <Card>
                <CardContent className="p-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <FormField
                        control={form.control}
                        name="livestockType"
                        render={({ field }) => (
                        <FormItem>
                            <FormLabel>Lahan Pakan Hijauan</FormLabel>
                            {showManualLivestockType ? (
                              <FormControl>
                                <Input 
                                  placeholder="Masukkan jenis pakan hijauan"
                                  {...field}
                                />
                              </FormControl>
                            ) : (
                              <Select 
                                onValueChange={(value) => {
                                  if (value === 'Lainnya') {
                                    setShowManualLivestockType(true);
                                    field.onChange('');
                                  } else {
                                    field.onChange(value);
                                  }
                                }} 
                                value={field.value}
                              >
                                <FormControl>
                                    <SelectTrigger>
                                      <SelectValue placeholder="Pilih jenis pakan hijauan" />
                                    </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                    {livestockTypes.map((type) => (
                                    <SelectItem key={type} value={type}>{type}</SelectItem>
                                    ))}
                                </SelectContent>
                              </Select>
                            )}
                            <FormMessage />
                        </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="livestockCount"
                        render={({ field }) => (
                        <FormItem>
                            <FormLabel>Luas Lahan Pakan</FormLabel>
                            <FormControl>
                            <Input type="number" {...field} onChange={e => field.onChange(e.target.value === '' ? '' : Number(e.target.value))} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                        )}
                    />
                    </div>
                </CardContent>
            </Card>
            <Card>
                <CardContent className="p-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <FormField
                        control={form.control}
                        name="livestockType2"
                        render={({ field }) => (
                        <FormItem>
                            <FormLabel>Jenis Limbah Sumber Pakan</FormLabel>
                            {showManualLivestockType2 ? (
                              <FormControl>
                                <Input 
                                  placeholder="Masukkan jenis pakan"
                                  {...field}
                                />
                              </FormControl>
                            ) : (
                              <Select 
                                onValueChange={(value) => {
                                  if (value === 'Lainnya') {
                                    setShowManualLivestockType2(true);
                                    field.onChange('');
                                  } else {
                                    field.onChange(value);
                                  }
                                }} 
                                value={field.value}
                              >
                                <FormControl>
                                    <SelectTrigger>
                                      <SelectValue placeholder="Pilih jenis pakan" />
                                    </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                    {livestockTypes.map((type) => (
                                    <SelectItem key={type} value={type}>{type}</SelectItem>
                                    ))}
                                </SelectContent>
                              </Select>
                            )}
                            <FormMessage />
                        </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="livestockCount2"
                        render={({ field }) => (
                        <FormItem>
                            <FormLabel>Jumlah (Kg)</FormLabel>
                            <FormControl>
                            <Input type="number" {...field} onChange={e => field.onChange(e.target.value === '' ? '' : Number(e.target.value))} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                        )}
                    />
                    </div>
                </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <FormField
                  control={form.control}
                  name="photoUrl"
                  render={({ field: { value, onChange, ...fieldProps } }) => (
                    <FormItem>
                      <FormLabel>
                        Upload Foto Dokumentasi <span className="italic font-normal">(Dilengkapi dengan titik koordinat, maks 500kb)</span>
                      </FormLabel>
                      <FormControl>
                        <div className="space-y-4">
                          <div 
                            className={cn(
                              "border-2 border-dashed rounded-lg p-8 transition-colors text-center cursor-default bg-muted/5",
                              value ? "border-primary bg-primary/5" : "border-muted-foreground/20"
                            )}
                          >
                            <input
                              id="photo-upload"
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => handleFileChange(e, onChange)}
                              {...fieldProps}
                            />
                            {value ? (
                              <div className="relative aspect-video w-full overflow-hidden rounded-md border">
                                <img src={value} alt="Preview" className="h-full w-full object-cover" />
                                <Button
                                  type="button"
                                  variant="destructive"
                                  size="icon"
                                  className="absolute top-2 right-2 h-8 w-8"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onChange("");
                                  }}
                                >
                                  <X className="h-4 w-4" />
                                </Button>
                              </div>
                            ) : (
                              <div className="flex flex-col items-center gap-4">
                                <div className="p-3 rounded-full bg-slate-100 text-slate-500">
                                  <ImageIcon className="h-10 w-10" />
                                </div>
                                <p className="text-sm text-slate-500 font-medium">Belum ada foto yang diunggah</p>
                                <Button
                                  type="button"
                                  variant="outline"
                                  className="bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200 gap-2"
                                  onClick={() => document.getElementById('photo-upload')?.click()}
                                >
                                  <Upload className="h-4 w-4" />
                                  Pilih Foto
                                </Button>
                              </div>
                            )}
                          </div>
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>
          </div>
        </div>
        <div className="flex justify-start md:justify-end">
          <Button type="submit" disabled={isPending}>
            {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isEditMode ? 'Simpan Perubahan' : 'Simpan Data'}
          </Button>
        </div>
      </form>
    </Form>
  );
}
