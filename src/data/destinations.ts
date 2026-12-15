/**
 * Base curada de destinos para el motor de ideas local (funciona sin conexión ni API key).
 * Costes orientativos en euros por persona, calculados para el modo Equilibrado y saliendo de España;
 * el motor los escala para Low-Cost y High-Cost.
 */
export type Interest = 'beach' | 'culture' | 'party' | 'nature' | 'food' | 'adventure' | 'snow' | 'city'

export const INTERESTS: Interest[] = ['beach', 'culture', 'party', 'nature', 'food', 'adventure', 'snow', 'city']

/** Texto en los dos idiomas de la interfaz. */
export type L10n = { es: string; en: string }

export interface Destination {
  id: string
  city: string
  country: L10n
  flag: string
  tags: Interest[]
  /** Gasto diario en destino (alojamiento + comida + transporte local + ocio), modo Equilibrado. */
  daily: number
  /** Ida y vuelta desde España, modo Equilibrado. */
  travel: number
  /** Meses recomendados (1-12). */
  months: number[]
  ideas: L10n[]
}

const D = (
  id: string, city: string, es: string, en: string, flag: string, tags: Interest[], daily: number, travel: number,
  months: number[], ideas: Array<[string, string]>,
): Destination => ({ id, city, country: { es, en }, flag, tags, daily, travel, months, ideas: ideas.map(([e, n]) => ({ es: e, en: n })) })

const SPRING_AUTUMN = [3, 4, 5, 6, 9, 10]
const SUMMER = [5, 6, 7, 8, 9]
const ALL_YEAR = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]

export const DESTINATIONS: Destination[] = [
  D('lisbon', 'Lisboa', 'Portugal', 'Portugal', '🇵🇹', ['city', 'culture', 'food', 'party'], 70, 120, SPRING_AUTUMN, [
    ['Atardecer en el Miradouro de Santa Catarina', 'Sunset at Miradouro de Santa Catarina'],
    ['Tranvía 28 por Alfama y pastéis de Belém', 'Tram 28 through Alfama and Belém custard tarts'],
    ['Excursión de un día a Sintra', 'Day trip to Sintra'],
  ]),
  D('porto', 'Oporto', 'Portugal', 'Portugal', '🇵🇹', ['city', 'food', 'culture'], 60, 110, SPRING_AUTUMN, [
    ['Cata en las bodegas de Vila Nova de Gaia', 'Port wine tasting in Vila Nova de Gaia'],
    ['Paseo por la Ribeira y el puente Dom Luís I', 'Stroll the Ribeira and Dom Luís I bridge'],
    ['Francesinha en una tasca local', 'Francesinha at a local tasca'],
  ]),
  D('rome', 'Roma', 'Italia', 'Italy', '🇮🇹', ['culture', 'food', 'city'], 85, 150, SPRING_AUTUMN, [
    ['Coliseo y Foro Romano a primera hora', 'Colosseum and Roman Forum early in the morning'],
    ['Trastevere de noche con pizza al taglio', 'Trastevere at night with pizza al taglio'],
    ['Museos Vaticanos el último domingo (gratis)', 'Vatican Museums on the last Sunday (free)'],
  ]),
  D('amsterdam', 'Ámsterdam', 'Países Bajos', 'Netherlands', '🇳🇱', ['city', 'culture', 'party'], 110, 160, [4, 5, 6, 7, 8, 9], [
    ['Ruta en bici por los canales', 'Bike ride along the canals'],
    ['Museo Van Gogh y el Rijksmuseum', 'Van Gogh Museum and Rijksmuseum'],
    ['Mercado de Albert Cuyp', 'Albert Cuyp market'],
  ]),
  D('budapest', 'Budapest', 'Hungría', 'Hungary', '🇭🇺', ['party', 'culture', 'city'], 55, 170, ALL_YEAR, [
    ['Baños termales Széchenyi', 'Széchenyi thermal baths'],
    ['Ruin bars del barrio judío', 'Ruin bars in the Jewish Quarter'],
    ['Crucero nocturno por el Danubio', 'Night cruise on the Danube'],
  ]),
  D('prague', 'Praga', 'Chequia', 'Czechia', '🇨🇿', ['culture', 'city', 'party'], 60, 170, ALL_YEAR, [
    ['Puente de Carlos al amanecer', 'Charles Bridge at sunrise'],
    ['Castillo de Praga y Callejón del Oro', 'Prague Castle and Golden Lane'],
    ['Cervecerías tradicionales en Malá Strana', 'Traditional beer halls in Malá Strana'],
  ]),
  D('krakow', 'Cracovia', 'Polonia', 'Poland', '🇵🇱', ['culture', 'party', 'city'], 45, 160, ALL_YEAR, [
    ['Plaza del Mercado y la Basílica de Santa María', 'Main Market Square and St. Mary\'s Basilica'],
    ['Minas de sal de Wieliczka', 'Wieliczka salt mine'],
    ['Pierogi y vodka en Kazimierz', 'Pierogi and vodka in Kazimierz'],
  ]),
  D('berlin', 'Berlín', 'Alemania', 'Germany', '🇩🇪', ['party', 'culture', 'city'], 90, 160, [4, 5, 6, 7, 8, 9, 12], [
    ['East Side Gallery en bici', 'East Side Gallery by bike'],
    ['Domingo de mercadillo en Mauerpark', 'Sunday flea market at Mauerpark'],
    ['Isla de los Museos', 'Museum Island'],
  ]),
  D('paris', 'París', 'Francia', 'France', '🇫🇷', ['culture', 'food', 'city'], 120, 150, SPRING_AUTUMN, [
    ['Picnic en el Campo de Marte frente a la Torre Eiffel', 'Picnic on the Champ de Mars facing the Eiffel Tower'],
    ['Montmartre y el Sacré-Cœur', 'Montmartre and Sacré-Cœur'],
    ['Louvre los viernes por la tarde', 'The Louvre on Friday evenings'],
  ]),
  D('london', 'Londres', 'Reino Unido', 'United Kingdom', '🇬🇧', ['city', 'culture', 'party'], 140, 140, ALL_YEAR, [
    ['Museos gratis: British Museum y Tate Modern', 'Free museums: British Museum and Tate Modern'],
    ['Camden Market y Notting Hill', 'Camden Market and Notting Hill'],
    ['Musical en el West End', 'A West End musical'],
  ]),
  D('dublin', 'Dublín', 'Irlanda', 'Ireland', '🇮🇪', ['party', 'nature', 'city'], 115, 130, [5, 6, 7, 8, 9], [
    ['Pubs con música en directo en Temple Bar', 'Live music pubs in Temple Bar'],
    ['Acantilados de Moher en excursión', 'Cliffs of Moher day trip'],
    ['Paseo costero de Howth', 'Howth cliff walk'],
  ]),
  D('athens', 'Atenas + islas', 'Grecia', 'Greece', '🇬🇷', ['beach', 'culture', 'food'], 75, 190, SUMMER, [
    ['Acrópolis al abrir y cena en Plaka', 'Acropolis at opening time and dinner in Plaka'],
    ['Ferry a Egina o Hidra', 'Ferry to Aegina or Hydra'],
    ['Atardecer en el cabo Sunión', 'Sunset at Cape Sounion'],
  ]),
  D('naples', 'Nápoles y Amalfi', 'Italia', 'Italy', '🇮🇹', ['beach', 'food', 'culture'], 70, 150, SUMMER, [
    ['La pizza original en Da Michele', 'The original pizza at Da Michele'],
    ['Pompeya y el Vesubio', 'Pompeii and Mount Vesuvius'],
    ['Ruta en bus por la costa Amalfitana', 'Bus ride along the Amalfi Coast'],
  ]),
  D('croatia', 'Split y Hvar', 'Croacia', 'Croatia', '🇭🇷', ['beach', 'party', 'nature'], 80, 200, SUMMER, [
    ['Palacio de Diocleciano', 'Diocletian\'s Palace'],
    ['Barco a las islas Pakleni', 'Boat to the Pakleni islands'],
    ['Cascadas de Krka', 'Krka waterfalls'],
  ]),
  D('canary', 'Tenerife', 'España', 'Spain', '🇪🇸', ['beach', 'nature', 'adventure'], 65, 120, ALL_YEAR, [
    ['Subida al Teide y cielo estrellado', 'Mount Teide and stargazing'],
    ['Avistamiento de cetáceos en Los Gigantes', 'Whale watching at Los Gigantes'],
    ['Piscinas naturales y guachinches', 'Natural pools and guachinche taverns'],
  ]),
  D('morocco', 'Marrakech', 'Marruecos', 'Morocco', '🇲🇦', ['culture', 'adventure', 'food'], 45, 140, [3, 4, 5, 10, 11], [
    ['Plaza Jemaa el-Fna al anochecer', 'Jemaa el-Fna square at dusk'],
    ['Noche en el desierto de Agafay', 'A night in the Agafay desert'],
    ['Riad con hammam tradicional', 'Riad with a traditional hammam'],
  ]),
  D('iceland', 'Reikiavik', 'Islandia', 'Iceland', '🇮🇸', ['nature', 'adventure', 'snow'], 170, 280, [1, 2, 3, 6, 7, 8, 9, 10, 11], [
    ['Círculo Dorado en coche', 'Golden Circle road trip'],
    ['Auroras boreales en invierno', 'Northern lights in winter'],
    ['Laguna termal Sky Lagoon', 'Sky Lagoon geothermal spa'],
  ]),
  D('alps', 'Andorra / Pirineos', 'Andorra', 'Andorra', '🇦🇩', ['snow', 'nature', 'adventure'], 95, 70, [12, 1, 2, 3, 7, 8], [
    ['Esquí en Grandvalira', 'Skiing in Grandvalira'],
    ['Caldea, spa termal', 'Caldea thermal spa'],
    ['Rutas de senderismo de lagos en verano', 'Lake hiking trails in summer'],
  ]),
  D('nyc', 'Nueva York', 'Estados Unidos', 'United States', '🇺🇸', ['city', 'culture', 'food', 'party'], 190, 550, [4, 5, 6, 9, 10, 12], [
    ['Puente de Brooklyn al amanecer', 'Brooklyn Bridge at sunrise'],
    ['Central Park en bici y MET', 'Central Park by bike and the Met'],
    ['Ferry gratis a Staten Island', 'Free Staten Island ferry'],
  ]),
  D('bali', 'Bali', 'Indonesia', 'Indonesia', '🇮🇩', ['beach', 'nature', 'adventure', 'food'], 45, 850, [4, 5, 6, 7, 8, 9, 10], [
    ['Arrozales de Tegallalang', 'Tegallalang rice terraces'],
    ['Amanecer en el monte Batur', 'Sunrise trek on Mount Batur'],
    ['Surf en Canggu', 'Surfing in Canggu'],
  ]),
  D('tokyo', 'Tokio', 'Japón', 'Japan', '🇯🇵', ['city', 'culture', 'food'], 120, 900, [3, 4, 5, 10, 11], [
    ['Cruce de Shibuya y Shinjuku de noche', 'Shibuya crossing and Shinjuku at night'],
    ['Templo Senso-ji en Asakusa', 'Senso-ji temple in Asakusa'],
    ['Excursión a Nikko o Hakone', 'Day trip to Nikko or Hakone'],
  ]),
  D('mexico', 'Ciudad de México', 'México', 'Mexico', '🇲🇽', ['culture', 'food', 'city', 'party'], 60, 700, [10, 11, 12, 1, 2, 3, 4], [
    ['Tacos al pastor en la Roma-Condesa', 'Tacos al pastor in Roma-Condesa'],
    ['Pirámides de Teotihuacán en globo', 'Teotihuacan pyramids by hot-air balloon'],
    ['Trajineras de Xochimilco', 'Xochimilco trajinera boats'],
  ]),
]
