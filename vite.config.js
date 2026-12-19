import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Les bibliothèques (React, routeur, Supabase) sont chargées depuis le CDN esm.sh via l'import map d'index.html :
// le bundle du site reste ainsi très léger.
const external = ['react', 'react/jsx-runtime', 'react-dom', 'react-dom/client', 'react-router-dom', '@supabase/supabase-js']

export default defineConfig({
  plugins: [react()],
  build: { rolldownOptions: { external } },
})
