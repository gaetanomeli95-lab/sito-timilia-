-- ============================================
-- TIMILIA — Correzione di sicurezza (da eseguire UNA volta)
-- Supabase > SQL Editor > incolla tutto > Run
--
-- Problema: la regola "customers_update_own" permetteva a un utente
-- registrato di modificare QUALSIASI campo del proprio profilo
-- direttamente dal browser, compreso is_admin.
--
-- Il sito non usa mai quella regola: tutte le modifiche ai profili
-- passano dalle API del server (chiave service_role), che non sono
-- toccate da questa correzione. Eseguire questo file è sicuro e si
-- può ripetere senza problemi.
-- ============================================

-- 1. Togli la regola che permetteva le modifiche dal browser
DROP POLICY IF EXISTS "customers_update_own" ON customers;

-- 2. Rete di sicurezza: anche se in futuro qualcuno ricreasse una
--    regola simile, is_admin potrà essere cambiato solo dal server
--    (service_role) o dal pannello di Supabase.
CREATE OR REPLACE FUNCTION protect_customers_is_admin()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW.is_admin IS DISTINCT FROM OLD.is_admin
     AND coalesce(auth.role(), '') NOT IN ('service_role', '') THEN
    RAISE EXCEPTION 'is_admin can only be changed server-side';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_customers_is_admin ON customers;
CREATE TRIGGER trg_protect_customers_is_admin
  BEFORE UPDATE ON customers
  FOR EACH ROW
  EXECUTE FUNCTION protect_customers_is_admin();

-- Stessa protezione anche in inserimento: un utente non può
-- crearsi un profilo già amministratore.
CREATE OR REPLACE FUNCTION protect_customers_is_admin_insert()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF coalesce(NEW.is_admin, false) = true
     AND coalesce(auth.role(), '') NOT IN ('service_role', '') THEN
    RAISE EXCEPTION 'is_admin can only be set server-side';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_customers_is_admin_insert ON customers;
CREATE TRIGGER trg_protect_customers_is_admin_insert
  BEFORE INSERT ON customers
  FOR EACH ROW
  EXECUTE FUNCTION protect_customers_is_admin_insert();

-- 3. Controllo: la riga "customers_update_own" NON deve più comparire
SELECT tablename, policyname, cmd
FROM pg_policies
WHERE schemaname = 'public' AND tablename = 'customers'
ORDER BY policyname;
