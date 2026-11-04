-- Allow the calendar admin UI to add scheduled matches.
-- This follows the existing public lifecycle policies for anon and authenticated roles.
DROP POLICY IF EXISTS p_calendario_public_insert ON calendario;
CREATE POLICY p_calendario_public_insert
    ON calendario
    FOR INSERT
    TO anon, authenticated
    WITH CHECK (true);
