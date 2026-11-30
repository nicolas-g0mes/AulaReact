import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "./supabase";

export default function Relatorio()
{
  const [disciplinas, setDisciplinas] = useState([]);
  const [professores, setProfessores] = useState([]);
  const [alunos, setAlunos] = useState([]);
  const [disciplinaCodigo, setDisciplinaCodigo] = useState("");
  const [notas, setNotas] = useState([]);

  useEffect(() => {
    async function consultarDados()
    {
      const [resultadoDisciplinas, resultadoProfessores, resultadoAlunos] = await Promise.all([
        supabase.from("disciplinas").select("*").order("nome"),
        supabase.from("professores").select("*").order("nome"),
        supabase.from("alunos").select("*").order("nome")
      ]);

      if (resultadoDisciplinas.error)
      {
        alert("Erro ao consultar disciplinas: " + resultadoDisciplinas.error.message);
        return;
      }

      if (resultadoProfessores.error)
      {
        alert("Erro ao consultar professores: " + resultadoProfessores.error.message);
        return;
      }

      if (resultadoAlunos.error)
      {
        alert("Erro ao consultar alunos: " + resultadoAlunos.error.message);
        return;
      }

      setDisciplinas(resultadoDisciplinas.data);
      setProfessores(resultadoProfessores.data);
      setAlunos(resultadoAlunos.data);
    }

    consultarDados();
  }, []);

  useEffect(() => {
    setNotas([]);

    if (disciplinaCodigo === "")
    {
      return;
    }

    let ativo = true;

    async function consultarNotas()
    {
      const { data, error } = await supabase
        .from("notas")
        .select("*")
        .eq("disciplina_codigo", disciplinaCodigo);

      if (error)
      {
        if (ativo)
        {
          alert("Erro ao consultar notas: " + error.message);
        }
        return;
      }

      if (ativo)
      {
        setNotas(data);
      }
    }

    consultarNotas();

    return () => {
      ativo = false;
    };
  }, [disciplinaCodigo]);

  const disciplinaSelecionada = disciplinas.find(
    (item) => String(item.codigo) === disciplinaCodigo
  );
  const professor = disciplinaSelecionada
    ? professores.find(
      (item) => String(item.codigo) === String(disciplinaSelecionada.professor_codigo)
    )
    : null;

  function nomeAluno(codigo)
  {
    const aluno = alunos.find((item) => String(item.codigo) === String(codigo));
    return aluno ? aluno.nome : "Aluno não encontrado";
  }

  const notasOrdenadas = [...notas].sort((a, b) =>
    nomeAluno(a.aluno_codigo).localeCompare(nomeAluno(b.aluno_codigo))
  );
  const resumo = notas.reduce((acumulado, item) => {
    const valor = Number(item.nota);
    return {
      soma: acumulado.soma + valor,
      aprovados: acumulado.aprovados + (valor >= 6 ? 1 : 0)
    };
  }, { soma: 0, aprovados: 0 });

  return (
    <div>
      <h1>Relatório de Notas</h1>

      <div className="conteudo">
        <p>
          Disciplina<br />
          <select
            value={disciplinaCodigo}
            onChange={(event) => setDisciplinaCodigo(event.target.value)}
          >
            <option value="">Selecione uma disciplina</option>
            {disciplinas.map((disciplina) => (
              <option key={disciplina.codigo} value={disciplina.codigo}>
                {disciplina.nome}
              </option>
            ))}
          </select>
        </p>

        {disciplinaSelecionada && (
          <>
            <p>
              <b>Professor:</b> {professor ? professor.nome : "Professor não encontrado"}<br />
              <b>Carga horária:</b> {disciplinaSelecionada.carga_horaria} horas
            </p>

            {notas.length > 0 ? (
              <>
                <table>
                  <thead>
                    <tr>
                      <th>Aluno</th>
                      <th>Nota</th>
                      <th>Situação</th>
                    </tr>
                  </thead>
                  <tbody>
                    {notasOrdenadas.map((registro) => (
                      <tr key={registro.codigo}>
                        <td>{nomeAluno(registro.aluno_codigo)}</td>
                        <td>{Number(registro.nota).toFixed(1)}</td>
                        <td>{Number(registro.nota) >= 6 ? "Aprovado" : "Reprovado"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <p className="resumo">
                  <strong>
                    Alunos com nota: {notas.length}<br />
                    Aprovados: {resumo.aprovados}<br />
                    Média da sala: {(resumo.soma / notas.length).toFixed(2)}
                  </strong>
                </p>
              </>
            ) : (
              <p>Não há notas lançadas para esta disciplina.</p>
            )}
          </>
        )}

        <p>
          <Link to="/">Voltar</Link>
        </p>
      </div>
    </div>
  );
}
