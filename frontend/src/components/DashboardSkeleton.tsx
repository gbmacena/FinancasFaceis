const LINHAS = ["w-2/5", "w-1/2", "w-1/3", "w-3/5", "w-2/5", "w-1/4"];

/** A folha com as linhas ainda por imprimir. */
export function DashboardSkeleton() {
  return (
    <>
      <div className="folha" role="status">
        <p className="margem largo pt-7 text-[clamp(1.75rem,7vw,2.75rem)]">
          Montando o extrato…
        </p>
        <div aria-hidden="true">
          <div className="margem grid gap-4 pt-8 pb-8">
            <div className="espera h-9 w-1/3 justify-self-end" />
            <div className="espera h-9 w-2/5 justify-self-end" />
            <div className="fechado py-4">
              <div className="espera ml-auto h-20 w-3/4" />
            </div>
          </div>
          <div className="picote" />
          <div className="pauta mt-17">
            {LINHAS.map((largura, i) => (
              <div key={i} className="margem flex h-14 items-center gap-5">
                <div className="espera h-5 w-7" />
                <div className={`espera h-5 ${largura}`} />
                <div className="espera ml-auto h-5 w-20" />
              </div>
            ))}
          </div>
        </div>
      </div>
      <div
        aria-hidden="true"
        className="hidden gap-7 pt-20 lg:grid lg:pr-[calc(var(--tira)+var(--margem))] xl:pr-0"
      >
        {LINHAS.map((largura, i) => (
          <div key={i} className={`espera h-2 !bg-mesa-2 ${largura}`} />
        ))}
      </div>
    </>
  );
}
