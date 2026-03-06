import { createContext, useContext, useEffect, useState, useRef, ReactNode } from 'react';
import { User, Session, AuthMFAGetAuthenticatorAssuranceLevelResponse } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';

type AalData = AuthMFAGetAuthenticatorAssuranceLevelResponse['data'];

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  isAdmin: boolean;
  isMonitor: boolean;
  isProfessor: boolean;
  professorId: string | null;
  tenantId: string | null;
  aal: AalData | null;
  hasMfaEnabled: boolean;
  needsMfaVerification: boolean;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signUp: (email: string, password: string, nome: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
  refreshMfaStatus: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isMonitor, setIsMonitor] = useState(false);
  const [isProfessor, setIsProfessor] = useState(false);
  const [professorId, setProfessorId] = useState<string | null>(null);
  const [tenantId, setTenantId] = useState<string | null>(null);
  const [aal, setAal] = useState<AalData | null>(null);
  const [hasMfaEnabled, setHasMfaEnabled] = useState(false);
  const initializedRef = useRef(false);

  const checkRoles = async (userId: string) => {
    console.log('[AuthContext] Verificando papéis para o usuário:', userId);
    try {
      // 1. Get roles
      const { data: rolesData, error: rolesError } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', userId);

      if (rolesError) throw rolesError;

      let roles: string[] = [];
      if (rolesData) {
        roles = rolesData.map(r => r.role.toLowerCase());
        console.log('[AuthContext] Papéis encontrados:', roles);
        setIsAdmin(roles.includes('admin'));
        setIsMonitor(roles.includes('monitor') || roles.includes('admin'));
        setIsProfessor(roles.includes('professor'));
      } else {
        console.log('[AuthContext] Nenhum papel encontrado.');
        setIsAdmin(false);
        setIsMonitor(false);
        setIsProfessor(false);
      }

      // 2. Get profile for tenant_id
      try {
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', userId)
          .maybeSingle();

        if (profile && (profile as any).tenant_id) {
          console.log('[AuthContext] Tenant ID:', (profile as any).tenant_id);
          setTenantId((profile as any).tenant_id);
        } else {
          setTenantId(null);
        }
      } catch (err) {
        console.warn('[AuthContext] Tenant column missing or error:', err);
        setTenantId(null);
      }

      // 3. Se for professor: garante vínculo e pega professorId
      if (roles.includes('professor')) {
        console.log('[AuthContext] Usuário identificado como Professor. Verificando vínculo...');
        try {
          const { error: rpcError } = await (supabase as any).rpc('vincular_professor_ao_login');
          if (rpcError) console.warn('[AuthContext] RPC vincular_professor_ao_login:', rpcError.message);
        } catch (rpcErr) {
          console.warn('[AuthContext] Falha ao chamar RPC de vínculo:', rpcErr);
        }

        const { data: professor, error: profError } = await (supabase as any)
          .from('professores')
          .select('id')
          .eq('user_id', userId)
          .maybeSingle();

        if (profError) console.error('[AuthContext] Erro ao buscar registro de professor:', profError);

        if (professor) {
          console.log('[AuthContext] ID do Professor vinculado:', professor.id);
          setProfessorId(professor.id);
        } else {
          console.warn('[AuthContext] Registro de professor não encontrado para este user_id.');
          setProfessorId(null);
        }
      } else {
        setProfessorId(null);
      }
    } catch (error) {
      console.error('[AuthContext] Erro crítico em checkRoles:', error);
      setIsAdmin(false);
      setIsMonitor(false);
      setIsProfessor(false);
      setTenantId(null);
      setProfessorId(null);
    }
  };


  const checkMfaStatus = async () => {
    try {
      const { data: aalData } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
      if (aalData) {
        setAal(aalData);
      }

      const { data: factorsData } = await supabase.auth.mfa.listFactors();
      if (factorsData) {
        const hasVerifiedTotp = factorsData.totp?.some(f => f.status === 'verified') || false;
        setHasMfaEnabled(hasVerifiedTotp);
      }
    } catch (error) {
      console.error('Error checking MFA status:', error);
    }
  };

  const refreshMfaStatus = async () => {
    await checkMfaStatus();
  };

  // Verificar se precisa de verificação MFA
  const needsMfaVerification = hasMfaEnabled && aal?.currentLevel !== 'aal2';

  useEffect(() => {
    // Previne re-inicialização
    if (initializedRef.current) return;
    initializedRef.current = true;

    // Primeiro configura o listener ANTES de chamar getSession
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, newSession) => {
        console.log('Auth state change:', event);

        setSession(newSession);
        setUser(newSession?.user ?? null);

        if (newSession?.user) {
          // Usar setTimeout para evitar deadlock com Supabase
          setTimeout(async () => {
            await checkRoles(newSession.user.id);
            await checkMfaStatus();
            setLoading(false);
          }, 0);
        } else {
          setIsAdmin(false);
          setIsMonitor(false);
          setIsProfessor(false);
          setProfessorId(null);
          setTenantId(null);
          setAal(null);
          setHasMfaEnabled(false);
          setLoading(false);
        }
      }
    );

    // Depois busca a sessão existente
    supabase.auth.getSession().then(async ({ data: { session: existingSession } }) => {
      setSession(existingSession);
      setUser(existingSession?.user ?? null);

      if (existingSession?.user) {
        await checkRoles(existingSession.user.id);
        await checkMfaStatus();
      }

      setLoading(false);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const signIn = async (identifier: string, password: string) => {
    setLoading(true);
    console.log('[AuthContext] Tentativa de login:', identifier);

    try {
      // 1. Limpar identificador
      const cleanedIdentifier = identifier.trim().toLowerCase();
      const email = cleanedIdentifier.includes('@')
        ? cleanedIdentifier
        : `${cleanedIdentifier}@cmto.interno`;

      console.log("[AuthContext] Usando email para login:", email);

      // 2. Autenticar no Supabase
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        console.error('[AuthContext] Erro de autenticação Supabase:', error.message, error.status);
        setLoading(false);
        return { error };
      }

      if (data?.session) {
        console.log('[AuthContext] Sessão criada com sucesso para:', data.user?.email);
        setSession(data.session);
        setUser(data.user);
        // Carrega roles antes de prosseguir
        await checkRoles(data.user.id);
        console.log('[AuthContext] Login bem-sucedido:', data.user.email);
      }

      setLoading(false);
      return { error: null };

    } catch (err: any) {
      console.error('[AuthContext] Erro fatal no login:', err);
      setLoading(false);
      return { error: err };
    }
  };

  const signUp = async (email: string, password: string, nome: string) => {
    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
      });

      if (error) {
        setLoading(false);
        return { error };
      }

      if (!error && data.user) {
        // Criar perfil
        await supabase.from('profiles').insert({
          id: data.user.id,
          email,
          nome,
        });

        // Adicionar role de monitor
        await supabase.from('user_roles').insert({
          user_id: data.user.id,
          role: 'monitor',
        });
      }

      setLoading(false);
      return { error: null };
    } catch (err: any) {
      setLoading(false);
      return { error: err };
    }
  };


  const signOut = async () => {
    setLoading(true);
    await supabase.auth.signOut();
    setUser(null);
    setSession(null);
    setIsAdmin(false);
    setIsMonitor(false);
    setIsProfessor(false);
    setProfessorId(null);
    setTenantId(null);
    setAal(null);
    setHasMfaEnabled(false);
    setLoading(false);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        loading,
        isAdmin,
        isMonitor,
        isProfessor,
        professorId,
        tenantId,
        aal,
        hasMfaEnabled,
        needsMfaVerification,
        signIn,
        signUp,
        signOut,
        refreshMfaStatus,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
