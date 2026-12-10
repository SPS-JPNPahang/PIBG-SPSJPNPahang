// auth.js
// --------------------------------------------------
// Unified Login - Auto-detect Pegawai or TP role
// --------------------------------------------------

const AuthUI = {

    init: function () {
        this.renderUnifiedLogin();
    },

    // ------------------------------
    // UI → Single Unified Login
    // ------------------------------
    renderUnifiedLogin: function () {
        const loginEl = document.getElementById("unified-login");
        if (loginEl) {
            loginEl.innerHTML = this.getLoginHTML();
            this.attachLoginHandler();
        }
    },

    // ------------------------------
    // HTML Template for Login Form
    // ------------------------------
    getLoginHTML: function () {
        return `
            <div class="login-card">
                <div class="login-head">
                    <div class="login-icon"><i class="fas fa-lock"></i></div>
                    <h3>Portal Pegawai</h3>
                    <p>Sila masukkan kata laluan anda</p>
                </div>

                <div>
                    <label for="unified-password">Kata Laluan</label>
                    <input type="password"
                           placeholder="Masukkan kata laluan"
                           id="unified-password" />
                </div>

                <button id="unified-login-btn" type="button" class="p-btn navy block">
                    <i class="fas fa-sign-in-alt"></i> Log Masuk
                </button>

                <div class="p-alert blue" style="font-size: 14px;">
                    <i class="fas fa-info-circle"></i>
                    <span>Sistem akan mengenal pasti peranan anda (Pegawai Penyemak atau Timbalan Pengarah) secara automatik berdasarkan kata laluan yang dimasukkan.</span>
                </div>
            </div>
        `;
    },

    // ------------------------------
    // Attach Login Handler
    // ------------------------------
    attachLoginHandler: function () {
        const passwordInput = document.getElementById("unified-password");
        const loginBtn = document.getElementById("unified-login-btn");

        if (!passwordInput || !loginBtn) return;

        // Click handler
        loginBtn.onclick = () => this.handleLogin(passwordInput);

        // Enter key handler
        passwordInput.addEventListener("keypress", (e) => {
            if (e.key === "Enter") {
                this.handleLogin(passwordInput);
            }
        });
    },

    // ------------------------------
    // Handle Login Logic
    // ------------------------------
    handleLogin: async function (passwordInput) {
        const password = passwordInput.value.trim();

        if (!password) {
            return notify.warning("Sila masukkan kata laluan.");
        }

        notify.loading("Mengesahkan...");

        // Try Pegawai first
        let res = await Util.postJSON({
            type: "login",
            payload: { role: "pegawai", password }
        });

        let detectedRole = null;

        if (res.ok) {
            detectedRole = "pegawai";
        } else {
            // Try TP
            res = await Util.postJSON({
                type: "login",
                payload: { role: "tp", password }
            });

            if (res.ok) {
                detectedRole = "tp";
            }
        }

        notify.dismissLoading();

        // Login failed for both roles
        if (!detectedRole) {
            passwordInput.value = ""; // Clear password
            return notify.error("Kata laluan tidak sah.");
        }

        // Login success
        Util.saveToken(res.token, detectedRole);

        // Hide login panel
        const loginPanel = document.getElementById("unified-login-panel");
        if (loginPanel) loginPanel.classList.add("hidden");

        // Show appropriate dashboard
        const dashboardId = detectedRole === "pegawai" ? "pegawai-dashboard" : "tp-dashboard";
        const dashboard = document.getElementById(dashboardId);
        if (dashboard) dashboard.classList.remove("hidden");

        const roleTitle = detectedRole === "pegawai" ? "Pegawai Penyemak" : "Timbalan Pengarah";
        notify.success(`Selamat datang, ${roleTitle}!`);

        // Load appropriate dashboard
        if (detectedRole === "pegawai" && typeof PegawaiUI !== "undefined") {
            PegawaiUI.loadDashboard();
        } else if (detectedRole === "tp" && typeof TPUI !== "undefined") {
            TPUI.loadDashboard();
        }
    },

    // ------------------------------
    // Logout
    // ------------------------------
    logout: function () {
        // Clear tokens
        Util.clearToken();
        
        // Clear session storage completely
        sessionStorage.clear();
        
        // Clear any cached data
        if (window.localStorage) {
            localStorage.removeItem(CONFIG.TOKEN_KEY);
            localStorage.removeItem(CONFIG.ROLE_KEY);
        }
        
        // Hide all dashboards
        const pegawaiDash = document.getElementById("pegawai-dashboard");
        const tpDash = document.getElementById("tp-dashboard");
        
        if (pegawaiDash) pegawaiDash.classList.add("hidden");
        if (tpDash) tpDash.classList.add("hidden");
        
        // Show login panel
        const loginPanel = document.getElementById("unified-login-panel");
        if (loginPanel) loginPanel.classList.remove("hidden");
        
        // Clear password field
        const passwordInput = document.getElementById("unified-password");
        if (passwordInput) passwordInput.value = "";
        
        notify.info("Anda telah log keluar.");
    }
};

// Auto initialize
document.addEventListener("DOMContentLoaded", () => AuthUI.init());
