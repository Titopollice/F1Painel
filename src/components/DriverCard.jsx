export default function DriverCard({ driver, onClick }) {
  return (
    <div
      onClick={onClick}
      className="group relative bg-zinc-900 rounded-3xl p-6 border border-zinc-800 hover:border-red-600 transition-all duration-300 cursor-pointer overflow-hidden"
    >
      {/* Efeito de cor da equipe no fundo ao dar hover */}
      <div
        className="absolute top-0 right-0 w-32 h-32 -mr-16 -mt-16 rounded-full blur-3xl opacity-0 group-hover:opacity-20 transition-opacity"
        style={{ backgroundColor: `#${driver.team_colour}` }}
      />

      <div className="relative z-10">
        <div className="w-20 h-20 mb-4 overflow-hidden rounded-2xl bg-zinc-800 border border-zinc-700">
          <img
            src={driver.headshot_url}
            alt={driver.last_name}
            className="w-full h-full object-cover"
          />
        </div>

        <p className="text-zinc-500 text-[10px] font-black uppercase tracking-widest mb-1">
          {driver.team_name}
        </p>
        <h3 className="text-2xl font-black uppercase italic group-hover:text-red-500 transition-colors">
          {driver.last_name}
        </h3>

        <div
          className="mt-4 h-1 w-8 rounded-full transition-all group-hover:w-16"
          style={{ backgroundColor: `#${driver.team_colour}` }}
        />
      </div>
    </div>
  );
}
