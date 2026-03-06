import { useEffect, useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Layout } from '@/components/Layout';
import { useAuth } from '@/contexts/AuthContext';
import {
  Award,
  AlertTriangle,
  FileText,
  Calendar,
  Loader2,
  Trash2,
  ChevronLeft,
  Filter,
  User,
  Clock,
  CheckCircle2,
  Info,
  Plus,
  RefreshCw
} from "lucide-react";
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { GradeBadge, GradeDisplay } from '@/components/GradeDisplay';
import { AlunoCursos } from '@/components/AlunoCursos';

interface Aluno {
  id: string;
  nome: string;
  matricula: string | null;
  turma_id: string | null;
  turno: string;
  unidade_id: string | null;
  ano_entrada: number;
  data_nascimento: string;
  cpf: string | null;
  foto_url: string | null;
  consentimento_imagem: boolean;
  nota_disciplinar: number;
  status: string;
  turma?: {
    nome: string;
    ano_letivo: number;
  };
}

const ANOTACAO_LABELS: Record<string, string> = {
  "Leve": "Leve (Acumulado)",
  "Média": "Média (Acumulado)",
  "Grave": "Grave (-0.50)",
  "Gravíssima": "Gravíssima (-1.00)"
};

export default function AlunoDetalhe() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAdmin, isMonitor, isProfessor, professorId } = useAuth();
  const [aluno, setAluno] = useState<Aluno | null>(null);
  const [loading, setLoading] = useState(true);
  const [historico, setHistorico] = useState<any[]>([]);
  const [tiposAnotacaoDb, setTiposAnotacaoDb] = useState<any[]>([]);
  const [turmas, setTurmas] = useState<any[]>([]);
  const [loadingHist, setLoadingHist] = useState(false);

  // Form states
  const [anotacaoTipo, setAnotacaoTipo] = useState('');
  const [anotacaoData, setAnotacaoData] = useState('');
  const [anotacaoDesc, setAnotacaoDesc] = useState('');
  const [elogioTipo, setElogioTipo] = useState('');
  const [elogioData, setElogioData] = useState('');
  const [elogioDesc, setElogioDesc] = useState('');
  const [faltaDataInicio, setFaltaDataInicio] = useState('');
  const [faltaDataFim, setFaltaDataFim] = useState('');
  const [faltaMotivo, setFaltaMotivo] = useState('');
  const [faltaDetalhes, setFaltaDetalhes] = useState('');
  const [novaTurma, setNovaTurma] = useState('');
  const [saving, setSaving] = useState(false);
  const [filterAno, setFilterAno] = useState('all');

  useEffect(() => {
    fetchAluno();
    fetchTiposAnotacao();
    if (!isProfessor) fetchTurmas();
  }, [id, isProfessor]);

  const fetchAluno = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('alunos')
        .select('*, turma:turmas(nome, ano_letivo)')
        .eq('id', id)
        .single();

      if (error) throw error;

      // Professor access check
      if (isProfessor && professorId) {
        const { data: access } = await (supabase as any).from('professor_turmas')
          .select('id')
          .eq('professor_id', professorId)
          .eq('turma_id', data.turma_id)
          .maybeSingle();

        if (!access) {
          toast.error("Você não tem permissão para ver este aluno.");
          navigate('/portal-professor');
          return;
        }
      }

      setAluno(data as any);
      fetchAllHistorico();
    } catch (error) {
      console.error('Erro ao buscar aluno:', error);
      toast.error('Aluno não encontrado');
      navigate(-1);
    } finally {
      setLoading(false);
    }
  };

  const fetchTiposAnotacao = async () => {
    const { data } = await (supabase as any).from('tipos_anotacao').select('*').order('id');
    if (data) setTiposAnotacaoDb(data);
  };

  const fetchTurmas = async () => {
    const { data } = await (supabase as any).from('turmas').select('*').eq('status', 'ativa').order('nome');
    if (data) setTurmas(data);
  };

  const fetchAllHistorico = async () => {
    try {
      setLoadingHist(true);
      const [anotRes, elogRes, termosRes, faltasRes, profilesRes] = await Promise.all([
        (supabase.from('anotacoes') as any).select('*').eq('aluno_id', id),
        (supabase.from('elogios') as any).select('*').eq('aluno_id', id),
        (supabase.from('termos') as any).select('*').eq('aluno_id', id),
        (supabase.from('faltas') as any).select('*').eq('aluno_id', id),
        supabase.from('profiles').select('id, nome')
      ]);

      const profilesMap = new Map((profilesRes.data || []).map(p => [p.id, p.nome]));
      const anos = new Set<number>();

      const combined = [
        ...(anotRes.data || []).map(a => ({
          ...a,
          category: 'anotacao',
          descricao: a.descricao,
          label: ANOTACAO_LABELS[a.tipo] || a.tipo,
          peso: a.peso !== undefined && a.peso !== null
            ? (a.peso > 0 ? `+${a.peso.toFixed(2)}` : a.peso.toFixed(2))
            : (a.tipo === 'grave' ? '-0.50' : a.tipo === 'gravissima' ? '-1.00' : '0.00')
        })),
        ...(elogRes.data || []).map(e => ({
          ...e,
          category: 'elogio',
          descricao: e.feedback_professor || e.descricao, // Fallback para descricao se feedback_professor estiver vazio
          label: 'Elogio',
          peso: e.tipo === 'coletivo' ? '+0.20' : e.tipo === 'individual' ? '+0.40' : '+1.00'
        })),
        ...(termosRes.data || []).map(t => ({
          ...t,
          category: 'termo',
          label: 'Termo de Compromisso',
          peso: '-0.30'
        })),
        ...(faltasRes.data || []).map(f => ({
          ...f,
          category: 'falta',
          label: 'Falta Coletiva',
          peso: '0.00'
        }))
      ]
        .filter(item => {
          if (!isProfessor) return true;
          const userIdentifier = item.category === 'anotacao' ? item.criado_por : item.lancado_por;
          // Se for o autor, sempre vê (mesmo PENDENTE)
          if (userIdentifier === professorId || userIdentifier === user?.id) return true;
          return item.visibilidade === 'publico' && item.status === 'APROVADO';
        })
        .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

      combined.forEach(item => {
        const ano = item.ano_letivo || new Date(item.created_at).getFullYear();
        anos.add(ano);
        const userIdentifier = item.category === 'anotacao' ? item.criado_por : item.lancado_por;
        item.profile = { nome: profilesMap.get(userIdentifier) || '-' };
      });

      setHistorico(combined);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingHist(false);
    }
  };

  const handleAnotacao = async () => {
    if (!anotacaoTipo || !anotacaoDesc || !aluno) {
      toast.error('Preencha os campos obrigatórios');
      return;
    }
    setSaving(true);
    try {
      const { data: { user: authUser } } = await supabase.auth.getUser();
      if (!authUser) throw new Error('Sessão expirada');

      const selectedType = tiposAnotacaoDb.find(t => t.id === anotacaoTipo);
      const tipoNome = selectedType?.nome || 'Anotação';

      const payload = {
        aluno_id: aluno.id,
        turma_id: aluno.turma_id,
        tipo_id: anotacaoTipo, // Enviando o tipo_id do registro selecionado
        tipo: tipoNome,
        subtipo: tipoNome,
        categoria: "DISCIPLINAR",
        peso: selectedType?.peso_base || 0,
        status: "PENDENTE",
        criado_por: professorId || authUser.id,
        descricao: anotacaoDesc || ""
      };

      const { data, error } = await (supabase as any).from("anotacoes").insert(payload).select();

      if (error) throw error;

      toast.success('Anotação registrada com sucesso');
      setAnotacaoDesc('');
      fetchAllHistorico();
    } catch (e: any) {
      console.error('Erro ao registrar anotação:', e);
      toast.error('Erro ao registrar anotação');
    } finally {
      setSaving(false);
    }
  };

  const handleElogio = async () => {
    if (!elogioTipo || !aluno) {
      toast.error('Preencha os campos obrigatórios');
      return;
    }
    setSaving(true);
    try {
      const { data: { user: authUser } } = await supabase.auth.getUser();
      if (!authUser) throw new Error('Sessão expirada');

      const tipoNome = tiposAnotacaoDb.find(t => t.id === elogioTipo)?.nome || 'Elogio';

      const payload = {
        aluno_id: aluno.id,
        turma_id: aluno.turma_id,
        tipo_id: elogioTipo, // Enviando o tipo_id do registro selecionado
        descricao: elogioDesc || 'Elogio registrado',
        tipo: tipoNome,
        status: 'PENDENTE',
        lancado_por: professorId || authUser.id
      };

      const { data, error } = await (supabase as any).from('elogios').insert(payload).select();

      if (error) throw error;

      toast.success('Elogio registrado com sucesso');
      setElogioDesc('');
      fetchAllHistorico();
    } catch (e: any) {
      console.error('Erro ao registrar elogio:', e);
      toast.error('Erro ao registrar elogio');
    } finally {
      setSaving(false);
    }
  };

  const handleFalta = async () => {
    if (!faltaDataInicio || !faltaMotivo) {
      toast.error('Preencha os campos obrigatórios');
      return;
    }
    setSaving(true);
    try {
      const { data: { user: authUser } } = await supabase.auth.getUser();
      if (!authUser) throw new Error('Sessão expirada');

      const payload = {
        aluno_id: id,
        data_inico: faltaDataInicio, // Usando data_inico (conforme erro no schema do banco)
        data_fim: faltaDataFim || faltaDataInicio,
        motivo: faltaMotivo,
        detalhes: faltaDetalhes,
        lancado_por: professorId || authUser.id
      };

      console.log("=== DIAGNÓSTICO: LANÇANDO FALTA ===");
      console.log("Payload:", payload);

      const { data, error } = await (supabase.from('faltas') as any).insert(payload).select();

      if (error) {
        console.error("ERRO SUPABASE (faltas):", error);
        alert(`Erro do Banco: ${error.message}. Ver console para detalhes.`);
        throw error;
      }

      console.log("Sucesso:", data);
      toast.success('Falta registrada');
      setFaltaDataInicio('');
      setFaltaDataFim('');
      setFaltaMotivo('');
      setFaltaDetalhes('');
      fetchAllHistorico();
    } catch (e: any) {
      console.error('Erro ao registrar falta:', e);
      toast.error('Erro ao registrar falta');
    } finally {
      setSaving(false);
    }
  };

  const handleMudarTurma = async () => {
    if (!novaTurma) return;
    try {
      const { error } = await (supabase.from('alunos') as any).update({ turma_id: novaTurma }).eq('id', id);
      if (error) throw error;
      toast.success('Turma alterada');
      fetchAluno();
    } catch (e) {
      toast.error('Erro ao mudar turma');
    }
  };

  const handleArquivar = async () => {
    try {
      const { error } = await (supabase.from('alunos') as any).update({ status: 'arquivado' }).eq('id', id);
      if (error) throw error;
      toast.success('Aluno arquivado');
      navigate(-1);
    } catch (e) {
      toast.error('Erro ao arquivar');
    }
  };

  const handleDeleteHistorico = async (item: any) => {
    try {
      let table = '';
      if (item.category === 'anotacao') table = 'anotacoes';
      else if (item.category === 'elogio') table = 'elogios';
      else if (item.category === 'termo') table = 'termos';
      else if (item.category === 'falta') table = 'faltas';

      const { error } = await (supabase.from(table as any) as any).delete().eq('id', item.id);
      if (error) throw error;
      toast.success('Registro excluído');
      fetchAllHistorico();
    } catch (e) {
      toast.error('Erro ao excluir');
    }
  };

  const filteredItems = useMemo(() => {
    if (filterAno === 'all') return historico;
    return historico.filter(item => {
      const itemDate = new Date(item.created_at);
      return itemDate.getFullYear().toString() === filterAno;
    });
  }, [historico, filterAno]);

  const anosDisponiveis = useMemo(() => {
    const list = Array.from(new Set(historico.map(h => new Date(h.created_at).getFullYear())));
    return list.sort((a, b) => b - a);
  }, [historico]);

  const notaAtual = aluno?.nota_disciplinar || 10.0;

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
        </div>
      </Layout>
    );
  }

  if (!aluno) return null;

  return (
    <Layout>
      <div className="max-w-6xl mx-auto px-4 py-6 space-y-8">
        <Button variant="ghost" onClick={() => navigate(-1)} className="mb-2 group">
          <ChevronLeft className="h-4 w-4 mr-2 group-hover:-translate-x-1 transition-transform" />
          Voltar
        </Button>

        {/* Header Section */}
        <div className="card-military p-6 overflow-visible relative">
          <div className="flex flex-col md:flex-row items-center md:items-start gap-6 md:gap-8">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="relative shrink-0"
            >
              <div className="w-32 h-32 md:w-40 md:h-40 rounded-3xl overflow-hidden border-4 border-navy/10 shadow-2xl bg-muted flex items-center justify-center">
                {aluno.foto_url && aluno.consentimento_imagem ? (
                  <img src={aluno.foto_url} alt={aluno.nome} className="w-full h-full object-cover" />
                ) : (
                  <User size={64} className="text-muted-foreground/40" />
                )}
              </div>
              <div className="absolute -bottom-2 -right-2 bg-background p-1.5 rounded-xl shadow-lg border border-border">
                <Badge variant={aluno.status === 'ativo' ? 'default' : 'secondary'} className="rounded-lg px-2 h-6 font-bold uppercase tracking-tighter text-[10px]">
                  {aluno.status}
                </Badge>
              </div>
            </motion.div>

            <div className="flex-1 text-center md:text-left space-y-4">
              <div>
                <h1 className="text-3xl font-serif font-bold text-navy leading-tight">{aluno.nome}</h1>
                <p className="text-muted-foreground flex items-center justify-center md:justify-start gap-2 mt-1">
                  {aluno.turma?.nome ? `${aluno.turma.nome} - ${aluno.turma.ano_letivo}` : 'Sem turma'}
                  <span className="opacity-30">•</span> {aluno.turno}
                </p>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-2">
                <div className="p-3 rounded-2xl bg-muted/30 border border-border/50">
                  <p className="text-[10px] text-muted-foreground uppercase font-bold mb-1">Matrícula</p>
                  <p className="font-mono font-bold text-navy">#{aluno.matricula || '---'}</p>
                </div>
                <div className="p-3 rounded-2xl bg-muted/30 border border-border/50">
                  <p className="text-[10px] text-muted-foreground uppercase font-bold mb-1">Entrada</p>
                  <p className="font-bold text-navy">{aluno.ano_entrada}</p>
                </div>
                <div className="p-3 rounded-2xl bg-muted/30 border border-border/50 col-span-2 md:col-span-1">
                  <p className="text-[10px] text-muted-foreground uppercase font-bold mb-1">Nascimento</p>
                  <p className="font-bold text-navy whitespace-nowrap">{aluno.data_nascimento.split('-').reverse().join('/')}</p>
                </div>
                <div className="p-3 rounded-2xl bg-[#D4AF37]/10 border border-[#D4AF37]/20 flex items-center justify-between">
                  <div>
                    <p className="text-[10px] text-[#A68926] uppercase font-bold mb-0.5">Nota</p>
                    <p className="text-2xl font-serif font-bold text-navy">{notaAtual.toFixed(2)}</p>
                  </div>
                  <GradeBadge nota={notaAtual} />
                </div>
              </div>
            </div>
          </div>

          {!isProfessor && (
            <div className="flex gap-2 mt-6 border-t border-border/40 pt-6">
              <Dialog>
                <DialogTrigger asChild><Button variant="outline" size="sm" className="rounded-xl"><RefreshCw size={14} className="mr-2" /> Transferir</Button></DialogTrigger>
                <DialogContent className="max-w-md rounded-2xl">
                  <DialogHeader><DialogTitle>Transferir Aluno</DialogTitle></DialogHeader>
                  <div className="space-y-4 pt-4">
                    <Select value={novaTurma} onValueChange={setNovaTurma}>
                      <SelectTrigger className="rounded-xl h-12"><SelectValue placeholder="Selecione a nova turma..." /></SelectTrigger>
                      <SelectContent>
                        {turmas.filter(t => t.id !== aluno.turma_id).map(t => (
                          <SelectItem key={t.id} value={t.id}>{t.nome} ({t.ano_letivo})</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Button onClick={handleMudarTurma} className="btn-military w-full h-12 rounded-xl">Confirmar Transferência</Button>
                  </div>
                </DialogContent>
              </Dialog>
              <AlertDialog>
                <AlertDialogTrigger asChild><Button variant="destructive" size="sm" className="rounded-xl opacity-50 hover:opacity-100 transition-opacity">Arquivar</Button></AlertDialogTrigger>
                <AlertDialogContent className="rounded-2xl">
                  <AlertDialogHeader>
                    <AlertDialogTitle>Arquivar prontuário?</AlertDialogTitle>
                    <AlertDialogDescription>O aluno não aparecerá mais nas listas ativas, mas seu histórico será preservado.</AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel className="rounded-xl">Voltar</AlertDialogCancel>
                    <AlertDialogAction onClick={handleArquivar} className="rounded-xl bg-destructive hover:bg-destructive/90">Arquivar Aluno</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          )}
        </div>

        {/* Action Tabs */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1 space-y-6">
            <div className="card-military p-6">
              <h3 className="text-lg font-serif font-bold text-navy mb-4 flex items-center gap-2">
                <Plus className="h-5 w-5 text-[#D4AF37]" /> Lançar Registro
              </h3>
              <Tabs defaultValue="anotacoes">
                <TabsList className="w-full bg-muted/50 p-1 rounded-xl mb-4">
                  <TabsTrigger value="anotacoes" className="flex-1 rounded-lg">Anotação</TabsTrigger>
                  <TabsTrigger value="elogios" className="flex-1 rounded-lg">Elogio</TabsTrigger>
                  {!isProfessor && <TabsTrigger value="faltas" className="flex-1 rounded-lg">Falta</TabsTrigger>}
                </TabsList>

                <TabsContent value="anotacoes" className="space-y-4 mt-0">
                  <Select value={anotacaoTipo} onValueChange={setAnotacaoTipo}>
                    <SelectTrigger className="rounded-xl"><SelectValue placeholder="Tipo..." /></SelectTrigger>
                    <SelectContent>
                      {tiposAnotacaoDb.filter(t => t.categoria === 'anotacao' || Number(t.peso_base) <= 0).map(t => (
                        <SelectItem key={t.id} value={t.id}>
                          {t.nome} {t.acumula ? '(Acumulado)' : `(${Number(t.peso_base).toFixed(2)})`}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <input type="date" value={anotacaoData} onChange={e => setAnotacaoData(e.target.value)} className="border rounded px-2 py-1 w-full" />
                  <Textarea placeholder="Descreva o incidente..." value={anotacaoDesc} onChange={e => setAnotacaoDesc(e.target.value)} className="rounded-xl min-h-[120px]" />
                  <Button onClick={handleAnotacao} disabled={saving} className="btn-military w-full h-11 rounded-xl">
                    {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Lançar Anotação'}
                  </Button>
                </TabsContent>

                <TabsContent value="elogios" className="space-y-4 mt-0">
                  <Select value={elogioTipo} onValueChange={setElogioTipo}>
                    <SelectTrigger className="rounded-xl"><SelectValue placeholder="Condecoração..." /></SelectTrigger>
                    <SelectContent>
                      {tiposAnotacaoDb.filter(t => Number(t.peso_base) > 0).map(t => (
                        <SelectItem key={t.id} value={t.id}>{t.nome}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <input type="date" value={elogioData} onChange={e => setElogioData(e.target.value)} className="border rounded px-2 py-1 w-full" />
                  <Textarea placeholder="Motivo do elogio..." value={elogioDesc} onChange={e => setElogioDesc(e.target.value)} className="rounded-xl min-h-[100px]" />
                  <Button onClick={handleElogio} disabled={saving} className="btn-gold w-full h-11 rounded-xl">
                    {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Lançar Elogio'}
                  </Button>
                </TabsContent>

                {!isProfessor && (
                  <TabsContent value="faltas" className="space-y-4 mt-0">
                    <div className="grid grid-cols-2 gap-2">
                      <input type="date" value={faltaDataInicio} onChange={e => setFaltaDataInicio(e.target.value)} className="border rounded px-2 py-1 w-full" />
                      <input type="date" value={faltaDataFim} onChange={e => setFaltaDataFim(e.target.value)} className="border rounded px-2 py-1 w-full" />
                    </div>
                    <Select value={faltaMotivo} onValueChange={setFaltaMotivo}>
                      <SelectTrigger className="rounded-xl"><SelectValue placeholder="Motivo..." /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Saúde">Atestado Médico</SelectItem>
                        <SelectItem value="Familiar">Motivo Familiar</SelectItem>
                        <SelectItem value="Representação">Representação Escolar</SelectItem>
                      </SelectContent>
                    </Select>
                    <Button onClick={handleFalta} disabled={saving} className="btn-military w-full h-11 rounded-xl">Registrar Falta</Button>
                  </TabsContent>
                )}
              </Tabs>
            </div>

            <div className="card-military p-6">
              <AlunoCursos alunoId={id as string} />
            </div>
          </div>

          <div className="lg:col-span-2 space-y-6">
            <div className="card-military p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-serif font-bold text-navy">Histórico Disciplinar</h3>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2 bg-muted/50 px-3 py-1.5 rounded-xl border border-border">
                    <Filter size={14} className="text-muted-foreground" />
                    <select value={filterAno} onChange={(e) => setFilterAno(e.target.value)} className="bg-transparent text-sm font-bold focus:outline-none">
                      <option value="all">TODOS ANOS</option>
                      {anosDisponiveis.map(ano => <option key={ano} value={ano.toString()}>{ano}</option>)}
                    </select>
                  </div>
                </div>
              </div>

              {loadingHist ? (
                <div className="flex flex-col items-center justify-center py-20 gap-3">
                  <Loader2 className="h-8 w-8 animate-spin text-[#D4AF37]" />
                  <p className="text-sm text-muted-foreground animate-pulse">Buscando registros...</p>
                </div>
              ) : filteredItems.length === 0 ? (
                <div className="text-center py-16 px-4 bg-muted/20 rounded-3xl border-2 border-dashed border-border/50">
                  <Info className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
                  <p className="text-muted-foreground font-medium italic">Nenhum registro encontrado para este filtro.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  <AnimatePresence mode="popLayout">
                    {filteredItems.map((item) => (
                      <motion.div
                        key={item.id}
                        layout
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="group relative flex flex-col md:flex-row md:items-center gap-4 p-4 rounded-2xl bg-muted/20 border border-border/40 hover:bg-muted/40 hover:border-[#D4AF37]/30 transition-all shadow-sm overflow-hidden"
                      >
                        <div className={cn(
                          "absolute left-0 top-0 bottom-0 w-1",
                          item.category === 'elogio' ? "bg-green-500" :
                            item.category === 'termo' ? "bg-red-500" :
                              "bg-orange-500"
                        )} />

                        <div className="shrink-0 flex items-center gap-3">
                          <div className={cn(
                            "p-2.5 rounded-xl",
                            item.category === 'elogio' ? "bg-green-500/10 text-green-700" : "bg-orange-500/10 text-orange-700"
                          )}>
                            {item.category === 'elogio' ? <Award size={20} /> : <AlertTriangle size={20} />}
                          </div>
                          <div className="md:hidden flex-1">
                            <span className="text-[10px] font-bold text-muted-foreground uppercase">{format(new Date(item.created_at), 'dd MMM yyyy')}</span>
                          </div>
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-bold text-navy truncate">{item.label}</span>
                            {item.status === 'PENDENTE' && <Badge className="bg-yellow-500/20 text-yellow-700 border-none h-4 px-1.5 text-[8px] font-black uppercase">pendente</Badge>}
                          </div>
                          <p className="text-xs text-muted-foreground line-clamp-1 italic">"{item.descricao || 'Sem descrição'}"</p>
                        </div>

                        <div className="flex items-center justify-between md:justify-end gap-6 shrink-0">
                          <div className="text-right hidden md:block">
                            <p className="text-[10px] font-black text-muted-foreground uppercase">{format(new Date(item.created_at), 'dd/MM/yyyy')}</p>
                            <p className="text-[10px] text-muted-foreground/60">{format(new Date(item.created_at), 'HH:mm')}</p>
                          </div>

                          <div className={cn(
                            "px-3 py-1 rounded-lg font-mono font-bold text-xs border",
                            item.peso.startsWith('+') ? "bg-green-500/5 text-green-600 border-green-500/20" :
                              item.peso === '0.00' ? "bg-muted text-muted-foreground border-border" : "bg-red-500/5 text-red-600 border-red-500/20"
                          )}>
                            {item.peso}
                          </div>

                          {!isProfessor && (
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg text-muted-foreground/30 hover:text-destructive hover:bg-destructive/5">
                                  <Trash2 size={16} />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent className="rounded-2xl">
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Excluir registro?</AlertDialogTitle>
                                  <AlertDialogDescription>Esta ação não pode ser desfeita e a nota do aluno será alterada.</AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel className="rounded-xl">Cancelar</AlertDialogCancel>
                                  <AlertDialogAction onClick={() => handleDeleteHistorico(item)} className="rounded-xl bg-destructive hover:bg-destructive/90">Confirmar Exclusão</AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          )}
                        </div>

                        <Dialog>
                          <DialogTrigger asChild>
                            <button className="absolute inset-0 z-0 cursor-pointer pointer-events-auto md:w-[calc(100%-80px)]" />
                          </DialogTrigger>
                          <DialogContent className="rounded-3xl max-w-lg">
                            <DialogHeader>
                              <DialogTitle className="font-serif">Detalhamento do Registro</DialogTitle>
                            </DialogHeader>
                            <div className="space-y-6 pt-4">
                              <div className="flex items-center justify-between p-4 rounded-2xl bg-muted/30">
                                <div>
                                  <p className="text-[10px] font-black text-muted-foreground uppercase opacity-50 mb-1">Data do Evento</p>
                                  <p className="font-bold text-navy">{format(new Date(item.created_at), "eeee, dd 'de' MMMM 'de' yyyy", { locale: ptBR })}</p>
                                </div>
                                <div className="text-right">
                                  <p className="text-[10px] font-black text-muted-foreground uppercase opacity-50 mb-1">Impacto</p>
                                  <p className={cn("text-xl font-bold font-serif", item.peso.startsWith('+') ? "text-green-600" : "text-red-600")}>{item.peso}</p>
                                </div>
                              </div>

                              <div>
                                <p className="text-[10px] font-black text-muted-foreground uppercase mb-2">Descrição Completa</p>
                                <div className="p-5 rounded-2xl bg-muted/10 border border-border/50 text-sm leading-relaxed text-foreground/80 italic">
                                  "{item.descricao || 'Nenhuma descrição detalhada fornecida.'}"
                                </div>
                              </div>

                              <div className="flex items-center justify-between border-t border-border pt-4">
                                <div className="flex items-center gap-2">
                                  <div className="w-8 h-8 rounded-full bg-navy/5 flex items-center justify-center">
                                    <User size={14} className="text-navy/40" />
                                  </div>
                                  <div>
                                    <p className="text-[9px] font-bold text-muted-foreground uppercase">Registrado por</p>
                                    <p className="text-xs font-bold text-navy">{item.profile?.nome || 'Sistema'}</p>
                                  </div>
                                </div>
                                <Badge variant="outline" className="rounded-lg h-6 px-2 text-[9px] font-bold uppercase">{item.status}</Badge>
                              </div>
                            </div>
                          </DialogContent>
                        </Dialog>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
