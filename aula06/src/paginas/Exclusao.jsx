import { useState, useEffect } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { supabase } from "./supabase";

export default function Exclusao()
{
  //pega o código que veio na URL (/exclusao/:codigo)
  const {codigo} = useParams();
  const [aluno, setAluno] = useState({});
  const [aguardando, setAguardando] = useState(false);
  const navigate = useNavigate();

  async function carregar()
  {
    const {data, error} = await supabase.from("alunos").select("*").eq("codigo", codigo).single();

    if (error)
    {
      alert("Erro ao buscar aluno: " + error.message);
      return;
    }

    setAluno(data);
  }
  useEffect( () => {carregar()}, [] );

  async function excluir()
  {
    setAguardando(true);

    const resultadoNotas = await supabase
      .from("notas")
      .delete()
      .eq("aluno_codigo", codigo);

    if (resultadoNotas.error)
    {
      setAguardando(false);
      alert("Erro ao excluir as notas do aluno: " + resultadoNotas.error.message);
      return;
    }

    const resultadoAluno = await supabase
      .from("alunos")
      .delete()
      .eq("codigo", codigo);

    setAguardando(false);

    if (resultadoAluno.error)
    {
      alert("As notas foram excluídas, mas não foi possível excluir o aluno: " + resultadoAluno.error.message);
      return;
    }

    alert("Aluno excluído com sucesso!");
    navigate("/consulta");
  }
  return (
    <div>
      <h1>Exclusão de Aluno</h1>

      <div className="conteudo">

        <p>
          Deseja realmente excluir o aluno abaixo? As notas dele também serão excluídas.
        </p>

        <p>
          <b>Nome:</b> {aluno.nome} <br />
          <b>Cidade:</b> {aluno.cidade} <br />
          <b>Estado:</b> {aluno.estado} <br />
        </p>

        <p>
              <input type="button"
                     value={aguardando ? "Aguarde..." : "Excluir"}
                     onClick={excluir}
                     disabled={aguardando}/>
            </p>

        <p>
          <Link to="/consulta">Cancelar</Link>
        </p>
      </div>
    </div>
  )
}