import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Shield, Users, ArrowRight, GraduationCap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import brasao from '@/assets/brasao-cmto.png';

export default function Landing() {
    const navigate = useNavigate();

    const roles = [
        {
            id: 'ADMIN',
            title: 'Monitores / Admin',
            description: 'Acesso restrito ao corpo docente e administrativo para gestão escolar.',
            icon: Shield,
            color: 'bg-navy',
            hoverColor: 'hover:bg-olive'
        },
        {
            id: 'ALUNO',
            title: 'Portal da Família',
            description: 'Acompanhamento do desempenho, frequência e comportamento do aluno.',
            icon: Users,
            color: 'bg-navy',
            hoverColor: 'hover:bg-olive'
        },
        {
            id: 'PROFESSOR',
            title: 'Portal do Professor',
            description: 'Lançamento de ocorrências, acompanhamento de turmas e diário de classe.',
            icon: GraduationCap,
            color: 'bg-navy',
            hoverColor: 'hover:bg-olive'
        }
    ];

    const handlePortalAccess = (role: string) => {
        if (role === 'ALUNO') {
            navigate('/pais');
        } else {
            navigate(`/login?role=${role}`);
        }
    };

    return (
        <div className="min-h-screen bg-hero-gradient flex flex-col items-center justify-center p-6 md:p-12 overflow-x-hidden">
            {/* Header Section */}
            <motion.div
                initial={{ opacity: 0, y: -30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="text-center mb-16 relative z-10"
            >
                <motion.img
                    src={brasao}
                    alt="Brasão CMTO"
                    className="h-32 md:h-40 w-auto mx-auto mb-8 drop-shadow-[0_0_30px_rgba(212,175,55,0.4)]"
                    animate={{ y: [0, -10, 0] }}
                    transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                />
                <h1 className="text-5xl md:text-7xl font-serif font-black text-gold mb-3 tracking-tighter drop-shadow-sm">
                    CMTO
                </h1>
                <div className="h-1 w-24 bg-gold mx-auto mb-6 rounded-full opacity-50" />
                <p className="text-white/90 text-xl md:text-2xl font-medium max-w-2xl mx-auto leading-relaxed italic">
                    Colégio Militar do Tocantins – Sistema de Gestão Escolar Militar
                </p>
            </motion.div>

            {/* Portals Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full max-w-6xl mx-auto relative z-10">
                {roles.map((role, index) => (
                    <motion.div
                        key={role.title}
                        initial={{ opacity: 0, y: 40 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.2, duration: 0.5 }}
                        whileHover={{ y: -10 }}
                        onClick={() => handlePortalAccess(role.id)}
                        className="group relative flex flex-col h-full bg-white/95 backdrop-blur-sm rounded-2xl shadow-2xl border-b-8 border-accent overflow-hidden cursor-pointer"
                    >
                        <div className="p-8 flex-1 flex flex-col items-center text-center">
                            <div className="mb-6 p-5 rounded-3xl bg-navy/5 text-navy group-hover:bg-navy group-hover:text-white transition-all duration-300 transform group-hover:rotate-6 shadow-sm">
                                <role.icon size={44} />
                            </div>

                            <h3 className="text-2xl font-serif font-bold text-navy mb-4">
                                {role.title}
                            </h3>
                            <p className="text-muted-foreground text-base leading-relaxed mb-6">
                                {role.description}
                            </p>
                        </div>

                        <div className="px-8 pb-8">
                            <Button
                                className="w-full bg-navy hover:bg-accent text-white font-bold py-7 rounded-xl transition-all shadow-lg group"
                                onClick={(e) => { e.stopPropagation(); handlePortalAccess(role.id); }}
                            >
                                Acessar Portal
                                <ArrowRight className="ml-2 group-hover:translate-x-1 transition-transform" />
                            </Button>
                        </div>

                        {/* Interactive glow effect on hover */}
                        <div className="absolute inset-0 border-2 border-transparent group-hover:border-accent/10 rounded-2xl pointer-events-none transition-colors" />
                    </motion.div>
                ))}
            </div>

            {/* Footer */}
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.2 }}
                className="mt-20 text-center relative z-10"
            >
                <div className="inline-block px-10 py-4 bg-navy/20 backdrop-blur-md rounded-full border border-white/10 shadow-lg">
                    <p className="text-sm text-white/60 font-medium">
                        © 2026 CMTO | <span className="text-gold/80">Gestão de Excelência</span>
                    </p>
                </div>
            </motion.div>

            {/* Abstract Background Decoration */}
            <div className="fixed inset-0 pointer-events-none overflow-hidden -z-0">
                <div className="absolute -top-[10%] -left-[10%] w-[40%] h-[40%] bg-gold/10 blur-[120px] rounded-full" />
                <div className="absolute -bottom-[10%] -right-[10%] w-[40%] h-[40%] bg-navy/20 blur-[120px] rounded-full" />
            </div>
        </div>
    );
}
