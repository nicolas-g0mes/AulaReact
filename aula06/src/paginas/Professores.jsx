import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "./supabase";

export default function Professores()
{
  const [codigoEdicao, setCodigoEdicao] = useState(null);
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [professores, setProfessores] = useState([]);
  const [aguardando, setAguardando] = useState(false);
  const [mensagem, setMensagem] = useState("");

  async function consultar()
  {
    const { data, error } = await supabase
      .from("professores")
      .select("*")
      .order("nome");

    if (error)
    {
      alert("Erro ao consultar: " + error.message);
      return;
    }

    setProfessores(data);
  }

  useEffect(() => {
    consultar();
  }, []);

  function limparFormulario()
  {
    setCodigoEdicao(null);
    setNome("");
    setEmail("");
  }

  async function salvar()
  {
    if (nome.trim() === "")
    {
      setMensagem("Informe o nome do professor.");
      return;
    }

    setMensagem("");
    setAguardando(true);

    const professor = {
      nome: nome.trim(),
      email: email.trim()
    };

    let error;

    if (codigoEdicao === null)
    {
      const resultado = await supabase
        .from("professores")
        .insert([professor]);

      error = resultado.error;

      if (!error)
      {
        setMensagem("Professor cadastrado com sucesso!");
      }
    }
    else
    {
      const resultado = await supabase
        .from("professores")
        .update(professor)
        .eq("codigo", codigoEdicao);

      error = resultado.error;

      if (!error)
      {
        setMensagem("Professor alterado com sucesso!");
      }
    }

    setAguardando(false);

    if (error)
    {
      alert("Erro ao salvar: " + error.message);
      return;
    }

    limparFormulario();
    await consultar();
  }

  function prepararAlteracao(professor)
  {
    setCodigoEdicao(professor.codigo);
    setNome(professor.nome);
    setEmail(professor.email);
    setMensagem("");
  }

  async function excluir(codigo, nomeProfessor)
  {
    if (!window.confirm(`Deseja excluir o professor ${nomeProfessor}?`))
    {
      return;
    }

    const { count, error: erroConsulta } = await supabase
      .from("disciplinas")
      .select("codigo", { count: "exact", head: true })
      .eq("professor_codigo", codigo);

    if (erroConsulta)
    {
      alert("Erro ao consultar disciplinas do professor: " + erroConsulta.message);
      return;
    }

    if (Number(count) > 0)
    {
      setMensagem(
        `Este professor possui ${count} disciplina(s) vinculada(s). Altere ou exclua as disciplinas antes.`
      );
      return;
    }

    const { error } = await supabase
      .from("professores")
      .delete()
      .eq("codigo", codigo);

    if (error)
    {
      alert("Erro ao excluir: " + error.message);
      return;
    }

    if (codigoEdicao === codigo)
    {
      limparFormulario();
    }

    setMensagem("Professor excluído com sucesso!");
    await consultar();
  }

  return (
    <div>
      <h1>{codigoEdicao === null ? "Novo professor" : "Alterando professor"}</h1>

      <div className="conteudo">
        <p>
          Nome do professor<br />
          <input
            type="text"
            value={nome}
            onChange={(event) => setNome(event.target.value)}
          />
        </p>

        <p>
          E-mail<br />
          <input
            type="text"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </p>

        <p>
          <input
            type="button"
            value={aguardando ? "Aguarde..." : codigoEdicao === null ? "Cadastrar" : "Alterar"}
            onClick={salvar}
            disabled={aguardando}
          />

          {codigoEdicao !== null && (
            <input
              type="button"
              value="Cancelar"
              onClick={() => {
                limparFormulario();
                setMensagem("");
              }}
              disabled={aguardando}
            />
          )}
        </p>

        <p>{mensagem}</p>

        <p>
          Foram retornados {professores.length} professores do banco de dados.
        </p>

        {professores.length > 0 ? (
          <table>
            <thead>
              <tr>
                <th>Nome</th>
                <th>E-mail</th>
                <th>Alterar</th>
                <th>Excluir</th>
              </tr>
            </thead>
            <tbody>
              {professores.map((professor) => (
                <tr key={professor.codigo}>
                  <td>{professor.nome}</td>
                  <td>{professor.email}</td>
                  <td>
                    <a
                      href="#"
                      onClick={(event) => {
                        event.preventDefault();
                        prepararAlteracao(professor);
                      }}
                    >Alterar</a>
                  </td>
                  <td>
                    <a
                      href="#"
                      onClick={(event) => {
                        event.preventDefault();
                        excluir(professor.codigo, professor.nome);
                      }}
                    >Excluir</a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          "Não há professores cadastrados"
        )}

        <p>
          <Link to="/">Voltar</Link>
        </p>
      </div>
    </div>
  );
}