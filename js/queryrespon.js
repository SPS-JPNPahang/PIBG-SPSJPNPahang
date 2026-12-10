/**
 * ========================================
 * QUERY RESPONSE MODULE
 * ========================================
 * Public interface for schools to respond to pegawai queries
 * by uploading revised documents and providing response notes
 * 
 * Features:
 * - Check query status by school code
 * - Upload 1-3 revised PDF files (flexible)
 * - Write response notes for pegawai
 * - Automatic status change: Query → Baru
 * - File overwrite strategy (not versioning)
 */

const QueryResponUI = {
  
  /**
   * Render main UI
   */
  renderUI: function() {
    const container = document.getElementById('queryrespon-container');
    if (!container) return;

    container.innerHTML = `
      <div class="p-alert blue" style="margin-bottom:24px;">
        <i class="fas fa-info-circle"></i>
        <div>
          <strong>Maklumat:</strong>
          <ul style="margin:6px 0 0 18px; list-style:disc;">
            <li>Hanya permohonan dengan status <strong>Query</strong> boleh dikemaskini</li>
            <li>Upload dokumen yang perlu diperbaiki sahaja (tidak wajib semua)</li>
            <li>Tulis catatan untuk membantu pegawai fahami perubahan yang dibuat</li>
            <li>Status akan bertukar kepada <strong>Baru</strong> selepas submit</li>
          </ul>
        </div>
      </div>

      <div class="p-card">
        <div class="p-sec alt"><span class="p-num">1</span><h3>Semak Status Query</h3></div>
        <div class="p-body">
          <label>Kod Sekolah <span class="p-req">*</span></label>
          <input type="text" id="qr-schoolcode" placeholder="Contoh: PEA0001" maxlength="7" style="text-transform:uppercase;" />
          <p class="p-hint"><i class="fas fa-school"></i> Masukkan kod sekolah anda (7 aksara)</p>
          <button onclick="QueryResponUI.checkQuery()" class="p-btn mustard block" style="margin-top:16px;">
            <i class="fas fa-search"></i> Semak Status Query
          </button>
        </div>
      </div>

      <div id="qr-details" class="hidden"></div>
    `;
  },

  /**
   * Check if school has Query status
   */
  checkQuery: async function() {
    const schoolCode = document.getElementById('qr-schoolcode').value.trim().toUpperCase();

    if (!schoolCode) {
      return notify.warning('Sila masukkan kod sekolah.');
    }

    if (schoolCode.length !== 7) {
      return notify.warning('Kod sekolah mestilah 7 aksara.');
    }

    try {
      notify.loading('Menyemak status query...');

      const res = await Util.postJSON({
        type: 'queryResponCheck',
        payload: { schoolCode: schoolCode }
      });

      notify.dismissLoading();

      if (res.ok) {
        this.displayQueryDetails(res.data);
      } else {
        notify.info(res.message || 'Tiada query ditemui untuk kod sekolah ini.');
        document.getElementById('qr-details').classList.add('hidden');
      }

    } catch (err) {
      notify.dismissLoading();
      notify.error('Ralat semasa menyemak status: ' + err.message);
    }
  },

  /**
   * Display query details and upload form
   */
  displayQueryDetails: function(data) {
    const detailsDiv = document.getElementById('qr-details');
    if (!detailsDiv) return;

    detailsDiv.innerHTML = `
      <div class="p-card" style="margin-top:24px;">
        <div class="p-body">
          <div class="p-alert" style="background:#FFF3CF; margin-bottom:24px;">
            <i class="fas fa-exclamation-triangle"></i>
            <div style="flex:1;">
              <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap; margin-bottom:8px;">
                <strong>Query dari Pegawai</strong>
                <span class="p-badge st-query">Query</span>
              </div>
              <div><strong>Permohonan ID:</strong> ${data.ReqID || '-'}</div>
              <div><strong>Tarikh MAT:</strong> ${data.TarikhMAT || '-'}</div>
              <div class="p-box" style="margin-top:12px;">
                <div class="p-k">Catatan</div>
                <div class="p-v">${data.CatatanQuery || 'Tiada catatan'}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="p-card">
        <div class="p-sec"><span class="p-num">2</span><h3>Catatan Balasan untuk Pegawai</h3></div>
        <div class="p-body">
          <div class="p-alert blue" style="margin-bottom:12px;">
            <i class="fas fa-info-circle"></i>
            <div>Nyatakan tindakan yang telah anda ambil untuk mengatasi isu yang dibangkitkan oleh pegawai.</div>
          </div>
          <textarea id="qr-catatan" rows="4" placeholder="Contoh: Minit Mesyuarat telah dikemaskini dengan tandatangan penuh Pengerusi dan Setiausaha. Surat Permohonan menggunakan kop surat rasmi sekolah." style="resize:none;"></textarea>
          <p class="p-hint"><i class="fas fa-pencil-alt"></i> Optional - Bantu pegawai memahami perubahan yang dibuat</p>
        </div>
      </div>

      <div class="p-card">
        <div class="p-sec alt"><span class="p-num">3</span><h3>Muat Naik Dokumen Kemaskini</h3></div>
        <div class="p-body">
          <div class="p-alert" style="background:#FFF3CF; margin-bottom:16px;">
            <i class="fas fa-lightbulb"></i>
            <div><strong>Hanya upload fail yang perlu dikemaskini sahaja.</strong> Fail lama akan diganti dengan fail baru yang anda upload.</div>
          </div>
          <div>
            <div class="p-file" style="flex-direction:row; align-items:center; gap:16px;">
              <span class="p-docnum">01</span>
              <div style="flex:1;">
                <label for="qr-surat">Surat Permohonan (PDF)</label>
                <input type="file" id="qr-surat" accept="application/pdf" />
              </div>
            </div>
            <div class="p-file" style="flex-direction:row; align-items:center; gap:16px;">
              <span class="p-docnum">02</span>
              <div style="flex:1;">
                <label for="qr-borang">Borang Permohonan (PDF)</label>
                <input type="file" id="qr-borang" accept="application/pdf" />
              </div>
            </div>
            <div class="p-file" style="flex-direction:row; align-items:center; gap:16px;">
              <span class="p-docnum">03</span>
              <div style="flex:1;">
                <label for="qr-minit">Minit Mesyuarat JK PIBG (PDF)</label>
                <input type="file" id="qr-minit" accept="application/pdf" />
              </div>
            </div>
            <div class="p-file" style="flex-direction:row; align-items:center; gap:16px;">
              <span class="p-docnum">04</span>
              <div style="flex:1;">
                <label for="qr-kertas">Kertas Cadangan (PDF)</label>
                <input type="file" id="qr-kertas" accept="application/pdf" />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div style="display:flex; gap:12px; flex-wrap:wrap; margin-top:24px;">
        <button onclick="QueryResponUI.renderUI()" class="p-btn flat" style="flex:1;">
          <i class="fas fa-times"></i> Batal
        </button>
        <button onclick="QueryResponUI.submitResponse('${data.KodSekolah}')" class="p-btn green" style="flex:2;">
          <i class="fas fa-paper-plane"></i> Hantar Respons &amp; Kemaskini
        </button>
      </div>
    `;

    detailsDiv.classList.remove('hidden');

    // Scroll to details
    detailsDiv.scrollIntoView({ behavior: 'smooth', block: 'start' });
  },

   /**
   * Submit response with files and notes
   * Replace existing submitResponse function with this one.
   */
  submitResponse: async function(schoolCode) {
    const fSurat = document.getElementById('qr-surat').files[0];
    const fBorang = document.getElementById('qr-borang').files[0];
    const fMinit = document.getElementById('qr-minit').files[0];
    const fKertas = document.getElementById('qr-kertas').files[0];

    // Validate: at least one file must be uploaded
    if (!fSurat && !fBorang && !fMinit && !fKertas) {
      return notify.warning('Sila upload sekurang-kurangnya SATU dokumen untuk kemaskini permohonan.');
    }

    const catatan = document.getElementById('qr-catatan').value.trim();

    try {
      notify.loading('Sedang memproses respons anda...');

      // limit check (adjust if anda mahu)
      const MAX_BYTES = 20 * 1024 * 1024; // 20 MB
      const tooLarge = (file) => file && file.size && file.size > MAX_BYTES;

      if (tooLarge(fSurat) || tooLarge(fBorang) || tooLarge(fMinit) || tooLarge(fKertas)) {
        notify.dismissLoading();
        return notify.error('Salah satu fail lebih besar daripada had 20MB. Sila compress atau gunakan fail lebih kecil.');
      }

      // Helper: dapatkan pure base64 string dari file input menggunakan Util.fileToBase64
      async function _getPureBase64(file) {
        if (!file) return null;
        try {
          const r = await Util.fileToBase64(file); // boleh return object atau string
          let raw = null;

          if (typeof r === 'object' && r !== null) {
            // Jika Util.fileToBase64 mengembalikan {name,type,data}
            if (r.data) raw = String(r.data);
            else if (r.toString) raw = String(r);
          } else if (typeof r === 'string') {
            raw = r;
          } else {
            raw = null;
          }

          if (!raw) return null;

          // Remove prefix "data:...;base64," jika ada
          raw = raw.replace(/^data:[^;]+;base64,/, '');
          // Remove whitespace/newlines
          raw = raw.replace(/\s+/g, '');
          // Replace URL-safe base64 chars
          raw = raw.replace(/-/g, '+').replace(/_/g, '/');
          // Pad base64 to multiple of 4
          const mod = raw.length % 4;
          if (mod > 0) raw += '='.repeat(4 - mod);

          // Quick validation: only base64 chars remain
          if (!/^[A-Za-z0-9+/=]+$/.test(raw)) {
            console.warn('Found suspicious chars in base64 for file:', file.name);
            // still return raw (backend will error with clearer message), but we log
          }

          return raw;
        } catch (ex) {
          console.error('Error in Util.fileToBase64 for', file.name, ex);
          throw new Error('Gagal baca fail ' + file.name + ' (baca base64).');
        }
      }

      // Build files object to send
      const filesBase64 = {};

      if (fSurat) {
        const b = await _getPureBase64(fSurat);
        if (b) filesBase64.surat = { name: fSurat.name, data: b };
      }
      if (fBorang) {
        const b = await _getPureBase64(fBorang);
        if (b) filesBase64.borang = { name: fBorang.name, data: b };
      }
      if (fMinit) {
        const b = await _getPureBase64(fMinit);
        if (b) filesBase64.minit = { name: fMinit.name, data: b };
      }
      if (fKertas) {
        const b = await _getPureBase64(fKertas);
        if (b) filesBase64.kertas = { name: fKertas.name, data: b };
      }

      // DEBUG: show lengths & prefixes to console
      console.log('QueryRespon: prepared filesBase64 lengths:', {
        surat_len: filesBase64.surat ? filesBase64.surat.data.length : 0,
        minit_len: filesBase64.minit ? filesBase64.minit.data.length : 0,
        kertas_len: filesBase64.kertas ? filesBase64.kertas.data.length : 0
      });
      if (filesBase64.surat) console.log('surat_pref:', filesBase64.surat.data.substring(0,40));
      if (filesBase64.minit) console.log('minit_pref:', filesBase64.minit.data.substring(0,40));
      if (filesBase64.kertas) console.log('kertas_pref:', filesBase64.kertas.data.substring(0,40));

      // Submit to backend
      const res = await Util.postJSON({
        type: 'queryResponSubmit',
        payload: {
          schoolCode: schoolCode,
          catatanSekolah: catatan
        },
        filesBase64: filesBase64
      });

      notify.dismissLoading();
      console.log('QueryRespon: backend response ->', res);

      if (res && res.ok) {
        notify.success(res.message || 'Respons berjaya dihantar! Status permohonan telah dikemaskini kepada Baru.');
        this.renderUI();
      } else {
        // Jika backend bagi details, tapis dan paparkan
        if (res && res.message) {
          notify.error('Gagal: ' + res.message);
        } else {
          notify.error('Ralat semasa menghantar respons.');
        }
        // show any extra debugging details to console
        if (res && res.details) console.warn('Backend details:', res.details);
      }

    } catch (err) {
      notify.dismissLoading();
      console.error('QueryRespon: exception ->', err);
      // If error.message ada, tunjuk; kalau tak, tunjuk stringified
      notify.error('Ralat semasa memproses: ' + (err && err.message ? err.message : String(err)));
    }
  }

};

// Auto-render on tab switch
document.addEventListener('DOMContentLoaded', function() {
  const queryResponTab = document.querySelector('[data-tab="queryrespon"]');
  if (queryResponTab) {
    queryResponTab.addEventListener('click', function() {
      QueryResponUI.renderUI();
    });
  }

});

