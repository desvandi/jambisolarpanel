/* ============================================================
   Child process utk pengujian lintas instance rate limiter.
   Dijalankan oleh src/lib/server/rate-limit.test.ts via child_process
   (node native TS). BUKAN file test vitest.

   Pemakaian: node tests/rate-limit-child.ts <url> <token> <subject> <count>
   Keluaran: JSON array keputusan, mis. ["allowed","limited",...]
   ============================================================ */

import { createRateLimiter } from "../src/lib/server/rate-limit.ts";

const [url, token, subject, countArg] = process.argv.slice(2);
if (!url || !token || !subject || !countArg) {
  console.error("Argumen kurang: url token subject count");
  process.exit(2);
}

const count = Number(countArg);
const limiter = createRateLimiter({ url, token, namespace: "t6" });

const results: string[] = [];
for (let i = 0; i < count; i++) {
  const decision = await limiter.check(subject);
  results.push(decision.result);
}

// Keluarkan HANYA JSON agar induk dapat mem-parse stdout.
console.log(JSON.stringify(results));
