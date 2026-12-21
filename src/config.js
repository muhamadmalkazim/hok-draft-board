/* ──────────────────────────────────────────────────────────────
   HOK Draft Board — konfigurasi

   Biarkan apa adanya kalau mau jalan tanpa database sama sekali.
   Data disimpan di browser (IndexedDB) dan nggak hilang kalau
   halaman di-refresh atau browser ditutup.

   Kalau mau sinkron antar device (kantor / rumah / HP), isi dua
   nilai di bawah. Caranya ada di README.md bagian "Nyalain sync".
   ────────────────────────────────────────────────────────────── */
window.HOK_CONFIG = {
  supabase: {
    url: "https://ppaynfxzcsrnjvjmfahr.supabase.co",
    anonKey: "sb_publishable_ZnF3EbqfMXaIgSVVFWCKfA_gNKczGli",
    bucket: "hok"
  }
};
