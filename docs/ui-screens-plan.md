# Rencana UI Screens — Nexus Saga (dari 10 referensi Mobile Legends)

Tanggal: 2026-11-17. Sumber referensi: `photon-backend/game/Assets/Screenshots/*.jpeg` (10 layar ML).
Tujuan: bangun layar-layar meta (Profil, Statistik, Riwayat, Hero Favorit, Setting, Hero, Chat, Emblem, Event, Inventory)
dengan **gaya baru kita** tapi berpola seperti referensi. Jujur: sebagian punya data backend (bangun beneran),
sebagian belum ada sistemnya (placeholder styled "Segera Hadir" — TANPA data palsu).

## 1. Pola design-system BERSAMA (fondasi semua layar)
Semua referensi identik strukturnya:
- **Back arrow** kiri-atas + **judul** layar.
- **Sidebar kiri vertikal** (item nav; aktif = pill highlight cyan, idle = redup). Beberapa punya sub-item (Battlefield → Statistik/Favorit/...).
- **Area konten** kanan (kartu/grid/list/form).
- **Currency bar** kanan-atas (opsional).

→ **Bangun SATU shell reusable:** `NxlPage` = header(back+title) + sidebar(nav) + content container + (currency bar opsional).
Semua 10 layar memakai shell ini → konsisten + sekali styling. Ini dikerjakan **paling awal**.

## 2. Pemetaan tiap layar → data kita (NYATA vs PLACEHOLDER)
| Layar | Referensi | Data/backend kita | Status kode | Jenis build |
|---|---|---|---|---|
| **Profil** | profilelayout | nama/ID/faksi/Level/XP/rank/stat agregat (ADA) | ProfilePage UITK parsial | **NYATA** — selesaikan ke gaya ref |
| **Statistik** | StatisticLayout | radar + agregat (`StatsEndpoints` ADA) | stub (NX-20) | **NYATA** — bangun (ring + grid + radar) |
| **Riwayat** | HistoryLayout | `/api/matches` + mode history (ADA, NX-06) | ada (lama) | **NYATA** — restyle jadi kartu match |
| **Hero Favorit** | FavoriteHeroLayout | `/api/me/heroes` (ADA, NX-22) | stub | **NYATA** — bangun grid kartu hero |
| **Setting** | SettingLayout | `NexusSettings` 5 tab (ADA) | UITK overlay | **NYATA** — restyle (preset grafis + sidebar) |
| **Hero Collection** | HeroLayouting+Concept | hanya 2 hero (TITAN/PULSE) | belum | **PLACEHOLDER** (grid 2 hero + "Segera") |
| **Chat** | ChatLayout | realtime diblok (K-11, NX-23) | belum | **PLACEHOLDER** (tab + daftar teman statis + "Segera") |
| **Emblem/Spell/Equipment** | emblem,spell,taunt | tak ada sistem emblem/item/build | belum | **PLACEHOLDER/FUTURE** |
| **Event** | eventlayout | hanya announcements | belum | **PLACEHOLDER** (quest "Segera") |
| **Inventory** | InventoryLayoutingSystem | tak ada sistem item/skin | belum | **PLACEHOLDER** (grid kosong + "Segera") |

## 3. Prioritas build (urut)
**Fase 1 — NYATA (nilai langsung, ada data):**
1. `NxlPage` shell (fondasi) + navigasi antar-halaman.
2. **Profil** (paling banyak data + sudah ada parsial).
3. **Statistik** (NX-20): ring Pertandingan/WinRate/MVP + grid mekanik + radar.
4. **Riwayat** (restyle kartu match + label SERI/WO + Disputed NX-21).
5. **Hero Favorit** (NX-22): grid kartu (power/match/winrate).
6. **Setting** (restyle ke halaman sidebar + preset grafis).

**Fase 2 — PLACEHOLDER styled (seragam & "Segera Hadir", tanpa data palsu):**
7. Hero Collection · 8. Inventory · 9. Event · 10. Chat · 11. Emblem/Spell/Equipment.

Catatan gate: Profil/Statistik/Favorit/Riwayat = M2 (NX-20/21/22) yang sudah di-**OVERRIDE** user sebelumnya.

## 4. Gaya visual (identitas kita, pola ML)
- **Palet kita dipertahankan**: navy `--nxl-navy-2`, cyan `--nxl-cyan`, emas `--nxl-gold`, oranye; font **Chakra Petch**(judul)/**Exo 2**(teks).
- Sidebar: item aktif pill cyan; idle redup. Sub-item indent.
- Kartu: sudut membulat, border redup idle, cyan saat aktif/hover.
- Background: pakai `lobby_bg`/vignette per halaman (konsisten lobby).
- JANGAN tiru aset ML (hero/art ML) — pakai aset/orisinal kita; kalau belum ada → placeholder bernama jelas.

## 5. Arsitektur kode
- `Assets/NexusUI/` (Assembly-CSharp, UITK — karena Quantum.Unity tak reference UIElements).
- Shell: `NxlPage.uxml` (template header+sidebar+content) + kelas USS `.nxl-page*` di `NexusLobby.uss`.
- Tiap layar: UXML konten sendiri + controller (pola `ProfileController`). Satu **screen manager** menampilkan satu halaman (toggle display), Back/Esc tutup.
- Data dari `NexusBackend` — **nyata** bila ada endpoint; placeholder bila belum. **Tanpa data palsu.**

## 6. Verifikasi (loop yang disepakati user)
Tiap layar: `refresh_unity`+`read_console` (0 error) → **PlayMode test struktur** (elemen nav/konten ada) via `run_tests` → **user screenshot ACC visual** (unity-mcp tak bisa tangkap UITK). Lihat memory [[nexus-e2e-harness]], [[nexus-lobby-feedback]].

## 7. Langkah pertama konkret
(1) `NxlPage` shell + 1 layar nyata (**Profil**) sebagai contoh pola → user screenshot → kunci gaya → lanjut layar lain memakai shell yang sama.
