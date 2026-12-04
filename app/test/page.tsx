"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useI18n } from "@/lib/i18n";
import { useLocal } from "@/lib/store";
import { useAuth } from "@/lib/auth";
import { DATA_KEYS } from "@/lib/sections";
import Silhouette from "@/components/Silhouette";
import { tests as defaultTests, type Test } from "@/lib/quizdata";
import { loadAssessmentCatalog } from "@/lib/assessments";
import { burst } from "@/lib/fx";

type Result = { topic: string; score: number; total: number; date: string };
function isTestResult(value: unknown): value is Result {
  return typeof value === "object" && value !== null && "topic" in value && typeof value.topic === "string" && "score" in value && typeof value.score === "number" && "total" in value && typeof value.total === "number" && value.total > 0 && "date" in value && typeof value.date === "string";
}
type Card = { q: string; a: string[]; ok: number };

function shuffle<T>(x: T[]): T[] {
  const a = [...x];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
function deal(id: string, catalog: Record<string, Test>): Card[] {
  return catalog[id].q.map((q) => {
    const order = shuffle(q.a.map((_, k) => k));
    return { q: q.q, a: order.map((k) => q.a[k]), ok: order.indexOf(0) };
  });
}

export default function TestPage() {
  const { t } = useI18n();
  const { user } = useAuth();
  const [results, saveResults] = useLocal<Result[]>(DATA_KEYS.results(user?.email ?? "guest"), []);
  const migratedFor = useRef<string | null>(null);
  const storageEmail = user?.email?.trim().toLowerCase() ?? "";
  useEffect(() => {
    if (!storageEmail || migratedFor.current === storageEmail) return;
    const scopedKey = DATA_KEYS.results(storageEmail);
    try {
      const scoped = localStorage.getItem(scopedKey);
      const legacy = localStorage.getItem("4everr:results");
      if (!scoped && legacy) {
        const parsed: unknown = JSON.parse(legacy);
        if (Array.isArray(parsed)) saveResults(parsed.filter(isTestResult));
        localStorage.removeItem("4everr:results");
      } else if (scoped && legacy) {
        localStorage.removeItem("4everr:results");
      }
    } catch {}
    migratedFor.current = storageEmail;
  }, [storageEmail, saveResults]);
  const [tests, setTests] = useState(defaultTests);
  const [catalogError, setCatalogError] = useState("");
  const [topic, setTopic] = useState<string | null>(null);
  const [deck, setDeck] = useState<Card[]>([]);
  const [i, setI] = useState(0);
  const [sel, setSel] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const done = topic !== null && i >= deck.length;

  useEffect(() => {
    let active = true;
    loadAssessmentCatalog("test").then((catalog) => { if (active) setTests(catalog as Record<string, Test>); })
      .catch((error) => { if (active) setCatalogError((error as Error).message); });
    return () => { active = false; };
  }, []);

  function start(id: string) { if (!tests[id]) return; setTopic(id); setDeck(deal(id, tests)); setI(0); setSel(null); setScore(0); }
  function pick(n: number, e: React.MouseEvent<HTMLButtonElement>) {
    if (sel !== null) return;
    setSel(n);
    if (n === deck[i].ok) { setScore(score + 1); burst(e.currentTarget); }
  }
  function next() {
    if (i + 1 >= deck.length) saveResults([{ topic: topic as string, score, total: deck.length, date: new Date().toISOString().slice(0, 10) }, ...results]);
    setI(i + 1); setSel(null);
  }

  if (!topic) {
    return (
      <div className="max-w-3xl mx-auto grid gap-5">
        {catalogError && <p role="status" className="rounded-xl bg-amber-500/10 p-3 text-sm text-amber-700">{t("Р РЋР ВµРЎР‚Р Р†Р ВµРЎР‚Р В»РЎвЂ“Р С” Р С”Р В°РЎвЂљР В°Р В»Р С•Р С– Р В°РЎв‚¬РЎвЂ№Р В»Р СР В°Р Т‘РЎвЂ№, Р С”РЎвЂ“РЎР‚РЎвЂ“РЎРѓРЎвЂљРЎвЂ“РЎР‚РЎвЂ“Р В»Р С–Р ВµР Р… РЎвЂљР ВµРЎРѓРЎвЂљРЎвЂљР ВµРЎР‚ Р С”РЈВ©РЎР‚РЎРѓР ВµРЎвЂљРЎвЂ“Р В»Р Т‘РЎвЂ“.|Р СњР Вµ РЎС“Р Т‘Р В°Р В»Р С•РЎРѓРЎРЉ Р В·Р В°Р С–РЎР‚РЎС“Р В·Р С‘РЎвЂљРЎРЉ Р С”Р В°РЎвЂљР В°Р В»Р С•Р С–, Р С—Р С•Р С”Р В°Р В·Р В°Р Р…РЎвЂ№ Р Р†РЎРѓРЎвЂљРЎР‚Р С•Р ВµР Р…Р Р…РЎвЂ№Р Вµ РЎвЂљР ВµРЎРѓРЎвЂљРЎвЂ№.|Could not load the server catalog; built-in tests are shown.")}</p>}
        <div><h1 className="font-bold text-2xl">{t("Р СћР ВµРЎРѓРЎвЂљ РЎвЂљР В°Р С—РЎРѓРЎвЂ№РЎР‚РЎС“|Р СџРЎР‚Р С•Р в„–РЎвЂљР С‘ РЎвЂљР ВµРЎРѓРЎвЂљ|Take a test")}</h1><p className="text-sm text-mute mt-1">{t("РЈВРЎР‚ Р Т‘РўВ±РЎР‚РЎвЂ№РЎРѓ Р В¶Р В°РЎС“Р В°Р С— IT-Р СР В°Р СР В°Р Р… РЎРѓР С‘Р В»РЎС“РЎРЊРЎвЂљРЎвЂ“Р Р…РЎвЂ“РўР€ Р В±РЎвЂ“РЎР‚ Р В±РЈВ©Р В»РЎвЂ“Р С–РЎвЂ“Р Р… Р В±Р ВµРЎР‚Р ВµР Т‘РЎвЂ“.|Р С™Р В°Р В¶Р Т‘РЎвЂ№Р в„– Р Р†Р ВµРЎР‚Р Р…РЎвЂ№Р в„– Р С•РЎвЂљР Р†Р ВµРЎвЂљ Р Т‘Р С•Р В±Р В°Р Р†Р В»РЎРЏР ВµРЎвЂљ РЎвЂЎР В°РЎРѓРЎвЂљРЎРЉ РЎРѓР С‘Р В»РЎС“РЎРЊРЎвЂљР В° IT-РЎРѓР С—Р ВµРЎвЂ Р С‘Р В°Р В»Р С‘РЎРѓРЎвЂљР В°.|Each correct answer adds a part of the IT specialist silhouette.")}</p></div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {Object.keys(tests).map((id) => {
            const best = Math.max(0, ...results.filter((r) => r.topic === id).map((r) => Math.round((r.score / r.total) * 100)));
            return (<button key={id} onClick={() => start(id)} className="card p-5 text-left hover:bg-soft"><p className="font-bold text-lg">{t(tests[id].name)}</p><p className="text-sm text-mute">{tests[id].q.length} {t("РЎРѓРўВ±РЎР‚Р В°РўвЂє|Р Р†Р С•Р С—РЎР‚Р С•РЎРѓР С•Р Р†|questions")}{best > 0 ? " Р’В· " + t("РўР‡Р В·Р Т‘РЎвЂ“Р С”|Р В»РЎС“РЎвЂЎРЎв‚¬Р С‘Р в„–|best") + " " + best + "%" : ""}</p></button>);
          })}
        </div>
        {results.length > 0 && (
          <div className="card p-5"><h2 className="font-bold mb-3">{t("Р СљР ВµР Р…РЎвЂ“РўР€ Р Р…РЈв„ўРЎвЂљР С‘Р В¶Р ВµР В»Р ВµРЎР‚РЎвЂ“Р С|Р СљР С•Р С‘ РЎР‚Р ВµР В·РЎС“Р В»РЎРЉРЎвЂљР В°РЎвЂљРЎвЂ№|My results")}</h2>
            <div className="grid gap-2">{results.slice(0, 10).map((r, k) => { const p = Math.round((r.score / r.total) * 100); return (<div key={k} className="flex items-center justify-between text-sm"><span className="font-semibold">{t(tests[r.topic]?.name ?? r.topic)}</span><span className="text-mute">{r.date}</span><span className={"chip " + (p >= 75 ? "c-ok" : p >= 50 ? "c-w" : "c-b")}>{r.score}/{r.total}</span></div>); })}</div></div>
        )}
      </div>
    );
  }

  if (done) {
    const p = Math.round((score / deck.length) * 100);
    return (
      <div className="max-w-xl mx-auto card p-8 grid gap-4 justify-items-center text-center">
        <h1 className="font-bold text-2xl">{t(tests[topic].name)}: {t("Р Р…РЈв„ўРЎвЂљР С‘Р В¶Р Вµ|РЎР‚Р ВµР В·РЎС“Р В»РЎРЉРЎвЂљР В°РЎвЂљ|result")}</h1>
        <Silhouette progress={score / deck.length} />
        <p className="text-3xl font-bold text-brand">{score} / {deck.length} Р’В· {p}%</p>
        <p className="text-mute">{p === 100 ? t("Р РЋР С‘Р В»РЎС“РЎРЊРЎвЂљ РЎвЂљР С•Р В»РЎвЂ№РўвЂє Р В¶Р С‘Р Р…Р В°Р В»Р Т‘РЎвЂ№, РЎвЂљР В°Р СР В°РЎв‚¬Р В°!|Р РЋР С‘Р В»РЎС“РЎРЊРЎвЂљ РЎРѓР С•Р В±РЎР‚Р В°Р Р… Р С—Р С•Р В»Р Р…Р С•РЎРѓРЎвЂљРЎРЉРЎР‹, Р С•РЎвЂљР В»Р С‘РЎвЂЎР Р…Р С•!|Silhouette complete, great job!") : p >= 50 ? t("Р вЂ“Р В°Р СР В°Р Р… Р ВµР СР ВµРЎРѓ, РЎвЂљР С•Р В»РЎвЂ№РўвЂєРЎвЂљРЎвЂ№РЎР‚РЎС“ РўР‡РЎв‚¬РЎвЂ“Р Р… РўвЂєР В°Р в„–РЎвЂљР В°Р В»Р В°РўР€РЎвЂ№Р В·.|Р СњР ВµР С—Р В»Р С•РЎвЂ¦Р С•, Р С—Р С•Р Р†РЎвЂљР С•РЎР‚Р С‘РЎвЂљР Вµ, РЎвЂЎРЎвЂљР С•Р В±РЎвЂ№ РЎРѓР С•Р В±РЎР‚Р В°РЎвЂљРЎРЉ Р С—Р С•Р В»Р Р…Р С•РЎРѓРЎвЂљРЎРЉРЎР‹.|Not bad, retry to complete it.") : t("Р СћР В°РўвЂєРЎвЂ№РЎР‚РЎвЂ№Р С—РЎвЂљРЎвЂ№ РўвЂєР В°Р в„–РЎвЂљР В°Р В»Р В°Р С—, РўвЂєР В°Р в„–РЎвЂљР В° РЎвЂљР В°Р С—РЎРѓРЎвЂ№РЎР‚РЎвЂ№РўР€РЎвЂ№Р В·.|Р СџР С•Р Р†РЎвЂљР С•РЎР‚Р С‘РЎвЂљР Вµ РЎвЂљР ВµР СРЎС“ Р С‘ Р С—РЎР‚Р С•Р в„–Р Т‘Р С‘РЎвЂљР Вµ Р В·Р В°Р Р…Р С•Р Р†Р С•.|Review the topic and try again.")}</p>
        <Link href="/profile/study-plan" className="btn btn-s">{t("Р–РµРєРµ РѕТ›Сѓ Р¶РѕСЃРїР°СЂС‹|Р›РёС‡РЅС‹Р№ РїР»Р°РЅ РѕР±СѓС‡РµРЅРёСЏ|My study plan")}</Link>
        <div className="flex gap-2"><button className="btn btn-p" onClick={() => start(topic)}>{t("РўС™Р В°Р в„–РЎвЂљР В° РЎвЂљР В°Р С—РЎРѓРЎвЂ№РЎР‚РЎС“|Р СџРЎР‚Р С•Р в„–РЎвЂљР С‘ РЎРѓР Р…Р С•Р Р†Р В°|Retry")}</button><button className="btn btn-s" onClick={() => setTopic(null)}>{t("Р вЂР В°РЎРѓРўвЂєР В° РЎвЂљР ВµРЎРѓРЎвЂљ|Р вЂќРЎР‚РЎС“Р С–Р С•Р в„– РЎвЂљР ВµРЎРѓРЎвЂљ|Other test")}</button></div>
      </div>
    );
  }

  const q = deck[i];
  return (
    <div className="max-w-3xl mx-auto grid md:grid-cols-[1fr_200px] gap-5 items-start">
      <div className="card p-6 grid gap-5">
        <div><div className="flex justify-between text-sm text-mute"><span>{t(tests[topic].name)}</span><span>{i + 1} / {deck.length}</span></div>
          <div className="h-2 rounded-full bg-line overflow-hidden mt-2"><div className="h-full bg-brand" style={{ width: (i / deck.length) * 100 + "%", transition: "width .4s" }} /></div></div>
        <h1 className="font-bold text-xl">{t(q.q)}</h1>
        <div className="grid gap-2">
          {q.a.map((o, n) => {
            const style: React.CSSProperties | undefined = sel === null ? undefined : n === q.ok ? { borderColor: "#22c55e", background: "rgba(34,197,94,.18)" } : n === sel ? { borderColor: "#ef4444", background: "rgba(239,68,68,.15)" } : undefined;
            return <button key={n} disabled={sel !== null} onClick={(e) => pick(n, e)} className="btn btn-s justify-start text-left" style={style}>{t(o)}</button>;
          })}
        </div>
        {sel !== null && <button className="btn btn-p w-fit" onClick={next}>{i + 1 >= deck.length ? t("Р СњРЈв„ўРЎвЂљР С‘Р В¶Р ВµР Р…РЎвЂ“ Р С”РЈВ©РЎР‚РЎС“|Р СџР С•Р С”Р В°Р В·Р В°РЎвЂљРЎРЉ РЎР‚Р ВµР В·РЎС“Р В»РЎРЉРЎвЂљР В°РЎвЂљ|See result") : t("Р С™Р ВµР В»Р ВµРЎРѓРЎвЂ“|Р вЂќР В°Р В»Р ВµР Вµ|Next")}</button>}
      </div>
      <div className="card p-4 grid gap-2 justify-items-center">
        <Silhouette progress={score / deck.length} />
        <p className="text-sm text-mute">{t("Р вЂќРўВ±РЎР‚РЎвЂ№РЎРѓ Р В¶Р В°РЎС“Р В°Р С—|Р вЂ™Р ВµРЎР‚Р Р…РЎвЂ№РЎвЂ¦|Correct")}: {score}</p>
      </div>
    </div>
  );
}
