"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowRight, Loader2, Scale, ShieldCheck, Sparkles, Minus, Square, X } from "lucide-react";
import { Logo } from "@/components/layout/logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/contexts/auth-context";
import { isElectron, electronWindow } from "@/lib/electron";

/* ─── web version (split-screen) ─── */
const WEB_FEATURES = [
  { icon: Sparkles,    title: "Agentes LangGraph Multicamada",    desc: "Orquestração de RAG híbrido, auditoria de playbook e verificação anti-alucinação em sequência." },
  { icon: ShieldCheck, title: "Isolamento Multitenant Rígido",    desc: "Seus dados jamais se misturam com outros clientes. Cada tenant opera em contexto criptografado independente." },
  { icon: Scale,       title: "Playbooks Institucionais",          desc: "Defina as diretrizes contratuais da sua empresa e o Lexio audita cada cláusula automaticamente." },
];

function WebLogin({ onSubmit, email, setEmail, password, setPassword, error, loading }: any) {
  return (
    <div className="min-h-screen flex">
      <div className="hidden lg:flex auth-brand-panel w-[45%] flex-col justify-between p-12">
        <Logo dark />
        <div className="space-y-10">
          <div className="space-y-3">
            <h2 className="font-display font-bold text-3xl text-white leading-tight tracking-tight">
              Inteligência Jurídica<br />
              <span className="text-indigo-300">ao alcance do seu time.</span>
            </h2>
            <p className="text-sm text-white/45 leading-relaxed max-w-xs">
              Análise de contratos, busca semântica e revisão de playbooks — orquestrado por agentes de IA de última geração.
            </p>
          </div>
          <div className="space-y-4">
            {WEB_FEATURES.map((f) => (
              <div key={f.title} className="flex gap-4 items-start">
                <div className="w-8 h-8 rounded-lg bg-indigo-500/15 border border-indigo-500/20 flex items-center justify-center shrink-0 mt-0.5">
                  <f.icon size={15} className="text-indigo-400" />
                </div>
                <div>
                  <p className="text-xs font-bold text-white/75 mb-0.5">{f.title}</p>
                  <p className="text-[11px] text-white/35 leading-relaxed">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
        <p className="text-[11px] text-white/20">© 2026 Lexio Legal Systems Inc. SOC 2 Type II · ISO 27001</p>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center bg-lx-bg px-8">
        <div className="w-full max-w-sm space-y-8">
          <div className="lg:hidden mb-8 flex justify-center"><Logo /></div>
          <div>
            <h1 className="font-display font-bold text-2xl text-lx-fg tracking-tight">Entrar na plataforma</h1>
            <p className="text-xs text-lx-fg-muted mt-1">Acesse seu workspace jurídico com suas credenciais corporativas.</p>
          </div>
          <LoginForm onSubmit={onSubmit} email={email} setEmail={setEmail} password={password} setPassword={setPassword} error={error} loading={loading} />
          <p className="text-xs text-lx-fg-muted text-center pt-2">
            Novo no Lexio?{" "}
            <Link href="/register" className="text-indigo-600 font-bold hover:text-indigo-700 transition">Criar conta gratuita</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

/* ─── desktop version (compact centered card) ─── */
function DesktopLogin({ onSubmit, email, setEmail, password, setPassword, error, loading }: any) {
  return (
    <div className="flex flex-col h-screen bg-[#0E0C09] overflow-hidden">
      {/* Custom titlebar */}
      <div
        className="h-9 flex items-center justify-between px-4 shrink-0 border-b border-white/5"
        style={{ WebkitAppRegion: "drag" } as React.CSSProperties}
      >
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-indigo-600 flex items-center justify-center">
            <svg viewBox="0 0 24 24" fill="none" width="10" height="10">
              <path d="M5 4h2v12h8v2H5V4z" fill="white" fillOpacity="0.9" />
              <path d="M14 8l4 4-4 4" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.6" />
            </svg>
          </div>
          <span className="text-[11px] font-bold text-white/50">Lexio</span>
        </div>
        <div className="flex items-center h-full" style={{ WebkitAppRegion: "no-drag" } as React.CSSProperties}>
          <button onClick={electronWindow.minimize} className="w-10 h-full flex items-center justify-center text-white/30 hover:text-white/70 hover:bg-white/8 transition-colors"><Minus size={10} /></button>
          <button onClick={electronWindow.maximize} className="w-10 h-full flex items-center justify-center text-white/30 hover:text-white/70 hover:bg-white/8 transition-colors"><Square size={10} /></button>
          <button onClick={electronWindow.close}    className="w-10 h-full flex items-center justify-center text-white/30 hover:text-white hover:bg-red-600 transition-colors"><X size={10} /></button>
        </div>
      </div>

      {/* Centered card */}
      <div className="flex-1 flex items-center justify-center px-6">
        <div className="w-full max-w-[360px]">
          {/* Logo */}
          <div className="flex justify-center mb-8">
            <Logo dark />
          </div>

          {/* Card */}
          <div className="bg-[#171410] border border-white/8 rounded-2xl p-7 space-y-5">
            <div>
              <h1 className="font-display font-bold text-lg text-white tracking-tight">Entrar</h1>
              <p className="text-[11px] text-white/35 mt-0.5">Acesse seu workspace jurídico</p>
            </div>

            <LoginForm
              onSubmit={onSubmit}
              email={email} setEmail={setEmail}
              password={password} setPassword={setPassword}
              error={error} loading={loading}
              dark
            />

            <p className="text-[11px] text-white/30 text-center pt-1">
              Novo no Lexio?{" "}
              <Link href="/register" className="text-indigo-400 font-semibold hover:text-indigo-300 transition">Criar conta</Link>
            </p>
          </div>

          <p className="text-center text-[10px] text-white/15 mt-6">
            Lexio Desktop · v1.0.0 · Todos os dados são locais
          </p>
        </div>
      </div>
    </div>
  );
}

/* ─── shared form ─── */
function LoginForm({ onSubmit, email, setEmail, password, setPassword, error, loading, dark }: any) {
  const labelClass  = dark ? "text-[11px] font-semibold text-white/50" : "text-xs font-semibold text-lx-fg";
  const inputClass  = dark
    ? "bg-white/5 border-white/10 text-white placeholder:text-white/20 focus:border-indigo-500 focus:ring-indigo-500/20"
    : "";

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="space-y-1.5">
        <label className={labelClass}>E-mail</label>
        <Input type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
          placeholder="counsel@empresa.com" className={inputClass} />
      </div>
      <div className="space-y-1.5">
        <label className={labelClass}>Senha</label>
        <Input type="password" required value={password} onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••••••" className={inputClass} />
      </div>
      {error && (
        <div className={`text-xs rounded-lg px-3 py-2.5 ${dark ? "bg-red-500/10 border border-red-500/20 text-red-400" : "bg-red-50 border border-red-200 text-red-700"}`}>
          {error}
        </div>
      )}
      <Button type="submit" className="w-full gap-2 h-10" disabled={loading}>
        {loading ? <Loader2 size={14} className="animate-spin" /> : <><span>Acessar</span><ArrowRight size={13} /></>}
      </Button>
    </form>
  );
}

/* ─── page ─── */
export default function LoginPage() {
  const { login } = useAuth();
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [error, setError]       = useState("");
  const [loading, setLoading]   = useState(false);
  const [inElectron, setInElectron] = useState(false);

  useEffect(() => { setInElectron(isElectron()); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(email, password);
    } catch (err: any) {
      setError(err.detail || "Credenciais inválidas. Verifique e tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  const props = { onSubmit: handleSubmit, email, setEmail, password, setPassword, error, loading };

  return inElectron ? <DesktopLogin {...props} /> : <WebLogin {...props} />;
}
