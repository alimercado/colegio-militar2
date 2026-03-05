-- Hardening RLS for unified student records
-- This migration restricts visibility for professors while maintaining full access for Admins/Monitors

-- DROP existing over-permissive policies
DROP POLICY IF EXISTS "Anotações são visíveis para autenticados" ON public.anotacoes;
DROP POLICY IF EXISTS "Autenticados podem criar anotações" ON public.anotacoes;
DROP POLICY IF EXISTS "Autenticados podem deletar anotações" ON public.anotacoes;
DROP POLICY IF EXISTS "Admins or monitors read anotacoes" ON public.anotacoes;
DROP POLICY IF EXISTS "Admins or monitors insert anotacoes" ON public.anotacoes;

DROP POLICY IF EXISTS "Elogios são visíveis para autenticados" ON public.elogios;
DROP POLICY IF EXISTS "Autenticados podem criar elogios" ON public.elogios;
DROP POLICY IF EXISTS "Autenticados podem deletar elogios" ON public.elogios;
DROP POLICY IF EXISTS "Admins or monitors read elogios" ON public.elogios;
DROP POLICY IF EXISTS "Admins or monitors insert elogios" ON public.elogios;

DROP POLICY IF EXISTS "Authenticated read faltas" ON public.faltas;
DROP POLICY IF EXISTS "Authenticated insert faltas" ON public.faltas;
DROP POLICY IF EXISTS "Admins full access faltas" ON public.faltas;
DROP POLICY IF EXISTS "Creator or admin delete faltas" ON public.faltas;

-- ── ANOTACOES ──

CREATE POLICY "Admin/Monitor full access anotacoes"
ON public.anotacoes FOR ALL
USING (has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'monitor'::app_role));

CREATE POLICY "Professor/Authenticated select anotacoes"
ON public.anotacoes FOR SELECT
USING (
  (status = 'APROVADO' AND visibilidade = 'publico')
  OR (lancado_por = auth.uid())
);

CREATE POLICY "Authenticated insert anotacoes"
ON public.anotacoes FOR INSERT
WITH CHECK (auth.uid() IS NOT NULL);

-- ── ELOGIOS ──

CREATE POLICY "Admin/Monitor full access elogios"
ON public.elogios FOR ALL
USING (has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'monitor'::app_role));

CREATE POLICY "Professor/Authenticated select elogios"
ON public.elogios FOR SELECT
USING (
  (status = 'APROVADO' AND visibilidade = 'publico')
  OR (lancado_por = auth.uid())
);

CREATE POLICY "Authenticated insert elogios"
ON public.elogios FOR INSERT
WITH CHECK (auth.uid() IS NOT NULL);

-- ── FALTAS ──

CREATE POLICY "Admin/Monitor full access faltas"
ON public.faltas FOR ALL
USING (has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'monitor'::app_role));

CREATE POLICY "Professor/Authenticated select faltas"
ON public.faltas FOR SELECT
USING (
  (status = 'APROVADO' AND visibilidade = 'publico')
  OR (lancado_por = auth.uid())
);

CREATE POLICY "Authenticated insert faltas"
ON public.faltas FOR INSERT
WITH CHECK (auth.uid() IS NOT NULL);
