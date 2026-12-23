# TASKS — Antrean Implementasi Nexus Saga

> **File ini = antrean kerja yang terdokumentasi, biar tak ada task yang lupa.** Blok `QUEUE:START..END`
> di bawah disuntik otomatis ke konteks AI tiap pesan (hook `tools/board-focus.mjs`), jadi AI selalu tahu
> apa yang antre tanpa perlu dibuka manual.
>
> ## Protokol "continue task"
> Saat user menulis **`continue`** / **`lanjut`** / **`lanjut task`** / **`continue task`** TANPA menyebut
> tugas spesifik, AI WAJIB:
> 1. Ambil task **TODO prioritas teratas** dari ANTREAN (lewati yang `BLOCKED` kecuali user minta).
> 2. Buka file **📄 Instruksi**-nya, baca, lalu **implement** sesuai itu.
> 3. **Verifikasi** sesuai kolom ✅ (compile/E2E/test/screenshot sesuai jenis task).
> 4. **Update status** task di file ini (TODO→DONE, pindah ke arsip) + commit.
> Satu task per "continue" kecuali user minta lebih. Hormati GATE `BOARD.md` (mandatori M1 dulu bila relevan).
>
> **Menambah task:** begitu muncul ide/kebutuhan/bug yang tak dikerjakan sekarang, CATAT di ANTREAN
> (dengan 📄 pointer) — jangan cuma diingat. Status: `TODO` · `WIP` · `BLOCKED(sebab)` · `DONE`.

<!-- QUEUE:START -->
## ▶ ANTREAN (prioritas atas → bawah) — update 2026-12-07
| # | Task | Status | 📄 Instruksi | ✅ Verifikasi |
|---|---|---|---|---|
| T-01 | Avatar-sync: verifikasi E2E + uji 2-pemain (foto device terlihat semua pemain) | DONE (2026-12-07): round-trip 2-akun byte-identical + PlayMode 9/9 | commit `0f60866`; endpoint `/me/avatar-image`, `/players/{id}/avatar` | ✅ E2E PlayMode 9/9 + round-trip B↔A byte-identical (bukti > screenshot); reject non-PNG 400; tile↔foto mutual-exclusive |
| T-02 | REA-patch kamera default → `docs/06 §1` + blok data di `docs/13` | DONE (2026-12-07, `06 §1.1` + `13 §9`) | `docs/research/rea-2026-12-07-upgrade-data.md` §2 | ✅ tabel kamera OBSERVED + alur UpdatePos masuk doc |
| T-03 | REA-patch OBB: depth 6 face-axis + `axisIndex` → `docs/13 §3/§8` | DONE (2026-12-07, `13 §8.1` + pointer §3) | `…upgrade-data.md` §3 | ✅ pseudocode fixed-point + axisIndex di doc |
| T-04 | REA-patch Hero Swap constraint (cooldown/HP/SwapLock/1800-1810) → `docs/08 §6` | DONE (2026-12-07, `08 §6.3` W1–W5) | `…upgrade-data.md` §5 | ✅ daftar wajib Nexus di doc |
| T-05 | REA-patch VFX deklaratif (template+rentang+pool) → `docs/19`/`21` | DONE (2026-12-07, `21 §5.1`) | `…upgrade-data.md` §6 | ✅ skema VFX + aturan pool di doc |
| T-06 | REA-patch jiggle client-only (substep 1/60, bone, sphere) → `docs/06 §2`/`21` | DONE (2026-12-07, `06 §2.1`) | `…upgrade-data.md` §4 | ✅ skema jiggle di doc |
| T-07 | REA-patch checklist fitur sosial/ekonomi (list.gul) → `docs/02`/roadmap | DONE (2026-12-07, `02` + ROADMAP §2) | `…upgrade-data.md` §7 | ✅ checklist masuk roadmap |
| T-08 | SOCIAL-4 R-4: realtime SignalR Room (ganti polling /me/room) | DONE (2026-12-07): backend push 7/7 + klien Unity konsumsi (runtime verified) | `docs/research/signalr-unity-setup.md` + `signalr-backend` | ✅ server push 7/7; ✅ klien Unity gotPush members=1 isLeader=True; PlayMode 9/9 tanpa regresi; polling→fallback 15s |
| T-09 | SOCIAL-4 R-3: Photon sesi N-manusia + pembagian tim (= NX-27) | BLOCKED(butuh playtest Photon multi-klien) | `docs/research/room-party-schema.md` | match 2+ klien manusia live |
| T-10 | SOCIAL-2b: impor DLL SignalR di klien Unity | DONE (2026-12-07): NuGetForUnity + SignalR.Client 8.0.34 terpasang, hub nyambung dari Unity (link.xml anti-strip IL2CPP) | `docs/research/signalr-unity-setup.md` | ✅ DLL terpasang + HubConnection connect (chat realtime tinggal wire handler `On("chat")` — infra siap) |
| T-11 | REA→kode: aturan Hero Swap W1–W5 di sim (cooldown sendiri, SwapLock saat startup/hitstun/Critical, i-frame swap, juggle milik korban). Kini swap = toggle HeroId + debounce `SkillCd=20` | DONE (2026-12-19, commit `6a8cf08`): W1 cd bersama 3/12 dtk, W3 SwapLock, W4 SwapOut 6 tick→SwapIn i-frame 10, S3 dorong 2 unit; W2/W5 struktural; SimVersion `nx-sim-2026-12-19-swap` live |  `docs/08 §6.3` + `NxCombatSystem.cs` (blok "Ganti hero") | ✅ tes sim/E2E swap-lock + SimVersion bump + playtest feel |
| T-12 | REA-fix docs kamera: angka io3dengine = **satuan engine LostSaga (≈cm)**, Nexus pakai meter → konversi ÷100 / kalibrasi ulang; buang yaw/pitch/sensitivitas (bertentangan dgn keputusan kamera TETAP di `06 §1`) | DONE (2026-12-19, commit `42245f7`) | `docs/06 §1.1` + `13 §9` | ✅ tabel kamera bersatuan meter, catatan "rotasi player tidak dipakai" |
| T-13 | Kamera follow ber-spring (client-only, float, dead-zone) gantikan kamera statis `NexusView` (0,12,−11) | DONE (2026-12-19, commit `6a8cf08`): follow hero lokal (45°, 16 m, laju 5.0, dead-zone 0.01 m, titik pandang ±7 m) + HUD status swap |  `docs/06 §1.1` + `NexusView.cs` Awake | ✅ screenshot play-mode + tak menyentuh state sim |
| T-14 | **EPIC META & EKONOMI** — Shop, Inventory, Hero Deck, Quest, Event, Mail, Street Room, Plaza/HQ, Wallet Gold/Ticket/MiCash, skema beli, gacha, top-up. Kerjakan per fase F0→F11 | IN PROGRESS — F0 inti diputus (E-D1/2/3/8, docs/90); **F1 ✅ (`a239629`)**; **F2 ✅ (`2562eb2`)**; **F3 ✅ (`a4e586d`, UI play-mode terverifikasi)**; **F5 ✅ (`3044d88`)**; E-D4 diputus (tanpa rent-to-own); **F4 ✅ + F6 ✅ (`c522f46`, 174 tes + PlayMode 11/11)**; sisa: milestone squad menunggu E-D5; **F7 Event ✅ (`d3635ab`)**; **F8 Street Room ✅ (`0fcf407`, 189 tes; START 2v2/3v3 menunggu R-3)**; berikutnya F9 Plaza/HQ (E-D11 menunggu user) | `docs/37-checklist-meta-ekonomi.md` (SATU checklist; centang di sana) | ✅ per fase: tes backend + redeploy + E2E PlayMode + screenshot |
<!-- QUEUE:END -->

---

## Detail per task

### T-01 — Avatar-sync verifikasi
Fitur sudah dikode + backend live (commit `0f60866`): `Player.AvatarImage`+`AvatarVer`, `PUT /me/avatar-image`,
`GET /players/{id}/avatar`, klien `ApplyPlayerAvatar`/`GetPlayerAvatarAsync`.
**Terkonfirmasi 2026-12-07:** migrasi `AddAvatarImage` teterapkan (kolom `AvatarImage`/`AvatarVer` ada di query log
container) + app start & listen; build backend hijau. Jadi skema+endpoint ADA di server.
**BLOCKED verifikasi penuh (env, bukan kode):**
- Unity MCP server mati → E2E PlayMode 9/9 + uji visual belum bisa. **Unblock:** klik Start Server di Unity.
- Docker Desktop host-proxy `127.0.0.1:5080` flaky → round-trip HTTP dari Windows putus (container "healthy"
  internal). **Unblock:** restart Docker Desktop, lalu `docker compose up -d` di `photon-backend`.
**Langkah saat unblock:** (1) round-trip backend: guest A unggah PNG via `PUT /me/avatar-image` → `GET /players/{A}/avatar`
balik 200 image/png; guest B friend A → `/me/friends` tampilkan A `avatarVer>0`; pilih tile `av3` → `GET` jadi 404.
(2) E2E PlayMode (`run_tests`) 9/9. (3) 2-klien: A unggah foto → B lihat foto A di friend row/slot/popup undangan.

### T-02..T-07 — REA upgrade-data patches
Sumber tunggal: **`docs/research/rea-2026-12-07-upgrade-data.md`** (sudah berisi data konkret + mapping).
Tiap task = tempel bagian terkait ke doc desain target (06/08/13/19/21) sesuai checklist §8 di doc itu.
Angka tandai OBSERVED vs PROPOSED.

### T-08..T-10 — Sisa sosial
R-4 (SignalR realtime) bisa mulai dari backend hub yang sudah ada (`e5262de`); R-3 & 2b butuh user (Photon/DLL).

## ✅ SELESAI (arsip)
- (kosong — pindahkan task DONE ke sini dengan tanggal + commit)
