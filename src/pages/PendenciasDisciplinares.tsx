import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import {
    Award,
    FileText,
    CheckCircle2,
    XCircle,
    Loader2,
    RefreshCw,
    User,
    Calendar,
    Clock
} from "lucide-react";
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface PendenciaItem {
    id: string;
    aluno_id: string;
    tipo: string;
    descricao: string | null;
    status: string;
    created_at: string;
    professor_id?: string;
    category: 'anotacao' | 'elogio';
    aluno?: { nome: string; turma_id: string | null };
    tipo_info?: { nome: string; peso_base: number };
}

export default function PendenciasDisciplinares() {
    const { isAdmin, isMonitor } = useAuth();
    const [pendencias, setPendencias] = useState<PendenciaItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [processingId, setProcessingId] = useState<string | null>(null);

    useEffect(() => {
        if (isAdmin || isMonitor) {
            fetchPendencias();
        }
    }, [isAdmin, isMonitor]);

    const fetchPendencias = async () => {
        setLoading(true);
        try {
            const [anotRes, elogRes] = await Promise.all([
                (supabase.from('anotacoes') as any)
                    .select('*, aluno:alunos(nome, turma_id)')
                    .eq('status', 'PENDENTE'),
                (supabase.from('elogios') as any)
                    .select('*, aluno:alunos(nome, turma_id)')
                    .eq('status', 'PENDENTE')
            ]);

            const combined: PendenciaItem[] = [
                ...(anotRes.data || []).map(a => ({ ...a, category: 'anotacao' as const })),
                ...(elogRes.data || []).map(e => ({ ...e, category: 'elogio' as const }))
            ].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

            setPendencias(combined);
        } catch (error) {
            console.error('Erro ao buscar pendências:', error);
            toast.error('Falha ao carregar registros pendentes');
        } finally {
            setLoading(false);
        }
    };

    const handleAction = async (item: PendenciaItem, newStatus: 'APROVADO' | 'REJEITADO') => {
        let motivo = '';
        if (newStatus === 'REJEITADO') {
            motivo = prompt('Motivo da rejeição (opcional):') || 'Registro rejeitado pelo monitor';
        }

        console.log("[AdminApproval] Processando registro:", item.id, "Status:", newStatus);
        setProcessingId(item.id);
        try {
            const table = item.category === 'anotacao' ? 'anotacoes' : 'elogios';
            const updatePayload: any = { status: newStatus };

            if (newStatus === 'REJEITADO') {
                updatePayload.feedback_professor = motivo;
            }

            const { error: updateError } = await supabase
                .from(table)
                .update(updatePayload)
                .eq('id', item.id);

            if (updateError) {
                console.error("[AdminApproval] Erro no Update:", updateError);
                alert(`Erro ao salvar no banco: ${updateError.message}\nDICA: Verifique se existem regras de RLS permitindo UPDATE na tabela ${table}.`);
                throw updateError;
            }

            if (newStatus === 'APROVADO') {
                console.log("[AdminApproval] Atualizando nota do aluno:", item.aluno_id);
                try {
                    await atualizarNotaAluno(item.aluno_id);
                } catch (notaErr) {
                    console.error("[AdminApproval] Erro ao atualizar nota:", notaErr);
                    // Não trava o fluxo, mas loga
                }
            }

            toast.success(`Registro ${newStatus === 'APROVADO' ? 'aprovado' : 'rejeitado'} com sucesso`);
            setPendencias(prev => prev.filter(p => p.id !== item.id));
        } catch (error: any) {
            console.error('Erro ao processar ação:', error);
            toast.error('Erro ao processar a solicitação: ' + error.message);
        } finally {
            setProcessingId(null);
        }
    };

    const atualizarNotaAluno = async (alunoId: string) => {
        let nota = 10.0;
        let leves = 0;
        let medias = 0;

        const { data: anotacoes } = await (supabase.from("anotacoes") as any)
            .select(`status, tipo, peso`)
            .eq("aluno_id", alunoId)
            .eq("status", "APROVADO");

        if (anotacoes) {
            anotacoes.forEach((a: any) => {
                const tipoNome = (a.tipo || "").toLowerCase();
                const peso = a.peso || 1; // Default to 1 if missing

                if (tipoNome.includes("leve")) {
                    leves++;
                } else if (tipoNome.includes("média") || tipoNome.includes("media")) {
                    medias++;
                } else {
                    // Qualquer outro tipo (Grave, Gravíssima ou "Anotação") subtrai o peso
                    nota -= peso;
                }
            });

            nota -= Math.floor(leves / 3) * 0.20;
            nota -= Math.floor(medias / 3) * 0.30;
        }

        const { data: elogiosCalc } = await (supabase.from("elogios") as any)
            .select(`status, tipo`)
            .eq("aluno_id", alunoId)
            .eq("status", "APROVADO");

        if (elogiosCalc) {
            elogiosCalc.forEach((e: any) => {
                if (e.tipo === 'coletivo') nota += 0.2;
                else if (e.tipo === 'individual') nota += 0.5;
                else if (e.tipo === 'mencao_honrosa') nota += 1.0;
            });
        }

        if (nota > 10) nota = 10;
        if (nota < 0) nota = 0;

        await supabase
            .from("alunos")
            .update({ nota_disciplinar: Number(nota.toFixed(2)) } as any)
            .eq("id", alunoId);
    };

    if (!isAdmin && !isMonitor) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
                <XCircle className="h-16 w-16 text-destructive opacity-20" />
                <h1 className="text-2xl font-serif font-bold text-foreground">Acesso Restrito</h1>
                <p className="text-muted-foreground">Apenas administradores e monitores podem acessar esta página.</p>
                <Button onClick={() => window.history.back()}>Voltar</Button>
            </div>
        );
    }

    return (
        <div className="max-w-5xl mx-auto space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl md:text-3xl font-serif font-bold text-foreground">Pendências Disciplinares</h1>
                    <p className="text-muted-foreground">Aprovação de registros enviados por professores</p>
                </div>
                <Button
                    variant="outline"
                    onClick={fetchPendencias}
                    disabled={loading}
                    className="w-fit"
                >
                    {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <RefreshCw className="h-4 w-4 mr-2" />}
                    Atualizar Lista
                </Button>
            </div>

            {loading ? (
                <div className="flex flex-col items-center justify-center py-20 space-y-4">
                    <Loader2 className="h-10 w-10 animate-spin text-[#D4AF37]" />
                    <p className="text-muted-foreground animate-pulse">Carregando pendências...</p>
                </div>
            ) : pendencias.length === 0 ? (
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex flex-col items-center justify-center py-20 bg-muted/30 rounded-3xl border-2 border-dashed border-border pointer-events-none"
                >
                    <div className="p-4 rounded-full bg-green-500/10 mb-4 text-green-600">
                        <CheckCircle2 className="h-12 w-12" />
                    </div>
                    <h3 className="text-xl font-bold text-foreground">Tudo em dia!</h3>
                    <p className="text-muted-foreground">Não há registros aguardando aprovação no momento.</p>
                </motion.div>
            ) : (
                <div className="grid grid-cols-1 gap-4">
                    <AnimatePresence>
                        {pendencias.map((item) => (
                            <motion.div
                                key={item.id}
                                layout
                                initial={{ opacity: 0, scale: 0.98 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.2 } }}
                            >
                                <Card className="overflow-hidden border-border hover:border-[#D4AF37]/40 transition-colors shadow-sm">
                                    <CardContent className="p-5 md:p-6">
                                        <div className="flex flex-col md:flex-row md:items-start gap-4">
                                            <div className={`p-3 rounded-2xl shrink-0 h-fit ${item.category === 'elogio' ? 'bg-green-500/10 text-green-700' : 'bg-orange-500/10 text-orange-700'}`}>
                                                {item.category === 'elogio' ? <Award className="h-6 w-6" /> : <FileText className="h-6 w-6" />}
                                            </div>

                                            <div className="flex-1 space-y-3">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <Badge variant="outline" className="font-bold border-border">
                                                        {item.category === 'elogio' ? 'Elogio' : 'Anotação'}
                                                    </Badge>
                                                    <span className="text-sm font-bold text-foreground">
                                                        {item.aluno?.nome || 'Aluno Desconhecido'}
                                                    </span>
                                                    <span className="text-muted-foreground px-2">|</span>
                                                    <Badge variant="secondary" className="text-[10px] py-0 h-4">
                                                        Turma ID: {item.aluno?.turma_id || '—'}
                                                    </Badge>
                                                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground ml-auto">
                                                        <Clock className="h-3 w-3" />
                                                        <span>{format(new Date(item.created_at), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })}</span>
                                                    </div>
                                                </div>

                                                <div className="bg-muted/30 p-3 rounded-xl border border-border/50">
                                                    <p className="text-xs font-bold text-muted-foreground uppercase mb-1">
                                                        Tipo: {item.tipo}
                                                    </p>
                                                    <p className="text-sm text-foreground italic leading-relaxed">"{item.descricao || 'Sem descrição'}"</p>
                                                </div>
                                            </div>

                                            <div className="flex md:flex-col gap-2 shrink-0 self-center md:self-start pt-2 md:pt-0">
                                                <Button
                                                    onClick={() => handleAction(item, 'APROVADO')}
                                                    disabled={!!processingId}
                                                    className="bg-green-600 hover:bg-green-700 text-white font-bold flex-1 md:w-full"
                                                    size="sm"
                                                >
                                                    {processingId === item.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4 mr-2" />}
                                                    Aprovar
                                                </Button>
                                                <Button
                                                    onClick={() => handleAction(item, 'REJEITADO')}
                                                    disabled={!!processingId}
                                                    variant="destructive"
                                                    className="font-bold flex-1 md:w-full"
                                                    size="sm"
                                                >
                                                    {processingId === item.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <XCircle className="h-4 w-4 mr-2" />}
                                                    Rejeitar
                                                </Button>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </div>
            )}
        </div>
    );
}
