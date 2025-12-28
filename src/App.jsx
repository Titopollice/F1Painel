// src/App.jsx
import { useState, useEffect } from "react";
import {
  getDrivers,
  getDriverBio,
  getDriverStats,
  getDriverResults,
} from "./api";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

// --- COMPONENTE DE BACKGROUND AMBIENTAL (ENGINEERING MODE) ---
// Este componente cria as camadas de textura, grid e luz dinâmica.
const DashboardBackground = ({ teamColor = "dc2626" }) => (
  <div className="fixed inset-0 -z-50 bg-[#09090b] overflow-hidden select-none pointer-events-none">
    {/* 1. Luz Ambiental Dinâmica (Glow que muda com a cor da equipe) */}
    <div
      className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[600px] blur-[150px] opacity-30 transition-colors duration-1000 will-change-[background-color]"
      style={{ backgroundColor: `#${teamColor}` }}
    />

    {/* 2. Padrão de Grade Técnica (Grid) com máscara radial para suavizar as bordas */}
    <div
      className="absolute inset-0 opacity-[0.05]"
      style={{
        backgroundImage: `linear-gradient(to right, #ffffff 1px, transparent 1px),
                          linear-gradient(to bottom, #ffffff 1px, transparent 1px)`,
        backgroundSize: "40px 40px",
        // Cria um efeito onde o grid desaparece nas bordas da tela
        maskImage:
          "radial-gradient(ellipse at center, black 30%, transparent 100%)",
        WebkitMaskImage:
          "radial-gradient(ellipse at center, black 30%, transparent 100%)",
      }}
    />

    {/* 3. Vinheta (Escurece os cantos para focar no centro) */}
    <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,transparent_0%,rgba(0,0,0,0.8)_100%)]" />

    {/* 4. Efeito "Scanline" (Linhas de monitor antigo/transmissão) */}
    <div
      className="absolute inset-0 bg-[linear-gradient(to_bottom,transparent_50%,rgba(0,0,0,0.3)_51%)] bg-[length:100%_3px]"
      style={{ mixBlendMode: "overlay" }}
    />
  </div>
);

function App() {
  const [drivers, setDrivers] = useState([]);
  const [selectedDriver, setSelectedDriver] = useState(null);
  const [extraInfo, setExtraInfo] = useState(null);
  const [stats, setStats] = useState([]);
  const [loading, setLoading] = useState(false);

  // Define a cor tema baseada no piloto selecionado ou usa o vermelho padrão F1
  const themeColor = selectedDriver?.team_colour || "dc2626";

  useEffect(() => {
    getDrivers().then(setDrivers);
  }, []);

  const handleOpenDetails = async (driver) => {
    setLoading(true);
    try {
      const [bioRes, statsRes, resultsRes] = await Promise.allSettled([
        getDriverBio(`${driver.first_name} ${driver.last_name}`),
        getDriverStats(),
        getDriverResults(driver.last_name),
      ]);

      setExtraInfo({
        bio:
          bioRes.status === "fulfilled"
            ? bioRes.value.extract
            : "Bio indisponível.",
        pontos:
          resultsRes.status === "fulfilled" ? resultsRes.value.pontos : "?",
        posicao:
          resultsRes.status === "fulfilled" ? resultsRes.value.posicao : "?",
        vitorias:
          resultsRes.status === "fulfilled" ? resultsRes.value.vitorias : "?",
      });

      setStats(statsRes.status === "fulfilled" ? statsRes.value : []);
      setSelectedDriver(driver);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleBackToList = () => {
    setSelectedDriver(null);
    setExtraInfo(null);
  };

  return (
    // Adicionamos 'relative' para que o conteúdo fique sobre o background fixo
    <div className="min-h-screen text-white font-sans relative selection:bg-red-500/30">
      {/* Inserção do Novo Background */}
      <DashboardBackground teamColor={themeColor} />

      {/* Wrapper do conteúdo principal com z-index para ficar acima do fundo */}
      <div className="relative z-10">
        {/* HEADER ESTILO TRANSMISSÃO */}
        <header className="max-w-7xl mx-auto px-6 py-8 mb-4 flex justify-between items-end border-b border-white/10 backdrop-blur-sm">
          <div>
            <h1 className="text-6xl font-black italic tracking-tighter uppercase leading-none drop-shadow-lg">
              F1
              <span
                style={{ color: `#${themeColor}` }}
                className="transition-colors duration-1000"
              >
                .
              </span>
              Painel
            </h1>
            <p className="text-zinc-400 font-bold text-[10px] mt-3 uppercase tracking-[0.4em] flex items-center gap-2">
              {loading ? (
                <>
                  <span className="w-2 h-2 rounded-full bg-yellow-500 animate-ping" />
                  Sincronizando Dados...
                </>
              ) : (
                <>
                  <span className="w-2 h-2 rounded-full bg-red-600 animate-pulse shadow-[0_0_10px_#dc2626]" />
                  Telemetria Ao Vivo | Temporada 2024
                </>
              )}
            </p>
          </div>
          {/* Relógio decorativo de pista */}
          <div className="hidden md:block text-right opacity-60">
            <p className="text-[9px] font-black uppercase tracking-widest mb-1">
              Track Time
            </p>
            <p className="font-mono text-xl tracking-wider">
              14:32:05 <span className="text-xs">GMT-3</span>
            </p>
          </div>
        </header>

        <main className="max-w-7xl mx-auto p-6">
          {!selectedDriver ? (
            // --- VIEW: GRID DE PILOTOS ---
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-in fade-in duration-500">
              {drivers.map((driver) => (
                <div
                  key={driver.driver_number}
                  onClick={() => handleOpenDetails(driver)}
                  // Aplicando Glassmorphism e bordas técnicas nos cards
                  className="group relative bg-zinc-900/40 backdrop-blur-md rounded-[24px] p-8 border border-white/10 hover:border-red-500/50 transition-all duration-300 cursor-pointer overflow-hidden hover:-translate-y-1 hover:shadow-[0_10px_30px_-10px_rgba(220,38,38,0.2)]"
                >
                  {/* Efeito de brilho lateral no hover */}
                  <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-transparent via-red-600 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

                  <div className="w-24 h-24 mx-auto mb-6 overflow-hidden rounded-2xl bg-zinc-800/50 border border-white/10 group-hover:scale-105 transition-transform duration-300">
                    <img
                      src={driver.headshot_url}
                      className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500"
                      alt={`Capacete de ${driver.last_name}`}
                    />
                  </div>
                  <div className="text-center relative z-10">
                    <h3 className="text-3xl font-black uppercase italic tracking-tight group-hover:text-red-500 transition-colors">
                      {driver.last_name}
                    </h3>
                    <div className="flex items-center justify-center gap-3 mt-2">
                      <div
                        className="h-3 w-3 rounded-full shadow-[0_0_10px_inset]"
                        style={{
                          backgroundColor: `#${driver.team_colour}`,
                          boxShadow: `0 0 8px #${driver.team_colour}`,
                        }}
                      ></div>
                      <p className="text-zinc-400 text-xs font-bold uppercase tracking-widest">
                        {driver.team_name}
                      </p>
                    </div>
                    <p className="mt-4 text-[10px] text-zinc-600 font-mono uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">
                      Clique para análise
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            // --- VIEW: DETALHES DO PILOTO ---
            // Usando bg-zinc-900/80 e backdrop-blur para o efeito de vidro
            <div className="animate-in fade-in slide-in-from-bottom-8 duration-500">
              <button
                onClick={handleBackToList}
                className="mb-8 flex items-center gap-2 text-zinc-400 hover:text-white transition-colors group py-2 px-4 rounded-lg hover:bg-white/5"
              >
                <span className="text-lg group-hover:-translate-x-1 transition-transform">
                  ←
                </span>
                <span className="font-black text-xs tracking-[0.2em] uppercase">
                  Retornar ao Grid
                </span>
              </button>

              {extraInfo && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  <div className="lg:col-span-2 space-y-6">
                    {/* Header do Piloto com Glassmorphism */}
                    <header className="relative overflow-hidden bg-zinc-900/60 backdrop-blur-xl p-8 rounded-[32px] border border-white/10 flex flex-col md:flex-row items-center gap-8">
                      {/* Brilho de fundo baseado na cor da equipe */}
                      <div
                        className="absolute -top-20 -left-20 w-64 h-64 blur-[100px] opacity-30 mix-blend-screen pointer-events-none"
                        style={{
                          backgroundColor: `#${selectedDriver.team_colour}`,
                        }}
                      />

                      <img
                        src={selectedDriver.headshot_url}
                        className="relative z-10 w-40 h-40 rounded-2xl border-[3px] border-white/10 object-cover bg-zinc-800/50 shadow-2xl"
                        alt=""
                      />
                      <div className="relative z-10 text-center md:text-left">
                        <div className="inline-flex items-center gap-2 bg-black/30 border border-white/10 px-3 py-1.5 rounded-full mb-2">
                          <span className="block w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                          <span className="text-[9px] font-black uppercase tracking-widest text-zinc-300">
                            Status: Ativo na Pista
                          </span>
                        </div>
                        <h2 className="text-6xl font-black italic uppercase tracking-tighter leading-none drop-shadow-lg">
                          {selectedDriver.full_name}
                        </h2>
                        <div className="flex items-center justify-center md:justify-start gap-3 mt-2">
                          <span
                            className="text-3xl font-bold"
                            style={{ color: `#${selectedDriver.team_colour}` }}
                          >
                            #{}
                          </span>
                          <p
                            className="text-2xl font-bold uppercase tracking-tight"
                            style={{
                              color: `#${selectedDriver.team_colour}`,
                              textShadow: `0 0 20px #${selectedDriver.team_colour}66`,
                            }}
                          >
                            {selectedDriver.team_name}
                          </p>
                        </div>
                      </div>
                    </header>

                    {/* Cards de Estatísticas (Jolpica) */}
                    <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      {/* Card Posição */}
                      <div className="bg-zinc-900/40 backdrop-blur-lg p-6 rounded-[24px] border border-white/5 relative overflow-hidden group hover:border-white/20 transition-colors">
                        <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                        <p className="text-zinc-500 text-[9px] font-black uppercase tracking-widest mb-2">
                          Posição no Campeonato
                        </p>
                        <p className="text-5xl font-black italic text-white flex items-baseline gap-2">
                          {extraInfo.posicao}º{" "}
                          <span className="text-sm text-zinc-600 not-italic font-bold">
                            / 20
                          </span>
                        </p>
                      </div>

                      {/* Card Pontos */}
                      <div
                        className="bg-zinc-900/40 backdrop-blur-lg p-6 rounded-[24px] border border-white/5 relative overflow-hidden group hover:border-white/20 transition-colors"
                        style={{
                          borderBottom: `4px solid #${selectedDriver.team_colour}`,
                        }}
                      >
                        <p className="text-zinc-500 text-[9px] font-black uppercase tracking-widest mb-2">
                          Pontos Totais
                        </p>
                        <p
                          className="text-5xl font-black italic"
                          style={{ color: `#${selectedDriver.team_colour}` }}
                        >
                          {extraInfo.pontos}
                        </p>
                      </div>

                      {/* Card Vitórias */}
                      <div className="bg-zinc-900/40 backdrop-blur-lg p-6 rounded-[24px] border border-white/5 relative overflow-hidden group hover:border-red-500/30 transition-colors">
                        <div className="absolute -right-6 -bottom-6 text-red-600/10 text-8xl font-black italic z-0">
                          W
                        </div>
                        <p className="text-zinc-500 text-[9px] font-black uppercase tracking-widest mb-2 relative z-10">
                          Vitórias na Carreira
                        </p>
                        <p className="text-5xl font-black italic text-white relative z-10">
                          {extraInfo.vitorias}
                        </p>
                      </div>
                    </section>

                    {/* Gráfico de Telemetria */}
                    <section className="bg-zinc-900/60 backdrop-blur-xl p-8 rounded-[32px] border border-white/10 h-96 relative overflow-hidden">
                      <div className="flex items-center justify-between mb-8">
                        <h3 className="text-xs font-black text-zinc-400 uppercase tracking-[0.2em] flex items-center gap-2">
                          <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
                          Telemetria de Volta (Simulada)
                        </h3>
                        <span className="text-[9px] font-mono text-zinc-600 uppercase border border-zinc-700 px-2 py-1 rounded">
                          Live Data Feed
                        </span>
                      </div>

                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={stats}>
                          {/* Grid mais sutil */}
                          <CartesianGrid
                            strokeDasharray="2 4"
                            vertical={false}
                            stroke="rgba(255,255,255,0.05)"
                          />
                          <XAxis
                            dataKey="volta"
                            tick={{
                              fill: "#71717a",
                              fontSize: 10,
                              fontWeight: 700,
                            }}
                            axisLine={false}
                            tickLine={false}
                          />
                          <YAxis hide domain={["dataMin - 2", "dataMax + 2"]} />
                          <Tooltip
                            cursor={{
                              stroke: "rgba(255,255,255,0.1)",
                              strokeWidth: 1,
                            }}
                            contentStyle={{
                              backgroundColor: "#09090b",
                              border: "1px solid rgba(255,255,255,0.1)",
                              borderRadius: "8px",
                              boxShadow: "0 4px 20px rgba(0,0,0,0.5)",
                            }}
                            itemStyle={{
                              color: `#${selectedDriver.team_colour}`,
                              fontWeight: "bold",
                              fontStyle: "italic",
                            }}
                            labelStyle={{
                              color: "#71717a",
                              fontSize: "10px",
                              fontWeight: 900,
                              textTransform: "uppercase",
                              letterSpacing: "0.1em",
                            }}
                          />
                          {/* Linha com brilho (drop-shadow filter) */}
                          <Line
                            type="monotone"
                            dataKey="tempo"
                            stroke={`#${selectedDriver.team_colour}`}
                            strokeWidth={4}
                            dot={false}
                            activeDot={{
                              r: 6,
                              fill: "#fff",
                              stroke: `#${selectedDriver.team_colour}`,
                              strokeWidth: 3,
                            }}
                            style={{
                              filter: `drop-shadow(0 0 10px #${selectedDriver.team_colour}80)`,
                            }}
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </section>
                  </div>

                  {/* Sidebar Lateral */}
                  <aside className="space-y-6">
                    {/* Card do Acrônimo */}
                    <div className="bg-zinc-900/60 backdrop-blur-xl p-8 rounded-[32px] border border-white/10 text-center relative overflow-hidden">
                      {/* Efeito de "scan" passando */}
                      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-white/5 to-transparent -translate-y-full animate-[scan_4s_ease-in-out_infinite] pointer-events-none" />

                      <p className="text-zinc-500 text-[9px] font-black uppercase tracking-widest mb-4">
                        Código do Piloto
                      </p>
                      <p
                        className="text-8xl font-black italic uppercase text-white leading-none tracking-tighter"
                        style={{ textShadow: "0 4px 24px rgba(0,0,0,0.5)" }}
                      >
                        {selectedDriver.name_acronym}
                      </p>
                      <div className="mt-6 flex justify-center">
                        <span className="px-4 py-1 rounded-full bg-white/5 text-[10px] font-black uppercase tracking-widest border border-white/10">
                          {selectedDriver.country_code}
                        </span>
                      </div>
                    </div>

                    {/* Bio Wikipedia */}
                    <section className="bg-zinc-900/40 backdrop-blur-lg p-8 rounded-[32px] border border-white/10">
                      <h3 className="text-[9px] font-black text-zinc-500 uppercase tracking-[0.2em] mb-4 border-b border-white/5 pb-4">
                        Arquivo Biográfico
                      </h3>
                      <div className="max-h-64 overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-zinc-700 scrollbar-track-transparent">
                        <p className="text-zinc-400 leading-relaxed italic text-sm font-medium">
                          "{extraInfo.bio}"
                        </p>
                      </div>
                    </section>

                    {/* Botão de Ação */}
                    <button className="w-full py-4 bg-gradient-to-r from-red-600 to-red-500 hover:from-red-500 hover:to-red-600 rounded-2xl font-black text-xs tracking-[0.2em] uppercase transition-all transform hover:scale-[1.02] hover:shadow-[0_0_20px_rgba(220,38,38,0.4)] active:scale-95 flex items-center justify-center gap-2 relative overflow-hidden group">
                      <span className="relative z-10">
                        Exportar Telemetria PDF
                      </span>
                      {/* Brilho no botão */}
                      <div className="absolute inset-0 h-full w-full bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:animate-[shimmer_1s_infinite]" />
                    </button>
                  </aside>
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
