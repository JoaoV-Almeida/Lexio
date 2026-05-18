export interface LegalSource {
  id: string;
  name: string;
  shortName: string;
  category: "tribunais" | "legislacao" | "regulatorio" | "doutrina";
  jurisdiction: string;
  description: string;
  enabled: boolean;
  url?: string;
}

export const BRAZILIAN_LEGAL_SOURCES: LegalSource[] = [
  // Tribunais Superiores
  {
    id: "stf",
    name: "Supremo Tribunal Federal",
    shortName: "STF",
    category: "tribunais",
    jurisdiction: "Federal",
    description: "Jurisprudência, acórdãos, súmulas vinculantes e decisões monocráticas do STF.",
    enabled: true,
    url: "https://portal.stf.jus.br",
  },
  {
    id: "stj",
    name: "Superior Tribunal de Justiça",
    shortName: "STJ",
    category: "tribunais",
    jurisdiction: "Federal",
    description: "Jurisprudência, acórdãos e súmulas do STJ, com indexação por ramos do direito.",
    enabled: true,
    url: "https://www.stj.jus.br",
  },
  {
    id: "tst",
    name: "Tribunal Superior do Trabalho",
    shortName: "TST",
    category: "tribunais",
    jurisdiction: "Federal",
    description: "Jurisprudência trabalhista, Orientações Jurisprudenciais e Súmulas do TST.",
    enabled: true,
    url: "https://www.tst.jus.br",
  },
  {
    id: "stm",
    name: "Superior Tribunal Militar",
    shortName: "STM",
    category: "tribunais",
    jurisdiction: "Federal",
    description: "Decisões e jurisprudência do Superior Tribunal Militar.",
    enabled: false,
  },
  {
    id: "tcu",
    name: "Tribunal de Contas da União",
    shortName: "TCU",
    category: "tribunais",
    jurisdiction: "Federal",
    description: "Acórdãos, súmulas e jurisprudência sobre controle externo e licitações.",
    enabled: true,
    url: "https://www.tcu.gov.br",
  },
  // Legislação
  {
    id: "planalto",
    name: "Portal da Legislação Federal",
    shortName: "Planalto",
    category: "legislacao",
    jurisdiction: "Federal",
    description: "Constituição Federal, leis, decretos-lei, medidas provisórias e decretos federais.",
    enabled: true,
    url: "https://www.planalto.gov.br",
  },
  {
    id: "lexml",
    name: "LexML Brasil",
    shortName: "LexML",
    category: "legislacao",
    jurisdiction: "Federal/Estadual",
    description: "Portal de normas jurídicas com busca federada sobre legislação e jurisprudência brasileira.",
    enabled: true,
    url: "https://www.lexml.gov.br",
  },
  {
    id: "dou",
    name: "Diário Oficial da União",
    shortName: "DOU",
    category: "legislacao",
    jurisdiction: "Federal",
    description: "Publicações oficiais da União: leis, portarias, resoluções, editais e atos normativos.",
    enabled: true,
    url: "https://www.in.gov.br",
  },
  {
    id: "senado",
    name: "Senado Federal — Legislação",
    shortName: "Senado",
    category: "legislacao",
    jurisdiction: "Federal",
    description: "Pesquisa de legislação e normas em vigor, incluindo textos consolidados.",
    enabled: true,
    url: "https://www.senado.leg.br",
  },
  {
    id: "camara",
    name: "Câmara dos Deputados",
    shortName: "Câmara",
    category: "legislacao",
    jurisdiction: "Federal",
    description: "Proposições legislativas, projetos de lei, PLPs e EMCs tramitando na Câmara.",
    enabled: false,
  },
  // Regulatório
  {
    id: "cade",
    name: "CADE — Conselho Administrativo de Defesa Econômica",
    shortName: "CADE",
    category: "regulatorio",
    jurisdiction: "Federal",
    description: "Decisões do CADE sobre concorrência, fusões, aquisições e práticas anticompetitivas.",
    enabled: true,
    url: "https://www.cade.gov.br",
  },
  {
    id: "cvm",
    name: "Comissão de Valores Mobiliários",
    shortName: "CVM",
    category: "regulatorio",
    jurisdiction: "Federal",
    description: "Instruções normativas, deliberações e jurisprudência da CVM sobre mercado de capitais.",
    enabled: true,
    url: "https://www.gov.br/cvm",
  },
  {
    id: "bacen",
    name: "Banco Central do Brasil",
    shortName: "BACEN",
    category: "regulatorio",
    jurisdiction: "Federal",
    description: "Circulares, resoluções e normativos do BACEN sobre o sistema financeiro nacional.",
    enabled: false,
  },
  {
    id: "anatel",
    name: "ANATEL",
    shortName: "ANATEL",
    category: "regulatorio",
    jurisdiction: "Federal",
    description: "Regulamentos e resoluções da Agência Nacional de Telecomunicações.",
    enabled: false,
  },
  {
    id: "anvisa",
    name: "ANVISA",
    shortName: "ANVISA",
    category: "regulatorio",
    jurisdiction: "Federal",
    description: "Resoluções, instruções normativas e RDCs da Agência Nacional de Vigilância Sanitária.",
    enabled: false,
  },
  {
    id: "cnj",
    name: "Conselho Nacional de Justiça",
    shortName: "CNJ",
    category: "regulatorio",
    jurisdiction: "Federal",
    description: "Resoluções, provimentos e dados judiciais abertos do CNJ (DATAJUD).",
    enabled: true,
    url: "https://www.cnj.jus.br",
  },
  // Doutrina e Bases Privadas
  {
    id: "jusbrasil",
    name: "Jusbrasil",
    shortName: "Jusbrasil",
    category: "doutrina",
    jurisdiction: "Federal/Estadual",
    description: "Base ampla de jurisprudência, legislação e publicações jurídicas indexadas.",
    enabled: true,
    url: "https://www.jusbrasil.com.br",
  },
];

export const SOURCE_CATEGORIES = [
  { id: "tribunais",   label: "Tribunais Superiores", color: "#4F46E5" },
  { id: "legislacao",  label: "Legislação",           color: "#059669" },
  { id: "regulatorio", label: "Regulatório",          color: "#D97706" },
  { id: "doutrina",    label: "Doutrina & Bases",     color: "#7C3AED" },
] as const;
