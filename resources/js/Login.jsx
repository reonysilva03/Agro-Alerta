import React, { useState } from 'react';
import {
  Trees,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  Phone,
  MapPin,
  ClipboardCheck,
  Loader2,
} from 'lucide-react';

export default function Login({ onLogin }) {
  const [isRegister, setIsRegister] = useState(false);
  const [fazendaNome, setFazendaNome] = useState('');
  const [telefone, setTelefone] = useState('');
  const [medidaInicial, setMedidaInicial] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);

    const endpoint = isRegister ? '/api/register' : '/api/login';
    const payload = isRegister
      ? {
          name: fazendaNome.trim() || 'Produtor Rural',
          fazenda_nome: fazendaNome.trim(),
          telefone: telefone.trim(),
          email: email.trim().toLowerCase(),
          password,
        }
      : {
          email: email.trim().toLowerCase(),
          password,
        };

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        const firstValidationError = data.errors
          ? Object.values(data.errors).flat()[0]
          : null;
        setError(firstValidationError || data.message || 'E-mail ou senha inválidos.');
        setLoading(false);
        return;
      }

      // Guarda a medida inicial informada no cadastro para exibir na lista de ações do painel
      if (isRegister && medidaInicial.trim()) {
        localStorage.setItem('agro_initial_action', medidaInicial.trim());
      }

      onLogin(data.user, data.token);
    } catch {
      setError('Erro de conexão com o servidor Laravel (verifique se php artisan serve está rodando).');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen bg-slate-950 text-slate-100 font-sans"
      style={{
        backgroundImage:
          'radial-gradient(60% 60% at 15% 0%, rgba(16,185,129,0.14), transparent)',
      }}
    >
      <div className="mx-auto grid min-h-screen max-w-6xl items-center gap-10 px-6 py-10 lg:grid-cols-2 lg:gap-16">
        <section className="hidden lg:block">
          <div className="mb-8 flex items-center gap-2">
            <Trees className="h-8 w-8 text-emerald-500" />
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
        </section>

        <section className="w-full">
          <div className="mb-6 flex items-center gap-2 lg:hidden">
            <Trees className="h-7 w-7 text-emerald-500" />
            <span className="text-xl font-bold text-emerald-500">Agro Alerta</span>
          </div>

          <form
            onSubmit={handleSubmit}
            className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 shadow-2xl shadow-black/30 sm:p-8"
          >
            <div className="mb-6 grid grid-cols-2 rounded-lg border border-slate-800 bg-slate-950 p-1 text-xs font-semibold">
              <button
                type="button"
                onClick={() => {
                  setIsRegister(false);
                  setError('');
                }}
                className={`rounded-md py-2 transition ${
                  !isRegister
                    ? 'bg-emerald-600 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Entrar
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsRegister(true);
                  setError('');
                }}
                className={`rounded-md py-2 transition ${
                  isRegister
                    ? 'bg-emerald-600 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Cadastrar Fazenda
              </button>
            </div>

            <h2 className="text-xl font-semibold">
              {isRegister ? 'Cadastrar propriedade' : 'Entrar na sua conta'}
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              {isRegister
                ? 'Informe os dados básicos da fazenda e a medida preventiva inicial.'
                : 'Acesse o painel de monitoramento da sua fazenda.'}
            </p>

            {isRegister && (
              <>
                <label
                  htmlFor="fazenda"
                  className="mt-5 block text-xs font-semibold uppercase tracking-wide text-slate-400"
                >
                  Nome da Fazenda *
                </label>
                <div className="mt-1.5 flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-950 px-3 focus-within:border-emerald-500">
                  <MapPin className="h-4 w-4 text-slate-500" />
                  <input
                    id="fazenda"
                    type="text"
                    required={isRegister}
                    value={fazendaNome}
                    onChange={(e) => setFazendaNome(e.target.value)}
                    placeholder="Ex: Fazenda Santa Luzia"
                    className="w-full bg-transparent py-2.5 text-sm text-white placeholder:text-slate-600 focus:outline-none"
                  />
                </div>

                <label
                  htmlFor="telefone"
                  className="mt-4 block text-xs font-semibold uppercase tracking-wide text-slate-400"
                >
                  Número (WhatsApp para Alertas) *
                </label>
                <div className="mt-1.5 flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-950 px-3 focus-within:border-emerald-500">
                  <Phone className="h-4 w-4 text-slate-500" />
                  <input
                    id="telefone"
                    type="text"
                    required={isRegister}
                    value={telefone}
                    onChange={(e) => setTelefone(e.target.value)}
                    placeholder="(99) 99999-9999"
                    className="w-full bg-transparent py-2.5 text-sm text-white placeholder:text-slate-600 focus:outline-none"
                  />
                </div>

                <label
                  htmlFor="medida"
                  className="mt-4 block text-xs font-semibold uppercase tracking-wide text-slate-400"
                >
                  Medidas a serem tomadas *
                </label>
                <div className="mt-1.5 flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-950 px-3 focus-within:border-emerald-500">
                  <ClipboardCheck className="h-4 w-4 text-slate-500" />
                  <input
                    id="medida"
                    type="text"
                    required={isRegister}
                    value={medidaInicial}
                    onChange={(e) => setMedidaInicial(e.target.value)}
                    placeholder="Ex: Abrir aceiro de 6m na divisa norte"
                    className="w-full bg-transparent py-2.5 text-sm text-white placeholder:text-slate-600 focus:outline-none"
                  />
                </div>
              </>
            )}

            <label
              htmlFor="email"
              className="mt-4 block text-xs font-semibold uppercase tracking-wide text-slate-400"
            >
              E-mail *
            </label>
            <div className="mt-1.5 flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-950 px-3 focus-within:border-emerald-500">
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

            <label
              htmlFor="password"
              className="mt-4 block text-xs font-semibold uppercase tracking-wide text-slate-400"
            >
              Senha *
            </label>
            <div className="mt-1.5 flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-950 px-3 focus-within:border-emerald-500">
              <Lock className="h-4 w-4 text-slate-500" />
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete={isRegister ? 'new-password' : 'current-password'}
                required
                minLength={6}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="••••••••"
                className="w-full bg-transparent py-2.5 text-sm text-white placeholder:text-slate-600 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="text-slate-500 hover:text-slate-300"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>

            {error && (
              <p
                role="alert"
                className="mt-4 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-300"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500 disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Salvando...
                </>
              ) : (
                <>
                  {isRegister ? 'Cadastrar e Abrir Mapa' : 'Entrar'}
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}