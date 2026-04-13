
"use client";

import { useState, useMemo, useEffect } from "react";
import { format, subDays } from "date-fns";
import { 
  Download, 
  Image as ImageIcon, 
  Search, 
  Pencil, 
  Trash2, 
  LayoutGrid, 
  BarChart3,
  Loader2,
  MapPin,
  Calendar,
  FileText,
  Filter,
  ArrowLeft
} from "lucide-react";
import { useRouter } from "next/navigation";
import { doc, deleteDoc, collection, query, orderBy, addDoc, Timestamp, getDocs, limit } from 'firebase/firestore';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { useFirebase, useCollection } from "@/firebase";
import { HealthcareService } from "@/lib/types";
import { 
  puskeswanList, 
  topoyoOfficerList, 
  karossaOfficerList, 
  budongBudongOfficerList, 
  pangaleOfficerList, 
  tobadakOfficerList,
} from "@/lib/definitions";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, XAxis, YAxis } from "recharts";
import { ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";

const chartConfig = {
    cases: {
      label: "Jumlah Input",
      color: "hsl(var(--chart-1))",
    },
} satisfies ChartConfig;

export default function LaporanPage() {
  const { firestore } = useFirebase();
  const { toast } = useToast();
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState("");
  const [filterPuskeswan, setFilterPuskeswan] = useState("all");
  const [filterOfficer, setFilterOfficer] = useState("all");
  const [filterMonth, setFilterMonth] = useState(format(new Date(), "MMMM"));
  const [filterYear, setFilterYear] = useState(format(new Date(), "yyyy"));

  const servicesQuery = useMemo(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'healthcareServices'), orderBy('date', 'desc'));
  }, [firestore]);

  const { data: services, loading } = useCollection<HealthcareService>(servicesQuery);

  useEffect(() => {
    async function seedIfEmpty() {
      if (!firestore || loading || (services && services.length > 0)) return;

      const q = query(collection(firestore, 'healthcareServices'), limit(1));
      const snapshot = await getDocs(q);
      
      if (snapshot.empty) {
        const dummyData = [
          {
            ownerName: "H. Abdullah",
            ownerAddress: "Salupangkang",
            puskeswan: "Puskeswan Topoyo",
            officerName: "drh. Dian",
            livestockType: "Rumput Gajah",
            livestockCount: 5,
            livestockType2: "Limbah Jagung",
            livestockCount2: 50,
            date: Timestamp.fromDate(subDays(new Date(), 1)),
            photoUrl: "https://picsum.photos/seed/1/600/400"
          },
          {
            ownerName: "Ibu Ratna",
            ownerAddress: "Karossa",
            puskeswan: "Puskeswan Karossa",
            officerName: "Abd. Azis",
            livestockType: "Rumput Odot",
            livestockCount: 3,
            livestockType2: "Limbah Padi",
            livestockCount2: 30,
            date: Timestamp.fromDate(subDays(new Date(), 3)),
            photoUrl: "https://picsum.photos/seed/2/600/400"
          },
          {
            ownerName: "Pak Wayan",
            ownerAddress: "Mahahe",
            puskeswan: "Puskeswan Tobadak",
            officerName: "drh. Eka",
            livestockType: "Rumput Pakchong",
            livestockCount: 2,
            livestockType2: "",
            livestockCount2: 0,
            date: Timestamp.fromDate(subDays(new Date(), 5)),
            photoUrl: "https://picsum.photos/seed/3/600/400"
          }
        ];

        for (const data of dummyData) {
          await addDoc(collection(firestore, 'healthcareServices'), data);
        }
      }
    }
    seedIfEmpty();
  }, [firestore, loading, services]);

  const months = [
    "Januari", "Februari", "Maret", "April", "Mei", "Juni",
    "Juli", "Agustus", "September", "Oktober", "November", "Desember"
  ];

  const years = ["2023", "2024", "2025", "2026"];

  const filteredServices = useMemo(() => {
    if (!services) return [];
    const searchLower = searchTerm.toLowerCase();
    
    return services.filter(service => {
      const serviceDate = service.date instanceof Date ? service.date : (service.date as any)?.toDate?.() || new Date();
      
      const matchesSearch = !searchTerm || 
        service.ownerName.toLowerCase().includes(searchLower) ||
        service.officerName.toLowerCase().includes(searchLower) ||
        service.ownerAddress.toLowerCase().includes(searchLower);
      
      const matchesPuskeswan = filterPuskeswan === "all" || service.puskeswan === filterPuskeswan;
      const matchesOfficer = filterOfficer === "all" || service.officerName === filterOfficer;
      
      const monthIndex = serviceDate.getMonth();
      const matchesMonth = months[monthIndex] === filterMonth;
      const matchesYear = serviceDate.getFullYear().toString() === filterYear;

      return matchesSearch && matchesPuskeswan && matchesOfficer && matchesMonth && matchesYear;
    });
  }, [services, searchTerm, filterPuskeswan, filterOfficer, filterMonth, filterYear, months]);

  const handleDelete = async (id: string) => {
    if (!firestore || !confirm("Apakah Anda yakin ingin menghapus data ini?")) return;
    try {
      await deleteDoc(doc(firestore, 'healthcareServices', id));
      toast({ title: "Sukses", description: "Data berhasil dihapus." });
    } catch (error) {
      toast({ variant: "destructive", title: "Gagal", description: "Terjadi kesalahan saat menghapus data." });
    }
  };

  const statsData = useMemo(() => {
    const counts: Record<string, number> = {};
    filteredServices.forEach(s => {
      const d = s.date instanceof Date ? s.date : (s.date as any)?.toDate?.();
      const day = d ? format(d, 'dd') : '??';
      counts[day] = (counts[day] || 0) + 1;
    });
    return Object.entries(counts)
      .map(([day, count]) => ({ day, cases: count }))
      .sort((a, b) => a.day.localeCompare(b.day));
  }, [filteredServices]);

  const allOfficers = useMemo(() => [
    ...topoyoOfficerList,
    ...karossaOfficerList,
    ...budongBudongOfficerList,
    ...pangaleOfficerList,
    ...tobadakOfficerList
  ].filter((v, i, a) => a.indexOf(v) === i && v !== "Lainnya"), []);

  return (
    <div className="container mx-auto py-6 px-4 space-y-6 animate-in fade-in duration-500">
      <Card className="border-none shadow-sm bg-white overflow-hidden">
        <CardHeader className="p-6 flex flex-col md:flex-row items-center justify-between space-y-4 md:space-y-0 text-center md:text-left bg-gradient-to-r from-white to-slate-50">
          <div className="flex items-center gap-4 w-full md:w-auto">
            <Button 
              variant="ghost" 
              size="icon" 
              className="rounded-full bg-[#1e5128] hover:bg-[#1e5128]/90 text-white h-10 w-10 shrink-0 transition-transform active:scale-95 shadow-md"
              onClick={() => router.push('/')}
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div className="text-left">
              <CardTitle className="text-2xl font-bold font-headline text-slate-900">Data Lahan Pakan Hijauan</CardTitle>
              <CardDescription className="text-slate-500">Cari, lihat dan unduh semua data lahan pakan hijauan yang telah diinput</CardDescription>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20 px-3 py-1">
              {filteredServices.length} Data Ditemukan
            </Badge>
          </div>
        </CardHeader>
      </Card>

      <Card className="border-none shadow-sm bg-white transition-all hover:shadow-md">
        <CardContent className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-end">
            <div className="md:col-span-4 space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Filter className="h-3 w-3" /> Filter Puskeswan
              </label>
              <Select value={filterPuskeswan} onValueChange={setFilterPuskeswan}>
                <SelectTrigger className="bg-background border-slate-200 h-11">
                  <SelectValue placeholder="Semua Puskeswan" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Semua Puskeswan</SelectItem>
                  {puskeswanList.map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="md:col-span-4 space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Filter className="h-3 w-3" /> Filter Petugas
              </label>
              <Select value={filterOfficer} onValueChange={setFilterOfficer}>
                <SelectTrigger className="bg-background border-slate-200 h-11">
                  <SelectValue placeholder="Semua Petugas" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Semua Petugas</SelectItem>
                  {allOfficers.map(o => <SelectItem key={o} value={o}>{o}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="md:col-span-4 flex flex-col sm:flex-row gap-3">
              <Button className="bg-[#1e5128] hover:bg-[#1e5128]/90 text-white flex-1 gap-2 h-11 transition-all active:scale-95 shadow-sm">
                <Download className="h-4 w-4" />
                Unduh Laporan
              </Button>
              <Button className="bg-[#1e5128] hover:bg-[#1e5128]/90 text-white flex-1 gap-2 h-11 transition-all active:scale-95 shadow-sm">
                <ImageIcon className="h-4 w-4" />
                ZIP Foto
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border shadow-sm overflow-hidden bg-white">
        <Tabs defaultValue="table" className="w-full">
          <CardHeader className="p-6 space-y-4">
            <div className="flex flex-col md:flex-row gap-4 items-center">
              <div className="flex-1 w-full grid grid-cols-2 md:grid-cols-3 gap-3">
                <Select value={filterMonth} onValueChange={setFilterMonth}>
                  <SelectTrigger className="bg-background border-slate-200">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {months.map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}
                  </SelectContent>
                </Select>
                <Select value={filterYear} onValueChange={setFilterYear}>
                  <SelectTrigger className="bg-background border-slate-200">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {years.map(y => <SelectItem key={y} value={y}>{y}</SelectItem>)}
                  </SelectContent>
                </Select>
                <div className="col-span-2 md:col-span-1 relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input 
                    placeholder="Cari nama atau alamat..." 
                    className="pl-9 bg-background border-slate-200"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-center md:justify-start">
              <TabsList className="bg-slate-100/80 p-1 h-11 rounded-xl">
                <TabsTrigger 
                  value="table" 
                  className="rounded-lg px-6 py-2 transition-all data-[state=active]:bg-[#ffcc00] data-[state=active]:text-black data-[state=active]:shadow-md font-bold flex gap-2"
                >
                  <LayoutGrid className="h-4 w-4" /> Tabel
                </TabsTrigger>
                <TabsTrigger 
                  value="stats" 
                  className="rounded-lg px-6 py-2 transition-all data-[state=active]:bg-[#ffcc00] data-[state=active]:text-black data-[state=active]:shadow-md font-bold flex gap-2"
                >
                  <BarChart3 className="h-4 w-4" /> Statistik
                </TabsTrigger>
              </TabsList>
            </div>
          </CardHeader>

          <TabsContent value="table" className="m-0 border-t outline-none">
            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <Table>
                <TableHeader className="bg-slate-50/50">
                  <TableRow>
                    <TableHead className="w-[120px] font-bold">Tanggal</TableHead>
                    <TableHead className="font-bold">Pemilik & Alamat</TableHead>
                    <TableHead className="font-bold">Lahan Pakan</TableHead>
                    <TableHead className="font-bold">Limbah Pakan</TableHead>
                    <TableHead className="font-bold">Petugas</TableHead>
                    <TableHead className="text-right font-bold">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    Array.from({ length: 5 }).map((_, i) => (
                      <TableRow key={i}>
                        <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                        <TableCell><Skeleton className="h-8 w-40" /></TableCell>
                        <TableCell><Skeleton className="h-6 w-32" /></TableCell>
                        <TableCell><Skeleton className="h-6 w-32" /></TableCell>
                        <TableCell><Skeleton className="h-8 w-40" /></TableCell>
                        <TableCell className="text-right"><Skeleton className="h-8 w-8 ml-auto" /></TableCell>
                      </TableRow>
                    ))
                  ) : filteredServices.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="h-40 text-center text-muted-foreground">
                        <div className="flex flex-col items-center gap-2 animate-in slide-in-from-bottom-2">
                           <FileText className="h-10 w-10 text-slate-300" />
                           <p className="font-medium">Tidak ada data ditemukan untuk periode ini.</p>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredServices.map((service, index) => {
                      const date = service.date instanceof Date ? service.date : (service.date as any)?.toDate?.();
                      return (
                        <TableRow key={service.id} className="group hover:bg-slate-50/80 transition-colors animate-in fade-in duration-300" style={{ animationDelay: `${index * 50}ms` }}>
                          <TableCell className="font-medium whitespace-nowrap text-slate-600">
                            {date ? format(date, 'dd MMM yyyy') : '-'}
                          </TableCell>
                          <TableCell>
                            <div className="flex flex-col">
                              <span className="font-bold text-slate-900 group-hover:text-primary transition-colors">{service.ownerName}</span>
                              <span className="text-xs text-muted-foreground flex items-center gap-1">
                                <MapPin className="h-3 w-3" /> {service.ownerAddress}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="secondary" className="bg-blue-50 text-blue-700 border-blue-100 rounded-full px-3 py-1 font-medium">
                              {service.livestockType} ({service.livestockCount} Luas)
                            </Badge>
                          </TableCell>
                          <TableCell>
                            {service.livestockType2 ? (
                              <Badge variant="outline" className="text-emerald-700 bg-emerald-50 border-emerald-100 rounded-full px-3 py-1 font-medium">
                                {service.livestockType2} ({service.livestockCount2} Kg)
                              </Badge>
                            ) : <span className="text-slate-300 italic text-xs">Kosong</span>}
                          </TableCell>
                          <TableCell>
                            <div className="flex flex-col">
                              <span className="font-semibold text-slate-700">{service.officerName}</span>
                              <span className="text-xs text-muted-foreground">{service.puskeswan}</span>
                            </div>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                              <Button variant="ghost" size="icon" className="h-8 w-8 text-blue-600 hover:bg-blue-50 rounded-full">
                                <Pencil className="h-4 w-4" />
                              </Button>
                              <Button 
                                variant="ghost" 
                                size="icon" 
                                className="h-8 w-8 text-red-600 hover:bg-red-50 rounded-full"
                                onClick={() => service.id && handleDelete(service.id)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </div>

            {/* Mobile Accordion View */}
            <div className="md:hidden p-4 space-y-4">
              {loading ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="p-4 border rounded-2xl space-y-3">
                    <Skeleton className="h-6 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                    <Skeleton className="h-20 w-full rounded-xl" />
                  </div>
                ))
              ) : filteredServices.length === 0 ? (
                <div className="text-center py-12 border-2 border-dashed rounded-2xl bg-slate-50 text-muted-foreground space-y-4 animate-in zoom-in-95">
                  <FileText className="h-10 w-10 mx-auto text-slate-300" />
                  <p className="font-medium">Data belum tersedia.</p>
                </div>
              ) : (
                <Accordion type="single" collapsible className="space-y-4">
                  {filteredServices.map((service, index) => {
                    const date = service.date instanceof Date ? service.date : (service.date as any)?.toDate?.();
                    return (
                      <AccordionItem 
                        key={service.id} 
                        value={service.id || ""} 
                        className="border rounded-2xl bg-white px-4 shadow-sm overflow-hidden transition-all data-[state=open]:shadow-md data-[state=open]:border-primary/20 animate-in slide-in-from-bottom-4 duration-300"
                        style={{ animationDelay: `${index * 50}ms` }}
                      >
                        <div className="flex items-center justify-between py-4">
                          <div className="flex flex-col">
                            <h3 className="font-bold text-slate-900 leading-tight">{service.ownerName}</h3>
                            <p className="text-[11px] text-slate-500 flex items-center gap-1 mt-1.5 font-medium">
                              <Calendar className="h-3 w-3" />
                              {date ? format(date, 'dd MMM yyyy') : '-'}
                            </p>
                          </div>
                          <div className="flex items-center gap-3">
                             <Badge className="bg-[#ffcc00] text-black border-none text-[10px] h-5 px-2 font-bold shadow-sm">
                                {service.puskeswan.replace('Puskeswan ', '')}
                             </Badge>
                             <AccordionTrigger className="hover:no-underline py-0 w-fit p-1 bg-slate-50 rounded-full">
                                <span className="sr-only">Detail</span>
                             </AccordionTrigger>
                          </div>
                        </div>
                        <AccordionContent className="pb-4 pt-2 border-t border-slate-50">
                          <div className="space-y-6 text-sm">
                            <div className="grid grid-cols-2 gap-4">
                              <div className="space-y-1.5">
                                <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400">Alamat Pemilik</span>
                                <p className="font-semibold text-slate-700 flex items-start gap-1.5 leading-relaxed">
                                  <MapPin className="h-3.5 w-3.5 text-primary mt-0.5 shrink-0" />
                                  {service.ownerAddress}
                                </p>
                              </div>
                              <div className="space-y-1.5">
                                <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400">Petugas Lapangan</span>
                                <p className="font-semibold text-slate-700">{service.officerName}</p>
                              </div>
                            </div>
                            
                            <div className="space-y-3">
                              <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400">Rincian Lahan & Pakan</span>
                              <div className="flex flex-col gap-2.5">
                                <div className="bg-blue-50/50 p-4 rounded-xl border border-blue-100 flex justify-between items-center group transition-colors hover:bg-blue-50">
                                  <div>
                                    <p className="text-[10px] text-blue-500 font-bold mb-1 uppercase">Lahan Pakan</p>
                                    <p className="text-blue-900 font-bold text-base">{service.livestockType}</p>
                                  </div>
                                  <Badge className="bg-blue-600 text-white border-none px-3 py-1 text-xs">{service.livestockCount} Luas</Badge>
                                </div>
                                {service.livestockType2 && (
                                  <div className="bg-emerald-50/50 p-4 rounded-xl border border-emerald-100 flex justify-between items-center group transition-colors hover:bg-emerald-50">
                                    <div>
                                      <p className="text-[10px] text-emerald-500 font-bold mb-1 uppercase">Limbah Pakan</p>
                                      <p className="text-emerald-900 font-bold text-base">{service.livestockType2}</p>
                                    </div>
                                    <Badge className="bg-emerald-600 text-white border-none px-3 py-1 text-xs">{service.livestockCount2} Kg</Badge>
                                  </div>
                                )}
                              </div>
                            </div>

                            {service.photoUrl && (
                               <div className="space-y-2.5">
                                  <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400">Foto Dokumentasi</span>
                                  <div className="relative aspect-video rounded-xl overflow-hidden border shadow-sm group bg-slate-100">
                                    <img 
                                      src={service.photoUrl} 
                                      alt="Dokumentasi" 
                                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" 
                                      loading="lazy"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent"></div>
                                  </div>
                               </div>
                            )}

                            <div className="flex gap-3 pt-3">
                              <Button variant="outline" size="sm" className="flex-1 h-12 gap-2 rounded-xl font-bold transition-all active:scale-95">
                                <Pencil className="h-4 w-4" /> Edit
                              </Button>
                              <Button 
                                variant="outline" 
                                size="sm" 
                                className="flex-1 h-12 gap-2 rounded-xl text-red-600 border-red-100 hover:bg-red-50 font-bold transition-all active:scale-95"
                                onClick={() => service.id && handleDelete(service.id)}
                              >
                                <Trash2 className="h-4 w-4" /> Hapus
                              </Button>
                            </div>
                          </div>
                        </AccordionContent>
                      </AccordionItem>
                    );
                  })}
                </Accordion>
              )}
            </div>
          </TabsContent>

          <TabsContent value="stats" className="m-0 p-6 border-t outline-none animate-in fade-in duration-500">
             <div className="h-[400px] w-full mt-4 bg-slate-50/30 rounded-2xl p-4 border border-slate-100">
                <ChartContainer config={chartConfig} className="min-h-[300px] w-full">
                  <ResponsiveContainer width="100%" height={350}>
                    <BarChart data={statsData} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--muted))" />
                      <XAxis 
                        dataKey="day" 
                        tickLine={false} 
                        axisLine={false} 
                        tickMargin={10}
                        tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                        label={{ value: 'Tanggal (Hari)', position: 'insideBottom', offset: -5, fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} 
                      />
                      <YAxis 
                        tickLine={false} 
                        axisLine={false} 
                        tickMargin={10}
                        tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                      />
                      <ChartTooltip
                        cursor={{ fill: 'hsl(var(--muted)/0.3)' }}
                        content={<ChartTooltipContent indicator="dot" />}
                      />
                      <Bar 
                        dataKey="cases" 
                        fill="var(--color-cases)" 
                        radius={[6, 6, 0, 0]} 
                        animationDuration={1500}
                        animationEasing="ease-out"
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </ChartContainer>
             </div>
          </TabsContent>
        </Tabs>
      </Card>
    </div>
  );
}
