DO $$ 
BEGIN
    -- status column
    FOR tbl IN (SELECT 'anotacoes' as t UNION SELECT 'elogios' UNION SELECT 'faltas') LOOP
        IF NOT EXISTS (
            SELECT 1 FROM information_schema.columns 
            WHERE table_name = tbl.t AND column_name = 'status'
        ) THEN
            EXECUTE format('ALTER TABLE %I ADD COLUMN status text DEFAULT ''APROVADO'' CHECK (status IN (''PENDENTE'', ''APROVADO'', ''REJEITADO''))', tbl.t);
        END IF;

        IF NOT EXISTS (
            SELECT 1 FROM information_schema.columns 
            WHERE table_name = tbl.t AND column_name = 'visibilidade'
        ) THEN
            EXECUTE format('ALTER TABLE %I ADD COLUMN visibilidade text DEFAULT ''publico'' CHECK (visibilidade IN (''publico'', ''restrito''))', tbl.t);
        END IF;
    END LOOP;
END $$;

-- Update RLS for anotacoes
DROP POLICY IF EXISTS "Anotações são visíveis para autenticados" ON public.anotacoes;
CREATE POLICY "Anotações são visíveis para autenticados" ON public.anotacoes
    FOR SELECT TO authenticated
    USING (
        (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'monitor'))
        OR (visibilidade = 'publico')
        OR (lancado_por = auth.uid())
    );

-- Update RLS for elogios
DROP POLICY IF EXISTS "Elogios são visíveis para autenticados" ON public.elogios;
CREATE POLICY "Elogios são visíveis para autenticados" ON public.elogios
    FOR SELECT TO authenticated
    USING (
        (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'monitor'))
        OR (visibilidade = 'publico')
        OR (lancado_por = auth.uid())
    );

-- Update RLS for faltas
DROP POLICY IF EXISTS "Faltas são visíveis para autenticados" ON public.faltas;
CREATE POLICY "Faltas são visíveis para autenticados" ON public.faltas
    FOR SELECT TO authenticated
    USING (
        (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'monitor'))
        OR (visibilidade = 'publico')
        OR (lancado_por = auth.uid())
    );
