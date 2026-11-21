import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "./supabase";

export default function Disciplinas()
{
  const [codigoEdicao, setCodigoEdicao] = useState(null);
  const [nome, setNome] = useState("");
  const [carga, setCarga] = useState("");
  const [codigoProfessor, setCodigoProfessor] = useState("");
  const [professores, setProfessores] = useState([]);
  const [disciplinas, setDisciplinas] = useState([]);
  const [aguardando, setAguardando] = useState(false);
  const [mensagem, setMensagem] = useState("");

  async function consultarProfessores()
  {
    const { data, error } = await supabase
      .from("professores")
      .select("*")
      .order("nome");

    if (error)
    {
      alert("Erro ao consultar professores: " + error.message);
      return;
    }

    setProfessores(data);
  }

  async function consultarDisciplinas()
  {
    const { data, error } = await supabase
      .from("disciplinas")
      .select("*")
      .order("nome");

    if (error)
    {
      alert("Erro ao consultar disciplinas: " + error.message);
      return;
    }

    setDisciplinas(data);
  }

  useEffect(() => {
    consultarProfessores();
    consultarDisciplinas();
  }, []);

  function limparFormulario()
  {
    setCodigoEdicao(null);
    setNome("");
    setCarga("");
    setCodigoProfessor("");
  }

  async function salvar()
  {
    if (nome.trim() === "" || carga === "" || codigoProfessor === "")
    {
      alert("Informe o nome, a carga horária e o professor.");
      return;
    }

    setAguardando(true);

    const disciplina = {
      nome: nome.trim(),
      carga_horaria: Number(carga),
      professor_codigo: codigoProfessor
    };

    let error;

    if (codigoEdicao === null)
    {
      const resultado = await supabase
        .from("disciplinas")
        .insert([disciplina]);

      error = resultado.error;

      if (!error)
      {
        setMensagem("Disciplina cadastrada com sucesso!");
      }
    }
    else
    {
      const resultado = await supabase
        .from("disciplinas")
        .update(disciplina)
        .eq("codigo", codigoEdicao);

      error = resultado.error;

      if (!error)
      {
        setMensagem("Disciplina alterada com sucesso!");
      }
    }

    setAguardando(false);

    if (error)
    {
      alert("Erro ao salvar disciplina: " + error.message);
      return;
    }

    limparFormulario();
    await consultarDisciplinas();
  }

  function prepararAlteracao(disciplina)
  {
    setCodigoEdicao(disciplina.codigo);
    setNome(disciplina.nome);
    setCarga(disciplina.carga_horaria);
    setCodigoProfessor(disciplina.professor_codigo);
    setMensagem("");
  }

  async function excluir(codigo, nomeDisciplina)
  {
    if (!window.confirm(`Deseja excluir a disciplina ${nomeDisciplina}?`))
    {
      return;
    }

    const { error } = await supabase
      .from("disciplinas")
      .delete()
      .eq("codigo", codigo);

    if (error)
    {
      alert("Erro ao excluir disciplina: " + error.message);
      return;
    }

    if (codigoEdicao === codigo)
    {
      limparFormulario();
    }

    setMensagem("Disciplina excluída com sucesso!");
    await consultarDisciplinas();
  }

  function nomeProfessor(codigoProfessorDisciplina)
  {
    const professor = professores.find(
      (item) => item.codigo === codigoProfessorDisciplina
    );

    return professor ? professor.nome : "Professor não encontrado";
  }

  return (
    <div>
      <h1>{codigoEdicao === null ? "Nova Disciplina" : "Alterar Disciplina"}</h1>

      <div className="conteudo">
        <p>
          Nome da disciplina<br />
          <input
            type="text"
            value={nome}
            onChange={(event) => setNome(event.target.value)}
          />
        </p>

        <p>
          Carga horária<br />
          <input
            type="number"
            value={carga}
            onChange={(event) => setCarga(event.target.value)}
            min="1"
          />
        </p>

        <p>
          Professor<br />
          <select
            value={codigoProfessor}
            onChange={(event) => setCodigoProfessor(event.target.value)}
          >
            <option value="">Selecione um professor</option>

            {professores.map((professor) => (
              <option key={professor.codigo} value={professor.codigo}>
                {professor.nome}
              </option>
            ))}
          </select>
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
          Foram retornadas {disciplinas.length} disciplinas do banco de dados.
        </p>

        {disciplinas.length > 0 ? (
          <table>
            <thead>
              <tr>
                <th>Disciplina</th>
                <th>Carga horária</th>
                <th>Professor</th>
                <th>Alterar</th>
                <th>Excluir</th>
              </tr>
            </thead>
            <tbody>
              {disciplinas.map((disciplina) => (
                <tr key={disciplina.codigo}>
                  <td>{disciplina.nome}</td>
                  <td>{disciplina.carga_horaria}</td>
                  <td>{nomeProfessor(disciplina.professor_codigo)}</td>
                  <td>
                    <a
                      href="#"
                      onClick={(event) => {
                        event.preventDefault();
                        prepararAlteracao(disciplina);
                      }}
                    >Alterar</a>
                  </td>
                  <td>
                    <a
                      href="#"
                      onClick={(event) => {
                        event.preventDefault();
                        excluir(disciplina.codigo, disciplina.nome);
                      }}
                    >Excluir</a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          "Não há disciplinas cadastradas"
        )}

        <p>
          <Link to="/">Voltar</Link>
        </p>
      </div>
    </div>
  );
}