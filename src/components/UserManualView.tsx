import React, { useState, useMemo, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import {
  BookOpen,
  Building,
  Calculator,
  Dices,
  Layers,
  DollarSign,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  Users,
  Search,
  ArrowRight,
  HelpCircle,
  FileText,
  Clock,
  Sliders,
  Award,
  ChevronDown,
  ChevronUp,
  MapPin,
  Flame,
  CheckSquare,
  ShieldAlert,
  UserCheck,
  Send,
  Zap,
  Printer,
  Copy,
  ExternalLink,
  KeyRound,
  Lock,
  RefreshCw,
  Inbox,
  Filter,
  Info,
  Calendar,
  Compass,
  AlertTriangle,
  Lightbulb,
  MousePointerClick,
  Smartphone,
  Check,
  Share2,
  Database,
  Building2,
  FileSpreadsheet,
  Moon,
  Sun,
  BellRing,
} from 'lucide-react';

interface ManualButtonDetail {
  id: string;
  name: string;
  iconName: string;
  module: string;
  screenName: string;
  targetTab?: string;
  role: string;
  buttonStyle: string;
  whatItDoes: string;
  whenToUse: string;
  simpleExplanation: string;
}

interface ModuleExplanation {
  id: string;
  title: string;
  targetTab: string;
  category: 'vendas' | 'crm' | 'plantao' | 'financeiro' | 'gestao';
  icon: any;
  badge?: string;
  forWho: string;
  objective: string;
  howItWorks: string;
  stepByStep: { step: string; action: string }[];
  keyButtons: string[];
  commonMistakes: string;
}

export const UserManualView: React.FC = () => {
  const {
    setActiveTab,
    currentUser,
    teams,
    units,
    users,
    leads,
    caixaLeads,
    tasks,
    attendances,
    commissions,
    settings,
    proposalApprovalRequests = [],
    simulatorPolicyRules = [],
    theme,
  } = useApp();

  const [activeManualTab, setActiveManualTab] = useState<'iniciante' | 'botoes' | 'telas' | 'termos' | 'status' | 'faq'>('iniciante');
  const [buttonSearchQuery, setButtonSearchQuery] = useState('');
  const [buttonModuleFilter, setButtonModuleFilter] = useState('todos');
  const [screenSearchQuery, setScreenSearchQuery] = useState('');
  const [expandedScreenId, setExpandedScreenId] = useState<string | null>('simulador');
  const [copiedButtonId, setCopiedButtonId] = useState<string | null>(null);

  // Auto-calculated live system statistics
  const liveStats = useMemo(() => {
    const totalUnits = units.length;
    const disponiveis = units.filter((u) => u.status === 'disponivel').length;
    const reservadas = units.filter((u) => u.status === 'reservado').length;
    const vendidas = units.filter((u) => u.status === 'vendido').length;
    const bloqueadas = units.filter((u) => u.status === 'bloqueado').length;

    const totalLeads = leads.length;
    const totalCaixa = caixaLeads.length;
    const totalCorretores = users.filter((u) => u.role === 'corretor').length;
    const totalGestores = users.filter((u) => u.role === 'gestor').length;
    const totalEquipes = teams.length;
    const pendenciasMesa = proposalApprovalRequests.filter((r) => r.status === 'pendente').length;

    return {
      totalUnits,
      disponiveis,
      reservadas,
      vendidas,
      bloqueadas,
      totalLeads,
      totalCaixa,
      totalCorretores,
      totalGestores,
      totalEquipes,
      pendenciasMesa,
      subsidioNome: settings.nomeSubsidioEstadual || 'Estadual',
      subsidioValor: settings.subsidioEstadualPadrao || 20000,
      empreendimento: settings.nomeEmpreendimento || 'OTS Master CRM',
      cidade: settings.cidadeUf || 'Paraná',
    };
  }, [units, leads, caixaLeads, users, teams, proposalApprovalRequests, settings]);

  // Current timestamp for live auto-update demonstration
  const [currentDateTime, setCurrentDateTime] = useState('');
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentDateTime(
        now.toLocaleDateString('pt-BR', {
          weekday: 'long',
          day: '2-digit',
          month: 'long',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        })
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 30000);
    return () => clearInterval(interval);
  }, []);

  // Complete Dictionary of Buttons & Functions in Plain Portuguese
  const buttonsDictionary: ManualButtonDetail[] = [
    {
      id: 'btn_comecar_vender',
      name: '🚀 CLIQUE AQUI PARA COMEÇAR A VENDER!',
      iconName: 'Zap',
      module: 'Boas-Vindas',
      screenName: 'Boas-Vindas & Apresentação',
      targetTab: 'kanban',
      role: 'Todos',
      buttonStyle: 'bg-gradient-to-r from-emerald-500 to-teal-600 text-slate-950 font-black',
      whatItDoes: 'Abre diretamente o Funil de Vendas Kanban na esteira comercial ativa.',
      whenToUse: 'Logo após entrar no sistema pela primeira vez ou quando quiser ir direto aos atendimentos.',
      simpleExplanation: 'É o botão principal de início rápido. Clicou nele, você já cai na tela onde estão todos os seus clientes em negociação.',
    },
    {
      id: 'btn_simular_unidade',
      name: 'Simular',
      iconName: 'Calculator',
      module: 'Tabela de Vendas e Espelho 3D',
      screenName: 'Tabela de Vendas / Espelho de Vendas',
      targetTab: 'simulador',
      role: 'Todos',
      buttonStyle: 'bg-emerald-600 hover:bg-emerald-700 text-white font-semibold',
      whatItDoes: 'Transfere instantaneamente a unidade escolhida (valor, quadra, lote e metragem) para o Simulador Caixa.',
      whenToUse: 'Quando o cliente tiver interesse em um lote específico da tabela ou do mapa.',
      simpleExplanation: 'Economiza seu tempo: você não precisa digitar valor nem dados do lote. Clicou em "Simular", a unidade já aparece preenchida no cálculo do financiamento.',
    },
    {
      id: 'btn_copiar_whatsapp',
      name: 'Copiar Texto p/ WhatsApp',
      iconName: 'Share2',
      module: 'Simulador CEF',
      screenName: 'Simulador CEF',
      targetTab: 'simulador',
      role: 'Todos',
      buttonStyle: 'bg-emerald-600 hover:bg-emerald-700 text-white font-bold',
      whatItDoes: 'Copia para a área de transferência do celular/computador a proposta comercial formatada com emojis e linhas limpas.',
      whenToUse: 'Após calcular a simulação do cliente e desejar enviar o orçamento detalhado pelo WhatsApp.',
      simpleExplanation: 'Gera uma mensagem pronta e elegante. Basta clicar nesse botão, abrir a conversa do seu cliente no WhatsApp e apertar "Colar" (Ctrl+V ou segurar na tela do celular).',
    },
    {
      id: 'btn_imprimir_pdf',
      name: 'Imprimir Proposta / Salvar PDF',
      iconName: 'Printer',
      module: 'Simulador CEF / Navbar',
      screenName: 'Simulador CEF / Barra Superior',
      targetTab: 'simulador',
      role: 'Todos',
      buttonStyle: 'bg-slate-900 text-white border border-slate-700',
      whatItDoes: 'Abre a janela oficial de impressão em folha A4 com logotipo, cronograma de parcelas e campo de assinatura.',
      whenToUse: 'Para apresentar ao cliente em atendimento presencial no plantão ou salvar em PDF para arquivar.',
      simpleExplanation: 'Cria uma folha de proposta oficial e profissional, sem cortes de página, pronta para o cliente levar para casa ou assinar no plantão.',
    },
    {
      id: 'btn_solicitar_mesa',
      name: 'Solicitar Aprovação da Diretoria (Mesa)',
      iconName: 'ShieldAlert',
      module: 'Simulador CEF',
      screenName: 'Simulador CEF',
      targetTab: 'simulador',
      role: 'Corretor / Gestor',
      buttonStyle: 'bg-amber-500 hover:bg-amber-600 text-white font-bold',
      whatItDoes: 'Envia a proposta comercial para a fila de avaliação da Diretoria quando houver exceção na entrada ou desconto.',
      whenToUse: 'Sempre que o cliente solicitar uma condição que fuja da regra padrão (por exemplo: parcelar o ato em mais vezes ou desconto especial).',
      simpleExplanation: 'Serve para pedir autorização oficial para a diretoria. O diretor recebe um aviso imediato no topo da tela dele para aprovar ou recusar.',
    },
    {
      id: 'btn_checkin_plantao',
      name: 'Check-in de Presença no Plantão',
      iconName: 'CheckCircle2',
      module: 'Plantão & Roleta',
      screenName: 'Plantão & Roleta',
      targetTab: 'plantao',
      role: 'Corretor / Gestor',
      buttonStyle: 'bg-emerald-600 text-white font-bold',
      whatItDoes: 'Registra o horário exato da chegada do corretor e o coloca como "Presente" na lista do dia.',
      whenToUse: 'Assim que chegar ao plantão físico de vendas.',
      simpleExplanation: 'É a sua lista de presença digital. Quem faz check-in fica apto para entrar na fila da roleta e atender os clientes que chegam.',
    },
    {
      id: 'btn_sortear_roleta',
      name: 'Sortear Ordem da Roleta / Embaralhar',
      iconName: 'Dices',
      module: 'Plantão & Roleta',
      screenName: 'Plantão & Roleta',
      targetTab: 'plantao',
      role: 'Gestor / Admin',
      buttonStyle: 'bg-purple-600 hover:bg-purple-700 text-white font-bold',
      whatItDoes: 'Faz um sorteio aleatório, transparente e auditável entre todos os corretores presentes para definir quem fica na vez 1, 2, 3...',
      whenToUse: 'No início do plantão diário (manhã ou tarde).',
      simpleExplanation: 'Garante que ninguém passe na frente de ninguém. O sorteio é 100% eletrônico e justo.',
    },
    {
      id: 'btn_atendeu_roleta',
      name: 'Atendeu (Passar a Vez)',
      iconName: 'ArrowRight',
      module: 'Plantão & Roleta',
      screenName: 'Plantão & Roleta',
      targetTab: 'plantao',
      role: 'Gestor / Admin / Corretor',
      buttonStyle: 'bg-blue-600 text-white font-bold',
      whatItDoes: 'Move o corretor que acabou de atender um cliente da posição #1 (VEZ) para o final da fila da roleta.',
      whenToUse: 'Assim que o corretor que está na vez inicia o atendimento com o cliente que entrou no plantão.',
      simpleExplanation: 'Faz a fila rodar: você atendeu, agora é a vez do próximo colega e você vai para o final aguardar a sua próxima rodada.',
    },
    {
      id: 'btn_avisar_whatsapp_roleta',
      name: 'Avisar no WhatsApp da Vez',
      iconName: 'Smartphone',
      module: 'Plantão & Roleta',
      screenName: 'Plantão & Roleta',
      targetTab: 'plantao',
      role: 'Gestor / Corretor',
      buttonStyle: 'bg-emerald-500 text-white',
      whatItDoes: 'Dispara uma notificação direta no WhatsApp do corretor avisando que faltam poucos minutos para a sua vez na roleta.',
      whenToUse: 'Para alertar um corretor que está no café ou vistoriando lote que a vez dele de atender está próxima.',
      simpleExplanation: 'Evita atrasos e perda da vez no plantão. O sistema já abre o WhatsApp do colega com a mensagem pronta.',
    },
    {
      id: 'btn_sorteio_unico_periodo',
      name: 'Sorteio Único vs Sorteio por Período',
      iconName: 'Calendar',
      module: 'Escalas de Plantão',
      screenName: 'Plantão & Roleta (Aba Escalas)',
      targetTab: 'plantao',
      role: 'Gestor / Admin',
      buttonStyle: 'bg-slate-800 text-emerald-400 border border-slate-700',
      whatItDoes: 'Alterna a montagem das escalas entre sorteio para apenas 1 dia específico ou distribuição equilibrada para a semana/mês inteiro.',
      whenToUse: 'Ao planejar quais corretores estarão de plantão no final de semana ou durante os dias úteis.',
      simpleExplanation: 'Permite sortear quem trabalha hoje ou fazer a grade do mês inteiro de uma só vez, sem complicação.',
    },
    {
      id: 'btn_novo_lead',
      name: '+ Novo Lead (Cadastrar Cliente)',
      iconName: 'UserCheck',
      module: 'CRM / Kanban',
      screenName: 'Funil (Kanban) / Cadastros de Clientes',
      targetTab: 'kanban',
      role: 'Todos',
      buttonStyle: 'bg-emerald-600 hover:bg-emerald-700 text-white font-bold',
      whatItDoes: 'Abre o formulário de cadastro de novo proponente com verificação automática de duplicidade em tempo real.',
      whenToUse: 'Sempre que você conseguir um novo contato interessado no empreendimento.',
      simpleExplanation: 'Coloca o cliente na sua carteira. Se outro corretor já tiver cadastrado o mesmo telefone ou e-mail, o sistema avisa na hora.',
    },
    {
      id: 'btn_resgatar_caixa_leads',
      name: 'Resgatar Lead para Minha Carteira',
      iconName: 'Inbox',
      module: 'Caixa de Leads',
      screenName: 'Caixa de Leads (Resgate)',
      targetTab: 'caixa_leads',
      role: 'Corretor / Gestor',
      buttonStyle: 'bg-teal-600 hover:bg-teal-700 text-white font-bold',
      whatItDoes: 'Assume a titularidade de um cliente abandonado que estava no pool livre e transfere para a sua esteira.',
      whenToUse: 'Quando você estiver sem leads quentes e quiser novos clientes para ligar e agendar visita.',
      simpleExplanation: 'Oportunidade de ouro: são clientes que não foram atendidos no prazo e foram liberados para qualquer corretor ativo resgatar e fechar a venda.',
    },
    {
      id: 'btn_fifty',
      name: 'Aplicar Fifty (Divisão 50/50)',
      iconName: 'Users',
      module: 'CRM / Detalhes do Lead',
      screenName: 'Detalhes do Lead',
      targetTab: 'kanban',
      role: 'Corretor / Gestor / Admin',
      buttonStyle: 'bg-amber-600 hover:bg-amber-700 text-white font-bold',
      whatItDoes: 'Registra a parceria de venda entre dois corretores (um captador e um fechador) e divide a comissão em 50% para cada.',
      whenToUse: 'Quando você ajuda um colega a fechar a venda ou quando atende o cliente de outro corretor no plantão.',
      simpleExplanation: 'Garante que os dois corretores recebam seus honorários de forma justa e transparente diretamente na folha de comissão.',
    },
    {
      id: 'btn_transferir_lead',
      name: 'Transferir Lead',
      iconName: 'ArrowRight',
      module: 'CRM / Detalhes do Lead',
      screenName: 'Detalhes do Lead',
      targetTab: 'kanban',
      role: 'Gestor / Admin',
      buttonStyle: 'bg-slate-700 text-white',
      whatItDoes: 'Muda o corretor responsável pelo cliente, mantendo todo o histórico de notas e simulações preservado.',
      whenToUse: 'Quando um corretor entra de férias, sai da imobiliária ou o cliente prefere outro profissional.',
      simpleExplanation: 'Passa a ficha do cliente para outro corretor sem perder nenhuma conversa ou informação anotada.',
    },
    {
      id: 'btn_reservar_unidade',
      name: 'Reservar Lote / Pré-Venda',
      iconName: 'Building',
      module: 'Espelho de Vendas 3D',
      screenName: 'Espelho de Vendas',
      targetTab: 'espelho_vendas',
      role: 'Corretor / Gestor / Admin',
      buttonStyle: 'bg-emerald-600 text-white font-bold',
      whatItDoes: 'Bloqueia o lote no mapa de vendas por tempo determinado para que ninguém mais venda a mesma unidade.',
      whenToUse: 'Assim que o cliente assinar a proposta ou pagar o sinal de reserva.',
      simpleExplanation: 'Garante que o lote é do seu cliente enquanto os documentos de financiamento são analisados pela Caixa.',
    },
    {
      id: 'btn_ativar_lideres',
      name: 'Ativar para Líderes (Tabela / Simulador)',
      iconName: 'Lock',
      module: 'Navbar / Topo',
      screenName: 'Barra Superior (Apenas Administrador)',
      targetTab: 'dashboard',
      role: 'Admin',
      buttonStyle: 'bg-slate-100 dark:bg-slate-800 text-xs font-semibold',
      whatItDoes: 'Libera ou restringe a visualização do Simulador Oficial e da Tabela de 877 Unidades para os gestores e corretores.',
      whenToUse: 'Durante reuniões de alinhamento ou quando a tabela estiver sofrendo reajuste de preços pela construtora.',
      simpleExplanation: 'Chave geral do administrador para abrir ou trancar o acesso dos líderes e corretores.',
    },
    {
      id: 'btn_vivi_ia',
      name: 'Falar com a Vivi (IA de Vendas)',
      iconName: 'Sparkles',
      module: 'Vivi IA',
      screenName: 'Vivi — Assistente IA',
      targetTab: 'vivi',
      role: 'Todos',
      buttonStyle: 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-bold',
      whatItDoes: 'Abre a inteligência artificial treinada no Jardim Vivência para criar scripts de WhatsApp, quebrar objeções e tirar dúvidas.',
      whenToUse: 'Sempre que o cliente der uma desculpa de que a entrada está cara ou quando você quiser uma mensagem persuasiva.',
      simpleExplanation: 'É sua treinadora de vendas pessoal 24 horas por dia. Você diz qual a dúvida do cliente e ela escreve a resposta perfeita para você.',
    },
    {
      id: 'btn_gerar_contrato',
      name: 'Emitir Contrato A4',
      iconName: 'FileText',
      module: 'Gerador de Contrato',
      screenName: 'Gerar Contrato',
      targetTab: 'gerador_contrato',
      role: 'Gestor / Admin',
      buttonStyle: 'bg-slate-900 text-white font-bold',
      whatItDoes: 'Preenche a minuta oficial com nome, CPF, estado civil, quadra, lote, metragem e cronograma de parcelas e gera o PDF final.',
      whenToUse: 'Quando a proposta foi aprovada pela Caixa e pela Diretoria e o cliente está pronto para assinar.',
      simpleExplanation: 'Gera o contrato oficial de compra e venda com todas as cláusulas jurídicas prontas para assinatura.',
    },
    {
      id: 'btn_trocar_senha',
      name: 'Alterar Minha Senha / Meu Perfil',
      iconName: 'KeyRound',
      module: 'Menu de Usuário',
      screenName: 'Menu Superior Direito (Avatar)',
      targetTab: 'dashboard',
      role: 'Todos',
      buttonStyle: 'bg-slate-100 dark:bg-slate-800 text-xs font-semibold',
      whatItDoes: 'Permite que qualquer usuário troque sua senha inicial "admin" por uma senha pessoal definitiva e atualize sua foto.',
      whenToUse: 'No primeiro acesso ou sempre que desejar reforçar a segurança da sua conta.',
      simpleExplanation: 'Sua conta é pessoal e intransferível. Clicando no seu nome no canto superior direito, você coloca sua senha secreta.',
    },
    {
      id: 'btn_tema_claro_escuro',
      name: 'Alternar Tema Claro / Escuro (Sol / Lua)',
      iconName: 'Sun',
      module: 'Barra Superior',
      screenName: 'Barra Superior',
      targetTab: 'dashboard',
      role: 'Todos',
      buttonStyle: 'p-2 rounded-xl border',
      whatItDoes: 'Alterna entre o modo escuro (Dark Mode para conforto visual noturno) e modo claro (Light Mode para leitura em luz do dia).',
      whenToUse: 'A qualquer instante de acordo com sua preferência visual.',
      simpleExplanation: 'Deixa a tela escura ou clara com apenas 1 clique, salvando sua preferência automaticamente.',
    },
  ];

  // Complete Modules / Screens Explanation for Laypeople
  const modulesExplanation: ModuleExplanation[] = [
    {
      id: 'boas_vindas',
      title: 'Boas-Vindas & Início Rápido',
      targetTab: 'boas_vindas',
      category: 'crm',
      icon: Sparkles,
      badge: 'Ponto de Partida',
      forWho: 'Todos os Corretores, Gestores e Administradores',
      objective: 'Apresentar o sistema, mostrar os 4 indicadores principais e fornecer atalhos imediatos para começar a vender.',
      howItWorks: 'É o cartão de visitas do CRM. Mostra o total de clientes ativos, pipeline aquecido, contratos fechados e o VGV total acumulado.',
      stepByStep: [
        { step: '1', action: 'Veja as métricas do topo para ter uma visão geral da saúde do empreendimento.' },
        { step: '2', action: 'Clique no botão verde "🚀 CLIQUE AQUI PARA COMEÇAR A VENDER!" para ir ao Funil.' },
        { step: '3', action: 'Ou clique nos cards de módulos para navegar diretamente para a ferramenta desejada.' },
      ],
      keyButtons: ['🚀 CLIQUE AQUI PARA COMEÇAR A VENDER!', 'Simulador Caixa & Subsídios'],
      commonMistakes: 'Ficar apenas nesta tela: ela é um resumo inicial, a rotina de vendas acontece no Kanban e no Simulador.',
    },
    {
      id: 'dashboard',
      title: 'Dashboard Gerencial (Gráficos, KPIs e Metas)',
      targetTab: 'dashboard',
      category: 'gestao',
      icon: Award,
      badge: 'Gestão à Vista',
      forWho: 'Gestores, Diretoria e Corretores',
      objective: 'Acompanhar em tempo real os gráficos de vendas do mês, comissões pendentes, leads convertidos hoje e metas alcançadas.',
      howItWorks: 'Calcula automaticamente todos os contratos assinados no mês, percentual de meta atingida da equipe e gráficos comparativos.',
      stepByStep: [
        { step: '1', action: 'Confira os cards de indicadores no topo: Vendas do Mês, Comissões a Pagar e Conversões de Hoje.' },
        { step: '2', action: 'Analise os gráficos de barras e metas para identificar o ritmo de fechamento da equipe.' },
        { step: '3', action: 'Use os filtros de data para comparar a produtividade com semanas anteriores.' },
      ],
      keyButtons: ['Filtros por Período', 'Exportar Gráfico', 'Ver Detalhes da Meta'],
      commonMistakes: 'Não acompanhar as comissões pendentes para conferir se as pastas já foram validadas pelo correspondente.',
    },
    {
      id: 'simulador',
      title: `Simulador Caixa & Engenharia Financeira (${liveStats.subsidioNome})`,
      targetTab: 'simulador',
      category: 'financeiro',
      icon: Calculator,
      badge: 'Coração Comercial',
      forWho: 'Todos os Corretores e Gestores',
      objective: 'Montar a proposta de pagamento perfeita que caiba no bolso do cliente, abatendo os subsídios e parcelando a entrada.',
      howItWorks: 'Você informa o valor do lote, a renda do cliente, o FGTS e o valor financiado pela Caixa. O sistema calcula a entrada líquida e permite distribuir em Atos 1, 2 e 3 e Séries de Parcelas Mensais.',
      stepByStep: [
        { step: '1', action: 'Selecione a Unidade desejada na lista ou digite o valor do imóvel.' },
        { step: '2', action: 'Preencha os valores de financiamento aprovado, FGTS e Subsídios (MCMV e Estadual).' },
        { step: '3', action: 'Ajuste os Atos de entrada (Ato 1 à vista, Ato 2 em 30 dias e Ato 3 em 60 dias).' },
        { step: '4', action: 'Defina a quantidade de parcelas mensais e clique em "Copiar Texto p/ WhatsApp" ou "Imprimir Proposta".' },
      ],
      keyButtons: ['Copiar Texto p/ WhatsApp', 'Imprimir Proposta / PDF', 'Solicitar Aprovação da Diretoria (Mesa)'],
      commonMistakes: 'Ultrapassar 30% do comprometimento de renda familiar. A Caixa Econômica Federal reprova propostas que comprometam mais de um terço da renda.',
    },
    {
      id: 'tabela_vendas',
      title: `Tabela de Vendas (${liveStats.totalUnits} Unidades)`,
      targetTab: 'tabela_vendas',
      category: 'vendas',
      icon: Building,
      badge: 'Estoque Completo',
      forWho: 'Corretores (quando liberada pelo Administrador)',
      objective: 'Consultar todas as 877 unidades residenciais do loteamento Jardim Vivência com filtros inteligentes.',
      howItWorks: 'Permite filtrar por Quadra, Número do Lote, Nome da Rua, Metragem quadrada e Faixas de Renda (Grupo A, B ou C).',
      stepByStep: [
        { step: '1', action: 'Digite o número da quadra ou nome da rua no campo de pesquisa rápida.' },
        { step: '2', action: 'Verifique se o lote está Verde (Disponível), Amarelo (Reservado) ou Azul (Vendido).' },
        { step: '3', action: 'Clique no botão "Simular" da linha para levar o lote já preenchido ao simulador.' },
      ],
      keyButtons: ['Simular', 'Filtro por Quadra/Rua', 'Ativar para Líderes (Admin)'],
      commonMistakes: 'Oferecer ao cliente uma unidade que já está amarela (reservada) sem antes consultar o gestor.',
    },
    {
      id: 'espelho_vendas',
      title: 'Espelho de Vendas 3D (Mapa Interativo de Quadras)',
      targetTab: 'espelho_vendas',
      category: 'vendas',
      icon: MapPin,
      badge: 'Visual & Mapa',
      forWho: 'Corretores e Gestores em atendimento no plantão',
      objective: 'Mostrar visualmente ao cliente no tablet ou monitor a localização exata do lote dentro do bairro.',
      howItWorks: 'Renderiza as quadras e os lotes em formato visual com códigos de cores em tempo real.',
      stepByStep: [
        { step: '1', action: 'Clique sobre a Quadra desejada no mapa para dar zoom.' },
        { step: '2', action: 'Identifique os lotes disponíveis (Verdes) e consulte frente, fundo e orientação solar.' },
        { step: '3', action: 'Clique sobre o lote para abrir a janela de reserva ou simulação.' },
      ],
      keyButtons: ['Reservar Lote', 'Simular Este Lote', 'Filtro de Status'],
      commonMistakes: 'Esquecer de atualizar a página se estiver muito tempo sem recarregar durante dias de grande movimento de vendas.',
    },
    {
      id: 'kanban',
      title: 'Funil de Vendas CRM (Kanban)',
      targetTab: 'kanban',
      category: 'crm',
      icon: Layers,
      badge: 'Gestão de Clientes',
      forWho: 'Todos os Corretores e Gestores',
      objective: 'Gerenciar a jornada de cada cliente desde o primeiro "olá" até a assinatura do contrato e entrega das chaves.',
      howItWorks: 'Funciona como um quadro com colunas: Pré-Cadastro ➔ Em Atendimento ➔ Visita Agendada ➔ Análise CEF ➔ Proposta Aprovada ➔ Contrato Assinado. Você arrasta o cliente de uma coluna para a outra conforme a negociação avança.',
      stepByStep: [
        { step: '1', action: 'Cadastre o cliente clicando em "+ Novo Lead".' },
        { step: '2', action: 'Após ligar e qualificar o interesse, arraste o card dele para "Em Atendimento".' },
        { step: '3', action: 'Quando ele marcar visita ao plantão, arraste para "Visita Agendada" e adicione a data.' },
        { step: '4', action: 'Clique no nome do cliente para anotar observações, documentos entregues e simulações feitas.' },
      ],
      keyButtons: ['+ Novo Lead', 'Filtrar por Corretor', 'Arrastar e Soltar (Drag & Drop)', 'Aplicar Fifty'],
      commonMistakes: 'Deixar clientes sem atualização por mais de 7 dias: o sistema avisa e o cliente pode ser encaminhado para a Caixa de Leads livre!',
    },
    {
      id: 'caixa_leads',
      title: 'Caixa de Leads (Pool Livre de Resgate)',
      targetTab: 'caixa_leads',
      category: 'crm',
      icon: Inbox,
      badge: 'Oportunidades Livres',
      forWho: 'Corretores ativos em busca de novos clientes',
      objective: 'Democratizar o atendimento: clientes que ficaram parados sem retorno de outro corretor vão para esta caixa aberta.',
      howItWorks: 'Qualquer corretor pode acessar a lista, analisar o perfil daquele cliente e clicar em "Resgatar Lead" para torná-lo seu.',
      stepByStep: [
        { step: '1', action: 'Acesse a aba "Caixa de Leads".' },
        { step: '2', action: 'Veja a lista de clientes disponíveis com histórico e motivo do descarte anterior.' },
        { step: '3', action: 'Clique no botão "Resgatar Lead": o cliente vai direto para o seu Funil Kanban particular.' },
        { step: '4', action: 'Faça contato imediato para resgatar o interesse de compra do cliente.' },
      ],
      keyButtons: ['Resgatar Lead para Minha Carteira', 'Filtro por Data de Inatividade'],
      commonMistakes: 'Resgatar muitos clientes ao mesmo tempo e não conseguir ligar para todos no mesmo dia.',
    },
    {
      id: 'plantao',
      title: 'Plantão de Vendas, Escalas & Roleta da Vez',
      targetTab: 'plantao',
      category: 'plantao',
      icon: Dices,
      badge: 'Equidade no Plantão',
      forWho: 'Corretores escalados para o plantão físico e Gestores',
      objective: 'Organizar quem atende o cliente que entra pela porta do estande de vendas, de forma 100% justa e sem brigas.',
      howItWorks: 'Os corretores fazem check-in de chegada. O gestor clica em Sortear Roleta. O primeiro da fila atende o primeiro cliente que chegar. Ao iniciar o atendimento, ele vai para o final da fila e o segundo vira o primeiro.',
      stepByStep: [
        { step: '1', action: 'Chegue ao plantão e clique em "Check-in de Presença".' },
        { step: '2', action: 'Acompanhe na tela grande quem é o Corretor da Vez (#1).' },
        { step: '3', action: 'Quando o cliente entrar, o corretor da vez o recebe e o gestor clica em "Atendeu" para rodar a fila.' },
        { step: '4', action: 'Na aba Escalas, consulte previamente em quais dias você foi sorteado para trabalhar.' },
      ],
      keyButtons: ['Check-in', 'Sortear Roleta', 'Atendeu (Passar a Vez)', 'Sorteio Único / Período', 'Exportar Grade WhatsApp'],
      commonMistakes: 'Chegar atrasado ao plantão: o sistema sinaliza status "Atrasado" e você perde a prioridade no sorteio inicial.',
    },
    {
      id: 'vivi',
      title: 'Vivi — Assistente de Inteligência Artificial Comercial',
      targetTab: 'vivi',
      category: 'vendas',
      icon: Sparkles,
      badge: 'Gemini 2.5 Integrada',
      forWho: 'Todos os Corretores e Gestores',
      objective: 'Escrever textos profissionais, persuasivos e personalizados para convencer o cliente a comprar no Jardim Vivência.',
      howItWorks: 'A Vivi conhece todas as regras do loteamento, as tabelas de financiamento da Caixa e os subsídios estaduais. Você clica em um atalho ou digita sua dúvida e ela responde em segundos.',
      stepByStep: [
        { step: '1', action: 'Clique nos botões de atalho: "Quebrar Objeção de Entrada", "Convite para o Plantão" ou "Como Funciona o Subsídio".' },
        { step: '2', action: 'Ou digite no chat: "O cliente tem renda de R$ 2.400 e está com medo da parcela. Crie uma mensagem amigável para ele".' },
        { step: '3', action: 'Clique no botão de copiar da resposta da Vivi e cole direto no WhatsApp do seu cliente.' },
      ],
      keyButtons: ['+ Nova Conversa', 'Copiar Mensagem', 'Atalhos Rápidos de Prompt'],
      commonMistakes: 'Esquecer de trocar o nome do cliente antes de enviar a mensagem gerada.',
    },
    {
      id: 'comissoes',
      title: 'Comissões & Repasses de Honorários (Regras de Fifty)',
      targetTab: 'comissoes',
      category: 'financeiro',
      icon: DollarSign,
      badge: 'Transparência Financeira',
      forWho: 'Corretores, Gestores e Diretoria',
      objective: 'Acompanhar cada centavo de comissão gerado pelas vendas, com status de liberação e divisão clara de Fifty.',
      howItWorks: 'Toda venda aprovada gera automaticamente uma comissão com base na taxa cadastrada no corretor (ex: 2.0%). Mostra comissões Pendentes (aguardando espelho Caixa), Aprovadas e Pagas.',
      stepByStep: [
        { step: '1', action: 'Veja o total a receber no card "Comissões Pendentes" e "Comissões Liquidadas".' },
        { step: '2', action: 'Consulte as vendas divididas em Fifty (50% captador / 50% fechador).' },
        { step: '3', action: 'Clique em "Imprimir Extrato" para obter o comprovante detalhado de honorários.' },
      ],
      keyButtons: ['Imprimir Extrato', 'Filtrar por Status', 'Ver Contrato Associado'],
      commonMistakes: 'Cobrar liberação de comissão antes de o contrato estar assinado pela Caixa e protocolado na construtora.',
    },
  ];

  // Plain Portuguese Glossary of Real Estate Terms
  const glossaryTerms = [
    {
      term: 'VGV (Valor Geral de Vendas)',
      simpleMeaning: 'É a soma total do valor de todas as unidades vendidas ou em estoque.',
      example: 'Se você vendeu 5 lotes de R$ 200.000 cada, seu VGV vendido é de R$ 1.000.000,00.',
    },
    {
      term: 'Fifty (50 / 50)',
      simpleMeaning: 'É a divisão amigável e oficial da comissão entre dois corretores parceiros.',
      example: 'O Corretor Lucas captou o cliente na internet, mas quem atendeu no plantão e fechou a venda foi a Corretora Mariana. A comissão é dividida meio a meio (50% para cada).',
    },
    {
      term: 'Roleta da Vez',
      simpleMeaning: 'Sistema de fila eletrônica para decidir qual corretor atende o próximo cliente que entra no estande.',
      example: 'Quem está na posição #1 atende o cliente que acabou de chegar. Assim que inicia o atendimento, ele vai para o fim da fila para dar a vez aos colegas.',
    },
    {
      term: 'Atos 1, 2 e 3 (Entrada Facilitada)',
      simpleMeaning: 'Parcelamento inicial da entrada do cliente para não pesar no bolso.',
      example: 'Ato 1 é pago no dia da assinatura, Ato 2 em 30 dias e Ato 3 em 60 dias. O resto da entrada vira parcelas mensais.',
    },
    {
      term: 'Subsídio Estadual',
      simpleMeaning: `Ajuda financeira a fundo perdido concedida pelo governo do estado (${liveStats.subsidioNome}) para abater a entrada.`,
      example: 'Uma família elegível recebe R$ 20.000,00 de desconto direto na entrada. O cliente não precisa devolver esse dinheiro.',
    },
    {
      term: 'MCMV (Minha Casa Minha Vida)',
      simpleMeaning: 'Programa habitacional federal que concede juros mais baixos e subsídios adicionais conforme a faixa de renda familiar.',
      example: 'Famílias com renda de até 2 ou 3 salários mínimos recebem subsídio federal para abater o saldo de financiamento da Caixa.',
    },
    {
      term: 'Comprometimento de Renda (Máx 30%)',
      simpleMeaning: 'Regra bancária que proíbe a parcela do financiamento de ser maior do que 30% da renda comprovada da família.',
      example: 'Se a renda bruta da família é R$ 3.000,00 por mês, a parcela máxima permitida pela Caixa é de R$ 900,00.',
    },
    {
      term: 'Caixa de Leads (Pool Livre)',
      simpleMeaning: 'Lugar onde ficam os clientes que não foram atendidos no prazo e foram liberados para qualquer outro corretor assumir.',
      example: 'Se um corretor esqueceu de ligar para o cliente por mais de 7 dias, o cliente vai para a Caixa de Leads para ser resgatado.',
    },
    {
      term: 'Aprovação de Mesa da Diretoria',
      simpleMeaning: 'Autorização especial concedida pelos diretores para propostas com descontos ou prazos diferenciados.',
      example: 'O cliente quer dar menos entrada ou parcelar em mais meses: a proposta vai para a Mesa e o Diretor aprova com 1 clique.',
    },
  ];

  // Frequently Asked Questions (FAQ) for Beginners
  const faqs = [
    {
      question: 'Esqueci minha senha de acesso, como entrar?',
      answer:
        'Na tela de login, clique no link "Esqueci minha senha". Digite seu e-mail cadastrado e informe a nova senha desejada. Se preferir, solicite ao Gestor ou Administrador para clicar em "Restaurar Senha Padrão" na aba de Usuários: sua senha voltará para "admin".',
    },
    {
      question: 'Como sei se o cliente tem direito ao Subsídio Estadual de R$ 20.000?',
      answer:
        `O programa ${liveStats.subsidioNome} atende famílias que não possuem outro imóvel no nome e cuja renda familiar bruta esteja dentro do limite estadual (geralmente até 3 salários mínimos). Ao digitar a renda no Simulador Caixa, o sistema avisa o enquadramento na hora.`,
    },
    {
      question: 'Por que meu cliente sumiu do meu Funil e foi para a Caixa de Leads?',
      answer:
        'O OTS Master CRM possui regra de proteção contra abandono comercial. Se um lead ficar em pré-cadastro sem nenhuma nota, ligação registrada ou avanço por mais de 7 a 15 dias, ele é transferido para a Caixa de Leads livre para que outro colega possa resgatar e fechar.',
    },
    {
      question: 'Como faço para imprimir a proposta em PDF sem cortar linhas nem repetir folhas?',
      answer:
        'Graças ao novo motor de impressão em iframe isolado, basta clicar no botão "Imprimir Proposta / Salvar PDF" no Simulador. Escolha a impressora desejada ou selecione "Salvar como PDF" no navegador. O relatório sai em formato A4 limpo, proporcional e sem cortes.',
    },
    {
      question: 'Como funciona a divisão de comissão se eu ajudar outro corretor a fechar?',
      answer:
        'Abra o card do cliente no Funil, clique no botão "Aplicar Fifty", selecione o nome do corretor parceiro e confirme. O sistema dividirá automaticamente a comissão 50/50 e criará dois lançamentos transparentes no extrato de comissões.',
    },
  ];

  // Filtered Buttons Dictionary
  const filteredButtons = useMemo(() => {
    return buttonsDictionary.filter((btn) => {
      const matchSearch =
        !buttonSearchQuery.trim() ||
        btn.name.toLowerCase().includes(buttonSearchQuery.toLowerCase()) ||
        btn.whatItDoes.toLowerCase().includes(buttonSearchQuery.toLowerCase()) ||
        btn.simpleExplanation.toLowerCase().includes(buttonSearchQuery.toLowerCase()) ||
        btn.screenName.toLowerCase().includes(buttonSearchQuery.toLowerCase());

      const matchModule =
        buttonModuleFilter === 'todos' ||
        btn.module.toLowerCase().includes(buttonModuleFilter.toLowerCase()) ||
        btn.screenName.toLowerCase().includes(buttonModuleFilter.toLowerCase());

      return matchSearch && matchModule;
    });
  }, [buttonsDictionary, buttonSearchQuery, buttonModuleFilter]);

  // Filtered Modules
  const filteredModules = useMemo(() => {
    return modulesExplanation.filter((mod) => {
      if (!screenSearchQuery.trim()) return true;
      const q = screenSearchQuery.toLowerCase();
      return (
        mod.title.toLowerCase().includes(q) ||
        mod.objective.toLowerCase().includes(q) ||
        mod.howItWorks.toLowerCase().includes(q) ||
        mod.forWho.toLowerCase().includes(q)
      );
    });
  }, [modulesExplanation, screenSearchQuery]);

  const copyButtonDetail = (btn: ManualButtonDetail) => {
    const text = `Botão: ${btn.name}\nOnde fica: ${btn.screenName}\nPara que serve: ${btn.whatItDoes}\nExplicação simples: ${btn.simpleExplanation}`;
    navigator.clipboard.writeText(text);
    setCopiedButtonId(btn.id);
    setTimeout(() => setCopiedButtonId(null), 2500);
  };

  return (
    <div className="p-4 lg:p-8 space-y-6 max-w-7xl mx-auto animate-in fade-in duration-300">
      {/* Top Banner with Real-time Auto-Update Notice */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-emerald-950 to-slate-950 text-white p-6 sm:p-8 shadow-2xl border border-emerald-500/20">
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-3 max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-xs font-bold backdrop-blur-md">
              <RefreshCw className="w-4 h-4 text-emerald-400 animate-spin" style={{ animationDuration: '6s' }} />
              <span>Manual Vivo • Atualizado Automaticamente a Cada Alteração no App</span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-white leading-tight">
              Manual de Instruções Descomplicado & Guia de Botões
            </h1>

            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-normal">
              Aprenda de maneira simples, sem termos difíceis, como funciona o <strong>{liveStats.empreendimento}</strong>, o que faz cada botão e como fechar vendas do primeiro contato à assinatura do contrato.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px] text-slate-300">
              <span className="flex items-center gap-1.5 bg-white/10 px-3 py-1 rounded-lg backdrop-blur-xs">
                <Clock className="w-3.5 h-3.5 text-emerald-400" />
                <span className="capitalize">{currentDateTime || 'Sincronizado Agora'}</span>
              </span>
              <span className="flex items-center gap-1.5 bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 px-3 py-1 rounded-lg font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>Banco de Dados Firestore Conectado</span>
              </span>
            </div>
          </div>

          {/* Quick stats snapshot */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 gap-2.5 bg-slate-900/80 p-4 rounded-2xl border border-emerald-500/20 text-xs">
            <div className="p-2.5 bg-slate-800/80 rounded-xl border border-slate-700/60">
              <span className="text-[10px] text-slate-400 block font-medium">Unidades no Loteamento</span>
              <span className="text-lg font-black text-emerald-400">{liveStats.totalUnits}</span>
            </div>
            <div className="p-2.5 bg-slate-800/80 rounded-xl border border-slate-700/60">
              <span className="text-[10px] text-slate-400 block font-medium">Leads em Atendimento</span>
              <span className="text-lg font-black text-teal-300">{liveStats.totalLeads}</span>
            </div>
            <div className="p-2.5 bg-slate-800/80 rounded-xl border border-slate-700/60">
              <span className="text-[10px] text-slate-400 block font-medium">Caixa de Leads Livre</span>
              <span className="text-lg font-black text-amber-300">{liveStats.totalCaixa}</span>
            </div>
            <div className="p-2.5 bg-slate-800/80 rounded-xl border border-slate-700/60">
              <span className="text-[10px] text-slate-400 block font-medium">Corretores Ativos</span>
              <span className="text-lg font-black text-indigo-300">{liveStats.totalCorretores}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs for the Manual */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 border-b border-slate-200 dark:border-slate-800 scrollbar-none">
        <button
          onClick={() => setActiveManualTab('iniciante')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
            activeManualTab === 'iniciante'
              ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
          }`}
        >
          <Zap className="w-4 h-4" />
          <span>1. Comece Aqui (Guia Fácil)</span>
        </button>

        <button
          onClick={() => setActiveManualTab('botoes')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
            activeManualTab === 'botoes'
              ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
          }`}
        >
          <MousePointerClick className="w-4 h-4" />
          <span>2. Dicionário de Botões ({buttonsDictionary.length})</span>
        </button>

        <button
          onClick={() => setActiveManualTab('telas')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
            activeManualTab === 'telas'
              ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
          }`}
        >
          <Compass className="w-4 h-4" />
          <span>3. Guia de Telas & Telas do Menu</span>
        </button>

        <button
          onClick={() => setActiveManualTab('termos')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
            activeManualTab === 'termos'
              ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>4. O que Significa Cada Termo?</span>
        </button>

        <button
          onClick={() => setActiveManualTab('faq')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
            activeManualTab === 'faq'
              ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
          }`}
        >
          <HelpCircle className="w-4 h-4" />
          <span>5. Dúvidas Frequentes (FAQ)</span>
        </button>

        <button
          onClick={() => setActiveManualTab('status')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
            activeManualTab === 'status'
              ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
          }`}
        >
          <Database className="w-4 h-4" />
          <span>6. Status Vivo & Mudanças Recentes</span>
        </button>
      </div>

      {/* TAB 1: BEGINNER GUIDE */}
      {activeManualTab === 'iniciante' && (
        <div className="space-y-6">
          {/* Plain explanation for laypeople */}
          <div className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-emerald-100 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <Lightbulb className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                  Como funciona nosso aplicativo? (Visão Simples)
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                  Entenda o caminho de uma venda do início ao fim em apenas 5 minutos de leitura.
                </p>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 space-y-3 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              <p>
                Imagine o <strong>OTS Master CRM</strong> como uma <strong>esteira inteligente de vendas</strong>. O objetivo principal do aplicativo é fazer você vender mais lotes e casas no loteamento Jardim Vivência, garantindo que nenhum cliente fique sem resposta e que você receba suas comissões de forma 100% segura.
              </p>
              <p>
                <strong>Tudo acontece em 5 etapas muito fáceis:</strong>
              </p>
            </div>

            {/* 5 Big Steps */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="bg-white dark:bg-slate-800/80 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-2xs space-y-3">
                <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white font-black flex items-center justify-center text-sm">
                  1
                </div>
                <h3 className="font-bold text-slate-900 dark:text-white text-sm">
                  Primeiro Acesso & Sua Senha
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Todos os usuários começam com a senha provisória <strong>admin</strong>. Assim que entrar, clique no seu nome no canto superior direito e mude para sua senha pessoal.
                </p>
                <button
                  onClick={() => setActiveTab('boas_vindas')}
                  className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1 hover:underline"
                >
                  <span>Ver tela inicial</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="bg-white dark:bg-slate-800/80 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-2xs space-y-3">
                <div className="w-8 h-8 rounded-xl bg-teal-600 text-white font-black flex items-center justify-center text-sm">
                  2
                </div>
                <h3 className="font-bold text-slate-900 dark:text-white text-sm">
                  Simulação de Financiamento Caixa
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  O cliente quer saber: "Quanto eu vou pagar por mês?". Vá ao <strong>Simulador</strong>, coloque a renda dele e veja o valor exato da entrada, dos subsídios e das parcelas.
                </p>
                <button
                  onClick={() => setActiveTab('simulador')}
                  className="text-xs font-bold text-teal-600 dark:text-teal-400 flex items-center gap-1 hover:underline"
                >
                  <span>Abrir Simulador CEF</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="bg-white dark:bg-slate-800/80 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-2xs space-y-3">
                <div className="w-8 h-8 rounded-xl bg-cyan-600 text-white font-black flex items-center justify-center text-sm">
                  3
                </div>
                <h3 className="font-bold text-slate-900 dark:text-white text-sm">
                  Escolha do Lote no Mapa 3D
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Abra o <strong>Espelho de Vendas 3D</strong> ou a <strong>Tabela de 877 Unidades</strong>. Mostre ao cliente onde fica o lote (lote verde é livre, amarelo é reservado, azul é vendido).
                </p>
                <button
                  onClick={() => setActiveTab('espelho_vendas')}
                  className="text-xs font-bold text-cyan-600 dark:text-cyan-400 flex items-center gap-1 hover:underline"
                >
                  <span>Ver Mapa do Loteamento</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="bg-white dark:bg-slate-800/80 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-2xs space-y-3">
                <div className="w-8 h-8 rounded-xl bg-purple-600 text-white font-black flex items-center justify-center text-sm">
                  4
                </div>
                <h3 className="font-bold text-slate-900 dark:text-white text-sm">
                  Acompanhar no Funil Kanban
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Cadastre o cliente clicando em "+ Novo Lead". Conforme ele avançar (visita agendada, documentos enviados, aprovado pela Caixa), basta arrastar o card dele para a direita.
                </p>
                <button
                  onClick={() => setActiveTab('kanban')}
                  className="text-xs font-bold text-purple-600 dark:text-purple-400 flex items-center gap-1 hover:underline"
                >
                  <span>Ir para o Funil</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="bg-white dark:bg-slate-800/80 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-2xs space-y-3">
                <div className="w-8 h-8 rounded-xl bg-amber-600 text-white font-black flex items-center justify-center text-sm">
                  5
                </div>
                <h3 className="font-bold text-slate-900 dark:text-white text-sm">
                  Plantão de Vendas & Roleta
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  No dia do seu plantão, faça "Check-in". A roleta sorteia quem é o primeiro a atender. Se você fechar a venda, o contrato é emitido e sua comissão entra na aba Comissões.
                </p>
                <button
                  onClick={() => setActiveTab('plantao')}
                  className="text-xs font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1 hover:underline"
                >
                  <span>Ver Roleta do Plantão</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="bg-gradient-to-br from-purple-500/10 to-indigo-500/10 p-5 rounded-2xl border border-purple-200 dark:border-purple-800/50 shadow-2xs space-y-3">
                <div className="w-8 h-8 rounded-xl bg-purple-700 text-white font-black flex items-center justify-center text-sm">
                  ✨
                </div>
                <h3 className="font-bold text-slate-900 dark:text-white text-sm">
                  Dúvida de Vendas? Chame a Vivi!
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Não sabe como convencer o cliente? Abra a <strong>Vivi IA</strong>. Ela escreve mensagens profissionais de WhatsApp para você copiar e colar com 1 clique!
                </p>
                <button
                  onClick={() => setActiveTab('vivi')}
                  className="text-xs font-bold text-purple-600 dark:text-purple-400 flex items-center gap-1 hover:underline"
                >
                  <span>Conversar com a Vivi IA</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: COMPLETE BUTTONS DICTIONARY */}
      {activeManualTab === 'botoes' && (
        <div className="space-y-6">
          {/* Search & Filter Bar */}
          <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <MousePointerClick className="w-5 h-5 text-emerald-600" />
                  <span>Dicionário de Botões e Ações do Sistema</span>
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Ficou em dúvida sobre o que acontece se clicar em um botão? Procure abaixo:
                </p>
              </div>
              <span className="text-xs font-bold px-3 py-1 bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 rounded-full border border-emerald-300 dark:border-emerald-800 self-start sm:self-auto">
                {filteredButtons.length} botões mapeados
              </span>
            </div>

            <div className="flex flex-col md:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Pesquisar botão (ex: WhatsApp, Simular, Roleta, Fifty, Resgatar, Mesa, Check-in)..."
                  value={buttonSearchQuery}
                  onChange={(e) => setButtonSearchQuery(e.target.value)}
                  className="w-full pl-9.5 pr-4 py-2.5 rounded-xl text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                />
                {buttonSearchQuery && (
                  <button
                    onClick={() => setButtonSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-600"
                  >
                    Limpar
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-slate-400 shrink-0" />
                <select
                  value={buttonModuleFilter}
                  onChange={(e) => setButtonModuleFilter(e.target.value)}
                  className="text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 rounded-xl px-3 py-2.5 outline-hidden focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="todos">Todos os Módulos</option>
                  <option value="simulador">Simulador CEF</option>
                  <option value="plantao">Plantão & Roleta</option>
                  <option value="crm">CRM / Kanban</option>
                  <option value="tabela">Tabela & Espelho</option>
                  <option value="caixa">Caixa de Leads</option>
                  <option value="navbar">Barra Superior / Menus</option>
                </select>
              </div>
            </div>
          </div>

          {/* Buttons Cards List */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredButtons.map((btn) => (
              <div
                key={btn.id}
                className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs hover:border-emerald-500/50 transition-all space-y-4 flex flex-col justify-between"
              >
                <div className="space-y-3">
                  {/* Button visual representation */}
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-md">
                      Onde fica: {btn.screenName}
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                      Permissão: {btn.role}
                    </span>
                  </div>

                  {/* Visual preview of how the button looks */}
                  <div className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-dashed border-slate-200 dark:border-slate-700 flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-500 dark:text-slate-400">Como é na tela:</span>
                    <div className={`px-3 py-1.5 rounded-xl text-xs flex items-center gap-1.5 shadow-2xs ${btn.buttonStyle}`}>
                      <span>{btn.name}</span>
                    </div>
                  </div>

                  {/* Simple plain text explanations */}
                  <div className="space-y-2 text-xs">
                    <div>
                      <strong className="text-slate-900 dark:text-white block font-bold">O que faz quando você clica:</strong>
                      <p className="text-slate-600 dark:text-slate-300 mt-0.5 leading-relaxed">
                        {btn.whatItDoes}
                      </p>
                    </div>

                    <div className="bg-emerald-50/60 dark:bg-emerald-950/30 p-2.5 rounded-xl border border-emerald-100 dark:border-emerald-900/40">
                      <strong className="text-emerald-900 dark:text-emerald-300 block font-bold text-[11px]">
                        💡 Explicação para leigos:
                      </strong>
                      <p className="text-emerald-800 dark:text-emerald-200 mt-0.5 text-[11px] leading-relaxed">
                        {btn.simpleExplanation}
                      </p>
                    </div>

                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      <strong>Quando usar:</strong> {btn.whenToUse}
                    </div>
                  </div>
                </div>

                {/* Bottom Actions */}
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  {btn.targetTab ? (
                    <button
                      onClick={() => setActiveTab(btn.targetTab as any)}
                      className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
                    >
                      <span>Ir até esta tela</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  ) : <div />}

                  <button
                    onClick={() => copyButtonDetail(btn)}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                    title="Copiar explicação"
                  >
                    {copiedButtonId === btn.id ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-500" />
                        <span className="text-emerald-500">Copiado!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copiar dica</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: SCREEN-BY-SCREEN TOUR */}
      {activeManualTab === 'telas' && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
                <Compass className="w-5 h-5 text-emerald-600" />
                <span>Para que serve cada tela do menu lateral?</span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Clique sobre qualquer tela para abrir o passo a passo completo e saber como operar.
              </p>
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Buscar tela por nome ou objetivo..."
                value={screenSearchQuery}
                onChange={(e) => setScreenSearchQuery(e.target.value)}
                className="w-full pl-9.5 pr-4 py-2 rounded-xl text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-hidden"
              />
            </div>
          </div>

          <div className="space-y-3">
            {filteredModules.map((mod) => {
              const isExpanded = expandedScreenId === mod.id;
              const Icon = mod.icon;

              return (
                <div
                  key={mod.id}
                  className={`bg-white dark:bg-slate-900 rounded-2xl border transition-all shadow-2xs overflow-hidden ${
                    isExpanded
                      ? 'border-emerald-500/50 ring-1 ring-emerald-500/20'
                      : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div
                    onClick={() => setExpandedScreenId(isExpanded ? null : mod.id)}
                    className="p-5 flex items-start justify-between gap-4 cursor-pointer select-none bg-slate-50/40 dark:bg-slate-800/40 hover:bg-slate-50 dark:hover:bg-slate-800/80 transition-colors"
                  >
                    <div className="flex items-start gap-3.5">
                      <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                        <Icon className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-base font-bold text-slate-900 dark:text-white">
                            {mod.title}
                          </h3>
                          {mod.badge && (
                            <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                              {mod.badge}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                          <strong>Para quem é:</strong> {mod.forWho}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveTab(mod.targetTab as any);
                        }}
                        className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800"
                      >
                        <span>Abrir Tela</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                      <div className="w-7 h-7 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-500 flex items-center justify-center">
                        {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </div>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="p-6 border-t border-slate-100 dark:border-slate-800/80 space-y-5 text-xs text-slate-700 dark:text-slate-300 animate-in fade-in duration-200">
                      {/* Objective */}
                      <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 space-y-1">
                        <strong className="text-slate-900 dark:text-white block font-bold text-xs">
                          🎯 Qual é o objetivo desta tela?
                        </strong>
                        <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                          {mod.objective}
                        </p>
                      </div>

                      {/* How it works */}
                      <div>
                        <strong className="text-slate-900 dark:text-white block font-bold text-xs mb-1">
                          ⚙️ Como ela funciona na prática:
                        </strong>
                        <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                          {mod.howItWorks}
                        </p>
                      </div>

                      {/* Step by step */}
                      <div className="space-y-2">
                        <strong className="text-slate-900 dark:text-white block font-bold text-xs uppercase tracking-wider">
                          📋 Passo a Passo de Utilização:
                        </strong>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                          {mod.stepByStep.map((s, idx) => (
                            <div
                              key={idx}
                              className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 flex items-start gap-2.5"
                            >
                              <span className="w-5 h-5 rounded-md bg-emerald-600 text-white font-bold flex items-center justify-center shrink-0 text-xs">
                                {s.step}
                              </span>
                              <span className="text-slate-700 dark:text-slate-300 leading-relaxed">
                                {s.action}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Main buttons in this screen */}
                      <div className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200 dark:border-slate-700 flex flex-wrap items-center gap-2">
                        <span className="font-bold text-slate-900 dark:text-white text-[11px]">
                          🕹️ Botões principais que você encontra nesta tela:
                        </span>
                        {mod.keyButtons.map((kb, kIdx) => (
                          <span
                            key={kIdx}
                            className="px-2.5 py-1 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg font-semibold text-[11px] text-emerald-700 dark:text-emerald-300"
                          >
                            {kb}
                          </span>
                        ))}
                      </div>

                      {/* Common mistake alert */}
                      <div className="p-3 bg-rose-50 dark:bg-rose-950/30 rounded-xl border border-rose-200 dark:border-rose-900/60 text-rose-900 dark:text-rose-200 text-xs flex items-start gap-2">
                        <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                        <div>
                          <strong>Atenção (Erro comum de iniciantes):</strong> {mod.commonMistakes}
                        </div>
                      </div>

                      {/* Direct jump button */}
                      <div className="pt-2">
                        <button
                          onClick={() => setActiveTab(mod.targetTab as any)}
                          className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-2 cursor-pointer shadow-sm"
                        >
                          <span>Acessar a tela "{mod.title}" Agora</span>
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 4: GLOSSARY OF TERMS */}
      {activeManualTab === 'termos' && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-6">
            <div>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
                <BookOpen className="w-6 h-6 text-emerald-600" />
                <span>Glossário Imobiliário Descomplicado</span>
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
                Nunca mais fique sem entender uma sigla ou jargão falado no plantão de vendas.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {glossaryTerms.map((g, idx) => (
                <div
                  key={idx}
                  className="bg-slate-50 dark:bg-slate-800/60 p-5 rounded-2xl border border-slate-200 dark:border-slate-700/80 space-y-3 flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      {g.term}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
                      {g.simpleMeaning}
                    </p>
                  </div>

                  <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-emerald-200 dark:border-emerald-900/60 text-[11px] text-emerald-900 dark:text-emerald-300">
                    <strong className="block font-bold">Exemplo prático:</strong>
                    <span className="text-slate-600 dark:text-slate-300">{g.example}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: FAQ */}
      {activeManualTab === 'faq' && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-6">
            <div>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
                <HelpCircle className="w-6 h-6 text-emerald-600" />
                <span>Perguntas Mais Frequentes dos Corretores</span>
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
                Respostas rápidas e diretas para os problemas mais comuns do dia a dia.
              </p>
            </div>

            <div className="space-y-4">
              {faqs.map((faq, idx) => (
                <div
                  key={idx}
                  className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2"
                >
                  <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                    <span className="w-6 h-6 rounded-lg bg-emerald-600 text-white font-bold flex items-center justify-center text-xs shrink-0">
                      ?
                    </span>
                    <span>{faq.question}</span>
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed pl-8">
                    {faq.answer}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 6: LIVE SYSTEM HEALTH & CHANGELOG */}
      {activeManualTab === 'status' && (
        <div className="space-y-6">
          {/* Real-time synchronization card */}
          <div className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <Database className="w-5 h-5 text-emerald-600" />
                  <span>Status Vivo dos Dados em Tempo Real</span>
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Este manual lê diretamente as configurações do seu banco de dados Firestore.
                </p>
              </div>
              <span className="px-3 py-1 bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 text-xs font-bold rounded-full border border-emerald-300 dark:border-emerald-800">
                100% Sincronizado
              </span>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
              <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700">
                <span className="text-slate-400 font-medium block">Empreendimento Ativo</span>
                <strong className="text-slate-900 dark:text-white text-sm block mt-1">
                  {liveStats.empreendimento}
                </strong>
                <span className="text-[11px] text-slate-500 mt-0.5 block">{liveStats.cidade}</span>
              </div>

              <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700">
                <span className="text-slate-400 font-medium block">Programa Estadual</span>
                <strong className="text-emerald-600 dark:text-emerald-400 text-sm block mt-1">
                  {liveStats.subsidioNome}
                </strong>
                <span className="text-[11px] text-slate-500 mt-0.5 block">
                  Abatimento de até R$ {liveStats.subsidioValor.toLocaleString('pt-BR')}
                </span>
              </div>

              <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700">
                <span className="text-slate-400 font-medium block">Total de Usuários Cadastrados</span>
                <strong className="text-slate-900 dark:text-white text-sm block mt-1">
                  {users.length} usuários
                </strong>
                <span className="text-[11px] text-slate-500 mt-0.5 block">
                  {liveStats.totalCorretores} Corretores • {liveStats.totalGestores} Gestores
                </span>
              </div>

              <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700">
                <span className="text-slate-400 font-medium block">Equipes Comerciais</span>
                <strong className="text-slate-900 dark:text-white text-sm block mt-1">
                  {liveStats.totalEquipes} células ativas
                </strong>
                <span className="text-[11px] text-slate-500 mt-0.5 block">Metas sincronizadas</span>
              </div>
            </div>

            {/* Live Changelog */}
            <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
              <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-emerald-600" />
                <span>Registro Vivo de Melhorias & Atualizações Automáticas:</span>
              </h3>

              <div className="space-y-3">
                <div className="p-4 rounded-2xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800/40 text-xs space-y-1">
                  <div className="flex items-center justify-between">
                    <strong className="font-bold text-emerald-900 dark:text-emerald-300">
                      ✓ Manual Interativo & Dicionário Completo de Botões
                    </strong>
                    <span className="text-[10px] text-emerald-700 dark:text-emerald-400 font-mono">Mais Recente</span>
                  </div>
                  <p className="text-slate-600 dark:text-slate-300 text-[11px] leading-relaxed">
                    Criada aba de instruções dedicada a leigos com busca instantânea de cada botão e função do sistema, termos explicados de modo simples e atualização automática com dados do Firestore.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs space-y-1">
                  <strong className="font-bold text-slate-900 dark:text-white">
                    ✓ Motor de Impressão Multi-Páginas sem Cortes & A4 Perfeito
                  </strong>
                  <p className="text-slate-600 dark:text-slate-400 text-[11px] leading-relaxed">
                    Impressão em iframe isolado que elimina repetições e cortes de parcelas longas no Simulador e na Tabela de Vendas.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs space-y-1">
                  <strong className="font-bold text-slate-900 dark:text-white">
                    ✓ Escalas de Plantão com Sorteio Único ou por Período
                  </strong>
                  <p className="text-slate-600 dark:text-slate-400 text-[11px] leading-relaxed">
                    Distribuição transparente de corretores sem termos confusos, com exportação formatada para o grupo do WhatsApp.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs space-y-1">
                  <strong className="font-bold text-slate-900 dark:text-white">
                    ✓ Dashboard com Indicadores em Tempo Real & Metas
                  </strong>
                  <p className="text-slate-600 dark:text-slate-400 text-[11px] leading-relaxed">
                    Cards de Vendas no Mês, Comissões Pendentes e Leads Convertidos Hoje integrados aos dados do Firestore.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
