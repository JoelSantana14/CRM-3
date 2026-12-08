import React from 'react';
import { useApp } from '../context/AppContext';
import { formatCurrency } from '../utils/simulatorEngine';
import {
  ShieldCheck,
  CheckCircle,
  AlertTriangle,
  Sliders,
  XCircle,
  Clock,
  ArrowRight,
  User,
  FileText,
  X,
  BadgeCheck,
  Sparkles
} from 'lucide-react';

export const DirectorApprovalAlertBanner: React.FC = () => {
  const {
    proposalApprovalRequests = [],
    currentUser,
    dismissApprovalNotice,
    setActiveTab,
    setSelectedLeadForModal,
    leads,
  } = useApp();

  // Find unread responses for the current broker
  const brokerResponses = proposalApprovalRequests.filter(
    (req) =>
      req.corretorId === currentUser.id &&
      req.status !== 'pendente' &&
      !req.visualizadoPeloSolicitante
  );

  // For directors/admins, check if there are pending requests waiting for their approval
  const isDirector = currentUser.role === 'admin' || currentUser.role === 'gestor' || currentUser.role === 'coordenador';
  const pendingDirectorRequests = isDirector
    ? proposalApprovalRequests.filter((req) => req.status === 'pendente')
    : [];

  const handleOpenClient = (clientId: string, clientName: string, reqId: string) => {
    dismissApprovalNotice(reqId);
    const lead = leads.find((l) => l.id === clientId || l.nome.toLowerCase() === clientName.toLowerCase());
    if (lead) {
      setSelectedLeadForModal(lead);
    } else {
      setActiveTab('clientes');
    }
  };

  const handleProceedToContract = (clientId: string, clientName: string, reqId: string) => {
    dismissApprovalNotice(reqId);
    const lead = leads.find((l) => l.id === clientId || l.nome.toLowerCase() === clientName.toLowerCase());
    if (lead) {
      setSelectedLeadForModal(lead);
    }
    setActiveTab('gerador_contrato');
  };

  // If broker has unread responses, show them prominently
  if (brokerResponses.length > 0) {
    return (
      <div className="space-y-2 mb-4 px-4 sm:px-6" id="director-approval-alerts-container">
        {brokerResponses.map((req) => {
          const isApproved = req.status === 'aprovado' || req.status === 'aprovado_com_condicao';
          const isCondition = req.status === 'aprovado_com_condicao';
          const isCounter = req.status === 'contraproposta';
          const isRejected = req.status === 'reprovado';

          const bgClass = isApproved
            ? isCondition
              ? 'bg-amber-500/10 dark:bg-amber-950/40 border-amber-300 dark:border-amber-700 text-amber-950 dark:text-amber-100'
              : 'bg-emerald-500/10 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-700 text-emerald-950 dark:text-emerald-100'
            : isCounter
            ? 'bg-blue-500/10 dark:bg-blue-950/40 border-blue-300 dark:border-blue-700 text-blue-950 dark:text-blue-100'
            : 'bg-rose-500/10 dark:bg-rose-950/40 border-rose-300 dark:border-rose-700 text-rose-950 dark:text-rose-100';

          const icon = isApproved ? (
            isCondition ? (
              <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            ) : (
              <CheckCircle className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
            )
          ) : isCounter ? (
            <Sliders className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
          ) : (
            <XCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
          );

          const statusText = isApproved
            ? isCondition
              ? 'APROVADO COM CONDIÇÕES'
              : 'APROVADO INTEGRALMENTE'
            : isCounter
            ? 'CONTRAPROPOSTA DA DIRETORIA'
            : 'REPROVADO PELA DIRETORIA';

          return (
            <div
              key={req.id}
              className={`p-4 rounded-2xl border shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-3 transition-all ${bgClass}`}
            >
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-xl bg-white/80 dark:bg-slate-900/80 shadow-2xs">
                  {icon}
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-black px-2 py-0.5 rounded-full bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-800 shadow-2xs">
                      {statusText}
                    </span>
                    {req.numeroAprovacao && (
                      <span className="text-xs font-black font-mono text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950 px-2 py-0.5 rounded-full border border-indigo-200 dark:border-indigo-800 flex items-center gap-1">
                        <BadgeCheck className="w-3.5 h-3.5 text-indigo-600" />
                        {req.numeroAprovacao}
                      </span>
                    )}
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      Analisado por {req.respondidoPorNome || 'Diretoria'}
                    </span>
                  </div>

                  <p className="text-xs font-semibold">
                    Proposta do cliente <strong className="underline">{req.clienteNome}</strong> ({req.unidadeIdentificacao}) — Valor: {formatCurrency(req.valorFinalProposta)}
                  </p>

                  {/* Feedback or condition text */}
                  {req.condicoesAprovacao && (
                    <p className="text-xs font-medium text-amber-900 dark:text-amber-200 bg-amber-100/70 dark:bg-amber-900/40 p-2 rounded-lg border border-amber-200 dark:border-amber-800">
                      ⚠️ <strong>Condições da Diretoria:</strong> {req.condicoesAprovacao}
                    </p>
                  )}

                  {req.parecerDiretoria && !req.condicoesAprovacao && (
                    <p className="text-xs italic text-slate-700 dark:text-slate-300">
                      &ldquo;{req.parecerDiretoria}&rdquo;
                    </p>
                  )}

                  {req.contrapropostaDetalhes && (
                    <p className="text-xs font-bold text-blue-900 dark:text-blue-200 bg-blue-100/70 dark:bg-blue-900/40 p-2 rounded-lg border border-blue-200 dark:border-blue-800">
                      🔄 <strong>Novo Valor Sugerido:</strong> {formatCurrency(req.contrapropostaDetalhes.novoValorFinal || 0)} | {req.contrapropostaDetalhes.novasParcelasQtd}x parcelas. {req.contrapropostaDetalhes.observacoes}
                    </p>
                  )}
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex items-center gap-2 self-end md:self-center shrink-0">
                <button
                  type="button"
                  onClick={() => handleOpenClient(req.clienteId, req.clienteNome, req.id)}
                  className="px-3 py-2 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-bold rounded-xl border border-slate-200 dark:border-slate-800 flex items-center gap-1.5 shadow-2xs"
                >
                  <User className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Ver no Cadastro</span>
                </button>

                {isApproved && (
                  <button
                    type="button"
                    onClick={() => handleProceedToContract(req.clienteId, req.clienteNome, req.id)}
                    className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-2xs"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Gerar Contrato</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => dismissApprovalNotice(req.id)}
                  className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-black/5 dark:hover:bg-white/5 rounded-xl transition-colors"
                  title="Dispensar aviso"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  // If director has pending requests waiting, show a subtle actionable banner
  if (isDirector && pendingDirectorRequests.length > 0) {
    return (
      <div className="mb-4 px-4 sm:px-6" id="director-pending-requests-banner">
        <div className="p-3 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 flex items-center justify-between gap-3 text-xs shadow-2xs">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 rounded-lg bg-indigo-600 text-white font-bold">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <span className="font-bold text-indigo-950 dark:text-indigo-100">
                {pendingDirectorRequests.length === 1
                  ? 'Existe 1 proposta comercial aguardando sua aprovação'
                  : `Existem ${pendingDirectorRequests.length} propostas comerciais aguardando aprovação da diretoria`}
              </span>
              <p className="text-[11px] text-indigo-700 dark:text-indigo-300">
                Última solicitada por {pendingDirectorRequests[0].corretorNome} para o cliente {pendingDirectorRequests[0].clienteNome} ({pendingDirectorRequests[0].unidadeIdentificacao}).
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setActiveTab('aprovações')}
            className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl flex items-center gap-1.5 shadow-2xs shrink-0"
          >
            <span>Analisar Propostas</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    );
  }

  return null;
};
