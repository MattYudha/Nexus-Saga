// Penjaga fokus + antrean task: cetak ANTREAN TASK (TASKS.md) lalu blok 🎯 FOKUS (BOARD.md)
// ke konteks Claude di setiap prompt (hook UserPromptSubmit + SessionStart). Stdout hook = konteks model.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = process.env.CLAUDE_PROJECT_DIR || join(dirname(fileURLToPath(import.meta.url)), "..");

function block(file, startTag, endTag) {
  try {
    const txt = readFileSync(join(root, file), "utf8");
    const m = txt.match(new RegExp(`${startTag}([\\s\\S]*?)${endTag}`));
    return m ? m[1].trim() : null;
  } catch {
    return null;
  }
}

const queue = block("TASKS.md", "<!-- QUEUE:START -->", "<!-- QUEUE:END -->");
const focus = block("BOARD.md", "<!-- FOCUS:START -->", "<!-- FOCUS:END -->");

const parts = [];

if (queue) {
  parts.push(`[TASKS.md — ANTREAN IMPLEMENTASI]
Saat user bilang "continue"/"lanjut"/"lanjut task"/"continue task" TANPA sebut task spesifik:
ambil task TODO prioritas teratas di bawah, BUKA file 📄-nya, implement + verifikasi (kolom ✅),
lalu update status di TASKS.md (TODO→DONE) + commit. Catat task baru ke TASKS.md begitu muncul.
${queue}`);
}

if (focus) {
  parts.push(`[BOARD.md — GATE FOKUS]
${focus}
Aturan: kerjakan HANYA tiket di FOKUS. Permintaan di luar epic M1 → catat ke INBOX di BOARD.md
dan beri tahu user bahwa itu masuk antrean (kecuali user menulis OVERRIDE). Riset/ide baru tidak
boleh menggeser tiket mandatori. Setelah tiket selesai: centang di BOARD.md, pindahkan FOKUS.`);
}

if (parts.length) console.log(parts.join("\n\n"));
