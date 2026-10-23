import { api } from '../api';

/**
 * Utilitas cetak dokumen resmi Berita Acara Checklist Pertamina RU VI Balongan
 */
export async function printChecklistDocument(submissionOrId) {
  if (!submissionOrId) return;

  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    alert('Jendela cetak terblokir oleh browser. Harap izinkan pop-up di peramban Anda.');
    return;
  }

  let submission = submissionOrId;

  // If passed ID or submission doesn't have full responses array, fetch from API
  if (
    typeof submissionOrId === 'number' ||
    typeof submissionOrId === 'string' ||
    !submissionOrId.responses ||
    submissionOrId.responses.length === 0
  ) {
    const id = typeof submissionOrId === 'object' ? submissionOrId.id : submissionOrId;
    printWindow.document.write(`
      <div style="font-family:'Segoe UI',sans-serif;padding:60px 20px;text-align:center;color:#475569;">
        <div style="font-weight:900;font-size:18px;color:#002C6C;margin-bottom:8px;">PERTAMINA RU VI BALONGAN</div>
        <div style="font-weight:bold;font-size:14px;margin-bottom:8px;">Menyiapkan Dokumen Berita Acara Checklist #${id}...</div>
        <div style="font-size:12px;color:#94a3b8;">Sedang memuat data tanggapan parameter lapangan secara lengkap...</div>
      </div>
    `);

    try {
      const fullData = await api.getSubmissionById(id);
      if (fullData && fullData.id) {
        submission = fullData;
      }
    } catch (err) {
      console.error('Gagal mengambil data checklist lengkap untuk dicetak:', err);
      // Fallback to whatever data was provided if object
      if (typeof submissionOrId === 'object') {
        submission = submissionOrId;
      } else {
        printWindow.document.body.innerHTML = `
          <div style="font-family:'Segoe UI',sans-serif;padding:40px;text-align:center;color:#dc2626;">
            <p style="font-weight:bold;">Gagal memuat dokumen checklist #${id}</p>
            <button onclick="window.close()" style="padding:6px 12px;background:#0f172a;color:#fff;border:none;border-radius:6px;cursor:pointer;">Tutup</button>
          </div>
        `;
        return;
      }
    }
  }

  const tanggalPengisianStr = submission.tanggalPengisian
    ? new Date(submission.tanggalPengisian).toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : '-';

  const reviewedAtStr = submission.reviewedAt
    ? new Date(submission.reviewedAt).toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : '-';

  const statusLabel =
    submission.status === 'Approved'
      ? 'DISETUJUI & DISAHKAN'
      : submission.status === 'WaitingApproval' || submission.status === 'Submitted'
      ? 'MENUNGGU VERIFIKASI PEKERJA'
      : submission.status === 'Revision'
      ? 'MEMERLUKAN REVISI'
      : 'DRAFT';

  const statusBg =
    submission.status === 'Approved'
      ? '#00A859'
      : submission.status === 'Revision'
      ? '#ED1B2D'
      : '#002C6C';

  const responsesHtml = (submission.responses || [])
    .map((r, i) => {
      const isBaik = r.hasil === 'Baik';
      const isTidak = r.hasil === 'Tidak Baik';
      const badgeClass = isBaik ? 'badge-baik' : isTidak ? 'badge-tidak' : 'badge-other';

      return `
        <tr>
          <td style="text-align:center; font-weight:bold; width:5%;">${i + 1}</td>
          <td style="font-weight:600; width:50%;">
            ${r.checklistItem?.pertanyaan || `Parameter #${r.checklistItemId}`}
            ${
              r.checklistItem?.tipeItem
                ? `<br><span style="font-size:7.5pt; color:#64748b; font-weight:normal;">[Tipe: ${r.checklistItem.tipeItem}]</span>`
                : ''
            }
          </td>
          <td style="text-align:center; width:20%;">
            <span class="badge ${badgeClass}">
              ${r.hasil || '-'}
            </span>
          </td>
          <td style="color:#334155; width:25%;">
            ${r.catatan || '<span style="color:#94a3b8; font-style:italic;">-</span>'}
          </td>
        </tr>
      `;
    })
    .join('');

  const htmlContent = `
    <!DOCTYPE html>
    <html lang="id">
    <head>
      <meta charset="utf-8">
      <title>Berita Acara Form Checklist - Pertamina Balongan RU VI #${submission.id}</title>
      <style>
        @page {
          size: A4 portrait;
          margin: 12mm 15mm 15mm 15mm;
        }
        * {
          box-sizing: border-box;
        }
        body {
          font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif;
          color: #0f172a;
          margin: 0;
          padding: 10px;
          font-size: 10.5pt;
          line-height: 1.4;
          background: #fff;
        }
        .ribbon {
          height: 5px;
          width: 100%;
          display: flex;
          margin-bottom: 14px;
        }
        .ribbon div { flex: 1; height: 100%; }
        .rib-red { background-color: #ED1B2D; }
        .rib-yellow { background-color: #FED100; }
        .rib-green { background-color: #00A859; }
        .rib-blue { background-color: #002C6C; }

        .header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-bottom: 2.5px solid #002C6C;
          padding-bottom: 10px;
          margin-bottom: 14px;
        }
        .corp-title {
          font-size: 19pt;
          font-weight: 900;
          color: #002C6C;
          letter-spacing: 0.5px;
          margin: 0;
          line-height: 1.1;
        }
        .corp-sub {
          font-size: 9pt;
          color: #ED1B2D;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 1px;
          margin-top: 3px;
        }
        .corp-unit {
          font-size: 8.5pt;
          color: #475569;
          font-weight: 600;
        }
        .doc-badge {
          text-align: right;
        }
        .doc-badge .title {
          font-size: 11pt;
          font-weight: 800;
          color: #002C6C;
          letter-spacing: 0.2px;
        }
        .doc-badge .num {
          font-size: 9.5pt;
          color: #002C6C;
          font-family: monospace;
          font-weight: bold;
          margin-top: 2px;
        }
        .doc-badge .status-pill {
          display: inline-block;
          margin-top: 4px;
          background: ${statusBg};
          color: white;
          padding: 2px 8px;
          border-radius: 4px;
          font-size: 8pt;
          font-weight: 800;
          letter-spacing: 0.5px;
        }

        .meta-table {
          width: 100%;
          border-collapse: collapse;
          margin-bottom: 16px;
          background: #f8fafc;
          border: 1px solid #cbd5e1;
        }
        .meta-table td {
          padding: 6px 10px;
          font-size: 9pt;
          border: 1px solid #e2e8f0;
          vertical-align: middle;
        }
        .meta-label {
          font-weight: bold;
          color: #334155;
          width: 22%;
          background: #f1f5f9;
        }

        .section-title {
          font-size: 10pt;
          font-weight: 800;
          color: #002C6C;
          margin: 12px 0 6px 0;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          border-left: 3.5px solid #ED1B2D;
          padding-left: 8px;
        }

        .item-table {
          width: 100%;
          border-collapse: collapse;
          margin-bottom: 14px;
        }
        .item-table th {
          background: #002C6C;
          color: white;
          padding: 6px 10px;
          font-size: 8.5pt;
          text-align: left;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }
        .item-table td {
          padding: 6px 10px;
          font-size: 8.5pt;
          border-bottom: 1px solid #e2e8f0;
          vertical-align: middle;
        }
        .item-table tr:nth-child(even) {
          background-color: #f8fafc;
        }

        .badge {
          display: inline-block;
          padding: 2.5px 8px;
          border-radius: 4px;
          font-size: 8pt;
          font-weight: 800;
          text-align: center;
          text-transform: uppercase;
        }
        .badge-baik {
          background: #dcfce7;
          color: #15803d;
          border: 1px solid #86efac;
        }
        .badge-tidak {
          background: #fee2e2;
          color: #b91c1c;
          border: 1px solid #fca5a5;
        }
        .badge-other {
          background: #f1f5f9;
          color: #334155;
          border: 1px solid #cbd5e1;
        }

        .notes-container {
          display: flex;
          gap: 12px;
          margin-bottom: 16px;
        }
        .notes-box {
          flex: 1;
          border: 1px solid #cbd5e1;
          padding: 8px 12px;
          border-radius: 4px;
          font-size: 8.5pt;
          background: #fafafa;
        }
        .notes-box strong {
          color: #002C6C;
          display: block;
          margin-bottom: 4px;
        }

        .sig-container {
          display: flex;
          justify-content: space-between;
          margin-top: 24px;
          page-break-inside: avoid;
        }
        .sig-card {
          width: 46%;
          text-align: center;
          font-size: 8.5pt;
          border: 1px solid #cbd5e1;
          padding: 10px 14px 14px 14px;
          border-radius: 6px;
          background: #fff;
        }
        .sig-card .role {
          font-weight: bold;
          color: #002C6C;
          margin-bottom: 50px;
          text-transform: uppercase;
          font-size: 8pt;
          letter-spacing: 0.5px;
        }
        .sig-card .name {
          font-weight: 800;
          font-size: 9.5pt;
          border-bottom: 1px solid #1e293b;
          display: inline-block;
          min-width: 170px;
          padding-bottom: 2px;
          color: #0f172a;
        }
        .sig-card .unit {
          font-size: 8pt;
          color: #64748b;
          margin-top: 3px;
        }

        .footer-note {
          margin-top: 20px;
          font-size: 7.5pt;
          color: #94a3b8;
          text-align: center;
          border-top: 1px solid #e2e8f0;
          padding-top: 6px;
        }

        .no-print-bar {
          background: #0f172a;
          color: white;
          padding: 10px 16px;
          border-radius: 8px;
          margin-bottom: 15px;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }
        .print-btn {
          background: #ED1B2D;
          color: white;
          border: none;
          padding: 8px 18px;
          border-radius: 6px;
          font-weight: 800;
          cursor: pointer;
          font-size: 12px;
          display: inline-flex;
          align-items: center;
          gap: 6px;
        }
        .print-btn:hover {
          background: #c81322;
        }
        .close-btn {
          background: transparent;
          color: #94a3b8;
          border: 1px solid #475569;
          padding: 6px 12px;
          border-radius: 6px;
          font-size: 11px;
          cursor: pointer;
        }
        .close-btn:hover {
          color: white;
          border-color: white;
        }

        @media print {
          .no-print-bar { display: none !important; }
          body { padding: 0; }
        }
      </style>
    </head>
    <body>
      <div class="no-print-bar">
        <div>
          <strong style="font-size:13px;">Pratinjau Cetak Berita Acara Checklist Pertamina RU VI</strong>
          <span style="font-size:11px; color:#cbd5e1; margin-left:8px;">Format A4 Portrait siap cetak / simpan sebagai PDF</span>
        </div>
        <div style="display:flex; gap:8px;">
          <button class="print-btn" onclick="window.print()">
            🖨️ Cetak / Simpan PDF
          </button>
          <button class="close-btn" onclick="window.close()">Tutup</button>
        </div>
      </div>

      <div class="ribbon">
        <div class="rib-red"></div>
        <div class="rib-yellow"></div>
        <div class="rib-green"></div>
        <div class="rib-blue"></div>
      </div>

      <div class="header">
        <div>
          <h1 class="corp-title">PERTAMINA</h1>
          <div class="corp-sub">PT KILANG PERTAMINA INTERNASIONAL</div>
          <div class="corp-unit">REFINERY UNIT VI BALONGAN - JAWA BARAT</div>
        </div>
        <div class="doc-badge">
          <div class="title">BERITA ACARA VERIFIKASI CHECKLIST</div>
          <div class="num">No. Dok: PERT/RU6/CHK/${String(submission.id).padStart(5, '0')}</div>
          <div><span class="status-pill">${statusLabel}</span></div>
        </div>
      </div>

      <table class="meta-table">
        <tr>
          <td class="meta-label">Nama Dokumen Form</td>
          <td style="font-weight:bold; color:#002C6C;">${submission.form?.namaForm || '-'}</td>
          <td class="meta-label">Status Checklist</td>
          <td style="font-weight:bold; color:#002C6C;">${submission.status}</td>
        </tr>
        <tr>
          <td class="meta-label">Teknisi Pelaksana</td>
          <td>
            <strong>${submission.teknisi?.namaLengkap || '-'}</strong>
            ${submission.teknisi?.bagianTeknisi ? ` (${submission.teknisi.bagianTeknisi})` : ''}
          </td>
          <td class="meta-label">Pekerja Evaluator</td>
          <td>
            <strong>${submission.pekerja?.namaLengkap || (submission.status === 'Approved' ? 'Pekerja Penilai' : '-')}</strong>
          </td>
        </tr>
        <tr>
          <td class="meta-label">Waktu Pengisian</td>
          <td>${tanggalPengisianStr}</td>
          <td class="meta-label">Waktu Pengesahan</td>
          <td>${reviewedAtStr}</td>
        </tr>
      </table>

      <div class="section-title">A. HASIL PEMERIKSAAN & EVALUASI PARAMETER LAPANGAN</div>
      <table class="item-table">
        <thead>
          <tr>
            <th style="width:5%; text-align:center;">No</th>
            <th style="width:50%;">Parameter Uji / Pemeriksaan</th>
            <th style="width:20%; text-align:center;">Hasil Evaluasi</th>
            <th style="width:25%;">Catatan Temuan Lapangan</th>
          </tr>
        </thead>
        <tbody>
          ${responsesHtml || '<tr><td colspan="4" style="text-align:center; color:#94a3b8;">Tidak ada butir parameter yang tercatat</td></tr>'}
        </tbody>
      </table>

      <div class="section-title">B. CATATAN & REKOMENDASI TINDAK LANJUT</div>
      <div class="notes-container">
        <div class="notes-box">
          <strong>Catatan Pelaksanaan Teknisi:</strong>
          <span>${submission.catatanTeknisi || 'Tidak ada catatan khusus yang dilampirkan oleh teknisi lapangan.'}</span>
        </div>
        <div class="notes-box">
          <strong>Catatan Verifikasi & Pengesahan Pekerja:</strong>
          <span>${submission.catatanPekerja || (submission.status === 'Approved' ? 'Pemeriksaan telah memenuhi standar operasional kilang. Disetujui.' : 'Menunggu tinjauan evaluasi.')}</span>
        </div>
      </div>

      <div class="sig-container">
        <div class="sig-card">
          <div class="role">Pelaksana Pemeriksaan Lapangan (Teknisi)</div>
          <div class="name">${submission.teknisi?.namaLengkap || 'Teknisi Lapangan'}</div>
          <div class="unit">Kilang Pertamina RU VI Balongan</div>
        </div>
        <div class="sig-card">
          <div class="role">Pemeriksa & Evaluator Verifikasi (Pekerja)</div>
          <div class="name">${submission.pekerja?.namaLengkap || 'Pekerja Penilai & Penyetuju'}</div>
          <div class="unit">Kilang Pertamina RU VI Balongan</div>
        </div>
      </div>

      <div class="footer-note">
        Dokumen resmi Sistem Checklist Digital Kilang PT Kilang Pertamina Internasional RU VI Balongan.
        Dicetak secara elektronik pada: ${new Date().toLocaleString('id-ID')}.
      </div>

      <script>
        window.addEventListener('load', function() {
          setTimeout(function() {
            window.focus();
            window.print();
          }, 350);
        });
      </script>
    </body>
    </html>
  `;

  printWindow.document.open();
  printWindow.document.write(htmlContent);
  printWindow.document.close();
}
