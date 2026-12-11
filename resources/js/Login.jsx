import React, { useState } from 'react';
import { Trees, Mail, Lock, Eye, EyeOff, ArrowRight, ShieldCheck } from 'lucide-react';

// shortcut: credenciais fixas de demonstração; trocar por autenticação real antes de produção
const DEMO_EMAIL = 'demo@agroalerta.com.br';
const DEMO_PASSWORD = 'agro123';

export default function Login({ onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (event) => {
    event.preventDefault();
    if (email.trim().toLowerCase() !== DEMO_EMAIL || password !== DEMO_PASSWORD) {
      setError('E-mail ou senha inválidos. Use o acesso de demonstração abaixo.');
      return;
    }
    onLogin({ email: DEMO_EMAIL, name: 'Demonstração' });
  };

  return (
    <div
      className="min-h-screen bg-slate-950 text-slate-100 font-sans"
      style={{ backgroundImage: 'radial-gradient(60% 60% at 15% 0%, rgba(16,185,129,0.14), transparent)' }}
    >
      <div className="mx-auto grid min-h-screen max-w-6xl items-center gap-10 px-6 py-10 lg:grid-cols-2 lg:gap-16">
        <section className="hidden lg:block">
          <div className="mb-8 flex items-center gap-2">
            <Trees className="h-7 w-7 text-emerald-500" />
            <span className="text-2xl font-bold text-emerald-500">Agro Alerta</span>
          </div>

          <h1 className="max-w-md text-4xl font-bold leading-tight">
            Defesa e prova da fazenda contra queimadas.
          </h1>
          <p className="mt-4 max-w-md text-slate-400">
            Previsão por talhão, rede de vizinhos acionada e dossiê de conformidade para banco e seguradora.
          </p>

          <ul className="mt-8 space-y-3 text-sm text-slate-300">
            <li className="flex items-center gap-3">
              <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-500" />
              Alerta no WhatsApp com a ação prática, 24 a 72 horas antes
            </li>
            <li className="flex items-center gap-3">
              <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-500" />
              Vizinhos num raio de 10 a 15 km avisados em minutos
            </li>
            <li className="flex items-center gap-3">
              <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-500" />
              Histórico de ocorrências aceito por banco e seguradora
            </li>
          </ul>

          <p className="mt-10 text-xs text-slate-600">Protótipo · Sebrae Supernova 2026</p>
        </section>

        <section className="w-full">
          <div className="mb-6 flex items-center gap-2 lg:hidden">
            <Trees className="h-6 w-6 text-emerald-500" />
            <span className="text-xl font-bold text-emerald-500">Agro Alerta</span>
          </div>

          <form
            onSubmit={handleSubmit}
            className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 shadow-2xl shadow-black/30 sm:p-8"
          >
            <h2 className="text-xl font-semibold">Entrar na sua conta</h2>
            <p className="mt-1 text-sm text-slate-400">Acesse o painel de monitoramento da sua fazenda.</p>

            <label htmlFor="email" className="mt-6 block text-xs font-semibold uppercase tracking-wide text-slate-400">
              E-mail
            </label>
            <div className="mt-2 flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-950 px-3 focus-within:border-emerald-500">
              <Mail className="h-4 w-4 text-slate-500" />
              <input
                id="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="voce@fazenda.com.br"
                className="w-full bg-transparent py-2.5 text-sm text-white placeholder:text-slate-600 focus:outline-none"
              />
            </div>

            <label htmlFor="password" className="mt-4 block text-xs font-semibold uppercase tracking-wide text-slate-400">
              Senha
            </label>
            <div className="mt-2 flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-950 px-3 focus-within:border-emerald-500">
              <Lock className="h-4 w-4 text-slate-500" />
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="••••••••"
                className="w-full bg-transparent py-2.5 text-sm text-white placeholder:text-slate-600 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                className="text-slate-500 hover:text-slate-300"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>

            {error && (
              <p role="alert" className="mt-4 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500"
            >
              Entrar <ArrowRight className="h-4 w-4" />
            </button>

            <div className="mt-6 rounded-lg border border-slate-800 bg-slate-950/60 px-4 py-3 text-xs text-slate-400">
              <p className="font-semibold text-slate-300">Acesso de demonstração</p>
              <p className="mt-1">E-mail  : {DEMO_EMAIL}</p>
              <p>Senha:  {DEMO_PASSWORD}</p>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}
