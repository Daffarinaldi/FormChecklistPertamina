export const BAGIAN_TEKNISI_META = {
  'Teknisi Proses': {
    label: 'Teknisi Proses',
    color: 'bg-orange-50 text-orange-700 border-orange-200',
    dotColor: 'bg-orange-500',
    description: 'Pengawasan alur proses dan operasi unit produksi kilang',
  },
  'Mekanikal': {
    label: 'Mekanikal',
    color: 'bg-slate-100 text-slate-700 border-slate-300',
    dotColor: 'bg-slate-500',
    description: 'Pemeliharaan pompa, kompresor, turbin, dan mesin mekanis',
  },
  'Instrumen dan Kontrol': {
    label: 'Instrumen & Kontrol',
    color: 'bg-cyan-50 text-cyan-700 border-cyan-200',
    dotColor: 'bg-cyan-500',
    description: 'Sensor, transmitter, PLC, DCS, dan sistem kontrol otomatis',
  },
  'Elektrikal': {
    label: 'Elektrikal',
    color: 'bg-amber-50 text-amber-700 border-amber-200',
    dotColor: 'bg-amber-500',
    description: 'Kelistrikan, gardu, panel distribusi MCC, dan transformator',
  },
  'Inspeksi': {
    label: 'Inspeksi',
    color: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    dotColor: 'bg-emerald-500',
    description: 'Uji tak rusak (NDT), ketebalan pipa, bejana tekan, dan korosi',
  },
  'Laboratorium': {
    label: 'Laboratorium',
    color: 'bg-purple-50 text-purple-700 border-purple-200',
    dotColor: 'bg-purple-500',
    description: 'Uji sampling mutu produk, feed, dan spesifikasi bahan kimia',
  },
  'HSSE': {
    label: 'HSSE',
    color: 'bg-rose-50 text-rose-700 border-rose-200',
    dotColor: 'bg-rose-500',
    description: 'Kesehatan, keselamatan kerja, lingkungan hidup, dan proteksi kebakaran',
  },
  'Utility': {
    label: 'Utility',
    color: 'bg-blue-50 text-blue-700 border-blue-200',
    dotColor: 'bg-blue-500',
    description: 'Penyediaan steam, air pendingin (cooling water), nitrogen, dan udara instrumen',
  },
};

const SOLID_SPECIALTY_COLOR = {
  color: 'bg-pertamina-red text-white border-red-800',
  dotColor: 'bg-white',
};

export const getSpecialtyColors = () => SOLID_SPECIALTY_COLOR;
