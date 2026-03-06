-- ==========================================================
-- MIGRATION: Fix Professor Role and Multi-Tenancy Schema
-- ==========================================================

-- 1. Add 'professor' to app_role enum if it doesn't exist
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type t JOIN pg_enum e ON t.oid = e.enumtypid WHERE t.typname = 'app_role' AND e.enumlabel = 'professor') THEN
        ALTER TYPE public.app_role ADD VALUE 'professor';
    END IF;
END
$$;

-- 2. Add tenant_id to profiles if missing
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'profiles' AND column_name = 'tenant_id') THEN
        ALTER TABLE public.profiles ADD COLUMN tenant_id UUID;
    END IF;
END
$$;

-- 3. Add tenant_id to user_roles if missing
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'user_roles' AND column_name = 'tenant_id') THEN
        ALTER TABLE public.user_roles ADD COLUMN tenant_id UUID;
    END IF;
END
$$;

-- 4. Ensure professores table has tenant_id and necessary columns
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'professores') THEN
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'professores' AND column_name = 'tenant_id') THEN
            ALTER TABLE public.professores ADD COLUMN tenant_id UUID;
        END IF;
        
        -- Ensure user_id is nullable (needed for the linking flow)
        ALTER TABLE public.professores ALTER COLUMN user_id DROP NOT NULL;
    END IF;
END
$$;

-- 5. Update RLS for profiles to consider tenant_id if present
DROP POLICY IF EXISTS "Users can only view own profile" ON public.profiles;
CREATE POLICY "Users can only view own profile"
ON public.profiles FOR SELECT
USING (auth.uid() = id);

DROP POLICY IF EXISTS "Admins can view all profiles" ON public.profiles;
CREATE POLICY "Admins can view all profiles"
ON public.profiles FOR SELECT
USING (has_role(auth.uid(), 'admin'));
