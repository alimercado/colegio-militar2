import { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Shield, Lock, User, Loader2, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import brasao from '@/assets/brasao-cmto.png';

export default function Login() {
    const [identifier, setIdentifier] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const { signIn } = useAuth();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const role = searchParams.get('role');

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            const { error } = await signIn(identifier, password);
            if (error) {
                console.error("[Login] Erro de autenticação:", error);
                toast.error('Erro ao entrar. Verifique suas credenciais.');
            } else {
                console.log('[Login] Sucesso! Verificando permissões...');
                toast.success('Login realizado com sucesso!');

                if (role === 'PROFESSOR') {
                    navigate('/dashboard-professor');
                } else {
                    navigate('/dashboard');
                }
            }
        } catch (err) {
            console.error("[Login] Erro inesperado:", err);
            toast.error('Ocorreu um erro inesperado.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-hero-gradient flex items-center justify-center p-4">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="w-full max-w-md"
            >
                <div className="text-center mb-8">
                    <motion.img
                        src={brasao}
                        alt="Brasão CMTO"
                        className="h-24 w-auto mx-auto mb-4 drop-shadow-xl"
                        whileHover={{ rotate: 5 }}
                    />
                    <h1 className="text-3xl font-serif font-bold text-gold">Acesso Restrito</h1>
                    <p className="text-secondary-foreground/60">{role === 'PROFESSOR' ? 'Professor' : 'Admin / Monitor'}</p>
                </div>

                <div className="card-military p-8 bg-card/95 backdrop-blur-md border-t-0 border-b-4 border-b-olive shadow-2xl">
                    <form onSubmit={handleLogin} className="space-y-6">
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-navy flex items-center gap-2">
                                <User size={16} /> {role === 'PROFESSOR' ? 'E-mail do Professor' : 'Usuário / Email'}
                            </label>
                            <Input
                                id="input-login-identifier"
                                type="text"
                                placeholder={role === 'PROFESSOR' ? 'seu.email@exemplo.com' : 'Seu usuário ou email'}
                                value={identifier}
                                onChange={(e) => setIdentifier(e.target.value)}
                                required
                                className="bg-muted/50 border-olive/20 focus:border-olive focus:ring-olive"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-navy flex items-center gap-2">
                                <Lock size={16} /> Senha
                            </label>
                            <Input
                                id="input-login-password"
                                type="password"
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                className="bg-muted/50 border-olive/20 focus:border-olive focus:ring-olive"
                            />
                        </div>

                        <Button
                            type="submit"
                            className="w-full bg-olive hover:bg-olive-dark text-white font-bold py-6 group relative overflow-hidden"
                            disabled={isLoading}
                        >
                            {isLoading ? (
                                <Loader2 className="animate-spin" />
                            ) : (
                                <span className="flex items-center justify-center gap-2">
                                    Entrar no Sistema <Shield size={18} />
                                </span>
                            )}
                        </Button>
                    </form>


                    <Button
                        variant="ghost"
                        onClick={() => navigate('/')}
                        className="w-full mt-4 text-muted-foreground hover:text-navy"
                    >
                        <ArrowLeft className="mr-2" size={16} /> Voltar para o Início
                    </Button>

                </div>

                <p className="text-center mt-8 text-xs text-secondary-foreground/40 uppercase tracking-widest font-bold">
                    SISTEMA PROTEGIDO POR CRIPTOGRAFIA DE GRAU MILITAR
                </p>
            </motion.div>
        </div>
    );
}
