// pegawai.js
// --------------------------------------------------
// Dashboard Pegawai: 3 Tables (Baru, Query, Akhir) + Sahkan Modal
// --------------------------------------------------

const PegawaiUI = {

  init: function () {
    //const role = Util.getRole();
    //if (role === 'pegawai' && document.getElementById('pegawai-dashboard')) {
    //  document.getElementById('pegawai-login').classList.add('hidden');
    // document.getElementById('pegawai-dashboard').classList.remove('hidden');
    // this.loadDashboard();
   // }
  },

  loadDashboard: async function () {
    const container = document.getElementById('pegawai-dashboard');
    container.innerHTML = `
      <div class="p-card">
        <div class="p-body">
          <div style="display:flex; align-items:center; justify-content:space-between; gap:16px; flex-wrap:wrap; margin-bottom:18px;">
            <div>
              <p class="p-eyebrow">Pegawai Penyemak</p>
              <h3 class="p-title" style="font-size:26px;">Dashboard Pegawai Penyemak</h3>
            </div>
            <div style="display:flex; gap:10px; flex-wrap:wrap;">
              <button id="peg-refresh" class="p-btn sm">
                <i class="fas fa-sync"></i> Refresh
              </button>
              <button id="peg-logout" class="p-btn red sm">
                <i class="fas fa-sign-out-alt"></i> Logout
              </button>
            </div>
          </div>

          <div class="p-strip" style="margin-bottom:22px;">
            <i class="fas fa-bullhorn"></i>
            <span id="peg-makluman">MAKLUMAN : SURAT PERASMI MAT TERKINI → BELUM ADA REKOD</span>
          </div>

          <!-- 3 TABLES TABS -->
          <div class="p-tabs">
            <button id="tab-baru" class="table-tab p-tab active">
              <i class="fas fa-inbox"></i> Permohonan Baru <span id="count-baru" class="p-count">0</span>
            </button>
            <button id="tab-query" class="table-tab p-tab">
              <i class="fas fa-question-circle"></i> Query <span id="count-query" class="p-count mustard">0</span>
            </button>
            <button id="tab-akhir" class="table-tab p-tab">
              <i class="fas fa-check-circle"></i> Selesai <span id="count-akhir" class="p-count green">0</span>
            </button>
          </div>

          <!-- TABLE CONTENT CONTAINERS -->
          <div id="table-baru" class="table-content"></div>
          <div id="table-query" class="table-content hidden"></div>
          <div id="table-akhir" class="table-content hidden"></div>
        </div>
      </div>
    `;

    // Event handlers
    document.getElementById('peg-refresh').onclick = () => this.loadAllTables();
    document.getElementById('peg-logout').onclick = () => AuthUI.logout();

    // Tab switching
    document.getElementById('tab-baru').onclick = () => this.switchTab('baru');
    document.getElementById('tab-query').onclick = () => this.switchTab('query');
    document.getElementById('tab-akhir').onclick = () => this.switchTab('akhir');

    // Initial load
    this.loadAllTables();
  },

  switchTab: function (tabName) {
    // Update tab buttons
    document.querySelectorAll('.table-tab').forEach(btn => {
      btn.classList.remove('active');
    });

    const activeTab = document.getElementById('tab-' + tabName);
    activeTab.classList.add('active');

    // Update content visibility
    document.querySelectorAll('.table-content').forEach(content => {
      content.classList.add('hidden');
    });
    document.getElementById('table-' + tabName).classList.remove('hidden');
  },

  loadAllTables: async function () {
    const token = Util.getToken();
    if (!token) {
      notify.error('Sila log masuk semula.');
      return;
    }

    notify.loading('Memuat data...');

    const res = await Util.postJSON({
      type: 'list',
      authToken: token,
      payload: {}
    });

    notify.dismissLoading();

    if (!res || !res.ok) {
      notify.error(res.message || 'Gagal dapatkan senarai');
      return;
    }

    const allData = res.data || [];
    // ===== MAKLUMAN SURAT PERASMI TERKINI (MAX JILID → MAX BIL) =====
    const suratData = allData
      .map(r => ({ j: Number(r.Jilid), b: Number(r.BilSurat) }))
      .filter(x => Number.isFinite(x.j) && Number.isFinite(x.b));
    
    if (suratData.length) {
      const maxJ = Math.max(...suratData.map(x => x.j));
      const maxB = Math.max(
        ...suratData.filter(x => x.j === maxJ).map(x => x.b)
      );
    
      const info = document.getElementById('peg-makluman');
      if (info) {
        info.textContent =
          `MAKLUMAN : SURAT PERASMI MAT TERKINI → JILID ${maxJ} DAN BIL ${maxB}`;
      }
    }

    // Filter by status
    const dataBaru = allData.filter(r => r.Status === 'Baru');
    const dataQuery = allData.filter(r => r.Status === 'Query');
    const dataAkhir = allData.filter(r => r.Status === 'Lulus' || r.Status === 'Selesai' || r.Status === 'UntukTP');

    // Update counts
    document.getElementById('count-baru').textContent = dataBaru.length;
    document.getElementById('count-query').textContent = dataQuery.length;
    document.getElementById('count-akhir').textContent = dataAkhir.length;

    // Render tables (sort by latest first)
    this.renderTable('baru', dataBaru.reverse());
    this.renderTable('query', dataQuery.reverse());
    this.renderTable('akhir', dataAkhir.reverse());

    notify.success('Data dikemaskini!', { timeout: 2000 });
  },

  renderTable: function (tableName, data) {
    const container = document.getElementById('table-' + tableName);

    if (!data || data.length === 0) {
      container.innerHTML = `
        <div class="p-empty">
          <i class="fas fa-inbox"></i>
          <p>Tiada permohonan dalam kategori ini.</p>
        </div>
      `;
      return;
    }

    let html = `
      <div class="p-table">
        <table>
          <thead>
            <tr>
              <th>ReqID</th>
              <th>Sekolah</th>
              <th>Daerah</th>
              <th>Tarikh MAT</th>
              ${tableName === 'query' ? '<th>Catatan</th>' : ''}
              ${tableName === 'akhir' ? '<th>Status</th>' : ''}
              <th style="text-align:right;">Tindakan</th>
            </tr>
          </thead>
          <tbody>
    `;

    data.forEach(row => {
      const reqId = row.ReqID || '';
      const sekolah = row.NamaSekolah || '';
      const kod = row.KodSekolah || '';
      const daerah = row.Daerah || '';
      const tarikh = Util.formatTarikhMAT(row.TarikhMAT) || '-';
      const status = row.Status || '';
      const catatan = row.CatatanQuery || '';

      html += `
        <tr>
          <td style="font-family:monospace; font-weight:700;">${reqId}</td>
          <td>
            <div style="font-weight:700;">${sekolah}</div>
            <div style="font-size:12px; color:var(--muted);">${kod}</div>
          </td>
          <td>${daerah}</td>
          <td>${tarikh}</td>
      `;

      if (tableName === 'query') {
        html += `<td style="font-size:13px;">${catatan ? catatan.substring(0, 50) + '...' : '-'}</td>`;
      }

      if (tableName === 'akhir') {
        let statusBadge = 'st-lain';
        if (status === 'Lulus') statusBadge = 'st-lulus';
        if (status === 'UntukTP') statusBadge = 'st-untuktp';
        html += `<td><span class="p-badge ${statusBadge}">${status}</span></td>`;
      }

      html += `<td class="p-actions">`;

      // Action buttons based on table
      if (tableName === 'baru') {
        html += `
          <button class="peg-view p-btn sm" data-id="${reqId}" title="Lihat">
            <i class="fas fa-eye"></i>
          </button>
          <button class="peg-query p-btn mustard sm" data-id="${reqId}">
            <i class="fas fa-question-circle"></i> Query
          </button>
          <button class="peg-sahkan p-btn green sm" data-id="${reqId}">
            <i class="fas fa-check"></i> Sahkan
          </button>
        `;
      } else if (tableName === 'query') {
        html += `
          <button class="peg-view p-btn sm" data-id="${reqId}">
            <i class="fas fa-eye"></i> Lihat
          </button>
        `;
      } else if (tableName === 'akhir') {
        html += `
          <button class="peg-view p-btn sm" data-id="${reqId}">
            <i class="fas fa-eye"></i> Lihat
          </button>
        `;
      }

      html += `</td></tr>`;
    });

    html += `</tbody></table></div>`;
    container.innerHTML = html;

    // Attach event handlers
    container.querySelectorAll('.peg-view').forEach(btn => {
      btn.onclick = () => this.viewDetails(btn.dataset.id);
    });

    container.querySelectorAll('.peg-query').forEach(btn => {
      btn.onclick = () => this.openQueryModal(btn.dataset.id);
    });

    container.querySelectorAll('.peg-sahkan').forEach(btn => {
      btn.onclick = () => this.openSahkanModal(btn.dataset.id);
    });
  },

  viewDetails: async function (reqId) {
    const token = Util.getToken();
    if (!token) return notify.error('Sila log masuk.');

    notify.loading('Memuat butiran...');

    const res = await Util.postJSON({
      type: 'getStatus',
      authToken: token,
      payload: { reqId }
    });

    notify.dismissLoading();

    if (!res || !res.ok) {
      return notify.error(res.message || 'Gagal panggil server');
    }

    const app = res.data;

    const modalHTML = `
      <div id="detail-modal" class="p-modal-backdrop">
        <div class="p-modal wide">
          <div class="p-modal-head">
            <h3>Butiran Permohonan</h3>
            <button id="close-detail" class="p-modal-close">
              <i class="fas fa-times"></i>
            </button>
          </div>
          <div class="p-modal-body">

            <!-- Maklumat Asas -->
            <div class="p-box">
              <div>
                <p class="p-k">ReqID</p>
                <p class="p-v">${app.ReqID || '-'}</p>
              </div>
              <div>
                <p class="p-k">Status</p>
                <p class="p-v">${app.Status || '-'}</p>
              </div>
              <div>
                <p class="p-k">Kod Sekolah</p>
                <p class="p-v">${app.KodSekolah || '-'}</p>
              </div>
              <div>
                <p class="p-k">Nama Sekolah</p>
                <p class="p-v">${app.NamaSekolah || '-'}</p>
              </div>
              <div>
                <p class="p-k">Daerah</p>
                <p class="p-v">${app.Daerah || '-'}</p>
              </div>
              <div>
                <p class="p-k">Kategori</p>
                <p class="p-v">${app.Kategori || '-'}</p>
              </div>
            </div>

            <!-- Maklumat MAT dengan FORMAT MALAY -->
            <div class="p-box blue">
              <div>
                <p class="p-k">Tarikh Permohonan</p>
                <p class="p-v">${Util.formatMalayDate(app.TarikhPermohonan)}</p>
              </div>
              <div>
                <p class="p-k">Tarikh MAT</p>
                <p class="p-v">${Util.formatMalayDate(app.TarikhMAT)} (${Util.formatMalayDay(app.TarikhMAT)})</p>
              </div>
              <div>
                <p class="p-k">Masa MAT</p>
                <p class="p-v">${Util.formatMalayTime(app.MasaMAT)}</p>
              </div>
              <div>
                <p class="p-k">Tempat MAT</p>
                <p class="p-v">${app.TempatMAT || '-'}</p>
              </div>
            </div>

            <!-- Maklumat Perasmi -->
            <div class="p-box">
              <div>
                <p class="p-k">Nama Perasmi</p>
                <p class="p-v">${app.NamaPerasmi || '-'}</p>
              </div>
              <div>
                <p class="p-k">Jawatan Perasmi</p>
                <p class="p-v">${app.JawatanPerasmi || '-'}</p>
              </div>
            </div>

            <!-- Dokumen Permohonan -->
            <div>
              <p class="p-eyebrow" style="margin-bottom:10px;">Dokumen Permohonan</p>
              <div class="p-doclinks">
                ${app.FileSuratPermohonan ? `<a href="${app.FileSuratPermohonan}" target="_blank" class="p-doclink"><span class="p-pdf">PDF</span> Surat Permohonan</a>` : ''}
                ${app.FileBorangPermohonan ? `<a href="${app.FileBorangPermohonan}" target="_blank" class="p-doclink"><span class="p-pdf">PDF</span> Borang Permohonan</a>` : ''}
                ${app.FileMinitMesyJK ? `<a href="${app.FileMinitMesyJK}" target="_blank" class="p-doclink"><span class="p-pdf">PDF</span> Minit Mesyuarat JK</a>` : ''}
                ${app.FileKertasCadangan ? `<a href="${app.FileKertasCadangan}" target="_blank" class="p-doclink"><span class="p-pdf">PDF</span> Kertas Cadangan</a>` : ''}
              </div>
            </div>

            <!-- Surat Kelulusan (if exists) -->
            ${app.SuratKelulusan ? `
            <div class="p-alert green">
              <i class="fas fa-check-circle"></i>
              <div>
                <strong>Surat Kelulusan</strong>
                <div style="margin-top:10px;">
                  <a href="${app.SuratKelulusan}" target="_blank" class="p-btn green sm">
                    <i class="fas fa-file-pdf"></i> Lihat / Muat Turun Surat Kelulusan
                  </a>
                </div>
              </div>
            </div>
            ` : ''}

            <!-- Query Alert (if status Query) -->
            ${app.Status === 'Query' && app.CatatanQuery ? `
            <div class="p-alert" style="background:#FFF3CF;">
              <i class="fas fa-exclamation-triangle"></i>
              <div>
                <strong>Catatan Query:</strong>
                <p style="margin:4px 0 0;">${app.CatatanQuery}</p>
              </div>
            </div>
            ` : ''}
            <!-- Catatan Sekolah (if exists) -->
            ${app.CatatanSekolah ? `
            <div class="p-alert blue">
              <i class="fas fa-school"></i>
              <div>
                <strong>Catatan Balasan Sekolah:</strong>
                <p style="margin:4px 0 0; white-space:pre-wrap;">${app.CatatanSekolah}</p>
              </div>
            </div>
            ` : ''}
          </div>

          <!-- Close Button -->
          <div class="p-modal-foot">
            <button id="close-detail-btn" class="p-btn">Tutup</button>
          </div>
        </div>
      </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);

    document.getElementById('close-detail').onclick = () => {
      document.getElementById('detail-modal').remove();
    };
    document.getElementById('close-detail-btn').onclick = () => {
      document.getElementById('detail-modal').remove();
    };
  },

  openQueryModal: function (reqId) {
    const modalHTML = `
      <div id="query-modal" class="p-modal-backdrop" style="z-index: 99999;">
        <div class="p-modal">
          <div class="p-modal-head" style="background:var(--mustard); color:var(--ink);">
            <h3>Tandakan Query</h3>
            <button id="close-query" class="p-modal-close" style="border-color:var(--ink); color:var(--ink);">
              <i class="fas fa-times"></i>
            </button>
          </div>

          <form id="query-form">
            <div class="p-modal-body">
              <div>
                <label>Catatan Query <span class="p-req">*</span></label>
                <textarea id="query-note" rows="4" required placeholder="Nyatakan dengan jelas apa yang perlu diperbetulkan oleh sekolah..."></textarea>
              </div>
            </div>

            <div class="p-modal-foot">
              <button type="button" id="cancel-query" class="p-btn">Batal</button>
              <button type="submit" class="p-btn mustard">
                <i class="fas fa-question-circle"></i> Hantar Query
              </button>
            </div>
          </form>
        </div>
      </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);

    document.getElementById('close-query').onclick = () => {
      document.getElementById('query-modal').remove();
    };
    document.getElementById('cancel-query').onclick = () => {
      document.getElementById('query-modal').remove();
    };

    document.getElementById('query-form').onsubmit = async (e) => {
      e.preventDefault();
      await this.sendQuery(reqId);
    };
  },

 sendQuery: async function (reqId) {
    const note = document.getElementById('query-note').value.trim();

    if (!note) {
      return notify.warning('Sila masukkan catatan query.');
    }

    const token = Util.getToken();
    if (!token) return notify.error('Sila log masuk.');

    notify.loading('Menghantar query...');

    const res = await Util.postJSON({
      type: 'query',
      authToken: token,
      payload: { reqId, note }
    });

    notify.dismissLoading();

    if (!res || !res.ok) {
      return notify.error(res.message || 'Gagal hantar query');
    }

    document.getElementById('query-modal').remove();
    notify.success('Permohonan ditandakan sebagai Query.');
    this.loadAllTables();
  },

  openSahkanModal: function (reqId) {
    const modalHTML = `
      <div id="sahkan-modal" class="p-modal-backdrop" style="z-index: 99999;">
        <div class="p-modal">
          <div class="p-modal-head" style="background:var(--green);">
            <h3>Sahkan Permohonan</h3>
            <button id="close-sahkan" class="p-modal-close">
              <i class="fas fa-times"></i>
            </button>
          </div>

          <form id="sahkan-form">
            <div class="p-modal-body">
              <div class="p-alert blue">
                <i class="fas fa-info-circle"></i>
                <div>Sila masukkan maklumat surat untuk dihantar ke TP.</div>
              </div>

              <div>
                <label>Jilid <span class="p-req">*</span></label>
                <input type="text" id="sahkan-jilid" required placeholder="Contoh: 1/2025">
              </div>

              <div>
                <label>Bil Surat <span class="p-req">*</span></label>
                <input type="text" id="sahkan-bilsurat" required placeholder="Contoh: JPNP.SPS.600-1/1/2(25)">
              </div>

              <div>
                <label>Tarikh Surat <span class="p-req">*</span></label>
                <input type="date" id="sahkan-tarikh" required>
              </div>
            </div>

            <div class="p-modal-foot">
              <button type="button" id="cancel-sahkan" class="p-btn">
                Batal
              </button>
              <button type="submit" class="p-btn green">
                <i class="fas fa-check"></i> Sahkan &amp; Hantar ke TP
              </button>
            </div>
          </form>
        </div>
      </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);

    // Set default date to today
    document.getElementById('sahkan-tarikh').valueAsDate = new Date();

    document.getElementById('close-sahkan').onclick = () => {
      document.getElementById('sahkan-modal').remove();
    };
    document.getElementById('cancel-sahkan').onclick = () => {
      document.getElementById('sahkan-modal').remove();
    };

    document.getElementById('sahkan-form').onsubmit = async (e) => {
      e.preventDefault();
      await this.sendSahkan(reqId);
    };
  },

  sendSahkan: async function (reqId) {
    const jilid = document.getElementById('sahkan-jilid').value.trim();
    const bilSurat = document.getElementById('sahkan-bilsurat').value.trim();
    const tarikhSurat = document.getElementById('sahkan-tarikh').value;

    if (!jilid || !bilSurat || !tarikhSurat) {
      return notify.warning('Sila lengkapkan semua maklumat.');
    }

    const token = Util.getToken();
    if (!token) return notify.error('Sila log masuk.');

    notify.loading('Memproses pengesahan...');

    const res = await Util.postJSON({
      type: 'pegawaiSahkan',
      authToken: token,
      payload: { reqId, jilid, bilSurat, tarikhSurat }
    });

    notify.dismissLoading();

    if (!res || !res.ok) {
      return notify.error(res.message || 'Gagal sahkan permohonan');
    }

    document.getElementById('sahkan-modal').remove();
    notify.success('Permohonan disahkan dan dihantar ke TP!');
    this.loadAllTables();
  }

};

// auto init
document.addEventListener('DOMContentLoaded', () => PegawaiUI.init());


