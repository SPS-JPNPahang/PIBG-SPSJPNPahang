// semak.js - PIBG @ SPS (COMPLETE & FINAL with Malay Formats)
// --------------------------------------------------

const SemakUI = {

  init: function () {
    this.renderForm();
  },

  renderForm: function () {
    document.getElementById("semak-container").innerHTML = `
      <div>
        <section class="p-card">
          <div class="p-sec alt"><span class="p-num"><i class="fas fa-search" style="font-size: 12px;"></i></span><h3>Semak Status Permohonan</h3></div>
          <div class="p-body" style="display: flex; flex-wrap: wrap; gap: 16px; align-items: flex-end;">
            <div style="flex: 1 1 320px;">
              <label for="semak-kod">Kod Sekolah <span class="p-req">*</span></label>
              <input id="semak-kod" type="text" placeholder="Contoh: CBA0001" maxlength="7" style="text-transform: uppercase; font-weight: 700; letter-spacing: 2px;">
              <p class="p-hint">Masukkan kod sekolah anda untuk semak status permohonan terkini</p>
            </div>
            <button id="btn-semak" type="button" class="p-btn navy" style="margin-bottom: 26px;">
              <i class="fas fa-search"></i>
              Semak Status
            </button>
          </div>
        </section>

        <div id="semak-result" style="margin-top: 24px;"></div>
      </div>
    `;

    document.getElementById("btn-semak").onclick = () => this.checkStatus();
    
    // Enter key support
    document.getElementById("semak-kod").addEventListener('keypress', (e) => {
      if (e.key === 'Enter') this.checkStatus();
    });
  },

  checkStatus: async function () {
    const kod = document.getElementById("semak-kod").value.trim().toUpperCase();

    if (!kod) {
      return notify.warning("Sila masukkan Kod Sekolah.");
    }

    notify.loading("Menyemak status...");

    try {
      const res = await Util.postJSON({
        type: "getStatus",
        payload: { schoolCode: kod }
      });

      notify.dismissLoading();

      if (!res.ok) {
        document.getElementById("semak-result").innerHTML = `
          <div class="p-alert red" style="flex-direction: column; align-items: center; text-align: center; padding: 28px;">
            <i class="fas fa-exclamation-circle" style="font-size: 36px; color: var(--red);"></i>
            <h4 style="margin: 8px 0 4px; color: var(--red);">Tiada Rekod Dijumpai</h4>
            <p style="margin: 0;">${res.message || 'Kod sekolah tidak dijumpai dalam sistem.'}</p>
          </div>
        `;
        return;
      }

      this.renderResult(res.data);
    } catch (err) {
      notify.dismissLoading();
      notify.error("Ralat sambungan: " + err.message);
    }
  },

  renderResult: function (data) {
    const statusClass = {
      'Baru': 'st-baru',
      'Query': 'st-query',
      'UntukTP': 'st-untuktp',
      'Lulus': 'st-lulus',
      'Selesai': 'st-selesai'
    }[data.Status] || 'st-lain';

    let html = `
      <section class="p-card">
        <!-- Header Section -->
        <div style="background: var(--navy); color: var(--card); padding: 22px 28px; border-bottom: 2px solid var(--ink); display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 16px;">
          <div>
            <p style="margin: 0; font-size: 13px; font-weight: 700; letter-spacing: 1px; text-transform: uppercase; color: var(--blue-soft);">Status Permohonan</p>
            <p style="margin: 4px 0 0; font-family: var(--font-head); font-weight: 900; font-size: 30px;">${data.ReqID || '-'}</p>
          </div>
          <span class="p-badge lg ${statusClass}">${data.Status}</span>
        </div>

        <!-- Content Section -->
        <div class="p-body" style="display: flex; flex-direction: column; gap: 18px;">

          <div class="p-box">
            <div><p class="p-k">Kod Sekolah</p><p class="p-v">${data.KodSekolah || '-'}</p></div>
            <div class="span2"><p class="p-k">Nama Sekolah</p><p class="p-v">${data.NamaSekolah || '-'}</p></div>
            <div><p class="p-k">Daerah</p><p class="p-v">${data.Daerah || '-'}</p></div>
            <div><p class="p-k">Kategori</p><p class="p-v">${data.Kategori || '-'}</p></div>
          </div>

          <div class="p-box blue">
            <div><p class="p-k">Tarikh Permohonan</p><p class="p-v">${Util.formatMalayDate(data.TarikhPermohonan)}</p></div>
            <div><p class="p-k">Tarikh MAT</p><p class="p-v">${Util.formatMalayDate(data.TarikhMAT)} (${Util.formatMalayDay(data.TarikhMAT)})</p></div>
            <div><p class="p-k">Masa MAT</p><p class="p-v">${Util.formatMalayTime(Util.normalizeTime(data.MasaMAT))}</p></div>
            <div><p class="p-k">Tempat MAT</p><p class="p-v">${data.TempatMAT || '-'}</p></div>
          </div>

          <div class="p-box">
            <div><p class="p-k">Nama Perasmi</p><p class="p-v">${data.NamaPerasmi || '-'}</p></div>
            <div><p class="p-k">Jawatan Perasmi</p><p class="p-v">${data.JawatanPerasmi || '-'}</p></div>
          </div>

          <!-- Documents -->
          <div>
            <h4 style="margin: 0 0 12px;">Dokumen Permohonan</h4>
            <div class="p-doclinks">
              ${data.FileSuratPermohonan ? `<a href="${data.FileSuratPermohonan}" target="_blank" class="p-doclink"><span class="p-pdf">PDF</span>Surat Permohonan</a>` : ''}
              ${data.FileBorangPermohonan ? `<a href="${data.FileBorangPermohonan}" target="_blank" class="p-doclink"><span class="p-pdf">PDF</span>Borang Permohonan</a>` : ''}
              ${data.FileMinitMesyJK ? `<a href="${data.FileMinitMesyJK}" target="_blank" class="p-doclink"><span class="p-pdf">PDF</span>Minit Mesyuarat JK</a>` : ''}
              ${data.FileKertasCadangan ? `<a href="${data.FileKertasCadangan}" target="_blank" class="p-doclink"><span class="p-pdf">PDF</span>Kertas Cadangan</a>` : ''}
            </div>
          </div>
    `;

    // Query Alert
    if (data.Status === 'Query' && data.CatatanQuery) {
      html += `
          <div class="p-alert" style="flex-direction: column; gap: 10px;">
            <h4 style="margin: 0;"><i class="fas fa-exclamation-triangle"></i> Permohonan Perlu Tindakan Segera</h4>
            <p style="margin: 0;">${data.CatatanQuery}</p>
            <div class="p-alert blue" style="flex-direction: column; gap: 6px; width: 100%;">
              <strong><i class="fas fa-info-circle"></i> Cara Mengemas Kini Dokumen</strong>
              <span>Untuk mengemaskini dokumen permohonan yang ditandakan Query, sila ikut langkah berikut:</span>
              <ol style="margin: 0; padding-left: 20px; list-style: decimal;">
                <li>Klik pada tab <strong>"Query"</strong> di bahagian navigasi atas</li>
                <li>Cari permohonan anda menggunakan <strong>Kod Sekolah</strong></li>
                <li>Klik butang <strong>"Respon Query"</strong> untuk muat naik dokumen baharu</li>
              </ol>
            </div>
          </div>
      `;
    }
    // Surat Kelulusan (if Lulus)
    if (data.Status === 'Lulus' && data.SuratKelulusan) {
      html += `
          <div class="p-alert green" style="flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 16px; padding: 22px 24px;">
            <div>
              <h4 style="margin: 0;"><i class="fas fa-check-circle"></i> Surat Kelulusan Tersedia</h4>
              <p style="margin: 4px 0 0;">Permohonan anda telah diluluskan. Sila muat turun surat kelulusan di bawah.</p>
            </div>
            <a href="${data.SuratKelulusan}" target="_blank" class="p-btn green">
              <i class="fas fa-file-pdf"></i>
              Lihat / Muat Turun Surat Kelulusan
            </a>
          </div>
      `;
    }

    html += `
        </div>
      </section>
    `;

    document.getElementById("semak-result").innerHTML = html;
  },

  showResubmitForm: function (schoolCode) {
    const modalHTML = `
      <div id="resubmit-modal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div class="bg-white rounded-lg shadow-xl max-w-2xl w-full p-6">
          <div class="flex justify-between items-center mb-4 pb-3 border-b">
            <h3 class="text-lg font-semibold">Kemaskini Dokumen Query</h3>
            <button id="close-resubmit" class="text-gray-500 hover:text-gray-700">
              <i class="fas fa-times text-xl"></i>
            </button>
          </div>

          <div class="alert alert-info mb-4" style="background: #DBEAFE; border: 1px solid #3B82F6; padding: 12px; border-radius: 6px;">
            <i class="fas fa-info-circle" style="color: #1D4ED8;"></i>
            <span style="color: #1E40AF;">Sila muat naik KETIGA-TIGA dokumen (PDF sahaja). Data permohonan sedia ada akan kekal.</span>
          </div>

          <form id="resubmit-form">
            <input type="hidden" id="resubmit-kod" value="${schoolCode}">

            <div class="space-y-4">
              <div>
                <label class="block text-sm font-medium mb-1">1. Surat Permohonan (Baharu) <span class="text-red-600">*</span></label>
                <input type="file" id="resubmit-surat" accept="application/pdf" required class="w-full text-sm border border-gray-300 rounded-lg p-2">
              </div>

              <div>
                <label class="block text-sm font-medium mb-1">2. Minit Mesyuarat JK (Baharu) <span class="text-red-600">*</span></label>
                <input type="file" id="resubmit-minit" accept="application/pdf" required class="w-full text-sm border border-gray-300 rounded-lg p-2">
              </div>

              <div>
                <label class="block text-sm font-medium mb-1">3. Kertas Cadangan (Baharu) <span class="text-red-600">*</span></label>
                <input type="file" id="resubmit-kertas" accept="application/pdf" required class="w-full text-sm border border-gray-300 rounded-lg p-2">
              </div>
            </div>

            <div class="mt-6 pt-4 border-t flex gap-3">
              <button type="button" id="cancel-resubmit" class="flex-1 px-4 py-2 border rounded-lg hover:bg-gray-50">
                Batal
              </button>
              <button type="submit" class="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold">
                <i class="fas fa-upload"></i> Hantar Semula
              </button>
            </div>
          </form>
        </div>
      </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);

    document.getElementById('close-resubmit').onclick = () => {
      document.getElementById('resubmit-modal').remove();
    };
    document.getElementById('cancel-resubmit').onclick = () => {
      document.getElementById('resubmit-modal').remove();
    };

    document.getElementById('resubmit-form').onsubmit = async (e) => {
      e.preventDefault();
      await this.handleResubmit();
    };
  },

  handleResubmit: async function () {
    const schoolCode = document.getElementById('resubmit-kod').value;
    const fSurat = document.getElementById('resubmit-surat').files[0];
    const fMinit = document.getElementById('resubmit-minit').files[0];
    const fKertas = document.getElementById('resubmit-kertas').files[0];

    if (!fSurat || !fMinit || !fKertas) {
      return notify.error('Sila pilih ketiga-tiga fail PDF.');
    }

    notify.loading('Memuat naik dokumen baharu...');

    try {
      const suratObj = await Util.fileToBase64(fSurat);
      const minitObj = await Util.fileToBase64(fMinit);
      const kertasObj = await Util.fileToBase64(fKertas);

      const normalizeBase64 = (x) => {
        if (!x) return '';
        if (typeof x === 'string') return x.replace(/^data:.*;base64,/, '').replace(/\s+/g, '');
        if (typeof x === 'object' && x.data) return String(x.data).replace(/\s+/g, '');
        return '';
      };

      const bSurat = normalizeBase64(suratObj);
      const bMinit = normalizeBase64(minitObj);
      const bKertas = normalizeBase64(kertasObj);

      const res = await Util.postJSON({
        type: 'queryResubmit',
        payload: { schoolCode },
        filesBase64: {
          suratRasmi: { name: suratObj.name, data: bSurat },
          minitMesyuarat: { name: minitObj.name, data: bMinit },
          kertasCadangan: { name: kertasObj.name, data: bKertas }
        }
      });

      notify.dismissLoading();

      if (!res.ok) {
        return notify.error(res.message || 'Gagal kemaskini dokumen.');
      }

      document.getElementById('resubmit-modal').remove();
      notify.success('Dokumen berjaya dikemaskini! Status bertukar ke BARU.');

      // Refresh status
      setTimeout(() => this.checkStatus(), 1500);

    } catch (err) {
      notify.dismissLoading();
      notify.error('Ralat: ' + err.message);
    }
  }

};

// Auto initialize
document.addEventListener("DOMContentLoaded", () => SemakUI.init());


