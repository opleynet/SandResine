# Base de données

Le schéma (tables `sr_*`, politiques RLS, fonctions `sr_place_order`, `sr_cancel_order`, `sr_is_admin`)
est appliqué directement sur le projet Supabase via des migrations :
sandresine_schema, sandresine_grants, sandresine_admin_confirmed_email, sandresine_security_hardening.
