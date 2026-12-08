import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { ProposalApprovalRequest } from '../types';
import { formatCurrency } from '../utils/simulatorEngine';
import { 
  ShieldCheck, 
  CheckCircle, 
  XCircle, 
  Clock, 
  Search, 
  FileText, 
  AlertTriangle, 
  MessageSquare,
  User,
  Home,
  Tag,
  DollarSign,
  Copy,
  Check,
  Printer,
  Sparkles,
  ArrowRight,
  Sliders,
  ExternalLink,
  Percent,
  BadgeCheck,
  Send,
  Building2,
  Calendar
} from 'lucide-react';

export const BoardApprovalsView: React.FC = () => {
  const { 
    proposalApprovalRequests = [], 
    updateProposalApprovalRequestStatus, 
    currentUser,
    leads,
    setSelectedLeadForModal,
    setActiveTab,
    settings
  } = useApp();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'todos' | 'pendente' | 'aprovado' | 'aprovado_com_condicao' | 'contraproposta' | 'reprovado'>('todos');
  const [selectedRequest, setSelectedRequest] = useState<ProposalApprovalRequest | null>(null);

  // Decision state
  const [decisionType, setDecisionType] = useState<'aprovado' | 'aprovado_com_condicao' | 'contraproposta' | 'reprovado'>('aprovado');
  const [parecerText, setParecerText] = useState('');
  const [condicoesText, setCondicoesText] = useState('');
  const [contraNovoValor, setContraNovoValor] = useState<number>(0);
  const [contraNovoDesconto, setContraNovoDesconto] = useState<number>(0);
  const [contraNovaEntrada, setContraNovaEntrada] = useState<number>(0);
  const [contraNovasParcelas, setContraNovasParcelas] = useState<number>(12);
  const [contraObs, setContraObs] = useState('');
  
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [printCertificateRequest, setPrintCertificateRequest] = useState<ProposalApprovalRequest | null>(null);

  // Access check: only admins, gestores, or coordenadores can make approval decisions
  const isDecisionMaker = currentUser.role === 'admin' || currentUser.role === 'gestor' || currentUser.role === 'coordenador';

  // Filter requests
  const filteredRequests = proposalApprovalRequests.filter((req) => {
    // If user is a broker, they only see their own requests
    if (currentUser.role === 'corretor' && req.corretorId !== currentUser.id) {
      return false;
    }
    
    // Filter by status
    if (statusFilter !== 'todos' && req.status !== statusFilter) {
      return false;
    }

    // Filter by search query (client name, broker name, or unit identification)
    const query = searchTerm.toLowerCase();
    return (
      req.clienteNome.toLowerCase().includes(query) ||
      req.corretorNome.toLowerCase().includes(query) ||
      req.unidadeIdentificacao.toLowerCase().includes(query) ||
      (req.numeroAprovacao && req.numeroAprovacao.toLowerCase().includes(query))
    );
  });

  const handleCopyProtocol = (protocol: string, id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    navigator.clipboard.writeText(protocol);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2500);
  };

  const handleSelectRequest = (req: ProposalApprovalRequest) => {
    setSelectedRequest(req);
    setParecerText(req.parecerDiretoria || '');
    setCondicoesText(req.condicoesAprovacao || '');
    if (req.contrapropostaDetalhes) {
      setContraNovoValor(req.contrapropostaDetalhes.novoValorFinal || 0);
      setContraNovoDesconto(req.contrapropostaDetalhes.novoDesconto || 0);
      setContraNovaEntrada(req.contrapropostaDetalhes.novaEntradaMinima || 0);
      setContraNovasParcelas(req.contrapropostaDetalhes.novasParcelasQtd || 12);
      setContraObs(req.contrapropostaDetalhes.observacoes || '');
    } else {
      setContraNovoValor(req.valorFinalProposta);
      setContraNovoDesconto(req.descontoRequisitado);
      setContraNovaEntrada(0);
      setContraNovasParcelas(req.qtdParcelasConstrutora || 12);
      setContraObs('');
    }
  };

  const handleExecuteDecision = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRequest) return;

    let contraDetalhes: any = undefined;
    if (decisionType === 'contraproposta') {
      contraDetalhes = {
        novoValorFinal: contraNovoValor || selectedRequest.valorFinalProposta,
        novoDesconto: contraNovoDesconto || 0,
        novaEntradaMinima: contraNovaEntrada || 0,
        novasParcelasQtd: contraNovasParcelas || 12,
        observacoes: contraObs.trim() || undefined,
      };
    }

    const generatedNumber = updateProposalApprovalRequestStatus(
      selectedRequest.id,
      decisionType,
      parecerText.trim(),
      condicoesText.trim(),
      contraDetalhes
    );

    // Update selected request in view
    const updated = {
      ...selectedRequest,
      status: decisionType,
      numeroAprovacao: generatedNumber,
      parecerDiretoria: parecerText.trim(),
      condicoesAprovacao: condicoesText.trim() || undefined,
      contrapropostaDetalhes: contraDetalhes,
      dataResposta: new Date().toISOString(),
      respondidoPorNome: currentUser.name,
    };
    setSelectedRequest(updated);
  };

  const handleOpenClientRecord = (clientId: string, clientName: string) => {
    const lead = leads.find((l) => l.id === clientId || l.nome.toLowerCase() === clientName.toLowerCase());
    if (lead) {
      setSelectedLeadForModal(lead);
    }
  };

  const handleProceedToContract = (req: ProposalApprovalRequest) => {
    setActiveTab('gerador_contrato');
  };

  const getStatusBadge = (status: ProposalApprovalRequest['status']) => {
    switch (status) {
      case 'aprovado':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800 shadow-2xs">
            <CheckCircle className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>Aprovado</span>
          </span>
        );
      case 'aprovado_com_condicao':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-800 shadow-2xs">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
            <span>Com Condições</span>
          </span>
        );
      case 'contraproposta':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-100 dark:bg-blue-950 text-blue-800 dark:text-blue-300 border border-blue-300 dark:border-blue-800 shadow-2xs">
            <Sliders className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
            <span>Contraproposta</span>
          </span>
        );
      case 'reprovado':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-rose-100 dark:bg-rose-950 text-rose-800 dark:text-rose-300 border border-rose-300 dark:border-rose-800 shadow-2xs">
            <XCircle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
            <span>Reprovado</span>
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800">
            <Clock className="w-3.5 h-3.5 animate-pulse" />
            <span>Em Análise</span>
          </span>
        );
    }
  };

  return (
    <div className="p-4 lg:p-8 max-w-7xl mx-auto space-y-6" id="board-approvals-container">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-md">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
                <span>Aprovações da Diretoria Comercial</span>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                  {proposalApprovalRequests.length} registros
                </span>
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {isDecisionMaker 
                  ? 'Avalie propostas, defina contrapropostas, aprove com condições e emita protocolos oficiais vinculados ao cadastro do cliente.'
                  : 'Acompanhe os pareceres da diretoria, números de aprovação e avance para a emissão contratual.'
                }
              </p>
            </div>
          </div>
        </div>

        {/* Quick summary counters */}
        <div className="flex items-center gap-2 flex-wrap">
          <div className="px-3 py-1.5 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-xl flex items-center gap-2 text-xs">
            <Clock className="w-4 h-4 text-amber-600" />
            <span className="font-semibold text-amber-900 dark:text-amber-200">
              {proposalApprovalRequests.filter(r => r.status === 'pendente').length} Pendentes
            </span>
          </div>
          <div className="px-3 py-1.5 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-xl flex items-center gap-2 text-xs">
            <CheckCircle className="w-4 h-4 text-emerald-600" />
            <span className="font-semibold text-emerald-900 dark:text-emerald-200">
              {proposalApprovalRequests.filter(r => r.status === 'aprovado' || r.status === 'aprovado_com_condicao').length} Aprovadas
            </span>
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Filter & List (Col Span 7) */}
        <div className="lg:col-span-7 space-y-4">
          {/* Search & Filter Tabs */}
          <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs space-y-3">
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                id="search-approvals-input"
                type="text"
                placeholder="Buscar por cliente, corretor, unidade ou nº de aprovação (ex: DIR-APV-2026)..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            {/* Filter pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
              {[
                { id: 'todos', label: 'Todos' },
                { id: 'pendente', label: 'Pendentes' },
                { id: 'aprovado', label: 'Aprovados' },
                { id: 'aprovado_com_condicao', label: 'Com Condições' },
                { id: 'contraproposta', label: 'Contraproposta' },
                { id: 'reprovado', label: 'Reprovados' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setStatusFilter(tab.id as any)}
                  className={`px-3 py-1.5 rounded-xl font-bold whitespace-nowrap transition-colors ${
                    statusFilter === tab.id
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* List */}
          <div className="space-y-3">
            {filteredRequests.length === 0 ? (
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-12 rounded-3xl text-center space-y-3">
                <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center mx-auto">
                  <FileText className="w-6 h-6" />
                </div>
                <h3 className="font-bold text-slate-800 dark:text-slate-200 text-sm">Nenhuma solicitação de aprovação</h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  {statusFilter === 'todos' 
                    ? 'Nenhuma proposta foi enviada para aprovação da diretoria até o momento.'
                    : `Nenhum pedido encontrado com o filtro "${statusFilter}".`
                  }
                </p>
              </div>
            ) : (
              filteredRequests.map((req) => {
                const isSelected = selectedRequest?.id === req.id;
                return (
                  <div
                    key={req.id}
                    id={`approval-item-${req.id}`}
                    onClick={() => handleSelectRequest(req)}
                    className={`bg-white dark:bg-slate-900 p-4 rounded-2xl border transition-all cursor-pointer space-y-3 relative overflow-hidden ${
                      isSelected
                        ? 'border-indigo-600 shadow-md ring-2 ring-indigo-500/20 dark:border-indigo-500'
                        : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 shadow-2xs'
                    }`}
                  >
                    {/* Header Row */}
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-black px-2.5 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700">
                          {req.unidadeIdentificacao}
                        </span>
                        <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                          {req.clienteNome}
                        </h3>
                      </div>
                      <div className="flex items-center gap-2">
                        {getStatusBadge(req.status)}
                      </div>
                    </div>

                    {/* Official Approval Protocol badge */}
                    {req.numeroAprovacao && (
                      <div className="flex items-center justify-between p-2 rounded-xl bg-indigo-50/80 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 text-xs">
                        <div className="flex items-center gap-1.5 font-bold text-indigo-900 dark:text-indigo-200">
                          <BadgeCheck className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                          <span>Protocolo Oficial:</span>
                          <span className="font-mono text-indigo-700 dark:text-indigo-300">{req.numeroAprovacao}</span>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => handleCopyProtocol(req.numeroAprovacao!, req.id, e)}
                          className="px-2 py-1 bg-white dark:bg-slate-900 hover:bg-indigo-100 dark:hover:bg-slate-800 rounded-lg text-[10px] font-bold text-indigo-600 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-700 flex items-center gap-1 transition-colors"
                          title="Copiar Protocolo de Aprovação"
                        >
                          {copiedId === req.id ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                          <span>{copiedId === req.id ? 'Copiado' : 'Copiar'}</span>
                        </button>
                      </div>
                    )}

                    {/* Data stats */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] text-slate-500 dark:text-slate-400 pt-1 border-t border-slate-100 dark:border-slate-800">
                      <div>
                        <span className="block text-slate-400">Solicitante:</span>
                        <span className="font-semibold text-slate-800 dark:text-slate-200 block truncate">
                          {req.corretorNome} ({req.equipeNome})
                        </span>
                      </div>
                      <div>
                        <span className="block text-slate-400">Valor Proposta:</span>
                        <span className="font-bold text-indigo-600 dark:text-indigo-400 block">
                          {formatCurrency(req.valorFinalProposta)}
                        </span>
                      </div>
                      <div>
                        <span className="block text-slate-400">Desconto Requisitado:</span>
                        <span className="font-bold text-rose-600 dark:text-rose-400 block">
                          {formatCurrency(req.descontoRequisitado)} ({req.descontoPercentual.toFixed(1)}%)
                        </span>
                      </div>
                      <div>
                        <span className="block text-slate-400">Data Solicitação:</span>
                        <span className="font-medium text-slate-700 dark:text-slate-300 block">
                          {req.dataSolicitacao}
                        </span>
                      </div>
                    </div>

                    {/* Quick conditions excerpt */}
                    {req.condicoesAprovacao && (
                      <div className="p-2 bg-amber-50/70 dark:bg-amber-950/30 rounded-xl border border-amber-200 dark:border-amber-900 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-1.5">
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                        <span className="text-[11px] font-medium">Condições: {req.condicoesAprovacao}</span>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Column: Decision & Inspection Drawer (Col Span 5) */}
        <div className="lg:col-span-5 space-y-4">
          {selectedRequest ? (
            <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-md space-y-5 sticky top-20">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-indigo-600" />
                  <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">
                    Análise & Parecer Oficial
                  </h3>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleOpenClientRecord(selectedRequest.clienteId, selectedRequest.clienteNome)}
                    className="px-2.5 py-1 text-[11px] font-bold rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 flex items-center gap-1"
                    title="Ver cadastro completo do cliente"
                  >
                    <User className="w-3.5 h-3.5 text-indigo-600" />
                    <span>Ver Cadastro</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPrintCertificateRequest(selectedRequest)}
                    className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                    title="Imprimir Termo de Aprovação"
                  >
                    <Printer className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Protocol Header Card */}
              {selectedRequest.numeroAprovacao ? (
                <div className="p-4 rounded-2xl bg-gradient-to-br from-indigo-50 to-blue-50 dark:from-indigo-950/60 dark:to-slate-900 border border-indigo-200 dark:border-indigo-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
                      Protocolo de Autorização
                    </span>
                    {getStatusBadge(selectedRequest.status)}
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-base font-black font-mono text-indigo-950 dark:text-indigo-200">
                      {selectedRequest.numeroAprovacao}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopyProtocol(selectedRequest.numeroAprovacao!, selectedRequest.id)}
                      className="px-2.5 py-1 bg-white dark:bg-slate-800 hover:bg-indigo-50 text-indigo-700 dark:text-indigo-300 text-xs font-bold rounded-lg border border-indigo-200 dark:border-indigo-700 flex items-center gap-1 shadow-2xs"
                    >
                      {copiedId === selectedRequest.id ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                      <span>{copiedId === selectedRequest.id ? 'Copiado!' : 'Copiar'}</span>
                    </button>
                  </div>
                  <div className="text-[11px] text-slate-600 dark:text-slate-300 pt-1 border-t border-indigo-100 dark:border-indigo-900/60 flex items-center justify-between">
                    <span>Autorizado por: <strong className="text-slate-800 dark:text-white">{selectedRequest.respondidoPorNome || 'Diretoria'}</strong></span>
                    <span>{selectedRequest.dataResposta || selectedRequest.dataSolicitacao}</span>
                  </div>
                </div>
              ) : (
                <div className="p-3 bg-amber-50 dark:bg-amber-950/40 rounded-2xl border border-amber-200 dark:border-amber-800 flex items-center gap-2 text-xs text-amber-900 dark:text-amber-200">
                  <Clock className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>Aguardando parecer da diretoria para geração do protocolo oficial.</span>
                </div>
              )}

              {/* Financial Breakdown Table */}
              <div className="space-y-2 text-xs">
                <h4 className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5 uppercase tracking-wide text-[11px]">
                  <DollarSign className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Valores da Simulação Comercial</span>
                </h4>
                <div className="bg-slate-50 dark:bg-slate-950 p-3 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Unidade:</span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">{selectedRequest.unidadeIdentificacao}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Valor de Tabela:</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">{formatCurrency(selectedRequest.valorTabela)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-rose-600 font-medium">Desconto Requisitado:</span>
                    <span className="font-bold text-rose-600">
                      - {formatCurrency(selectedRequest.descontoRequisitado)} ({selectedRequest.descontoPercentual.toFixed(1)}%)
                    </span>
                  </div>
                  <div className="flex justify-between pt-1 border-t border-slate-200 dark:border-slate-800">
                    <span className="font-bold text-slate-700 dark:text-slate-300">Valor Final Proposta:</span>
                    <span className="font-extrabold text-indigo-600 dark:text-indigo-400">
                      {formatCurrency(selectedRequest.valorFinalProposta)}
                    </span>
                  </div>
                  <div className="flex justify-between text-[11px] text-slate-500">
                    <span>Plano Construtora:</span>
                    <span>{selectedRequest.qtdParcelasConstrutora}x de {formatCurrency(selectedRequest.valorParcelaMensal)}</span>
                  </div>
                </div>
              </div>

              {/* Justification from Broker */}
              <div className="space-y-1 text-xs">
                <span className="font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1 text-[11px]">
                  <MessageSquare className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Justificativa do Corretor ({selectedRequest.corretorNome}):</span>
                </span>
                <p className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 italic text-slate-700 dark:text-slate-300 text-xs leading-relaxed">
                  &ldquo;{selectedRequest.justificativa}&rdquo;
                </p>
              </div>

              {/* Existing director notes if already answered */}
              {selectedRequest.status !== 'pendente' && (
                <div className="space-y-2 text-xs pt-2 border-t border-slate-100 dark:border-slate-800">
                  <div className="font-bold text-slate-800 dark:text-slate-200 flex items-center justify-between">
                    <span>Parecer Emitido:</span>
                    <span className="text-[11px] font-normal text-slate-500">{selectedRequest.dataResposta}</span>
                  </div>
                  {selectedRequest.parecerDiretoria && (
                    <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs">
                      {selectedRequest.parecerDiretoria}
                    </div>
                  )}
                  {selectedRequest.condicoesAprovacao && (
                    <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200 text-xs space-y-1">
                      <strong className="block text-[11px] uppercase tracking-wide">Condições Impostas pela Diretoria:</strong>
                      <p>{selectedRequest.condicoesAprovacao}</p>
                    </div>
                  )}
                  {selectedRequest.contrapropostaDetalhes && (
                    <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 text-blue-900 dark:text-blue-200 text-xs space-y-1">
                      <strong className="block text-[11px] uppercase tracking-wide">Termos da Contraproposta:</strong>
                      <p>Novo Valor Final: <strong>{formatCurrency(selectedRequest.contrapropostaDetalhes.novoValorFinal || 0)}</strong></p>
                      {selectedRequest.contrapropostaDetalhes.novoDesconto !== undefined && (
                        <p>Desconto Máximo Autorizado: <strong>{formatCurrency(selectedRequest.contrapropostaDetalhes.novoDesconto)}</strong></p>
                      )}
                      {selectedRequest.contrapropostaDetalhes.novaEntradaMinima !== undefined && selectedRequest.contrapropostaDetalhes.novaEntradaMinima > 0 && (
                        <p>Entrada Mínima Exigida: <strong>{formatCurrency(selectedRequest.contrapropostaDetalhes.novaEntradaMinima)}</strong></p>
                      )}
                      {selectedRequest.contrapropostaDetalhes.novasParcelasQtd && (
                        <p>Parcelamento Máximo: <strong>{selectedRequest.contrapropostaDetalhes.novasParcelasQtd} parcelas</strong></p>
                      )}
                      {selectedRequest.contrapropostaDetalhes.observacoes && (
                        <p className="italic pt-1 border-t border-blue-200 dark:border-blue-800/60">
                          {selectedRequest.contrapropostaDetalhes.observacoes}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Proceed to Contract Button */}
                  {(selectedRequest.status === 'aprovado' || selectedRequest.status === 'aprovado_com_condicao') && (
                    <button
                      type="button"
                      onClick={() => handleProceedToContract(selectedRequest)}
                      className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-xs transition-colors mt-3"
                    >
                      <FileText className="w-4 h-4" />
                      <span>Avançar para Fechamento & Emitir Contrato</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  )}
                </div>
              )}

              {/* Director Decision Form (Shown when pending or when decision maker wants to review/re-evaluate) */}
              {isDecisionMaker && (
                <form onSubmit={handleExecuteDecision} className="space-y-4 pt-3 border-t border-slate-200 dark:border-slate-800 text-xs">
                  <div className="flex items-center justify-between">
                    <label className="font-bold text-slate-800 dark:text-slate-200">
                      {selectedRequest.status === 'pendente' ? 'Emitir Decisão da Diretoria:' : 'Reavaliar Parecer da Diretoria:'}
                    </label>
                  </div>

                  {/* 4 Decision Type Selector Buttons */}
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setDecisionType('aprovado')}
                      className={`py-2.5 px-3 rounded-xl font-bold flex items-center justify-center gap-1.5 border transition-all ${
                        decisionType === 'aprovado'
                          ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                          : 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100'
                      }`}
                    >
                      <CheckCircle className="w-3.5 h-3.5" />
                      <span>Aprovar 100%</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setDecisionType('aprovado_com_condicao')}
                      className={`py-2.5 px-3 rounded-xl font-bold flex items-center justify-center gap-1.5 border transition-all ${
                        decisionType === 'aprovado_com_condicao'
                          ? 'bg-amber-600 text-white border-amber-600 shadow-xs'
                          : 'bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800 hover:bg-amber-100'
                      }`}
                    >
                      <AlertTriangle className="w-3.5 h-3.5" />
                      <span>Com Condições</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setDecisionType('contraproposta')}
                      className={`py-2.5 px-3 rounded-xl font-bold flex items-center justify-center gap-1.5 border transition-all ${
                        decisionType === 'contraproposta'
                          ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                          : 'bg-blue-50 dark:bg-blue-950/40 text-blue-800 dark:text-blue-300 border-blue-200 dark:border-blue-800 hover:bg-blue-100'
                      }`}
                    >
                      <Sliders className="w-3.5 h-3.5" />
                      <span>Contraproposta</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setDecisionType('reprovado')}
                      className={`py-2.5 px-3 rounded-xl font-bold flex items-center justify-center gap-1.5 border transition-all ${
                        decisionType === 'reprovado'
                          ? 'bg-rose-600 text-white border-rose-600 shadow-xs'
                          : 'bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-300 border-rose-200 dark:border-rose-800 hover:bg-rose-100'
                      }`}
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Reprovar</span>
                    </button>
                  </div>

                  {/* Dynamic conditional input fields */}
                  {decisionType === 'aprovado_com_condicao' && (
                    <div className="space-y-1.5 p-3 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800">
                      <label className="block font-bold text-amber-900 dark:text-amber-200 text-xs">
                        Condições e Exigências da Diretoria:
                      </label>
                      <textarea
                        rows={3}
                        value={condicoesText}
                        onChange={(e) => setCondicoesText(e.target.value)}
                        placeholder="Ex: Entrada mínima de R$ 5.000 paga em até 3x; prazo de assinatura do contrato de até 48h; apresentação de comprovante de renda atualizado."
                        required
                        className="w-full p-2.5 text-xs rounded-xl border border-amber-300 dark:border-amber-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                      />
                    </div>
                  )}

                  {decisionType === 'contraproposta' && (
                    <div className="space-y-3 p-3.5 rounded-2xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800">
                      <span className="block font-bold text-blue-900 dark:text-blue-200 text-xs">
                        Parâmetros da Contraproposta:
                      </span>
                      <div className="grid grid-cols-2 gap-2.5">
                        <div>
                          <label className="block text-[11px] text-slate-600 dark:text-slate-300 mb-0.5">Novo Valor Final (R$):</label>
                          <input
                            type="number"
                            value={contraNovoValor}
                            onChange={(e) => setContraNovoValor(Number(e.target.value))}
                            className="w-full p-2 text-xs rounded-xl border border-blue-300 dark:border-blue-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-bold"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] text-slate-600 dark:text-slate-300 mb-0.5">Desconto Máximo (R$):</label>
                          <input
                            type="number"
                            value={contraNovoDesconto}
                            onChange={(e) => setContraNovoDesconto(Number(e.target.value))}
                            className="w-full p-2 text-xs rounded-xl border border-blue-300 dark:border-blue-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-bold"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] text-slate-600 dark:text-slate-300 mb-0.5">Entrada Mínima (R$):</label>
                          <input
                            type="number"
                            value={contraNovaEntrada}
                            onChange={(e) => setContraNovaEntrada(Number(e.target.value))}
                            className="w-full p-2 text-xs rounded-xl border border-blue-300 dark:border-blue-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] text-slate-600 dark:text-slate-300 mb-0.5">Máximo Parcelas:</label>
                          <input
                            type="number"
                            value={contraNovasParcelas}
                            onChange={(e) => setContraNovasParcelas(Number(e.target.value))}
                            className="w-full p-2 text-xs rounded-xl border border-blue-300 dark:border-blue-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-[11px] text-slate-600 dark:text-slate-300 mb-0.5">Observações da Contraproposta:</label>
                        <textarea
                          rows={2}
                          value={contraObs}
                          onChange={(e) => setContraObs(e.target.value)}
                          placeholder="Instruções para o corretor repassar ao cliente..."
                          className="w-full p-2 text-xs rounded-xl border border-blue-300 dark:border-blue-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                        />
                      </div>
                    </div>
                  )}

                  {/* General Parecer / Observações */}
                  <div className="space-y-1">
                    <label className="block font-bold text-slate-700 dark:text-slate-300 text-xs">
                      Parecer Geral & Justificativa da Diretoria:
                    </label>
                    <textarea
                      rows={3}
                      value={parecerText}
                      onChange={(e) => setParecerText(e.target.value)}
                      placeholder="Parecer formal que acompanhará o cadastro do cliente e os alertas no CRM..."
                      required={decisionType === 'reprovado'}
                      className="w-full p-2.5 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                    />
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-xs transition-colors"
                  >
                    <Send className="w-4 h-4" />
                    <span>Confirmar Parecer e Notificar Solicitante</span>
                  </button>
                </form>
              )}
            </div>
          ) : (
            <div className="bg-slate-50 dark:bg-slate-950 border border-dashed border-slate-200 dark:border-slate-800 rounded-3xl p-8 text-center text-slate-400 space-y-2">
              <ShieldCheck className="w-10 h-10 text-slate-300 mx-auto" />
              <p className="text-xs">Selecione uma solicitação da lista para analisar os dados financeiros completos e formalizar a decisão da diretoria.</p>
            </div>
          )}
        </div>
      </div>

      {/* Printable Official Authorization Modal */}
      {printCertificateRequest && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white text-slate-900 w-full max-w-2xl rounded-3xl shadow-2xl border border-slate-200 p-8 space-y-6 my-6">
            <div className="flex items-center justify-between border-b pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-base font-extrabold">{settings.nomeEmpreendimento || 'Jardim Vivência'}</h2>
                  <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Termo Oficial de Autorização da Diretoria</p>
                </div>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-slate-400 block font-bold uppercase">Protocolo Oficial</span>
                <span className="text-sm font-black font-mono text-indigo-700">{printCertificateRequest.numeroAprovacao || 'PENDENTE'}</span>
              </div>
            </div>

            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <span className="text-slate-400 block text-[10px]">Cliente / Proponente:</span>
                  <span className="font-bold text-slate-900 text-sm">{printCertificateRequest.clienteNome}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">Unidade / Lote:</span>
                  <span className="font-bold text-slate-900 text-sm">{printCertificateRequest.unidadeIdentificacao}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">Corretor Solicitante:</span>
                  <span className="font-semibold text-slate-800">{printCertificateRequest.corretorNome} ({printCertificateRequest.equipeNome})</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">Autorizado por:</span>
                  <span className="font-semibold text-slate-800">{printCertificateRequest.respondidoPorNome || 'Diretoria'}</span>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-200 grid grid-cols-3 gap-2 text-center">
                <div className="p-2 bg-white rounded-xl border border-slate-200">
                  <span className="text-slate-400 text-[9px] block uppercase">Preço Tabela</span>
                  <span className="font-bold text-slate-800">{formatCurrency(printCertificateRequest.valorTabela)}</span>
                </div>
                <div className="p-2 bg-white rounded-xl border border-slate-200">
                  <span className="text-rose-500 text-[9px] block uppercase font-bold">Desconto Autorizado</span>
                  <span className="font-bold text-rose-600">{formatCurrency(printCertificateRequest.descontoRequisitado)}</span>
                </div>
                <div className="p-2 bg-white rounded-xl border border-slate-200">
                  <span className="text-emerald-600 text-[9px] block uppercase font-bold">Valor Final Aprovado</span>
                  <span className="font-bold text-emerald-700">{formatCurrency(printCertificateRequest.valorFinalProposta)}</span>
                </div>
              </div>

              {printCertificateRequest.condicoesAprovacao && (
                <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-amber-900 space-y-1">
                  <strong className="block text-[10px] uppercase font-bold">Condições Expressas da Diretoria:</strong>
                  <p className="text-xs">{printCertificateRequest.condicoesAprovacao}</p>
                </div>
              )}

              {printCertificateRequest.parecerDiretoria && (
                <div className="p-3 bg-white rounded-xl border border-slate-200 space-y-1">
                  <strong className="block text-[10px] uppercase font-bold text-slate-400">Parecer Técnico Comercial:</strong>
                  <p className="text-xs italic text-slate-700">&ldquo;{printCertificateRequest.parecerDiretoria}&rdquo;</p>
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-slate-200 flex items-center justify-between">
              <div className="text-[10px] text-slate-400">
                Documento emitido eletronicamente via CRM OTS Master em {new Date().toLocaleString('pt-BR')}.
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPrintCertificateRequest(null)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 font-bold text-xs hover:bg-slate-100"
                >
                  Fechar
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-4 py-2 rounded-xl bg-indigo-600 text-white font-bold text-xs hover:bg-indigo-700 flex items-center gap-1.5"
                >
                  <Printer className="w-4 h-4" />
                  <span>Imprimir / Salvar PDF</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
