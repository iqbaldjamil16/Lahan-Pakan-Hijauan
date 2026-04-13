
"use client";

import { useState, useMemo } from "react";
import { format, subDays, startOfMonth, addDays } from "date-fns";
import { 
  Download, 
  Image as ImageIcon, 
  Search, 
  Pencil, 
  Trash2, 
  LayoutGrid, 
  BarChart3,
  Loader2,
  ChevronDown,
  MapPin,
  Calendar,
  Database,
  FileText
} from "lucide-react";
import { doc, deleteDoc, collection, query, orderBy, addDoc, Timestamp } from 'firebase/firestore';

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
  livestockTypes
} from "@/lib/definitions";

// For the statistics view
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
  const [searchTerm, setSearchTerm] = useState("");
  const [filterPuskeswan, setFilterPuskeswan] = useState("all");
  const [filterOfficer, setFilterOfficer] = useState("all");
  const [filterMonth, setFilterMonth] = useState(format(new Date(), "MMMM"));
  const [filterYear, setFilterYear] = useState(format(new Date(), "yyyy"));
  const [isSeeding, setIsSeeding] = useState(false);

  const servicesQuery = useMemo(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'healthcareServices'), orderBy('date', 'desc'));
  }, [firestore]);

  const { data: services, loading } = useCollection<HealthcareService>(servicesQuery);

  const months = [
    "Januari", "Februari", "Maret", "April", "Mei", "Juni",
    "Juli", "Agustus", "September", "Oktober", "November", "Desember"
  ];

  const years = ["2023", "2024", "2025", "2026"];

  const filteredServices = useMemo(() => {
    if (!services) return [];
    return services.filter(service => {
      const serviceDate = service.date instanceof Date ? service.date : (service.date as any)?.toDate?.() || new Date();
      const matchesSearch = 
        service.ownerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        service.officerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        service.ownerAddress.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesPuskeswan = filterPuskeswan === "all" || service.puskeswan === filterPuskeswan;
      const matchesOfficer = filterOfficer === "all" || service.officerName === filterOfficer;
      
      const monthIndex = serviceDate.getMonth();
      const matchesMonth = months[monthIndex] === filterMonth;
      const matchesYear = serviceDate.getFullYear().toString() === filterYear;

      return matchesSearch && matchesPuskeswan && matchesOfficer && matchesMonth && matchesYear;
    });
  }, [services, searchTerm, filterPuskeswan, filterOfficer, filterMonth, filterYear]);

  const handleDelete = async (id: string) => {
    if (!firestore || !confirm("Apakah Anda yakin ingin menghapus data ini?")) return;
    try {
      await deleteDoc(doc(firestore, 'healthcareServices', id));
      toast({ title: "Sukses", description: "Data berhasil dihapus." });
    } catch (error) {
      toast({ variant: "destructive", title: "Gagal", description: "Terjadi kesalahan saat menghapus data." });
    }
  };

  const handleSeedData = async () => {
    if (!firestore) return;
    setIsSeeding(true);
    try {
      const now = new Date();
      const start = startOfMonth(now);
      
      const mockData = [
        {
          ownerName: "H. Abdullah",
          ownerAddress: "Desa Karossa",
          puskeswan: "Puskeswan Karossa",
          officerName: karossaOfficerList[0],
          livestockType: "Rumput Gajah",
          livestockCount: 5,
          livestockType2: "Tanaman Jagung",
          livestockCount2: 150,
          date: addDays(start, 2),
          photoUrl: "https://picsum.photos/seed/101/600/400"
        },
        {
          ownerName: "Bpk. Syarifuddin",
          ownerAddress: "Desa Topoyo",
          puskeswan: "Puskeswan Topoyo",
          officerName: topoyoOfficerList[0],
          livestockType: "Rumput Odot",
          livestockCount: 3,
          livestockType2: "Tanaman Ubi Kayu",
          livestockCount2: 200,
          date: addDays(start, 5),
          photoUrl: "https://picsum.photos/seed/102/600/400"
        },
        {
          ownerName: "Ibu Fatimah",
          ownerAddress: "Desa Babana",
          puskeswan: "Puskeswan Budong-Budong",
          officerName: budongBudongOfficerList[1],
          livestockType: "Rumput Setaria",
          livestockCount: 2,
          livestockType2: "Limbah Kedelai",
          livestockCount2: 50,
          date: addDays(start, 8),
          photoUrl: "https://picsum.photos/seed/103/600/400"
        },
        {
          ownerName: "Wayan Sudarta",
          ownerAddress: "Desa Tobadak",
          puskeswan: "Puskeswan Tobadak",
          officerName: tobadakOfficerList[0],
          livestockType: "Rumput Gajah",
          livestockCount: 10,
          livestockType2: "Tanaman Jagung",
          livestockCount2: 300,
          date: addDays(start, 12),
          photoUrl: "https://picsum.photos/seed/104/600/400"
        },
        {
          ownerName: "Andi Ahmad",
          ownerAddress: "Desa Pangale",
          puskeswan: "Puskeswan Pangale",
          officerName: pangaleOfficerList[0],
          livestockType: "Rumput Raja",
          livestockCount: 4,
          livestockType2: "Tanaman Ubi Jalar",
          livestockCount2: 80,
          date: addDays(start, 15),
          photoUrl: "https://picsum.photos/seed/105/600/400"
        }
      ];

      for (const item of mockData) {
        await addDoc(collection(firestore, 'healthcareServices'), {
          ...item,
          date: Timestamp.fromDate(item.date)
        });
      }

      toast({ title: "Sukses", description: "5 Data contoh berhasil ditambahkan." });
    } catch (error) {
      console.error(error);
      toast({ variant: "destructive", title: "Gagal", description: "Gagal menambahkan data contoh." });
    } finally {
      setIsSeeding(false);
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

  const allOfficers = [
    ...topoyoOfficerList,
    ...karossaOfficerList,
    ...budongBudongOfficerList,
    ...pangaleOfficerList,
    ...tobadakOfficerList
  ].filter((v, i, a) => a.indexOf(v) === i && v !== "Lainnya");

  return (
    <div className="container mx-auto py-6 px-4 space-y-6">
      {/* Title Card */}
      <Card className="border-none shadow-sm bg-white">
        <CardHeader className="p-6 flex flex-col md:flex-row items-center justify-between space-y-4 md:space-y-0 text-center md:text-left">
          <div>
            <CardTitle className="text-2xl font-bold font-headline">Data Lahan Pakan Hijauan</CardTitle>
            <CardDescription>Cari, lihat dan unduh semua data lahan pakan hijauan yang telah diinput</CardDescription>
          </div>
          <Button 
            variant="outline" 
            size="sm" 
            className="flex gap-2 bg-slate-50 hover:bg-slate-100"
            onClick={handleSeedData}
            disabled={isSeeding}
          >
            {isSeeding ? <Loader2 className="h-4 w-4 animate-spin" /> : <Database className="h-4 w-4" />}
            Tambah Data Contoh
          </Button>
        </CardHeader>
      </Card>

      {/* Top Filter & Download Section */}
      <Card className="border-none shadow-sm bg-white">
        <CardContent className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
            <div className="md:col-span-4 space-y-2">
              <label className="text-sm font-medium">Filter Puskeswan</label>
              <Select value={filterPuskeswan} onValueChange={setFilterPuskeswan}>
                <SelectTrigger className="bg-background">
                  <SelectValue placeholder="Semua Puskeswan" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Semua Puskeswan</SelectItem>
                  {puskeswanList.map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="md:col-span-4 space-y-2">
              <label className="text-sm font-medium">Filter Petugas</label>
              <Select value={filterOfficer} onValueChange={setFilterOfficer}>
                <SelectTrigger className="bg-background">
                  <SelectValue placeholder="Semua Petugas" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Semua Petugas</SelectItem>
                  {allOfficers.map(o => <SelectItem key={o} value={o}>{o}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="md:col-span-4 flex flex-col gap-2">
              <Button className="bg-[#1e5128] hover:bg-[#1e5128]/90 text-white w-full justify-start gap-2 h-11">
                <Download className="h-4 w-4" />
                Unduh Laporan
              </Button>
              <Button className="bg-[#1e5128] hover:bg-[#1e5128]/90 text-white w-full justify-start gap-2 h-11">
                <ImageIcon className="h-4 w-4" />
                Unduh Foto (ZIP)
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main Content Area */}
      <Card className="border shadow-sm overflow-hidden bg-white">
        <Tabs defaultValue="table" className="w-full">
          <CardHeader className="p-6 space-y-4">
            <div className="flex flex-col md:flex-row gap-4 items-center">
              <div className="flex-1 w-full grid grid-cols-2 md:grid-cols-3 gap-2">
                <Select value={filterMonth} onValueChange={setFilterMonth}>
                  <SelectTrigger className="bg-background">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {months.map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}
                  </SelectContent>
                </Select>
                <Select value={filterYear} onValueChange={setFilterYear}>
                  <SelectTrigger className="bg-background">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {years.map(y => <SelectItem key={y} value={y}>{y}</SelectItem>)}
                  </SelectContent>
                </Select>
                <div className="col-span-2 md:col-span-1 relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input 
                    placeholder="Cari data..." 
                    className="pl-9 bg-background"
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
                  className="rounded-lg px-6 py-2 transition-all data-[state=active]:bg-[#ffcc00] data-[state=active]:text-black data-[state=active]:shadow-sm font-bold flex gap-2"
                >
                  <LayoutGrid className="h-4 w-4" /> Tabel
                </TabsTrigger>
                <TabsTrigger 
                  value="stats" 
                  className="rounded-lg px-6 py-2 transition-all data-[state=active]:bg-[#ffcc00] data-[state=active]:text-black data-[state=active]:shadow-sm font-bold flex gap-2"
                >
                  <BarChart3 className="h-4 w-4" /> Statistik
                </TabsTrigger>
              </TabsList>
            </div>
          </CardHeader>

          <TabsContent value="table" className="m-0 border-t">
            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
              <Table>
                <TableHeader className="bg-muted/50">
                  <TableRow>
                    <TableHead className="w-[120px]">Tanggal</TableHead>
                    <TableHead>Pemilik</TableHead>
                    <TableHead>Lahan Pakan</TableHead>
                    <TableHead>Limbah Pakan</TableHead>
                    <TableHead>Petugas</TableHead>
                    <TableHead className="text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={6} className="h-24 text-center">
                        <Loader2 className="h-6 w-6 animate-spin mx-auto text-muted-foreground" />
                      </TableCell>
                    </TableRow>
                  ) : filteredServices.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                        <div className="flex flex-col items-center gap-2">
                           <FileText className="h-8 w-8 text-slate-300" />
                           <p>Tidak ada data ditemukan untuk periode ini.</p>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredServices.map((service) => {
                      const date = service.date instanceof Date ? service.date : (service.date as any)?.toDate?.();
                      return (
                        <TableRow key={service.id} className="hover:bg-muted/30">
                          <TableCell className="font-medium whitespace-nowrap">
                            {date ? format(date, 'dd MMM yyyy') : '-'}
                          </TableCell>
                          <TableCell>
                            <div className="flex flex-col">
                              <span className="font-bold text-slate-900">{service.ownerName}</span>
                              <span className="text-xs text-muted-foreground flex items-center gap-1">
                                <MapPin className="h-3 w-3" /> {service.ownerAddress}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="secondary" className="bg-blue-50 text-blue-700 border-blue-100 rounded-full px-3">
                              {service.livestockType} ({service.livestockCount} Luas)
                            </Badge>
                          </TableCell>
                          <TableCell>
                            {service.livestockType2 ? (
                              <Badge variant="outline" className="text-emerald-700 bg-emerald-50 border-emerald-100 rounded-full px-3">
                                {service.livestockType2} ({service.livestockCount2} Kg)
                              </Badge>
                            ) : '-'}
                          </TableCell>
                          <TableCell>
                            <div className="flex flex-col">
                              <span className="font-semibold text-slate-700">{service.officerName}</span>
                              <span className="text-xs text-muted-foreground">{service.puskeswan}</span>
                            </div>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-1">
                              <Button variant="ghost" size="icon" className="h-8 w-8 text-blue-600 hover:bg-blue-50">
                                <Pencil className="h-4 w-4" />
                              </Button>
                              <Button 
                                variant="ghost" 
                                size="icon" 
                                className="h-8 w-8 text-red-600 hover:bg-red-50"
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

            {/* Mobile List View (Accordion Style) */}
            <div className="md:hidden p-4 space-y-4">
              {loading ? (
                <div className="flex justify-center py-8">
                  <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                </div>
              ) : filteredServices.length === 0 ? (
                <div className="text-center py-12 border-2 border-dashed rounded-2xl bg-slate-50 text-muted-foreground space-y-4">
                  <FileText className="h-10 w-10 mx-auto text-slate-300" />
                  <p>Data belum tersedia.</p>
                </div>
              ) : (
                <Accordion type="single" collapsible className="space-y-4">
                  {filteredServices.map((service) => {
                    const date = service.date instanceof Date ? service.date : (service.date as any)?.toDate?.();
                    return (
                      <AccordionItem 
                        key={service.id} 
                        value={service.id || ""} 
                        className="border rounded-2xl bg-white px-4 shadow-sm overflow-hidden"
                      >
                        <div className="flex items-center justify-between py-4">
                          <div className="flex flex-col">
                            <h3 className="font-bold text-slate-900">{service.ownerName}</h3>
                            <p className="text-xs text-slate-500 flex items-center gap-1 mt-1">
                              <Calendar className="h-3 w-3" />
                              {date ? format(date, 'dd MMM yyyy') : '-'}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                             <Badge className="bg-[#ffcc00] text-black border-none text-[10px] h-5 px-2">
                                {service.puskeswan.replace('Puskeswan ', '')}
                             </Badge>
                             <AccordionTrigger className="hover:no-underline py-0 w-fit">
                                <span className="sr-only">Toggle details</span>
                             </AccordionTrigger>
                          </div>
                        </div>
                        <AccordionContent className="pb-4 pt-2 border-t border-slate-50">
                          <div className="space-y-5 text-sm">
                            <div className="grid grid-cols-2 gap-4">
                              <div className="space-y-1">
                                <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400">Alamat Pemilik</span>
                                <p className="font-medium flex items-start gap-1">
                                  <MapPin className="h-3 w-3 text-slate-400 mt-0.5" />
                                  {service.ownerAddress}
                                </p>
                              </div>
                              <div className="space-y-1">
                                <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400">Petugas</span>
                                <p className="font-medium text-slate-700">{service.officerName}</p>
                              </div>
                            </div>
                            
                            <div className="space-y-3">
                              <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400">Rincian Lahan & Pakan</span>
                              <div className="flex flex-col gap-2">
                                <div className="bg-blue-50/50 p-3 rounded-xl border border-blue-100 flex justify-between items-center">
                                  <div>
                                    <p className="text-xs text-blue-500 font-bold mb-0.5">Lahan Pakan</p>
                                    <p className="text-blue-900 font-bold">{service.livestockType}</p>
                                  </div>
                                  <Badge className="bg-blue-600 text-white border-none">{service.livestockCount} Luas</Badge>
                                </div>
                                {service.livestockType2 && (
                                  <div className="bg-emerald-50/50 p-3 rounded-xl border border-emerald-100 flex justify-between items-center">
                                    <div>
                                      <p className="text-xs text-emerald-500 font-bold mb-0.5">Limbah Pakan</p>
                                      <p className="text-emerald-900 font-bold">{service.livestockType2}</p>
                                    </div>
                                    <Badge className="bg-emerald-600 text-white border-none">{service.livestockCount2} Kg</Badge>
                                  </div>
                                )}
                              </div>
                            </div>

                            {service.photoUrl && (
                               <div className="space-y-2">
                                  <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400">Foto Dokumentasi</span>
                                  <div className="relative aspect-video rounded-xl overflow-hidden border shadow-sm group">
                                    <img src={service.photoUrl} alt="Dokumentasi" className="w-full h-full object-cover transition-transform group-hover:scale-105" />
                                    <div className="absolute inset-0 bg-black/10"></div>
                                  </div>
                               </div>
                            )}

                            <div className="flex gap-2 pt-2">
                              <Button variant="outline" size="sm" className="flex-1 h-10 gap-2 rounded-xl">
                                <Pencil className="h-3 w-3" /> Edit
                              </Button>
                              <Button 
                                variant="outline" 
                                size="sm" 
                                className="flex-1 h-10 gap-2 rounded-xl text-red-600 border-red-100 hover:bg-red-50"
                                onClick={() => service.id && handleDelete(service.id)}
                              >
                                <Trash2 className="h-3 w-3" /> Hapus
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

          <TabsContent value="stats" className="m-0 p-6 border-t">
             <div className="h-[400px] w-full mt-4">
                <ChartContainer config={chartConfig} className="min-h-[300px] w-full">
                  <ResponsiveContainer width="100%" height={350}>
                    <BarChart data={statsData} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis 
                        dataKey="day" 
                        tickLine={false} 
                        axisLine={false} 
                        tickMargin={10}
                        label={{ value: 'Tanggal (Hari)', position: 'insideBottom', offset: -5 }} 
                      />
                      <YAxis tickLine={false} axisLine={false} tickMargin={10} />
                      <ChartTooltip
                        cursor={false}
                        content={<ChartTooltipContent indicator="dot" />}
                      />
                      <Bar dataKey="cases" fill="var(--color-cases)" radius={[4, 4, 0, 0]} />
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
