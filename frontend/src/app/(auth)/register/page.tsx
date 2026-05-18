"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowRight, Loader2, Minus, Square, X } from "lucide-react";
import { Logo } from "@/components/layout/logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/contexts/auth-context";
import { isElectron, electronWindow } from "@/lib/electron";

/* ─── shared form ─── */
function RegisterForm({ onSubmit, fields, setters, error, loading, dark }: any) {
  const { name, tenantName, email, password } = fields;
  const { setName, setTenantName, setEmail, setPassword } = setters;

  const labelClass = dark ? "text-[11px] font-semibold text-white/50" : "text-xs font-semibold text-lx-fg";
  const inputClass = dark
    ? "bg-white/5 border-white/10 text-white placeholder:text-white/20 focus:border-indigo-500 focus:ring-indigo-500/20"
    : "";

  return (
    <form onSubmit={onSubmit} className="space-y-3.5">
      {[
        { id: "name",     label: "Nome Completo",    value: name,       setter: setName,       placeholder: "Dra. Ana Carvalho",        type: "text"     },
        { id: "tenant",   label: "Nome da Empresa",  value: tenantName, setter: setTenantName, placeholder: "Carvalho & Associados",    type: "text"     },
        { id: "email",    label: "E-mail",            value: email,      setter: setEmail,      placeholder: "counsel@empresa.com",      type: "email"    },
        { id: "password", label: "Senha",             value: password,   setter: setPassword,   placeholder: "••••••••••••",             type: "password" },
      ].map((f) => (
        <div key={f.id} className="space-y-1.5">
          <label className={labelClass}>{f.label}</label>
          <Input id={f.id} type={f.type} required value={f.value}
            onChange={(e) => f.setter(e.target.value)}
            placeholder={f.placeholder} className={inputClass} />
        </div>
      ))}

      {error && (
        <div className={`text-xs rounded-lg px-3 py-2.5 ${dark ? "bg-red-500/10 border border-red-500/20 text-red-400" : "bg-red-50 border border-red-200 text-red-700"}`}>
          {error}
        </div>
      )}
      <Button type="submit" className="w-full gap-2 h-10 mt-1" disabled={loading}>
        {loading ? <Loader2 size={14} className="animate-spin" /> : <><span>Criar Workspace</span><ArrowRight size={13} /></>}
      </Button>
    </form>
  );
}

/* ─── web version ─── */
function WebRegister(props: any) {
  return (
    <div className="min-h-screen flex">
      <div className="hidden lg:flex auth-brand-panel w-[45%] flex-col justify-between p-12">
        <Logo dark />
        <div className="space-y-4">
          <div className="inline-flex items-center gap-2 bg-indigo-500/10 border border-indigo-500/20 rounded-full px-3 py-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            <span className="text-[11px] font-semibold text-indigo-300 tracking-wide">Plataforma em produção · 100% funcional</span>
          </div>
          <h2 className="font-display font-bold text-3xl text-white leading-tight tracking-tight">
            Crie seu workspace<br />
            <span className="text-indigo-300">em menos de 2 minutos.</span>
          </h2>
          <p className="text-sm text-white/40 leading-relaxed max-w-xs">
            Provisionamos seu ambiente isolado, sua organização e seu usuário administrador automaticamente.
          </p>
          <div className="grid grid-cols-3 gap-4 pt-6">
            {[{ value: "+20h", label: "Economizadas/mês" }, { value: "99.1%", label: "Taxa de ancoragem" }, { value: "SOC 2", label: "Certificação" }].map((s) => (
              <div key={s.label} className="bg-white/4 border border-white/6 rounded-xl p-3 text-center">
                <span className="block font-display font-bold text-white text-lg">{s.value}</span>
                <span className="block text-[10px] text-white/30 mt-0.5 uppercase tracking-wider">{s.label}</span>
              </div>
            ))}
          </div>
        </div>
        <p className="text-[11px] text-white/20">© 2026 Lexio Legal Systems Inc. Todos os direitos reservados.</p>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center bg-lx-bg px-8">
        <div className="w-full max-w-sm space-y-7">
          <div className="lg:hidden mb-6 flex justify-center"><Logo /></div>
          <div>
            <h1 className="font-display font-bold text-2xl text-lx-fg tracking-tight">Criar novo workspace</h1>
            <p className="text-xs text-lx-fg-muted mt-1">Preencha os dados para provisionar seu ambiente jurídico seguro.</p>
          </div>
          <RegisterForm {...props} />
          <p className="pt-1 text-xs text-lx-fg-muted text-center">
            Já possui uma conta?{" "}
            <Link href="/login" className="text-indigo-600 font-bold hover:text-indigo-700 transition">Fazer login</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

/* ─── desktop version ─── */
function DesktopRegister(props: any) {
  return (
    <div className="flex flex-col h-screen bg-[#0E0C09] overflow-hidden">
      {/* Titlebar */}
      <div className="h-9 flex items-center justify-between px-4 shrink-0 border-b border-white/5"
        style={{ WebkitAppRegion: "drag" } as React.CSSProperties}>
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

      {/* Scrollable card */}
      <div className="flex-1 overflow-y-auto flex items-center justify-center px-6 py-8">
        <div className="w-full max-w-[360px]">
          <div className="flex justify-center mb-7"><Logo dark /></div>

          <div className="bg-[#171410] border border-white/8 rounded-2xl p-7 space-y-5">
            <div>
              <h1 className="font-display font-bold text-lg text-white tracking-tight">Criar workspace</h1>
              <p className="text-[11px] text-white/35 mt-0.5">Configure seu ambiente jurídico local</p>
            </div>
            <RegisterForm {...props} dark />
            <p className="text-[11px] text-white/30 text-center pt-1">
              Já tem conta?{" "}
              <Link href="/login" className="text-indigo-400 font-semibold hover:text-indigo-300 transition">Fazer login</Link>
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

/* ─── page ─── */
export default function RegisterPage() {
  const { register } = useAuth();
  const [name, setName]             = useState("");
  const [tenantName, setTenantName] = useState("");
  const [email, setEmail]           = useState("");
  const [password, setPassword]     = useState("");
  const [error, setError]           = useState("");
  const [loading, setLoading]       = useState(false);
  const [inElectron, setInElectron] = useState(false);

  useEffect(() => { setInElectron(isElectron()); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await register(email, password, name, tenantName);
    } catch (err: any) {
      setError(err.detail || "Erro ao criar conta. Verifique os dados e tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  const props = {
    onSubmit: handleSubmit,
    fields:   { name, tenantName, email, password },
    setters:  { setName, setTenantName, setEmail, setPassword },
    error,
    loading,
  };

  return inElectron ? <DesktopRegister {...props} /> : <WebRegister {...props} />;
}
