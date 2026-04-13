
"use client";

import { useState, useMemo } from "react";
import { format } from "date-fns";
import { 
  Download, 
  Image as ImageIcon, 
  Search, 
  Pencil, 
  Trash2, 
  Table as TableIcon, 
  BarChart3,
  Loader2
} from "lucide-react";
import { doc, deleteDoc, collection, query, orderBy } from 'firebase/firestore';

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
import { useToast } from "@/hooks/use-toast";
import { useFirebase, useCollection } from "@/firebase";
import { HealthcareService } from "@/lib/types";
import { puskeswanList, topoyoOfficerList, karossaOfficerList, budongBudongOfficerList, pangaleOfficerList, tobadakOfficerList } from "@/lib/definitions";

// For the statistics view
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, XAxis, YAxis } from "recharts";
import { ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";

const chartConfig = {
    cases: {
      label: "Data Input",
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
  const [filterYear, setFilterYear] = useState("2024");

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
        service.officerName.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesPuskeswan = filterPuskeswan === "all" || service.puskeswan === filterPuskeswan;
      const matchesOfficer = filterOfficer === "all" || service.officerName === filterOfficer;
      
      const matchesMonth = months[serviceDate.getMonth()] === filterMonth;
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

  const statsData = useMemo(() => {
    const counts: Record<string, number> = {};
    filteredServices.forEach(s => {
      const d = s.date instanceof Date ? s.date : (s.date as any)?.toDate?.();
      const day = d ? format(d, 'dd') : '??';
      counts[day] = (counts[day] || 0) + 1;
    });
    return Object.entries(counts).map(([day, count]) => ({ day, cases: count })).sort((a, b) => a.day.localeCompare(b.day));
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
        <CardHeader className="p-6">
          <CardTitle className="text-2xl font-bold font-headline">Data Lahan Pakan Hijauan</CardTitle>
          <CardDescription>Cari, lihat dan unduh semua data lahan pakan hijauan yang telah diinput</CardDescription>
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

            <TabsList className="bg-muted w-full md:w-fit grid grid-cols-2 h-10 p-1">
              <TabsTrigger value="table" className="data-[state=active]:bg-[#ffcc00] data-[state=active]:text-black gap-2">
                <TableIcon className="h-4 w-4" /> Tabel
              </TabsTrigger>
              <TabsTrigger value="stats" className="gap-2">
                <BarChart3 className="h-4 w-4" /> Statistik
              </TabsTrigger>
            </TabsList>
          </CardHeader>

          <TabsContent value="table" className="m-0 border-t">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader className="bg-muted/50">
                  <TableRow>
                    <TableHead>Tanggal</TableHead>
                    <TableHead>Pemilik</TableHead>
                    <TableHead>Lahan Pakan Hijauan</TableHead>
                    <TableHead>Limbah Sumber Pakan</TableHead>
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
                        Tidak ada data ditemukan.
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredServices.map((service) => {
                      const date = service.date instanceof Date ? service.date : (service.date as any)?.toDate?.();
                      return (
                        <TableRow key={service.id} className="hover:bg-muted/30">
                          <TableCell className="font-medium">
                            {date ? format(date, 'dd MMM yyyy') : '-'}
                          </TableCell>
                          <TableCell>
                            <div className="flex flex-col">
                              <span className="font-bold">{service.ownerName}</span>
                              <span className="text-xs text-muted-foreground">{service.ownerAddress}</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex flex-wrap gap-1">
                              <Badge variant="secondary" className="bg-blue-50 text-blue-700 border-blue-100 rounded-full font-normal">
                                {service.livestockType} ({service.livestockCount})
                              </Badge>
                            </div>
                          </TableCell>
                          <TableCell>
                            {service.livestockType2 ? (
                              <Badge variant="outline" className="text-green-700 bg-green-50 border-green-100 rounded-full font-normal">
                                {service.livestockType2} ({service.livestockCount2} Kg)
                              </Badge>
                            ) : '-'}
                          </TableCell>
                          <TableCell>
                            <div className="flex flex-col">
                              <span className="font-semibold">{service.officerName}</span>
                              <span className="text-xs text-muted-foreground">{service.puskeswan}</span>
                            </div>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              <Button variant="ghost" size="icon" className="h-8 w-8 hover:text-blue-600">
                                <Pencil className="h-4 w-4" />
                              </Button>
                              <Button 
                                variant="ghost" 
                                size="icon" 
                                className="h-8 w-8 hover:text-red-600"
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
                        label={{ value: 'Tanggal', position: 'insideBottom', offset: -5 }} 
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
