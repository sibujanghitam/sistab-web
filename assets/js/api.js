
/* =========================================
   SISTAB WEB - API HANDLER
   ========================================= */

const SISTAB_API = {

    // =====================================
    // KONEKSI API
    // =====================================

    async request(action, data = {}) {
        try {

            const response = await fetch(SISTAB_CONFIG.API_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    action: action,
                    data: data
                })
            });

            const result = await response.json();

            if (!response.ok || result.success === false) {
                throw new Error(
                    result.message || 'Permintaan gagal diproses.'
                );
            }

            return result;

        } catch (error) {

            if (error instanceof TypeError) {
                throw new Error(
                    'Tidak dapat terhubung ke server. Periksa koneksi internet.'
                );
            }

            throw error;
        }
    },


    // =====================================
    // REGISTRASI
    // =====================================

    async register(formData) {

        return await this.request('register', {
            full_name: formData.full_name,
            username: formData.username,
            email: formData.email,
            password: formData.password
        });

    },


    // =====================================
    // LOGIN
    // =====================================

    async login(identity, password) {

        const result = await this.request('login', {
            identity: identity,
            username: identity,
            email: identity,
            password: password
        });

        if (result.token) {
            sessionStorage.setItem(
                'sistab_token',
                result.token
            );
        }

        if (result.user) {
            sessionStorage.setItem(
                'sistab_user',
                JSON.stringify(result.user)
            );
        }

        return result;

    },


    // =====================================
    // CEK USER LOGIN
    // =====================================

    async me() {

        const token = sessionStorage.getItem('sistab_token');

        if (!token) {
            throw new Error('Sesi login tidak ditemukan.');
        }

        const result = await this.request('me', {
            token: token
        });

        if (result.user) {
            sessionStorage.setItem(
                'sistab_user',
                JSON.stringify(result.user)
            );
        }

        return result;

    },


    // =====================================
    // DASHBOARD STATISTIK
    // =====================================

    async dashboard() {

        const token = sessionStorage.getItem('sistab_token');

        if (!token) {
            throw new Error('Sesi login tidak ditemukan.');
        }

        return await this.request('dashboard', {
            token: token
        });

    },


    // =====================================
    // LOGOUT
    // =====================================

    async logout() {

        const token = sessionStorage.getItem('sistab_token');

        try {

            if (token) {
                await this.request('logout', {
                    token: token
                });
            }

        } finally {

            sessionStorage.removeItem('sistab_token');
            sessionStorage.removeItem('sistab_user');

        }

    },


    // =====================================
    // AMBIL DATA USER
    // =====================================

    getUser() {

        const user = sessionStorage.getItem('sistab_user');

        if (!user) return null;

        try {
            return JSON.parse(user);
        } catch {
            return null;
        }

    },


    // =====================================
    // CEK STATUS LOGIN
    // =====================================

    isLoggedIn() {

        return !!sessionStorage.getItem('sistab_token');

    }

};
