// forms.js - PIBG @ SPS (COMPLETE & FINAL)
// --------------------------------------------------

const FormUI = {

    schoolStartDate: null,

    init: function () {
        this.renderForm();
        this.populateYearDropdown();
        this.setupSchoolLookup();
        this.setupDateRestrictions();
        this.loadSystemConfig();
        this.setTarikhPermohonan();
    },

    loadSystemConfig: async function() {
        try {
            const res = await Util.postJSON({
                type: 'getConfig',
                payload: { key: 'SCHOOL_START_DATE' }
            });
            
            if (res.ok && res.value) {
                this.schoolStartDate = res.value;
                console.log('School start date loaded:', this.schoolStartDate);
            }
        } catch (err) {
            console.error('Failed to load config:', err);
        }
    },

    setTarikhPermohonan: function() {
        const today = new Date();
        const todayStr = today.toLocaleDateString('ms-MY', { day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase();
        const el = document.getElementById('f-tarikhpermohonan');
        if (el) el.value = todayStr;
    },

    renderForm: function () {
        document.getElementById("form-container").innerHTML = `
            <div>

                <!-- 1. Maklumat Sekolah -->
                <section class="p-card">
                    <div class="p-sec"><span class="p-num">1</span><h3>Maklumat Sekolah</h3></div>
                    <div class="p-grid">
                        <div>
                            <label for="f-kod">Kod Sekolah <span class="p-req">*</span></label>
                            <input id="f-kod" placeholder="Contoh: CBA0001" maxlength="7" style="text-transform: uppercase;">
                            <p class="p-hint">Masukkan kod sekolah anda</p>
                        </div>
                        <div>
                            <label for="f-email">Emel Sekolah <span class="p-req">*</span></label>
                            <input id="f-email" type="email" placeholder="sekolah@moe.edu.my">
                        </div>
                        <div>
                            <label for="f-nama-sekolah">Nama Sekolah</label>
                            <input id="f-nama-sekolah" readonly placeholder="(Auto-fill)">
                        </div>
                        <div>
                            <label for="f-kategori">Kategori</label>
                            <input id="f-kategori" readonly placeholder="(Auto-fill)">
                        </div>
                        <div>
                            <label for="f-daerah">Daerah</label>
                            <input id="f-daerah" readonly placeholder="(Auto-fill)">
                        </div>
                        <div>
                            <label for="f-poskod">Poskod</label>
                            <input id="f-poskod" placeholder="Cth: 24500">
                        </div>
                        <div>
                            <label for="f-tahun">Tahun <span class="p-req">*</span></label>
                            <select id="f-tahun" required>
                                <option value="">-- Pilih Tahun --</option>
                            </select>
                        </div>
                    </div>
                </section>

                <!-- 2. Maklumat Surat Permohonan -->
                <section class="p-card">
                    <div class="p-sec alt"><span class="p-num">2</span><h3>Maklumat Surat Permohonan</h3></div>
                    <div class="p-grid">
                        <div>
                            <label for="f-rujukan">No. Rujukan Surat <span class="p-req">*</span></label>
                            <input id="f-rujukan" placeholder="Contoh: PIBG/001/2025">
                        </div>
                        <div>
                            <label for="f-tarikhsurat">Tarikh Surat <span class="p-req">*</span></label>
                            <input id="f-tarikhsurat" type="date">
                        </div>
                    </div>
                </section>

                <!-- 3. Maklumat Permohonan MAT -->
                <section class="p-card">
                    <div class="p-sec"><span class="p-num">3</span><h3>Maklumat Permohonan MAT</h3></div>
                    <div class="p-grid">
                        <div>
                            <label for="f-tarikhpermohonan">Tarikh Permohonan</label>
                            <input id="f-tarikhpermohonan" type="text" readonly value="" style="font-weight: 700;">
                            <p class="p-hint">Tarikh permohonan (automatik)</p>
                        </div>
                        <div>
                            <label for="f-tarikhmat">Tarikh Cadangan MAT <span class="p-req">*</span></label>
                            <input id="f-tarikhmat" type="text" placeholder="Klik untuk pilih tarikh" readonly>
                            <p class="p-hint">
                                Mesti 30 hari sebelum tarikh MAT<br>
                                Dalam 90 hari dari tarikh buka sekolah<br>
                                Hanya Sabtu (minggu genap) atau Ahad
                            </p>
                        </div>
                        <div>
                            <label for="bmat">Bilangan Mesyuarat Agung Tahunan (BMAT) <span class="p-req">*</span></label>
                            <input type="number" id="bmat" min="1" max="999" placeholder="Contoh: 45" required>
                            <p class="p-hint">Masukkan nombor sahaja (cth: 45)</p>
                        </div>
                        <div>
                            <label for="f-masamat">Masa MAT <span class="p-req">*</span></label>
                            <input id="f-masamat" type="time">
                        </div>
                        <div>
                            <label for="f-tempatmat">Tempat MAT <span class="p-req">*</span></label>
                            <input id="f-tempatmat" placeholder="Contoh: Dewan Sekolah">
                        </div>
                        <div>
                            <label for="f-perasmi">Nama Perasmi <span class="p-req">*</span></label>
                            <input id="f-perasmi">
                        </div>
                        <div>
                            <label for="f-jawatan">Jawatan Perasmi <span class="p-req">*</span></label>
                            <input id="f-jawatan" placeholder="Contoh: Pengarah JPN Pahang">
                        </div>
                    </div>
                </section>

                <!-- 4. Maklumat Penghubung -->
                <section class="p-card">
                    <div class="p-sec alt"><span class="p-num">4</span><h3>Maklumat Penghubung</h3></div>
                    <div class="p-grid">
                        <div>
                            <label for="f-penghubung">Nama Penghubung <span class="p-req">*</span></label>
                            <input id="f-penghubung">
                        </div>
                        <div>
                            <label for="f-telefon">No. Telefon <span class="p-req">*</span></label>
                            <input id="f-telefon" type="tel" placeholder="Contoh: 012-3456789">
                        </div>
                    </div>
                </section>

                <!-- 5. Dokumen Upload -->
                <section class="p-card">
                    <div class="p-sec"><span class="p-num">5</span><h3>Muat Naik Dokumen (PDF sahaja) <span style="color: var(--mustard);">*</span></h3></div>
                    <p class="p-hint" style="padding: 18px 24px 0; margin: 0;">Setiap fail disarankan tidak melebihi <strong>3MB</strong>.</p>
                    <div class="p-docs">
                        <div class="p-doc">
                            <span class="p-docnum">01</span>
                            <label for="f-surat"><strong>Surat Permohonan</strong></label>
                            <input id="f-surat" type="file" accept="application/pdf">
                        </div>
                        <div class="p-doc">
                            <span class="p-docnum">02</span>
                            <label for="f-borang"><strong>Borang Permohonan</strong></label>
                            <input id="f-borang" type="file" accept="application/pdf">
                        </div>
                        <div class="p-doc">
                            <span class="p-docnum">03</span>
                            <label for="f-minit"><strong>Minit Mesyuarat JK</strong></label>
                            <input id="f-minit" type="file" accept="application/pdf">
                        </div>
                        <div class="p-doc">
                            <span class="p-docnum">04</span>
                            <label for="f-kertas"><strong>Kertas Cadangan</strong></label>
                            <input id="f-kertas" type="file" accept="application/pdf">
                        </div>
                    </div>
                </section>

                <!-- Submit Button -->
                <div style="display: flex; justify-content: flex-end; margin-top: 24px;">
                    <button id="btn-hantar" type="button" class="p-btn navy">
                        <i class="fas fa-paper-plane"></i>
                        Hantar Permohonan
                    </button>
                </div>

                <!-- Result -->
                <div id="form-result" style="margin-top: 24px;"></div>
            </div>
        `;

        document.getElementById("btn-hantar").onclick = () => this.submitForm();
        // Warning jika fail melebihi 3MB (tetapi masih dibenarkan)
    ['f-surat','f-borang','f-minit','f-kertas'].forEach(id => {
    const input = document.getElementById(id);
    if (!input) return;

    input.addEventListener('change', () => {
        const file = input.files[0];
        const tile = input.closest('.p-doc');
        if (tile) tile.classList.toggle('done', !!file);
        if (!file) return;

        if (file.size > 3 * 1024 * 1024) {
            notify.warning(
                "Saiz fail melebihi 3MB. Disarankan kecilkan fail untuk elakkan masalah muat naik.",
                { timeout: 6000 }
            );
        }
    });
});

    },
    
        populateYearDropdown: async function() {
        const yearSelect = document.getElementById('f-tahun');
        let startYear = new Date().getFullYear(); // fallback jika takwim tiada

        // Tahun bermula ikut takwim (SCHOOL_START_DATE: yyyy-MM-dd)
        try {
            const res = await Util.postJSON({
                type: 'getConfig',
                payload: { key: 'SCHOOL_START_DATE' }
            });
            if (res.ok && res.value && /^\d{4}/.test(String(res.value))) {
                startYear = parseInt(String(res.value).substring(0, 4), 10);
            }
        } catch (err) {
            console.error('Year dropdown config error:', err);
        }
        
        for (let i = 0; i < 5; i++) {
            const year = startYear + i;
            const option = document.createElement('option');
            option.value = year;
            option.textContent = year;
            yearSelect.appendChild(option);
        }
    },
    
    setupSchoolLookup: function() {
        const kodInput = document.getElementById('f-kod');
        
        kodInput.addEventListener('blur', async function() {
            const kod = this.value.trim().toUpperCase();
            
            if (!kod) return;
            
            document.getElementById('f-nama-sekolah').value = '';
            document.getElementById('f-kategori').value = '';
            document.getElementById('f-daerah').value = '';
            
            Util.toast('Mencari maklumat sekolah...', 'info', 1000);
            
            try {
                const res = await Util.postJSON({
                    type: 'lookupSchool',
                    payload: { schoolCode: kod }
                });
                
                if (res.ok && res.data) {
                    document.getElementById('f-nama-sekolah').value = res.data.NamaSekolah || '';
                    document.getElementById('f-kategori').value = res.data.Kategori || '';
                    document.getElementById('f-daerah').value = res.data.Daerah || '';
                    Util.toast('Maklumat sekolah ditemui!', 'success');
                } else {
                    Util.toast('Kod sekolah tidak dijumpai dalam pangkalan data.', 'error');
                }
            } catch (err) {
                Util.toast('Gagal dapatkan maklumat sekolah.', 'error');
            }
        });
    },

    setupDateRestrictions: async function() {
        let schoolStartDate = null;
        
        // Get school start date from config
        try {
            const res = await Util.postJSON({
                type: 'getConfig',
                payload: { key: 'SCHOOL_START_DATE' }
            });
            
            if (res.ok && res.value) {
                schoolStartDate = new Date(res.value + 'T00:00:00');
                console.log('School start date loaded:', res.value);
            }
        } catch (err) {
            console.error('Config load error:', err);
        }
        
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        // MINIMUM: 30 days from TODAY (not from submission date)
        const minDate = new Date(today);
        minDate.setDate(minDate.getDate() + 30);
        
        // MAXIMUM: 90 days from school start date (if configured)
        let maxDate = new Date(today);
        maxDate.setMonth(maxDate.getMonth() + 6); // Default 6 months if no config
        
        if (schoolStartDate && !isNaN(schoolStartDate.getTime())) {
            const max90 = new Date(schoolStartDate);
            max90.setDate(max90.getDate() + 90);
            maxDate = max90;
            console.log('Max date (90 days from school start):', maxDate.toISOString().split('T')[0]);
        }
        
        console.log('Date restrictions:', {
            min: minDate.toISOString().split('T')[0],
            max: maxDate.toISOString().split('T')[0]
        });
                // ===== OVERRIDE TARIKH KHAS (dari Tetapan Sistem TP) =====
        // Format OVERRIDE_DATES: "YYYY-MM-DD:YYYY-MM-DD,YYYY-MM-DD:YYYY-MM-DD"
        let overrideRanges = [];
        try {
            const ovRes = await Util.postJSON({
                type: 'getConfig',
                payload: { key: 'OVERRIDE_DATES' }
            });
            if (ovRes.ok && ovRes.value) {
                overrideRanges = String(ovRes.value).split(',')
                    .map(p => p.trim().split(':'))
                    .filter(p => /^\d{4}-\d{2}-\d{2}$/.test(p[0]))
                    .map(p => ({ start: p[0], end: p[1] || p[0] }));
            }
            console.log('Override dates:', overrideRanges);
        } catch (err) {
            console.error('Override config error:', err);
        }

        function isOverrideDate(date) {
            const d = Util.formatDate(date); // YYYY-MM-DD (waktu tempatan)
            return overrideRanges.some(r => d >= r.start && d <= r.end);
        }

        flatpickr("#f-tarikhmat", {
            minDate: minDate,
            maxDate: maxDate,
            dateFormat: "Y-m-d",
            altInput: true,
            altFormat: "d M Y",
            locale: {
                months: {
                    shorthand: ['JAN', 'FEB', 'MAC', 'APR', 'MEI', 'JUN', 'JUL', 'OGO', 'SEP', 'OKT', 'NOV', 'DIS'],
                    longhand: ['Januari', 'Februari', 'Mac', 'April', 'Mei', 'Jun', 'Julai', 'Ogos', 'September', 'Oktober', 'November', 'Disember']
                },
                weekdays: {
                    shorthand: ['AHD', 'ISN', 'SEL', 'RAB', 'KHA', 'JUM', 'SAB'],
                    longhand: ['Ahad', 'Isnin', 'Selasa', 'Rabu', 'Khamis', 'Jumaat', 'Sabtu']
                }
            },
            
            disable: [
            function(date) {

                // ✅ TARIKH KHAS → HIDUP seperti Ahad
                if (isOverrideDate(date)) {
                    return false;
                }

                const day = date.getDay(); // 0=Ahad, 6=Sabtu

                // ❌ Isnin–Jumaat (selain tarikh khas)
                if (day >= 1 && day <= 5) {
                    return true;
                }

                // ✅ Ahad
                if (day === 0) {
                    return false;
                }

                // ✅ Sabtu minggu genap sahaja
                if (day === 6) {
                    const dateNum = date.getDate();
                    const firstDay = new Date(
                        date.getFullYear(),
                        date.getMonth(),
                        1
                    ).getDay();

                    const weekNumber = Math.ceil((dateNum + firstDay) / 7);
                    return ![2, 4].includes(weekNumber);
                }

                return false;
            }
            ],
            
            onChange: function(selectedDates, dateStr) {
                if (selectedDates.length > 0) {
                    const selectedDate = selectedDates[0];
                    const day = selectedDate.getDay();
                    const dayName = ['Ahad', 'Isnin', 'Selasa', 'Rabu', 'Khamis', 'Jumaat', 'Sabtu'][day];
                    
                    // Calculate days from today
                    const daysFromToday = Math.ceil((selectedDate - today) / (1000 * 60 * 60 * 24));
                    
                    notify.success(`✓ ${dayName}, ${dateStr} (${daysFromToday} hari dari sekarang)`, { timeout: 3000 });
                }
            },
            
            onReady: function(selectedDates, dateStr, instance) {
                console.log('Flatpickr ready. Min:', instance.config.minDate, 'Max:', instance.config.maxDate);
            }
        });
    },

   submitForm: async function () {
    const kod = document.getElementById("f-kod").value.trim();
    const email = document.getElementById("f-email").value.trim();
    const bmat = document.getElementById("bmat").value.trim();
    const namaSekolah = document.getElementById("f-nama-sekolah").value.trim();
    const kategori = document.getElementById("f-kategori").value.trim();
    const daerah = document.getElementById("f-daerah").value.trim();
    const poskod = (document.getElementById("f-poskod") ? document.getElementById("f-poskod").value.trim() : '');
    const tahun = document.getElementById("f-tahun").value.trim();
    const rujukan = document.getElementById("f-rujukan").value.trim();
    const tarikhSurat = document.getElementById("f-tarikhsurat").value;
    const tarikhPermohonan = new Date().toISOString().split('T')[0];
    const tarikhMAT = document.getElementById("f-tarikhmat").value;
    const masaMAT = document.getElementById("f-masamat").value;
    const tempatMAT = document.getElementById("f-tempatmat").value.trim();
    const perasmi = document.getElementById("f-perasmi").value.trim();
    const jawatan = document.getElementById("f-jawatan").value.trim();
    const penghubung = document.getElementById("f-penghubung").value.trim();
    const telefon = document.getElementById("f-telefon").value.trim();
    const fSurat = document.getElementById("f-surat").files[0];
    const fBorang = document.getElementById("f-borang").files[0];
    const fMinit = document.getElementById("f-minit").files[0];
    const fKertas = document.getElementById("f-kertas").files[0];

    if (!kod || !email || !namaSekolah || !bmat || !tahun || !rujukan || !tarikhSurat || !tarikhMAT || !masaMAT || !tempatMAT || !perasmi || !jawatan || !penghubung || !telefon) {
    return notify.error("Sila lengkapkan semua ruangan yang bertanda bintang (*)");
    }
    
    // Validate BMAT number
    if (!bmat || parseInt(bmat) < 1) {
        return notify.error("Sila masukkan Bilangan MAT (nombor positif)");
    }
    if (!fSurat || !fBorang || !fMinit || !fKertas) {
        return notify.error("Keempat-empat dokumen PDF (Surat, Borang, Minit, Kertas Cadangan) mesti dimuat naik");
    }

    const loadingEl = document.getElementById('loading-overlay');
    if (loadingEl) loadingEl.style.display = 'flex';
    notify.loading("Sedang menghantar permohonan ke pelayan...");

    try {
        // ambil base64 object dengan Util.fileToBase64 (yang return {name,type,data})
        const suratObj = await Util.fileToBase64(fSurat);
        const borangObj = await Util.fileToBase64(fBorang);
        const minitObj = await Util.fileToBase64(fMinit);
        const kertasObj = await Util.fileToBase64(fKertas);

        // normalisasi: ambil pure base64 string tanpa prefix/whitespace
        const normalizeBase64 = (x) => {
            if (!x) return '';
            if (typeof x === 'string') return x.replace(/^data:.*;base64,/, '').replace(/\s+/g, '');
            if (typeof x === 'object' && x.data) return String(x.data).replace(/\s+/g, '');
            return '';
        };

        const bSurat = normalizeBase64(suratObj);
        const bBorang = normalizeBase64(borangObj);
        const bMinit = normalizeBase64(minitObj);
        const bKertas = normalizeBase64(kertasObj);

        const namaSurat = (suratObj && suratObj.name) ? suratObj.name : 'SuratPermohonan.pdf';
        const namaBorang = (borangObj && borangObj.name) ? borangObj.name : 'BorangPermohonan.pdf';
        const namaMinit = (minitObj && minitObj.name) ? minitObj.name : 'MinitMesyuaratJK.pdf';
        const namaKertas = (kertasObj && kertasObj.name) ? kertasObj.name : 'KertasCadangan.pdf';

        // debug logs
        console.log('UPLOAD DEBUG lengths:', {
            surat_len: bSurat.length,
            minit_len: bMinit.length,
            kertas_len: bKertas.length
        });
        console.log('UPLOAD DEBUG prefixes:', {
            surat_pref: bSurat.substring(0,40),
            minit_pref: bMinit.substring(0,40),
            kertas_pref: bKertas.substring(0,40)
        });

        const res = await Util.postJSON({
            type: "new",
            payload: {
                schoolCode: kod, 
                schoolName: namaSekolah, 
                kategori: kategori, 
                daerah: daerah,
                poskod: poskod,
                tahun: tahun,
                bmat: bmat,
                schoolEmail: email, 
                rujukanSurat: rujukan, 
                tarikhRujukanSurat: tarikhSurat, 
                tarikhPermohonan: tarikhPermohonan, 
                tarikhMAT: tarikhMAT, 
                masaMAT: masaMAT, 
                tempatMAT: tempatMAT, 
                namaPerasmi: perasmi, 
                jawatanPerasmi: jawatan, 
                namaPenghubung: penghubung, 
                noTelefon: telefon
            },
            filesBase64: {
                suratRasmi: { name: namaSurat, data: bSurat },
                borangPermohonan: { name: namaBorang, data: bBorang },
                minitMesyuarat: { name: namaMinit, data: bMinit },
                kertasCadangan: { name: namaKertas, data: bKertas }
            }
        });

        if (loadingEl) loadingEl.style.display = 'none';
        notify.dismissLoading();
        if (!res.ok) return notify.error(res.message || "Permohonan gagal dihantar. Sila cuba lagi.");

        notify.successWithRef(kod, res.reqId);

        document.getElementById("form-result").innerHTML = `
            <section class="p-card" style="max-width: 720px; margin: 0 auto;">
                <div style="padding: 28px 32px; display: flex; gap: 20px; align-items: center; flex-wrap: wrap; border-bottom: 2px solid var(--ink);">
                    <div style="width: 64px; height: 64px; flex: none; background: var(--green); border: 2px solid var(--ink); border-radius: 50%; box-shadow: 3px 3px 0 var(--ink); display: flex; align-items: center; justify-content: center;">
                        <i class="fas fa-check" style="color: var(--card); font-size: 28px;"></i>
                    </div>
                    <div style="flex: 1 1 280px;">
                        <h4 class="p-title" style="font-size: 28px;">Permohonan Berjaya Dihantar!</h4>
                        <p class="p-sub" style="margin-top: 4px;">Permohonan anda telah diterima untuk semakan</p>
                    </div>
                </div>

                <div style="padding: 8px 32px 16px;">
                    <div class="p-row">
                        <span class="p-k">ID Permohonan</span>
                        <span style="font-family: var(--font-head); font-weight: 900; font-size: 28px; color: var(--navy);">${res.reqId}</span>
                    </div>
                    <div class="p-row">
                        <span class="p-k">Kod Sekolah</span>
                        <span style="font-family: var(--font-head); font-weight: 800; font-size: 20px;">${kod}</span>
                    </div>
                    <div class="p-row">
                        <span class="p-k">Status</span>
                        <span class="p-badge st-baru">BARU · Menunggu Semakan</span>
                    </div>
                </div>

                <div style="background: var(--cream); border-top: 2px solid var(--ink); padding: 24px 32px;">
                    <h5 style="margin: 0 0 12px; font-size: 18px;"><i class="fas fa-info-circle"></i> Langkah Seterusnya</h5>
                    <div class="p-step"><span class="p-stepnum">1</span><span>Simpan <strong>ID Permohonan</strong> dan <strong>Kod Sekolah</strong> untuk rujukan</span></div>
                    <div class="p-step"><span class="p-stepnum">2</span><span>Emel akan dihantar ke <strong>${email}</strong> apabila permohonan berstatus Query atau LULUS</span></div>
                    <div class="p-step"><span class="p-stepnum">3</span><span>Anda boleh semak status permohonan menggunakan tab <strong>"Semakan"</strong></span></div>
                    <div class="p-step"><span class="p-stepnum">4</span><span>Permohonan akan disemak dalam tempoh <strong>3-5 hari bekerja</strong></span></div>
                </div>

                <div style="border-top: 2px solid var(--ink); padding: 20px 32px; display: flex; justify-content: center;">
                    <button onclick="window.print()" class="p-btn navy">
                        <i class="fas fa-print"></i>
                        Cetak / Simpan PDF
                    </button>
                </div>
            </section>
        `;

        // Reset entire form
        this.resetAllFields();

        window.scrollTo({top: 0, behavior: 'smooth'});
        
    } catch (error) {
    if (loadingEl) loadingEl.style.display = 'none';
    notify.dismissLoading();
    notify.error("Ralat berlaku: " + (error && error.message ? error.message : String(error)));
    }
},

resetAllFields: function() {
    // Reset all input fields
    const inputs = ['f-kod', 'f-email', 'f-nama-sekolah', 'f-kategori', 'f-daerah', 'f-poskod', 
                'f-tahun', 'bmat', 'f-rujukan', 'f-tarikhsurat', 'f-tarikhmat', 'f-masamat', 
                'f-tempatmat', 'f-perasmi', 'f-jawatan', 'f-penghubung', 'f-telefon'];
    
    inputs.forEach(id => {
        const el = document.getElementById(id);
        if (el) el.value = '';
    });
    
    // Reset file inputs
    const fileInputs = ['f-surat', 'f-borang', 'f-minit', 'f-kertas'];
    fileInputs.forEach(id => {
        const el = document.getElementById(id);
        if (el) el.value = '';
    });
    document.querySelectorAll('#form-container .p-doc').forEach(d => d.classList.remove('done'));
    
    // Reset flatpickr (date picker)
    const dateInput = document.getElementById('f-tarikhmat');
    if (dateInput && dateInput._flatpickr) {
        dateInput._flatpickr.clear();
    }
}

};

// Auto initialize
document.addEventListener("DOMContentLoaded", () => FormUI.init());


