// tp.js
// --------------------------------------------------
// Dashboard Timbalan Pengarah (Kelulusan + Generate Surat + Config)
// --------------------------------------------------

const TPUI = {

    init: function () {
        //const role = Util.getRole();
        //if (role === "tp") {
        //    document.getElementById("tp-login").classList.add("hidden");
        //    document.getElementById("tp-dashboard").classList.remove("hidden");
        //    this.loadDashboard();
        //}
    },

    loadDashboard: function () {
        const el = document.getElementById("tp-dashboard");

        el.innerHTML = `
            <div class="p-card">
                <div class="p-body">
                    <div style="display:flex; justify-content:space-between; align-items:center; gap:16px; flex-wrap:wrap;">
                        <div>
                            <p class="p-eyebrow">Timbalan Pengarah</p>
                            <h3 class="p-title" style="font-size:26px;">Dashboard TP</h3>
                        </div>
                        <button id="tp-logout" class="p-btn red sm"><i class="fas fa-sign-out-alt"></i> Logout</button>
                    </div>
                </div>
            </div>

            <!-- CONFIG PANEL -->
            <div class="p-card">
                <div class="p-sec"><span class="p-num"><i class="fas fa-cog" style="font-size: 12px;"></i></span><h3>Tetapan Sistem</h3></div>
                <div class="p-body">
                    <div class="p-grid" style="padding:0;">
                        <div>
                            <label>Tarikh Mula Persekolahan</label>
                            <input id="tp-school-start" type="date">
                            <p class="p-hint">Permohonan MAT mesti dalam 90 hari dari tarikh ini</p>
                        </div>
                        <div style="display:flex; align-items:flex-end;">
                            <button id="tp-save-config" class="p-btn green">
                                <i class="fas fa-save"></i> Simpan Tetapan
                            </button>
                        </div>
                    </div>

                    <!-- TARIKH KHAS -->
                    <div style="margin-top:22px; padding-top:18px; border-top:2px dashed var(--ink);">
                        <label>Tarikh Khas (dibenarkan walaupun hari bekerja)</label>
                        <div style="display:flex; flex-wrap:wrap; gap:12px; align-items:flex-end;">
                            <div>
                                <span class="p-hint" style="display:block; margin:0 0 4px;">Tarikh Mula</span>
                                <input id="tp-ov-start" type="date">
                            </div>
                            <div>
                                <span class="p-hint" style="display:block; margin:0 0 4px;">Tarikh Akhir</span>
                                <input id="tp-ov-end" type="date">
                            </div>
                            <button id="tp-ov-add" type="button" class="p-btn navy">
                                <i class="fas fa-plus"></i> Tambah
                            </button>
                        </div>
                        <div id="tp-ov-list" style="margin-top:12px; display:flex; flex-wrap:wrap; gap:8px;"></div>
                        <p class="p-hint">Tekan <strong>Simpan Tetapan</strong> selepas tambah/padam tarikh khas.</p>
                    </div>
                    <div id="tp-config-status" style="margin-top:12px;"></div>
                </div>
            </div>

            <!-- SENARAI KELULUSAN -->
            <div class="p-card">
                <div class="p-sec alt"><span class="p-num"><i class="fas fa-stamp" style="font-size: 12px;"></i></span><h3>Senarai Untuk Kelulusan</h3></div>
                <div class="p-body">
                    <!-- ACTION BUTTONS -->
                    <div style="display:flex; flex-wrap:wrap; gap:10px; margin-bottom:16px;">
                        <button id="tp-refresh" class="p-btn sm">
                            <i class="fas fa-sync"></i> Refresh
                        </button>
                        <button id="tp-select-all" class="p-btn sm">
                            <i class="fas fa-check-square mr-1"></i> Pilih Semua
                        </button>
                        <button id="tp-approve" class="p-btn green sm">
                            <i class="fas fa-check"></i> Luluskan Terpilih
                        </button>
                    </div>

                    <!-- TABLE -->
                    <div class="p-table">
                        <table>
                            <thead>
                                <tr>
                                    <th>Pilih</th>
                                    <th>ReqID</th>
                                    <th>Sekolah</th>
                                    <th>Tarikh MAT</th>
                                    <th>Status</th>
                                    <th>Dokumen</th>
                                </tr>
                            </thead>
                            <tbody id="tp-list"></tbody>
                        </table>
                    </div>
                </div>
            </div>
        `;

        // Event handlers
        document.getElementById('tp-refresh').onclick = () => this.loadList();
        document.getElementById('tp-logout').onclick = () => AuthUI.logout();
        document.getElementById('tp-select-all').onclick = () => this.selectAll();
        document.getElementById('tp-approve').onclick = () => this.approveSelected();
        document.getElementById('tp-save-config').onclick = () => this.saveConfig();
        document.getElementById('tp-ov-add').onclick = () => this.addOverride();
        
        // Load data
        this.loadConfig();
        this.loadList();
    },

    selectAll: function () {
        const checkboxes = document.querySelectorAll('.tp-check');
        const allChecked = [...checkboxes].every(cb => cb.checked);
        
        checkboxes.forEach(cb => {
            cb.checked = !allChecked;
        });
        
        const btn = document.getElementById('tp-select-all');
        if (allChecked) {
            btn.innerHTML = '<i class="fas fa-check-square mr-1"></i> Pilih Semua';
        } else {
            btn.innerHTML = '<i class="fas fa-square mr-1"></i> Nyahpilih Semua';
        }
    },

    loadConfig: async function() {
        const token = Util.getToken();
        if (!token) return;
        
        try {
            const res = await Util.postJSON({
                type: 'getConfig',
                payload: { key: 'SCHOOL_START_DATE' }
            });
            
            if (res.ok && res.value) {
                document.getElementById('tp-school-start').value = res.value;
                document.getElementById('tp-config-status').innerHTML = 
                    '<span class="p-chip green"><i class="fas fa-check-circle"></i> Tarikh semasa: ' + res.value + '</span>';
            } else {
                document.getElementById('tp-config-status').innerHTML = 
                                        '<span class="p-chip"><i class="fas fa-info-circle"></i> Tiada tarikh ditetapkan</span>';
            }

            // Tarikh khas
            const ov = await Util.postJSON({
                type: 'getConfig',
                payload: { key: 'OVERRIDE_DATES' }
            });
            this.overrideRanges = this.parseOverride(ov.ok ? ov.value : '');
            this.renderOverrideList();
        } catch (err) {
            console.error('Failed to load config:', err);
        }
    },

    // ---------- TARIKH KHAS ----------
    overrideRanges: [],

    parseOverride: function (str) {
        if (!str) return [];
        return String(str).split(',')
            .map(p => p.trim().split(':'))
            .filter(p => /^\d{4}-\d{2}-\d{2}$/.test(p[0]))
            .map(p => ({ start: p[0], end: p[1] || p[0] }));
    },

    addOverride: function () {
        const start = document.getElementById('tp-ov-start').value;
        const end = document.getElementById('tp-ov-end').value || start;

        if (!start) return notify.warning('Sila pilih Tarikh Mula.');
        if (end < start) return notify.warning('Tarikh Akhir mesti sama atau selepas Tarikh Mula.');

        this.overrideRanges.push({ start, end });
        this.overrideRanges.sort((a, b) => a.start.localeCompare(b.start));
        this.renderOverrideList();

        document.getElementById('tp-ov-start').value = '';
        document.getElementById('tp-ov-end').value = '';
    },

    removeOverride: function (idx) {
        this.overrideRanges.splice(idx, 1);
        this.renderOverrideList();
    },

    renderOverrideList: function () {
        const el = document.getElementById('tp-ov-list');
        if (!el) return;

        if (!this.overrideRanges.length) {
            el.innerHTML = '<span class="p-chip"><i class="fas fa-info-circle"></i> Tiada tarikh khas</span>';
            return;
        }

        el.innerHTML = this.overrideRanges.map((r, i) => `
            <span class="p-chip blue">
                <i class="fas fa-calendar-day"></i>
                <span>${Util.formatMalayDate(r.start)}${r.end !== r.start ? ' – ' + Util.formatMalayDate(r.end) : ''}</span>
                <button type="button" class="tp-ov-del p-chip-x" data-idx="${i}" title="Padam">
                    <i class="fas fa-times"></i>
                </button>
            </span>
        `).join('');

        el.querySelectorAll('.tp-ov-del').forEach(btn => {
            btn.onclick = () => this.removeOverride(parseInt(btn.dataset.idx, 10));
        });
    },

    saveConfig: async function() {
        const token = Util.getToken();
        if (!token) return Util.toast('Sila log masuk.', 'error');
        
        const startDate = document.getElementById('tp-school-start').value;
        
        if (!startDate) {
            return Util.toast('Sila pilih tarikh mula persekolahan.', 'error');
        }
        
        Util.toast('Menyimpan tetapan...', 'info', 1500);
        
        const res = await Util.postJSON({
            type: 'setConfig',
            authToken: token,
            payload: {
                key: 'SCHOOL_START_DATE',
                value: startDate
            }
        });
        
        if (!res.ok) {
            return Util.toast(res.message || 'Gagal simpan tetapan', 'error');
        }

        // Simpan tarikh khas
        const ovValue = this.overrideRanges.map(r => r.start + ':' + r.end).join(',');
        const resOv = await Util.postJSON({
            type: 'setConfig',
            authToken: token,
            payload: {
                key: 'OVERRIDE_DATES',
                value: ovValue
            }
        });

        if (!resOv.ok) {
            return Util.toast(resOv.message || 'Gagal simpan tarikh khas', 'error');
        }
        
        Util.toast('✓ Tetapan berjaya disimpan!', 'success');
        
        document.getElementById('tp-config-status').innerHTML = 
            '<span class="p-chip green"><i class="fas fa-check-circle"></i> Tarikh semasa: ' + startDate + '</span>';
    },

    loadList: async function () {
        Util.toast("Memuat senarai kelulusan...", "info", 1000);

        const token = Util.getToken();
        const res = await Util.postJSON({
            type: "list",
            authToken: token,
            payload: { status: "UntukTP" }
        });

        if (!res.ok) {
            Util.toast(res.message, "error");
            return;
        }

        this.renderList(res.data);
    },

    renderList: function (data) {
        const out = document.getElementById("tp-list");

        if (!data || !data.length) {
            out.innerHTML = `
                <tr><td colspan="6" class="p-empty"><i class="fas fa-inbox"></i>Tiada permohonan untuk TP.</td></tr>
            `;
            return;
        }

        let html = "";

        data.forEach(r => {
            const req = r["ReqID"];
            const sekolah = r["NamaSekolah"];
            const tarikh = r["TarikhMAT"];
            const status = r["Status"];

            const surat = r["FileSuratPermohonan"];
            const borang = r["FileBorangPermohonan"];
            const minit = r["FileMinitMesyJK"];
            const kertas = r["FileKertasCadangan"];

            html += `
                <tr>
                    <td>
                        <input type="checkbox" class="tp-check" value="${req}" style="width:20px; height:20px; accent-color:var(--navy);">
                    </td>
                    <td style="font-family:monospace; font-weight:700;">${req}</td>
                    <td style="font-weight:600;">${sekolah}</td>
                    <td>${Util.formatMalayDate(tarikh)}</td>
                    <td>
                        <span class="p-badge st-untuktp">${status}</span>
                    </td>
                    <td>
                        <div style="display:flex; flex-wrap:wrap; gap:6px;">
                            <a href="${surat}" class="p-btn sm" target="_blank"><span class="p-pdf">PDF</span> Surat</a>
                            <a href="${borang}" class="p-btn sm" target="_blank"><span class="p-pdf">PDF</span> Borang</a>
                            <a href="${minit}" class="p-btn sm" target="_blank"><span class="p-pdf">PDF</span> Minit</a>
                            <a href="${kertas}" class="p-btn sm" target="_blank"><span class="p-pdf">PDF</span> Kertas</a>
                        </div>
                    </td>
                </tr>
            `;
        });

        out.innerHTML = html;
    },

    approveSelected: async function () {
        const ids = [...document.querySelectorAll(".tp-check:checked")].map(i => i.value);
        if (!ids.length) return notify.warning("Sila pilih sekurang-kurangnya satu permohonan.");

        notify.confirm(
            `Anda pasti untuk meluluskan ${ids.length} permohonan terpilih?`,
            async () => {
                notify.loading("Memproses kelulusan...");
                
                const token = Util.getToken();
                const res = await Util.postJSON({
                    type: "approve",
                    authToken: token,
                    payload: { reqIds: ids, action: "lulus" }
                });

                notify.dismissLoading();

                if (!res.ok) return notify.error(res.message || "Gagal meluluskan");

                notify.success(`${ids.length} permohonan berjaya diluluskan!`);
                this.loadList();
            }
        );
    },
    
};

// Auto init
document.addEventListener("DOMContentLoaded", () => TPUI.init());




