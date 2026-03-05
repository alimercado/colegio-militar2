export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      agenda: {
        Row: {
          created_at: string
          data_evento: string
          descricao: string
          id: string
          titulo: string
          unidade_id: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          data_evento: string
          descricao: string
          id?: string
          titulo: string
          unidade_id?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          data_evento?: string
          descricao?: string
          id?: string
          titulo?: string
          unidade_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "fk_agenda_unidade"
            columns: ["unidade_id"]
            isOneToOne: false
            referencedRelation: "unidades"
            referencedColumns: ["id"]
          },
        ]
      }
      aluno_cursos: {
        Row: {
          aluno_id: string
          created_at: string | null
          curso_id: string
          data_conclusao: string | null
          data_inicio: string
          id: string
          status: string
          unidade_id: string | null
        }
        Insert: {
          aluno_id: string
          created_at?: string | null
          curso_id: string
          data_conclusao?: string | null
          data_inicio?: string
          id?: string
          status?: string
          unidade_id?: string | null
        }
        Update: {
          aluno_id?: string
          created_at?: string | null
          curso_id?: string
          data_conclusao?: string | null
          data_inicio?: string
          id?: string
          status?: string
          unidade_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "aluno_cursos_curso_id_fkey"
            columns: ["curso_id"]
            isOneToOne: false
            referencedRelation: "cursos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_aluno_cursos_aluno"
            columns: ["aluno_id"]
            isOneToOne: false
            referencedRelation: "alunos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_aluno_cursos_unidade"
            columns: ["unidade_id"]
            isOneToOne: false
            referencedRelation: "unidades"
            referencedColumns: ["id"]
          },
        ]
      }
      aluno_vinculos: {
        Row: {
          aluno_id: string
          ativo: boolean | null
          created_at: string | null
          data_fim: string | null
          data_inicio: string
          id: string
          turma_id: string
          turno_id: string
          unidade_id: string
        }
        Insert: {
          aluno_id: string
          ativo?: boolean | null
          created_at?: string | null
          data_fim?: string | null
          data_inicio?: string
          id?: string
          turma_id: string
          turno_id: string
          unidade_id: string
        }
        Update: {
          aluno_id?: string
          ativo?: boolean | null
          created_at?: string | null
          data_fim?: string | null
          data_inicio?: string
          id?: string
          turma_id?: string
          turno_id?: string
          unidade_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "fk_aluno"
            columns: ["aluno_id"]
            isOneToOne: false
            referencedRelation: "alunos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_turma"
            columns: ["turma_id"]
            isOneToOne: false
            referencedRelation: "turmas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_turno"
            columns: ["turno_id"]
            isOneToOne: false
            referencedRelation: "turnos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_unidade"
            columns: ["unidade_id"]
            isOneToOne: false
            referencedRelation: "unidades"
            referencedColumns: ["id"]
          },
        ]
      }
      alunos: {
        Row: {
          ano_entrada: number
          arquivado: boolean | null
          consentimento_imagem: boolean
          consentimento_lgpd: boolean
          cpf: string | null
          created_at: string
          data_nascimento: string
          foto_url: string | null
          id: string
          matricula: string
          nome: string
          nota_disciplinar: number | null
          turma_id: string | null
          unidade_id: string
          updated_at: string
        }
        Insert: {
          ano_entrada: number
          arquivado?: boolean | null
          consentimento_imagem?: boolean
          consentimento_lgpd?: boolean
          cpf?: string | null
          created_at?: string
          data_nascimento: string
          foto_url?: string | null
          id?: string
          matricula: string
          nome: string
          nota_disciplinar?: number | null
          turma_id?: string | null
          unidade_id: string
          updated_at?: string
        }
        Update: {
          ano_entrada?: number
          arquivado?: boolean | null
          consentimento_imagem?: boolean
          consentimento_lgpd?: boolean
          cpf?: string | null
          created_at?: string
          data_nascimento?: string
          foto_url?: string | null
          id?: string
          matricula?: string
          nome?: string
          nota_disciplinar?: number | null
          turma_id?: string | null
          unidade_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "alunos_turma_id_fkey"
            columns: ["turma_id"]
            isOneToOne: false
            referencedRelation: "turmas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_alunos_unidade"
            columns: ["unidade_id"]
            isOneToOne: false
            referencedRelation: "unidades"
            referencedColumns: ["id"]
          },
        ]
      }
      anotacoes: {
        Row: {
          aluno_id: string
          categoria: string | null
          created_at: string | null
          criado_por: string
          feedback_em: string | null
          feedback_por: string | null
          feedback_professor: string | null
          id: string
          peso: number
          status: string | null
          subtipo: string | null
          tipo: string
          tipo_id: string | null
          turma_id: string
        }
        Insert: {
          aluno_id: string
          categoria?: string | null
          created_at?: string | null
          criado_por: string
          feedback_em?: string | null
          feedback_por?: string | null
          feedback_professor?: string | null
          id?: string
          peso?: number
          status?: string | null
          subtipo?: string | null
          tipo: string
          tipo_id?: string | null
          turma_id: string
        }
        Update: {
          aluno_id?: string
          categoria?: string | null
          created_at?: string | null
          criado_por?: string
          feedback_em?: string | null
          feedback_por?: string | null
          feedback_professor?: string | null
          id?: string
          peso?: number
          status?: string | null
          subtipo?: string | null
          tipo?: string
          tipo_id?: string | null
          turma_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "anotacoes_aluno_id_fkey"
            columns: ["aluno_id"]
            isOneToOne: false
            referencedRelation: "alunos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "anotacoes_criado_por_fkey"
            columns: ["criado_por"]
            isOneToOne: false
            referencedRelation: "professores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "anotacoes_tipo_id_fkey"
            columns: ["tipo_id"]
            isOneToOne: false
            referencedRelation: "tipos_anotacao"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "anotacoes_turma_id_fkey"
            columns: ["turma_id"]
            isOneToOne: false
            referencedRelation: "turmas"
            referencedColumns: ["id"]
          },
        ]
      }
      auditoria_lgpd: {
        Row: {
          acao: string
          created_at: string
          dados_antigos: Json | null
          dados_novos: Json | null
          id: string
          ip_adress: string | null
          tabela_afetada: string
          unidade_id: string | null
        }
        Insert: {
          acao: string
          created_at?: string
          dados_antigos?: Json | null
          dados_novos?: Json | null
          id?: string
          ip_adress?: string | null
          tabela_afetada: string
          unidade_id?: string | null
        }
        Update: {
          acao?: string
          created_at?: string
          dados_antigos?: Json | null
          dados_novos?: Json | null
          id?: string
          ip_adress?: string | null
          tabela_afetada?: string
          unidade_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "fk_auditoria_unidade"
            columns: ["unidade_id"]
            isOneToOne: false
            referencedRelation: "unidades"
            referencedColumns: ["id"]
          },
        ]
      }
      cursos: {
        Row: {
          ano_letivo: number
          cor: string | null
          created_at: string
          id: string
          nome: string
          sigla: string | null
          unidade_id: string
          upadate_at: string
        }
        Insert: {
          ano_letivo: number
          cor?: string | null
          created_at?: string
          id?: string
          nome: string
          sigla?: string | null
          unidade_id?: string
          upadate_at?: string
        }
        Update: {
          ano_letivo?: number
          cor?: string | null
          created_at?: string
          id?: string
          nome?: string
          sigla?: string | null
          unidade_id?: string
          upadate_at?: string
        }
        Relationships: []
      }
      cursos_siglas: {
        Row: {
          ativo: string | null
          cor: string | null
          created_at: string
          icone: string | null
          id: string
          nome: string
          sigla: string | null
          siglas: string | null
          superdados_id: string | null
          unidade_id: string
          updated_at: string
        }
        Insert: {
          ativo?: string | null
          cor?: string | null
          created_at?: string
          icone?: string | null
          id?: string
          nome: string
          sigla?: string | null
          siglas?: string | null
          superdados_id?: string | null
          unidade_id: string
          updated_at?: string
        }
        Update: {
          ativo?: string | null
          cor?: string | null
          created_at?: string
          icone?: string | null
          id?: string
          nome?: string
          sigla?: string | null
          siglas?: string | null
          superdados_id?: string | null
          unidade_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "cursos_superdados_id_fkey"
            columns: ["superdados_id"]
            isOneToOne: false
            referencedRelation: "superdados"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_cursos_unidade"
            columns: ["unidade_id"]
            isOneToOne: false
            referencedRelation: "unidades"
            referencedColumns: ["id"]
          },
        ]
      }
      elogios: {
        Row: {
          aluno_id: string
          created_at: string
          descricao: string
          feedback_em: string | null
          feedback_por: string | null
          feedback_professor: string | null
          id: string
          lancado_por: string
          status: string | null
          tipo: string
          turma_id: string | null
          unidade_id: string | null
          updated_at: string
        }
        Insert: {
          aluno_id: string
          created_at?: string
          descricao: string
          feedback_em?: string | null
          feedback_por?: string | null
          feedback_professor?: string | null
          id?: string
          lancado_por: string
          status?: string | null
          tipo: string
          turma_id?: string | null
          unidade_id?: string | null
          updated_at?: string
        }
        Update: {
          aluno_id?: string
          created_at?: string
          descricao?: string
          feedback_em?: string | null
          feedback_por?: string | null
          feedback_professor?: string | null
          id?: string
          lancado_por?: string
          status?: string | null
          tipo?: string
          turma_id?: string | null
          unidade_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "elogios_aluno_fk"
            columns: ["aluno_id"]
            isOneToOne: false
            referencedRelation: "alunos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_elogios_unidade"
            columns: ["unidade_id"]
            isOneToOne: false
            referencedRelation: "unidades"
            referencedColumns: ["id"]
          },
        ]
      }
      faltas: {
        Row: {
          aluno_id: string
          created_at: string
          data_fim: string
          data_inico: string
          id: string
          lancado_por: string
          motivo: string
          unidade_id: string | null
          updated_at: string
        }
        Insert: {
          aluno_id: string
          created_at?: string
          data_fim: string
          data_inico: string
          id?: string
          lancado_por: string
          motivo: string
          unidade_id?: string | null
          updated_at?: string
        }
        Update: {
          aluno_id?: string
          created_at?: string
          data_fim?: string
          data_inico?: string
          id?: string
          lancado_por?: string
          motivo?: string
          unidade_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "fk_faltas_unidade"
            columns: ["unidade_id"]
            isOneToOne: false
            referencedRelation: "unidades"
            referencedColumns: ["id"]
          },
        ]
      }
      informativos: {
        Row: {
          created_at: string
          data_evento: string
          id: string
          imagem_url: string
          titulo: string
          unidade_id: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          data_evento: string
          id?: string
          imagem_url: string
          titulo: string
          unidade_id?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          data_evento?: string
          id?: string
          imagem_url?: string
          titulo?: string
          unidade_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "fk_informativos_unidade"
            columns: ["unidade_id"]
            isOneToOne: false
            referencedRelation: "unidades"
            referencedColumns: ["id"]
          },
        ]
      }
      manuais: {
        Row: {
          created_at: string
          id: string
          nome: string
          unidade_id: string | null
          updated_at: string
          uploaded_at: string | null
          url: string
        }
        Insert: {
          created_at?: string
          id?: string
          nome: string
          unidade_id?: string | null
          updated_at?: string
          uploaded_at?: string | null
          url: string
        }
        Update: {
          created_at?: string
          id?: string
          nome?: string
          unidade_id?: string | null
          updated_at?: string
          uploaded_at?: string | null
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "fk_manuais_unidade"
            columns: ["unidade_id"]
            isOneToOne: false
            referencedRelation: "unidades"
            referencedColumns: ["id"]
          },
        ]
      }
      nota_disciplinar: {
        Row: {
          aluno_id: string
          created_at: string | null
          data_referencia: string
          id: string
          observacao: string | null
          unidade_id: string
          valor: number
        }
        Insert: {
          aluno_id: string
          created_at?: string | null
          data_referencia: string
          id?: string
          observacao?: string | null
          unidade_id: string
          valor: number
        }
        Update: {
          aluno_id?: string
          created_at?: string | null
          data_referencia?: string
          id?: string
          observacao?: string | null
          unidade_id?: string
          valor?: number
        }
        Relationships: [
          {
            foreignKeyName: "fk_nota_aluno"
            columns: ["aluno_id"]
            isOneToOne: false
            referencedRelation: "alunos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_nota_unidade"
            columns: ["unidade_id"]
            isOneToOne: false
            referencedRelation: "unidades"
            referencedColumns: ["id"]
          },
        ]
      }
      pais_alunos: {
        Row: {
          aluno_id: string
          consentimento_visualizacao: boolean
          created_at: string
          data_nascimento: string
          id: string
          matricula: string
          nome_responsavel: string
          updated_at: string
        }
        Insert: {
          aluno_id: string
          consentimento_visualizacao?: boolean
          created_at?: string
          data_nascimento: string
          id?: string
          matricula?: string
          nome_responsavel: string
          updated_at?: string
        }
        Update: {
          aluno_id?: string
          consentimento_visualizacao?: boolean
          created_at?: string
          data_nascimento?: string
          id?: string
          matricula?: string
          nome_responsavel?: string
          updated_at?: string
        }
        Relationships: []
      }
      portal_familia_sessoes: {
        Row: {
          aluno_id: string
          ativo: boolean
          criado_em: string
          expira_em: string
          id: string
          ip_address: string | null
          token: string
        }
        Insert: {
          aluno_id: string
          ativo?: boolean
          criado_em?: string
          expira_em: string
          id?: string
          ip_address?: string | null
          token: string
        }
        Update: {
          aluno_id?: string
          ativo?: boolean
          criado_em?: string
          expira_em?: string
          id?: string
          ip_address?: string | null
          token?: string
        }
        Relationships: []
      }
      portal_familia_tentativas: {
        Row: {
          bloqueado_ate: string | null
          criado_em: string
          id: string
          ip_address: string | null
          matricula: string
          tentativas: number
          ultima_tentativa: string
        }
        Insert: {
          bloqueado_ate?: string | null
          criado_em?: string
          id?: string
          ip_address?: string | null
          matricula: string
          tentativas?: number
          ultima_tentativa?: string
        }
        Update: {
          bloqueado_ate?: string | null
          criado_em?: string
          id?: string
          ip_address?: string | null
          matricula?: string
          tentativas?: number
          ultima_tentativa?: string
        }
        Relationships: []
      }
      professor_turmas: {
        Row: {
          created_at: string | null
          id: string
          professor_id: string
          turma_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          professor_id: string
          turma_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          professor_id?: string
          turma_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "professor_turmas_professor_id_fkey"
            columns: ["professor_id"]
            isOneToOne: false
            referencedRelation: "professores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "professor_turmas_turma_id_fkey"
            columns: ["turma_id"]
            isOneToOne: false
            referencedRelation: "turmas"
            referencedColumns: ["id"]
          },
        ]
      }
      professores: {
        Row: {
          ativo: boolean | null
          created_at: string | null
          email: string | null
          escola_id: string | null
          id: string
          nome: string
          unidade_id: string | null
          user_id: string | null
        }
        Insert: {
          ativo?: boolean | null
          created_at?: string | null
          email?: string | null
          escola_id?: string | null
          id?: string
          nome: string
          unidade_id?: string | null
          user_id?: string | null
        }
        Update: {
          ativo?: boolean | null
          created_at?: string | null
          email?: string | null
          escola_id?: string | null
          id?: string
          nome?: string
          unidade_id?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          email: string
          id: string
          nome: string
          role: string | null
          unidade_id: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          nome: string
          role?: string | null
          unidade_id?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          nome?: string
          role?: string | null
          unidade_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "fk_profiles_unidade"
            columns: ["unidade_id"]
            isOneToOne: false
            referencedRelation: "unidades"
            referencedColumns: ["id"]
          },
        ]
      }
      superdados: {
        Row: {
          cor: string | null
          descricao: string | null
          id: string
          nome: string
          sigla: string
        }
        Insert: {
          cor?: string | null
          descricao?: string | null
          id?: string
          nome: string
          sigla: string
        }
        Update: {
          cor?: string | null
          descricao?: string | null
          id?: string
          nome?: string
          sigla?: string
        }
        Relationships: []
      }
      termos: {
        Row: {
          aluno_id: string
          created_at: string
          id: string
          motivo: string
          tipo: string
          update_at: string
          valor_desconto: number
        }
        Insert: {
          aluno_id: string
          created_at?: string
          id?: string
          motivo: string
          tipo: string
          update_at?: string
          valor_desconto: number
        }
        Update: {
          aluno_id?: string
          created_at?: string
          id?: string
          motivo?: string
          tipo?: string
          update_at?: string
          valor_desconto?: number
        }
        Relationships: []
      }
      tipos_anotacao: {
        Row: {
          acumula: boolean | null
          categoria: string | null
          id: string
          nome: string
          peso_base: number
        }
        Insert: {
          acumula?: boolean | null
          categoria?: string | null
          id?: string
          nome: string
          peso_base: number
        }
        Update: {
          acumula?: boolean | null
          categoria?: string | null
          id?: string
          nome?: string
          peso_base?: number
        }
        Relationships: []
      }
      turmas: {
        Row: {
          ano_letivo: number
          created_at: string
          id: string
          nome: string
          turno_id: string | null
          unidade_id: string | null
          updated_at: string
        }
        Insert: {
          ano_letivo: number
          created_at?: string
          id?: string
          nome: string
          turno_id?: string | null
          unidade_id?: string | null
          updated_at?: string
        }
        Update: {
          ano_letivo?: number
          created_at?: string
          id?: string
          nome?: string
          turno_id?: string | null
          unidade_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "fk_turmas_unidade"
            columns: ["unidade_id"]
            isOneToOne: false
            referencedRelation: "unidades"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "turmas_turno_id_fkey"
            columns: ["turno_id"]
            isOneToOne: false
            referencedRelation: "turnos"
            referencedColumns: ["id"]
          },
        ]
      }
      turnos: {
        Row: {
          created_at: string
          id: string
          nome: string
          unidade_id: string | null
        }
        Insert: {
          created_at: string
          id?: string
          nome: string
          unidade_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          nome?: string
          unidade_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "fk_turnos_unidade"
            columns: ["unidade_id"]
            isOneToOne: false
            referencedRelation: "unidades"
            referencedColumns: ["id"]
          },
        ]
      }
      unidades: {
        Row: {
          ativa: boolean | null
          cidade: string
          codigo_unidade: string
          contrato_ativo: boolean
          created_at: string
          data_fim: string | null
          data_inicio: string | null
          estado: string | null
          id: string
          nome: string
        }
        Insert: {
          ativa?: boolean | null
          cidade: string
          codigo_unidade: string
          contrato_ativo?: boolean
          created_at?: string
          data_fim?: string | null
          data_inicio?: string | null
          estado?: string | null
          id?: string
          nome: string
        }
        Update: {
          ativa?: boolean | null
          cidade?: string
          codigo_unidade?: string
          contrato_ativo?: boolean
          created_at?: string
          data_fim?: string | null
          data_inicio?: string | null
          estado?: string | null
          id?: string
          nome?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: string
          unidade_id: string | null
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role: string
          unidade_id?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: string
          unidade_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "fk_user_roles_unidade"
            columns: ["unidade_id"]
            isOneToOne: false
            referencedRelation: "unidades"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      can_manage_turma: { Args: { target_unidade: string }; Returns: boolean }
      current_user_profile: {
        Args: never
        Returns: {
          created_at: string
          email: string
          id: string
          nome: string
          role: string | null
          unidade_id: string | null
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "profiles"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      current_user_unidade_id: { Args: never; Returns: string }
      get_my_unidade: { Args: never; Returns: string }
      has_role: { Args: { p_role: string }; Returns: boolean }
      is_super_admin: { Args: never; Returns: boolean }
      portal_familia_dashboard: { Args: { p_token: string }; Returns: Json }
      portal_familia_login: {
        Args: { p_data_nascimento: string; p_ip: string; p_matricula: string }
        Returns: Json
      }
      portal_pais_get_dashboard: {
        Args: { p_matricula: string; p_nascimento: string }
        Returns: {
          ano_entrada: number
          created_at: string
          id: string
          nome: string
          turma_id: string
        }[]
      }
      recalcular_nota_disciplinar: {
        Args: { p_aluno_id: string }
        Returns: undefined
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
