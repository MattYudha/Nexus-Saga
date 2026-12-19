# BOARD — Nexus Saga: Chronicles (checklist kerja ala Jira)

> **Ini papan kerja harian.** `PROGRESS.md` = urutan terkunci + log · `docs/00-ROADMAP.md` = peta & konflik ·
> `BOARD.md` (file ini) = **tiket yang dicentang**. Diperbarui setiap tiket berubah status.
> Status: ✅ selesai (ada di kode + diverifikasi) · ❌ belum · ⏳ sedang dikerjakan · 🚫 diblok (sebut pemblokir) · ❓ butuh keputusan user
> Terakhir diaudit terhadap kode: **2026-11-13** (grep `photon-backend` @ `9706ec8`).

<!-- FOCUS:START -->
## 🎯 FOKUS SEKARANG (WIP = 1)
**✅ M1 SELESAI (2026-11-24).** Mandatori NX-12/14/15/16 user-verified 2026-11-16, kini **dijaga regresi E2E otomatis**:
suite `Nexus.Tests.PlayMode` (`NexusE2E.cs`) **9 tes → 8 hijau / 1 skip** (Overload ditunda, butuh balance TTK).
Cakupan: Practice Result+damage+stats+tiebreak (NX-12b/NX-14), Ranked-tanpa-bot, AFK-forfeit & Ganti-hero (NX-12),
Lobby slider+Settings fungsional (NX-13), Profil shell+badge (NX-14), **Faksi onboarding (NX-15)**, Settings res/mode/fps+Akun.
Backend **135 tes hijau**. Sisa manual opsional: NX-12 poin 3/4 (feel Critical/Overload) & NX-16 upgrade (butuh login nyata).
**✅ M2 SKEMA TUNTAS (2026-11-26).** Ketiga tiket pakai sumber authoritative backend (bukan hitung-ulang klien):
- **NX-20 Statistik** ✅: Stats tab bind `/me/stats` + radar **5-sumbu persentil** (D16) + grid MEKANIK KHAS.
- **NX-21 Disputed** ✅: `status`/`disputeReason` + kartu "TIDAK DIHITUNG" (schema+UI lengkap sejak M1).
- **NX-22 Hero Favorit** ✅: `/me/heroes?mode=` authoritative (D17), klien buang AggHeroes.
Bukti: **backend 135 tes hijau** (Docker SDK8), **klien compile 0 err + E2E PlayMode 8/9 hijau** (1 Overload skip).
**✅ Balance TTK + Overload (2026-11-26):** HitDmg 18→24, PulseShot 9→12, CritKnockdownStun 30→18 → Critical/KO achievable; tes Overload **di-un-ignore** → suite PlayMode **9/9 hijau, 0 skip**. ⚠️ Logika sim berubah → SimVersion bump `nx-sim-2026-11-26-ttk` (klien+compose); **butuh `docker compose up -d --build api` + rebuild .exe sebelum main online**. Feel butuh playtest user.
**✅ NX-IN-BATTLEHIST (2026-11-26):** battle solo kini masuk history (`FinalizeBattleAsync`: finalisasi 1 laporan tanpa rating + registrasi-lambat 2-manusia). Backend **137 tes hijau**. Commit `89671fb`.
**✅ REDEPLOY (2026-11-26):** `docker compose up -d --build api` → battle-history + SimVersion `nx-sim-2026-11-26-ttk` **live** (/health 200). Otorisasi tetap: tiap backend berubah, redeploy tanpa tanya (memory nexus-backend-deploy).
**▶ FITUR SOSIAL (K-11=SignalR, D18; plan `docs/research/social-system-plan.md`).** Fase: SOCIAL-1 Teman → 2 Chat → 3 Squad → 4 Party → 5 Avatar → 6 Squad War (K-09).
**✅ SOCIAL-1 Teman SELESAI (2026-11-26):** backend+migration+deploy+klien UI FriendPanel. Commit `242b8ef`/`6ca2cd9`/`8004405`.
**✅ SOCIAL-2a Chat lobby (REST) SELESAI (2026-11-26):** backend (ChatMessage + `/chat/send|lobby|dm` + rate-limit per-pemain + tes, **140 hijau**) + migration `AddChatMessages` + redeploy + klien (lobby chat kirim+poll 2,5dtk, gantikan echo lokal) — compile 0 err, E2E hijau. Commit `b221e5c`/`75b32e7`/`018a68c`. Whisper endpoint siap (UI DM menyusul).
**✅ SOCIAL presence + invite main-bareng — BACKEND (2026-11-27):** bikin teman berguna. `Player.LastSeenAt` + `POST /me/ping` + `online` di `/me/friends`; `PlayInvite` + `POST /party/invite` {toId,mode,roomCode} + `/me/invites` + accept(→roomCode)/decline. Blokir menolak. Backend **142 hijau** + migration `AddPresenceAndPlayInvite` + redeploy. Commit `eefaccd`/`6da7917`.
**✅ Presence + Invite — KLIEN SELESAI (2026-11-27):** dot **online** hijau per teman + ping tiap ~15dtk; tombol **MAIN** (undang → buat+host room) + **notifikasi undangan** masuk (GABUNG→join room / tolak). `UiJoinRoom(code)` di NexusGame. Compile 0 err, E2E 9/9 hijau. Commit `4d5041e`. ⚠️ Alur join-room 2-klien butuh **playtest live** (Photon). **Teman kini berguna: lihat online + ajak main.**
**✅ DM (whisper) per teman SELESAI (2026-11-27):** tombol 💬 → overlay chat pribadi (kirim+poll, Kamu/teman). Backend /chat/dm live. Commit `f7112b8`. **Teman kini: online + ajak main + chat pribadi.**
**✅ SOCIAL-3 Squad (2026-11-27):** backend (Squad/SquadMember + buat/cari/gabung/keluar/kick + squad chat, **143 hijau**) + klien (overlay: buat+cari/gabung | roster presence + squad chat + keluar; nav-squad→OpenSquad). Compile 0 err, E2E hijau. Commit `f18a350`/`a647867`/`9136c36`. Migration `AddSquads` + redeploy ✅. Owner leave→transfer/disband; owner/officer kick.
**✅ SOCIAL-5 Avatar (2026-11-27):** Player.AvatarKey + `/avatars` + `PUT /me/avatar` (set kurasi 8) + avatarKey di /me/teman/squad; klien picker (gear FriendPanel) + my-avatar header + avatar di baris teman (warna + border online). Backend **144 hijau** + migration `AddAvatarKey` + redeploy. Commit `7191805`/`edc8e7b`/`02ad26e`.
**✅ SOCIAL-2b SignalR — BACKEND (2026-11-27):** Hub `/hub` [Authorize] (JWT via ?access_token=), grup lobby/user/squad, event `chat`, push dari `/chat/send` via IHubContext. Backend **144 hijau** + redeploy. Commit `e5262de`. ⏳ **Client Unity butuh impor DLL + playtest** → panduan `docs/research/signalr-unity-setup.md`. REST-polling tetap jalan (fallback).
**✅ SOCIAL-4 Room/Party R-1+R-2 (2026-12-01):** ruang tim multi-pemain NYATA (invite sadar-online, slot anggota, ready-check, FIND MATCH leader, BATAL semua-member, KELUAR; 1 pemain=1 room). **R-1 backend:** Room/RoomMember + `/rooms` buat/join/ready/leave/start/cancel + `/rooms/invite` online-check (reuse PlayInvite mode="room"); `/me/invites` +roomCode. Backend **145 hijau** + migration `AddRooms` + redeploy (tabel live). Commit `74c6724`. **R-2 klien:** team-layout didorong polling `/me/room` (slot/avatar/online/SIAP, tombol dinamis, panel UNDANG teman online); undangan room → JoinRoom+buka Ruang Tim. Compile 0 err, E2E **9/9 hijau**. Commit `a4fbe3e`. ⏳ **R-3 Photon sesi N-manusia + pembagian tim** (= NX-27, butuh playtest) → FIND MATCH kini hanya set status+roomCode. **R-4** realtime SignalR (ganti polling).
**✅ POLISH UI sosial (2026-12-01):** avatar di roster squad; tab FriendPanel TEMAN/SQUAD (→OpenSquad); avatar tersimpan tampil saat login (my-avatar dari /me); online-count = "Online X/N" nyata. E2E 9/9 hijau. Commit `fff329f`/`19818a7`/`33541cd`. **Regresi full E2E setelah semua sosial: 9/9 hijau.**
**▶ Sisa sosial (opsional, butuh user):** SOCIAL-4 **R-3** (Photon sesi N-manusia + tim = NX-27, playtest) · **R-4** realtime SignalR Room (ganti polling) · SOCIAL-2b client realtime (impor DLL + playtest) · playtest 2-klien (rebuild .exe) · SOCIAL-6 Squad War (K-09). **Inti sosial SUDAH jalan, live, teruji & terpoles; Ruang Tim nyata (kumpul+ready+invite) kecuali match N-manusia (R-3).**
**✅ Popup Avatar profil (2026-12-01):** klik pensil di avatar halaman Profil → modal kotak 2-tab (gaya ML). **Avatar:** sel **Unggah** (upload gambar dari device: dialog native Windows/Editor → potong kotak+downscale → simpan lokal `persistentDataPath`+PlayerPrefs) + grid tile PNG av1..av8 (gradien hue pekat + siluet solid) + IN USE → `PUT /me/avatar`. **Bingkai:** 1 border **emas-metalik elegan** aktif + 5 slot locked "segera" (kosmetik klien, 1/pemain). `ApplyMyAvatar`: foto device > tile key > inisial (profil + my-avatar lobby). `NexusAvatarGen` (editor) generate art; `NexusAvatarStore` kelola upload. Compile 0 err, E2E 9/9. Commit `6b7086d`→`b6b312e`. ⏳ Avatar device **lokal** dulu (sinkron backend biar teman lihat = lanjutan); persistensi/border baru menyusul; **butuh playtest visual** (rebuild .exe).
**✅ Battle Lobby slot pemain ala ML (2026-12-03):** team-layout Battle yang tadinya tengahnya KOSONG kini isi **5 slot vertikal** gaya Mobile Legends: avatar (foto device/tile) + **bingkai emas** + **emblem TIER** + nama + status SIAP; mahkota ketua, centang hijau siap, redup offline; slot kosong "+". Backend `/me/room` +`rating`/member → tier via `NexusRankConfig`; kapasitas ruang **5** (semua mode); slot pakai ukuran eksplisit (bukan banner sprite) → tak lagi kosong. Tombol SIAP/FIND MATCH(leader)/BATAL/KELUAR + panel UNDANG teman online. Backend Room test (cap 5) hijau + redeploy (/health 200); klien compile 0 err, E2E 9/9. Commit `cbbeb94`. ⏳ Match N-manusia nyata = R-3 (Photon, NX-27); **cek visual di playtest**.
**✅ Battle Lobby polish ala ML (2026-12-03):** **FIX akar "slot kosong"** — `GetMyRoomAsync` dulu tak pernah null (JsonUtility ubah `{"room":null}` jadi objek default cap=0 → 0 slot); kini cek roomId kosong → room nyata render (commit `f616410`). **Slot = PENNANT** (atas lurus, bawah segitiga, gradasi gelap + aksen cyan; `NexusBattleArtGen`→pennant_slot.png), dirapatkan, "5 Pemain". **Tombol START GAME** emas beraksen segitiga (btn_start.png). **Kick-X** hanya room-master (`/rooms/kick` backend tes hijau + redeploy; `KickRoomAsync`). Mahkota ketua + inisial fallback. **Avatar Ranked** (`ld-avatar`) + top-bar ikut foto/tile kita. **Panel undang**: semua teman — online terang, **offline redup** (ref lobbyon/off). Commit `035e84b`/`034d9dd`/`0acec7e`. **Live-test Editor (login guest → Battle & Ranked) screenshot cocok; compile 0 err, E2E 9/9.** ⏳ Kick & offline-dim butuh 2-pemain utk uji penuh; match N-manusia = R-3.
**Kerjaan baru → INBOX dulu** kecuali user menulis `OVERRIDE`.
<!-- FOCUS:END -->

## 🌅 RENCANA BESOK (2026-11-17) — urut prioritas
> Claude tak bisa screenshot/compile Unity → user jadi "mata". Backend bisa di-tes Claude (saat ini 135/126 hijau).
> Semua kode hari ini sudah di-push ke **mine = MattYudha/Nexuws-Backend** (BE) & **MattYudha/Nexus-Saga** (docs).

### A. VERIFIKASI dulu (tuntaskan yang menggantung) — butuh editor
- [ ] A1 Aim-assist PULSE: hadap menjauh → tembak → peluru ke bot (360°, range 22). Tuning di `NxTuning` bila perlu.
- [ ] A2 Practice Result: statistik benar (Kills+BotKills, skor per-tim) + layout = template ranked + elemen ranked (tier/ladder/MatchID/JALANNYA MATCH) tersembunyi + "Latihan tidak memengaruhi rating".
- [ ] A3 Ranked tanpa bot: 2 klien (editor + `game.exe -nxprofile 2`) → murni 1v1, nol bot.

### B. NX-13 / NX-IN-LOBBY — redesign lobby (loop screenshot: Claude edit → user screenshot → ulang)
- [ ] B1 (poin 1b) Ganti slider jadi 3 kartu mode: RANKED (ikon rank+W/L), QUICK MATCH, CUSTOM ROOM. Tombol MAIN di bawah.
- [ ] B2 (poin 2) Layar HERO SELECT baru: model besar tengah, grid hero, slot tim kiri/kanan, timer + LOCK IN.
- [ ] B3 (poin 4) Rapikan: HQ/Plaza/Street → sidebar kiri; chat lebih tinggi; Friends auto-tinggi; hapus gear duplikat; Squad(party) vs Guild(bottom nav); currency ikon+tooltip.
- [ ] B4 (poin 3b) Placeholder ikon bersih (kotak/lingkaran huruf) untuk fitur "Segera".

### C. M2 (kode sudah ada → tinggal TES EDITOR)
- [ ] C1 NX-21 kartu Disputed "TIDAK DIHITUNG".
- [ ] C2 NX-20 tab Statistik (ring Flawless, grid mekanik, radar).
- [ ] C3 NX-22 tab Hero Favorit.

### D. Utang rilis (jangan lupa)
- [ ] D1 Rotasi secret di `appsettings.Development.json` (JWT/webhook/auth) + pindah ke .env/user-secrets — ikut ter-push.
- [ ] D2 NX-R3: JWT `jti` + revokasi (logout semua perangkat).

**Mulai dari A (cepat, menutup yang menggantung), lalu pilih B atau C.**


---

## 🔒 ATURAN FOKUS (gate wajib — berlaku untuk manusia & AI)
1. **WIP = 1.** Hanya satu tiket ⏳ pada satu waktu = tiket di 🎯 FOKUS.
2. **Mandatori dulu.** Tiket epic **M1** harus ✅ semua sebelum tiket M2/INBOX mulai dikerjakan.
3. **Ide/permintaan baru → INBOX**, beri ID `NX-IN-xx`, **tidak dikerjakan**. Pengecualian hanya bila user
   menulis **`OVERRIDE`** (dicatat di LOG + `docs/90` dengan alasannya).
4. **Riset hanya untuk tiket aktif.** Riset domain lain = INBOX. Riset tidak menyentuh kode.
5. **Definisi selesai (DoD):** semua sub-tugas ✅ + tes hijau (backend) / tes editor user (klien) + docs
   diperbarui + lapor ke user → baru tiket di-✅ dan 🎯 FOKUS pindah ke tiket berikutnya.
6. **Tiket ❓ menunggu user** tidak ditebak. Kerjakan sub-tugas yang tidak bergantung, sisanya tunggu.
7. **Bug yang ditemukan saat kerja:** bila merusak tiket aktif → sub-tugas tiket aktif; bila tidak → INBOX.

---

## EPIC M1 — "Ranked 1v1 end-to-end" (MANDATORI) — ✅ SELESAI 2026-11-24
Login → lobby → ruang ladder → match ranked 1v1 → layar hasil UITK → riwayat & leaderboard konsisten.

> **Regresi E2E otomatis (NX-IN-E2E):** `game/Assets/Tests/PlayMode/NexusE2E.cs` — **9 tes, 8 hijau / 1 skip**
> (Overload ditunda, butuh balance TTK). Dijalankan via unity-mcp `run_tests` PlayMode. Membuktikan di editor:
> Practice Result+damage(aim-assist)+stats+tiebreak, Ranked-tanpa-bot, AFK-forfeit, Ganti-hero, Lobby slider,
> Settings (res/mode/fps/kualitas+preset/vsync/volume/showfps menerapkan) + tombol Akun, Profil shell+4tab+badge,
> **Faksi onboarding (PILIH FAKSIMU)**. Terakhir hijau: **2026-11-24**.

### Selesai
| ID | Tiket | Status | Bukti |
|---|---|---|---|
| NX-01 | Login akun + guest, JWT, profil | ✅ | docs/26 |
| NX-02 | Faksi ORDE/LEGION: onboarding, `POST /me/faction`, badge, palet, admin + audit (poin c) | ✅ | editor 2026-11-13, docs/35 |
| NX-03 | Pindah faksi gratis 1× selama placement <5 (`FactionSwitchUsed`) | ✅ | `114216a`, 4 tes |
| NX-04 | Ruang ladder + papan + baris saya | ✅ | docs/27, 33 |
| NX-05 | Match Ranked 1v1 first-to-5 KO, Glicko-2, invariant kills A = deaths B | ✅ | docs/32 |
| NX-06 | Riwayat + Detail Match v2 (mode history) | ✅ | `17b815b`, editor 2026-11-13 |
| NX-07 | Leaderboard: tier rating asli, urut tier → conservative → WR → match | ✅ | `114216a`, tes Gladiator/Rival |
| NX-08 | Semantik warna UI (T1) | ✅ | editor 2026-11-13 |
| NX-09 | Proteksi demosi nonaktif + akun uji eksplisit (poin a, b) | ✅ | docs/33 |
| NX-10 | Audit docs → ROADMAP + Guild→Squad (T3) | ✅ | `69b5afe`, `9706ec8` |

### Belum
#### NX-11 ✅ Keputusan user untuk T2 (prasyarat NX-12) — diputus 2026-11-13
- ✅ AFK = disconnect: **20 dtk tanpa input/terputus → forfeit** (satu angka untuk keduanya)
- ✅ Timer Ranked: **100 dtk** (user; catatan: ~20 dtk/KO → banyak match berakhir karena waktu; nilai di config)
- ✅ Waktu habis & skor KO seri → tie-break: (a) **gear rontok terbanyak kalah** → (b) **darah tersisa paling sedikit kalah** → (c) masih sama = DRAW tanpa rating — **dikonfirmasi user**
<sub>Sumber: `docs/research/battle-flow/01-match-lifecycle.md` §6; keputusan di docs/90 2026-11-13.</sub>

#### NX-12 ⏳ T2 — Pulihkan C4 (KO hanya 3 Break Stock) — kode+backend ✅ (135 tes), **blok A combat DONE (user 2026-11-16)**; sisa: cek koTimeline 2-klien
Legend sub-tugas di sini: ✅ = kode ada + **ter-compile** (CodeGen headless identik Unity + compile 3 assembly) · 🧪 = perlu dibuktikan di editor.
- ✅🧪 Bleed-out dihapus (`CritTimer`/`CritBleedTicks`/`LastHitBy*` dibuang) — KO hanya 3 Break Stock
- ✅🧪 Penalti gerak 70% → 50% → 35%; dash **dan lunge TITAN** dikunci saat Critical
- ✅🧪 Indikator Critical lawan (penanda merah / panah tepi layar, `NexusView`)
- ✅🧪 Overload 8 dtk → terkunci 1,5 dtk (guard lepas, rentan, bukan KO, reset saat kena/guard)
- ✅🧪 Bot prioritas Critical/Overload (+ hitung penumpukan tanpa dirinya sendiri)
- ✅🧪 Batas waktu **100 dtk** + tie-break gear rontok → darah → SERI (`NxMatch.cs`) + timer HUD
- ✅🧪 AFK/disconnect **75 dtk** berturut-turut → forfeit (peringatan HUD 60 dtk) — keputusan user 2026-11-16 (>1 mnt); skor tidak dipalsukan; respawn tidak mereset AFK
- ✅🧪 `koTimeline` (array `.qtn` ≤9) → dilaporkan → disimpan per match → dibandingkan antar-klien
- ✅🧪 Tab "Jalannya Match" + label SERI/Waktu habis/WO di Riwayat & Detail Match v2
- ✅ Backend: `endReason`/`winnerSlot`/`koTimeline`, seri tanpa rating, migrasi `AddMatchEndReason` **live** (`ef5b095`), **84 tes hijau**
- ✅ Nilai di `NxTuning.cs` (satu tempat)
- ✅ Docs: docs/32 (§C4 + akhir match) + docs/90; **K-03 ditutup** (menunggu tes)
- ✅ CodeGen: file `Generated/` sudah diperbarui (identik byte dengan CodeGen Unity) → user **tidak wajib** CodeGen manual
- ✅ **Triase laporan tester Q1–Q41** (`docs/qa/03-triase-dan-fix-2026-11-13.md`): fix Q4 durasi dari tick, Q21/Q22 separation, Q31 rotasi, Q15 guard TickRate, Q18 WinnerTeam awal, **Q36/Q37 matchmaking TTL** (klien crash tak lagi terkunci; pemain hantu dibuang) — backend **87 tes**. Q1–Q3/Q7/Q8/Q32 basi (sudah benar di `83c98e0`)
- ✅ QA pass 3 (`docs/qa/05-…`): Q42 TTL assignment 180 dtk, **Q43 retry laporan hasil** + pesan bila gagal, Q44 separation hitstop berdua
- ✅ QA pass 4 (`docs/qa/06-…`): **Q53 FLAWLESS hanya menang KO** (backend+klien), 91 tes; Q48/Q49/Q51/Q55 → keputusan D12/D13
- ❌ Tes simulasi otomatis (Critical 30 dtk, Overload, skor tetap) — **belum ada harness Quantum headless**; diganti checklist editor di bawah
- ✅🧪 Ikon per-badge (FLAWLESS emas, COMEBACK, FIRST BLOOD, PARTY) + ikon 9 baris statistik Detail Match — 12 sprite baru `Sprites/ic_b_*` & `ic_s_*` (glyph putih, diwarnai via tint token)
- 🧪 Tes editor user — checklist:
  1. Console bersih setelah Unity import (tanpa error compile)
  2. Ranked/practice 1v1: gerak/guard/hit/KO normal; timer 1:40 turun di atas layar
  3. Lawan Critical tak disentuh 30 dtk → **tidak KO**; tiap 8 dtk muncul OVERLOAD 1,5 dtk; skor tetap
  4. Saat Critical: kecepatan turun per stock; Shift (dash) & K TITAN tidak jalan
  5. Diam 10 dtk → peringatan AFK; 20 dtk → match selesai "AFK — WO", lawan menang
  6. Biarkan waktu habis → "WAKTU HABIS — … MENANG/SERI"; Riwayat menampilkan label + tab **Jalannya Match** berisi urutan KO
  7. Practice vs bot: bot mengejar target Critical

  → **Runbook gabungan NX-12..NX-16 (sekali duduk): `docs/qa/12-runbook-tes-editor-M1.md`**

#### NX-12b ⏳ PRACTICE mode (user 2026-11-16) — kode selesai, **menunggu tes editor**
- ✅ Tombol **PRACTICE** di slider lobby (mode ke-3, "MULAI") → `NexusGame.UiPractice()`
- ✅ `StartPracticeAsync`: sesi Quantum **Local** (offline, tanpa Photon/backend), `PlayerCount=2` → 1 pemain + bot isi lawan
- ✅ Hasil match practice **tidak dilaporkan** (rating tak berubah) — guard di `Update()` saat `State==2`
- ✅🧪 Hanya recompile (tak ada `.qtn` berubah → tanpa CodeGen). Butuh tes editor: tombol → pilih hero → lawan bot

#### NX-13 ⏳ Poin d — UI Lobby — kode selesai, **menunggu tes editor** (ditumpuk di atas NX-12 atas permintaan user)
- ✅🧪 Settings 1.6: 5 tab (Grafis: resolusi/mode layar/VSync/batas FPS/kualitas · Audio: volume utama + bisu · Kontrol: daftar tombol · Antarmuka: tampil FPS · Akun: nama/akun/ID+salin/daftar akun/Logout), simpan PlayerPrefs, langsung diterapkan (`NexusSettings.cs`); Esc menutup. Musik/SFX terpisah, rebinding, ping, sosial = SEGERA HADIR
- ✅🧪 Lobby 1.7: hero terakhir dimainkan di tengah (default TITAN-01)
- ✅ Backend `/api/announcements` live
- ✅🧪 Lobby 1.7: panel Pengumuman kiri-atas — kosong → "Belum ada pengumuman", gagal → "Gagal memuat" (juga Q45)
- ✅🧪 Shop, Inventory, Hero Deck, Quest, Event, Squad, Mail, HQ, Plaza → nonaktif + tag SEGERA HADIR; tombol "+" mata uang disembunyikan
- ✅🧪 Slider = RANKED / BATTLE / teaser "FACTION WAR · NEXUS CUP" (MAIN nonaktif "SEGERA HADIR"), 3 titik
- ✅🧪 Tombol STREET (Street Room) di samping HQ/Plaza — SEGERA HADIR (room browser = NX-28)
- ✅ Bugfix T2: `SimVersion` dinaikkan ke `nx-sim-2026-11-13-t2` (klien + backend `RequiredSimVersion`, live) — build lama tak bisa dipasangkan dengan build T2
- 🧪 Tes editor: buka Settings → ubah tiap opsi (VSync/FPS/kualitas/volume langsung berubah; restart → tetap); tab Akun (guest) → daftar akun; lobby menampilkan pengumuman & hero; tombol SEGERA HADIR tidak bisa diklik; slider 3 mode

#### NX-14 ✅ Poin e — Layar hasil pasca-match — **LULUS tes editor (user 2026-11-16): statistik match muncul**
- ✅🧪 Selesai match → laporan → banner akhir ~1,5 dtk → keluar room → halaman **Result** (`NexusGame.Page.Result`)
- ✅🧪 `ProfileController` mencari match di Riwayat (coba ulang 1 dtk, maks 15 dtk, karena lawan mungkin belum melapor) → **Detail Match v2 `DetailMode.Result`** (animasi Poin Ladder, "NAIK TIER!", tombol LANJUT/Enter/Esc → lobby)
- ✅🧪 Tak ketemu (belum tercatat / Disputed / server mati) → ringkasan teks + alasan jujur + LANJUT
- ✅ Kotak hasil IMGUI tidak dipakai lagi saat `UseNewProfile` (aktif di `NexusOnline.unity`)

#### NX-15 ✅ Pemicu layar faksi → setelah hasil match pertama — **LULUS tes editor (user 2026-11-16)**
- ✅🧪 `NeedsFaction` = belum berfaksi **dan** sudah pernah menyelesaikan match (`MatchesPlayed > 0` atau baru selesai match di sesi ini). Pemain baru langsung ke lobby; layar faksi muncul setelah LANJUT dari hasil match pertama. Layar + backend dipakai ulang

#### NX-16 ✅ Guest → daftar akun membawa faksi/rating/riwayat (**K-10**) — **LULUS tes editor (user 2026-11-16)**
- ✅ Keputusan: opsi (a) endpoint upgrade (2026-11-13)
- ✅ Backend `POST /api/auth/upgrade`: Player sama, faksi/rating/riwayat terbawa, deviceId dilepas, akun terdaftar → 409 — 2 tes (**90 hijau**), live & diuji di server
- ✅🧪 UI: "Daftarkan akun" di Settings › Akun (hanya untuk guest) — menunggu tes editor

---

## EPIC M2 — Setelah milestone (ANTRE — jangan mulai sebelum M1 ✅)
| ID | Tiket | Status | Catatan |
|---|---|---|---|
| NX-20 | Poin f — UI Tab Statistik baru (ring, grid mekanik, radar) | ✅ (2026-11-26) | Stats tab bind `/me/stats` authoritative + radar **5-sumbu persentil** (D16) + grid MEKANIK KHAS; compile 0 err, E2E Profile hijau |
| NX-21 | Poin g — kartu Disputed "TIDAK DIHITUNG" di UI | ✅ (2026-12-19) diverifikasi screenshot play-mode + polish (sembunyikan bar nol/Poin Ladder/K/D, alasan wrap), E2E 10/10, commit `18a7445` | `DisputeReason` (mismatch/sanity/invariant) + `/api/matches?includeDisputed=true` → kartu abu + alasan di Riwayat & layar hasil; statistik/papan tak berubah |
| NX-22 | 1.4 Tab Hero Favorit (agregasi per hero) | ✅ skema authoritative (2026-11-26) | `GET /api/me/heroes?mode=` (per hero dominan; ranked1v1+battle; K/D hanya ranked1v1; menit main) + klien `GetMyHeroesAsync(mode)` (D17, buang AggHeroes) + grid kartu hero + hero teratas tab Profil. Backend test mode-filter + E2E klien hijau |
| NX-23 | Poin h — Fase 2: presence, chat ALL/PARTY/SQUAD/ROOM, teman | 🚫 | **K-11** stack realtime |
| NX-24 | Fase 3 — Party | ❌ | docs/29 |
| NX-25 | Fase 4 — Squad | 🚫 | **K-09** format Squad War |
| NX-26 | Fase 5 — Mail | ❌ | docs/31 |
| NX-27 | Battle 3v3 santai (bot isi slot) | ❌ | docs/24 §10a |
| NX-28 | Street Room — room browser 1v1–3v3 | ❌ | tombolnya di NX-13 |
| NX-29 | Survival 1v1/3v3 | 🚫 | **K-12** papan poin |
| NX-30 | Faction War / Nexus Cup 5v5 | ❌ | Fase 3+ |

## EPIC R — Utang wajib sebelum rilis
| ID | Tiket | Status |
|---|---|---|
| NX-R1 | Admin berbasis role (ganti `X-Admin-Secret`) — docs/91 #10 | ❌ |
| NX-R3 | JWT: jti + revokasi ("logout semua perangkat"), cek audience/umur token (Q64) | ❌ |
| NX-R2 | Aktifkan kembali proteksi demosi `grace=3` — docs/33 | ❌ |

---

## ❓ KEPUTUSAN MENUNGGU USER
| # | Keputusan | Menghambat | Usul |
|---|---|---|---|
| D1 | ~~Ambang AFK/disconnect~~ | NX-12 | ✅ **75 dtk → forfeit** (user 2026-11-16, >1 mnt; was 20) |
| D2 | ~~Timer Ranked~~ | NX-12 | ✅ **100 dtk** (2026-11-13) |
| D3 | ~~Waktu habis seri~~ | NX-12 | ✅ **gear rontok → darah → DRAW** (2026-11-13) |
| D4 | ~~K-10 guest → akun~~ | NX-16 | ✅ **endpoint upgrade** (2026-11-13) |
| D5 | ~~Posisi Hero Favorit~~ | NX-22 | ✅ dikerjakan setelah NX-14 (OVERRIDE M2) |
| D6 | Model juggle (S1 vs per-penyerang) | tuning combat | S1 |
| D7 | K-09 format Squad War | NX-25 | rebut distrik |
| D8 | K-11 stack realtime | NX-23 | SignalR |
| D9 | K-12 papan Survival | NX-29 | tunda |
| D10 | Pause & rematch (battle-flow §6 #4–5) | M2 | tanpa pause Ranked; rematch casual saja |
| D11 | Effekseer vs VFX bawaan Unity | fase aset | tunda |
| D12 | ~~Glicko RD~~ | kualitas leaderboard | ✅ **lantai 30, inflasi per 7 hari maks 350, RD tak turun saat anti-kolusi** (2026-11-13, live) |
| D13 | ~~Basis badge~~ | statistik | ✅ **ranked1v1 + battle; K/D tetap ranked1v1; format lama tanpa badge** (2026-11-13, live) |
| D14 | ~~Nama tampil~~ | impersonasi | ✅ **unik case-insensitive + nama terlarang (admin/GM/staff/…)**; guest bentrok → nama Guest lain otomatis (2026-11-13, live) |
| D15 | ~~Batas rate limit~~ | Q61 | ✅ **15/menit per IP** (auth & guest), bisa diubah via konfigurasi (2026-11-13, live) |
| D16 | ~~Radar NX-20: 5-sumbu backend vs 6-sumbu klien~~ | NX-20 | ✅ **5-sumbu persentil backend** (`/me/stats` radar, docs/32) — on-spec & komparatif; pemain baru <10 match lihat "radar belum siap" (by design) (user 2026-11-26) |
| D17 | ~~NX-22 sumber: agregasi klien vs /me/heroes~~ | NX-22 | ✅ **rekonsiliasi ke `/me/heroes` authoritative** — tambah param `?mode=` (mirror /me/stats), klien `GetMyHeroesAsync(mode)`, buang AggHeroes klien (hapus duplikasi/risiko drift) (user 2026-11-26) |
| D18 (=K-11) | ~~Stack realtime sosial (chat/presence/party)~~ | fitur sosial | ✅ **SignalR** (Hub di PhotonBackend.Api) — satu backend/JWT/Postgres, menyatu akun+faksi; tanpa vendor/identitas kedua; Redis backplane saat scale-out. Nakama dicabut utk meta inti. (user 2026-11-26, docs/36) |

---

## 📥 INBOX (ide/permintaan baru — TIDAK dikerjakan sampai M1 ✅)

| NX-IN-E2E | **AltTester** = E2E otomatis (pytest suntik WASD/J/H + klik UITK/3D) → verifikasi A otomatis & regresi. Dukung UITK + legacy Input (terverifikasi). Setup: package+prefab+instrument+Development build+python driver. Alur pertama: Lobby→Practice→Tembak→Result. Detail: docs/research/e2e-alttester.md | user 2026-11-17 |
| NX-IN-TOOL ✅ (UnityMCP aktif, loop terbukti; Besty=cadangan) | **Besty Unity-Skills** (REST localhost:8090, MIT, editor-only) = jembatan Claude⇄Unity: baca error compile + screenshot + recompile sendiri → hapus friksi "tak bisa lihat Unity". Pasang ke `game/Packages/` + Window>UnitySkills server ON. Unity-Tech/skills = rujukan (ui-uitk, localize). Analisis: docs/research/unity-skills-analysis.md | user 2026-11-17 |

| NX-IN-ASSET | **Pipeline aset = main core** (keputusan user 2026-11-17): Blender MCP (model 3D) + unity-mcp CoplayDev (otomasi Unity, MCP-native, v10 asset-gen). Legal/orisinal. Aktif = setup + buka app + restart Claude. Besty = cadangan. Detail: docs/research/asset-pipeline-mcp.md; memory nexus-modeling-pipeline. **+ SKEMA ANIMASI → `docs/research/animation-pipeline-schema.md`** (2026-11-26): klip animasi dipetakan ke state/input nyata (WASD/J/K/Shift/L/H + Critical/Overload/Faint/KO), flow Blender→fbx→Unity MCP→Animator, checklist. Dua engine: **rblender** (Blender headless remote, MIT, `C:\Users\US3R\rblender`) ATAU **mcp-for-blender** (lokal). Server remote BUKAN penghalang (Oracle free-tier $0 / instabox / laptop SSH). Batas tetap: keyframe agent = gerak dasar (combat final butuh anim tangan/mocap). Adopsi setelah putus 2D-vs-3D & M2 selesai. | user 2026-11-17 / +2026-11-26 || NX-IN-LOBBY | Redesign lobby (user 2026-11-16, butuh loop screenshot — Claude tak bisa screenshot Unity): **1** hapus hero tengah (✅1a) → 3 kartu mode (RANKED+rank/WL, QUICK, CUSTOM ROOM) + MAIN; **2** layar Hero Select baru (model besar, grid, slot tim kiri/kanan, timer, LOCK IN); **3** ikon SEGERA HADIR overflow (✅ badge pojok) + placeholder ikon bersih; **4** HQ/Plaza/Street ke sidebar, chat lebih tinggi, Friends auto-tinggi, hapus gear duplikat, Squad vs Guild, currency ikon+tooltip | user 2026-11-16 |
| NX-IN-ART | ✅ kode selesai (2026-11-16): art user dipasang di hero_titan/pulse.png + Resources; HeroCard (potret+skill) di NexusView — **menunggu tes editor** | user 2026-11-16 || ID | Isi | Asal |
|---|---|---|
| NX-IN-01 | Riset domain lain di `docs/research/backlog-riset-logic.md` (room, matchmaking, animasi, map, sound, VFX, ekonomi) | backlog riset |
| NX-IN-02 | Input buffer/cancel/juice dari `ikemen-extract` → implementasi (draf `07-patch-qtn.md` ditahan) | riset Ikemen |
| NX-IN-03 | Kit hero data-driven (`hero-ability/04`), ultimate, modifier | riset hero-ability |
| NX-IN-04 | Replay, spectator, killcam | riset Ikemen 04 |
| NX-IN-06 | Desain serangan: tahan J = ayunan terus (Q26) → recovery/cooldown serang per hero | QA Q26 |
| NX-IN-07 | Pushbox per hero + separation simetris + kecualikan respawn (Q23–Q25) | QA |
| NX-IN-08 | Input: aim (AimYaw), gamepad/touch, ambang analog, PendingPick per pemain (Q27–Q30) | QA |
| NX-IN-09 | KoTarget per mode + KoLog lebih besar saat Battle 3v3 (Q16, Q5) | QA |
| NX-IN-10 | Matchmaking multi-replika (store bersama) + pesan error region kosong (Q39, Q40) | QA |
| NX-IN-11 | UI: bedakan "gagal memuat" vs "kosong" saat respons server error (Q45) — kerjakan bersama NX-13 | QA Q45 |
| NX-IN-12 | Radar: cache agregat populasi + desain sumbu ketahanan (Q56, Q58) — bersama poin f | QA |
| NX-IN-05 | **Mode Deathmatch ala LostSaga** (tafsiran dikoreksi user): waktu habis → **darah semua jadi 0**; setelah itu tiap pukulan **merontokkan gear satu per satu** (kepala, aksesoris, baju, senjata, dst). Pemain yang **gear-nya habis duluan kalah**. Mirip mekanik Break Stock kita | user 2026-11-13 |
| NX-IN-SOCIAL | **Sistem sosial (BESAR)** — RENCANA SIAP: `docs/research/social-system-plan.md` (grounded docs/16/29/31/36). **K-11 diputus = SignalR (D18).** Pecah: **SOCIAL-1 Teman** (REST+presence) → **2 Chat** (lobby+whisper, inti realtime) → **3 Squad** (roster+squad chat) → **4 Party** → **5 Avatar** (tanpa realtime) → **6 Squad War** (blok K-09). Reuse Player/JWT/faksi + placeholder lobby. Mulai SOCIAL-1. | user 2026-11-24 / plan 2026-11-26 |
| NX-IN-BATTLEHIST ✅ (2026-11-26, `89671fb`) | **Battle solo tak masuk history (bug NX-14).** Akar: `MatchService.cs` butuh 2 submit manusia utk `Finished`; battle = 1 manusia + 9 bot → report mentok `Accepted`, tak pernah `Finished` → absen dari history. Ranked (2 manusia) & practice (lokal) aman. Fix opsi: (a) backend finalisasi non-ranked/bot-filled saat 1 submit; (b) klien submit 2 slot; (c) battle diperlakukan spt practice (Result lokal + 1-sisi DB). + test backend solo-battle→Finished + tes editor. Scope kecil-sedang, nyambung M1. | user 2026-11-24 |

---

## LOG BOARD
- 2026-11-13: BOARD dibuat dari audit PROGRESS + docs/31 + ROADMAP + grep kode. Fokus = NX-12 (T2).
- 2026-11-13: **OVERRIDE oleh user** ("sembari implement di atas"): M2 dimulai sebelum tes editor M1 lolos — alasan: seluruh kode M1 selesai & menunggu tes. Dimulai NX-21.
- 2026-11-13: NX-11 ✅. NX-12 kode selesai (lanjutan kode sesi DeepSeek + 5 bug diperbaiki + timer/tie-break/koTimeline/HUD/Riwayat), backend live, 84 tes; menunggu tes editor.
- 2026-11-24: Suite PlayMode `Nexus.Tests.PlayMode` 7✅/0❌/1 skip (Overload ignore); `Settings_Controls_Apply` extended (res/mode/fps + akun) terverifikasi hijau. Koneksi unity-mcp sempat bentrok port 8080 dgn container `hris_nginx` → di-stop.
- 2026-11-24: Permintaan user (sosial + battle-history) → **INBOX** (pilihan user sendiri, tanpa OVERRIDE): tiket **NX-IN-SOCIAL** & **NX-IN-BATTLEHIST**. Diagnosa battle-history: battle solo tak pernah `Finished` (butuh 2 submit manusia, bot tak submit).
