import { useEffect, useState } from "react";
import { supabase } from "./supabase";

export default function Viagens() {
  const [viagens, setViagens] = useState([]);
  const [form, setForm] = useState({
    viagem: "",
    descricao: "",
    destino: "",
    veiculo: "",
    motorista: ""
  });

  const [selecionada, setSelecionada] = useState(null);
  const [mensagem, setMensagem] = useState("");
  const [erro, setErro] = useState("");

  // Listar viagens
  async function listarViagens() {
    const { data, error } = await supabase
      .from("viagens")
      .select("*")
      .order("id", { ascending: false });

    if (error) {
      setErro(error.message);
      return;
    }

    setViagens(data);
  }

  useEffect(() => {
    listarViagens();
  }, []);

  // Controlar formulário
  function handleChange(e) {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  }

  // Limpar formulário
  function limparFormulario() {
    setForm({
      viagem: "",
      descricao: "",
      destino: "",
      veiculo: "",
      motorista: ""
    });

    setSelecionada(null);
  }

  // Cadastrar ou atualizar viagem
  async function salvarViagem(e) {
    e.preventDefault();

    setMensagem("");
    setErro("");

    // Validar campos obrigatórios
    const campos = Object.values(form);

    if (campos.some(campo => !campo.trim())) {
      setErro("Preencha todos os campos obrigatórios!");
      return;
    }

    let resultado;

    if (selecionada) {
      // UPDATE + EQ
      resultado = await supabase
        .from("viagens")
        .update(form)
        .eq("id", selecionada.id);
    } else {
      // INSERT
      resultado = await supabase
        .from("viagens")
        .insert([form]);
    }

    if (resultado.error) {
      setErro("Erro ao salvar viagem: " + resultado.error.message);
      return;
    }

    setMensagem(
      selecionada
        ? "Viagem atualizada com sucesso!"
        : "Viagem cadastrada com sucesso!"
    );

    limparFormulario();
    listarViagens();
  }

  // Selecionar viagem para edição
  function editarViagem(viagem) {
    setSelecionada(viagem);

    setForm({
      viagem: viagem.viagem,
      descricao: viagem.descricao,
      destino: viagem.destino,
      veiculo: viagem.veiculo,
      motorista: viagem.motorista
    });

    setMensagem("");
    setErro("");
  }

  // Excluir viagem
  async function excluirViagem(id) {
    const confirmar = window.confirm(
      "Deseja realmente excluir esta viagem?"
    );

    if (!confirmar) return;

    const { error } = await supabase
      .from("viagens")
      .delete()
      .eq("id", id);

    if (error) {
      setErro("Erro ao excluir: " + error.message);
      return;
    }

    setMensagem("Viagem excluída com sucesso!");

    if (selecionada?.id === id) {
      limparFormulario();
    }

    listarViagens();
  }

  return (
    <div className="container">
      <h1>Gerenciamento de Viagens</h1>

      <h2>
        {selecionada ? "Atualizar Viagem" : "Cadastrar Viagem"}
      </h2>

      {mensagem && <p className="sucesso">{mensagem}</p>}
      {erro && <p className="erro">{erro}</p>}

      <form onSubmit={salvarViagem}>
        <input
          name="viagem"
          placeholder="Nome da viagem"
          value={form.viagem}
          onChange={handleChange}
          required
        />

        <textarea
          name="descricao"
          placeholder="Descrição da viagem"
          value={form.descricao}
          onChange={handleChange}
          required
        />

        <input
          name="destino"
          placeholder="Destino"
          value={form.destino}
          onChange={handleChange}
          required
        />

        <input
          name="veiculo"
          placeholder="Veículo"
          value={form.veiculo}
          onChange={handleChange}
          required
        />

        <input
          name="motorista"
          placeholder="Nome do motorista"
          value={form.motorista}
          onChange={handleChange}
          required
        />

        <button type="submit">
          {selecionada ? "Atualizar Viagem" : "Cadastrar Viagem"}
        </button>

        {selecionada && (
          <button type="button" onClick={limparFormulario}>
            Cancelar edição
          </button>
        )}
      </form>

      <hr />

      <h2>Lista de Viagens</h2>

      <table>
        <thead>
          <tr>
            <th>Viagem</th>
            <th>Destino</th>
            <th>Veículo</th>
            <th>Motorista</th>
            <th>Ações</th>
          </tr>
        </thead>

        <tbody>
          {viagens.map((item) => (
            <tr key={item.id}>
              <td>{item.viagem}</td>
              <td>{item.destino}</td>
              <td>{item.veiculo}</td>
              <td>{item.motorista}</td>

              <td>
                <button
                  type="button"
                  onClick={() => editarViagem(item)}
                >
                  Editar
                </button>

                <button
                  type="button"
                  onClick={() => setSelecionada(item)}
                >
                  Detalhes
                </button>

                <button
                  type="button"
                  onClick={() => excluirViagem(item.id)}
                >
                  Excluir
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {selecionada && (
        <div className="detalhes">
          <h2>Detalhes da Viagem</h2>

          <p><strong>Viagem:</strong> {selecionada.viagem}</p>
          <p><strong>Descrição:</strong> {selecionada.descricao}</p>
          <p><strong>Destino:</strong> {selecionada.destino}</p>
          <p><strong>Veículo:</strong> {selecionada.veiculo}</p>
          <p><strong>Motorista:</strong> {selecionada.motorista}</p>
        </div>
      )}
    </div>
  );
}