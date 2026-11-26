# Animation Pipeline Schema (fase aset — NX-IN-ASSET)

> **Status:** NOTE / rencana. Belum dieksekusi. Dibuat 2026-11-26 atas permintaan user ("note dulu biar ada
> schema pas mau pembuatan animasi"). Tooling detail: [[asset-pipeline-mcp]] (`docs/research/asset-pipeline-mcp.md`).
> Tujuan: saat fase animasi mulai, tinggal eksekusi — bukan mulai mikir dari nol.

Sekarang hero = **placeholder sprite 2D** (TITAN-01, PULSE-X). Dokumen ini skema untuk saat kita bikin animasi
beneran. **Keputusan besar yang masih terbuka:** 2D-sprite vs 3D (lihat §4).

---

## 1. Pilihan ENGINE animasi (Blender, agent-driven)
Dua jalur, **keduanya hasil akhir sama**: `.fbx`/`.glb` ber-rig + animasi → impor Unity.

| | Blender jalan di | Perlu | Menang kalau |
|---|---|---|---|
| **rblender** (`C:\Users\US3R\rblender`, MIT, Rust CLI + rcargo MCP) | server **remote** (headless) | sandbox + internet | PC lemah / render berat di luar / mau $0 via cloud free-tier |
| **mcp-for-blender** (`C:\Users\US3R\mcp-for-blender`) | **lokal** (PC) | Blender terpasang + PC kuat | mau simpel, tanpa mesin lain / offline |

**Sandbox remote BUKAN penghalang** (dulu salah kuanggap friction): dapat server gampang/murah/gratis —
**Oracle Cloud Always Free** (ARM Ampere ~4 core/24GB, $0 selamanya, cukup untuk Blender headless),
**instabox**/**Daytona** (free-tier, on-demand), atau **laptop/PC nganggur via SSH** (`rblender --backend ssh`).

---

## 2. FLOW (end-to-end, agent-drivable)
```
Blender (agent tulis bpy: rig armature + skin weights + keyframe per klip)
   → export .fbx (Humanoid-friendly) / .glb   [di remote (rblender) ATAU lokal (mcp-for-blender)]
   → (rblender) pull ke ./out lokal
   → Unity MCP: import_model / import_model_file  → set rig = Humanoid (atau Generic)
   → Unity MCP: manage_animation  → bikin AnimationClip + Animator Controller
   → hook Animator ke state Quantum (lihat §3) lewat NexusView (bukan di simulasi deterministik)
```
Catatan: **animasi = lapisan VIEW**, TIDAK masuk simulasi Quantum (deterministik/FP). View baca state dari
frame (HP/State/Critical/dll) lalu mainkan klip. Sama polanya dgn HUD indikator Critical yang sudah ada.

---

## 3. SKEMA KLIP ANIMASI (dipetakan ke state & input NYATA)
Sumber input: `NexusLobbyController.Settings.cs` Keys + `NexusInput`. Sumber state combat: `docs/32` + `NxCombat`/`NxMatch`.

### Lokomosi (semua hero)
| Klip | Pemicu (state/input) |
|---|---|
| `idle` | diam |
| `move` (8 arah / blend tree) | `MoveDir` ≠ 0 (WASD) |
| `jump` | Space (`Buttons` bit2) |
| `dash` | Shift (bit3) — ada **i-frame** (dodge) |
| `guard` | L (bit4) — **180° arc**, ada gauge |

### Aksi per-hero (beda rig/senjata)
| Klip | TITAN-01 (melee/grappler) | PULSE-X (ranged/gunner) |
|---|---|---|
| `attack` (J, bit0) | ayunan melee | tembak |
| `skill` (K, bit1) | **lunge** (dikunci saat Critical) | **charged shot** |
| `hero_switch` (H, bit5) | transisi ganti hero | transisi ganti hero |

### Reaksi / state khusus (dari `docs/32` C4 + akhir match)
| Klip | Kapan |
|---|---|
| `hit` / `hitstun` | kena damage (knockback/launch/hitpause) |
| `faint` | **Guard crush** (gauge habis) |
| `critical_stance` (3 tingkat gerak: 70%/50%/35%) | HP→0, 3 Break Stock |
| `gear_drop` | tiap pukulan saat Critical (rontok 1 gear) |
| `overload_locked` (~1,5 dtk) | 8 dtk di Critical tanpa kena damage |
| `ko` / `death` | stock habis → KO |
| `respawn` | muncul lagi (tidak reset AFK) |
| `win` / `lose` / `draw` | layar hasil (Result) |

> Minimal viable (fase 1): `idle`, `move`, `attack`, `hit`, `ko`. Sisanya menyusul.

---

## 4. 2D vs 3D (KEPUTUSAN TERBUKA)
| Arah | Cara pakai pipeline ini |
|---|---|
| **Tetap 2D sprite** (ala Lost Saga lama) | Blender render 3D → **sprite-sheet / turnaround 8-arah** per klip (rblender sudah punya contoh turnaround+motion-strip). Unity pakai sebagai Sprite Animation. |
| **Pindah 3D** | fbx ber-rig langsung → Unity Humanoid Animator. Lebih "next-gen" tapi beban aset & kamera 3D lebih besar. |

Belum diputuskan. Pengaruh ke kamera, collision view, UI, berat aset.

---

## 5. BATAS JUJUR (berlaku di semua opsi)
- **Keyframe yang ditulis agent = gerak dasar/mekanis** (idle, walk, loop). Bagus untuk blockout/placeholder.
- **Rasa combat final** (serang/skill/hit-react berkarakter, timing, anticipation) **butuh animasi tangan / mocap / aset beli** — di mana pun Blender jalan. Ini soal *siapa menganimasi*, bukan *di mana*.
- Tooling editor-only → tak ikut build; aset hasil = orisinal (clean-room, sesuai [[nexus-saga-constraints]]).

---

## 6. CHECKLIST saat fase animasi mulai
1. Putuskan **2D vs 3D** (§4).
2. Pilih engine: rblender (remote) atau mcp-for-blender (lokal) (§1). Siapkan server bila remote (Oracle free-tier dulu).
3. Rig 1 hero (TITAN atau PULSE) + klip minimal (`idle/move/attack/hit/ko`).
4. Export fbx → Unity MCP import → Animator Controller.
5. Hook Animator ke state Quantum di NexusView (1 hero dulu, bukti konsep).
6. Baru skalakan ke semua klip §3 + hero kedua.

Terkait: [[nexus-modeling-pipeline]], [[nexus-saga-status]], `docs/32-stats-schema.md` (state combat), `docs/17-hero-roster-training-bot.md` (archetype hero).
