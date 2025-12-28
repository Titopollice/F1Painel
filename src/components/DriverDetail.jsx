import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

export default function DriverDetail({ driver, extraInfo, stats, onBack }) {
  if (!driver || !extraInfo) return null;

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* BOTÃO VOLTAR */}
      <button
        onClick={onBack}
        className="group mb-8 flex items-center gap-2 text-zinc-500 hover:text-white transition-colors"
      >
        <span className="text-xl group-hover:-translate-x-1 transition-transform">
          ←
        </span>
        <span className="font-black text-xs tracking-widest uppercase">
          Voltar ao Grid
        </span>
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* COLUNA PRINCIPAL (ESQUERDA) */}
        <div className="lg:col-span-2 space-y-6">
          {/* HEADER DO PILOTO */}
          <header className="relative overflow-hidden bg-zinc-900 p-8 rounded-[40px] border border-zinc-800 shadow-2xl flex flex-col md:flex-row items-center gap-8">
            <div
              className="absolute inset-0 opacity-10"
              style={{
                background: `linear-gradient(45deg, #${driver.team_colour}, transparent)`,
              }}
            />

            <img
              src={driver.headshot_url}
              className="relative z-10 w-40 h-40 rounded-3xl border-4 border-zinc-800 object-cover bg-zinc-800"
              alt={driver.full_name}
            />

            <div className="relative z-10 text-center md:text-left">
              <span className="bg-red-600 text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-tighter">
                Ranking: {extraInfo.posicao}º Lugar
              </span>
              <h2 className="text-6xl font-black italic uppercase tracking-tighter mt-2 leading-none">
                {driver.full_name}
              </h2>
              <p
                className="text-2xl font-bold uppercase mt-1"
                style={{ color: `#${driver.team_colour}` }}
              >
                {driver.team_name}
              </p>
            </div>
          </header>

          {/* GRID DE CARDS DE STATUS */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <StatCard
              label="Pontos na Temporada"
              value={extraInfo.pontos}
              color={driver.team_colour}
            />
            <StatCard
              label="Vitórias Totais"
              value={extraInfo.vitorias}
              color="dc2626"
              isSpecial
            />
          </div>

          {/* BIOGRAFIA WIKIPEDIA */}
          <section className="bg-zinc-900/50 p-8 rounded-[40px] border border-zinc-800">
            <h3 className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.2em] mb-4">
              Bio / Perfil do Piloto
            </h3>
            <p className="text-zinc-400 leading-relaxed italic text-lg">
              "{extraInfo.bio}"
            </p>
          </section>

          {/* GRÁFICO DE TELEMETRIA */}
          <section className="bg-zinc-900 p-8 rounded-[40px] border border-zinc-800 h-96">
            <h3 className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.2em] mb-8 text-center">
              Desempenho de Voltas (Telemetria Simulada)
            </h3>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={stats}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#27272a"
                />
                <XAxis
                  dataKey="volta"
                  tick={{ fill: "#71717a", fontSize: 12 }}
                  axisLine={false}
                />
                <YAxis hide domain={["dataMin - 1", "dataMax + 1"]} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#09090b",
                    border: "1px solid #27272a",
                    borderRadius: "12px",
                  }}
                  itemStyle={{
                    color: `#${driver.team_colour}`,
                    fontWeight: "bold",
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="tempo"
                  stroke={`#${driver.team_colour}`}
                  strokeWidth={5}
                  dot={{
                    r: 6,
                    fill: `#${driver.team_colour}`,
                    strokeWidth: 2,
                    stroke: "#000",
                  }}
                  activeDot={{ r: 8 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </section>
        </div>

        {/* SIDEBAR (DIREITA) */}
        <aside className="space-y-6">
          <div className="bg-zinc-900 p-8 rounded-[40px] border border-zinc-800 text-center">
            <p className="text-zinc-500 text-[10px] font-black uppercase tracking-widest mb-2">
              Acrônimo Oficial
            </p>
            <p className="text-8xl font-black italic uppercase text-white leading-none">
              {driver.name_acronym}
            </p>
          </div>

          <div className="bg-zinc-900 p-8 rounded-[40px] border border-zinc-800 space-y-6">
            <DetailItem label="Nacionalidade" value={driver.country_code} />
            <DetailItem
              label="Número do Carro"
              value={`#${driver.driver_number}`}
            />

            <button className="w-full py-5 bg-white hover:bg-zinc-200 text-black rounded-3xl font-black text-xs tracking-widest transition-all transform hover:scale-[1.02] active:scale-95">
              EXPORTAR RELATÓRIO PDF
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}

// SUB-COMPONENTES PARA ORGANIZAÇÃO (CLEAN CODE)
function StatCard({ label, value, color, isSpecial }) {
  return (
    <div
      className={`bg-zinc-900 p-8 rounded-[35px] border border-zinc-800 ${
        isSpecial ? "border-l-4 border-l-red-600" : ""
      }`}
    >
      <p className="text-zinc-500 text-[10px] font-black uppercase mb-1">
        {label}
      </p>
      <p
        className="text-5xl font-black italic"
        style={{ color: isSpecial ? "#fff" : `#${color}` }}
      >
        {value}
      </p>
    </div>
  );
}

function DetailItem({ label, value }) {
  return (
    <div className="border-b border-zinc-800 pb-4 last:border-0">
      <p className="text-[10px] text-zinc-500 uppercase font-black mb-1">
        {label}
      </p>
      <p className="font-bold text-2xl uppercase italic">{value}</p>
    </div>
  );
}
