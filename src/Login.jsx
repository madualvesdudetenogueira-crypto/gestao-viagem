
import { useState } from "react";
import { supabase } from "./supabase";

export default function Login({ onLogin }) {
  const [cadastro, setCadastro] = useState(false);
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");
  const [mensagem, setMensagem] = useState("");
  const [erro, setErro] = useState("");

  async function entrar(e) {
    e.preventDefault();
    setErro("");
    setMensagem("");

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password: senha
    });

    if (error) {
      setErro("E-mail ou senha incorretos!");
    } else {
      onLogin(data.user);
    }
  }

  async function criarConta(e) {
    e.preventDefault();
    setErro("");
    setMensagem("");

    if (senha.length < 6) {
      setErro("A senha precisa ter pelo menos 6 caracteres.");
      return;
    }

    if (senha !== confirmarSenha) {
      setErro("As senhas não são iguais!");
      return;
    }

    const { data, error } = await supabase.auth.signUp({
      email,
      password: senha
    });

    if (error) {
      setErro(error.message);
    } else if (data.session) {
      onLogin(data.user);
    } else {
      setMensagem("Conta criada! Verifique seu e-mail para confirmar o cadastro.");
    }
  }

  return (
    <div className="login">
      <div className="login-icon">✈</div>

      <h1>Empresa de Viagens</h1>

      <p className="subtitulo">
        {cadastro ? "Crie sua conta" : "Bem-vindo! Faça seu login."}
      </p>

      {erro && <p className="erro">{erro}</p>}
      {mensagem && <p className="sucesso">{mensagem}</p>}

      <form onSubmit={cadastro ? criarConta : entrar}>
        <label>E-mail</label>
        <input
          type="email"
          placeholder="Digite seu e-mail"
          value={email}
          onChange={e => setEmail(e.target.value)}
          required
        />

        <label>Senha</label>
        <input
          type="password"
          placeholder="Digite sua senha"
          value={senha}
          onChange={e => setSenha(e.target.value)}
          required
          minLength={6}
        />

        {cadastro && (
          <>
            <label>Confirmar senha</label>
            <input
              type="password"
              placeholder="Repita sua senha"
              value={confirmarSenha}
              onChange={e => setConfirmarSenha(e.target.value)}
              required
            />
          </>
        )}

        <button type="submit">
          {cadastro ? "Criar minha conta" : "Entrar"}
        </button>
      </form>

      <p>
        {cadastro ? "Já possui uma conta?" : "Ainda não possui conta?"}
      </p>

      <button
        type="button"
        onClick={() => {
          setCadastro(!cadastro);
          setErro("");
          setMensagem("");
          setSenha("");
          setConfirmarSenha("");
        }}
      >
        {cadastro ? "Voltar ao login" : "Criar conta"}
      </button>

      <p className="rodape-login">
        © 2026 Empresa de Viagens
      </p>
    </div>
  );
}
