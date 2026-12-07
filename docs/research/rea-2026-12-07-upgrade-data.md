# UPGRADE DATA Nexus Saga — dari Riset REA 2026-12-07

> Turunan aksi dari [rea-2026-12-07-temuan.md](rea-2026-12-07-temuan.md). Isinya: **verdikt kegunaan**
> + **data konkret yang siap dimasukkan** ke docs desain & tuning game. Setiap angka ditandai
> **OBSERVED** (dari artefak, aman jadi default) atau **PROPOSED** (keputusan desain Nexus, bukan dari engine).
> Disiplin **clean-room** tetap: yang diambil adalah *angka perilaku & skema data*, **bukan** kode/aset.
> Status repo: riset privat, dokumentasi perilaku (lihat [[nexus-saga-constraints]]).

---

## 0. Verdikt: BERGUNA (tinggi) — kenapa

| Kriteria | Nilai |
|---|---|
| Kualitas bukti | Tiap klaim punya `evidence_id` + label OBSERVED/INFERRED; unknown dicatat (U1–U4), tidak dinaikkan jadi fakta. |
| Langsung pakai | Memberi **nilai default kamera, substep jiggle, algoritma OBB** yang bisa langsung jadi tuning awal — bukan sekadar inspirasi. |
| Menutup lubang riset | Mengonfirmasi + memperluas amandemen lama (`13 §8` collider; `06` kamera) dan menambah detail baru (edge-axis boolean-only; substep tetap 1/60). |
| Clean-room aman | Semua "ditulis ulang" (pseudocode), nilai = parameter perilaku (default kamera, rasio frame), bukan salinan kode/aset berhak cipta. |
| Risiko | Rendah. Makna `RopeSpringParam[2..4]` masih INFERRED → dipakai sebagai PROPOSED, bukan dikunci. |

**Kesimpulan:** gabungkan ke docs/06, /08, /13, /19, /21 dan ke `NxTuning`/skema hero. Tiga temuan paling bernilai:
**(1)** default kamera quarter-view OBSERVED, **(2)** OBB-OBB = kedalaman 6 face-axis + `axisIndex` wajib,
**(3)** jiggle wajib substep tetap `1/60` client-only.

---

## 1. Peta upgrade (temuan → target → file game → status)

| # | Temuan | Target doc | File game (saat ada) | Status |
|---|---|---|---|---|
| A | Default kamera arena (rest/min/max, spring, sens, pitch) | `06 §1`, `13` (baru) | `NexusUI` kamera / `NxTuning` kamera | OBSERVED → default |
| B | OBB–OBB: depth = min 6 face-axis; edge-axis boolean; `axisIndex` | `13 §3`+`§8` | `NxCombat`/collision (fixed-point) | OBSERVED |
| C | Jiggle/rope client-only, substep `1/60`, hierarki bone, sphere | `06 §2`, `21` | view-layer (bukan sim) | OBSERVED alur + PROPOSED angka |
| D | Hero Swap/Tag: wajib cooldown/HP/SwapLock di atas Ikemen | `08 §6` | `NxTuning` swap | OBSERVED (Ikemen) + PROPOSED Nexus |
| E | VFX deklaratif (template + rentang + pool) | `19`/`21` | pipeline aset + data VFX | OBSERVED (AyoDance) → skema |
| F | Checklist fitur sosial/ekonomi (184 root UI) | `02`/`16`/roadmap | — (roadmap) | OBSERVED → checklist |

---

## 2. Upgrade A — Kamera arena (→ `06 §1`, blok data baru di `13`)

Default **OBSERVED** dari `ioTargetLookAtCameraController` (io3dengine) — aman dipakai sebagai nilai awal,
tandai OBSERVED (bukan PROPOSED) di doc.

```jsonc
// camera_arena.tuning (PROPOSED wadah; angka = OBSERVED dari engine)
{
  "distance":   { "rest": 400, "min": 100, "max": 1000, "current": 400, "snapThreshold": 1.0 },
  "height":     1000,
  "springDist": { "k": 2.5, "d": 0.25 },     // efektif 2K=5.0, 2D=0.5 (lihat alur)
  "springMove": { "k": 5.0, "d": 0.25 },     // posisi & rotasi
  "rotateSpeed": 4.0,
  "sensitivity": { "yaw": 0.1, "pitch": 0.07 },   // yaw -= in*rotSpeed*0.1 ; pitch -= in*rotSpeed*0.07
  "pitchLimitDeg": 70,                             // clamp ±70
  "moveSpeed": 50                                  // OBSERVED nilai; peran INFERRED → PROPOSED
}
```

Alur `UpdatePos` (ditulis ulang, untuk `06`):
```
lookAt = targetPos (+ kompensasi tinggi)
dist   = springDamp(k=5.0, d=0.5, cur=dist, rest=400); clamp(100,1000); if |dist-400|<1 → 400
yaw   -= inYaw   * 4.0 * 0.1 ;  pitch -= inPitch * 4.0 * 0.07 ;  pitch = clamp(±70)
target = lookAt + rotate(back, yaw,pitch) * dist
camPos = springDamp(k=5.0, d=0.25, cur=camPos, target); camPos = lookAt + normalize(camPos-lookAt)*dist
occlusion: ray camPos→lookAt vs sphere(lookAt,dist) → pull-in ke titik kontak
```

**Aturan wajib (desain Nexus):** kamera = **presentasi**, pakai `dt` client, **tak boleh** memengaruhi
hitbox/sim. Sediakan 3 spring terpisah (jarak/posisi/rotasi) + occlusion pull-in. **PROPOSED tambahan:**
screen-shake & hit-zoom sebagai offset/FOV *additive* di layer kamera (engine asli tak punya `Shake`),
diskalakan dari "berat" hit.

---

## 3. Upgrade B — OBB–OBB (ganti/ perkuat `13 §3` & `§8`)

`ioMath::TestIntersection` = **SAT 15 sumbu**, tetapi **kedalaman penetrasi hanya dari 6 sumbu face**
(3 face A + 3 face B); **9 sumbu edge×edge hanya boolean** (bisa membatalkan tumbukan, tak menentukan depth).
Tanpa epsilon; banding `<=` pada nilai absolut.

```
depthOBB(A,B) -> (hit, depth, axisIndex):
  if A.disabled or B.disabled: return (false,_,_)
  d = B.center - A.center
  best = +INF ; bestAxis = -1
  for idx, axis in [A.x,A.y,A.z, B.x,B.y,B.z]:          // HANYA 6 face
      projD  = |dot(axis,d)|
      radius = extentOwn(axis) + Σ extentOther(k)*|dot(axis, otherAxis_k)|
      if projD > radius: return (false,_,_)             // sumbu pemisah
      if radius - projD < best: best = radius-projD ; bestAxis = idx
  for 9 edge pairs cross(A.i,B.j):                      // boolean only
      if |axis|≈0: continue
      if |dot(axis,d)| > Σ extentA*|dot(axis,A)| + Σ extentB*|dot(axis,B)|: return (false,_,_)
  return (true, best, bestAxis)
```

**Wajib ditambah Nexus (tidak ada di engine):** simpan **`axisIndex`** (sumbu face pemenang) untuk arah
pushback — engine aslinya tak menyimpannya di out-param. Semua op bisa fixed-point (dot/abs/compare/min);
**cross butuh rentang 64-bit**. Ini mengonfirmasi `13 §8` (OBB+Sphere, buang capsule) dan menambah aturan
edge-axis.

---

## 4. Upgrade C — Jiggle/rope client-only (→ `06 §2`, `21`)

Dari `ioSkeleton` rope: integrator dipanggil per-rope; **substep tetap `1/60 s`** dengan
`n = max(1, floor(dt_ms / 16.6667))`; rantai dibangun dari **hierarki bone nyata** (jarak node = jarak bone);
partikel = **`btSphereShape`** (radius dari param). Gravitasi dari `param[0]` sebagai `(0,-v,0)`.

```
// jiggle update (CLIENT-ONLY, view layer — JANGAN tulis state sim)
n = clamp(max(1, floor(dt_ms/16.6667)), 1, 4)       // clamp 4 agar frame-drop tak meledak (PROPOSED)
for i in 1..n: integrateRope(step = 1/60, gravity=param0, chainConstraint, sphereCollision)
syncBonePose()
```

Skema parameter (5 scalar + vektor) — makna [2..4] **INFERRED → PROPOSED**:
```jsonc
"jiggle": {
  "gravity": 9.8,     // param0 OBSERVED=gravitasi (0,-v,0); 9.8 = PROPOSED default
  "radius":  1.0,     // param1 OBSERVED=radius sphere (default engine 1.0)
  "coefA":   0.5,     // param2 OBSERVED di-clamp[0,1]; makna INFERRED (damping/limit)
  "coefB":   0.5,     // param3 OBSERVED di-clamp[0,1]; makna INFERRED
  "solver":  0.5,     // param4 OBSERVED default 0.5; stiffness/limit INFERRED
  "colliders": []      // vektor handoff config rantai (INFERRED isi)
}
```
**Wajib:** jiggle hoodie/rambut/trinket **tidak boleh** menulis state combat; collision pakai **sphere vs
pushbox/OBB** fixed-point di layer render. Tuning lewat data, bukan kode.

---

## 5. Upgrade D — Hero Swap / Tag (→ `08 §6`)

Ikemen `TagIn`/`TagOut` (MIT): swap `changeState`/`standby`/`ctrl`/`changeTagOrder`/`changeTagLeader`;
`SCF_standby` → kontrol false, **hit-detection dilewati**, kamera tak ikut, tapi karakter tetap disimulasi.
**Tidak ada** cooldown, HP bersama, biaya swap, atau swap-saat-hitstun.

**Wajib ditambah Nexus (di atas Ikemen):**
- Cooldown swap: **3 dtk netral / 12 dtk defensif** (PROPOSED).
- **HP milik pemain** (bukan per-karakter yang hilang saat swap).
- **`SwapLock`** saat startup/hitstun/Critical.
- State **1800/1810** dengan **i-frame 10 tick** (selaras `08 §6.1`).
- **Juggle = pool milik korban (S1)**, jangan di-reset saat penyerang swap (selaras `13 §7.2`).

---

## 6. Upgrade E — VFX deklaratif (→ `19`/`21`)

AyoDance `AvTblPtLst.dat` = **tabel teks 44 kelas**, tiap subclass punya rentang min–max untuk
pos/vel/akl/rot/rotVel/skala/skalaVel/jumlah/warna/warnaVel/warp/burn, flag `Blbd` (billboard),
`StrT` (start time), `ImgN` (ref image). Bukti bahwa VFX bisa **template deklaratif** (bukan prefab per efek).

Skema target Nexus (Addressables + JSON, runtime **pool** bukan `new`):
```jsonc
{ "effectId": "hit_heavy", "billboard": true, "startTimeMs": 0, "imageRef": "fx_spark",
  "particleCount": [50, 300],
  "pos":[[-x,-y,-z],[x,y,z]], "vel":[...], "accel":[...], "rot":[...], "rotVel":[...],
  "scale":[s0,s1], "scaleVel":[...], "color":[[r,g,b,a],[r,g,b,a]], "colorVel":[...],
  "warp":[...], "burn":[...] }
```
**Wajib:** runtime instansiasi dari **pool**, tidak membuat objek baru per efek.

---

## 7. Upgrade F — Checklist fitur sosial/ekonomi (dari `list.gul`, 184 root UI)

Bukti pasar (AyoDance) untuk roadmap sosial Nexus (Fase 2–5). Peta ke sistem Nexus:

| Root UI (AyoDance) | Sistem Nexus (padanan) | Status di Nexus |
|---|---|---|
| `LumiGacha` / `LumiInventory` / `LumiUpgradeZone` | Gacha + Inventory + Upgrade | belum |
| `AudiPass` / `AudiPassRenewal` | Battle Pass | belum |
| `CoupleGarden*` / `SoulMate` | Couple/Soulmate system | belum |
| `FamBossBattleRoot` / `ClubGuildRoot` | Squad/Guild + Guild Boss | **Squad ADA**; boss belum |
| `RpsMiniGameEvent` / `PianoChallengePopup` | Mini-game event | belum |
| `AvatarDyeingRoot` / `AvatarMakupRoom` / `DressingRoomBoard` | Avatar cosmetics/dyeing | **avatar ADA**; dyeing belum |
| `MiniShopBoard` / `FMPreviewUI` | Shop + preview | belum |

Pakai sebagai **checklist terbukti-pasar**, bukan target wajib; prioritas tetap ikut roadmap Nexus.

---

## 8. Checklist patch konkret (per file)

- [x] `docs/06 §1`: tempel tabel kamera §2 sebagai **default OBSERVED** + alur `UpdatePos`. (2026-12-07, §1.1; blok data di `13 §9`) — T-02
- [x] `docs/13 §3`/`§8`: ganti deskripsi OBB dengan pseudocode §3 (6 face-axis + `axisIndex` wajib; edge boolean). (2026-12-07, §8.1 + pointer §3) — T-03
- [x] `docs/08 §6`: tambah daftar wajib §5 (cooldown/HP/SwapLock/state 1800-1810/juggle S1). (2026-12-07, §6.3 W1–W5) — T-04
- [x] `docs/19`/`21`: tambah skema VFX deklaratif §6 (template + rentang + pool). (2026-12-07, `21 §5.1` + artefak `fx_<id>.json`) — T-05
- [ ] Game `NxTuning` (atau config kamera): seed default kamera §2 (saat kamera 3D arena dibangun). (menunggu kamera 3D arena dibangun — fase modeling)
- [x] Skema hero JSON (`13 §5`): tambah blok `jiggle` §4 (client-only) + pastikan hitbox `axisIndex`. (2026-12-07, jiggle di `06 §2.1`; `axisIndex` di `13 §8.1`) — T-06
- [x] Roadmap/`02`: tambah checklist fitur §7 (tandai yang sudah ada: Squad, Avatar). (2026-12-07, `02` + baris ROADMAP §2) — T-07

## 9. Masih terbuka (jangan dikunci) + clean-room

- **U1** makna `RopeSpringParam[2]/[3]/[4]` → dekompilasi solver vtable `+0x30` & `FUN_10100600`.
- **U2** `+0x64` (50) = move speed? → dekompilasi `MoveInLocal`/`Update`.
- **U3** edge-axis SAT → normal pushback di caller? → dekompilasi pemanggil `TestIntersection`.
- **U4** format `AvTblPtLst.bin` (kompilasi `.dat`) → tidak mendesak.

Semua di atas = **spesifikasi perilaku & default**, ditulis ulang. Tidak ada kode/aset disalin. Nilai PROPOSED
adalah keputusan desain Nexus. Lihat [[nexus-saga-constraints]] (clean-room, repo privat, determinisme FP).

Terkait: `rea-2026-12-07-temuan.md`, `rea-deepseek-playbook.md`, `io3dengine-lostsaga.md`,
`docs/06`, `docs/08`, `docs/13`, `docs/19`, `docs/21`.
