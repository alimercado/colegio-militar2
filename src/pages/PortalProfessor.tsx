/**
 * PortalProfessor.tsx
 * ─────────────────────────────────────────────────────────────────
 * Portal exclusivo do professor. Permite:
 *   1. Visualizar suas turmas (via RLS)
 *   2. Ver alunos de cada turma
 *   3. Lançar eventos pedagógicos (Anotação, Elogio, Falta)
 *   4. Acompanhar o histórico de eventos enviados e seus status
 *
 * REGRAS:
 *   - Nenhum formulário é bloqueado por status
 *   - Formulário sempre renderiza após submit
 *   - Erros nunca são silenciosos
 *   - Estado de turma/aluno persiste ao trocar abas
 * ─────────────────────────────────────────────────────────────────
 */

import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';

import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { motion, AnimatePresence } from 'framer-motion';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import {
    BookOpen,
    Users,
    ClipboardList,
    PlusCircle,
    Loader2,
    CheckCircle2,
    XCircle,
    Clock,
    ChevronRight,
    ArrowLeft,
    Send,
    GraduationCap,
    AlertCircle,
    Star,
    AlertTriangle,
    FileText,
    RefreshCw,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';

// ─── Types ──────────────────────────────────────────────────────────────────

interface Turma { id: string; nome: string; ano_letivo: number; }
interface Aluno { id: string; nome: string; matricula: string | null; }
interface EventoPedagogico {
    id: string; aluno_id: string; tipo: string;
    descricao: string | null; status: string; created_at: string;
    aluno_nome?: string;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: string }) {
    const s = (status || '').toUpperCase();
    if (s === 'APROVADO') return (
        <Badge className="bg-green-500/20 text-green-700 border-green-300 gap-1">
            <CheckCircle2 className="h-3 w-3" /> Aprovado
        </Badge>
    );
    if (s === 'REJEITADO') return (
        <Badge className="bg-red-500/20 text-red-700 border-red-300 gap-1">
            <XCircle className="h-3 w-3" /> Rejeitado
        </Badge>
    );
    return (
        <Badge className="bg-yellow-500/20 text-yellow-700 border-yellow-300 gap-1">
            <Clock className="h-3 w-3" /> Pendente
        </Badge>
    );
}

const TIPO_INFO: Record<string, { label: string; color: string; icon: React.ReactNode; desc: string }> = {
    anotacao: { label: 'Anotação Disciplinar', color: 'text-orange-700 bg-orange-500/10 border-orange-200', icon: <FileText className="h-4 w-4" />, desc: 'Registre uma ocorrência disciplinar.' },
    elogio: { label: 'Elogio', color: 'text-green-700 bg-green-500/10 border-green-200', icon: <Star className="h-4 w-4" />, desc: 'Reconheça comportamento positivo do aluno.' },
    falta: { label: 'Ocorrência / Falta', color: 'text-red-700 bg-red-500/10 border-red-200', icon: <AlertTriangle className="h-4 w-4" />, desc: 'Registre ausência ou ocorrência.' },
};

// ─── Página principal ─────────────────────────────────────────────────────────

type Tab = 'turmas' | 'historico';

export default function PortalProfessor() {
    const { user, professorId, tenantId } = useAuth();
    const { toast } = useToast();
    const navigate = useNavigate();

    const [activeTab, setActiveTab] = useState<Tab>('turmas');

    // Turmas / Alunos — estado PERSISTE ao trocar abas
    const [turmas, setTurmas] = useState<Turma[]>([]);
    const [loadingTurmas, setLoadingTurmas] = useState(true);
    const [selectedTurma, setSelectedTurma] = useState<Turma | null>(null);
    const [alunos, setAlunos] = useState<Aluno[]>([]);
    const [loadingAlunos, setLoadingAlunos] = useState(false);
    const [selectedAluno, setSelectedAluno] = useState<Aluno | null>(null);

    // Histórico
    const [historico, setHistorico] = useState<EventoPedagogico[]>([]);
    const [loadingHistorico, setLoadingHistorico] = useState(false);
    const [erroHistorico, setErroHistorico] = useState<string | null>(null);

    // ── Fetch turmas ─────────────────────────────────────────────────────────
    const fetchTurmas = useCallback(async () => {
        setLoadingTurmas(true);
        try {
            const { data, error } = await supabase
                .from('turmas')
                .select('id, nome, ano_letivo')
                .order('ano_letivo', { ascending: false });
            if (error) throw error;
            setTurmas(data || []);
        } catch (err: any) {
            console.error('[PortalProfessor] fetchTurmas:', err);
            toast({ title: 'Erro ao carregar turmas.', description: err.message, variant: 'destructive' });
        }
        setLoadingTurmas(false);
    }, [toast]);

    useEffect(() => { fetchTurmas(); }, [fetchTurmas]);

    // ── Fetch alunos ──────────────────────────────────────────────────────────
    const fetchAlunos = async (turma: Turma) => {
        setSelectedTurma(turma);
        setSelectedAluno(null);
        setAlunos([]);
        setLoadingAlunos(true);
        try {
            const { data, error } = await supabase
                .from('alunos')
                .select('id, nome, matricula')
                .eq('turma_id', turma.id)
                .eq('arquivado', false)
                .order('nome');
            if (error) throw error;
            setAlunos(data || []);
        } catch (err: any) {
            console.error('[PortalProfessor] fetchAlunos:', err);
            toast({ title: 'Erro ao carregar alunos.', description: err.message, variant: 'destructive' });
        }
        setLoadingAlunos(false);
    };

    // ── Fetch histórico ───────────────────────────────────────────────────────
    const fetchHistorico = useCallback(async () => {
        if (!professorId) return;
        setLoadingHistorico(true);
        setErroHistorico(null);
        try {
            // Unify records from anotacoes, elogios and faltas
            console.log("[PortalProfessor] Buscando histórico para professorId:", professorId);
            const [anotData, elogRes, faltRes] = await Promise.all([
                (supabase.from('anotacoes') as any).select('id, tipo, descricao, status, created_at, aluno:alunos(nome)').eq('criado_por', professorId).order('created_at', { ascending: false }),
                (supabase.from('elogios') as any).select('id, tipo, descricao, status, created_at, aluno:alunos(nome)').eq('lancado_por', professorId).order('created_at', { ascending: false }),
                (supabase.from('faltas') as any).select('id, motivo, detalhes, status, created_at, aluno:alunos(nome)').eq('lancado_por', professorId).order('created_at', { ascending: false })
            ]);

            console.log("[PortalProfessor] Resultados:", {
                anotacoes: anotData.data?.length || 0,
                elogios: elogRes.data?.length || 0,
                faltas: faltRes.data?.length || 0
            });

            if (anotData.error) console.error("[PortalProfessor] Erro Anotações:", anotData.error);
            if (elogRes.error) console.error("[PortalProfessor] Erro Elogios:", elogRes.error);
            if (faltRes.error) console.error("[PortalProfessor] Erro Faltas:", faltRes.error);


            const logs: EventoPedagogico[] = [
                ...(anotData.data || []).map(a => ({
                    id: a.id,
                    aluno_id: '',
                    tipo: 'anotacao',
                    descricao: a.descricao,
                    status: a.status,
                    created_at: a.created_at,
                    aluno_nome: (a.aluno as any)?.nome
                })),
                ...(elogRes.data || []).map(e => ({
                    id: e.id,
                    aluno_id: '',
                    tipo: 'elogio',
                    descricao: e.descricao,
                    status: e.status,
                    created_at: e.created_at,
                    aluno_nome: (e.aluno as any)?.nome
                })),
                ...(faltRes.data || []).map(f => ({
                    id: f.id,
                    aluno_id: '',
                    tipo: 'falta',
                    descricao: f.motivo + (f.detalhes ? ': ' + f.detalhes : ''),
                    status: f.status,
                    created_at: f.created_at,
                    aluno_nome: (f.aluno as any)?.nome
                }))
            ];

            setHistorico(logs.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()));
        } catch (err: any) {
            console.error('[PortalProfessor] fetchHistorico:', err);
            setErroHistorico(err.message);
        } finally {
            setLoadingHistorico(false);
        }
    }, [professorId, user?.id]);

    useEffect(() => {
        if (activeTab === 'historico') fetchHistorico();
    }, [activeTab, fetchHistorico]);

    // ── Type labels ───────────────────────────────────────────────────────────
    const tipoBadgeClass = (tipo: string) => {
        if (tipo === 'elogio') return 'bg-green-500/15 text-green-700 border-green-300';
        if (tipo === 'falta') return 'bg-red-500/15 text-red-700 border-red-300';
        if (tipo === 'anotacao') return 'bg-orange-500/15 text-orange-700 border-orange-300';
        return 'bg-blue-500/15 text-blue-700 border-blue-300';
    };

    // ─── Render ───────────────────────────────────────────────────────────────
    return (
        <div className="max-w-4xl mx-auto">
            {/* Header */}
            <div className="flex items-center gap-3 mb-6">
                <div className="p-2 rounded-xl bg-[#D4AF37]/15 border border-[#D4AF37]/30">
                    <GraduationCap className="h-6 w-6 text-[#D4AF37]" />
                </div>
                <div>
                    <h1 className="text-xl font-bold font-serif text-foreground">Portal do Professor</h1>
                    <p className="text-xs text-muted-foreground">Lançamento de registros pedagógicos</p>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 mb-6 bg-muted/40 p-1 rounded-xl border border-border w-fit">
                {([
                    { key: 'turmas', label: 'Turmas & Alunos', icon: BookOpen },
                    { key: 'historico', label: 'Meus Registros', icon: ClipboardList },
                ] as const).map(({ key, label, icon: Icon }) => (
                    <button
                        key={key}
                        id={`tab-${key}`}
                        onClick={() => setActiveTab(key)}
                        className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-200 ${activeTab === key
                            ? 'bg-[#D4AF37] text-black shadow-md'
                            : 'text-muted-foreground hover:text-foreground hover:bg-muted/60'
                            }`}
                    >
                        <Icon className="h-4 w-4" />
                        {label}
                    </button>
                ))}
            </div>

            <AnimatePresence mode="wait">

                {/* ── TAB: Turmas & Alunos ──────────────────────────────────── */}
                {activeTab === 'turmas' && (
                    <motion.div
                        key="turmas"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.2 }}
                    >
                        {/* State: nenhuma turma selecionada */}
                        {!selectedTurma && (
                            <div className="space-y-3">
                                <p className="text-sm text-muted-foreground mb-4">
                                    Selecione uma turma para ver seus alunos e registrar ocorrências.
                                </p>
                                {loadingTurmas ? (
                                    <div className="flex justify-center py-10">
                                        <Loader2 className="h-8 w-8 animate-spin text-[#D4AF37]" />
                                    </div>
                                ) : turmas.length === 0 ? (
                                    <div className="text-center py-10 text-muted-foreground">
                                        <BookOpen className="h-10 w-10 mx-auto mb-2 opacity-30" />
                                        <p>Nenhuma turma disponível.</p>
                                        <p className="text-xs mt-1">Peça ao administrador para vinculá-lo a uma turma.</p>
                                    </div>
                                ) : (
                                    turmas.map(turma => (
                                        <motion.button
                                            key={turma.id}
                                            id={`turma-${turma.id}`}
                                            onClick={() => fetchAlunos(turma)}
                                            whileHover={{ scale: 1.01, x: 4 }}
                                            whileTap={{ scale: 0.99 }}
                                            className="w-full flex items-center justify-between p-4 rounded-xl bg-card border border-border hover:border-[#D4AF37]/50 hover:shadow-md transition-all text-left"
                                        >
                                            <div className="flex items-center gap-3">
                                                <div className="p-2 rounded-lg bg-[#D4AF37]/10">
                                                    <BookOpen className="h-4 w-4 text-[#D4AF37]" />
                                                </div>
                                                <div>
                                                    <p className="font-bold text-foreground">{turma.nome}</p>
                                                    <p className="text-xs text-muted-foreground">Ano letivo: {turma.ano_letivo}</p>
                                                </div>
                                            </div>
                                            <ChevronRight className="h-5 w-5 text-muted-foreground" />
                                        </motion.button>
                                    ))
                                )}
                            </div>
                        )}

                        {/* State: turma selecionada, nenhum aluno selecionado */}
                        {selectedTurma && !selectedAluno && (
                            <div>
                                <button
                                    id="btn-voltar-turmas"
                                    onClick={() => { setSelectedTurma(null); setAlunos([]); }}
                                    className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-4 transition-colors"
                                >
                                    <ArrowLeft className="h-4 w-4" /> Voltar às turmas
                                </button>

                                <div className="flex items-center gap-2 mb-4 p-3 rounded-xl bg-[#D4AF37]/10 border border-[#D4AF37]/30">
                                    <BookOpen className="h-4 w-4 text-[#D4AF37]" />
                                    <span className="font-bold text-foreground">{selectedTurma.nome}</span>
                                    <span className="text-xs text-muted-foreground ml-1">· Ano letivo {selectedTurma.ano_letivo}</span>
                                </div>

                                {loadingAlunos ? (
                                    <div className="flex justify-center py-10">
                                        <Loader2 className="h-8 w-8 animate-spin text-[#D4AF37]" />
                                    </div>
                                ) : alunos.length === 0 ? (
                                    <div className="text-center py-10 text-muted-foreground">
                                        <Users className="h-10 w-10 mx-auto mb-2 opacity-40" />
                                        <p>Nenhum aluno nesta turma.</p>
                                    </div>
                                ) : (
                                    <div className="space-y-2">
                                        {alunos.map(aluno => (
                                            <motion.div
                                                key={aluno.id}
                                                initial={{ opacity: 0, y: 6 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                className="flex items-center justify-between p-4 rounded-xl bg-card border border-border hover:border-border/70 transition-colors"
                                            >
                                                <div className="flex items-center gap-3">
                                                    <div className="h-9 w-9 rounded-full bg-muted flex items-center justify-center font-bold text-sm text-muted-foreground">
                                                        {aluno.nome.charAt(0).toUpperCase()}
                                                    </div>
                                                    <div>
                                                        <p className="font-semibold text-foreground text-sm">{aluno.nome}</p>
                                                        <p className="text-xs text-muted-foreground">
                                                            Matrícula: <span className="font-mono">{aluno.matricula || '—'}</span>
                                                        </p>
                                                    </div>
                                                </div>
                                                <Button
                                                    id={`btn-ver-aluno-${aluno.id}`}
                                                    size="sm"
                                                    onClick={() => navigate(`/aluno/${aluno.id}`)}
                                                    className="bg-black hover:bg-black/80 text-white font-bold gap-1.5 text-xs"
                                                >
                                                    <BookOpen className="h-3.5 w-3.5" />
                                                    Ficha do Aluno
                                                </Button>

                                            </motion.div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}


                    </motion.div>
                )}

                {/* ── TAB: Histórico ──────────────────────────────────────── */}
                {activeTab === 'historico' && (
                    <motion.div
                        key="historico"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.2 }}
                    >
                        <div className="flex items-center justify-between mb-4">
                            <p className="text-sm text-muted-foreground">
                                Seus registros enviados — acompanhe o status de aprovação.
                            </p>
                            <button
                                onClick={fetchHistorico}
                                className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground px-3 py-1.5 rounded-lg border border-border hover:bg-muted/40 transition-all"
                            >
                                <RefreshCw className="h-3.5 w-3.5" /> Atualizar
                            </button>
                        </div>

                        {/* Erro visível */}
                        {erroHistorico && (
                            <div className="flex items-start gap-3 p-4 mb-4 rounded-xl bg-red-500/10 border border-red-200 text-red-800">
                                <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
                                <div>
                                    <p className="font-semibold text-sm">Erro ao carregar histórico</p>
                                    <p className="text-xs mt-1">{erroHistorico}</p>
                                </div>
                            </div>
                        )}

                        {loadingHistorico ? (
                            <div className="flex justify-center py-10">
                                <Loader2 className="h-8 w-8 animate-spin text-[#D4AF37]" />
                            </div>
                        ) : historico.length === 0 && !erroHistorico ? (
                            <div className="text-center py-14 text-muted-foreground">
                                <ClipboardList className="h-12 w-12 mx-auto mb-3 opacity-30" />
                                <p className="font-semibold">Nenhum registro enviado ainda.</p>
                                <p className="text-sm mt-1">Vá a "Turmas & Alunos" e faça seu primeiro lançamento.</p>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {/* Desktop table */}
                                <div className="hidden md:block overflow-x-auto rounded-xl border border-border">
                                    <table className="w-full text-sm">
                                        <thead className="bg-muted/50">
                                            <tr>
                                                {['Data', 'Aluno', 'Tipo', 'Descrição', 'Status'].map(h => (
                                                    <th key={h} className="text-left p-3 text-xs font-bold uppercase tracking-wider text-muted-foreground">{h}</th>
                                                ))}
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {historico.map((ev, i) => (
                                                <motion.tr
                                                    key={ev.id}
                                                    initial={{ opacity: 0, x: -8 }}
                                                    animate={{ opacity: 1, x: 0 }}
                                                    transition={{ delay: i * 0.03 }}
                                                    className="border-t border-border hover:bg-muted/30 transition-colors"
                                                >
                                                    <td className="p-3 whitespace-nowrap text-muted-foreground text-xs font-mono">
                                                        {ev.created_at ? format(new Date(ev.created_at), 'dd/MM/yyyy HH:mm', { locale: ptBR }) : '—'}
                                                    </td>
                                                    <td className="p-3 font-semibold text-foreground">{ev.aluno_nome || '—'}</td>
                                                    <td className="p-3">
                                                        <span className={`inline-block px-2 py-0.5 rounded text-xs font-bold border ${tipoBadgeClass(ev.tipo)}`}>
                                                            {TIPO_INFO[ev.tipo]?.label || ev.tipo}
                                                        </span>
                                                    </td>
                                                    <td className="p-3 max-w-[260px]">
                                                        <p className="text-sm text-muted-foreground line-clamp-2" title={ev.descricao || ''}>
                                                            {ev.descricao || '—'}
                                                        </p>
                                                    </td>
                                                    <td className="p-3"><StatusBadge status={ev.status} /></td>
                                                </motion.tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>

                                {/* Mobile cards */}
                                <div className="md:hidden space-y-3">
                                    {historico.map((ev, i) => (
                                        <motion.div
                                            key={ev.id}
                                            initial={{ opacity: 0, y: 8 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: i * 0.04 }}
                                            className="bg-card border border-border rounded-xl p-4 space-y-2"
                                        >
                                            <div className="flex justify-between items-start">
                                                <span className={`inline-block px-2 py-0.5 rounded text-xs font-bold border ${tipoBadgeClass(ev.tipo)}`}>
                                                    {TIPO_INFO[ev.tipo]?.label || ev.tipo}
                                                </span>
                                                <StatusBadge status={ev.status} />
                                            </div>
                                            <p className="font-bold text-foreground">{ev.aluno_nome || '—'}</p>
                                            {ev.descricao && (
                                                <p className="text-sm text-muted-foreground italic">"{ev.descricao}"</p>
                                            )}
                                            <p className="text-xs text-muted-foreground font-mono">
                                                {ev.created_at ? format(new Date(ev.created_at), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR }) : '—'}
                                            </p>
                                        </motion.div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </motion.div>
                )}

            </AnimatePresence>
        </div>
    );
}
