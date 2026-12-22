import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { Lead, Meta } from '../src/components/Frame';
import { levels } from '../src/lib/school';
import { CLASSROOM, isPages } from '../src/lib/student';

export default function Certificate() {
  const id = useRouter().query.id,
    [data, set] = useState<{ name: string; level: number; issued: string } | null>(null),
    [msg, setMsg] = useState('');
  useEffect(() => {
    if (typeof id !== 'string' || !id) return;
    setMsg('Procurando o certificado…');
    const link =
      (isPages() ? CLASSROOM : '') + '/api/school/?op=certificate-view&id=' + encodeURIComponent(id);
    fetch(link)
      .then(async (r) => {
        const j = await r.json();
        if (!r.ok) throw Error(j.message);
        set(j);
      })
      .catch((e) => setMsg(e.message));
  }, [id]);
  return (
    <>
      <Meta title="Certificado" />
      <Lead
        title="Certificado"
        text={
          data
            ? undefined
            : 'Resolva os exercícios de um nível e passe na avaliação. O certificado aparece em Meu céu, na aba Conquistas.'
        }
      />
      <div className="wrap reading block">
        {data ? (
          <>
            <h2>{data.name}</h2>
            <p>
              Concluiu os exercícios e foi aprovado na avaliação do nível {data.level},{' '}
              {levels[data.level - 1]?.name}.
            </p>
            <p>
              Emitido em {new Date(data.issued).toLocaleDateString('pt-BR')} · {id}
            </p>
            <button className="btn dark" onClick={() => window.print()}>
              Imprimir certificado
            </button>
          </>
        ) : (
          <>
            <div className="row-actions">
              <a className="btn dark" href="/trilhas/">
                Escolher um nível
              </a>
              <a className="btn ghost" href="/painel/">
                Ver meu progresso
              </a>
            </div>
            <h2>Conferir um certificado</h2>
            <form className="nx-check" action="/certificado/">
              <label>
                Código do certificado
                <input className="field" name="id" required autoComplete="off" />
              </label>
              <button className="btn dark">Conferir</button>
            </form>
            <p role="status">{msg}</p>
          </>
        )}
      </div>
    </>
  );
}
