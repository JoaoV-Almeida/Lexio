"use client";

import Link from "next/link";
import {
  ArrowRight,
  Scale,
  Shield,
  Clock,
  TrendingDown,
  CheckCircle,
  Lock,
  Server,
  FileText,
  MessageSquare,
  Database,
  Zap,
  Users,
  AlertTriangle,
  BarChart3,
  Globe,
  ChevronRight,
  Download,
  Monitor,
  Cpu,
  WifiOff,
} from "lucide-react";
import { Logo } from "@/components/layout/logo";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/* ─────────────────────────── data ─────────────────────────── */

const NAV_LINKS = [
  { label: "Produto",    href: "#produto" },
  { label: "Segurança",  href: "#seguranca" },
  { label: "Download",   href: "#download" },
];

const PAIN_POINTS = [
  {
    icon: Clock,
    color: "text-amber-600",
    bg: "bg-amber-50",
    border: "border-amber-100",
    stat: "+40h/mês",
    title: "Revisão manual desperdiça semanas",
    desc: "Contratos de 80+ páginas são analisados por advogados sêniors linha a linha. Horas de trabalho de alto custo gastas em tarefas repetitivas.",
  },
  {
    icon: AlertTriangle,
    color: "text-red-600",
    bg: "bg-red-50",
    border: "border-red-100",
    stat: "1 em 3",
    title: "Cláusulas de risco passam despercebidas",
    desc: "Pesquisas setoriais indicam que até 30% dos contratos revisados manualmente contêm ao menos um desvio crítico do playbook institucional.",
  },
  {
    icon: TrendingDown,
    color: "text-purple-600",
    bg: "bg-purple-50",
    border: "border-purple-100",
    stat: "Inconsistência",
    title: "Análises variam por advogado",
    desc: "Sem padrão centralizado, cada sócio aplica critérios diferentes. Clientes recebem recomendações inconsistentes para contratos similares.",
  },
];

const PRODUCT_FEATURES = [
  {
    id: "assistente",
    tag: "Assistente Jurídico",
    headline: "Pergunte sobre qualquer contrato. Obtenha respostas precisas e ancoradas.",
    body: "O assistente cita o trecho exato do documento em cada resposta. Zero alucinação — nosso auditor anti-hallucination verifica automaticamente a âncora de cada afirmação antes de exibir ao usuário.",
    bullets: [
      "Responde em linguagem natural com base nos seus documentos",
      "Cita parágrafo e página de cada afirmação",
      "Suporta contexto simultâneo de múltiplos contratos",
      "Templates jurídicos pré-prontos para STJ, STF, LGPD e mais",
    ],
    mockup: "chat",
  },
  {
    id: "vault",
    tag: "Vault de Documentos",
    headline: "Um repositório seguro, pesquisável e indexado para toda a banca.",
    body: "Carregue PDFs, DOCX e planilhas. O Lexio processa, indexa semanticamente e mantém controle de versão. Encontre qualquer cláusula em segundos com busca híbrida vetorial + texto.",
    bullets: [
      "Indexação automática em <60 segundos",
      "Busca semântica em todo o acervo",
      "Controle de acesso por usuário e projeto",
      "Suporte a PDF, DOCX, XLSX, TXT",
    ],
    mockup: "vault",
  },
  {
    id: "clausulas",
    tag: "Revisão de Cláusulas",
    headline: "Playbook institucional aplicado em escala, em segundos.",
    body: "Configure uma vez as cláusulas obrigatórias e limites do seu playbook. O Lexio audita cada contrato automaticamente e entrega uma tabela de risco com sugestões de negociação para cada desvio.",
    bullets: [
      "Detecção de desvios por nível de risco (Crítico / Médio / Baixo)",
      "Sugestões de negociação geradas automaticamente",
      "Rastreamento de quem revisou e aprovou",
      "Exportação para Excel e Word",
    ],
    mockup: "review",
  },
];

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Carregue seus documentos",
    desc: "Suba contratos, atas, pareceres e toda a base documental do projeto no Vault. A indexação é automática.",
  },
  {
    step: "02",
    title: "Configure seu Playbook",
    desc: "Defina as cláusulas obrigatórias e os limites de risco do seu escritório. Feito uma vez, aplicado em todos os projetos.",
  },
  {
    step: "03",
    title: "Receba análises instantâneas",
    desc: "Pergunte ao assistente, revise cláusulas ou rode due diligence completa. Resultados em segundos, não em dias.",
  },
];

const SECURITY_ITEMS = [
  {
    icon: Lock,
    title: "Criptografia AES-256",
    desc: "Todos os documentos são criptografados em repouso e em trânsito com AES-256. Nenhum dado trafega sem TLS 1.3.",
  },
  {
    icon: Server,
    title: "Isolamento Multi-Tenant",
    desc: "Cada banca opera em contexto de dados completamente isolado. Nenhuma consulta pode cruzar fronteiras de tenant.",
  },
  {
    icon: Shield,
    title: "SOC 2 Type II",
    desc: "Auditado por terceiros independentes. Controles de segurança, disponibilidade, integridade e confidencialidade certificados.",
  },
  {
    icon: Globe,
    title: "Conformidade LGPD",
    desc: "Base legal documentada para cada tratamento. DPO designado. Dados residem em servidores no Brasil (São Paulo).",
  },
  {
    icon: Users,
    title: "RBAC Granular",
    desc: "Controle de acesso por função: Sócio, Associado, Revisor. Cada usuário acessa apenas o que seu papel permite.",
  },
  {
    icon: BarChart3,
    title: "Logs de Auditoria",
    desc: "Todo acesso, consulta e alteração é registrado com timestamp imutável. Trilha de auditoria completa para compliance.",
  },
];

const STATS = [
  { value: "+40h",  label: "Economizadas por advogado/mês" },
  { value: "99.1%", label: "Taxa de ancoragem documental" },
  { value: "<3s",   label: "Tempo médio de resposta" },
  { value: "SOC 2", label: "Certificação de segurança" },
];

/* ─────────────────────── mock UI components ─────────────────────── */

function ChatMockup() {
  return (
    <div className="bg-white rounded-2xl border border-lx-border shadow-lg overflow-hidden text-left">
      <div className="bg-lx-bg border-b border-lx-border px-4 py-3 flex items-center gap-2">
        <div className="w-2 h-2 rounded-full bg-red-300" />
        <div className="w-2 h-2 rounded-full bg-amber-300" />
        <div className="w-2 h-2 rounded-full bg-emerald-300" />
        <span className="ml-2 text-[10px] text-lx-fg-subtle font-mono">Revisão — Contrato de Distribuição.pdf</span>
      </div>
      <div className="p-4 space-y-3">
        <div className="flex justify-end">
          <div className="bg-lx-indigo text-white text-[11px] rounded-2xl rounded-tr-sm px-3 py-2 max-w-[70%]">
            Existe cláusula de exclusividade neste contrato? Qual o prazo?
          </div>
        </div>
        <div className="flex gap-2">
          <div className="w-6 h-6 rounded-full bg-indigo-100 flex items-center justify-center shrink-0 mt-0.5">
            <Scale size={10} className="text-indigo-600" />
          </div>
          <div className="bg-lx-bg border border-lx-border text-[11px] rounded-2xl rounded-tl-sm px-3 py-2 max-w-[80%] text-lx-fg">
            <p>Sim. A <span className="font-bold text-indigo-700">Cláusula 4.2</span> estabelece exclusividade territorial por <span className="font-bold">24 meses</span>, com renovação automática salvo notificação com 90 dias de antecedência.</p>
            <p className="mt-1.5 text-[10px] text-lx-fg-subtle flex items-center gap-1">
              <FileText size={8} />
              Fonte: §4.2, página 7
            </p>
          </div>
        </div>
        <div className="flex justify-end">
          <div className="bg-lx-indigo text-white text-[11px] rounded-2xl rounded-tr-sm px-3 py-2 max-w-[70%]">
            Isso está dentro do nosso playbook?
          </div>
        </div>
        <div className="flex gap-2">
          <div className="w-6 h-6 rounded-full bg-indigo-100 flex items-center justify-center shrink-0 mt-0.5">
            <Scale size={10} className="text-indigo-600" />
          </div>
          <div className="bg-amber-50 border border-amber-200 text-[11px] rounded-2xl rounded-tl-sm px-3 py-2 max-w-[80%]">
            <p className="text-amber-800">⚠ <span className="font-bold">Desvio médio detectado.</span> Seu playbook permite exclusividade máxima de 12 meses. Recomendo negociar redução ou incluir cláusula de rescisão antecipada.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function VaultMockup() {
  const docs = [
    { name: "Contrato de Distribuição v3.pdf", size: "2.4 MB", status: "Indexado", chunks: 142 },
    { name: "NDA — Parceiro Estratégico.docx", size: "340 KB", status: "Indexado", chunks: 28 },
    { name: "Ata AGO 2024.pdf",                size: "1.1 MB", status: "Indexado", chunks: 67 },
    { name: "Due Diligence Report — Draft.pdf", size: "5.8 MB", status: "Processando...", chunks: 0 },
  ];
  return (
    <div className="bg-white rounded-2xl border border-lx-border shadow-lg overflow-hidden text-left">
      <div className="bg-lx-bg border-b border-lx-border px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Database size={13} className="text-lx-fg-muted" />
          <span className="text-[11px] font-bold text-lx-fg">Vault — Aquisição XYZ Ltda</span>
        </div>
        <span className="text-[10px] bg-indigo-50 text-indigo-700 border border-indigo-100 px-2 py-0.5 rounded-full font-semibold">4 documentos</span>
      </div>
      <div className="divide-y divide-lx-border">
        {docs.map((doc) => (
          <div key={doc.name} className="px-4 py-3 flex items-center gap-3">
            <div className="w-7 h-7 rounded-lg bg-lx-bg border border-lx-border flex items-center justify-center shrink-0">
              <FileText size={12} className="text-lx-fg-muted" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[11px] font-semibold text-lx-fg truncate">{doc.name}</p>
              <p className="text-[10px] text-lx-fg-subtle">{doc.size}</p>
            </div>
            <div className="text-right shrink-0">
              <p className={cn(
                "text-[10px] font-bold",
                doc.status === "Indexado" ? "text-emerald-600" : "text-amber-500"
              )}>{doc.status}</p>
              {doc.chunks > 0 && (
                <p className="text-[9px] text-lx-fg-subtle">{doc.chunks} chunks</p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ReviewMockup() {
  const rows = [
    { type: "Limitação de Responsabilidade", risk: "Alto", status: false, action: "Incluir cap de 12x mensalidade" },
    { type: "Cláusula de Confidencialidade", risk: "Baixo", status: true,  action: "Conforme" },
    { type: "Foro de Eleição",               risk: "Médio", status: false, action: "Negociar para SP Capital" },
  ];
  const riskColor: Record<string, string> = {
    "Alto":  "bg-red-50 text-red-700 border-red-200",
    "Médio": "bg-amber-50 text-amber-700 border-amber-200",
    "Baixo": "bg-emerald-50 text-emerald-700 border-emerald-200",
  };
  return (
    <div className="bg-white rounded-2xl border border-lx-border shadow-lg overflow-hidden text-left">
      <div className="bg-lx-bg border-b border-lx-border px-4 py-3 flex items-center gap-2">
        <Scale size={13} className="text-lx-fg-muted" />
        <span className="text-[11px] font-bold text-lx-fg">Revisão de Cláusulas — Playbook Aplicado</span>
      </div>
      <table className="w-full text-left">
        <thead>
          <tr className="border-b border-lx-border bg-lx-bg">
            <th className="px-4 py-2 text-[9px] font-bold text-lx-fg-subtle uppercase tracking-wider">Cláusula</th>
            <th className="px-3 py-2 text-[9px] font-bold text-lx-fg-subtle uppercase tracking-wider">Risco</th>
            <th className="px-3 py-2 text-[9px] font-bold text-lx-fg-subtle uppercase tracking-wider">Status</th>
            <th className="px-3 py-2 text-[9px] font-bold text-lx-fg-subtle uppercase tracking-wider">Ação</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-lx-border">
          {rows.map((row) => (
            <tr key={row.type} className="hover:bg-lx-bg/50 transition">
              <td className="px-4 py-2.5 text-[11px] font-semibold text-lx-fg">{row.type}</td>
              <td className="px-3 py-2.5">
                <span className={cn("text-[9px] font-bold px-2 py-0.5 rounded-full border", riskColor[row.risk])}>
                  {row.risk}
                </span>
              </td>
              <td className="px-3 py-2.5">
                {row.status ? (
                  <span className="text-emerald-600 flex items-center gap-1 text-[10px] font-bold"><CheckCircle size={10} /> Conforme</span>
                ) : (
                  <span className="text-red-500 flex items-center gap-1 text-[10px] font-bold"><AlertTriangle size={10} /> Desvio</span>
                )}
              </td>
              <td className="px-3 py-2.5 text-[10px] text-lx-fg-muted">{row.action}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ─────────────────────────── page ─────────────────────────── */

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-lx-bg flex flex-col select-none overflow-x-hidden">

      {/* ── Nav ── */}
      <header className="px-8 py-4 flex items-center justify-between border-b border-lx-border bg-lx-bg/90 backdrop-blur-md sticky top-0 z-50">
        <Logo />
        <nav className="hidden md:flex items-center gap-8">
          {NAV_LINKS.map((l) => (
            <a key={l.href} href={l.href} className="text-xs font-semibold text-lx-fg-muted hover:text-lx-fg transition">
              {l.label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Link href="/login">
            <Button variant="outline" size="sm" className="hidden md:flex">
              Entrar
            </Button>
          </Link>
          <Link href="/register">
            <Button size="sm" className="gap-1.5">
              Começar grátis <ArrowRight size={12} />
            </Button>
          </Link>
        </div>
      </header>

      <main className="flex-1">

        {/* ── Hero ── */}
        <section className="relative max-w-6xl mx-auto w-full px-6 pt-24 pb-20 text-center overflow-hidden">
          {/* background glow */}
          <div className="absolute inset-0 -z-10 pointer-events-none">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[400px] bg-indigo-100/60 rounded-full blur-[100px] opacity-60" />
          </div>

          <div className="inline-flex items-center gap-2 bg-white border border-lx-border text-lx-fg-muted px-3.5 py-1.5 rounded-full text-[11px] font-semibold mb-6 shadow-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Novo · Due Diligence em lote com IA agêntica
          </div>

          <h1 className="font-display font-extrabold text-5xl md:text-[62px] text-lx-fg leading-[1.08] tracking-tight mb-6">
            Sua banca jurídica,<br />
            <span className="gradient-text">operando em outra escala.</span>
          </h1>

          <p className="text-lx-fg-muted text-lg leading-relaxed max-w-2xl mx-auto mb-10">
            O Lexio analisa contratos, detecta riscos e pesquisa jurisprudência em segundos — com a precisão do seu melhor advogado e a velocidade que o mercado exige.
          </p>

          <div className="flex items-center justify-center gap-3 flex-wrap">
            <Link href="/register">
              <Button size="lg" className="gap-2 h-12 px-8 text-sm font-semibold shadow-lg shadow-indigo-200">
                Criar conta gratuita <ArrowRight size={14} />
              </Button>
            </Link>
            <Link href="/login">
              <Button variant="outline" size="lg" className="h-12 px-8 text-sm font-semibold">
                Acessar workspace
              </Button>
            </Link>
          </div>

          {/* Stats bar */}
          <div className="flex items-center justify-center gap-12 mt-16 pt-10 border-t border-lx-border flex-wrap">
            {STATS.map((s) => (
              <div key={s.label} className="text-center">
                <span className="block font-display font-bold text-lx-fg text-3xl tracking-tight">{s.value}</span>
                <span className="block text-[11px] text-lx-fg-subtle uppercase font-semibold tracking-wider mt-1">{s.label}</span>
              </div>
            ))}
          </div>
        </section>

        {/* ── Pain points ── */}
        <section id="por-que" className="bg-lx-fg py-20">
          <div className="max-w-6xl mx-auto px-6">
            <div className="text-center mb-12">
              <p className="text-[11px] font-bold text-white/30 uppercase tracking-[0.15em] mb-3">O problema</p>
              <h2 className="font-display font-bold text-3xl md:text-4xl text-white tracking-tight leading-tight">
                A advocacia corporativa moderna<br />não pode depender de processos manuais.
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {PAIN_POINTS.map((p) => (
                <div key={p.title} className="bg-white/5 border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition-all">
                  <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center mb-5", p.bg, "border", p.border)}>
                    <p.icon size={18} className={p.color} />
                  </div>
                  <div className="font-display font-bold text-2xl text-white mb-2">{p.stat}</div>
                  <h3 className="font-bold text-sm text-white/90 mb-2">{p.title}</h3>
                  <p className="text-xs text-white/45 leading-relaxed">{p.desc}</p>
                </div>
              ))}
            </div>

            <div className="mt-10 text-center">
              <Link href="/register">
                <Button size="lg" className="gap-2 h-12 px-8 text-sm">
                  Ver como o Lexio resolve isso <ChevronRight size={14} />
                </Button>
              </Link>
            </div>
          </div>
        </section>

        {/* ── Product features ── */}
        <section id="produto" className="py-24">
          <div className="max-w-6xl mx-auto px-6">
            <div className="text-center mb-16">
              <p className="text-[11px] font-bold text-lx-fg-subtle uppercase tracking-[0.15em] mb-3">O produto</p>
              <h2 className="font-display font-bold text-3xl md:text-4xl text-lx-fg tracking-tight">
                Tudo que sua banca precisa,<br />em uma plataforma.
              </h2>
            </div>

            <div className="space-y-24">
              {PRODUCT_FEATURES.map((feat, i) => (
                <div
                  key={feat.id}
                  className={cn(
                    "grid grid-cols-1 md:grid-cols-2 gap-12 items-center",
                    i % 2 === 1 && "md:[&>*:first-child]:order-2"
                  )}
                >
                  {/* Text side */}
                  <div>
                    <span className="inline-block text-[10px] font-bold text-lx-indigo bg-lx-indigo-subtle border border-indigo-200 px-3 py-1 rounded-full uppercase tracking-wider mb-5">
                      {feat.tag}
                    </span>
                    <h3 className="font-display font-bold text-2xl text-lx-fg leading-snug mb-4 tracking-tight">
                      {feat.headline}
                    </h3>
                    <p className="text-sm text-lx-fg-muted leading-relaxed mb-6">
                      {feat.body}
                    </p>
                    <ul className="space-y-2.5">
                      {feat.bullets.map((b) => (
                        <li key={b} className="flex items-start gap-2.5 text-sm text-lx-fg-muted">
                          <CheckCircle size={14} className="text-lx-indigo shrink-0 mt-0.5" />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                    <Link href="/register" className="inline-flex items-center gap-1.5 mt-8 text-xs font-semibold text-lx-indigo hover:text-indigo-700 transition">
                      Explorar {feat.tag} <ArrowRight size={11} />
                    </Link>
                  </div>

                  {/* Mockup side */}
                  <div className="relative">
                    <div className="absolute -inset-4 bg-gradient-to-br from-indigo-50 to-lx-bg rounded-3xl -z-10" />
                    {feat.mockup === "chat"   && <ChatMockup />}
                    {feat.mockup === "vault"  && <VaultMockup />}
                    {feat.mockup === "review" && <ReviewMockup />}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── How it works ── */}
        <section className="bg-lx-bg-subtle border-y border-lx-border py-20">
          <div className="max-w-5xl mx-auto px-6">
            <div className="text-center mb-12">
              <p className="text-[11px] font-bold text-lx-fg-subtle uppercase tracking-[0.15em] mb-3">Como funciona</p>
              <h2 className="font-display font-bold text-3xl text-lx-fg tracking-tight">
                Do upload à análise em 3 passos.
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {HOW_IT_WORKS.map((step) => (
                <div key={step.step} className="bg-white border border-lx-border rounded-2xl p-7 relative overflow-hidden">
                  <div className="absolute top-5 right-5 font-display font-black text-5xl text-lx-bg-subtle leading-none select-none">
                    {step.step}
                  </div>
                  <div className="relative">
                    <p className="font-display font-bold text-sm text-lx-fg mb-2">{step.title}</p>
                    <p className="text-xs text-lx-fg-muted leading-relaxed">{step.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Security section ── */}
        <section id="seguranca" className="py-24">
          <div className="max-w-6xl mx-auto px-6">
            <div className="grid md:grid-cols-2 gap-16 items-center">
              {/* Left — headline */}
              <div>
                <p className="text-[11px] font-bold text-lx-fg-subtle uppercase tracking-[0.15em] mb-4">Segurança</p>
                <h2 className="font-display font-bold text-3xl md:text-4xl text-lx-fg tracking-tight leading-tight mb-6">
                  Construído para a <br />
                  <span className="gradient-text">confidencialidade jurídica.</span>
                </h2>
                <p className="text-sm text-lx-fg-muted leading-relaxed mb-8">
                  Documentos jurídicos são ativos estratégicos. O Lexio foi projetado desde o início com segurança enterprise — não como um complemento de última hora.
                </p>
                <div className="space-y-4">
                  {[
                    "Dados nunca usados para treinar modelos de IA",
                    "Arquitetura zero-trust com autenticação por token rotativo",
                    "Residência de dados no Brasil (AWS São Paulo)",
                    "Auditoria contínua por empresa independente",
                  ].map((item) => (
                    <div key={item} className="flex items-center gap-3 text-sm text-lx-fg-muted">
                      <div className="w-5 h-5 rounded-full bg-indigo-50 border border-indigo-100 flex items-center justify-center shrink-0">
                        <CheckCircle size={11} className="text-lx-indigo" />
                      </div>
                      {item}
                    </div>
                  ))}
                </div>
                <div className="mt-10 flex items-center gap-4">
                  <div className="px-4 py-2.5 bg-white border border-lx-border rounded-xl text-center">
                    <p className="font-display font-bold text-sm text-lx-fg">SOC 2</p>
                    <p className="text-[9px] text-lx-fg-subtle font-medium">Type II</p>
                  </div>
                  <div className="px-4 py-2.5 bg-white border border-lx-border rounded-xl text-center">
                    <p className="font-display font-bold text-sm text-lx-fg">LGPD</p>
                    <p className="text-[9px] text-lx-fg-subtle font-medium">Conformidade total</p>
                  </div>
                  <div className="px-4 py-2.5 bg-white border border-lx-border rounded-xl text-center">
                    <p className="font-display font-bold text-sm text-lx-fg">AES-256</p>
                    <p className="text-[9px] text-lx-fg-subtle font-medium">Criptografia</p>
                  </div>
                </div>
              </div>

              {/* Right — security items grid */}
              <div className="grid grid-cols-2 gap-3">
                {SECURITY_ITEMS.map((item) => (
                  <div
                    key={item.title}
                    className="bg-white border border-lx-border rounded-2xl p-5 hover:border-indigo-200 hover:shadow-sm transition-all group"
                  >
                    <div className="w-8 h-8 rounded-lg bg-lx-bg border border-lx-border flex items-center justify-center mb-3 group-hover:bg-indigo-50 group-hover:border-indigo-100 transition-all">
                      <item.icon size={14} className="text-lx-fg-muted group-hover:text-lx-indigo transition-colors" />
                    </div>
                    <p className="text-[11px] font-bold text-lx-fg mb-1">{item.title}</p>
                    <p className="text-[10px] text-lx-fg-muted leading-relaxed">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ── Download section ── */}
        <section id="download" className="py-24 bg-lx-bg-subtle border-y border-lx-border">
          <div className="max-w-6xl mx-auto px-6">
            <div className="grid md:grid-cols-2 gap-16 items-center">

              {/* Left — text */}
              <div>
                <p className="text-[11px] font-bold text-lx-fg-subtle uppercase tracking-[0.15em] mb-4">App Desktop</p>
                <h2 className="font-display font-bold text-3xl md:text-4xl text-lx-fg tracking-tight leading-tight mb-6">
                  IA jurídica que roda<br />
                  <span className="gradient-text">direto no seu computador.</span>
                </h2>
                <p className="text-sm text-lx-fg-muted leading-relaxed mb-8">
                  O Lexio Desktop instala automaticamente o motor de IA local (Ollama) e baixa os modelos que você escolher. Seus contratos nunca saem do seu computador.
                </p>

                <div className="space-y-3 mb-10">
                  {[
                    { icon: WifiOff, text: "Funciona 100% offline — sem dependência de nuvem" },
                    { icon: Cpu,     text: "Escolha o modelo de IA diretamente no app" },
                    { icon: Lock,    text: "Documentos nunca enviados a terceiros" },
                    { icon: Monitor, text: "Interface nativa com janela, titlebar e atalhos" },
                  ].map((item) => (
                    <div key={item.text} className="flex items-center gap-3 text-sm text-lx-fg-muted">
                      <div className="w-7 h-7 rounded-lg bg-lx-bg border border-lx-border flex items-center justify-center shrink-0">
                        <item.icon size={13} className="text-lx-indigo" />
                      </div>
                      {item.text}
                    </div>
                  ))}
                </div>

                {/* Download buttons */}
                <div className="flex flex-wrap gap-3">
                  <a
                    href="/api/download/windows"
                    className="inline-flex items-center gap-2.5 px-6 py-3 bg-lx-fg text-white text-sm font-semibold rounded-xl hover:bg-lx-fg/90 transition shadow-sm"
                  >
                    <Download size={15} />
                    Download para Windows
                    <span className="text-[10px] text-white/40 font-normal">x64 · .exe</span>
                  </a>
                  <button
                    disabled
                    className="inline-flex items-center gap-2 px-5 py-3 border border-lx-border text-lx-fg-subtle text-sm font-semibold rounded-xl cursor-not-allowed opacity-50"
                    title="Em breve"
                  >
                    <Monitor size={14} />
                    macOS
                    <span className="text-[10px] font-normal">em breve</span>
                  </button>
                </div>

                <p className="text-[11px] text-lx-fg-subtle mt-4">
                  Requer Windows 10/11 64-bit · 8 GB RAM recomendado · instala Ollama automaticamente
                </p>
              </div>

              {/* Right — mock app window */}
              <div className="relative">
                <div className="absolute -inset-4 bg-gradient-to-br from-indigo-50 to-lx-bg rounded-3xl -z-10" />
                <div className="bg-[#0E0C09] rounded-2xl overflow-hidden shadow-2xl border border-white/8">
                  {/* Mock titlebar */}
                  <div className="h-9 bg-[#0A0908] border-b border-white/5 flex items-center justify-between px-4">
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded bg-indigo-600 flex items-center justify-center">
                        <svg viewBox="0 0 24 24" fill="none" width="9" height="9">
                          <path d="M5 4h2v12h8v2H5V4z" fill="white" fillOpacity="0.9" />
                          <path d="M14 8l4 4-4 4" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.6" />
                        </svg>
                      </div>
                      <span className="text-[10px] font-bold text-white/40">Lexio</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <div className="w-8 h-6 flex items-center justify-center"><div className="w-2.5 h-px bg-white/20" /></div>
                      <div className="w-8 h-6 flex items-center justify-center"><div className="w-2 h-2 border border-white/20 rounded-sm" /></div>
                      <div className="w-8 h-6 flex items-center justify-center hover:bg-red-600 rounded"><span className="text-white/20 text-xs leading-none">✕</span></div>
                    </div>
                  </div>
                  {/* Mock app content */}
                  <div className="flex" style={{ height: 260 }}>
                    {/* Sidebar */}
                    <div className="w-44 bg-[#0E0C09] border-r border-white/5 p-3 space-y-1">
                      {["Home", "Histórico", "Knowledge", "Library", "Modelos IA"].map((item, i) => (
                        <div key={item} className={cn(
                          "h-7 rounded-lg flex items-center px-2.5 gap-2",
                          i === 0 ? "bg-white/8" : "hover:bg-white/4"
                        )}>
                          <div className="w-1.5 h-1.5 rounded-full bg-white/20 shrink-0" />
                          <span className="text-[10px] text-white/40 font-medium">{item}</span>
                        </div>
                      ))}
                    </div>
                    {/* Main */}
                    <div className="flex-1 bg-[#F5F3EE] p-4">
                      <div className="h-4 w-32 bg-lx-border rounded mb-3 animate-pulse" />
                      <div className="grid grid-cols-2 gap-2 mb-3">
                        {[1,2,3,4].map(i => (
                          <div key={i} className="h-12 bg-white border border-lx-border rounded-xl" />
                        ))}
                      </div>
                      <div className="space-y-1.5">
                        {[1,2,3].map(i => (
                          <div key={i} className="h-8 bg-white border border-lx-border rounded-lg" />
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── Final CTA ── */}
        <section className="bg-lx-fg py-24">
          <div className="max-w-3xl mx-auto px-6 text-center">
            <div className="w-12 h-12 rounded-2xl bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center mx-auto mb-6">
              <Zap size={22} className="text-indigo-300" />
            </div>
            <h2 className="font-display font-extrabold text-4xl md:text-5xl text-white tracking-tight leading-tight mb-5">
              Comece hoje.<br />
              <span className="text-indigo-400">Sem cartão de crédito.</span>
            </h2>
            <p className="text-white/50 text-base leading-relaxed mb-10 max-w-lg mx-auto">
              Configure seu workspace em minutos. Carregue seu primeiro contrato e veja o Lexio em ação — gratuitamente.
            </p>
            <div className="flex items-center justify-center gap-3 flex-wrap">
              <Link href="/register">
                <Button size="lg" className="h-12 px-10 text-sm font-semibold bg-white text-lx-fg hover:bg-lx-bg gap-2 shadow-xl">
                  Criar conta grátis <ArrowRight size={14} />
                </Button>
              </Link>
              <Link href="/login">
                <Button
                  variant="outline"
                  size="lg"
                  className="h-12 px-10 text-sm font-semibold text-white border-white/20 hover:bg-white/10 hover:text-white"
                >
                  Já tenho conta
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* ── Footer ── */}
      <footer className="border-t border-lx-border px-8 py-8 bg-lx-bg">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <Logo size="sm" />
            <p className="text-[11px] text-lx-fg-subtle mt-2">© 2026 Lexio Legal Systems Ltda. Todos os direitos reservados.</p>
          </div>
          <div className="flex flex-wrap gap-x-8 gap-y-2 text-xs text-lx-fg-muted">
            <a href="#" className="hover:text-lx-fg transition">Política de Privacidade</a>
            <a href="#" className="hover:text-lx-fg transition">Termos de Uso</a>
            <a href="#seguranca" className="hover:text-lx-fg transition">Segurança</a>
            <a href="#" className="hover:text-lx-fg transition">Status</a>
            <a href="#" className="hover:text-lx-fg transition">Contato</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
