# 37 — CHECKLIST TAHAP META & EKONOMI (satu skema pengerjaan)

> Dibuat 2026-12-19 dari baca-ulang **seluruh docs + research + audit kode `photon-backend`**.
> Ini SATU-SATUNYA daftar kerja untuk fitur lobby yang masih "Segera Hadir": Shop, Inventory, Hero Deck,
> Quest, Event, HQ, Plaza, Street Room, Mail, mata uang (Gold/Ticket/MiCash), skema beli, top-up, gacha.
> Aturan: kerjakan **berurutan per fase** (fase bawah bergantung pada fase atas), centang `[x]` + tulis bukti/commit.
> Schema diambil dari docs (JANGAN karang). Bila docs kosong → ditandai **USULAN** dan butuh OK user dulu.

Legend: `[ ]` belum · `[~]` sebagian · `[x]` selesai · **❓** keputusan user · 🔗 sumber spec

---

## 0. STATUS NYATA SAAT INI (audit kode 2026-12-19)

| Fitur | Status | Bukti |
|---|---|---|
| Wallet Gold/Ticket/Diamond | ❌ belum ada (top bar statis "0", tombol + disembunyikan) | `TopBar.uxml:24-42`, `Settings.cs:21-23` HiddenButtons |
| Beli / top-up / ledger | ❌ nol entity/endpoint | grep backend: tak ada wallet/ledger/shop/purchase |
| Shop, Inventory, Quest, Event, Mail, HQ, Plaza, Street | ❌ tombol → halaman generik "SEGERA HADIR" | `Settings.cs:21` SoonButtons, `LobbyMain.uxml:165-177` |
| Gacha | ❌ tak ada tombol sama sekali | — |
| Hero Deck | 🟡 2 kartu hardcode (TITAN-01, PULSE-X), filter tak jalan, tanpa kepemilikan | `NexusLobbyController.cs:437-460` |
| Quest squad | 🟡 3 quest mingguan + 4 milestone dihitung on-the-fly, **reward tanpa satuan & tak bisa diklaim** | `SquadEndpoints.cs:294-325` |
| Pengumuman | ✅ backend+panel lobby jalan; buat hanya via curl `X-Admin-Secret` (tanpa UI admin) | `AnnouncementEndpoints.cs`, `Settings.cs:207-227` |
| Level/XP akun | ✅ backend (+100 menang/+60 kalah, +15% faksi minoritas); ❗bar `xp-fill` di top bar tak pernah diisi | `MatchService.cs:386`, `TopBar.uxml:16` |
| Reward match | 🟡 hanya XP + rating + poin squad; **Gold per match belum didefinisikan di docs mana pun** | docs/24 §2, docs/32 |
| Room/party | ✅ Room/RoomMember (kumpul+ready+invite) — bukan room browser publik | `RoomEndpoints.cs` |
| Infrastruktur siap pakai | ✅ JWT, rate-limit, SignalR `/hub` (grup user/squad/lobby), auto-migrate, pola audit `FactionAdminAudit` | `Program.cs`, `NexusHub.cs` |

---

## F0 — KEPUTUSAN DULU (blocker semua fase) ❓

| # | Keputusan | Pilihan / usul | Menghambat |
|---|---|---|---|
| [x] E-D1 ✅ Diamond di UI / `micash` di DB | **Nama mata uang premium**: docs/15 + decision-log = **MiCash**; UI lobby (docs/27 §5) = **Diamond** (juga nama tier lama) | Usul: tampilkan **"Diamond"** di UI (familiar pemain ML), field DB tetap `micash` — atau ganti label UI jadi MiCash | F1 |
| [x] E-D2 ✅ 60/30 ranked, 40/20 battle+street, practice 0, **tanpa batas harian** | **Gold per match** (docs kosong) | USULAN: Ranked menang 60 / kalah 30 / seri 40; Battle/Street menang 40 / kalah 20; Practice 0; batas harian 600 Gold dari match (anti-farm, docs/24 §10a "rate-limit") | F1 |
| [x] E-D3 ✅ setuju; sewa 7h/30h/permanen | **Harga awal** (docs/91 #4 terbuka; acuan OBSERVED AyoDance ÷ skala) | USULAN: sewa 7h 1.500 Gold / 30h 5.000 Gold / permanen 300 MiCash; hero 12.000 Gold atau 600 MiCash, Gold-unlock setelah 14 hari | F3, F4 |
| [x] E-D4 ✅ TIDAK ada rent-to-own (2026-12-21) | **Rent-to-own %** | Diputus: sewa tetap sewa, permanen hanya opsi Permanen | F3 |
| [ ] E-D5 | **Mata uang Squad Shop**: "Squad Cred" (docs/90) vs "Contribution/treasury" (docs/24 §7) | Usul: Squad Cred (tak bisa ditarik jadi Gold) | F9 |
| [ ] E-D6 | **Shard gacha ditukar apa** (docs/15 §12 #2) + rate & pity | Usul: toko shard pilih-item; pity keras 80, lunak 60 | F10 |
| [ ] E-D7 | **Dye** (decision-log 2026-10-24 masih "usulan") | konfirmasi ya/tidak untuk MVP | F2 |
| [x] E-D8 ✅ usulan F5 disetujui | **Skema Mail** (docs hanya fitur, tanpa field) | setujui USULAN di F5 | F5 |
| [x] E-D9 ✅ `HeroDeck` (2026-12-22, usulan dipakai) | Nama `Loadout.squad` (3 hero) bentrok dgn "Squad" (guild) | Dipakai `Loadout.HeroDeck` | F4 |
| [ ] E-D10 | Jual-balik item ke sistem (docs/15 §12 #1) | Usul: tidak untuk MVP | F3 |

> Begitu diputus → catat di `docs/90-decision-log.md` (aturan BOARD: keputusan sah hanya bila tercatat).

---

## F1 — FONDASI EKONOMI: Wallet + Ledger + reward match
🔗 docs/15 §2, §11 · docs/09 §6 · docs/01 Ekonomi · docs/24 §2/§10a

**Backend**
- [x] Entity `Wallet { PlayerId PK, Gold int, Ticket int, MiCash int, UpdatedAt }` (+ dibuat otomatis untuk pemain lama via backfill)
- [x] Entity `LedgerEntry { Id, PlayerId, Currency(Gold|Ticket|MiCash), Delta, BalanceAfter, Reason, RefId, IdempotencyKey UNIQUE, CreatedAt }`
- [x] `WalletService.ApplyAsync(playerId, currency, delta, reason, refId, idemKey)` — satu transaksi DB, tolak saldo minus, idempotent (key sama → hasil lama)
- [x] Migrasi `AddWalletLedger`
- [x] `GET /api/me/wallet` → `{gold,ticket,micash}`; `GET /api/me/ledger?limit=` (riwayat transaksi)
- [x] Reward Gold per match di `MatchService` finalisasi (angka E-D2, idemKey = `match:{gameId}:{playerId}`), Disputed/practice = 0
- ~~Batas Gold harian~~ — DIBATALKAN (E-D2: tanpa batas)
- [x] Push SignalR `wallet` ke grup `user:{id}` saat saldo berubah
- [x] Admin: `POST /api/admin/wallet/grant` (audit, untuk tes & kompensasi)
- [x] Tes: idempotensi, saldo minus ditolak, reward match sekali, batas harian

**Klien**
- [x] `NexusBackend.GetWalletAsync()` + handler push `wallet`
- [x] Top bar `gold-val/ticket-val/diamond-val` terisi data asli + ikon + tooltip (BOARD B3)
- [x] Fix: bar `xp-fill` top bar diisi dari `accountXp` (sekarang selalu 0%)
- [~] Layar hasil match: "+N Gold" di kartu riwayat & detail/hasil (✅); "+XP" belum

**✅ SELESAI 2026-12-19 (commit `a239629`):** backend 150/150 hijau · live: guest uji Battle menang → wallet 0→40, ledger `match_reward`, `goldEarned` di riwayat · Unity: push `wallet` → top bar **G 40** tanpa refresh (screenshot) · klien compile 0 err.
**Verifikasi (rencana awal):** backend tes hijau · E2E: main practice/ranked → saldo naik sesuai · screenshot top bar

---

## F2 — KATALOG + INVENTORY
🔗 docs/15 §4–§7 · research/ayodance-avatar-wardrobe.md · ayodance-observasi.md §1/§C4

**Backend (katalog = data server, bukan hardcode)**
- [~] `CosmeticDef { ItemId int, AssetKey, Slot, OccupiesSlots[], BodyType M|F|Unisex, Dyeable, DyeZones, Rarity, Giftable, Tradable=false, EffectRef }`
  - ✅ dipakai: ItemId, Slot, OccupiesSlots, Rarity, IsDefault, Tint(placeholder ikon), Prices. ⏳ AssetKey/BodyType/Dye*/Giftable/EffectRef menunggu aset 3D & E-D7
  - Slot MVP (subset 13): Hair, Face, Top, Bottom, Shoes, Set, Back, HeadAcc, Badge, Aura (sisanya Fase 3+)
- [x] `HeroDef { HeroId, Name, Archetype, PriceGold?, PriceMiCash?, GoldUnlockAfterDays, RotationFree, ReleaseSeason }` (seed TITAN-01, PULSE-X)
- [~] `GearDef { GearId, HeroId, Slot(Weapon|Armor|Helmet|Trinket), SkillStateId, PriceGold, PriceMiCash }` (gear = skill, bukan stat) — ✅ tanpa harga dulu (gear tambahan = F4)
- [x] `PlayerCosmetic { PlayerId, ItemId, AcquiredAt, ExpiresAt?, DyeState, RentToOwnProgress, Equipped }`
- [x] `PlayerHero { PlayerId, HeroId, AcquiredAt, Source(Gold|MiCash|Event|Rotation|Starter), MasteryLevel, MasteryXp }`
- [x] `PlayerGear { PlayerId, GearId, AcquiredAt, Source }`
- [x] Starter grant: pemain baru/lama dapat 2 hero awal + gear default + set kosmetik default (idempotent)
- [x] Seed katalog dari file JSON data server (`Data/Catalog/catalog.json`, embedded, divalidasi saat startup), versi + hash
- [x] `GET /api/catalog` (cache, ETag) · `GET /api/me/inventory` · `POST /api/me/equip` (validasi slot & Set mengunci Top+Bottom)
- [~] Kedaluwarsa: sewa habis → `Equipped=false` (tidak dihapus) — ✅ dijalankan lazy saat GET inventory/equip (bukan job terjadwal). ⏳ "tetap sampai match selesai" baru relevan saat kosmetik tampil in-match
- [x] Tes: equip/unequip, aturan Set, item kedaluwarsa

**Klien**
- [x] Halaman **INVENTORY** (ganti SEGERA): tab Kosmetik / Hero / Gear, grid item + filter slot, badge sisa durasi, tombol PAKAI/LEPAS
- [~] Preview avatar — sementara panel "DIPAKAI" per slot + ikon warna; preview 3D menunggu aset (fase modeling)
- [x] Hapus `nav-inventory` dari SoonButtons

**✅ SELESAI 2026-12-19 (photon-backend `2562eb2`):** 155/155 hijau (5 tes inventory) · live `/api/catalog` 200 · Unity play-mode: starter 2 hero/8 gear/5 kosmetik, pasang Jaket → Kaos Dasar lepas, pasang Set → Atasan+Bawahan tertutup, sewa tampil "Sisa 6h 23j" (screenshot 4 tab) · equip tersimpan di server.
**Verifikasi (rencana awal):** tes backend · screenshot Inventory isi starter · equip tersimpan setelah login ulang

---

## F3 — SHOP + SKEMA BELI
🔗 docs/15 §6.2, §8 · docs/18 §10.4 · ayodance-ringkasan-temuan.md §4 · ayodance-social-lobby-rhythm.md §F

**Backend**
- [~] `ShopListing { ListingId, ItemRef(type: cosmetic|hero|gear|ticketBundle, id), Prices[PriceOption], Category(Featured|Daily|Hero|Gear|Cosmetic|Bundle), Rotation(Permanent|Daily|Weekly|Seasonal), Until?, Giftable, Active }` — ✅ diturunkan dari katalog (tanpa tabel); ⏳ Until/Seasonal/Bundle/ticketBundle belum ada datanya
- [x] `PriceOption { Currency(Gold|MiCash), Duration(D7|D30|Permanent), Amount, RentToOwnCredit }`
- [x] `GET /api/shop` (listing aktif + harga + status sudah-punya)
- [x] `POST /api/shop/buy { listingId, optionIndex, idempotencyKey, giftTargetId? }` → cek saldo → ledger debit → grant item (durasi/perpanjang) → catat `Purchase`
- [x] Entity `Purchase { Id, PlayerId, ListingId, Option, Price, Currency, GiftTo?, CreatedAt, IdempotencyKey UNIQUE }`
- [x] Sewa ulang item sama = **perpanjang** `ExpiresAt` ✅; rent-to-own **dihapus** (E-D4: tidak ada)
- [x] Rotasi harian ("OneDayMarket") dihitung server (seed deterministik per tanggal)
- [x] Hadiah: hanya opsi Diamond Permanen, hanya ke teman, penerima belum punya → masuk Mail penerima (F5 `3044d88`); UI pilih teman di Shop ⏳
- [x] Tes: saldo kurang ditolak, klik ganda = 1 transaksi, perpanjang sewa, rent-to-own jadi permanen, item hero sudah dimiliki ditolak

**Klien**
- [x] Halaman **SHOP**: tab Featured / Harian / Hero / Kosmetik / Bundle, kartu harga Gold vs MiCash, pilih durasi 7h/30h/Permanen
- [~] Dialog konfirmasi + saldo sesudah beli ✅; preview/fitting room ⏳ menunggu aset 3D
- [x] Guard klik ganda (Q94) + pesan saldo kurang yang jelas
- [x] Hapus `nav-shop` dari SoonButtons

**✅ BACKEND + KLIEN SELESAI 2026-12-21 (photon-backend `a4e586d`):** 159/159 hijau (4 tes shop: rotasi harian, sewa 7h + klik ganda = 1 tagihan, perpanjang 7+7=14h, saldo kurang, permanen Diamond, item/hero dimiliki 409, hadiah ditolak) · live: 12 listing, 4 Harian, saldo kurang & hero dimiliki ditolak · klien compile 0 err. **Unity play-mode ✅ 2026-12-21:** tab Unggulan/Hero tampil, wallet header benar · dialog saldo kurang ("Saldo Gold: 40 -> kurang 1.460", BELI nonaktif) · beli Set Vanguard 7 Hari dgn Gold uji sementara → klik BELI 2× = 1 Purchase + 1 debit -1500 · kartu jadi "Disewa · sisa 6h 23j" + PERPANJANG · hero DIMILIKI. Data uji dihapus (wallet kembali 40). Catatan: `NexusLobbyController` di scene `NexusOnline.unity` masih nonaktif (perubahan belum di-commit, asal tak diketahui) — saat uji diaktifkan runtime saja.
**Verifikasi (rencana awal):** tes backend · E2E beli dengan saldo grant admin → inventory bertambah, saldo turun, ledger tercatat

---

## F4 — HERO DECK + LOADOUT
🔗 docs/15 §4, §7 · docs/17 §2-§3 · docs/08 §6 · BOARD NX-IN-LOBBY #2

**Backend**
- [x] `Loadout { PlayerId, HeroDeck[heroId] (MVP 2) }` — avatar & gear tetap di `PlayerCosmetic/PlayerGear.Equipped` (F2); nama `HeroDeck` (E-D9)
- [x] `GET/PUT /api/me/loadout` — validasi ukuran / dobel / hero dikenal / dimiliki-atau-rotasi; deck tersimpan yang tak sah diperbaiki otomatis
- [x] Rotasi hero gratis: 3 hero non-awal per minggu, deterministik (`HeroRotation`, ganti Senin 05.00 WIB) + flag `rotationFree` katalog
- [x] Matchmaking join menolak deck tak lengkap (`deck_size` / `hero_locked`)
- [x] Mastery: `MasteryXp` += PlayTicks/60 per hero dari hasil match; level = 1 + XP/1800 (maks 30) — **USULAN**, daftar hadiah level ❓ docs/15 §12 #3

**Klien**
- [x] **Hero Collection** dari `/api/me/loadout` (2 kartu hardcode dihapus): DIMILIKI / ROTASI GRATIS / harga, mastery bar, filter arketipe berfungsi
- [~] Detail hero: mastery, gear 4 slot (terpasang/belum), JADIKAN HERO AWAL, BELI DI SHOP ✅; stat (defenseMult/weight/moveSpeed) ⏳ belum ada di katalog
- [x] Susun deck: strip HERO DECK (slot 1 = hero awal) + TUKAR URUTAN → simpan server; pilih gear per hero tetap di Inventory (F2)
- [x] Layar Pilih Hero menata kartu sesuai deck (kiri = hero awal). View-only: nilai `PickHero` 1/2 tetap → sim & SimVersion TIDAK berubah

**✅ BACKEND 2026-12-22 (photon-backend `13a3095`):** 166/166 hijau (3 tes loadout + mastery di MyHeroes) · migrasi AddLoadout live · live curl: deck default [0,1], simpan [1,0], dobel → 400 `deck_duplicate`. **Klien ✅ 2026-12-23 (`c522f46`):** compile 0 err, screenshot Hero Deck, deck berisi hero rotasi tersimpan; tombol detail yang meluber diperbaiki. Keputusan user 2026-12-23: semua pemain tetap mendapat gear bawaan SEMUA hero (884); jangan dibatasi/dihapus.
**Verifikasi:** E2E: hero tak dimiliki tak bisa dipakai ranked · screenshot Hero Deck

---

## F5 — MAIL / PRESENTBOX (kotak surat)
🔗 docs/31 "FASE 5 — MAIL" · docs/15 §8 PresentBox · BOARD NX-26 · (skema = **USULAN**, butuh E-D8)

**Backend**
- [x] `Mail { Id, PlayerId, Kind(System|Gift|Reward|Compensation|Notice), Title, Body, FromPlayerId?, Attachments json[{type: currency|cosmetic|hero, id/currency, amount, duration}], Source(audit), CreatedAt, ExpiresAt, ReadAt?, ClaimedAt?, Deleted, Version }`
- [x] `GET /api/me/mail` (+ jumlah belum dibaca) · `POST /api/mail/{id}/read` · `POST /api/mail/{id}/claim` (idempotent → WalletService/grant) · `POST /api/mail/claim-all` · `DELETE /api/mail/{id}` (tak bisa hapus bila lampiran belum diklaim)
- [x] Admin: `POST /api/admin/mail` (ke satu pemain / semua — broadcast via job) + audit
- [x] Hadiah dari Shop (F3) masuk ke sini; reward event/kompensasi juga lewat sini
- [x] Push SignalR `mail` → badge amplop real-time (+ poll 30 dtk cadangan)
- [x] Tes: klaim sekali, kedaluwarsa, broadcast, hapus-sebelum-klaim ditolak, hadiah Shop → Mail teman

**Klien**
- [x] Ikon amplop top bar + badge jumlah belum dibaca (hapus `mail` dari SoonButtons)
- [x] Panel Mail: daftar (belum dibaca tebal), detail, KLAIM / KLAIM SEMUA / HAPUS ✅; lampiran ber-ikon ✅
- [ ] (opsional) gabung notifikasi undangan teman/squad yang sudah ada ke tab "Notifikasi"

**✅ BACKEND + KLIEN 2026-12-22 (photon-backend `3044d88`):** 163/163 hijau (4 tes mail) · migrasi AddMail live · live curl: mail kompensasi 300 Gold → klaim 200, klaim ke-2 409 `claimed`, wallet 300 (sekali) · `/api/shop` giftEnabled=true · klien Mail compile 0 err (Editor.log). Screenshot play-mode ✅ 2026-12-23 (klik KLAIM 2× = Gold masuk sekali).
**Verifikasi (rencana awal):** E2E admin kirim mail ber-Gold → badge muncul → klaim → saldo naik sekali

---

## F6 — QUEST + LOGIN HARIAN
🔗 docs/15 §10 · docs/16 §2 (check-in squad) · ayodance-observasi.md D#4 (attendance) · pola OBSERVED LostSaga: reset jam 05.00, misi mingguan "selesaikan N misi harian", hadiah absensi akumulatif (hanya pola; angka & teks milik Nexus)

**Backend**
- [x] `QuestDef` = data server `Data/Catalog/quests.json` (Daily|Weekly|Achievement, metric, target, mode, prereq, rotate, rewards); tipe Season/Event menyusul F7/battle pass
- [x] `PlayerQuest { PlayerId, QuestId, CycleId, ClaimedAt }` — hanya KLAIM yang disimpan; progres dihitung dari match Finished dalam siklusnya (tak bisa dobel)
- [x] Mode dihitung: ranked/battle/street; Disputed & practice tidak
- [x] Reset harian 05.00 WIB, mingguan Senin 05.00 WIB (`GameClock`); 2 quest tetap + 2 bergilir per hari
- [x] `GET /api/me/quests` · `POST /api/quests/{id}/claim` (tepat sekali)
- [x] Login harian 7 hari: `PlayerAttendance`, `POST /api/me/attendance/claim`; bolos tidak mengulang dari hari 1
- [x] Quest pribadi squad: `POST /api/squads/quests/{id}/claim` → poin keaktifan
- [ ] ❓ Milestone squad (100/300/600/1000): hadiah belum bisa diklaim, menunggu mata uang **E-D5**
- [x] Tes: progres, Disputed, reset siklus, klaim sekali, absensi, quest squad, rotasi

**Klien**
- [x] Halaman QUEST: tab Harian / Mingguan / Pencapaian, bar progres, KLAIM, timer reset, strip login harian
- [x] Popup login harian saat masuk lobby (sekali per hari)
- [~] Notifikasi di lobby = badge jumlah siap-klaim di tombol Quest; panel terpisah belum
- [ ] Tab "Pencapaian" di Profil (opsional; sementara ada di halaman Quest)
- [x] Hapus `nav-quest` dari SoonButtons

⚠️ **Angka hadiah quest & login = USULAN** (ubah di `quests.json`, lalu redeploy api).

**✅ SELESAI 2026-12-23 (photon-backend `c522f46`):** backend 174/174 · migrasi AddQuests live · PlayMode 11/11 · play-mode akun uji: klaim ganda login/quest/mail masing-masing masuk sekali (Gold 40→90→190→250).

---

## F7 — EVENT + PENGUMUMAN (live-ops)
🔗 docs/90 2026-10-24 "event shell generik + modul per event" · docs/01/11 §17 live-ops · ayodance-social-lobby-rhythm.md §A/§F

**Backend**
- [x] `GameEvent { Kind(DoubleGold|DoubleXp|LoginEvent|QuestEvent|Banner), Title, Body, BannerKey, StartsAt, EndsAt, ParamsJson, Active }` — cangkang generik, isi per jenis = `EventParams`
- [x] Pengali Gold/XP dibaca `MatchService` saat match selesai (default ×2, maks ×5, bisa per mode; tumpang tindih = ambil terbesar; Practice, bonus faksi, dan mastery tidak ikut)
- [x] Quest event (metric F6, hanya match dalam jendela event) + login event; hadiah lewat Mail; klaim tepat sekali (`PlayerQuest`, CycleId = event)
- [x] `GET /api/events` (aktif + 14 hari ke depan) · `POST /api/events/{id}/claim` · `POST /api/events/{id}/quests/{questId}/claim`
- [x] Admin (X-Admin-Secret): `GET/POST /api/admin/events`, `PUT /api/admin/events/{id}` (matikan = `active:false`, baris tidak dihapus)
- [x] Pengumuman: `GET /api/admin/announcements` + `PUT /api/admin/announcements/{id}`
- [ ] UI admin (NX-R1) — nanti

**Klien**
- [x] Halaman **EVENT**: banner carousel, hitung mundur, login/quest event + KLAIM, tombol tujuan (mode/Shop/Quest/Mail/Hero Deck), badge siap-klaim
- [x] Pengumuman ber-tag EVENT diklik → buka Event
- [x] `nav-event` dihapus dari SoonButtons
- [ ] Gambar banner khusus event (sementara: warna per jenis, atau tekstur Resources lewat `bannerKey`)

Contoh: `POST /api/admin/events {"kind":"DoubleGold","title":"Gold x2","endsAt":"2026-12-31T17:00:00Z","params":{"multiplier":2,"modes":["ranked"]}}`

**✅ SELESAI 2026-12-23 (photon-backend `d3635ab`):** backend 182/182 · server live: match +40 → DoubleGold +80 → berakhir otomatis +40 · UI play-mode: klaim ganda quest & login = 1 surat masing-masing (Gold 450→470) · PlayMode 11 tes lama lulus (2 tes `NxAvatarRenderTests` baru gagal: bounds mesh avatar, di luar F7).

---

## F8 — STREET ROOM (room browser) — ✅ DONE 2026-12-23 (`0fcf407`)
🔗 docs/24 §10a (T3-5, K-13: 1v1–3v3, tanpa MMR) · docs/14 §4b label schema · research/photon-backend-analysis.md §2B · BOARD NX-28

**Backend**
- [x] Perluas `Room`: `Name, IsPublic, PasswordHash?, Size(1v1|2v2|3v3), State(waiting|starting|in_battle), Region`
- [x] `GET /api/rooms/browse?mode=&size=&hasSlot=` · `POST /api/rooms/{id}/join {password?}` · random-join
- [x] Reward Street = XP + Gold (rate-limit + anti-AFK, E-D2), tanpa rating
- [x] Tes: browse, password salah ditolak, room penuh

**Klien**
- [x] Layar **STREET ROOM**: daftar room (nama, mode, slot, kunci), filter, BUAT ROOM (nama/ukuran/password), MASUK, ACAK
- [x] Hapus `btn-street` dari SoonButtons
- ⚠️ Pertandingan N-manusia butuh **T-09 / R-3** (Photon multi-klien) — UI browse+kumpul bisa duluan, START menunggu R-3

**Verifikasi:** 2 akun: A buat room publik → B lihat di daftar & masuk
- ✅ API live 2 akun: B melihat room A, password salah 403, benar masuk; match 1v1 → Gold +40/+20, rating tetap; 6 pemain berebut 1 slot → 1 masuk. Backend 189/189.
- ✅ Unity Play: daftar, filter, buat (dialog), password salah/benar, layar room, START → klien masuk match Photon `nx-street-*` sampai pilih hero; console 0 error.
- ⏳ Belum diuji: dua klien Unity sungguhan bertanding sampai selesai. 2v2/3v3 baru bisa berkumpul (START menunggu R-3).
- Aturan hadiah: kalah AFK (forfeit) = 0 Gold/XP; maks 20 match berhadiah per pemain per 60 menit (`Game:StreetRewardsPerHour`, 0 = tanpa batas).

---

## F9 — PLAZA + SQUAD HQ (ruang sosial)
🔗 docs/01 · docs/14 §4a · docs/11 §3 · docs/12 v2 · docs/16 §2 · docs/24 §2/§7 · HANDOFF §6 "Plaza 1 distrik + chat + emote"

> Fase terbesar (butuh ruang 3D jaringan 30–60 pemain). Arsitektur realtime = SignalR (D18) untuk chat/presence; posisi avatar butuh keputusan (Photon room ringan vs SignalR) **❓ E-D11**.

**Plaza MVP**
- [ ] ❓ E-D11 jaringan Plaza (usul: Photon Realtime room non-Quantum, 30 pemain/instance, shard otomatis)
- [ ] Scene Plaza 1 distrik (placeholder art), gerak avatar + nama + emote, chat AoI/lobby
- [ ] Gerbang: Battle / Shop / Squad HQ / Street (shortcut ke layar yang ada)
- [ ] Hapus `btn-plaza` dari SoonButtons

**Squad HQ MVP**
- [ ] `SquadHQ { SquadId, LayoutId, Furniture json[{itemId,pos,rot}], Trophies[] }`
- [ ] Check-in harian squad (poin kontribusi + Gold kecil, docs/16 §2)
- [ ] **Squad Shop**: perabot + kosmetik emblem (zero-stat), mata uang per E-D5
- [ ] Layar HQ (2D dulu: papan anggota online, check-in, toko, trofi) → 3D menyusul
- [ ] Hapus `btn-hq` dari SoonButtons

---

## F10 — GACHA + TICKET
🔗 docs/15 §9 · docs/04 §C #8 · ayodance-observasi.md §6/§B · backlog-riset-logic.md §11 (regulasi ⬜)

- [ ] ❓ riset regulasi singkat (IGRS/PSE, wajib tampilkan peluang) sebelum rilis
- [ ] `GachaBanner { BannerId, Name, CostCurrency(Ticket|MiCash), CostPerPull, Pool[{itemId,rarity,weight}], Pity{HardAt,SoftFrom}, DupeToShard, RatesPublished=true, StartsAt, EndsAt }`
- [ ] `PlayerGachaState { PlayerId, BannerId, PullsSinceRare }` · roll **di server** (RNG server, log tiap pull)
- [ ] `POST /api/gacha/{banner}/pull {count:1|10, idempotencyKey}` · duplikat → Shard · toko Shard (E-D6)
- [ ] Sumber Ticket: quest/event/login (F6/F7)
- [ ] Broadcast `/b` saat dapat item langka (docs/90 2026-10-26)
- [ ] UI: banner, tabel peluang (wajib), penghitung pity, animasi buka, riwayat pull
- ❌ Ditolak: slot machine, upgrade berbayar (Lumi), booster EXP/Gold berbayar

---

## F11 — TOP-UP MICASH (uang asli) — fase akhir/rilis
🔗 docs/18 §8.2 #7 · docs/91 #8 · kebutuhan-lostsaga-ayodance.md §C

- [ ] ❓ pilih gateway (Midtrans / Xendit / Mayar) + voucher
- [ ] `TopUpProduct { ProductId, MiCash, BonusMiCash, PriceIdr, Active }` · `PaymentOrder { OrderId, PlayerId, ProductId, Amount, Status(Pending|Paid|Failed|Expired|Refunded), GatewayRef, CreatedAt, PaidAt }`
- [ ] Webhook gateway terverifikasi tanda tangan → `WalletService` (idemKey = orderId)
- [ ] Halaman top-up (tombol `+` di top bar dimunculkan) · riwayat pembelian
- [ ] Abstraksi pembayaran: web top-up sekarang, IAP mobile nanti tanpa ubah wallet

---

## F12 — ADMIN & OPERASI (paralel, dibutuhkan F1–F11)
🔗 BOARD NX-R1/NX-R3 · docs/91 #10

- [ ] Role admin (ganti `X-Admin-Secret`) + audit log umum (`AdminAudit {who, action, target, payload, at}`)
- [ ] Endpoint admin: grant wallet/item, kirim mail, atur listing/rotasi shop, buat event, CRUD pengumuman
- [ ] Panel admin sederhana (web atau GM Lounge dev build — komentar `BottomNav.uxml` sudah menyebut)
- [ ] Rate-limit endpoint ekonomi (buy/claim/pull) per pemain

---

## URUTAN KERJA (rekomendasi)

```
F0 keputusan → F1 Wallet → F2 Katalog/Inventory → F3 Shop → F5 Mail → F6 Quest/Login
             → F4 Hero Deck → F7 Event → F8 Street Room (butuh T-09 utk START) → F10 Gacha
             → F9 Plaza/HQ (besar) → F11 Top-up (rilis)          F12 admin: paralel sejak F1
```

Setiap fase: backend + migrasi + tes → redeploy Docker → klien + E2E PlayMode → screenshot → centang + commit → lapor.

## DI LUAR TAHAP INI (tercatat, tidak dikerjakan sekarang)
Battle pass (Fase 3, butuh Quest Season) · Survival (K-12) · Faction War / Nexus Cup 5v5 · Squad War (K-09) · Relic ·
Mentor · Couple (18+) · Mount/Mount Racing · Mini-game (RPS/Piano) · Dye lanjutan · aset 3D kosmetik (fase modeling).
