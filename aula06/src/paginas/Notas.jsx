import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "./supabase";

export default function Notas()
{
  const [alunos, setAlunos] = useState([]);
  const [disciplinas, setDisciplinas] = useState([]);
  const [notas, setNotas] = useState([]);
  const [codigoEdicao, setCodigoEdicao] = useState(null);
  const [alunoCodigo, setAlunoCodigo] = useState("");
  const [disciplinaCodigo, setDisciplinaCodigo] = useState("");
  const [nota, setNota] = useState("");
  const [aguardando, setAguardando] = useState(false);
  const [mensagem, setMensagem] = useState("");

  async function consultarDados()
  {
    const [resultadoAlunos, resultadoDisciplinas, resultadoNotas] =
      await Promise.all([
        supabase.from("alunos").select("*").order("nome"),
        supabase.from("disciplinas").select("*").order("nome"),
        supabase.from("notas").select("*")
      ]);

    if (resultadoAlunos.error)
    {
      alert("Erro ao consultar alunos: " + resultadoAlunos.error.message);
      return;
    }

    if (resultadoDisciplinas.error)
    {
      alert("Erro ao consultar disciplinas: " + resultadoDisciplinas.error.message);
      return;
    }

    if (resultadoNotas.error)
    {
      alert("Erro ao consultar notas: " + resultadoNotas.error.message);
      return;
    }

    setAlunos(resultadoAlunos.data);
    setDisciplinas(resultadoDisciplinas.data);
    setNotas(resultadoNotas.data);
  }

  useEffect(() => {
    consultarDados();
  }, []);

  function limparFormulario()
  {
    setCodigoEdicao(null);
    setAlunoCodigo("");
    setDisciplinaCodigo("");
    setNota("");
  }

  async function salvar()
  {
    if (alunoCodigo === "" || disciplinaCodigo === "" || nota === "")
    {
      setMensagem("Escolha o aluno, a disciplina e informe a nota.");
      return;
    }

    const valorNota = Number(nota);

    if (!Number.isFinite(valorNota) || valorNota < 0 || valorNota > 10)
    {
      setMensagem("A nota deve estar entre 0 e 10.");
      return;
    }

    const notaDuplicada = notas.some((item) =>
      String(item.aluno_codigo) === alunoCodigo &&
      String(item.disciplina_codigo) === disciplinaCodigo &&
      String(item.codigo) !== String(codigoEdicao)
    );

    if (notaDuplicada)
    {
      setMensagem("Este aluno já possui nota nesta disciplina.");
      return;
    }

    setMensagem("");
    setAguardando(true);
    const registro = {
      aluno_codigo: alunoCodigo,
      disciplina_codigo: disciplinaCodigo,
      nota: valorNota
    };

    const resultado = codigoEdicao === null
      ? await supabase.from("notas").insert([registro])
      : await supabase.from("notas").update(registro).eq("codigo", codigoEdicao);

    setAguardando(false);

    if (resultado.error)
    {
      alert("Erro ao salvar nota: " + resultado.error.message);
      return;
    }

    setMensagem(codigoEdicao === null
      ? "Nota lançada com sucesso!"
      : "Nota alterada com sucesso!");
    limparFormulario();
    await consultarDados();
  }

  function prepararAlteracao(registro)
  {
    setCodigoEdicao(registro.codigo);
    setAlunoCodigo(String(registro.aluno_codigo));
    setDisciplinaCodigo(String(registro.disciplina_codigo));
    setNota(String(registro.nota));
    setMensagem("");
  }

  async function excluir(registro)
  {
    if (!window.confirm("Deseja excluir esta nota?"))
    {
      return;
    }

    const { error } = await supabase
      .from("notas")
      .delete()
      .eq("codigo", registro.codigo);

    if (error)
    {
      alert("Erro ao excluir nota: " + error.message);
      return;
    }

    if (String(codigoEdicao) === String(registro.codigo))
    {
      limparFormulario();
    }

    setMensagem("Nota excluída com sucesso!");
    await consultarDados();
  }

  function nomeAluno(codigo)
  {
    const aluno = alunos.find((item) => String(item.codigo) === String(codigo));
    return aluno ? aluno.nome : "Aluno não encontrado";
  }

  function nomeDisciplina(codigo)
  {
    const disciplina = disciplinas.find(
      (item) => String(item.codigo) === String(codigo)
    );
    return disciplina ? disciplina.nome : "Disciplina não encontrada";
  }

  const notasOrdenadas = [...notas].sort((a, b) =>
    nomeAluno(a.aluno_codigo).localeCompare(nomeAluno(b.aluno_codigo))
  );

  return (
    <div>
      <h1>{codigoEdicao === null ? "Lançamento de Notas" : "Alterando nota"}</h1>

      <div className="conteudo">
        <p>
          Aluno<br />
          <select
            value={alunoCodigo}
            onChange={(event) => setAlunoCodigo(event.target.value)}
          >
            <option value="">Selecione...</option>
            {alunos.map((aluno) => (
              <option key={aluno.codigo} value={aluno.codigo}>
                {aluno.nome}
              </option>
            ))}
          </select>
        </p>

        <p>
          Disciplina<br />
          <select
            value={disciplinaCodigo}
            onChange={(event) => setDisciplinaCodigo(event.target.value)}
          >
            <option value="">Selecione...</option>
            {disciplinas.map((disciplina) => (
              <option key={disciplina.codigo} value={disciplina.codigo}>
                {disciplina.nome}
              </option>
            ))}
          </select>
        </p>

        <p>
          Nota (0 a 10)<br />
          <input
            type="number"
            min="0"
            max="10"
            step="0.1"
            value={nota}
            onChange={(event) => setNota(event.target.value)}
          />
        </p>

        <p>
          <input
            type="button"
            value={aguardando ? "Aguarde..." : codigoEdicao === null ? "Lançar" : "Alterar"}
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

        {notasOrdenadas.length > 0 ? (
          <table>
            <thead>
              <tr>
                <th>Aluno</th>
                <th>Disciplina</th>
                <th>Nota</th>
                <th>Alterar</th>
                <th>Excluir</th>
              </tr>
            </thead>
            <tbody>
              {notasOrdenadas.map((registro) => (
                <tr key={registro.codigo}>
                  <td>{nomeAluno(registro.aluno_codigo)}</td>
                  <td>{nomeDisciplina(registro.disciplina_codigo)}</td>
                  <td>{Number(registro.nota).toFixed(1)}</td>
                  <td>
                    <a
                      href="#"
                      onClick={(event) => {
                        event.preventDefault();
                        prepararAlteracao(registro);
                      }}
                    >Alterar</a>
                  </td>
                  <td>
                    <a
                      href="#"
                      onClick={(event) => {
                        event.preventDefault();
                        excluir(registro);
                      }}
                    >Excluir</a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          "Não há notas lançadas."
        )}

        <p>
          <Link to="/">Voltar</Link>
        </p>
      </div>
    </div>
  );
}
