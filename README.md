# SandRésine

> 📝 Les fonctionnalités et réglages restant à faire sont listés dans [A_FAIRE.md](A_FAIRE.md).

Boutique en ligne de créations en résine faites main (React + Vite, Supabase, Cloudflare Workers).

- Site en ligne : https://sandresine.opleynet.workers.dev
- Base de données : projet Supabase « opleynet's Project », tables préfixées `sr_`
- Administratrice : les e-mails listés dans la table `sr_admins`

## Développer
    npm install
    npm run dev

## Construire
    npm run build   # produit dist/ ; React, le routeur et Supabase sont chargés depuis esm.sh (import map dans index.html)

## Mettre en ligne (avec Wrangler)
    npx wrangler deploy
