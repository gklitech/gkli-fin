import { login } from "./actions";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <div className="login-wrap">
      <form action={login} className="card login-card stack">
        <div className="brand">
          <span className="brand-mark">F</span>
          <span>GKLI FIN</span>
        </div>

        <h1>Entrar</h1>
        <p className="muted">Acesso conectado ao Supabase Auth.</p>

        {error ? <div className="alert danger">{error}</div> : null}

        <div className="form">
          <input
            className="input"
            name="email"
            placeholder="email"
            type="email"
            autoComplete="email"
            required
          />
          <input
            className="input"
            name="password"
            placeholder="senha"
            type="password"
            autoComplete="current-password"
            required
          />
          <button className="button" type="submit">Acessar cockpit</button>
        </div>
      </form>
    </div>
  );
}
