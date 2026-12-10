
import { useEffect, useState } from "react";
import { supabase } from "./supabase";
import Login from "./Login";
import Viagens from "./Viagens";
import "./App.css";

export default function App() {
  const [usuario, setUsuario] = useState(null);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    async function verificarSessao() {
      const { data } = await supabase.auth.getSession();
      setUsuario(data.session?.user ?? null);
      setCarregando(false);
    }

    verificarSessao();

    const { data: listener } =
      supabase.auth.onAuthStateChange((_event, session) => {
        setUsuario(session?.user ?? null);
      });

    return () => listener.subscription.unsubscribe();
  }, []);

  async function sair() {
    await supabase.auth.signOut();
    setUsuario(null);
  }

  if (carregando) {
    return <p>Carregando...</p>;
  }

  if (!usuario) {
    return <Login onLogin={setUsuario} />;
  }

  return (
    <>
      <header>
        <h2>✈ Empresa de Viagens</h2>
        <button onClick={sair}>Sair</button>
      </header>

      <Viagens />

      <footer>
        <p>✈ Empresa de Viagens</p>
        <p>Gerenciamento de viagens © 2026</p>
        <p>Todos os direitos reservados.</p>
      </footer>
    </>
  );
}
