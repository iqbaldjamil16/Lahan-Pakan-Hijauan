export const puskeswanList = [
    "Puskeswan Karossa",
    "Puskeswan Budong-Budong",
    "Puskeswan Pangale",
    "Puskeswan Tobadak",
    "Puskeswan Topoyo",
];
  
export const karossaDesaList = [
    "Kadaila", "Kambunong", "Karossa", "Kayu Calla", "Lembah Hopo",
    "Lilu", "Salubiro", "Suka Maju", "Tasokko", "Lara", "Benggaulu", "Lainnya"
];

export const budongBudongDesaList = [
    "Babana", "Tasinara", "Kire", "Lembah Hada", "Pontanakayang", "Salumanurung",
    "Barakkang", "Salugatta", "Bojo", "Lumu", "Tinali", "Lainnya"
];

export const pangaleDesaList = [
    "Polo Camba", "Pangale", "Lamba-lamba", "Kuo", "Lemo-Lemo", "Sartana Maju", "Kombiling", "Lainnya"
];

export const tobadakDesaList = [
    "Tobadak", "Mahahe", "Salobaja", "Bambadaru", "Batupapan", "Sulobaja", "Sebahid", "Lainnya"
];

export const topoyoDesaList = [
    "Topoyo", "Sinabatta", "Tumbu", "Pangalloang", "Salupangkang", "Kabubu", "Tappilina", "Paraili", "Waeputeh", "Lainnya"
];

export const budongBudongOfficerList = [
    "drh. Fajar", "Fatum", "Firman", "Zulkifli", "M. Basri", "Muh. Rizal", "M. Fadli", "Lainnya"
];

export const karossaOfficerList = [
    "drh. I Gede Sudiana", "Abd. Azis", "I Ketut Arsana", "Rudi", "Lainnya"
];

export const pangaleOfficerList = [
    "drh. Megawati", "Asri", "Eko", "Lainnya"
];

export const tobadakOfficerList = [
    "drh. Eka", "Agus Puput", "Saiful", "Lainnya"
];

export const topoyoOfficerList = [
    "drh. Dian", "Irawan", "Jumardi", "Syahrir", "Faisal", "Lainnya"
];
  
export const livestockTypes = [
    "Rumput Liar",
    "Rumput Gajah",
    "Rumput Odot",
    "Rumput Gamal",
    "Rumput Lamtoro",
    "Rumput Indigofera",
    "Rumput Raja",
    "Rumput Pakchong",
    "Rumput Setaria",
    "Tanaman Jagung",
    "Tanaman Ubi Jalar",
    "Tanaman Ubi Kayu",
    "Lainnya"
];

export const treatmentTypes = [
    "Pengobatan", "Vaksinasi", "Pemeriksaan Kebuntingan", "Penandaan Ternak", "Lainnya"
];

export const medicineTypes = [
    "Antibiotik", "Antiparasit", "Antipiretik", "Analgesik", "Vitamin/Mineral", "Vaksin", "Lainnya"
];

export type MedicineType = typeof medicineTypes[number];

export const medicineData: Record<MedicineType, string[]> = {
    Antibiotik: ["Penstrep-400", "Interflox-200", "Injectamin", "Limoxin-200 LA", "Lainnya"],
    Antiparasit: ["Ivermax 12", "Giltamec", "Sultamec", "Lainnya"],
    Antipiretik: ["Intravit-4", "Analgin 50%", "Lainnya"],
    Analgesik: ["Novalgin", "Ketoprofen", "Lainnya"],
    "Vitamin/Mineral": ["Injectavit B-plex", "Biodin", "Biosan TP", "Hematopan", "Roborante", "Injectamin", "Lainnya"],
    Vaksin: ["Vaksin Rabies", "Vaksin Jembrana", "Vaksin SE", "Lainnya"],
    Lainnya: []
};

export const dosageUnits = ["ml", "gr", "tablet", "dosis", "Lainnya"];
