const F1_URL = "https://api.openf1.org/v1";
const WIKI_URL = "https://pt.wikipedia.org/api/rest_v1/page/summary";
const JOLPICA_URL = "https://api.jolpica.net/ergast/f1";

// Otimizado com Map para melhor performance
export const getDrivers = async () => {
  const response = await fetch(`${F1_URL}/drivers?session_key=latest`);
  const data = await response.json();

  // Usamos um Map para garantir unicidade pelo driver_number de forma eficiente
  const uniqueDrivers = new Map();
  data.forEach((driver) => {
    if (!uniqueDrivers.has(driver.driver_number)) {
      uniqueDrivers.set(driver.driver_number, driver);
    }
  });

  return Array.from(uniqueDrivers.values());
};

export const getDriverBio = async (fullName) => {
  const formattedName = encodeURIComponent(fullName.replace(/\s+/g, "_"));
  try {
    const response = await fetch(`${WIKI_URL}/${formattedName}`);
    if (!response.ok) throw new Error();
    return await response.json();
  } catch {
    return { extract: "Informação biográfica indisponível no momento." };
  }
};

export const getDriverResults = async (lastName) => {
  try {
    const driverId = lastName
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/\s+/g, "_");

    // Mudamos para 'current' para pegar sempre a temporada atual, ou mantemos 2024 se desejar
    const response = await fetch(
      `${JOLPICA_URL}/current/drivers/${driverId}/driverStandings.json`
    );

    const data = await response.json();
    const standingsTable = data.MRData.StandingsTable.StandingsLists[0];

    if (standingsTable && standingsTable.DriverStandings.length > 0) {
      const info = standingsTable.DriverStandings[0];
      return {
        pontos: info.points,
        posicao: info.position,
        vitorias: info.wins,
      };
    }

    return { pontos: "0", posicao: "N/A", vitorias: "0" };
  } catch (err) {
    console.error("Erro na API Jolpica:", err);
    return { pontos: "N/A", posicao: "N/A", vitorias: "N/A" };
  }
};

export const getDriverStats = async () => {
  // Simulação de dados de telemetria
  return [
    { volta: "V1", tempo: 91.5 },
    { volta: "V2", tempo: 90.8 },
    { volta: "V3", tempo: 90.2 },
    { volta: "V4", tempo: 91.1 },
    { volta: "V5", tempo: 89.9 },
    { volta: "V6", tempo: 90.4 },
  ];
};
