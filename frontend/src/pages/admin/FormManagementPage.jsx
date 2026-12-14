import React, { useState, useEffect } from 'react';
import { api } from '../../api';
import { useAuth } from '../../context/AuthContext';
import Modal from '../../components/Modal';
import { useConfirm } from '../../context/ConfirmDialogContext';
import { Plus, Edit, List, Trash2, Save, Upload, Download } from 'lucide-react';
import { formatFormCode } from '../../utils/formCode';

export default function FormManagementPage() {
  const confirm = useConfirm();
  const { user } = useAuth();
  const [forms, setForms] = useState([]);
  const [specialties, setSpecialties] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form Modal state (Create / Edit Form)
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingForm, setEditingForm] = useState(null);
  const [formName, setFormName] = useState('');
  const [formDesc, setFormDesc] = useState('');
  const [formBagianTeknisi, setFormBagianTeknisi] = useState('');

  // Import Modal state
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [importJsonText, setImportJsonText] = useState('');
  const [importBagianTeknisi, setImportBagianTeknisi] = useState('');

  // Items Modal state (Manage questions)
  const [isItemsModalOpen, setIsItemsModalOpen] = useState(false);
  const [selectedForm, setSelectedForm] = useState(null);
  const [items, setItems] = useState([]);

  // New item state
  const [newItemQuestion, setNewItemQuestion] = useState('');
  const [newItemType, setNewItemType] = useState('Option');
  const [newItemOptions, setNewItemOptions] = useState('');

  // Edit item state
  const [editingItemId, setEditingItemId] = useState(null);
  const [editingQuestion, setEditingQuestion] = useState('');
  const [editingItemType, setEditingItemType] = useState('Option');
  const [editingItemOptions, setEditingItemOptions] = useState('');

  useEffect(() => {
    loadForms();
  }, []);

  const loadForms = async () => {
    setLoading(true);
    try {
      const [data, specialtyData] = await Promise.all([
        api.getForms(false),
        api.getTechnicianSpecialties(),
      ]);
      setForms(data);
      setSpecialties(specialtyData);
    } catch (err) {
      console.error('Gagal memuat daftar form checklist:', err);
      alert(err.message || 'Gagal memuat daftar form checklist');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenCreateModal = () => {
    setEditingForm(null);
    setFormName('');
    setFormDesc('');
    setFormBagianTeknisi('');
    setIsFormModalOpen(true);
  };

  const handleOpenEditModal = async (form) => {
    const confirmed = await confirm({
      title: 'Edit form checklist?',
      message: `Apakah Anda yakin ingin mengedit form checklist "${form.namaForm}"?`,
      confirmLabel: 'Ya, edit form',
      variant: 'primary',
    });
    if (!confirmed) return;

    setEditingForm(form);
    setFormName(form.namaForm);
    setFormDesc(form.deskripsi || '');
    setFormBagianTeknisi(form.bagianTeknisi || '');
    setIsFormModalOpen(true);
  };

  const handleSaveForm = async (e) => {
    e.preventDefault();
    if (!formName.trim()) return alert('Nama form wajib diisi');

    try {
      if (editingForm) {
        await api.updateForm(editingForm.id, {
          id: editingForm.id,
          namaForm: formName,
          deskripsi: formDesc,
          bagianTeknisi: formBagianTeknisi || null,
          isActive: editingForm.isActive,
          createdBy: editingForm.createdBy,
        });
      } else {
        await api.createForm({
          namaForm: formName,
          deskripsi: formDesc,
          bagianTeknisi: formBagianTeknisi || null,
          createdBy: user?.id || 1,
          isActive: true,
        });
      }
      setIsFormModalOpen(false);
      loadForms();
    } catch (err) {
      alert(err.message || 'Gagal menyimpan form');
    }
  };

  const handleDeleteForm = async (form) => {
    const confirmed = await confirm({
      title: 'Hapus form checklist?',
      message: `Apakah Anda yakin ingin menghapus form checklist "${form.namaForm}"?`,
      confirmLabel: 'Ya, hapus',
      variant: 'danger',
    });
    if (!confirmed) return;

    try {
      await api.deleteForm(form.id);
      loadForms();
    } catch (err) {
      alert(err.message || 'Gagal menghapus form checklist');
    }
  };

  // Manage items logic
  const handleOpenItemsModal = async (form) => {
    setSelectedForm(form);
    setIsItemsModalOpen(true);
    await loadItems(form.id);
  };

  const loadItems = async (formId) => {
    try {
      const data = await api.getItemsByForm(formId);
      setItems(data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddItem = async (e) => {
    e.preventDefault();
    if (!newItemQuestion.trim() || !selectedForm) return;

    try {
      await api.createItem({
        formId: selectedForm.id,
        pertanyaan: newItemQuestion,
        tipeItem: newItemType,
        pilihan: newItemOptions,
        urutan: items.length + 1,
      });
      setNewItemQuestion('');
      setNewItemType('Option');
      setNewItemOptions('');
      loadItems(selectedForm.id);
      loadForms();
    } catch (err) {
      alert('Gagal menambahkan item pertanyaan');
    }
  };

  const handleUpdateItem = async (itemId) => {
    if (!editingQuestion.trim()) return;
    try {
      await api.updateItem(itemId, {
        id: itemId,
        formId: selectedForm.id,
        pertanyaan: editingQuestion,
        tipeItem: editingItemType,
        pilihan: editingItemOptions,
        urutan: items.find((i) => i.id === itemId)?.urutan || 1,
      });
      setEditingItemId(null);
      setEditingQuestion('');
      loadItems(selectedForm.id);
    } catch (err) {
      alert('Gagal mengubah pertanyaan');
    }
  };

  const handleOpenEditItem = async (item) => {
    const confirmed = await confirm({
      title: 'Edit pertanyaan checklist?',
      message: `Apakah Anda yakin ingin mengedit pertanyaan "${item.pertanyaan}"?`,
      confirmLabel: 'Ya, edit pertanyaan',
      variant: 'primary',
    });
    if (!confirmed) return;

    setEditingItemId(item.id);
    setEditingQuestion(item.pertanyaan);
    setEditingItemType(item.tipeItem || 'Option');
    setEditingItemOptions(item.pilihan || '');
  };

  const handleDeleteItem = async (itemId) => {
    const item = items.find((currentItem) => currentItem.id === itemId);
    const itemLabel = item?.pertanyaan ? ` "${item.pertanyaan}"` : '';
    const confirmed = await confirm({
      title: 'Hapus pertanyaan checklist?',
      message: `Apakah Anda yakin ingin menghapus pertanyaan${itemLabel}?`,
      confirmLabel: 'Ya, hapus',
      variant: 'danger',
    });
    if (!confirmed) return;
    try {
      await api.deleteItem(itemId);
      loadItems(selectedForm.id);
      loadForms();
    } catch (err) {
      alert('Gagal menghapus item');
    }
  };

  // Import JSON & Excel logic
  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (evt) => {
      const text = evt.target.result;
      if (file.name.endsWith('.json')) {
        setImportJsonText(text);
      } else if (file.name.endsWith('.csv') || file.name.endsWith('.xlsx') || file.name.endsWith('.xls')) {
        // Parse CSV/Excel plain text line by line into Form JSON
        const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
        if (lines.length > 0) {
          const importedItems = [];
          for (let i = 1; i < lines.length; i++) {
            const cols = lines[i].split(/[,;\t]/);
            if (cols[0]) {
              importedItems.push({
                pertanyaan: cols[0].replace(/^["']|["']$/g, '').trim(),
                tipeItem: cols[1] ? cols[1].replace(/^["']|["']$/g, '').trim() : 'Option',
                pilihan: cols[2] ? cols[2].replace(/^["']|["']$/g, '').trim() : '',
                urutan: i,
              });
            }
          }
          const generatedJson = {
            namaForm: file.name.replace(/\.[^/.]+$/, ''),
            deskripsi: `Form di-import dari berkas ${file.name}`,
            bagianTeknisi: null,
            createdBy: user?.id || 1,
            items: importedItems,
          };
          setImportJsonText(JSON.stringify(generatedJson, null, 2));
        }
      }
    };
    reader.readAsText(file);
  };

  const handleExecuteImport = async () => {
    if (!importJsonText.trim()) return alert('JSON / Data import tidak boleh kosong');

    try {
      const parsed = JSON.parse(importJsonText);
      parsed.createdBy = user?.id || 1;
      if (importBagianTeknisi) parsed.bagianTeknisi = importBagianTeknisi;
      await api.importForm(parsed);
      alert('Berhasil meng-import Form Checklist beserta pertanyaan!');
      setIsImportModalOpen(false);
      setImportJsonText('');
      loadForms();
    } catch (err) {
      alert(err.message || 'Format JSON tidak valid. Periksa kembali struktur data.');
    }
  };

  const handleDownloadSampleJson = () => {
    const sample = {
      namaForm: 'Checklist Inspeksi Generator Power House',
      deskripsi: 'Inspeksi fisik dan teknis Genset Cadangan RU VI',
      bagianTeknisi: 'Mekanikal',
      items: [
        {
          pertanyaan: 'Apakah indikator panel genset dalam batas normal?',
          tipeItem: 'Option',
          pilihan: 'Baik,Tidak Baik,Tidak Diperiksa',
          urutan: 1,
        },
        {
          pertanyaan: 'Pilih komponen fisik yang telah diperiksa',
          tipeItem: 'MultipleSelect',
          pilihan: 'Filter Oli,Sabuk Kipas,Tengki Bahan Bakar,Aki Start',
          urutan: 2,
        },
        {
          pertanyaan: 'Catat tekanan oli mesin (Bar/PSI)',
          tipeItem: 'Text',
          pilihan: '',
          urutan: 3,
        },
      ],
    };
    const blob = new Blob([JSON.stringify(sample, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sample_form_checklist.json';
    a.click();
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider bg-pertamina-red text-white">
              RU VI BALONGAN
            </span>
            <span className="text-xs text-slate-500 font-bold uppercase tracking-wider">
              Master Data Management
            </span>
          </div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">Master Form Checklist Kegiatan</h2>
          <p className="text-xs text-slate-500">
            Kelola lembar checklist standar kilang, atur butir parameter (Option, Multi Select, Teks), dan impor template.
          </p>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            onClick={() => setIsImportModalOpen(true)}
            className="bg-white hover:bg-blue-50 text-slate-700 hover:text-pertamina-blue border border-slate-200 font-bold px-3.5 py-2.5 rounded-xl text-xs flex items-center gap-2 shadow-xs transition-all"
          >
            <Upload className="w-4 h-4 text-pertamina-blue" />
            <span>Import JSON / Excel</span>
          </button>
          <button
            onClick={handleOpenCreateModal}
            className="bg-pertamina-red hover:bg-pertamina-red-hover text-white font-extrabold px-4 py-2.5 rounded-xl text-xs flex items-center gap-2 shadow-md shadow-pertamina-red/20 transition-all hover:scale-[1.02]"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Form Baru</span>
          </button>
        </div>
      </div>

      {loading ? (
        <div className="py-16 text-center">
          <div className="w-10 h-10 border-4 border-pertamina-red border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
          <p className="text-xs font-bold text-slate-600">Memuat master form checklist...</p>
        </div>
      ) : forms.length === 0 ? (
        <div className="bg-white rounded-2xl p-10 text-center border border-slate-200 space-y-3 shadow-sm">
          <p className="text-slate-500 text-sm">Belum ada Master Form Checklist yang terdaftar.</p>
          <div className="flex justify-center gap-3">
            <button onClick={handleOpenCreateModal} className="text-xs text-pertamina-red font-bold hover:underline">
              + Buat Manual Sekarang
            </button>
            <span className="text-slate-300">|</span>
            <button onClick={() => setIsImportModalOpen(true)} className="text-xs text-pertamina-blue font-bold hover:underline">
              + Import dari Berkas
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {forms.map((form) => (
            <div
              key={form.id}
              className={`h-full bg-white rounded-2xl shadow-sm border p-5 flex flex-col justify-between transition-all group ${
                form.isActive ? 'border-slate-200 border-t-2 border-t-pertamina-blue hover:border-pertamina-blue hover:shadow-md' : 'border-slate-200 bg-slate-50/70 opacity-75'
              }`}
            >
              <div className="flex flex-1 flex-col">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <span className="text-[10px] font-bold text-slate-400 font-mono">
                    {formatFormCode(form.id)}
                  </span>
                  <span
                    className={`text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full border shrink-0 ${
                      form.isActive
                        ? 'bg-blue-50 text-pertamina-blue border-blue-200'
                        : 'bg-slate-100 text-slate-500 border-slate-300'
                    }`}
                  >
                    {form.isActive ? 'Aktif' : 'Non-Aktif'}
                  </span>
                </div>
                <h3 className="min-h-[3rem] font-black text-slate-900 text-base leading-snug group-hover:text-pertamina-blue transition-colors">
                  {form.namaForm}
                </h3>
                <span className="inline-flex w-fit mt-2 px-2 py-1 rounded-lg bg-slate-100 text-slate-600 border border-slate-200 text-[10px] font-bold">
                  {form.bagianTeknisi || 'Umum - semua spesialisasi'}
                </span>
                <p className="min-h-[2.5rem] text-xs text-slate-500 line-clamp-2 my-2.5 leading-relaxed">
                  {form.deskripsi || 'Formulir pemeriksaan berkala peralatan kilang RU VI Balongan.'}
                </p>
                <div className="mt-auto mb-4 flex items-center gap-2 rounded-xl border border-blue-100 bg-gradient-to-r from-blue-50 to-slate-50 px-3 py-2.5 text-xs font-semibold text-slate-700">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white text-pertamina-blue shadow-sm">
                    <List className="w-3.5 h-3.5" />
                  </span>
                  <span>
                    <strong className="text-pertamina-blue">{form.items?.length || 0}</strong> Parameter Uji Terdaftar
                  </span>
                </div>
              </div>

              <div className="pt-3.5 border-t border-slate-100 flex items-center justify-between gap-2">
                <button
                  onClick={() => handleOpenItemsModal(form)}
                  className="flex-1 bg-pertamina-blue hover:bg-blue-900 text-white font-extrabold text-xs py-2 px-3 rounded-xl flex items-center justify-center gap-1.5 transition-colors shadow-sm"
                >
                  <List className="w-3.5 h-3.5 text-white" />
                  <span>Kelola Parameter ({form.items?.length || 0})</span>
                </button>
                <button
                  onClick={() => handleOpenEditModal(form)}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 p-2 rounded-xl transition-colors"
                  title="Edit Identitas Form"
                >
                  <Edit className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => handleDeleteForm(form)}
                  className="bg-red-50 hover:bg-red-100 text-pertamina-red p-2 rounded-xl transition-colors"
                  title="Hapus Form"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Add/Edit Form */}
      <Modal
        isOpen={isFormModalOpen}
        onClose={() => setIsFormModalOpen(false)}
        title={editingForm ? 'Perbarui Form Checklist' : 'Tambah Master Form Checklist Baru'}
      >
        <form onSubmit={handleSaveForm} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Nama Formulir Checklist Kegiatan</label>
            <input
              type="text"
              required
              value={formName}
              onChange={(e) => setFormName(e.target.value)}
              placeholder="Contoh: Checklist Pemeriksaan Generator Emergency RU VI"
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 font-medium focus:outline-none focus:border-pertamina-red"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Deskripsi / Ruang Lingkup Inspeksi</label>
            <textarea
              rows={3}
              value={formDesc}
              onChange={(e) => setFormDesc(e.target.value)}
              placeholder="Jelaskan tujuan dan cakupan pemeriksaan..."
              className="w-full bg-slate-50 border border-slate-300 rounded-xl p-3.5 text-xs text-slate-900 font-medium focus:outline-none focus:border-pertamina-red"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Spesialisasi Teknisi</label>
            <select
              value={formBagianTeknisi}
              onChange={(e) => setFormBagianTeknisi(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 font-bold focus:outline-none focus:border-pertamina-red"
            >
              <option value="">Umum - tersedia untuk semua spesialisasi</option>
              {specialties.map((bagian) => (
                <option key={bagian} value={bagian}>{bagian}</option>
              ))}
            </select>
            <p className="text-[11px] text-slate-500 mt-1">
              Teknisi hanya melihat form umum dan form yang sesuai dengan spesialisasinya.
            </p>
          </div>
          <div className="flex justify-end gap-2.5 pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={() => setIsFormModalOpen(false)}
              className="px-4 py-2.5 rounded-xl border border-slate-300 text-xs font-bold text-slate-600 hover:bg-slate-100"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-pertamina-red hover:bg-pertamina-red-hover text-xs font-black text-white shadow-md shadow-pertamina-red/30 transition-all"
            >
              Simpan Master Form
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal Import JSON / Excel */}
      <Modal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        title="Import Master Form Checklist (JSON / Excel / CSV)"
        maxWidth="max-w-3xl"
      >
        <div className="space-y-4">
          <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs">
            <div className="flex items-center gap-2">
              <Upload className="w-4 h-4 text-pertamina-blue" />
              <span className="font-bold text-slate-800">Unggah Berkas Template JSON atau Format Excel / CSV</span>
            </div>
            <button
              type="button"
              onClick={handleDownloadSampleJson}
              className="text-[11px] font-extrabold text-pertamina-red hover:underline flex items-center gap-1"
            >
              <Download className="w-3.5 h-3.5" /> Unduh Format Contoh
            </button>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Pilih Berkas dari Komputer</label>
            <input
              type="file"
              accept=".json,.csv,.xlsx,.xls"
              onChange={handleFileUpload}
              className="w-full text-xs text-slate-500 file:mr-3 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-slate-900 file:text-white hover:file:bg-pertamina-red file:transition-colors cursor-pointer"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Spesialisasi Form (opsional)</label>
            <select
              value={importBagianTeknisi}
              onChange={(e) => setImportBagianTeknisi(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 font-bold focus:outline-none focus:border-pertamina-red"
            >
              <option value="">Gunakan nilai JSON atau jadikan form umum</option>
              {specialties.map((bagian) => (
                <option key={bagian} value={bagian}>{bagian}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Preview Struktur Data JSON</label>
            <textarea
              rows={8}
              value={importJsonText}
              onChange={(e) => setImportJsonText(e.target.value)}
              placeholder="Struktur form checklist hasil import akan muncul di sini..."
              className="w-full bg-slate-950 font-mono text-pertamina-yellow text-xs p-3.5 rounded-xl border border-slate-800 focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={() => setIsImportModalOpen(false)}
              className="px-4 py-2.5 rounded-xl border border-slate-300 text-xs font-bold text-slate-600 hover:bg-slate-100"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={handleExecuteImport}
              className="px-5 py-2.5 rounded-xl bg-pertamina-green hover:bg-pertamina-green-dark text-xs font-black text-white flex items-center gap-1.5 shadow-md transition-all"
            >
              <Upload className="w-4 h-4" /> Proses & Simpan Form
            </button>
          </div>
        </div>
      </Modal>

      {/* Modal Manage Items */}
      <Modal
        isOpen={isItemsModalOpen}
        onClose={() => setIsItemsModalOpen(false)}
        title={`Kelola Parameter: ${selectedForm?.namaForm || ''}`}
        maxWidth="max-w-3xl"
      >
        <div className="space-y-5">
          {/* Add new item form */}
          <form onSubmit={handleAddItem} className="bg-slate-50 p-4 sm:p-5 rounded-2xl border border-slate-200 space-y-3.5">
            <h4 className="text-xs font-black uppercase text-slate-800 tracking-wider flex items-center gap-1.5">
              <Plus className="w-4 h-4 text-pertamina-red" />
              <span>Tambah Parameter / Butir Uji Baru</span>
            </h4>
            <div className="space-y-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Pertanyaan / Parameter Uji</label>
                <input
                  type="text"
                  required
                  value={newItemQuestion}
                  onChange={(e) => setNewItemQuestion(e.target.value)}
                  placeholder="Contoh: Periksa kebocoran sambungan pipa dan valve"
                  className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2 text-xs text-slate-900 font-medium focus:outline-none focus:border-pertamina-red"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Tipe Parameter</label>
                  <select
                    value={newItemType}
                    onChange={(e) => setNewItemType(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 font-bold focus:outline-none focus:border-pertamina-red"
                  >
                    <option value="Option">Option (Pilihan Tunggal / Radio)</option>
                    <option value="MultipleSelect">Multiple Select (Checkbox Berganda)</option>
                    <option value="Text">Text (Isian Deskriptif / Nilai Ukur)</option>
                  </select>
                </div>

                {newItemType !== 'Text' && (
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Opsi Pilihan (Pisahkan dengan Koma)
                    </label>
                    <input
                      type="text"
                      value={newItemOptions}
                      onChange={(e) => setNewItemOptions(e.target.value)}
                      placeholder="Default: Baik,Tidak Baik,Tidak Diperiksa"
                      className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 font-medium focus:outline-none focus:border-pertamina-red"
                    />
                  </div>
                )}
              </div>

              <div className="flex justify-end pt-1">
                <button
                  type="submit"
                  className="bg-pertamina-red hover:bg-pertamina-red-hover text-white font-extrabold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 shadow-sm transition-all"
                >
                  <Plus className="w-4 h-4" />
                  <span>Tambahkan Parameter</span>
                </button>
              </div>
            </div>
          </form>

          {/* Items List */}
          <div className="space-y-2">
            <h4 className="text-xs font-black uppercase text-slate-700 tracking-wider">
              Daftar Parameter ({items.length})
            </h4>
            {items.length === 0 ? (
              <div className="text-center py-8 text-slate-400 text-xs bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                Belum ada parameter pada formulir ini.
              </div>
            ) : (
              <div className="space-y-2">
                {items.map((item, idx) => (
                  <div
                    key={item.id}
                    className="p-3.5 bg-white border border-slate-200 rounded-xl flex items-center justify-between gap-3 hover:border-slate-300 transition-all shadow-sm"
                  >
                    <span className="w-6 h-6 rounded-lg bg-slate-900 text-pertamina-yellow font-bold text-xs flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>

                    {editingItemId === item.id ? (
                      <div className="flex-1 space-y-2 bg-blue-50/50 p-2.5 rounded-xl border border-blue-200">
                        <input
                          type="text"
                          value={editingQuestion}
                          onChange={(e) => setEditingQuestion(e.target.value)}
                          className="w-full bg-white border border-blue-400 rounded-lg px-2.5 py-1 text-xs text-slate-900 font-medium"
                        />
                        <div className="flex gap-2">
                          <select
                            value={editingItemType}
                            onChange={(e) => setEditingItemType(e.target.value)}
                            className="bg-white border rounded-lg px-2 py-1 text-xs font-bold"
                          >
                            <option value="Option">Option (Single)</option>
                            <option value="MultipleSelect">Multiple Select</option>
                            <option value="Text">Text</option>
                          </select>
                          {editingItemType !== 'Text' && (
                            <input
                              type="text"
                              value={editingItemOptions}
                              onChange={(e) => setEditingItemOptions(e.target.value)}
                              placeholder="Opsi (pisahkan koma)"
                              className="flex-1 bg-white border rounded-lg px-2 py-1 text-xs"
                            />
                          )}
                          <button
                            onClick={() => handleUpdateItem(item.id)}
                            className="bg-pertamina-green text-white px-3 py-1 rounded-lg text-xs font-bold flex items-center gap-1 shadow-sm"
                          >
                            <Save className="w-3.5 h-3.5" /> Simpan
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900 text-xs">{item.pertanyaan}</span>
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                              item.tipeItem === 'MultipleSelect'
                                ? 'bg-purple-50 text-purple-700 border-purple-200'
                                : item.tipeItem === 'Text'
                                ? 'bg-amber-50 text-amber-700 border-amber-200'
                                : 'bg-blue-50 text-blue-700 border-blue-200'
                            }`}
                          >
                            {item.tipeItem || 'Option'}
                          </span>
                        </div>
                        {item.pilihan && (
                          <div className="text-[11px] text-slate-400 mt-0.5">Opsi: {item.pilihan}</div>
                        )}
                      </div>
                    )}

                    <div className="flex items-center gap-1">
                      {editingItemId !== item.id && (
                        <button
                          onClick={() => handleOpenEditItem(item)}
                          className="p-1.5 text-slate-400 hover:text-pertamina-blue hover:bg-blue-50 rounded-lg transition-colors"
                          title="Edit"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                      )}
                      <button
                        onClick={() => handleDeleteItem(item.id)}
                        className="p-1.5 text-slate-400 hover:text-pertamina-red hover:bg-red-50 rounded-lg transition-colors"
                        title="Hapus"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </Modal>
    </div>
  );
}
