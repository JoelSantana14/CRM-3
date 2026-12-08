import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { ShiftScale, ShiftAttendance, ShiftTurno, User } from '../types';
import {
  Calendar,
  Clock,
  Dices,
  CheckCircle2,
  AlertCircle,
  XCircle,
  UserCheck,
  Shuffle,
  ArrowRight,
  Plus,
  Flame,
  Users,
  Sparkles,
  Award,
  MessageSquare,
  FileCheck,
  LogOut,
  ChevronRight,
  ShieldAlert,
  X,
  Printer,
  Share2,
  Copy,
  Trash2,
  Check,
  Filter,
  Layers,
  CalendarDays,
  RotateCcw,
  Sliders,
  HelpCircle,
  CalendarRange,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { printElement } from '../utils/printHelper';

export const ShiftsManagement: React.FC = () => {
  const {
    scales,
    attendances,
    rouletteHistory,
    addScale,
    addMultipleScales,
    deleteScale,
    deleteScalesByRange,
    updateAttendance,
    spinRoulette,
    advanceRouletteQueue,
    shuffleRouletteQueue,
    markAttendanceAttended,
    markAttendanceMountedFolder,
    markAttendanceExitedRoulette,
    currentUser,
    users,
    teams,
    logAction,
    settings,
  } = useApp();

  // Active view tab
  const [activeTab, setActiveTab] = useState<'roleta' | 'montar_escala' | 'grade_escalas' | 'presenca'>('roleta');

  // Escape key support to close any open modal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setExitModalAttendanceId(null);
        setShowPreDrawModal(false);
        setSpinWinner(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // -------------------------------------------------------------
  // 1. LIVE ROULETTE & QUEUE STATE
  // -------------------------------------------------------------
  const [leadNomePorta, setLeadNomePorta] = useState('');
  const [leadTelefonePorta, setLeadTelefonePorta] = useState('');
  const [origemRoleta, setOrigemRoleta] = useState<'Porta Plantão' | 'Ligação Externa' | 'Chatbot'>('Porta Plantão');
  const [isSpinning, setIsSpinning] = useState(false);
  const [spinWinner, setSpinWinner] = useState<User | null>(null);

  // Exit roulette reason modal
  const [exitModalAttendanceId, setExitModalAttendanceId] = useState<string | null>(null);
  const [exitMotivo, setExitMotivo] = useState('');

  // Pre-draw queue modal
  const [showPreDrawModal, setShowPreDrawModal] = useState(false);
  const [isPreDrawing, setIsPreDrawing] = useState(false);

  // Active corretores in queue today
  const activeQueue = useMemo(() => {
    return attendances
      .filter((a) => a.emFilaRoleta && (a.status === 'presente' || a.status === 'atrasado'))
      .sort((a, b) => a.ordemRoleta - b.ordemRoleta);
  }, [attendances]);

  // Handle roulette spin
  const handleSpinRoulette = (e: React.FormEvent) => {
    e.preventDefault();
    if (!leadNomePorta.trim()) return;

    setIsSpinning(true);
    setSpinWinner(null);

    setTimeout(() => {
      const winner = spinRoulette(leadNomePorta.trim(), leadTelefonePorta.trim() || '(41) 99999-0000', origemRoleta);
      setIsSpinning(false);
      if (winner) {
        setSpinWinner(winner);
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
        });
      }
      setLeadNomePorta('');
      setLeadTelefonePorta('');
    }, 1200);
  };

  // Pre-draw shuffle of active queue
  const handlePreDrawShuffle = () => {
    setIsPreDrawing(true);
    let ticks = 0;
    const interval = setInterval(() => {
      shuffleRouletteQueue();
      ticks++;
      if (ticks >= 8) {
        clearInterval(interval);
        setIsPreDrawing(false);
        confetti({
          particleCount: 120,
          spread: 80,
          origin: { y: 0.6 },
        });
      }
    }, 150);
  };

  // Exit reason confirmation
  const handleConfirmExit = () => {
    if (exitModalAttendanceId && exitMotivo.trim()) {
      markAttendanceExitedRoulette(exitModalAttendanceId, exitMotivo.trim());
      setExitModalAttendanceId(null);
      setExitMotivo('');
    }
  };

  // WhatsApp notification to broker in line
  const sendWhatsAppNotification = (att: ShiftAttendance, position: number) => {
    const userObj = users.find((u) => u.id === att.corretorId);
    const phone = userObj?.phone?.replace(/\D/g, '') || '';
    const message = encodeURIComponent(
      `Olá ${att.corretorNome}! 👋\n\nVocê está na posição *#${position}* da Fila de Atendimento do Plantão *Jardim Vivência* hoje.\n\nFique atento à recepção/maquete para o próximo atendimento! 🚀`
    );
    if (phone) {
      window.open(`https://wa.me/55${phone}?text=${message}`, '_blank');
    } else {
      navigator.clipboard.writeText(decodeURIComponent(message));
      alert(`Mensagem copiada para a área de transferência:\n\n${decodeURIComponent(message)}`);
    }
  };

  // -------------------------------------------------------------
  // 2. SCALE BUILDER & DRAW ASSISTANT (SINGLE VS PERIOD)
  // -------------------------------------------------------------
  const [scaleMode, setScaleMode] = useState<'unico' | 'periodo'>('unico');

  // Filter available active brokers (excluding clients or disabled users)
  const activeBrokers = useMemo(() => {
    return users.filter((u) => u.role === 'corretor' && u.active);
  }, [users]);

  // Selected team filter for participant selection
  const [selectedTeamFilter, setSelectedTeamFilter] = useState<string>('todos');

  // --- SINGLE DRAW STATE ---
  const [singleDate, setSingleDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [singleTurno, setSingleTurno] = useState<ShiftTurno>('manha');
  const [singleSupervisorId, setSingleSupervisorId] = useState<string>(currentUser.id);
  const [singleParticipants, setSingleParticipants] = useState<string[]>([]);
  const [singleDrawType, setSingleDrawType] = useState<'vagas' | 'ordem'>('ordem');
  const [singleVagasCount, setSingleVagasCount] = useState<number>(2);
  const [singleDrawnResult, setSingleDrawnResult] = useState<string[] | null>(null);
  const [isSingleDrawing, setIsSingleDrawing] = useState(false);

  // Initialize single participants with all brokers by default on first load
  useEffect(() => {
    if (singleParticipants.length === 0 && activeBrokers.length > 0) {
      setSingleParticipants(activeBrokers.map((b) => b.id));
    }
  }, [activeBrokers]);

  // Run Single Draw
  const handleExecuteSingleDraw = () => {
    if (singleParticipants.length === 0) return;

    setIsSingleDrawing(true);
    setSingleDrawnResult(null);

    setTimeout(() => {
      // Shuffle participants
      const shuffled = [...singleParticipants].sort(() => Math.random() - 0.5);

      let finalSelected: string[];
      if (singleDrawType === 'vagas') {
        finalSelected = shuffled.slice(0, Math.min(singleVagasCount, shuffled.length));
      } else {
        finalSelected = shuffled;
      }

      setSingleDrawnResult(finalSelected);
      setIsSingleDrawing(false);

      confetti({
        particleCount: 140,
        spread: 80,
        origin: { y: 0.6 },
      });
    }, 1000);
  };

  // Save Single Scale
  const handleSaveSingleScale = () => {
    const selectedList = singleDrawnResult || singleParticipants;
    if (selectedList.length === 0) return;

    const supervisorObj = users.find((u) => u.id === singleSupervisorId) || currentUser;

    addScale({
      data: singleDate,
      turno: singleTurno,
      corretorIds: selectedList,
      status: 'agendado',
      supervisorId: supervisorObj.id,
      supervisorNome: supervisorObj.name,
    });

    setSingleDrawnResult(null);
    alert('Escala do plantão criada com sucesso!');
    setActiveTab('grade_escalas');
  };

  // --- PERIOD DRAW STATE ---
  const [periodStartDate, setPeriodStartDate] = useState(() => {
    const d = new Date();
    return d.toISOString().split('T')[0];
  });
  const [periodEndDate, setPeriodEndDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 6); // default 7 days
    return d.toISOString().split('T')[0];
  });
  const [periodTurnos, setPeriodTurnos] = useState<{ manha: boolean; tarde: boolean; integral: boolean }>({
    manha: true,
    tarde: true,
    integral: false,
  });
  const [periodVagasPorTurno, setPeriodVagasPorTurno] = useState<number>(2);
  const [periodParticipants, setPeriodParticipants] = useState<string[]>([]);
  const [periodGeneratedScales, setPeriodGeneratedScales] = useState<Array<{
    data: string;
    turno: ShiftTurno;
    corretorIds: string[];
    supervisorId: string;
    supervisorNome: string;
  }> | null>(null);
  const [isPeriodGenerating, setIsPeriodGenerating] = useState(false);

  // Initialize period participants with all brokers
  useEffect(() => {
    if (periodParticipants.length === 0 && activeBrokers.length > 0) {
      setPeriodParticipants(activeBrokers.map((b) => b.id));
    }
  }, [activeBrokers]);

  // Shortcut helpers for period dates
  const setPeriodShortcut = (type: 'esta_semana' | 'prox_semana' | 'mes_atual' | 'prox_mes') => {
    const now = new Date();
    if (type === 'esta_semana') {
      const currentDay = now.getDay(); // 0 is Sunday, 1 is Monday
      const monday = new Date(now);
      monday.setDate(now.getDate() - (currentDay === 0 ? 6 : currentDay - 1));
      const sunday = new Date(monday);
      sunday.setDate(monday.getDate() + 6);

      setPeriodStartDate(monday.toISOString().split('T')[0]);
      setPeriodEndDate(sunday.toISOString().split('T')[0]);
    } else if (type === 'prox_semana') {
      const currentDay = now.getDay();
      const nextMonday = new Date(now);
      nextMonday.setDate(now.getDate() + (currentDay === 0 ? 1 : 8 - currentDay));
      const nextSunday = new Date(nextMonday);
      nextSunday.setDate(nextMonday.getDate() + 6);

      setPeriodStartDate(nextMonday.toISOString().split('T')[0]);
      setPeriodEndDate(nextSunday.toISOString().split('T')[0]);
    } else if (type === 'mes_atual') {
      const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
      const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0);

      setPeriodStartDate(firstDay.toISOString().split('T')[0]);
      setPeriodEndDate(lastDay.toISOString().split('T')[0]);
    } else if (type === 'prox_mes') {
      const firstDay = new Date(now.getFullYear(), now.getMonth() + 1, 1);
      const lastDay = new Date(now.getFullYear(), now.getMonth() + 2, 0);

      setPeriodStartDate(firstDay.toISOString().split('T')[0]);
      setPeriodEndDate(lastDay.toISOString().split('T')[0]);
    }
  };

  // Generate Balanced Period Schedule via smart fair draw
  const handleGeneratePeriodSchedule = () => {
    if (periodParticipants.length === 0) {
      alert('Por favor, selecione pelo menos 1 corretor participante.');
      return;
    }

    if (!periodTurnos.manha && !periodTurnos.tarde && !periodTurnos.integral) {
      alert('Selecione pelo menos um turno de plantão (Manhã, Tarde ou Integral).');
      return;
    }

    setIsPeriodGenerating(true);
    setPeriodGeneratedScales(null);

    setTimeout(() => {
      const start = new Date(periodStartDate + 'T00:00:00');
      const end = new Date(periodEndDate + 'T00:00:00');

      if (start > end) {
        alert('A data inicial deve ser anterior à data final.');
        setIsPeriodGenerating(false);
        return;
      }

      // Collect all days in range
      const daysList: string[] = [];
      const curr = new Date(start);
      while (curr <= end) {
        daysList.push(curr.toISOString().split('T')[0]);
        curr.setDate(curr.getDate() + 1);
      }

      const activeTurnosList: ShiftTurno[] = [];
      if (periodTurnos.manha) activeTurnosList.push('manha');
      if (periodTurnos.tarde) activeTurnosList.push('tarde');
      if (periodTurnos.integral) activeTurnosList.push('integral');

      // Smart fair distribution tracking
      // brokerId -> count of assigned shifts
      const shiftCounts: Record<string, number> = {};
      periodParticipants.forEach((pId) => {
        shiftCounts[pId] = 0;
      });

      const generated: Array<{
        data: string;
        turno: ShiftTurno;
        corretorIds: string[];
        supervisorId: string;
        supervisorNome: string;
      }> = [];

      daysList.forEach((dayStr) => {
        activeTurnosList.forEach((turno) => {
          // Sort participants by least assigned shifts + random tie-breaker
          const sortedCandidates = [...periodParticipants].sort((a, b) => {
            const diff = shiftCounts[a] - shiftCounts[b];
            if (diff !== 0) return diff;
            return Math.random() - 0.5;
          });

          // Take top N for this shift
          const chosen = sortedCandidates.slice(0, Math.min(periodVagasPorTurno, sortedCandidates.length));
          chosen.forEach((cId) => {
            shiftCounts[cId] += 1;
          });

          generated.push({
            data: dayStr,
            turno,
            corretorIds: chosen,
            supervisorId: currentUser.id,
            supervisorNome: currentUser.name,
          });
        });
      });

      setPeriodGeneratedScales(generated);
      setIsPeriodGenerating(false);

      confetti({
        particleCount: 160,
        spread: 90,
        origin: { y: 0.6 },
      });
    }, 800);
  };

  // Save all generated period scales
  const handleSavePeriodScales = () => {
    if (!periodGeneratedScales || periodGeneratedScales.length === 0) return;

    const scalesToAdd = periodGeneratedScales.map((s) => ({
      data: s.data,
      turno: s.turno,
      corretorIds: s.corretorIds,
      status: 'agendado' as const,
      supervisorId: s.supervisorId,
      supervisorNome: s.supervisorNome,
    }));

    addMultipleScales(scalesToAdd);
    setPeriodGeneratedScales(null);
    alert(`Sucesso! ${scalesToAdd.length} escalas de plantão foram salvas e publicadas.`);
    setActiveTab('grade_escalas');
  };

  // -------------------------------------------------------------
  // 3. GRADE DE ESCALAS (VIEW, FILTER, PRINT, WHATSAPP)
  // -------------------------------------------------------------
  const [gradeFilterDate, setGradeFilterDate] = useState<string>('');
  const [gradeFilterTurno, setGradeFilterTurno] = useState<string>('todos');
  const printGradeRef = useRef<HTMLDivElement>(null);
  const [copiedWhatsapp, setCopiedWhatsapp] = useState(false);

  // Filtered and sorted scales
  const filteredScales = useMemo(() => {
    return [...scales]
      .filter((s) => {
        if (gradeFilterDate && s.data !== gradeFilterDate) return false;
        if (gradeFilterTurno !== 'todos' && s.turno !== gradeFilterTurno) return false;
        return true;
      })
      .sort((a, b) => a.data.localeCompare(b.data));
  }, [scales, gradeFilterDate, gradeFilterTurno]);

  // Print Grade
  const handlePrintGrade = () => {
    if (printGradeRef.current) {
      printElement(printGradeRef.current, {
        title: `OTS_Grade_Escalas_Plantao_${new Date().toISOString().slice(0, 10)}`,
        landscape: true,
      });
    } else {
      window.print();
    }
  };

  // Copy Grade to WhatsApp Format
  const handleCopyGradeToWhatsApp = () => {
    if (filteredScales.length === 0) return;

    let text = `📅 *ESCALA OFICIAL DE PLANTÃO — JARDIM VIVÊNCIA*\n`;
    text += `📍 *Central de Vendas OTS*\n`;
    text += `━━━━━━━━━━━━━━━━━━━━━\n\n`;

    filteredScales.forEach((scale) => {
      const dateParts = scale.data.split('-');
      const dateObj = new Date(parseInt(dateParts[0]), parseInt(dateParts[1]) - 1, parseInt(dateParts[2]));
      const weekDay = dateObj.toLocaleDateString('pt-BR', { weekday: 'short' }).toUpperCase();
      const turnoLabel = scale.turno === 'manha' ? '🌅 MANHÃ (08h às 13h)' : scale.turno === 'tarde' ? '🌇 TARDE (13h às 18h)' : '⏰ INTEGRAL (08h às 18h)';

      const corretoresNomes = scale.corretorIds
        .map((cId) => {
          const u = users.find((x) => x.id === cId);
          return u?.name || 'Corretor';
        })
        .join(', ');

      text += `📆 *${dateParts[2]}/${dateParts[1]} (${weekDay})* • ${turnoLabel}\n`;
      text += `👤 *Plantonistas:* ${corretoresNomes}\n`;
      text += `👔 *Supervisor:* ${scale.supervisorNome}\n`;
      text += `─────────────────────\n`;
    });

    text += `\n⚠️ *Aviso:* Comparecer com 15 min de antecedência e crachá do CRECI. Bom plantão e excelentes vendas a todos! 🚀`;

    navigator.clipboard.writeText(text);
    setCopiedWhatsapp(true);
    setTimeout(() => setCopiedWhatsapp(false), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Top Header Card */}
      <div className="bg-white dark:bg-slate-900 p-5 sm:p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shadow-xs">
            <CalendarRange className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              Gestão de Plantão, Escalas & Roleta
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              Montagem simplificada de escalas, sorteio único ou por período e controle de atendimento ao vivo.
            </p>
          </div>
        </div>

        {/* View Switcher Tabs */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl overflow-x-auto">
          <button
            id="tab-roleta-ao-vivo"
            onClick={() => setActiveTab('roleta')}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 ${
              activeTab === 'roleta'
                ? 'bg-white dark:bg-slate-700 text-emerald-700 dark:text-emerald-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
            }`}
          >
            <Flame className="w-3.5 h-3.5" />
            <span>Fila & Roleta Hoje</span>
          </button>

          <button
            id="tab-montar-escala"
            onClick={() => setActiveTab('montar_escala')}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 ${
              activeTab === 'montar_escala'
                ? 'bg-white dark:bg-slate-700 text-emerald-700 dark:text-emerald-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
            }`}
          >
            <Dices className="w-3.5 h-3.5" />
            <span>Montar Escalas & Sorteios</span>
          </button>

          <button
            id="tab-grade-escalas"
            onClick={() => setActiveTab('grade_escalas')}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 ${
              activeTab === 'grade_escalas'
                ? 'bg-white dark:bg-slate-700 text-emerald-700 dark:text-emerald-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
            }`}
          >
            <CalendarDays className="w-3.5 h-3.5" />
            <span>Grade de Escalas ({scales.length})</span>
          </button>

          <button
            id="tab-presenca"
            onClick={() => setActiveTab('presenca')}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 ${
              activeTab === 'presenca'
                ? 'bg-white dark:bg-slate-700 text-emerald-700 dark:text-emerald-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
            }`}
          >
            <UserCheck className="w-3.5 h-3.5" />
            <span>Presença ({attendances.length})</span>
          </button>
        </div>
      </div>

      {/* ========================================================= */}
      {/* TAB 1: ROULLETTE & QUEUE (AO VIVO)                       */}
      {/* ========================================================= */}
      {activeTab === 'roleta' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Roleta Ativa / Sorteio de Entrada */}
          <div className="lg:col-span-7 space-y-6">
            {/* Roulette Spin Card */}
            <div className="bg-slate-900 text-white p-6 rounded-2xl border border-slate-800 shadow-lg relative overflow-hidden">
              <div className="flex items-center justify-between mb-4 border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <Flame className="w-5 h-5 text-amber-400 animate-pulse" />
                  <h3 className="font-bold text-sm tracking-wide uppercase text-amber-300">
                    Giro da Roleta de Atendimento
                  </h3>
                </div>
                <span className="text-xs bg-emerald-500/20 text-emerald-300 px-2.5 py-0.5 rounded-full border border-emerald-500/30">
                  {activeQueue.length} corretores na fila
                </span>
              </div>

              <form onSubmit={handleSpinRoulette} className="space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-slate-300 font-semibold block mb-1">Nome do Cliente Chegando:</label>
                    <input
                      type="text"
                      required
                      placeholder="Ex: Carlos Eduardo..."
                      value={leadNomePorta}
                      onChange={(e) => setLeadNomePorta(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white placeholder:text-slate-500 focus:ring-2 focus:ring-emerald-500 text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-slate-300 font-semibold block mb-1">WhatsApp / Telefone:</label>
                    <input
                      type="text"
                      placeholder="(41) 99999-0000"
                      value={leadTelefonePorta}
                      onChange={(e) => setLeadTelefonePorta(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white placeholder:text-slate-500 focus:ring-2 focus:ring-emerald-500 text-xs"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <div className="flex items-center gap-2">
                    <span className="text-slate-400">Origem:</span>
                    <select
                      value={origemRoleta}
                      onChange={(e) => setOrigemRoleta(e.target.value as any)}
                      className="px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white text-xs font-medium"
                    >
                      <option value="Porta Plantão">Porta Plantão (Presencial)</option>
                      <option value="Ligação Externa">Ligação Externa</option>
                      <option value="Chatbot">Chatbot / Campanha</option>
                    </select>
                  </div>

                  <button
                    type="submit"
                    disabled={isSpinning || activeQueue.length === 0}
                    className="px-6 py-2.5 rounded-xl font-bold text-xs bg-emerald-500 hover:bg-emerald-600 text-slate-950 transition-all flex items-center gap-2 disabled:opacity-50 shadow-md"
                  >
                    <Shuffle className={`w-4 h-4 ${isSpinning ? 'animate-spin' : ''}`} />
                    <span>{isSpinning ? 'Girando Roleta...' : 'Chamar Próximo da Vez'}</span>
                  </button>
                </div>
              </form>

              {/* Spin Winner Banner */}
              {spinWinner && (
                <div className="mt-4 p-4 rounded-xl bg-emerald-950/80 border border-emerald-500/50 flex items-center justify-between animate-in zoom-in-95">
                  <div className="flex items-center gap-3">
                    <img
                      src={spinWinner.avatar}
                      alt={spinWinner.name}
                      className="w-12 h-12 rounded-xl object-cover border-2 border-emerald-400"
                      referrerPolicy="no-referrer"
                    />
                    <div>
                      <span className="text-[10px] font-bold text-emerald-300 uppercase tracking-wider block">
                        Atendimento Sorteado!
                      </span>
                      <h4 className="text-sm font-bold text-white">{spinWinner.name}</h4>
                      <p className="text-xs text-slate-300">Assume o lead agora na recepção do plantão.</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-emerald-500 text-slate-950">
                      Na Maquete
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Standby Queue List */}
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">Fila de Atendimento do Plantão (Hoje)</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Ordem em tempo real com marcações de Atendeu, Pasta e Saída</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setShowPreDrawModal(true)}
                    className="text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/40 dark:text-emerald-300 dark:hover:bg-emerald-900/50 px-3 py-1.5 rounded-lg border border-emerald-200 dark:border-emerald-800 transition-all flex items-center gap-1 shrink-0"
                  >
                    <Shuffle className="w-3.5 h-3.5" />
                    <span>Sorteio Prévio da Ordem</span>
                  </button>
                  <button
                    onClick={advanceRouletteQueue}
                    className="text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 transition-colors shrink-0"
                    title="Passar a vez do primeiro corretor para o final da fila"
                  >
                    Passar a Vez
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                {activeQueue.map((att, index) => {
                  const userObj = users.find((u) => u.id === att.corretorId);
                  const isFirst = index === 0;

                  return (
                    <div
                      key={att.id}
                      className={`p-3.5 rounded-2xl border transition-all ${
                        isFirst
                          ? 'bg-emerald-50/90 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800 shadow-xs ring-2 ring-emerald-500/20'
                          : 'bg-slate-50/80 dark:bg-slate-800/60 border-slate-200/80 dark:border-slate-700'
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold text-xs shrink-0 ${
                              isFirst
                                ? 'bg-emerald-600 text-white shadow-xs'
                                : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                            }`}
                          >
                            #{index + 1}
                          </div>

                          <img
                            src={userObj?.avatar}
                            alt={att.corretorNome}
                            className="w-9 h-9 rounded-xl object-cover shrink-0"
                            referrerPolicy="no-referrer"
                          />

                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-xs text-slate-900 dark:text-white">{att.corretorNome}</span>
                              {isFirst && (
                                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-600 text-white uppercase">
                                  Vez Atual
                                </span>
                              )}
                            </div>
                            <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 flex flex-wrap gap-2">
                              <span>Check-in: {att.dataHoraCheckin}</span>
                              <span>•</span>
                              <span>Atendimentos: <b>{att.atendimentosHoje}</b></span>
                              {att.ultimasMarcacoes?.atendeu && (
                                <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
                                  • Atendeu às {att.ultimasMarcacoes.horaAtendimento}
                                </span>
                              )}
                              {att.ultimasMarcacoes?.montouPasta && (
                                <span className="text-indigo-700 dark:text-indigo-400 font-semibold">
                                  • Pasta às {att.ultimasMarcacoes.horaPasta}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* WhatsApp Notify Button */}
                        <button
                          onClick={() => sendWhatsAppNotification(att, index + 1)}
                          className="self-start sm:self-auto text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-100/80 dark:bg-emerald-950/60 hover:bg-emerald-200 dark:hover:bg-emerald-900/80 px-2.5 py-1 rounded-lg flex items-center gap-1 border border-emerald-300/80 dark:border-emerald-700 transition-colors"
                          title="Avisar corretor no WhatsApp"
                        >
                          <MessageSquare className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Avisar no WhatsApp</span>
                        </button>
                      </div>

                      {/* Action Buttons: Atendeu, Montou pasta, Saiu da roleta */}
                      <div className="mt-3 pt-2.5 border-t border-slate-200/60 dark:border-slate-700 flex flex-wrap items-center gap-2 text-xs">
                        <button
                          onClick={() => {
                            markAttendanceAttended(att.id);
                            confetti({ particleCount: 40, spread: 50, origin: { y: 0.7 } });
                          }}
                          className="px-2.5 py-1 bg-white dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700 font-semibold rounded-lg flex items-center gap-1 transition-colors"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Atendeu</span>
                        </button>

                        <button
                          onClick={() => {
                            markAttendanceMountedFolder(att.id);
                            confetti({ particleCount: 70, spread: 60, origin: { y: 0.7 } });
                          }}
                          className="px-2.5 py-1 bg-white dark:bg-slate-800 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 text-indigo-800 dark:text-indigo-300 border border-indigo-300 dark:border-indigo-700 font-semibold rounded-lg flex items-center gap-1 transition-colors"
                        >
                          <FileCheck className="w-3.5 h-3.5 text-indigo-600" />
                          <span>Montou Pasta</span>
                        </button>

                        <button
                          onClick={() => {
                            setExitModalAttendanceId(att.id);
                            setExitMotivo('');
                          }}
                          className="px-2.5 py-1 bg-white dark:bg-slate-800 hover:bg-rose-50 dark:hover:bg-rose-950/50 text-rose-800 dark:text-rose-300 border border-rose-300 dark:border-rose-700 font-semibold rounded-lg flex items-center gap-1 transition-colors"
                        >
                          <LogOut className="w-3.5 h-3.5 text-rose-600" />
                          <span>Saiu da Roleta</span>
                        </button>
                      </div>
                    </div>
                  );
                })}

                {activeQueue.length === 0 && (
                  <div className="p-8 text-center text-slate-400 text-xs italic">
                    Nenhum corretor com check-in ativo na fila no momento.
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Column: Mini Resumo da Escala de Hoje e Histórico */}
          <div className="lg:col-span-5 space-y-6">
            {/* Plantão de Hoje */}
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-emerald-600" />
                  <span>Escalas Agendadas Para Hoje</span>
                </h3>
                <button
                  onClick={() => setActiveTab('montar_escala')}
                  className="text-xs font-bold text-emerald-600 hover:underline flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Nova Escala</span>
                </button>
              </div>

              <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
                {scales.slice(0, 5).map((scale) => (
                  <div
                    key={scale.id}
                    className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200/80 dark:border-slate-700 space-y-2 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900 dark:text-white">{scale.data}</span>
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200">
                        Turno: {scale.turno}
                      </span>
                    </div>

                    <div className="text-[11px] text-slate-600 dark:text-slate-400">
                      <span>Supervisor: <b>{scale.supervisorNome}</b></span>
                    </div>

                    <div className="flex flex-wrap gap-1 pt-1">
                      {scale.corretorIds.map((cId) => {
                        const u = users.find((x) => x.id === cId);
                        return (
                          <span key={cId} className="px-2 py-0.5 rounded bg-white dark:bg-slate-750 border border-slate-200 dark:border-slate-600 text-[10px] font-medium text-slate-700 dark:text-slate-300">
                            {u?.name || cId}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Histórico Recente de Roleta */}
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
              <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                <Dices className="w-4 h-4 text-slate-600" />
                <span>Últimos Giros da Roleta</span>
              </h3>

              <div className="space-y-2 max-h-64 overflow-y-auto pr-1 text-xs">
                {rouletteHistory.slice(0, 6).map((item) => (
                  <div key={item.id} className="p-2.5 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-between">
                    <div>
                      <span className="font-bold text-slate-900 dark:text-white">{item.corretorNome}</span>
                      <p className="text-[10px] text-slate-500">Lead: {item.leadNome} ({item.origem})</p>
                    </div>
                    <span className="text-[10px] font-mono text-slate-400">{item.dataHora.slice(11, 16)}</span>
                  </div>
                ))}
                {rouletteHistory.length === 0 && (
                  <p className="text-center py-4 text-slate-400 text-xs italic">Nenhum giro registrado hoje.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* TAB 2: ASSISTENTE DE MONTAGEM DE ESCALAS & SORTEIOS       */}
      {/* ========================================================= */}
      {activeTab === 'montar_escala' && (
        <div className="space-y-6">
          {/* Mode Selector Card */}
          <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <h2 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
                <Dices className="w-5 h-5 text-emerald-600" />
                <span>Assistente de Sorteio e Montagem de Escalas</span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Selecione se deseja sortear para um dia/turno específico ou gerar a escala completa para um período.
              </p>
            </div>

            <div className="flex items-center gap-2 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl w-full sm:w-auto">
              <button
                onClick={() => setScaleMode('unico')}
                className={`flex-1 sm:flex-none px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                  scaleMode === 'unico'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
                }`}
              >
                <Calendar className="w-4 h-4" />
                <span>Sorteio Único (1 Dia / Turno)</span>
              </button>

              <button
                onClick={() => setScaleMode('periodo')}
                className={`flex-1 sm:flex-none px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                  scaleMode === 'periodo'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
                }`}
              >
                <CalendarRange className="w-4 h-4" />
                <span>Sorteio por Período (Semanal / Mensal)</span>
              </button>
            </div>
          </div>

          {/* ------------------------------------------------------------- */}
          {/* SUB-MODE 1: SORTEIO ÚNICO                                    */}
          {/* ------------------------------------------------------------- */}
          {scaleMode === 'unico' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Form Config */}
              <div className="lg:col-span-7 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-5">
                <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
                  <h3 className="font-bold text-sm text-slate-900 dark:text-white">1. Configuração do Plantão Único</h3>
                  <p className="text-xs text-slate-500">Defina a data, o turno e o supervisor responsável.</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">Data do Plantão:</label>
                    <input
                      type="date"
                      required
                      value={singleDate}
                      onChange={(e) => setSingleDate(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">Turno:</label>
                    <select
                      value={singleTurno}
                      onChange={(e) => setSingleTurno(e.target.value as any)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs"
                    >
                      <option value="manha">Manhã (08h às 13h)</option>
                      <option value="tarde">Tarde (13h às 18h)</option>
                      <option value="integral">Integral (08h às 18h)</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">Supervisor:</label>
                    <select
                      value={singleSupervisorId}
                      onChange={(e) => setSingleSupervisorId(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs"
                    >
                      {users.filter((u) => u.role === 'admin' || u.role === 'gestor').map((u) => (
                        <option key={u.id} value={u.id}>
                          {u.name} ({u.role.toUpperCase()})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Sorteio options */}
                <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700 space-y-3">
                  <span className="text-xs font-bold text-slate-900 dark:text-white block">Tipo de Sorteio:</span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <label className={`p-3 rounded-xl border cursor-pointer transition-all flex items-start gap-2.5 ${
                      singleDrawType === 'ordem'
                        ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-400 text-emerald-900 dark:text-emerald-200'
                        : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                    }`}>
                      <input
                        type="radio"
                        name="singleDrawType"
                        checked={singleDrawType === 'ordem'}
                        onChange={() => setSingleDrawType('ordem')}
                        className="mt-0.5 text-emerald-600"
                      />
                      <div>
                        <span className="font-bold text-xs block">Sortear Ordem da Fila</span>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">Todos os participantes selecionados serão escalados, definindo aleatoriamente quem é o #1, #2, #3...</p>
                      </div>
                    </label>

                    <label className={`p-3 rounded-xl border cursor-pointer transition-all flex items-start gap-2.5 ${
                      singleDrawType === 'vagas'
                        ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-400 text-emerald-900 dark:text-emerald-200'
                        : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                    }`}>
                      <input
                        type="radio"
                        name="singleDrawType"
                        checked={singleDrawType === 'vagas'}
                        onChange={() => setSingleDrawType('vagas')}
                        className="mt-0.5 text-emerald-600"
                      />
                      <div>
                        <span className="font-bold text-xs block">Sortear Quantidade de Vagas</span>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">Sorteia um número fixo de vagas (ex: 2 vagas) entre todos os participantes disponíveis.</p>
                      </div>
                    </label>
                  </div>

                  {singleDrawType === 'vagas' && (
                    <div className="flex items-center gap-3 pt-2">
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Número de Vagas a Sortear:</label>
                      <input
                        type="number"
                        min={1}
                        max={singleParticipants.length || 1}
                        value={singleVagasCount}
                        onChange={(e) => setSingleVagasCount(parseInt(e.target.value) || 1)}
                        className="w-20 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-bold"
                      />
                    </div>
                  )}
                </div>

                {/* Participant Selection */}
                <div className="space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-2">
                    <div>
                      <h4 className="font-bold text-xs text-slate-900 dark:text-white uppercase tracking-wider">
                        2. Corretores Participantes ({singleParticipants.length} selecionados)
                      </h4>
                      <p className="text-[11px] text-slate-500">Marque quem concorrerá no sorteio do plantão.</p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setSingleParticipants(activeBrokers.map((b) => b.id))}
                        className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
                      >
                        Selecionar Todos
                      </button>
                      <span className="text-slate-300">|</span>
                      <button
                        type="button"
                        onClick={() => setSingleParticipants([])}
                        className="text-[11px] font-medium text-slate-500 hover:underline"
                      >
                        Limpar
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-56 overflow-y-auto p-2 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200 dark:border-slate-700">
                    {activeBrokers.map((u) => {
                      const isChecked = singleParticipants.includes(u.id);
                      return (
                        <label
                          key={u.id}
                          className={`flex items-center gap-2.5 p-2 rounded-lg cursor-pointer transition-colors border ${
                            isChecked
                              ? 'bg-white dark:bg-slate-750 border-emerald-300 dark:border-emerald-700 shadow-2xs'
                              : 'bg-transparent border-transparent hover:bg-slate-100 dark:hover:bg-slate-800'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setSingleParticipants([...singleParticipants, u.id]);
                              } else {
                                setSingleParticipants(singleParticipants.filter((id) => id !== u.id));
                              }
                            }}
                            className="w-4 h-4 rounded text-emerald-600"
                          />
                          <img
                            src={u.avatar}
                            alt={u.name}
                            className="w-6 h-6 rounded-md object-cover"
                            referrerPolicy="no-referrer"
                          />
                          <div className="min-w-0 flex-1">
                            <span className="font-semibold text-xs text-slate-900 dark:text-white truncate block">
                              {u.name}
                            </span>
                            <span className="text-[10px] text-slate-400">CRECI: {u.creci || 'S/N'}</span>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                </div>

                {/* Sorteio Execute Action */}
                <div className="pt-2 flex justify-end gap-3">
                  <button
                    type="button"
                    disabled={isSingleDrawing || singleParticipants.length === 0}
                    onClick={handleExecuteSingleDraw}
                    className="px-5 py-2.5 rounded-xl font-bold text-xs bg-emerald-600 hover:bg-emerald-700 text-white flex items-center gap-2 transition-all shadow-xs disabled:opacity-50"
                  >
                    <Shuffle className={`w-4 h-4 ${isSingleDrawing ? 'animate-spin' : ''}`} />
                    <span>{isSingleDrawing ? 'Embaralhando Sorteio...' : '🎲 Executar Sorteio Agora'}</span>
                  </button>
                </div>
              </div>

              {/* Result Preview Column */}
              <div className="lg:col-span-5 space-y-5">
                <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
                  <div className="border-b border-slate-100 dark:border-slate-800 pb-3 flex items-center justify-between">
                    <div>
                      <h3 className="font-bold text-sm text-slate-900 dark:text-white">Resultado do Sorteio Único</h3>
                      <p className="text-xs text-slate-500">Escala a ser gravada para {singleDate}</p>
                    </div>
                    {singleDrawnResult && (
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                        Sorteado!
                      </span>
                    )}
                  </div>

                  {singleDrawnResult ? (
                    <div className="space-y-3">
                      <div className="space-y-2">
                        {singleDrawnResult.map((cId, idx) => {
                          const u = users.find((x) => x.id === cId);
                          return (
                            <div
                              key={cId}
                              className="p-3 bg-emerald-50/80 dark:bg-emerald-950/40 rounded-xl border border-emerald-300 dark:border-emerald-800 flex items-center justify-between text-xs animate-in slide-in-from-bottom-2"
                            >
                              <div className="flex items-center gap-2.5">
                                <span className="w-6 h-6 rounded-full bg-emerald-600 text-white font-bold text-xs flex items-center justify-center">
                                  #{idx + 1}
                                </span>
                                <img
                                  src={u?.avatar}
                                  alt={u?.name}
                                  className="w-7 h-7 rounded-lg object-cover"
                                  referrerPolicy="no-referrer"
                                />
                                <div>
                                  <span className="font-bold text-slate-900 dark:text-white block">{u?.name}</span>
                                  <span className="text-[10px] text-slate-500">CRECI: {u?.creci}</span>
                                </div>
                              </div>

                              <span className="text-[10px] font-semibold text-emerald-800 dark:text-emerald-300 bg-emerald-200/60 dark:bg-emerald-900 px-2 py-0.5 rounded">
                                Plantonista Sorteado
                              </span>
                            </div>
                          );
                        })}
                      </div>

                      <div className="p-3 bg-slate-50 dark:bg-slate-800/80 rounded-xl border border-slate-200 dark:border-slate-700 text-xs space-y-1">
                        <p className="font-semibold text-slate-700 dark:text-slate-300">Resumo da Escala:</p>
                        <p className="text-slate-500">• Data: <b>{singleDate}</b> ({singleTurno === 'manha' ? 'Manhã' : singleTurno === 'tarde' ? 'Tarde' : 'Integral'})</p>
                        <p className="text-slate-500">• Plantonistas: <b>{singleDrawnResult.length} corretores</b></p>
                      </div>

                      <button
                        type="button"
                        onClick={handleSaveSingleScale}
                        className="w-full py-3 rounded-xl font-bold text-xs bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs transition-colors flex items-center justify-center gap-1.5"
                      >
                        <Check className="w-4 h-4" />
                        <span>Confirmar & Gravar Escala no Calendário</span>
                      </button>
                    </div>
                  ) : (
                    <div className="p-8 text-center text-slate-400 space-y-2">
                      <Dices className="w-8 h-8 mx-auto text-slate-300 opacity-60" />
                      <p className="text-xs">
                        Configure os dados e clique em <strong>"Executar Sorteio Agora"</strong> para ver a lista de corretores sorteados.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ------------------------------------------------------------- */}
          {/* SUB-MODE 2: SORTEIO E GERAÇÃO POR PERÍODO                    */}
          {/* ------------------------------------------------------------- */}
          {scaleMode === 'periodo' && (
            <div className="space-y-6">
              <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-5">
                <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
                  <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                    1. Intervalo do Período & Configurações da Grade
                  </h3>
                  <p className="text-xs text-slate-500">
                    Defina o período desejado e a quantidade de corretores por turno.
                  </p>
                </div>

                {/* Quick Shortcuts */}
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">Atalhos Rápidos:</span>
                  <button
                    type="button"
                    onClick={() => setPeriodShortcut('esta_semana')}
                    className="px-3 py-1 bg-slate-100 dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-emerald-950 text-slate-700 dark:text-slate-300 hover:text-emerald-700 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 transition-colors"
                  >
                    Esta Semana (Seg-Dom)
                  </button>
                  <button
                    type="button"
                    onClick={() => setPeriodShortcut('prox_semana')}
                    className="px-3 py-1 bg-slate-100 dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-emerald-950 text-slate-700 dark:text-slate-300 hover:text-emerald-700 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 transition-colors"
                  >
                    Próxima Semana
                  </button>
                  <button
                    type="button"
                    onClick={() => setPeriodShortcut('mes_atual')}
                    className="px-3 py-1 bg-slate-100 dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-emerald-950 text-slate-700 dark:text-slate-300 hover:text-emerald-700 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 transition-colors"
                  >
                    Mês Atual Completo
                  </button>
                  <button
                    type="button"
                    onClick={() => setPeriodShortcut('prox_mes')}
                    className="px-3 py-1 bg-slate-100 dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-emerald-950 text-slate-700 dark:text-slate-300 hover:text-emerald-700 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 transition-colors"
                  >
                    Próximo Mês
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">Data Inicial:</label>
                    <input
                      type="date"
                      required
                      value={periodStartDate}
                      onChange={(e) => setPeriodStartDate(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">Data Final:</label>
                    <input
                      type="date"
                      required
                      value={periodEndDate}
                      onChange={(e) => setPeriodEndDate(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">Turnos por Dia:</label>
                    <div className="flex items-center gap-3 mt-2">
                      <label className="flex items-center gap-1.5 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={periodTurnos.manha}
                          onChange={(e) => setPeriodTurnos({ ...periodTurnos, manha: e.target.checked })}
                          className="rounded text-emerald-600"
                        />
                        <span>Manhã</span>
                      </label>
                      <label className="flex items-center gap-1.5 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={periodTurnos.tarde}
                          onChange={(e) => setPeriodTurnos({ ...periodTurnos, tarde: e.target.checked })}
                          className="rounded text-emerald-600"
                        />
                        <span>Tarde</span>
                      </label>
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">Corretores / Turno:</label>
                    <input
                      type="number"
                      min={1}
                      max={10}
                      value={periodVagasPorTurno}
                      onChange={(e) => setPeriodVagasPorTurno(parseInt(e.target.value) || 1)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-bold"
                    />
                  </div>
                </div>

                {/* Participants Selection for Period */}
                <div className="space-y-3 pt-2">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-2">
                    <div>
                      <h4 className="font-bold text-xs text-slate-900 dark:text-white uppercase tracking-wider">
                        2. Corretores Participantes do Período ({periodParticipants.length} selecionados)
                      </h4>
                      <p className="text-[11px] text-slate-500">
                        O algoritmo distribuirá os plantões de forma equilibrada e justa entre todos os corretores marcados.
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setPeriodParticipants(activeBrokers.map((b) => b.id))}
                        className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
                      >
                        Selecionar Todos
                      </button>
                      <span className="text-slate-300">|</span>
                      <button
                        type="button"
                        onClick={() => setPeriodParticipants([])}
                        className="text-[11px] font-medium text-slate-500 hover:underline"
                      >
                        Limpar
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 max-h-48 overflow-y-auto p-2 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200 dark:border-slate-700">
                    {activeBrokers.map((u) => {
                      const isChecked = periodParticipants.includes(u.id);
                      return (
                        <label
                          key={u.id}
                          className={`flex items-center gap-2 p-2 rounded-lg cursor-pointer transition-colors border ${
                            isChecked
                              ? 'bg-white dark:bg-slate-750 border-emerald-300 dark:border-emerald-700 shadow-2xs'
                              : 'bg-transparent border-transparent hover:bg-slate-100 dark:hover:bg-slate-800'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setPeriodParticipants([...periodParticipants, u.id]);
                              } else {
                                setPeriodParticipants(periodParticipants.filter((id) => id !== u.id));
                              }
                            }}
                            className="w-4 h-4 rounded text-emerald-600"
                          />
                          <span className="font-semibold text-xs text-slate-900 dark:text-white truncate">
                            {u.name}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                {/* Period Generator Action Button */}
                <div className="pt-2 flex justify-end">
                  <button
                    type="button"
                    disabled={isPeriodGenerating || periodParticipants.length === 0}
                    onClick={handleGeneratePeriodSchedule}
                    className="px-6 py-2.5 rounded-xl font-bold text-xs bg-emerald-600 hover:bg-emerald-700 text-white flex items-center gap-2 shadow-xs transition-all disabled:opacity-50"
                  >
                    <Shuffle className={`w-4 h-4 ${isPeriodGenerating ? 'animate-spin' : ''}`} />
                    <span>{isPeriodGenerating ? 'Distribuindo Sorteios...' : '🎲 Sortear & Gerar Escala Equilibrada do Período'}</span>
                  </button>
                </div>
              </div>

              {/* Generated Period Preview */}
              {periodGeneratedScales && (
                <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4 animate-in fade-in">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
                    <div>
                      <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                        Pré-Visualização da Grade Gerada ({periodGeneratedScales.length} plantões sorteados)
                      </h3>
                      <p className="text-xs text-slate-500">
                        Revise a distribuição antes de publicar no calendário oficial.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={handleSavePeriodScales}
                      className="px-5 py-2.5 rounded-xl font-bold text-xs bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs flex items-center gap-1.5 transition-colors"
                    >
                      <Check className="w-4 h-4" />
                      <span>Publicar & Salvar Todas as Escalas</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 max-h-[500px] overflow-y-auto p-1">
                    {periodGeneratedScales.map((scaleItem, idx) => {
                      const dateParts = scaleItem.data.split('-');
                      const dateObj = new Date(parseInt(dateParts[0]), parseInt(dateParts[1]) - 1, parseInt(dateParts[2]));
                      const weekDay = dateObj.toLocaleDateString('pt-BR', { weekday: 'short' }).toUpperCase();
                      const isWeekend = dateObj.getDay() === 0 || dateObj.getDay() === 6;

                      return (
                        <div
                          key={idx}
                          className={`p-3.5 rounded-xl border space-y-2 text-xs transition-all ${
                            isWeekend
                              ? 'bg-amber-50/50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-800'
                              : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-slate-900 dark:text-white">
                              {dateParts[2]}/{dateParts[1]} ({weekDay})
                            </span>
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                              scaleItem.turno === 'manha'
                                ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300'
                                : 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/50 dark:text-indigo-300'
                            }`}>
                              Turno: {scaleItem.turno}
                            </span>
                          </div>

                          <div className="space-y-1">
                            <span className="text-[10px] text-slate-400 block">Corretores Sorteados:</span>
                            <div className="flex flex-wrap gap-1">
                              {scaleItem.corretorIds.map((cId) => {
                                const u = users.find((x) => x.id === cId);
                                return (
                                  <span key={cId} className="px-2 py-0.5 rounded bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-[11px] font-semibold text-slate-800 dark:text-slate-200">
                                    {u?.name || cId}
                                  </span>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ========================================================= */}
      {/* TAB 3: GRADE DE ESCALAS AGENDADAS (FULL VIEW & ACTIONS)   */}
      {/* ========================================================= */}
      {activeTab === 'grade_escalas' && (
        <div className="space-y-6">
          {/* Controls Header */}
          <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <div>
                <label className="text-[11px] font-semibold text-slate-500 block mb-0.5">Filtrar por Data:</label>
                <input
                  type="date"
                  value={gradeFilterDate}
                  onChange={(e) => setGradeFilterDate(e.target.value)}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-800 dark:text-slate-200"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-500 block mb-0.5">Filtrar por Turno:</label>
                <select
                  value={gradeFilterTurno}
                  onChange={(e) => setGradeFilterTurno(e.target.value)}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-800 dark:text-slate-200"
                >
                  <option value="todos">Todos os Turnos</option>
                  <option value="manha">Manhã</option>
                  <option value="tarde">Tarde</option>
                  <option value="integral">Integral</option>
                </select>
              </div>

              {gradeFilterDate && (
                <button
                  onClick={() => setGradeFilterDate('')}
                  className="self-end text-xs text-rose-600 hover:underline py-1.5"
                >
                  Limpar Filtros
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                id="btn-print-shift-grade"
                onClick={handlePrintGrade}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white dark:bg-slate-800 dark:hover:bg-slate-700 shadow-xs flex items-center gap-1.5 transition-colors"
                title="Imprimir grade completa em PDF sem cortes"
              >
                <Printer className="w-4 h-4" />
                <span>Imprimir Grade (PDF)</span>
              </button>

              <button
                onClick={handleCopyGradeToWhatsApp}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs flex items-center gap-1.5 transition-colors"
                title="Copiar texto formatado para o WhatsApp da equipe"
              >
                {copiedWhatsapp ? <Check className="w-4 h-4 text-white" /> : <Copy className="w-4 h-4" />}
                <span>{copiedWhatsapp ? 'Copiado para o WhatsApp!' : 'Copiar para WhatsApp'}</span>
              </button>

              <button
                onClick={() => setActiveTab('montar_escala')}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700 transition-colors flex items-center gap-1"
              >
                <Plus className="w-4 h-4" />
                <span>Adicionar Escala</span>
              </button>
            </div>
          </div>

          {/* Printable Grade Container */}
          <div ref={printGradeRef} className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
            <div className="border-b border-slate-100 dark:border-slate-800 pb-3 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-base text-slate-900 dark:text-white">
                  Quadro de Plantonistas — Loteamento Jardim Vivência
                </h3>
                <p className="text-xs text-slate-500">
                  Total de {filteredScales.length} escalas programadas
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-b border-slate-200 dark:border-slate-700">
                    <th className="p-3 font-bold">Data</th>
                    <th className="p-3 font-bold">Dia</th>
                    <th className="p-3 font-bold">Turno / Horário</th>
                    <th className="p-3 font-bold">Supervisor</th>
                    <th className="p-3 font-bold">Corretores Escalados</th>
                    <th className="p-3 font-bold text-right no-print">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredScales.map((scale) => {
                    const dateParts = scale.data.split('-');
                    const dateObj = new Date(parseInt(dateParts[0]), parseInt(dateParts[1]) - 1, parseInt(dateParts[2]));
                    const weekDay = dateObj.toLocaleDateString('pt-BR', { weekday: 'long' });
                    const turnoLabel = scale.turno === 'manha' ? 'Manhã (08h às 13h)' : scale.turno === 'tarde' ? 'Tarde (13h às 18h)' : 'Integral (08h às 18h)';

                    return (
                      <tr key={scale.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50">
                        <td className="p-3 font-bold font-mono text-slate-900 dark:text-white">{scale.data}</td>
                        <td className="p-3 capitalize text-slate-600 dark:text-slate-300">{weekDay}</td>
                        <td className="p-3 font-medium text-slate-800 dark:text-slate-200">
                          <span className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                            scale.turno === 'manha'
                              ? 'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-300'
                              : 'bg-indigo-100 text-indigo-900 dark:bg-indigo-950 dark:text-indigo-300'
                          }`}>
                            {turnoLabel}
                          </span>
                        </td>
                        <td className="p-3 font-semibold text-slate-700 dark:text-slate-300">{scale.supervisorNome}</td>
                        <td className="p-3">
                          <div className="flex flex-wrap gap-1.5">
                            {scale.corretorIds.map((cId) => {
                              const u = users.find((x) => x.id === cId);
                              return (
                                <span
                                  key={cId}
                                  className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-750 border border-slate-200 dark:border-slate-700 text-[11px] font-semibold text-slate-800 dark:text-slate-200"
                                >
                                  {u?.name || cId}
                                </span>
                              );
                            })}
                          </div>
                        </td>
                        <td className="p-3 text-right no-print">
                          <button
                            onClick={() => {
                              if (confirm(`Deseja remover a escala do dia ${scale.data}?`)) {
                                deleteScale(scale.id);
                              }
                            }}
                            className="p-1.5 rounded-lg text-rose-500 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950 transition-colors"
                            title="Excluir escala"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              {filteredScales.length === 0 && (
                <div className="p-12 text-center text-slate-400 text-xs italic">
                  Nenhuma escala encontrada para os filtros selecionados.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* TAB 4: CONTROLE DE PRESENÇA & CHECK-IN                   */}
      {/* ========================================================= */}
      {activeTab === 'presenca' && (
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
          <div className="border-b border-slate-100 dark:border-slate-800 pb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <UserCheck className="w-5 h-5 text-emerald-600" />
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                Controle de Presença & Frequência do Plantão
              </h3>
            </div>
            <span className="text-xs text-slate-500">
              Total de {attendances.length} registros hoje
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {attendances.map((att) => (
              <div
                key={att.id}
                className="p-4 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 flex flex-col justify-between gap-3 text-xs"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-slate-900 dark:text-white">{att.corretorNome}</span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                      att.status === 'presente'
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                        : att.status === 'atrasado'
                        ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                        : 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                    }`}>
                      {att.status.replace('_', ' ')}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1">Check-in: {att.dataHoraCheckin}</p>
                </div>

                <div className="pt-2 border-t border-slate-200 dark:border-slate-700 flex items-center justify-between">
                  <span className="text-[11px] text-slate-500">Alterar Status:</span>
                  <select
                    value={att.status}
                    onChange={(e) => updateAttendance(att.id, e.target.value as any)}
                    className="text-xs px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-750 font-medium text-slate-800 dark:text-slate-200"
                  >
                    <option value="presente">Presente</option>
                    <option value="atrasado">Atrasado</option>
                    <option value="falta_justificada">Justificada</option>
                    <option value="falta">Falta</option>
                  </select>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* MODAL: SAÍDA DA ROLETA                                       */}
      {/* ------------------------------------------------------------- */}
      {exitModalAttendanceId && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 md:p-6 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col overflow-hidden animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-slate-800 shrink-0">
              <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400 font-bold text-base">
                <ShieldAlert className="w-5 h-5" />
                <span>Saída da Roleta</span>
              </div>
              <button
                type="button"
                onClick={() => setExitModalAttendanceId(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs">
              <p className="text-slate-600 dark:text-slate-400">
                Informe o motivo da saída da roleta (ex: almoço, visita externa com cliente, compromisso pessoal). O corretor será retirado da fila ativa.
              </p>

              <div className="space-y-1.5">
                <label className="font-semibold text-slate-700 dark:text-slate-300">Motivo da Saída:</label>
                <textarea
                  required
                  rows={3}
                  placeholder="Descreva o motivo..."
                  value={exitMotivo}
                  onChange={(e) => setExitMotivo(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-rose-500"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 px-5 py-3 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50">
              <button
                type="button"
                onClick={() => setExitModalAttendanceId(null)}
                className="px-4 py-2 text-xs rounded-xl font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={!exitMotivo.trim()}
                onClick={handleConfirmExit}
                className="px-4 py-2 text-xs rounded-xl font-semibold bg-rose-600 hover:bg-rose-700 text-white disabled:opacity-50 transition-colors shadow-xs"
              >
                Confirmar Saída
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* MODAL: SORTEIO PRÉVIO DA ORDEM DA FILA                       */}
      {/* ------------------------------------------------------------- */}
      {showPreDrawModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 md:p-6 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col overflow-hidden animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-slate-800 shrink-0">
              <div className="flex items-center gap-2">
                <Dices className="w-5 h-5 text-emerald-600 animate-bounce" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Sorteio Prévio de Ordem do Dia</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowPreDrawModal(false)}
                disabled={isPreDrawing}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 disabled:opacity-30"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs">
              <div className="text-slate-600 dark:text-slate-300 space-y-1.5 bg-slate-50 dark:bg-slate-800/60 p-3.5 rounded-xl border border-slate-200 dark:border-slate-700">
                <p>
                  <strong>Como funciona?</strong> Este sorteio embaralha de forma 100% aleatória a ordem dos corretores que estão com presença ativa no plantão hoje.
                </p>
                <p>
                  A ordem definida servirá como a <strong>Fila de Atendimento Inicial</strong> do dia.
                </p>
              </div>

              <div className="space-y-2">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300 block">
                  Fila Atual ({activeQueue.length} corretores ativos):
                </span>
                <div className="space-y-1.5 max-h-48 overflow-y-auto p-2 bg-slate-100 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
                  {activeQueue.map((att, index) => {
                    const userObj = users.find((u) => u.id === att.corretorId);
                    return (
                      <div
                        key={att.id}
                        className={`flex items-center justify-between p-2 rounded-lg bg-white dark:bg-slate-750 border border-slate-200 dark:border-slate-700 text-xs transition-all ${
                          isPreDrawing ? 'animate-pulse border-emerald-400 bg-emerald-50/30' : ''
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="w-5 h-5 rounded-full bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 font-bold flex items-center justify-center text-[10px] shrink-0">
                            #{index + 1}
                          </span>
                          <img
                            src={userObj?.avatar}
                            alt={att.corretorNome}
                            className="w-5 h-5 rounded-md object-cover shrink-0"
                            referrerPolicy="no-referrer"
                          />
                          <span className="font-semibold text-slate-800 dark:text-slate-200 truncate">{att.corretorNome}</span>
                        </div>
                        <span className="text-[10px] bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 px-2 py-0.5 rounded font-medium">
                          {att.status === 'presente' ? 'Presente' : 'Atrasado'}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 px-5 py-3 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50">
              <button
                type="button"
                onClick={() => setShowPreDrawModal(false)}
                disabled={isPreDrawing}
                className="px-4 py-2 text-xs rounded-xl font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-50 transition-colors"
              >
                Voltar
              </button>
              <button
                type="button"
                onClick={handlePreDrawShuffle}
                disabled={isPreDrawing || activeQueue.length <= 1}
                className="px-5 py-2 text-xs rounded-xl font-bold bg-emerald-600 hover:bg-emerald-700 text-white flex items-center gap-1.5 disabled:opacity-40 transition-colors shadow-xs"
              >
                <Shuffle className={`w-3.5 h-3.5 ${isPreDrawing ? 'animate-spin' : ''}`} />
                <span>{isPreDrawing ? 'Embaralhando Fila...' : 'Sortear Nova Ordem'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
