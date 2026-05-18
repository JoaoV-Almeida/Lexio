export interface PromptTemplate {
  id: string;
  title: string;
  description: string;
  category: string;
  prompt: string;
  tags: string[];
}

export const PROMPT_CATEGORIES = [
  "Análise Contratual",
  "Pesquisa Jurídica",
  "Redação",
  "Due Diligence",
  "Compliance",
  "Trabalhista",
  "Societário",
  "Tributário",
];

export const PROMPT_TEMPLATES: PromptTemplate[] = [
  // Análise Contratual
  {
    id: "contract-risk-review",
    title: "Revisão de Riscos Contratuais",
    description: "Identifica cláusulas de risco alto e desalinhamentos com o playbook padrão.",
    category: "Análise Contratual",
    tags: ["contrato", "risco", "playbook"],
    prompt: `Analise este contrato e identifique:\n1. Cláusulas de responsabilidade e indenização fora do padrão\n2. Ausência de cláusulas obrigatórias\n3. Prazo de vigência e condições de rescisão\n4. Limitações de responsabilidade\n5. Jurisdição e lei aplicável\n\nPara cada item encontrado, indique: (a) localização no documento, (b) nível de risco (Alto/Médio/Baixo), (c) sugestão de negociação.`,
  },
  {
    id: "nda-review",
    title: "Revisão de NDA / Acordo de Confidencialidade",
    description: "Análise completa de acordos de não divulgação com foco em escopo e vigência.",
    category: "Análise Contratual",
    tags: ["NDA", "confidencialidade", "sigilo"],
    prompt: `Revise este Acordo de Confidencialidade (NDA) e analise:\n1. Definição do escopo das informações confidenciais — está suficientemente precisa?\n2. Obrigações das partes e exceções à confidencialidade\n3. Prazo de vigência das obrigações de sigilo após o término\n4. Consequências do descumprimento e cláusula penal\n5. Compatibilidade com a LGPD (Lei 13.709/2018)\n\nAponte cláusulas que precisam de ajuste e sugira redação alternativa.`,
  },
  {
    id: "termination-clause",
    title: "Análise de Cláusulas de Rescisão",
    description: "Verifica condições, prazos e penalidades para rescisão contratual.",
    category: "Análise Contratual",
    tags: ["rescisão", "resilição", "prazo"],
    prompt: `Analise as cláusulas de rescisão neste contrato:\n1. Hipóteses de rescisão por justa causa e sem justa causa\n2. Prazos de notificação prévia exigidos\n3. Multas e penalidades aplicáveis\n4. Procedimento para devolução de materiais e propriedades\n5. Efeitos sobre obrigações já assumidas\n\nIndique se os termos são equilibrados entre as partes e sugira melhorias.`,
  },

  // Pesquisa Jurídica
  {
    id: "stj-jurisprudence",
    title: "Pesquisa de Jurisprudência STJ",
    description: "Busca precedentes do STJ sobre tema jurídico específico.",
    category: "Pesquisa Jurídica",
    tags: ["STJ", "jurisprudência", "precedentes"],
    prompt: `Pesquise a jurisprudência do STJ sobre [TEMA JURÍDICO] e forneça:\n1. Principais precedentes consolidados (com referência às Súmulas aplicáveis)\n2. Tendência atual das decisões das Turmas\n3. Posição da 3ª Seção (direito privado) vs. demais seções\n4. Divergências internas e recursos repetitivos (Temas)\n5. Contexto normativo (artigos do CC/CPC aplicáveis)\n\nCite as decisões com número do processo, data e relator.`,
  },
  {
    id: "stf-constitutional",
    title: "Pesquisa Constitucional — STF",
    description: "Análise de questões constitucionais com base na jurisprudência do STF.",
    category: "Pesquisa Jurídica",
    tags: ["STF", "constitucional", "ADI"],
    prompt: `Pesquise a posição do STF sobre [QUESTÃO CONSTITUCIONAL]:\n1. ADIs, ADCs ou ADPFs relacionadas ao tema\n2. Repercussão Geral fixada (Temas STF)\n3. Súmulas Vinculantes aplicáveis\n4. Composição do Plenário e placar das decisões recentes\n5. Tendência após mudança de composição da Corte\n\nIndique se a questão está pacificada ou há pendência de julgamento.`,
  },
  {
    id: "legal-opinion",
    title: "Estrutura de Parecer Jurídico",
    description: "Gera estrutura de parecer jurídico fundamentado sobre questão controversa.",
    category: "Pesquisa Jurídica",
    tags: ["parecer", "consulta", "opinião"],
    prompt: `Com base nos documentos e informações fornecidas, elabore um parecer jurídico estruturado sobre [QUESTÃO JURÍDICA] contendo:\n\n**I. EMENTA** — Resumo da questão e conclusão\n**II. RELATÓRIO** — Fatos e consulta apresentada\n**III. FUNDAMENTAÇÃO** — Análise legal, doutrinária e jurisprudencial\n**IV. CONCLUSÃO** — Resposta objetiva à questão\n\nFundamente com legislação vigente, doutrina dominante e jurisprudência do STJ/STF.`,
  },

  // Redação
  {
    id: "draft-clause",
    title: "Redigir Cláusula Contratual",
    description: "Redige cláusula específica com linguagem técnica e equilibrada.",
    category: "Redação",
    tags: ["redação", "cláusula", "draft"],
    prompt: `Redija uma cláusula contratual de [TIPO DA CLÁUSULA] para um contrato de [TIPO DO CONTRATO] com as seguintes características:\n- Partes: [PARTE A — ex. contratante empresa] e [PARTE B — ex. prestador de serviços]\n- Objetivo: [descrever o objetivo da cláusula]\n- Nível de proteção desejado: [parte A ou B]\n\nApresente: (1) versão favorável ao contratante, (2) versão neutra e (3) versão favorável ao prestador. Use linguagem jurídica técnica compatível com o direito brasileiro.`,
  },
  {
    id: "demand-letter",
    title: "Notificação Extrajudicial",
    description: "Redige notificação extrajudicial formal para constituir mora ou exigir obrigação.",
    category: "Redação",
    tags: ["notificação", "mora", "extrajudicial"],
    prompt: `Redija uma notificação extrajudicial com base nos fatos a seguir:\n\nRemetente: [NOME/EMPRESA]\nDestinatário: [NOME/EMPRESA]\nFato gerador: [DESCREVA O DESCUMPRIMENTO OU OBRIGAÇÃO]\nFundamento jurídico: [CONTRATO, ARTIGO DE LEI, ETC.]\nPedido: [O QUE ESTÁ SENDO EXIGIDO]\nPrazo: [PRAZO PARA CUMPRIMENTO]\n\nFormate com linguagem formal, citando os dispositivos legais aplicáveis (CC, CPC, etc.) e advertindo sobre consequências do inadimplemento.`,
  },

  // Due Diligence
  {
    id: "m-and-a-checklist",
    title: "Checklist de Due Diligence — M&A",
    description: "Lista de verificação para due diligence jurídica em fusões e aquisições.",
    category: "Due Diligence",
    tags: ["M&A", "due diligence", "aquisição"],
    prompt: `Analise os documentos disponíveis neste vault e elabore um relatório de due diligence jurídica para fins de fusão e aquisição, cobrindo:\n\n**1. Documentos Societários** — Contrato/Estatuto, alterações, composição acionária\n**2. Contratos Materiais** — Change of control, risco de rescisão, cláusulas relevantes\n**3. Contencioso** — Processos judiciais, administrativos e arbitrais pendentes\n**4. Trabalhista** — Passivos e riscos com empregados, sindicatos\n**5. Tributário** — Passivos fiscais, parcelamentos, certidões\n**6. Propriedade Intelectual** — Registros, licenças, riscos de IP\n**7. Ambiental e Regulatório** — Licenças, autos de infração, riscos\n\nClassifique cada achado como: Crítico / Material / Relevante / Informativo.`,
  },

  // Compliance
  {
    id: "lgpd-review",
    title: "Revisão de Conformidade com LGPD",
    description: "Analisa documentos ou contratos quanto à conformidade com a LGPD.",
    category: "Compliance",
    tags: ["LGPD", "privacidade", "dados pessoais"],
    prompt: `Revise este documento quanto à conformidade com a LGPD (Lei 13.709/2018) e verifique:\n1. Base legal para tratamento dos dados pessoais (art. 7º ou art. 11 para dados sensíveis)\n2. Finalidade, necessidade e adequação do tratamento\n3. Direitos dos titulares e mecanismos de exercício\n4. Política de retenção e exclusão de dados\n5. Medidas de segurança e incidente de segurança\n6. Transferência internacional de dados (art. 33)\n7. Necessidade de DPO (Encarregado) e registro de operações de tratamento\n\nIndique lacunas e sugira ajustes à luz das orientações da ANPD.`,
  },
  {
    id: "anticorruption",
    title: "Análise de Compliance Anticorrupção",
    description: "Revisão com base na Lei Anticorrupção (Lei 12.846/2013) e FCPA.",
    category: "Compliance",
    tags: ["anticorrupção", "Lei 12.846", "FCPA"],
    prompt: `Analise este contrato/documento à luz da legislação anticorrupção brasileira (Lei 12.846/2013) e, se aplicável, do FCPA:\n1. Cláusulas de compliance e declarações anticorrupção das partes\n2. Mapeamento de riscos de corrupção na relação contratual\n3. Mecanismos de due diligence de terceiros\n4. Obrigações de treinamento e programa de integridade\n5. Consequências contratuais por descumprimento\n\nIndique se o nível de proteção é adequado para empresas sujeitas à fiscalização da CGU.`,
  },

  // Trabalhista
  {
    id: "dismissal-review",
    title: "Análise de Rescisão Contratual Trabalhista",
    description: "Revisa documentação de rescisão e calcula verbas rescisórias.",
    category: "Trabalhista",
    tags: ["rescisão", "CLT", "verbas rescisórias"],
    prompt: `Com base na documentação fornecida, analise a rescisão do contrato de trabalho de [NOME DO EMPREGADO] e verifique:\n1. Modalidade de rescisão e fundamento legal (CLT)\n2. Cálculo das verbas rescisórias (saldo de salário, aviso prévio, 13º, férias + 1/3, FGTS + multa)\n3. Cumprimento dos prazos para pagamento (art. 477 da CLT)\n4. Necessidade de homologação (empregado com mais de 1 ano)\n5. Riscos de ação trabalhista e valores estimados de passivo\n\nIndique se há irregularidades que possam gerar multas ou impugnação judicial.`,
  },

  // Tributário
  {
    id: "tax-due-diligence",
    title: "Due Diligence Tributária",
    description: "Análise de passivos e riscos fiscais em estruturas societárias.",
    category: "Tributário",
    tags: ["tributos", "fiscal", "passivo tributário"],
    prompt: `Analise os documentos disponíveis e elabore um relatório de due diligence tributária cobrindo:\n1. Regime tributário vigente (Lucro Real/Presumido/Simples Nacional) e adequação\n2. Passivos fiscais declarados e contingentes\n3. Processos administrativos no CARF e ações judiciais tributárias\n4. Parcelamentos ativos (REFIS, PERT, PAES)\n5. Autuações fiscais nos últimos 5 anos\n6. Obrigações acessórias e riscos de SPED\n7. Planejamento tributário e riscos de desconsideração\n\nQuantifique os riscos em: Prováveis, Possíveis e Remotos (CPC 25).`,
  },
];
