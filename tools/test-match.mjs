// Testa a validação das respostas escritas com as perguntas reais: node test-match.mjs
import fs from "node:fs";
import path from "node:path";
const docs = path.resolve(import.meta.dirname, "..", "docs");
globalThis.window = globalThis;
(0, eval)(fs.readFileSync(path.join(docs, "core", "common.js"), "utf8"));
const Q = JSON.parse(fs.readFileSync(path.join(docs, "questions.json"), "utf8"));
let bad = 0;
const check = (ok, msg) => { if (!ok) { bad++; console.log("ERRO", msg); } };
for (const s of Q.sections) for (const q of s.questions) {
  check(fs.existsSync(path.join(docs, "img", q.image)), "falta a imagem " + q.image);
  if (s.type === "mc") check(q.wrong.length === 3 && new Set([q.answer, ...q.wrong]).size === 4, "opções de " + q.id);
}
const text = Q.sections.filter((s) => s.type === "text").flatMap((s) => s.questions);
for (const q of text) {
  const all = [q.answer, ...q.accepted];
  for (const a of all) for (const v of [a, a.toUpperCase(), "um " + a, "a " + a, "the " + a, a.normalize("NFD").replace(/[\u0300-\u036f]/g, "")]) check(matchesAnswer(v, q.answer, q.accepted), `${v} devia contar em ${q.answer}`);
  // nenhuma resposta de outro objeto (em português ou inglês) pode contar neste
  for (const o of text) if (o !== q) for (const v of [o.answer, ...o.accepted]) check(!matchesAnswer(v, q.answer, q.accepted), `${v} NÃO devia contar em ${q.answer}`);
}
console.log(bad ? bad + " erros" : "Tudo certo");
process.exit(bad ? 1 : 0);
