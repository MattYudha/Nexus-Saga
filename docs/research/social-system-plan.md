# Social System — Implementation Plan (NX-IN-SOCIAL)

> **Status:** RENCANA konsolidasi (2026-11-26) atas permintaan user ("squad chat, lobby chat dll harusnya ada,
> sekalian aja soalnya lumayan banyak"). Grounded: docs/16 (Squad), docs/29 (Party), docs/31 §1.7/§2 (fungsional),
> docs/36 (realtime). **BUKAN implementasi** — satu keputusan mem-blok eksekusi: **K-11 stack realtime**.
> Besar → dipecah bertahap. Jangan borong sekaligus.

## 0. Keputusan yang mem-blok (WAJIB diputus dulu)
- **K-11 — stack realtime (chat/presence):** docs/36 **condong SignalR** (satu backend ASP.NET + satu JWT + satu
  Postgres → teman/party/chat konsisten dgn akun/faksi yang SUDAH ada; tanpa vendor/identitas kedua; Redis backplane
  saat scale-out). Alternatif: Photon Chat (presence/chat instan, tapi teman/party tetap di ASP.NET). Nakama = dicabut
  untuk meta inti. **→ perlu pilihan user.**
- **K-09 — format Squad War** (rebut distrik vs match langsung): hanya mem-blok **fase Squad War** (paling akhir),
  BUKAN friends/chat/squad dasar. Bisa diputus belakangan.

## 1. Yang SUDAH ada (reuse, jangan bangun ulang)
- Identitas: `Player` (PlayerId, DisplayName, Username, **Faction**, Rating) + **JWT** (TokenService) di `PhotonBackend.Api`.
- UI lobby: placeholder **Friends / Squad / Guild** di sidebar + panel chat + tombol SQUAD/HQ/Plaza (semua "Segera Hadir").
- Avatar: border/emblem rank + faksi badge sudah ada di profil (NX-20). "Avatar image" = tambah foto pilihan.

## 2. Skema DATA (EF/Postgres — adaptasi docs/16 dari Nakama groups ke relational)
```
Friendship    { aId, bId, since }                         // simetris (simpan sekali, query dua arah)
FriendRequest { id, fromId, toId, status:enum{Pending,Accepted,Declined}, createdAt }
Presence      { playerId, state:enum{Online,Away,InMatch,Offline}, lastSeen }   // ditulis via realtime, bukan tabel berat
Block         { blockerId, blockedId }                    // moderasi/anti-abuse sejak awal (docs/16 prinsip)

Squad         { squadId, name, tag(unik), emblem, level, xp, ownerId, description,
                recruitMessage, memberCap, joinPolicy:enum{Open,Request,InviteOnly}, regionTag, createdAt }
SquadMember   { squadId, playerId, rank:enum{Owner,Officer,Veteran,Member,Recruit}, joinedAt, contributionPoints }
SquadInvite   { id, squadId, fromId, toId, status }

ChatMessage   { id, channel:enum{Lobby,Squad,Party,Whisper}, scopeId, senderId, body, sentAt }
                // scopeId: null=global lobby, squadId, partyId, atau targetPlayerId (whisper)
Avatar        { playerId, imageKey }                      // "avatar image" (pilih dari set kurasi; moderasi)
```
Party (sementara match) = docs/29; ringan/in-memory + SignalR group, tak wajib tabel penuh.

## 3. ENDPOINT (REST + realtime)
**REST (ASP.NET, JWT, reuse pola endpoint yang ada):**
- Teman: `GET /me/friends`, `POST /friends/request {toId}`, `POST /friends/accept {reqId}`, `DELETE /friends/{id}`, `POST /block`.
- Squad: `POST /squads`, `GET /squads/{id}`, `POST /squads/{id}/join|leave|invite|kick`, `PATCH role`, `GET /me/squad`.
- Chat riwayat: `GET /chat/{channel}?scopeId=` (persist + moderasi; realtime kirim live).
- Avatar: `GET /avatars` (set kurasi), `PUT /me/avatar {imageKey}`.
**Realtime (K-11; asумsi SignalR Hub):** presence push, `chat.send/receive` per channel (Lobby/Squad/Party/Whisper),
undangan party/squad live, notifikasi teman online. Scale-out → Redis backplane.

## 4. FASE (sub-tiket — kerjakan berurutan, tiap fase punya tes)
| Sub-tiket | Isi | Realtime? | Gating |
|---|---|---|---|
| **NX-IN-SOCIAL-1 Teman** | FriendRequest/Friendship + endpoint add/accept/list/remove/block + UI Friends | presence (kecil) | K-11 |
| **NX-IN-SOCIAL-2 Chat** | ChatMessage + hub channel **Lobby + Whisper** + panel chat lobby | **ya** (inti) | K-11 |
| **NX-IN-SOCIAL-3 Squad** | Squad/SquadMember/Invite + create/join/roster/role + **Squad chat** + UI Squad | squad chat | K-11 |
| **NX-IN-SOCIAL-4 Party** | undangan + party sementara + **Party chat** (docs/29) | ya | K-11 |
| **NX-IN-SOCIAL-5 Avatar** | set avatar kurasi + tampil di profil/kartu | tidak | — |
| **NX-IN-SOCIAL-6 Squad War** | District Conquest (docs/16 §3) | — | **K-09** + atas |

> **Mulai dari NX-IN-SOCIAL-1 (Teman)** — REST hampir murni, realtime minimal (presence); membuktikan fondasi
> auth+hub sebelum chat penuh. Lalu Chat (2). Avatar (5) bisa kapan saja (tanpa realtime).

## 5. Prinsip (docs/16)
Fitur sosial = retensi; **reward kolektif nol stat kompetitif** (kosmetik/Gold/akses saja). **Moderasi & anti-abuse
sejak awal** (Block, rate-limit chat, nama/isi terlarang — reuse rate-limit 15/mnt & filter nama yang sudah ada).

## 6. Catatan ketergantungan
- Backend sosial = tambah ke `PhotonBackend.Api` (EF migration + endpoint + Hub) → deploy `docker compose up -d --build api`.
- Realtime bukan di simulasi Quantum (deterministik) — lapisan meta terpisah, seperti leaderboard/stats.
- Klien: isi placeholder lobby (Friends/Squad/chat) yang sudah ada; tambah SignalR client bila K-11=SignalR.

Terkait: [[nexus-docs-index]], docs/16, docs/29, docs/31, docs/36; [[nexus-saga-status]].
