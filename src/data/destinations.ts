/**
 * Base curada de destinos (lista para elegir y motor de ideas sin conexión).
 * `daily` = gasto diario por persona en destino en modo Equilibrado (€); el vuelo se calcula
 * por distancia desde el aeropuerto de salida (ver lib/geo.ts).
 */
export type Interest = 'beach' | 'culture' | 'party' | 'nature' | 'food' | 'adventure' | 'snow' | 'city'
export const INTERESTS: Interest[] = ['beach', 'culture', 'party', 'nature', 'food', 'adventure', 'snow', 'city']

export type Region = 'spain' | 'europe' | 'world'
export const REGIONS: Region[] = ['spain', 'europe', 'world']

/** Texto en los dos idiomas de la interfaz. */
export type L10n = { es: string; en: string }

export interface Destination {
  id: string
  /** Nombre en español (el que se usa en las guías y como clave de fotos). */
  city: string
  /** Nombre en inglés. Para mostrarlo según el idioma, usar `cityName()`. */
  cityEn: string
  country: L10n
  flag: string
  region: Region
  tags: Interest[]
  daily: number
  lat: number
  lon: number
  /** Aeropuerto principal (IATA). */
  iata: string
  /** Meses recomendados (1-12). */
  months: number[]
  ideas: L10n[]
}

type Row = [
  id: string, city: string, es: string, en: string, flag: string, region: Region, tags: Interest[], daily: number,
  lat: number, lon: number, iata: string, months: number[], ideas: Array<[string, string]>,
]

const SPRING_AUTUMN = [3, 4, 5, 6, 9, 10]
const SUMMER = [5, 6, 7, 8, 9]
const WARM = [4, 5, 6, 7, 8, 9, 10]
const ALL = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]
const WINTER_SUN = [10, 11, 12, 1, 2, 3, 4]

const ROWS: Row[] = [
  // ——— España ———
  ['barcelona', 'Barcelona', 'España', 'Spain', '🇪🇸', 'spain', ['city', 'beach', 'party', 'culture'], 85, 41.39, 2.17, 'BCN', WARM, [
    ['Sagrada Família y paseo por el Born', 'Sagrada Família and a stroll through El Born'], ['Atardecer en los Bunkers del Carmel', 'Sunset at the Bunkers del Carmel'], ['Vermut y tapas en Gràcia', 'Vermouth and tapas in Gràcia']]],
  ['seville', 'Sevilla', 'España', 'Spain', '🇪🇸', 'spain', ['culture', 'food', 'party'], 65, 37.39, -5.98, 'SVQ', [3, 4, 5, 10, 11], [
    ['Plaza de España en barca', 'Rowing at Plaza de España'], ['Real Alcázar y Barrio de Santa Cruz', 'Real Alcázar and Santa Cruz quarter'], ['Tapeo y flamenco en Triana', 'Tapas and flamenco in Triana']]],
  ['granada', 'Granada', 'España', 'Spain', '🇪🇸', 'spain', ['culture', 'food', 'nature'], 55, 37.18, -3.6, 'GRX', [3, 4, 5, 10, 11, 12], [
    ['Alhambra al amanecer', 'The Alhambra at opening time'], ['Mirador de San Nicolás al atardecer', 'Sunset at Mirador de San Nicolás'], ['Tapas gratis con cada caña', 'Free tapas with every drink']]],
  ['valencia', 'Valencia', 'España', 'Spain', '🇪🇸', 'spain', ['beach', 'food', 'city'], 65, 39.47, -0.38, 'VLC', WARM, [
    ['Bici por el Jardín del Turia', 'Bike ride through the Turia Gardens'], ['Paella en la Malvarrosa', 'Paella at Malvarrosa beach'], ['Ciudad de las Artes y las Ciencias', 'City of Arts and Sciences']]],
  ['ibiza', 'Ibiza', 'España', 'Spain', '🇪🇸', 'spain', ['beach', 'party'], 110, 38.91, 1.43, 'IBZ', SUMMER, [
    ['Calas de Cala Comte y Cala Salada', 'Coves at Cala Comte and Cala Salada'], ['Atardecer en Sant Antoni', 'Sunset in Sant Antoni'], ['Dalt Vila y mercadillo de Las Dalias', 'Dalt Vila and Las Dalias market']]],
  ['mallorca', 'Mallorca', 'España', 'Spain', '🇪🇸', 'spain', ['beach', 'nature', 'adventure'], 90, 39.57, 2.65, 'PMI', SUMMER, [
    ['Caló des Moro y Es Trenc', 'Caló des Moro and Es Trenc beaches'], ['Sierra de Tramuntana en coche', 'Road trip through the Tramuntana'], ['Tren de Sóller', 'The Sóller train']]],
  ['sansebastian', 'San Sebastián', 'España', 'Spain', '🇪🇸', 'spain', ['food', 'beach', 'nature'], 95, 43.32, -1.98, 'EAS', SUMMER, [
    ['Ruta de pintxos por la Parte Vieja', 'Pintxos crawl in the Old Town'], ['Subida al Monte Igueldo', 'Ride up Monte Igueldo'], ['Surf en Zurriola', 'Surfing at Zurriola']]],
  ['tenerife', 'Tenerife', 'España', 'Spain', '🇪🇸', 'spain', ['beach', 'nature', 'adventure'], 65, 28.29, -16.63, 'TFS', ALL, [
    ['Subida al Teide y cielo estrellado', 'Mount Teide and stargazing'], ['Avistamiento de cetáceos en Los Gigantes', 'Whale watching at Los Gigantes'], ['Piscinas naturales y guachinches', 'Natural pools and guachinche taverns']]],
  // ——— Europa ———
  ['lisbon', 'Lisboa', 'Portugal', 'Portugal', '🇵🇹', 'europe', ['city', 'culture', 'food', 'party'], 70, 38.72, -9.14, 'LIS', SPRING_AUTUMN, [
    ['Atardecer en el Miradouro de Santa Catarina', 'Sunset at Miradouro de Santa Catarina'], ['Tranvía 28 por Alfama y pastéis de Belém', 'Tram 28 through Alfama and Belém custard tarts'], ['Excursión de un día a Sintra', 'Day trip to Sintra']]],
  ['porto', 'Oporto', 'Portugal', 'Portugal', '🇵🇹', 'europe', ['city', 'food', 'culture'], 60, 41.15, -8.61, 'OPO', SPRING_AUTUMN, [
    ['Bodegas de Vila Nova de Gaia', 'Port cellars in Vila Nova de Gaia'], ['Ribeira y puente Dom Luís I', 'Ribeira and Dom Luís I bridge'], ['Francesinha en una tasca', 'Francesinha at a local tasca']]],
  ['algarve', 'Algarve (Lagos)', 'Portugal', 'Portugal', '🇵🇹', 'europe', ['beach', 'nature', 'party'], 70, 37.1, -8.67, 'FAO', SUMMER, [
    ['Kayak a las grutas de Ponta da Piedade', 'Kayak to the Ponta da Piedade grottoes'], ['Cueva de Benagil', 'Benagil sea cave'], ['Ruta de los Siete Valles Colgantes', 'Seven Hanging Valleys trail']]],
  ['rome', 'Roma', 'Italia', 'Italy', '🇮🇹', 'europe', ['culture', 'food', 'city'], 85, 41.9, 12.5, 'FCO', SPRING_AUTUMN, [
    ['Coliseo y Foro Romano a primera hora', 'Colosseum and Roman Forum early in the morning'], ['Trastevere de noche con pizza al taglio', 'Trastevere at night with pizza al taglio'], ['Museos Vaticanos el último domingo (gratis)', 'Vatican Museums on the last Sunday (free)']]],
  ['florence', 'Florencia', 'Italia', 'Italy', '🇮🇹', 'europe', ['culture', 'food'], 90, 43.77, 11.26, 'FLR', SPRING_AUTUMN, [
    ['Duomo y Piazzale Michelangelo', 'The Duomo and Piazzale Michelangelo'], ['Galería Uffizi', 'Uffizi Gallery'], ['Excursión por la Toscana y Siena', 'Tuscany and Siena day trip']]],
  ['venice', 'Venecia', 'Italia', 'Italy', '🇮🇹', 'europe', ['culture', 'city'], 110, 45.44, 12.32, 'VCE', SPRING_AUTUMN, [
    ['Perderse por Cannaregio', 'Getting lost in Cannaregio'], ['Islas de Murano y Burano', 'Murano and Burano islands'], ['Cicchetti en un bacaro', 'Cicchetti at a bacaro']]],
  ['naples', 'Nápoles y Amalfi', 'Italia', 'Italy', '🇮🇹', 'europe', ['beach', 'food', 'culture'], 70, 40.85, 14.27, 'NAP', SUMMER, [
    ['La pizza original en Da Michele', 'The original pizza at Da Michele'], ['Pompeya y el Vesubio', 'Pompeii and Mount Vesuvius'], ['Bus por la costa Amalfitana', 'Bus ride along the Amalfi Coast']]],
  ['palermo', 'Sicilia (Palermo)', 'Italia', 'Italy', '🇮🇹', 'europe', ['beach', 'food', 'culture'], 65, 38.12, 13.36, 'PMO', WARM, [
    ['Mercado de Ballarò y arancini', 'Ballarò market and arancini'], ['Playa de Mondello', 'Mondello beach'], ['Cefalù en tren', 'Day trip to Cefalù by train']]],
  ['paris', 'París', 'Francia', 'France', '🇫🇷', 'europe', ['culture', 'food', 'city'], 120, 48.86, 2.35, 'CDG', SPRING_AUTUMN, [
    ['Picnic en el Campo de Marte', 'Picnic on the Champ de Mars'], ['Montmartre y el Sacré-Cœur', 'Montmartre and Sacré-Cœur'], ['Louvre los viernes por la tarde', 'The Louvre on Friday evenings']]],
  ['nice', 'Niza y Costa Azul', 'Francia', 'France', '🇫🇷', 'europe', ['beach', 'city'], 110, 43.7, 7.27, 'NCE', SUMMER, [
    ['Paseo de los Ingleses y Castle Hill', 'Promenade des Anglais and Castle Hill'], ['Tren a Mónaco', 'Train to Monaco'], ['Pueblo de Èze', 'The village of Èze']]],
  ['amsterdam', 'Ámsterdam', 'Países Bajos', 'Netherlands', '🇳🇱', 'europe', ['city', 'culture', 'party'], 110, 52.37, 4.9, 'AMS', [4, 5, 6, 7, 8, 9], [
    ['Ruta en bici por los canales', 'Bike ride along the canals'], ['Museo Van Gogh y Rijksmuseum', 'Van Gogh Museum and Rijksmuseum'], ['Mercado de Albert Cuyp', 'Albert Cuyp market']]],
  ['brussels', 'Bruselas y Brujas', 'Bélgica', 'Belgium', '🇧🇪', 'europe', ['food', 'culture', 'city'], 95, 50.85, 4.35, 'BRU', SPRING_AUTUMN, [
    ['Grand Place de noche', 'Grand Place at night'], ['Tren a Brujas', 'Train to Bruges'], ['Ruta de cervezas y gofres', 'Beer and waffle crawl']]],
  ['berlin', 'Berlín', 'Alemania', 'Germany', '🇩🇪', 'europe', ['party', 'culture', 'city'], 90, 52.52, 13.4, 'BER', [4, 5, 6, 7, 8, 9, 12], [
    ['East Side Gallery en bici', 'East Side Gallery by bike'], ['Mercadillo de Mauerpark', 'Mauerpark flea market'], ['Isla de los Museos', 'Museum Island']]],
  ['munich', 'Múnich', 'Alemania', 'Germany', '🇩🇪', 'europe', ['food', 'party', 'culture'], 100, 48.14, 11.58, 'MUC', [5, 6, 7, 9, 12], [
    ['Cervecería Augustiner y Englischer Garten', 'Augustiner beer hall and the English Garden'], ['Surf en el Eisbach', 'Surfers on the Eisbach'], ['Castillo de Neuschwanstein', 'Neuschwanstein Castle']]],
  ['prague', 'Praga', 'Chequia', 'Czechia', '🇨🇿', 'europe', ['culture', 'city', 'party'], 60, 50.08, 14.44, 'PRG', ALL, [
    ['Puente de Carlos al amanecer', 'Charles Bridge at sunrise'], ['Castillo y Callejón del Oro', 'Castle and Golden Lane'], ['Cervecerías de Malá Strana', 'Beer halls in Malá Strana']]],
  ['vienna', 'Viena', 'Austria', 'Austria', '🇦🇹', 'europe', ['culture', 'food', 'city'], 100, 48.21, 16.37, 'VIE', [4, 5, 6, 9, 10, 12], [
    ['Palacio de Schönbrunn', 'Schönbrunn Palace'], ['Café y tarta Sacher', 'Coffee and Sachertorte'], ['Noria del Prater', 'The Prater Ferris wheel']]],
  ['budapest', 'Budapest', 'Hungría', 'Hungary', '🇭🇺', 'europe', ['party', 'culture', 'city'], 55, 47.5, 19.04, 'BUD', ALL, [
    ['Baños termales Széchenyi', 'Széchenyi thermal baths'], ['Ruin bars del barrio judío', 'Ruin bars in the Jewish Quarter'], ['Crucero nocturno por el Danubio', 'Night cruise on the Danube']]],
  ['krakow', 'Cracovia', 'Polonia', 'Poland', '🇵🇱', 'europe', ['culture', 'party', 'city'], 45, 50.06, 19.94, 'KRK', ALL, [
    ['Plaza del Mercado', 'Main Market Square'], ['Minas de sal de Wieliczka', 'Wieliczka salt mine'], ['Pierogi en Kazimierz', 'Pierogi in Kazimierz']]],
  ['riga', 'Riga', 'Letonia', 'Latvia', '🇱🇻', 'europe', ['culture', 'party', 'city'], 55, 56.95, 24.11, 'RIX', [5, 6, 7, 8, 12], [
    ['Casco antiguo y Casa de los Cabezas Negras', 'Old Town and House of the Blackheads'], ['Mercado Central en antiguos hangares', 'Central Market in old zeppelin hangars'], ['Playa de Jūrmala', 'Jūrmala beach']]],
  ['sofia', 'Sofía', 'Bulgaria', 'Bulgaria', '🇧🇬', 'europe', ['culture', 'nature', 'snow'], 40, 42.7, 23.32, 'SOF', ALL, [
    ['Catedral de Alejandro Nevski', 'Alexander Nevsky Cathedral'], ['Monasterio de Rila', 'Rila Monastery'], ['Esquí barato en Bansko', 'Budget skiing in Bansko']]],
  ['london', 'Londres', 'Reino Unido', 'United Kingdom', '🇬🇧', 'europe', ['city', 'culture', 'party'], 140, 51.51, -0.13, 'LHR', ALL, [
    ['British Museum y Tate Modern (gratis)', 'British Museum and Tate Modern (free)'], ['Camden Market y Notting Hill', 'Camden Market and Notting Hill'], ['Musical en el West End', 'A West End musical']]],
  ['edinburgh', 'Edimburgo', 'Reino Unido', 'United Kingdom', '🏴', 'europe', ['culture', 'nature', 'party'], 110, 55.95, -3.19, 'EDI', [5, 6, 7, 8, 12], [
    ['Subida a Arthur’s Seat', 'Climb Arthur’s Seat'], ['Royal Mile y el castillo', 'Royal Mile and the castle'], ['Excursión a las Highlands', 'Highlands day trip']]],
  ['dublin', 'Dublín', 'Irlanda', 'Ireland', '🇮🇪', 'europe', ['party', 'nature', 'city'], 115, 53.35, -6.26, 'DUB', [5, 6, 7, 8, 9], [
    ['Pubs con música en directo en Temple Bar', 'Live music pubs in Temple Bar'], ['Acantilados de Moher', 'Cliffs of Moher'], ['Paseo costero de Howth', 'Howth cliff walk']]],
  ['copenhagen', 'Copenhague', 'Dinamarca', 'Denmark', '🇩🇰', 'europe', ['city', 'food', 'culture'], 140, 55.68, 12.57, 'CPH', [5, 6, 7, 8, 12], [
    ['Nyhavn y paseo en barco', 'Nyhavn and a canal boat'], ['Tivoli', 'Tivoli Gardens'], ['Bici por Christiania', 'Cycling through Christiania']]],
  ['stockholm', 'Estocolmo', 'Suecia', 'Sweden', '🇸🇪', 'europe', ['city', 'nature', 'culture'], 130, 59.33, 18.07, 'ARN', [5, 6, 7, 8], [
    ['Gamla Stan', 'Gamla Stan old town'], ['Museo Vasa', 'Vasa Museum'], ['Ferry por el archipiélago', 'Archipelago ferry']]],
  ['reykjavik', 'Islandia', 'Islandia', 'Iceland', '🇮🇸', 'europe', ['nature', 'adventure', 'snow'], 170, 64.15, -21.94, 'KEF', [1, 2, 3, 6, 7, 8, 9, 10, 11], [
    ['Círculo Dorado en coche', 'Golden Circle road trip'], ['Auroras boreales en invierno', 'Northern lights in winter'], ['Sky Lagoon', 'Sky Lagoon geothermal spa']]],
  ['zurich', 'Zúrich y los Alpes', 'Suiza', 'Switzerland', '🇨🇭', 'europe', ['nature', 'snow', 'adventure'], 190, 47.37, 8.54, 'ZRH', [1, 2, 3, 6, 7, 8, 12], [
    ['Tren panorámico a Lucerna', 'Scenic train to Lucerne'], ['Baño en el río Limmat en verano', 'Swimming in the Limmat in summer'], ['Esquí o senderismo en Engelberg', 'Skiing or hiking in Engelberg']]],
  ['athens', 'Atenas', 'Grecia', 'Greece', '🇬🇷', 'europe', ['culture', 'food', 'beach'], 75, 37.98, 23.73, 'ATH', WARM, [
    ['Acrópolis al abrir y cena en Plaka', 'Acropolis at opening time and dinner in Plaka'], ['Ferry a Egina o Hidra', 'Ferry to Aegina or Hydra'], ['Atardecer en el cabo Sunión', 'Sunset at Cape Sounion']]],
  ['santorini', 'Santorini', 'Grecia', 'Greece', '🇬🇷', 'europe', ['beach', 'nature'], 130, 36.39, 25.46, 'JTR', SUMMER, [
    ['Atardecer en Oia', 'Sunset in Oia'], ['Ruta a pie Fira–Oia', 'Fira to Oia hike'], ['Playa Roja y volcán', 'Red Beach and the volcano']]],
  ['split', 'Split y Hvar', 'Croacia', 'Croatia', '🇭🇷', 'europe', ['beach', 'party', 'nature'], 80, 43.51, 16.44, 'SPU', SUMMER, [
    ['Palacio de Diocleciano', 'Diocletian’s Palace'], ['Barco a las islas Pakleni', 'Boat to the Pakleni islands'], ['Cascadas de Krka', 'Krka waterfalls']]],
  ['dubrovnik', 'Dubrovnik', 'Croacia', 'Croatia', '🇭🇷', 'europe', ['beach', 'culture'], 100, 42.65, 18.09, 'DBV', SUMMER, [
    ['Paseo por las murallas', 'Walk the city walls'], ['Kayak hasta la isla de Lokrum', 'Kayak to Lokrum island'], ['Teleférico al atardecer', 'Cable car at sunset']]],
  ['malta', 'Malta', 'Malta', 'Malta', '🇲🇹', 'europe', ['beach', 'party', 'culture'], 75, 35.9, 14.51, 'MLA', WARM, [
    ['Laguna Azul de Comino', 'Comino’s Blue Lagoon'], ['La Valeta y Mdina', 'Valletta and Mdina'], ['Fiesta en Paceville', 'Nightlife in Paceville']]],
  ['istanbul', 'Estambul', 'Turquía', 'Türkiye', '🇹🇷', 'europe', ['culture', 'food', 'city'], 60, 41.01, 28.98, 'IST', SPRING_AUTUMN, [
    ['Santa Sofía y Mezquita Azul', 'Hagia Sophia and the Blue Mosque'], ['Gran Bazar y Bazar de las Especias', 'Grand Bazaar and Spice Bazaar'], ['Ferry por el Bósforo', 'Bosphorus ferry']]],
  ['andorra', 'Andorra / Pirineos', 'Andorra', 'Andorra', '🇦🇩', 'europe', ['snow', 'nature', 'adventure'], 95, 42.51, 1.52, 'BCN', [12, 1, 2, 3, 7, 8], [
    ['Esquí en Grandvalira', 'Skiing in Grandvalira'], ['Caldea, spa termal', 'Caldea thermal spa'], ['Rutas de lagos en verano', 'Lake hikes in summer']]],
  // ——— Mundo ———
  ['marrakech', 'Marrakech', 'Marruecos', 'Morocco', '🇲🇦', 'world', ['culture', 'adventure', 'food'], 45, 31.63, -7.99, 'RAK', [3, 4, 5, 10, 11], [
    ['Plaza Jemaa el-Fna al anochecer', 'Jemaa el-Fna square at dusk'], ['Noche en el desierto de Agafay', 'A night in the Agafay desert'], ['Riad con hammam', 'Riad with a hammam']]],
  ['cairo', 'El Cairo', 'Egipto', 'Egypt', '🇪🇬', 'world', ['culture', 'adventure'], 45, 30.04, 31.24, 'CAI', WINTER_SUN, [
    ['Pirámides de Guiza al amanecer', 'Giza pyramids at sunrise'], ['Gran Museo Egipcio', 'Grand Egyptian Museum'], ['Crucero por el Nilo hasta Luxor', 'Nile cruise to Luxor']]],
  ['nyc', 'Nueva York', 'Estados Unidos', 'United States', '🇺🇸', 'world', ['city', 'culture', 'food', 'party'], 190, 40.71, -74.0, 'JFK', [4, 5, 6, 9, 10, 12], [
    ['Puente de Brooklyn al amanecer', 'Brooklyn Bridge at sunrise'], ['Central Park en bici y el MET', 'Central Park by bike and the Met'], ['Ferry gratis a Staten Island', 'Free Staten Island ferry']]],
  ['mexico', 'Ciudad de México', 'México', 'Mexico', '🇲🇽', 'world', ['culture', 'food', 'city', 'party'], 60, 19.43, -99.13, 'MEX', WINTER_SUN, [
    ['Tacos al pastor en la Roma-Condesa', 'Tacos al pastor in Roma-Condesa'], ['Teotihuacán en globo', 'Teotihuacan by hot-air balloon'], ['Trajineras de Xochimilco', 'Xochimilco boats']]],
  ['cancun', 'Cancún y Tulum', 'México', 'Mexico', '🇲🇽', 'world', ['beach', 'party', 'adventure'], 85, 21.16, -86.85, 'CUN', WINTER_SUN, [
    ['Cenotes cerca de Tulum', 'Cenotes near Tulum'], ['Isla Mujeres en ferry', 'Ferry to Isla Mujeres'], ['Chichén Itzá', 'Chichén Itzá']]],
  ['puntacana', 'Punta Cana', 'República Dominicana', 'Dominican Republic', '🇩🇴', 'world', ['beach', 'party'], 95, 18.58, -68.4, 'PUJ', WINTER_SUN, [
    ['Isla Saona en catamarán', 'Catamaran to Saona Island'], ['Playa Bávaro', 'Bávaro beach'], ['Hoyo Azul', 'Hoyo Azul cenote']]],
  ['buenosaires', 'Buenos Aires', 'Argentina', 'Argentina', '🇦🇷', 'world', ['city', 'culture', 'food', 'party'], 55, -34.6, -58.38, 'EZE', [3, 4, 5, 9, 10, 11], [
    ['Asado en una parrilla de Palermo', 'Asado at a Palermo steakhouse'], ['Tango en San Telmo', 'Tango in San Telmo'], ['Caminito en La Boca', 'Caminito in La Boca']]],
  ['rio', 'Río de Janeiro', 'Brasil', 'Brazil', '🇧🇷', 'world', ['beach', 'party', 'nature'], 65, -22.91, -43.17, 'GIG', [3, 4, 5, 9, 10, 11], [
    ['Pan de Azúcar al atardecer', 'Sugarloaf Mountain at sunset'], ['Cristo Redentor', 'Christ the Redeemer'], ['Samba en Lapa', 'Samba in Lapa']]],
  ['cusco', 'Cusco y Machu Picchu', 'Perú', 'Peru', '🇵🇪', 'world', ['adventure', 'culture', 'nature'], 55, -13.53, -71.97, 'CUZ', [4, 5, 6, 7, 8, 9, 10], [
    ['Machu Picchu por Aguas Calientes', 'Machu Picchu via Aguas Calientes'], ['Montaña de Colores', 'Rainbow Mountain'], ['Valle Sagrado', 'Sacred Valley']]],
  ['tokyo', 'Tokio', 'Japón', 'Japan', '🇯🇵', 'world', ['city', 'culture', 'food'], 120, 35.68, 139.69, 'HND', [3, 4, 5, 10, 11], [
    ['Cruce de Shibuya y Shinjuku de noche', 'Shibuya crossing and Shinjuku at night'], ['Templo Senso-ji en Asakusa', 'Senso-ji temple in Asakusa'], ['Excursión a Hakone', 'Day trip to Hakone']]],
  ['seoul', 'Seúl', 'Corea del Sur', 'South Korea', '🇰🇷', 'world', ['city', 'food', 'party'], 95, 37.57, 126.98, 'ICN', [4, 5, 9, 10], [
    ['Palacio Gyeongbokgung con hanbok', 'Gyeongbokgung Palace in hanbok'], ['Barbacoa coreana en Hongdae', 'Korean BBQ in Hongdae'], ['Mercado de Gwangjang', 'Gwangjang market']]],
  ['bangkok', 'Bangkok e islas', 'Tailandia', 'Thailand', '🇹🇭', 'world', ['beach', 'food', 'party', 'culture'], 45, 13.76, 100.5, 'BKK', [11, 12, 1, 2, 3], [
    ['Templos Wat Pho y Wat Arun', 'Wat Pho and Wat Arun temples'], ['Comida callejera en Chinatown', 'Street food in Chinatown'], ['Ferry a Koh Phi Phi', 'Ferry to Koh Phi Phi']]],
  ['hanoi', 'Vietnam (Hanói)', 'Vietnam', 'Vietnam', '🇻🇳', 'world', ['nature', 'food', 'adventure', 'culture'], 35, 21.03, 105.85, 'HAN', [10, 11, 12, 3, 4], [
    ['Crucero por la bahía de Ha Long', 'Ha Long Bay cruise'], ['Pho y café al huevo en el Barrio Antiguo', 'Pho and egg coffee in the Old Quarter'], ['Arrozales de Sapa', 'Sapa rice terraces']]],
  ['bali', 'Bali', 'Indonesia', 'Indonesia', '🇮🇩', 'world', ['beach', 'nature', 'adventure', 'food'], 45, -8.34, 115.09, 'DPS', [4, 5, 6, 7, 8, 9, 10], [
    ['Arrozales de Tegallalang', 'Tegallalang rice terraces'], ['Amanecer en el monte Batur', 'Sunrise trek on Mount Batur'], ['Surf en Canggu', 'Surfing in Canggu']]],
  ['dubai', 'Dubái', 'Emiratos Árabes', 'United Arab Emirates', '🇦🇪', 'world', ['city', 'beach', 'adventure'], 150, 25.2, 55.27, 'DXB', [11, 12, 1, 2, 3], [
    ['Burj Khalifa al atardecer', 'Burj Khalifa at sunset'], ['Safari por el desierto', 'Desert safari'], ['Zoco del oro en Deira', 'Gold souk in Deira']]],
  ['capetown', 'Ciudad del Cabo', 'Sudáfrica', 'South Africa', '🇿🇦', 'world', ['nature', 'adventure', 'beach', 'food'], 70, -33.92, 18.42, 'CPT', [11, 12, 1, 2, 3], [
    ['Subida a la Montaña de la Mesa', 'Table Mountain hike'], ['Pingüinos de Boulders Beach', 'Penguins at Boulders Beach'], ['Ruta de vinos por Stellenbosch', 'Stellenbosch wine route']]],
  // ——— Más ciudades por país (para elegir dentro de cada país) ———
  ['madrid', 'Madrid', 'España', 'Spain', '🇪🇸', 'spain', ['city', 'culture', 'party', 'food'], 75, 40.42, -3.7, 'MAD', ALL, [
    ['Retiro y Museo del Prado', 'Retiro park and the Prado'], ['Tapeo en La Latina', 'Tapas crawl in La Latina'], ['Atardecer en el Templo de Debod', 'Sunset at the Temple of Debod']]],
  ['malaga', 'Málaga', 'España', 'Spain', '🇪🇸', 'spain', ['beach', 'culture', 'food', 'party'], 65, 36.72, -4.42, 'AGP', WARM, [
    ['Alcazaba y Gibralfaro', 'Alcazaba and Gibralfaro'], ['Espetos en El Palo', 'Sardine skewers in El Palo'], ['Caminito del Rey', 'Caminito del Rey trail']]],
  ['cadiz', 'Cádiz y Tarifa', 'España', 'Spain', '🇪🇸', 'spain', ['beach', 'adventure', 'food', 'party'], 60, 36.53, -6.29, 'XRY', SUMMER, [
    ['Kitesurf en Tarifa', 'Kitesurfing in Tarifa'], ['Playa de Bolonia y Baelo Claudia', 'Bolonia beach and Baelo Claudia'], ['Pescaíto en el barrio de La Viña', 'Fried fish in La Viña']]],
  ['bilbao', 'Bilbao', 'España', 'Spain', '🇪🇸', 'spain', ['city', 'food', 'culture'], 75, 43.26, -2.93, 'BIO', SPRING_AUTUMN, [
    ['Museo Guggenheim', 'Guggenheim Museum'], ['Pintxos en el Casco Viejo', 'Pintxos in the Old Town'], ['San Juan de Gaztelugatxe', 'San Juan de Gaztelugatxe']]],
  ['menorca', 'Menorca', 'España', 'Spain', '🇪🇸', 'spain', ['beach', 'nature'], 80, 39.95, 4.11, 'MAH', SUMMER, [
    ['Calas Macarella y Turqueta', 'Macarella and Turqueta coves'], ['Camí de Cavalls en bici', 'Camí de Cavalls by bike'], ['Atardecer en la Cova d’en Xoroi', 'Sunset at Cova d’en Xoroi']]],
  ['grancanaria', 'Gran Canaria', 'España', 'Spain', '🇪🇸', 'spain', ['beach', 'nature', 'party'], 65, 27.96, -15.59, 'LPA', ALL, [
    ['Dunas de Maspalomas', 'Maspalomas dunes'], ['Roque Nublo', 'Roque Nublo hike'], ['Playa de Las Canteras', 'Las Canteras beach']]],
  ['asturias', 'Asturias', 'España', 'Spain', '🇪🇸', 'spain', ['nature', 'food', 'adventure'], 60, 43.36, -5.85, 'OVD', SUMMER, [
    ['Lagos de Covadonga', 'Covadonga lakes'], ['Descenso del Sella en canoa', 'Canoeing down the Sella'], ['Sidrería en Gijón', 'Cider house in Gijón']]],
  ['salamanca', 'Salamanca', 'España', 'Spain', '🇪🇸', 'spain', ['culture', 'party', 'food'], 50, 40.97, -5.66, 'MAD', SPRING_AUTUMN, [
    ['Plaza Mayor de noche', 'Plaza Mayor at night'], ['Buscar la rana en la Universidad', 'Find the frog on the University facade'], ['Fiesta universitaria', 'Student nightlife']]],
  ['madeira', 'Madeira', 'Portugal', 'Portugal', '🇵🇹', 'europe', ['nature', 'adventure', 'beach'], 70, 32.65, -16.91, 'FNC', ALL, [
    ['Pico do Arieiro al Pico Ruivo', 'Pico do Arieiro to Pico Ruivo'], ['Levadas entre laurisilva', 'Levada walks through laurel forest'], ['Piscinas naturales de Porto Moniz', 'Porto Moniz natural pools']]],
  ['azores', 'Azores', 'Portugal', 'Portugal', '🇵🇹', 'europe', ['nature', 'adventure'], 75, 37.74, -25.67, 'PDL', SUMMER, [
    ['Lagoa das Sete Cidades', 'Sete Cidades lake'], ['Avistamiento de ballenas', 'Whale watching'], ['Termas de Furnas', 'Furnas hot springs']]],
  ['milan', 'Milán y lago de Como', 'Italia', 'Italy', '🇮🇹', 'europe', ['city', 'culture', 'nature'], 100, 45.46, 9.19, 'MXP', SPRING_AUTUMN, [
    ['Azotea del Duomo', 'Duomo rooftop'], ['Aperitivo en Navigli', 'Aperitivo in Navigli'], ['Barco por el lago de Como', 'Boat on Lake Como']]],
  ['cinqueterre', 'Cinque Terre', 'Italia', 'Italy', '🇮🇹', 'europe', ['nature', 'beach', 'food'], 95, 44.13, 9.71, 'PSA', [4, 5, 6, 9, 10], [
    ['Sendero Azul entre pueblos', 'Blue Path between villages'], ['Focaccia y pesto en Vernazza', 'Focaccia and pesto in Vernazza'], ['Atardecer en Manarola', 'Sunset in Manarola']]],
  ['puglia', 'Puglia (Bari)', 'Italia', 'Italy', '🇮🇹', 'europe', ['beach', 'food', 'culture'], 70, 41.12, 16.87, 'BRI', SUMMER, [
    ['Trulli de Alberobello', 'Alberobello trulli'], ['Cala de Polignano a Mare', 'Polignano a Mare cove'], ['Matera al anochecer', 'Matera at dusk']]],
  ['sardinia', 'Cerdeña', 'Italia', 'Italy', '🇮🇹', 'europe', ['beach', 'nature'], 85, 39.22, 9.11, 'CAG', SUMMER, [
    ['Cala Goloritzé', 'Cala Goloritzé'], ['La Pelosa en Stintino', 'La Pelosa beach in Stintino'], ['Ruta por la costa del Sinis', 'Sinis coast road trip']]],
  ['bologna', 'Bolonia', 'Italia', 'Italy', '🇮🇹', 'europe', ['food', 'culture', 'city'], 75, 44.49, 11.34, 'BLQ', SPRING_AUTUMN, [
    ['Clase de pasta fresca', 'Fresh pasta class'], ['Torres de los Asinelli', 'Asinelli tower climb'], ['Excursión a Módena y Parma', 'Day trip to Modena and Parma']]],
  ['lyon', 'Lyon', 'Francia', 'France', '🇫🇷', 'europe', ['food', 'city', 'culture'], 90, 45.76, 4.84, 'LYS', SPRING_AUTUMN, [
    ['Bouchon lionés', 'A Lyon bouchon'], ['Traboules del Vieux Lyon', 'Traboules of Vieux Lyon'], ['Basílica de Fourvière', 'Fourvière basilica']]],
  ['bordeaux', 'Burdeos', 'Francia', 'France', '🇫🇷', 'europe', ['food', 'culture', 'beach'], 90, 44.84, -0.58, 'BOD', SPRING_AUTUMN, [
    ['Ruta de vinos por Saint-Émilion', 'Saint-Émilion wine route'], ['Duna de Pilat', 'Dune du Pilat'], ['Espejo de agua', 'Miroir d’eau']]],
  ['provence', 'Marsella y Provenza', 'Francia', 'France', '🇫🇷', 'europe', ['beach', 'nature', 'food'], 85, 43.3, 5.37, 'MRS', SUMMER, [
    ['Calanques en kayak', 'Kayaking the Calanques'], ['Campos de lavanda de Valensole', 'Valensole lavender fields'], ['Bullabesa en el Vieux-Port', 'Bouillabaisse at the Vieux-Port']]],
  ['chamonix', 'Chamonix', 'Francia', 'France', '🇫🇷', 'europe', ['snow', 'adventure', 'nature'], 130, 45.92, 6.87, 'GVA', [12, 1, 2, 3, 7, 8], [
    ['Aiguille du Midi', 'Aiguille du Midi'], ['Esquí en Les Grands Montets', 'Skiing at Les Grands Montets'], ['Mer de Glace', 'Mer de Glace glacier']]],
  ['hamburg', 'Hamburgo', 'Alemania', 'Germany', '🇩🇪', 'europe', ['city', 'party', 'culture'], 90, 53.55, 9.99, 'HAM', [5, 6, 7, 8, 9], [
    ['Speicherstadt y Elbphilharmonie', 'Speicherstadt and the Elbphilharmonie'], ['Fiesta en la Reeperbahn', 'Nightlife on the Reeperbahn'], ['Mercado de pescado del domingo', 'Sunday fish market']]],
  ['cologne', 'Colonia', 'Alemania', 'Germany', '🇩🇪', 'europe', ['city', 'party', 'culture'], 80, 50.94, 6.96, 'CGN', [2, 5, 6, 7, 8, 12], [
    ['Catedral de Colonia', 'Cologne Cathedral'], ['Kölsch en el casco antiguo', 'Kölsch in the Old Town'], ['Carnaval o mercados navideños', 'Carnival or Christmas markets']]],
  ['mykonos', 'Mykonos', 'Grecia', 'Greece', '🇬🇷', 'europe', ['beach', 'party'], 130, 37.45, 25.33, 'JMK', SUMMER, [
    ['Paradise Beach', 'Paradise Beach'], ['Little Venice al atardecer', 'Little Venice at sunset'], ['Ferry a Delos', 'Ferry to Delos']]],
  ['crete', 'Creta', 'Grecia', 'Greece', '🇬🇷', 'europe', ['beach', 'nature', 'adventure', 'food'], 65, 35.34, 25.13, 'HER', WARM, [
    ['Playa de Balos', 'Balos lagoon'], ['Garganta de Samaria', 'Samaria Gorge'], ['Elafonisi y su arena rosa', 'Pink sand at Elafonisi']]],
  ['corfu', 'Corfú', 'Grecia', 'Greece', '🇬🇷', 'europe', ['beach', 'nature'], 65, 39.62, 19.92, 'CFU', SUMMER, [
    ['Paleokastritsa en barca', 'Boat trip at Paleokastritsa'], ['Canal d’Amour', 'Canal d’Amour'], ['Casco antiguo veneciano', 'Venetian old town']]],
  ['albania', 'Riviera albanesa', 'Albania', 'Albania', '🇦🇱', 'europe', ['beach', 'nature', 'adventure'], 40, 39.87, 20.0, 'TIA', SUMMER, [
    ['Playas de Ksamil', 'Ksamil beaches'], ['Ojo Azul (Syri i Kaltër)', 'Blue Eye spring'], ['Gjirokastër, ciudad de piedra', 'Stone town of Gjirokastër']]],
  ['kotor', 'Kotor', 'Montenegro', 'Montenegro', '🇲🇪', 'europe', ['nature', 'beach', 'culture'], 55, 42.42, 18.77, 'TIV', WARM, [
    ['Subida a la fortaleza de San Juan', 'Climb to St John’s fortress'], ['Bahía en kayak', 'Kayak the bay'], ['Budva y Sveti Stefan', 'Budva and Sveti Stefan']]],
  ['ljubljana', 'Liubliana y Bled', 'Eslovenia', 'Slovenia', '🇸🇮', 'europe', ['nature', 'adventure', 'city'], 65, 46.06, 14.51, 'LJU', [5, 6, 7, 8, 9], [
    ['Barca pletna en el lago Bled', 'Pletna boat on Lake Bled'], ['Garganta de Vintgar', 'Vintgar Gorge'], ['Rafting en el río Soča', 'Rafting on the Soča river']]],
  ['tallinn', 'Tallin', 'Estonia', 'Estonia', '🇪🇪', 'europe', ['culture', 'city'], 60, 59.44, 24.75, 'TLL', [5, 6, 7, 8, 12], [
    ['Casco medieval y miradores', 'Medieval old town and viewpoints'], ['Telliskivi Creative City', 'Telliskivi Creative City'], ['Ferry a Helsinki', 'Ferry to Helsinki']]],
  ['tromso', 'Tromsø (auroras)', 'Noruega', 'Norway', '🇳🇴', 'europe', ['snow', 'nature', 'adventure'], 140, 69.65, 18.96, 'TOS', [11, 12, 1, 2, 3], [
    ['Caza de auroras boreales', 'Northern lights chase'], ['Trineo de perros', 'Dog sledding'], ['Teleférico Fjellheisen', 'Fjellheisen cable car']]],
  ['bergen', 'Bergen y fiordos', 'Noruega', 'Norway', '🇳🇴', 'europe', ['nature', 'adventure'], 140, 60.39, 5.32, 'BGO', [5, 6, 7, 8, 9], [
    ['Crucero por el Nærøyfjord', 'Nærøyfjord cruise'], ['Muelle de Bryggen', 'Bryggen wharf'], ['Subida al monte Ulriken', 'Mount Ulriken hike']]],
  ['lapland', 'Laponia (Rovaniemi)', 'Finlandia', 'Finland', '🇫🇮', 'europe', ['snow', 'adventure', 'nature'], 120, 66.5, 25.73, 'RVN', [12, 1, 2, 3], [
    ['Pueblo de Papá Noel', 'Santa Claus Village'], ['Safari en motos de nieve', 'Snowmobile safari'], ['Noche en iglú de cristal', 'Night in a glass igloo']]],
  ['cappadocia', 'Capadocia', 'Turquía', 'Turkey', '🇹🇷', 'europe', ['adventure', 'nature', 'culture'], 55, 38.64, 34.83, 'NAV', [4, 5, 6, 9, 10], [
    ['Globo al amanecer', 'Hot-air balloon at sunrise'], ['Hotel cueva en Göreme', 'Cave hotel in Göreme'], ['Ciudad subterránea de Derinkuyu', 'Derinkuyu underground city']]],
  ['antalya', 'Antalya', 'Turquía', 'Turkey', '🇹🇷', 'europe', ['beach', 'culture', 'party'], 50, 36.9, 30.7, 'AYT', WARM, [
    ['Kaleiçi, el casco antiguo', 'Kaleiçi old town'], ['Cascadas de Düden', 'Düden waterfalls'], ['Playa de Konyaaltı', 'Konyaaltı beach']]],
  ['fes', 'Fez', 'Marruecos', 'Morocco', '🇲🇦', 'world', ['culture', 'food'], 40, 34.03, -5.0, 'FEZ', [3, 4, 5, 10, 11], [
    ['Curtidurías de Chouara', 'Chouara tanneries'], ['Perderse en la medina', 'Get lost in the medina'], ['Excursión a Chefchaouen', 'Day trip to Chefchaouen']]],
  ['petra', 'Jordania (Petra)', 'Jordania', 'Jordan', '🇯🇴', 'world', ['adventure', 'culture', 'nature'], 75, 30.33, 35.44, 'AMM', [3, 4, 5, 10, 11], [
    ['Petra de noche', 'Petra by Night'], ['Campamento en Wadi Rum', 'Wadi Rum desert camp'], ['Flotar en el mar Muerto', 'Float in the Dead Sea']]],
  ['losangeles', 'Los Ángeles', 'Estados Unidos', 'United States', '🇺🇸', 'world', ['city', 'beach', 'party'], 170, 34.05, -118.24, 'LAX', [4, 5, 6, 9, 10], [
    ['Venice Beach y Santa Mónica', 'Venice Beach and Santa Monica'], ['Observatorio Griffith', 'Griffith Observatory'], ['Universal Studios', 'Universal Studios']]],
  ['miami', 'Miami', 'Estados Unidos', 'United States', '🇺🇸', 'world', ['beach', 'party', 'city'], 160, 25.76, -80.19, 'MIA', WINTER_SUN, [
    ['South Beach y Ocean Drive', 'South Beach and Ocean Drive'], ['Grafitis de Wynwood', 'Wynwood walls'], ['Cayos de Florida en coche', 'Florida Keys road trip']]],
  ['sanfrancisco', 'San Francisco', 'Estados Unidos', 'United States', '🇺🇸', 'world', ['city', 'nature', 'culture'], 180, 37.77, -122.42, 'SFO', [5, 6, 7, 8, 9, 10], [
    ['Golden Gate en bici', 'Cycle across the Golden Gate'], ['Alcatraz', 'Alcatraz'], ['Excursión a Yosemite', 'Day trip to Yosemite']]],
  ['lasvegas', 'Las Vegas y Gran Cañón', 'Estados Unidos', 'United States', '🇺🇸', 'world', ['party', 'adventure', 'nature'], 150, 36.17, -115.14, 'LAS', [3, 4, 5, 9, 10, 11], [
    ['El Strip de noche', 'The Strip at night'], ['Gran Cañón al atardecer', 'Grand Canyon at sunset'], ['Antelope Canyon y Horseshoe Bend', 'Antelope Canyon and Horseshoe Bend']]],
  ['havana', 'La Habana', 'Cuba', 'Cuba', '🇨🇺', 'world', ['culture', 'party', 'beach'], 55, 23.11, -82.37, 'HAV', WINTER_SUN, [
    ['Coche clásico por el Malecón', 'Classic car along the Malecón'], ['Salsa en la Casa de la Música', 'Salsa at Casa de la Música'], ['Viñales en bici', 'Viñales by bike']]],
  ['cartagena', 'Cartagena de Indias', 'Colombia', 'Colombia', '🇨🇴', 'world', ['beach', 'culture', 'party'], 55, 10.39, -75.51, 'CTG', WINTER_SUN, [
    ['Ciudad amurallada', 'The walled city'], ['Islas del Rosario', 'Rosario Islands'], ['Fiesta en Getsemaní', 'Nightlife in Getsemaní']]],
  ['medellin', 'Medellín', 'Colombia', 'Colombia', '🇨🇴', 'world', ['city', 'party', 'nature'], 45, 6.24, -75.58, 'MDE', ALL, [
    ['Comuna 13 con grafitis', 'Comuna 13 graffiti tour'], ['Peñol de Guatapé', 'Guatapé rock'], ['Metrocable a Parque Arví', 'Cable car to Parque Arví']]],
  ['costarica', 'Costa Rica', 'Costa Rica', 'Costa Rica', '🇨🇷', 'world', ['nature', 'adventure', 'beach'], 85, 9.93, -84.08, 'SJO', [12, 1, 2, 3, 4], [
    ['Volcán Arenal y aguas termales', 'Arenal volcano and hot springs'], ['Tirolinas en Monteverde', 'Ziplines in Monteverde'], ['Parque Manuel Antonio', 'Manuel Antonio park']]],
  ['kyoto', 'Kioto', 'Japón', 'Japan', '🇯🇵', 'world', ['culture', 'nature', 'food'], 110, 35.01, 135.77, 'KIX', [3, 4, 5, 10, 11], [
    ['Fushimi Inari al amanecer', 'Fushimi Inari at dawn'], ['Bosque de bambú de Arashiyama', 'Arashiyama bamboo grove'], ['Barrio de Gion al anochecer', 'Gion at dusk']]],
  ['osaka', 'Osaka', 'Japón', 'Japan', '🇯🇵', 'world', ['food', 'party', 'city'], 100, 34.69, 135.5, 'KIX', [3, 4, 5, 10, 11], [
    ['Street food en Dotonbori', 'Street food in Dotonbori'], ['Universal Studios Japan', 'Universal Studios Japan'], ['Ciervos de Nara', 'Deer of Nara']]],
  ['chiangmai', 'Chiang Mai', 'Tailandia', 'Thailand', '🇹🇭', 'world', ['nature', 'culture', 'adventure'], 35, 18.79, 98.98, 'CNX', [11, 12, 1, 2], [
    ['Santuario ético de elefantes', 'Ethical elephant sanctuary'], ['Templo Doi Suthep', 'Doi Suthep temple'], ['Mercado nocturno del domingo', 'Sunday night market']]],
  ['phuket', 'Phuket y Krabi', 'Tailandia', 'Thailand', '🇹🇭', 'world', ['beach', 'party', 'adventure'], 50, 7.88, 98.39, 'HKT', [11, 12, 1, 2, 3, 4], [
    ['Islas Phi Phi en lancha', 'Speedboat to Phi Phi'], ['Railay Beach y escalada', 'Railay Beach and climbing'], ['Bangla Road de noche', 'Bangla Road at night']]],
  ['sydney', 'Sídney', 'Australia', 'Australia', '🇦🇺', 'world', ['city', 'beach', 'nature'], 150, -33.87, 151.21, 'SYD', [10, 11, 12, 1, 2, 3, 4], [
    ['Paseo de Bondi a Coogee', 'Bondi to Coogee walk'], ['Ópera y Harbour Bridge', 'Opera House and Harbour Bridge'], ['Blue Mountains', 'Blue Mountains']]],
  // ——— Más destinos (S17) ———
  ['santiago', 'Santiago de Compostela', 'España', 'Spain', '🇪🇸', 'spain', ['culture', 'food', 'nature'], 60, 42.88, -8.54, 'SCQ', [5, 6, 7, 8, 9], [
    ['Catedral y Plaza del Obradoiro al atardecer', 'Cathedral and Obradoiro square at sunset'], ['Pulpo y vino en la rúa do Franco', 'Octopus and wine on Rúa do Franco'], ['Última etapa del Camino a pie', 'Walk the last stage of the Camino']]],
  ['cordoba', 'Córdoba', 'España', 'Spain', '🇪🇸', 'spain', ['culture', 'food'], 55, 37.88, -4.78, 'SVQ', [3, 4, 5, 10, 11], [
    ['Mezquita-Catedral a primera hora', 'The Mezquita at opening time'], ['Patios floridos de San Basilio', 'Flower-filled patios of San Basilio'], ['Salmorejo y flamenquín en la Judería', 'Salmorejo and flamenquín in the old Jewish quarter']]],
  ['toledo', 'Toledo', 'España', 'Spain', '🇪🇸', 'spain', ['culture', 'food'], 55, 39.86, -4.02, 'MAD', SPRING_AUTUMN, [
    ['Mirador del Valle de noche', 'Mirador del Valle at night'], ['Catedral y sinagoga del Tránsito', 'Cathedral and Tránsito synagogue'], ['Tirolina sobre el Tajo', 'Zipline over the Tagus']]],
  ['lanzarote', 'Lanzarote', 'España', 'Spain', '🇪🇸', 'spain', ['beach', 'nature', 'adventure'], 70, 28.96, -13.55, 'ACE', ALL, [
    ['Parque Nacional de Timanfaya', 'Timanfaya National Park'], ['Jameos del Agua de César Manrique', 'Jameos del Agua by César Manrique'], ['Playa de Papagayo', 'Papagayo beach']]],
  ['fuerteventura', 'Fuerteventura', 'España', 'Spain', '🇪🇸', 'spain', ['beach', 'adventure', 'nature'], 65, 28.45, -13.86, 'FUE', ALL, [
    ['Dunas de Corralejo', 'Corralejo dunes'], ['Clase de surf o kitesurf', 'Surf or kitesurf lesson'], ['Excursión a la isla de Lobos', 'Boat trip to Lobos island']]],
  ['formentera', 'Formentera', 'España', 'Spain', '🇪🇸', 'spain', ['beach', 'nature'], 100, 38.7, 1.45, 'IBZ', SUMMER, [
    ['Playa de Ses Illetes', 'Ses Illetes beach'], ['Faro de La Mola en bici', 'Cycle to La Mola lighthouse'], ['Atardecer en Cala Saona', 'Sunset at Cala Saona']]],
  ['sierranevada', 'Sierra Nevada', 'España', 'Spain', '🇪🇸', 'spain', ['snow', 'adventure', 'nature'], 80, 37.09, -3.39, 'GRX', [12, 1, 2, 3, 4], [
    ['Esquí con vistas al mar', 'Skiing with sea views'], ['Après-ski en Pradollano', 'Après-ski in Pradollano'], ['Bajada a Granada a ver la Alhambra', 'Head down to Granada for the Alhambra']]],
  ['warsaw', 'Varsovia', 'Polonia', 'Poland', '🇵🇱', 'europe', ['city', 'culture', 'party'], 50, 52.23, 21.01, 'WAW', SPRING_AUTUMN, [
    ['Casco antiguo y Castillo Real', 'Old Town and Royal Castle'], ['Museo del Alzamiento', 'Warsaw Uprising Museum'], ['Copas en la calle Nowy Świat', 'Drinks along Nowy Świat']]],
  ['gdansk', 'Gdansk', 'Polonia', 'Poland', '🇵🇱', 'europe', ['city', 'beach', 'culture'], 50, 54.35, 18.65, 'GDN', SUMMER, [
    ['Calle Larga y grúa medieval', 'Long Street and the medieval crane'], ['Playa de Sopot y su muelle', 'Sopot beach and pier'], ['Museo de la Segunda Guerra Mundial', 'Museum of the Second World War']]],
  ['vilnius', 'Vilna', 'Lituania', 'Lithuania', '🇱🇹', 'europe', ['culture', 'city', 'party'], 50, 54.69, 25.28, 'VNO', SPRING_AUTUMN, [
    ['República de Užupis', 'The Republic of Užupis'], ['Castillo de Trakai en el lago', 'Trakai castle on the lake'], ['Vistas desde la colina de las Tres Cruces', 'View from the Hill of Three Crosses']]],
  ['brasov', 'Transilvania (Brașov)', 'Rumanía', 'Romania', '🇷🇴', 'europe', ['culture', 'nature', 'adventure'], 45, 45.66, 25.61, 'OTP', WARM, [
    ['Castillo de Bran', 'Bran castle'], ['Plaza del Consejo y la Iglesia Negra', 'Council Square and the Black Church'], ['Senderismo en los Cárpatos', 'Hiking in the Carpathians']]],
  ['belgrade', 'Belgrado', 'Serbia', 'Serbia', '🇷🇸', 'europe', ['party', 'city', 'food'], 45, 44.79, 20.45, 'BEG', WARM, [
    ['Fortaleza de Kalemegdan al atardecer', 'Kalemegdan fortress at sunset'], ['Fiesta en las splavovi del río', 'Party on the river splavovi'], ['Barrio bohemio de Skadarlija', 'Bohemian Skadarlija quarter']]],
  ['sarajevo', 'Sarajevo y Mostar', 'Bosnia y Herzegovina', 'Bosnia and Herzegovina', '🇧🇦', 'europe', ['culture', 'food', 'nature'], 40, 43.86, 18.41, 'SJJ', SPRING_AUTUMN, [
    ['Puente Viejo de Mostar', 'Old Bridge of Mostar'], ['Bazar de Baščaršija y café bosnio', 'Baščaršija bazaar and Bosnian coffee'], ['Cascadas de Kravice', 'Kravice waterfalls']]],
  ['ohrid', 'Ohrid', 'Macedonia del Norte', 'North Macedonia', '🇲🇰', 'europe', ['nature', 'culture', 'beach'], 40, 41.11, 20.8, 'OHD', SUMMER, [
    ['Iglesia de San Juan Kaneo sobre el lago', 'Church of St John at Kaneo above the lake'], ['Barco al monasterio de San Naum', 'Boat to St Naum monastery'], ['Baño en el lago de Ohrid', 'Swim in Lake Ohrid']]],
  ['bratislava', 'Bratislava', 'Eslovaquia', 'Slovakia', '🇸🇰', 'europe', ['city', 'culture'], 50, 48.15, 17.11, 'BTS', SPRING_AUTUMN, [
    ['Castillo y casco antiguo', 'Castle and old town'], ['Ruinas del castillo de Devín', 'Devín castle ruins'], ['Cerveza en un bar del Danubio', 'Beer by the Danube']]],
  ['luxembourg', 'Luxemburgo', 'Luxemburgo', 'Luxembourg', '🇱🇺', 'europe', ['city', 'culture', 'nature'], 100, 49.61, 6.13, 'LUX', SPRING_AUTUMN, [
    ['Casamatas del Bock', 'Bock casemates'], ['Barrio del Grund junto al río', 'The Grund by the river'], ['Castillo de Vianden', 'Vianden castle']]],
  ['cyprus', 'Chipre (Pafos)', 'Chipre', 'Cyprus', '🇨🇾', 'europe', ['beach', 'culture', 'nature'], 70, 34.77, 32.42, 'PFO', WARM, [
    ['Roca de Afrodita', 'Aphrodite\'s Rock'], ['Mosaicos de Pafos', 'Paphos mosaics'], ['Laguna Azul de Akamas', 'Akamas Blue Lagoon']]],
  ['tbilisi', 'Tiflis', 'Georgia', 'Georgia', '🇬🇪', 'europe', ['culture', 'food', 'adventure'], 40, 41.72, 44.79, 'TBS', SPRING_AUTUMN, [
    ['Baños de azufre de Abanotubani', 'Abanotubani sulphur baths'], ['Khachapuri y vino georgiano', 'Khachapuri and Georgian wine'], ['Excursión a Kazbegi', 'Day trip to Kazbegi']]],
  ['salzburg', 'Salzburgo', 'Austria', 'Austria', '🇦🇹', 'europe', ['culture', 'nature'], 95, 47.81, 13.05, 'SZG', SPRING_AUTUMN, [
    ['Fortaleza de Hohensalzburg', 'Hohensalzburg fortress'], ['Casa natal de Mozart', 'Mozart\'s birthplace'], ['Lagos de Hallstatt', 'Hallstatt lakes']]],
  ['innsbruck', 'Innsbruck', 'Austria', 'Austria', '🇦🇹', 'europe', ['snow', 'nature', 'adventure'], 110, 47.27, 11.39, 'INN', [12, 1, 2, 3, 7, 8], [
    ['Funicular al Nordkette', 'Funicular up the Nordkette'], ['Esquí en el Tirol', 'Skiing in Tyrol'], ['Tejadillo de Oro y casco antiguo', 'Golden Roof and old town']]],
  ['lucerne', 'Lucerna', 'Suiza', 'Switzerland', '🇨🇭', 'europe', ['nature', 'culture'], 150, 47.05, 8.31, 'ZRH', [5, 6, 7, 8, 9], [
    ['Puente de la Capilla', 'Chapel Bridge'], ['Subida al monte Pilatus', 'Ride up Mount Pilatus'], ['Barco por el lago de los Cuatro Cantones', 'Boat on Lake Lucerne']]],
  ['verona', 'Verona y lago de Garda', 'Italia', 'Italy', '🇮🇹', 'europe', ['culture', 'nature', 'food'], 85, 45.44, 10.99, 'VRN', WARM, [
    ['Arena de Verona', 'Verona Arena'], ['Balcón de Julieta', 'Juliet\'s balcony'], ['Sirmione en el lago de Garda', 'Sirmione on Lake Garda']]],
  ['strasbourg', 'Estrasburgo', 'Francia', 'France', '🇫🇷', 'europe', ['culture', 'food', 'city'], 85, 48.58, 7.75, 'SXB', [4, 5, 6, 9, 10, 12], [
    ['La Petite France en barco', 'La Petite France by boat'], ['Mercadillo de Navidad', 'Christmas market'], ['Ruta del vino de Alsacia', 'Alsace wine route']]],
  ['corsica', 'Córcega', 'Francia', 'France', '🇫🇷', 'europe', ['beach', 'nature', 'adventure'], 95, 41.92, 8.74, 'AJA', SUMMER, [
    ['Calanques de Piana', 'Calanques de Piana'], ['Bonifacio sobre los acantilados', 'Bonifacio on the cliffs'], ['Playa de Palombaggia', 'Palombaggia beach']]],
  ['highlands', 'Highlands (Inverness)', 'Reino Unido', 'United Kingdom', '🇬🇧', 'europe', ['nature', 'adventure', 'culture'], 110, 57.48, -4.22, 'INV', [5, 6, 7, 8, 9], [
    ['Lago Ness y castillo de Urquhart', 'Loch Ness and Urquhart castle'], ['Isla de Skye', 'Isle of Skye'], ['Cata de whisky en una destilería', 'Whisky tasting at a distillery']]],
  ['helsinki', 'Helsinki', 'Finlandia', 'Finland', '🇫🇮', 'europe', ['city', 'nature', 'culture'], 100, 60.17, 24.94, 'HEL', [5, 6, 7, 8], [
    ['Fortaleza de Suomenlinna en ferry', 'Ferry to Suomenlinna fortress'], ['Sauna pública Löyly', 'Löyly public sauna'], ['Mercado del puerto', 'Market Square by the harbour']]],
  ['oslo', 'Oslo', 'Noruega', 'Norway', '🇳🇴', 'europe', ['city', 'nature', 'culture'], 140, 59.91, 10.75, 'OSL', [5, 6, 7, 8, 9], [
    ['Ópera de Oslo por el tejado', 'Walk on the Oslo Opera roof'], ['Parque Vigeland', 'Vigeland park'], ['Fiordo de Oslo en barco', 'Oslo fjord by boat']]],
  ['toronto', 'Toronto', 'Canadá', 'Canada', '🇨🇦', 'world', ['city', 'nature', 'food'], 140, 43.65, -79.38, 'YYZ', [5, 6, 7, 8, 9, 10], [
    ['Cataratas del Niágara', 'Niagara Falls'], ['CN Tower al atardecer', 'CN Tower at sunset'], ['Kensington Market', 'Kensington Market']]],
  ['vancouver', 'Vancouver', 'Canadá', 'Canada', '🇨🇦', 'world', ['nature', 'city', 'adventure'], 140, 49.28, -123.12, 'YVR', [5, 6, 7, 8, 9], [
    ['Stanley Park en bici', 'Stanley Park by bike'], ['Puente colgante de Capilano', 'Capilano suspension bridge'], ['Whistler en un día', 'Day trip to Whistler']]],
  ['montreal', 'Montreal', 'Canadá', 'Canada', '🇨🇦', 'world', ['city', 'culture', 'food'], 120, 45.5, -73.57, 'YUL', [6, 7, 8, 9, 12], [
    ['Viejo Montreal', 'Old Montreal'], ['Bagels y smoked meat', 'Bagels and smoked meat'], ['Mont Royal al atardecer', 'Mount Royal at sunset']]],
  ['hawaii', 'Hawái (Honolulu)', 'Estados Unidos', 'United States', '🇺🇸', 'world', ['beach', 'nature', 'adventure'], 180, 21.31, -157.86, 'HNL', ALL, [
    ['Subida al Diamond Head', 'Hike Diamond Head'], ['Snorkel en Hanauma Bay', 'Snorkel at Hanauma Bay'], ['Surf en Waikiki', 'Surf at Waikiki']]],
  ['melbourne', 'Melbourne', 'Australia', 'Australia', '🇦🇺', 'world', ['city', 'food', 'culture'], 140, -37.81, 144.96, 'MEL', [10, 11, 12, 1, 2, 3], [
    ['Callejones de grafitis y café', 'Graffiti laneways and coffee'], ['Great Ocean Road', 'Great Ocean Road'], ['Pingüinos de Phillip Island', 'Phillip Island penguins']]],
  ['queenstown', 'Queenstown', 'Nueva Zelanda', 'New Zealand', '🇳🇿', 'world', ['adventure', 'nature', 'snow'], 150, -45.03, 168.66, 'ZQN', ALL, [
    ['Milford Sound', 'Milford Sound'], ['Puenting en el Kawarau', 'Bungee at Kawarau bridge'], ['Góndola y luge en Skyline', 'Skyline gondola and luge']]],
  ['jaipur', 'Rajastán (Jaipur)', 'India', 'India', '🇮🇳', 'world', ['culture', 'food', 'adventure'], 35, 26.91, 75.79, 'JAI', [10, 11, 12, 1, 2, 3], [
    ['Fuerte de Amber', 'Amber Fort'], ['Taj Mahal en Agra', 'The Taj Mahal in Agra'], ['Mercados del Palacio de los Vientos', 'Markets by the Palace of Winds']]],
  ['goa', 'Goa', 'India', 'India', '🇮🇳', 'world', ['beach', 'party', 'food'], 35, 15.38, 73.83, 'GOI', [11, 12, 1, 2, 3], [
    ['Playa de Palolem', 'Palolem beach'], ['Mercado nocturno de Arpora', 'Arpora night market'], ['Iglesias de Old Goa', 'Churches of Old Goa']]],
  ['srilanka', 'Sri Lanka', 'Sri Lanka', 'Sri Lanka', '🇱🇰', 'world', ['nature', 'beach', 'culture'], 40, 7.29, 80.63, 'CMB', [12, 1, 2, 3, 4], [
    ['Tren de Kandy a Ella', 'Train from Kandy to Ella'], ['Roca de Sigiriya', 'Sigiriya rock'], ['Ballenas en Mirissa', 'Whales at Mirissa']]],
  ['maldives', 'Maldivas', 'Maldivas', 'Maldives', '🇲🇻', 'world', ['beach', 'nature'], 180, 4.18, 73.51, 'MLE', [12, 1, 2, 3, 4], [
    ['Snorkel con mantas', 'Snorkel with manta rays'], ['Cena en un banco de arena', 'Dinner on a sandbank'], ['Isla local en lugar de resort', 'Stay on a local island to save']]],
  ['palawan', 'Palawan (El Nido)', 'Filipinas', 'Philippines', '🇵🇭', 'world', ['beach', 'adventure', 'nature'], 50, 11.2, 119.4, 'PPS', [12, 1, 2, 3, 4, 5], [
    ['Island hopping por las lagunas', 'Island hopping through the lagoons'], ['Kayak en Big Lagoon', 'Kayak in Big Lagoon'], ['Atardecer en Las Cabanas', 'Sunset at Las Cabanas']]],
  ['singapore', 'Singapur', 'Singapur', 'Singapore', '🇸🇬', 'world', ['city', 'food'], 120, 1.35, 103.82, 'SIN', ALL, [
    ['Gardens by the Bay de noche', 'Gardens by the Bay at night'], ['Hawker centres para comer', 'Eat at the hawker centres'], ['Marina Bay Sands desde fuera', 'Marina Bay Sands from the waterfront']]],
  ['hongkong', 'Hong Kong', 'Hong Kong', 'Hong Kong', '🇭🇰', 'world', ['city', 'food', 'nature'], 120, 22.32, 114.17, 'HKG', [10, 11, 12, 1, 2, 3], [
    ['Victoria Peak al atardecer', 'Victoria Peak at sunset'], ['Dim sum en un salón de té', 'Dim sum at a teahouse'], ['Ruta del Dragon\'s Back', 'Dragon\'s Back trail']]],
  ['shanghai', 'Shanghái', 'China', 'China', '🇨🇳', 'world', ['city', 'culture', 'food'], 80, 31.23, 121.47, 'PVG', [3, 4, 5, 9, 10, 11], [
    ['El Bund de noche', 'The Bund at night'], ['Jardín Yuyuan', 'Yuyuan Garden'], ['Pueblo de agua de Zhujiajiao', 'Zhujiajiao water town']]],
  ['beijing', 'Pekín', 'China', 'China', '🇨🇳', 'world', ['culture', 'food', 'city'], 80, 39.9, 116.4, 'PEK', [4, 5, 9, 10], [
    ['Gran Muralla en Mutianyu', 'Great Wall at Mutianyu'], ['Ciudad Prohibida', 'Forbidden City'], ['Pato laqueado en un hutong', 'Peking duck in a hutong']]],
  ['taipei', 'Taipéi', 'Taiwán', 'Taiwan', '🇹🇼', 'world', ['food', 'city', 'nature'], 70, 25.03, 121.56, 'TPE', [3, 4, 5, 10, 11, 12], [
    ['Mercado nocturno de Shilin', 'Shilin night market'], ['Subida a Elephant Mountain', 'Climb Elephant Mountain'], ['Jiufen y sus farolillos', 'Jiufen and its lanterns']]],
  ['kualalumpur', 'Kuala Lumpur', 'Malasia', 'Malaysia', '🇲🇾', 'world', ['city', 'food', 'culture'], 50, 3.14, 101.69, 'KUL', ALL, [
    ['Torres Petronas y skybridge', 'Petronas Towers skybridge'], ['Cuevas de Batu', 'Batu Caves'], ['Jalan Alor de noche', 'Jalan Alor at night']]],
  ['siemreap', 'Angkor (Siem Reap)', 'Camboya', 'Cambodia', '🇰🇭', 'world', ['culture', 'adventure'], 35, 13.36, 103.86, 'SAI', [11, 12, 1, 2, 3], [
    ['Amanecer en Angkor Wat', 'Sunrise at Angkor Wat'], ['Ta Prohm entre raíces', 'Ta Prohm among the roots'], ['Pub Street de noche', 'Pub Street at night']]],
  ['kathmandu', 'Nepal (Katmandú)', 'Nepal', 'Nepal', '🇳🇵', 'world', ['adventure', 'nature', 'culture'], 30, 27.72, 85.32, 'KTM', [3, 4, 5, 10, 11], [
    ['Plaza Durbar de Bhaktapur', 'Bhaktapur Durbar Square'], ['Trekking corto en Annapurna', 'Short Annapurna trek'], ['Estupa de Boudhanath al anochecer', 'Boudhanath stupa at dusk']]],
  ['zanzibar', 'Zanzíbar', 'Tanzania', 'Tanzania', '🇹🇿', 'world', ['beach', 'culture', 'nature'], 60, -6.16, 39.19, 'ZNZ', [6, 7, 8, 9, 12, 1, 2], [
    ['Stone Town y su mercado', 'Stone Town and its market'], ['Playa de Nungwi', 'Nungwi beach'], ['Ruta de las especias', 'Spice tour']]],
  ['kenya', 'Kenia (safari)', 'Kenia', 'Kenya', '🇰🇪', 'world', ['nature', 'adventure'], 120, -1.29, 36.82, 'NBO', [7, 8, 9, 10, 1, 2], [
    ['Safari en el Masai Mara', 'Safari in the Masai Mara'], ['Centro de jirafas de Nairobi', 'Nairobi Giraffe Centre'], ['Lago Naivasha en barca', 'Boat on Lake Naivasha']]],
  ['tunisia', 'Túnez', 'Túnez', 'Tunisia', '🇹🇳', 'world', ['beach', 'culture', 'food'], 40, 36.8, 10.18, 'TUN', WARM, [
    ['Sidi Bou Said blanco y azul', 'Blue-and-white Sidi Bou Said'], ['Ruinas de Cartago', 'Ruins of Carthage'], ['Medina de Túnez', 'Medina of Tunis']]],
  ['capeverde', 'Cabo Verde', 'Cabo Verde', 'Cape Verde', '🇨🇻', 'world', ['beach', 'nature', 'party'], 60, 16.74, -22.94, 'SID', [11, 12, 1, 2, 3, 4, 5, 6], [
    ['Playa de Santa María', 'Santa Maria beach'], ['Salinas de Pedra de Lume', 'Pedra de Lume salt lake'], ['Música en directo con morna', 'Live morna music']]],
  ['chile', 'Santiago de Chile', 'Chile', 'Chile', '🇨🇱', 'world', ['city', 'nature', 'food'], 70, -33.45, -70.67, 'SCL', [10, 11, 12, 1, 2, 3], [
    ['Cerro San Cristóbal', 'San Cristóbal hill'], ['Valparaíso y sus colores', 'Colourful Valparaíso'], ['Cata en el valle del Maipo', 'Wine tasting in the Maipo valley']]],
  ['patagonia', 'Patagonia (El Calafate)', 'Argentina', 'Argentina', '🇦🇷', 'world', ['nature', 'adventure'], 90, -50.34, -72.26, 'FTE', [11, 12, 1, 2, 3], [
    ['Glaciar Perito Moreno', 'Perito Moreno glacier'], ['Trekking en El Chaltén', 'Trekking in El Chaltén'], ['Navegación entre icebergs', 'Boat among icebergs']]],
  ['montevideo', 'Montevideo y Punta del Este', 'Uruguay', 'Uruguay', '🇺🇾', 'world', ['beach', 'city', 'food'], 70, -34.9, -56.16, 'MVD', [12, 1, 2, 3], [
    ['Asado en el Mercado del Puerto', 'Asado at Mercado del Puerto'], ['Rambla al atardecer', 'The Rambla at sunset'], ['Colonia del Sacramento', 'Colonia del Sacramento']]],
  ['galapagos', 'Galápagos', 'Ecuador', 'Ecuador', '🇪🇨', 'world', ['nature', 'adventure', 'beach'], 150, -0.74, -90.31, 'GPS', ALL, [
    ['Snorkel con lobos marinos', 'Snorkel with sea lions'], ['Tortugas gigantes en Santa Cruz', 'Giant tortoises on Santa Cruz'], ['Playa Tortuga Bay', 'Tortuga Bay beach']]],
  ['uyuni', 'Salar de Uyuni', 'Bolivia', 'Bolivia', '🇧🇴', 'world', ['adventure', 'nature'], 45, -20.46, -66.83, 'UYU', [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], [
    ['Efecto espejo en el salar', 'Mirror effect on the salt flat'], ['Lagunas de colores', 'Coloured lagoons'], ['Cementerio de trenes', 'Train cemetery']]],
  ['panama', 'Panamá', 'Panamá', 'Panama', '🇵🇦', 'world', ['beach', 'city', 'nature'], 70, 8.98, -79.52, 'PTY', [12, 1, 2, 3, 4], [
    ['Canal de Panamá en Miraflores', 'Panama Canal at Miraflores'], ['Islas de San Blas', 'San Blas islands'], ['Casco Viejo de noche', 'Casco Viejo at night']]],
  ['guatemala', 'Guatemala (Antigua)', 'Guatemala', 'Guatemala', '🇬🇹', 'world', ['culture', 'nature', 'adventure'], 40, 14.56, -90.73, 'GUA', [11, 12, 1, 2, 3, 4], [
    ['Volcán Acatenango al amanecer', 'Acatenango volcano at sunrise'], ['Lago de Atitlán', 'Lake Atitlán'], ['Calles de colores de Antigua', 'Colourful streets of Antigua']]],
  ['oman', 'Omán (Mascate)', 'Omán', 'Oman', '🇴🇲', 'world', ['nature', 'culture', 'adventure'], 90, 23.59, 58.41, 'MCT', [11, 12, 1, 2, 3], [
    ['Wadi Shab y su cueva', 'Wadi Shab and its cave'], ['Noche en el desierto de Wahiba', 'A night in the Wahiba desert'], ['Gran Mezquita del Sultán Qaboos', 'Sultan Qaboos Grand Mosque']]],
  ['samarkand', 'Samarcanda', 'Uzbekistán', 'Uzbekistan', '🇺🇿', 'world', ['culture', 'food'], 40, 39.65, 66.96, 'SKD', [4, 5, 9, 10], [
    ['Plaza del Registán', 'The Registan'], ['Necrópolis de Shah-i-Zinda', 'Shah-i-Zinda necropolis'], ['Plov en el bazar Siab', 'Plov at Siab bazaar']]],
  ['hokkaido', 'Hokkaido (Sapporo)', 'Japón', 'Japan', '🇯🇵', 'world', ['snow', 'food', 'nature'], 110, 43.06, 141.35, 'CTS', [12, 1, 2, 7, 8], [
    ['Esquí en Niseko', 'Skiing in Niseko'], ['Festival de la nieve de Sapporo', 'Sapporo snow festival'], ['Ramen de miso en Ramen Yokocho', 'Miso ramen in Ramen Yokocho']]],
  // ——— Ampliación (dic.) ———
  ['alicante', 'Alicante', 'España', 'Spain', '🇪🇸', 'spain', ['beach', 'party', 'food'], 60, 38.35, -0.48, 'ALC', WARM, [
    ['Castillo de Santa Bárbara al atardecer', 'Santa Bárbara castle at sunset'], ['Isla de Tabarca en barco', 'Boat trip to Tabarca island'], ['Tardeo en el Barrio', 'Afternoon drinks in El Barrio']]],
  ['girona', 'Costa Brava (Girona)', 'España', 'Spain', '🇪🇸', 'spain', ['beach', 'nature', 'food'], 80, 41.98, 2.82, 'GRO', SUMMER, [
    ['Camino de ronda de Calella a Llafranc', 'Coastal path from Calella to Llafranc'], ['Kayak por las Islas Medes', 'Kayaking around the Medes Islands'], ['Barrio judío y murallas de Girona', 'Girona’s Jewish quarter and walls']]],
  ['pamplona', 'Pamplona', 'España', 'Spain', '🇪🇸', 'spain', ['party', 'food', 'culture'], 70, 42.81, -1.64, 'PNA', [5, 6, 7, 9, 10], [
    ['San Fermín (6-14 de julio)', 'San Fermín festival (6-14 July)'], ['Pintxos en la calle Estafeta', 'Pintxos on Calle Estafeta'], ['Excursión a la selva de Irati', 'Day trip to the Irati forest']]],
  ['rhodes', 'Rodas', 'Grecia', 'Greece', '🇬🇷', 'europe', ['beach', 'culture', 'party'], 75, 36.43, 28.22, 'RHO', WARM, [
    ['Ciudad medieval de Rodas', 'Medieval old town of Rhodes'], ['Acrópolis de Lindos y su playa', 'Lindos acropolis and beach'], ['Playa de Anthony Quinn', 'Anthony Quinn Bay']]],
  ['zagreb', 'Zagreb y Plitvice', 'Croacia', 'Croatia', '🇭🇷', 'europe', ['nature', 'city', 'food'], 60, 45.81, 15.98, 'ZAG', SPRING_AUTUMN, [
    ['Lagos de Plitvice', 'Plitvice Lakes'], ['Mercado de Dolac y ciudad alta', 'Dolac market and the Upper Town'], ['Museo de las Relaciones Rotas', 'Museum of Broken Relationships']]],
  ['gothenburg', 'Gotemburgo', 'Suecia', 'Sweden', '🇸🇪', 'europe', ['city', 'food', 'nature'], 105, 57.71, 11.97, 'GOT', SUMMER, [
    ['Ferry por el archipiélago', 'Ferry around the archipelago'], ['Fika en Haga', 'Fika in Haga'], ['Parque Liseberg', 'Liseberg amusement park']]],
  ['galway', 'Galway y los acantilados de Moher', 'Irlanda', 'Ireland', '🇮🇪', 'europe', ['nature', 'party', 'culture'], 90, 53.27, -9.05, 'SNN', SUMMER, [
    ['Acantilados de Moher', 'Cliffs of Moher'], ['Música en directo en el Latin Quarter', 'Live music in the Latin Quarter'], ['Islas Aran en bici', 'Cycling the Aran Islands']]],
  ['liverpool', 'Liverpool y Mánchester', 'Reino Unido', 'United Kingdom', '🇬🇧', 'europe', ['city', 'party', 'culture'], 90, 53.41, -2.98, 'LPL', SPRING_AUTUMN, [
    ['Ruta de los Beatles y The Cavern', 'Beatles trail and The Cavern Club'], ['Partido en Anfield u Old Trafford', 'A match at Anfield or Old Trafford'], ['Northern Quarter de Mánchester', 'Manchester’s Northern Quarter']]],
  ['dolomites', 'Dolomitas', 'Italia', 'Italy', '🇮🇹', 'europe', ['snow', 'nature', 'adventure'], 110, 46.54, 11.85, 'VCE', [1, 2, 3, 6, 7, 8, 9, 12], [
    ['Lago di Braies', 'Lago di Braies'], ['Tre Cime di Lavaredo', 'Tre Cime di Lavaredo'], ['Esquí en la Sella Ronda', 'Skiing the Sella Ronda']]],
  ['biarritz', 'Biarritz y País Vasco francés', 'Francia', 'France', '🇫🇷', 'europe', ['beach', 'food', 'adventure'], 100, 43.48, -1.56, 'BIQ', SUMMER, [
    ['Surf en la Grande Plage', 'Surfing at the Grande Plage'], ['San Juan de Luz', 'Saint-Jean-de-Luz'], ['Mercado de Les Halles', 'Les Halles market']]],
  ['tirana', 'Tirana y Berat', 'Albania', 'Albania', '🇦🇱', 'europe', ['culture', 'food', 'party'], 40, 41.33, 19.82, 'TIA', SPRING_AUTUMN, [
    ['Barrio Blloku de noche', 'Blloku district at night'], ['Teleférico de Dajti', 'Dajti cable car'], ['Berat, la ciudad de las mil ventanas', 'Berat, city of a thousand windows']]],
  ['yerevan', 'Ereván', 'Armenia', 'Armenia', '🇦🇲', 'europe', ['culture', 'food', 'nature'], 45, 40.18, 44.51, 'EVN', [4, 5, 6, 9, 10], [
    ['Cascada y vistas al Ararat', 'The Cascade and views of Ararat'], ['Monasterio de Geghard y templo de Garni', 'Geghard monastery and Garni temple'], ['Lago Sevan', 'Lake Sevan']]],
  ['baku', 'Bakú', 'Azerbaiyán', 'Azerbaijan', '🇦🇿', 'europe', ['city', 'culture', 'food'], 55, 40.41, 49.87, 'GYD', [4, 5, 6, 9, 10], [
    ['Ciudad vieja e Icherisheher', 'Old City (Icherisheher)'], ['Centro Heydar Aliyev', 'Heydar Aliyev Centre'], ['Montaña de fuego Yanar Dag', 'Yanar Dag burning mountain']]],
  ['chisinau', 'Moldavia (Chisináu)', 'Moldavia', 'Moldova', '🇲🇩', 'europe', ['food', 'culture', 'party'], 35, 47.01, 28.86, 'KIV', [5, 6, 7, 8, 9, 10], [
    ['Bodegas de Cricova y Mileștii Mici', 'Cricova and Mileștii Mici wine cellars'], ['Monasterio rupestre de Orheiul Vechi', 'Orheiul Vechi cave monastery'], ['Noche en el centro de Chisináu', 'A night out in central Chișinău']]],
  ['faroe', 'Islas Feroe', 'Islas Feroe', 'Faroe Islands', '🇫🇴', 'europe', ['nature', 'adventure'], 140, 62.01, -6.77, 'FAE', [5, 6, 7, 8], [
    ['Lago Sørvágsvatn sobre el mar', 'Lake Sørvágsvatn above the sea'], ['Cascada de Gásadalur', 'Gásadalur waterfall'], ['Frailecillos en Mykines', 'Puffins on Mykines']]],
  ['gibraltar', 'Gibraltar', 'Gibraltar', 'Gibraltar', '🇬🇮', 'europe', ['culture', 'nature', 'beach'], 85, 36.14, -5.35, 'GIB', WARM, [
    ['Subir al Peñón y ver los monos', 'Up the Rock to see the apes'], ['Cueva de San Miguel', 'St Michael’s Cave'], ['Avistamiento de delfines en la bahía', 'Dolphin watching in the bay']]],
  ['prishtina', 'Kosovo (Prizren)', 'Kosovo', 'Kosovo', '🇽🇰', 'europe', ['culture', 'food', 'nature'], 35, 42.21, 20.74, 'PRN', [5, 6, 7, 8, 9], [
    ['Puente otomano y fortaleza de Prizren', 'Ottoman bridge and Prizren fortress'], ['Monasterio de Dečani', 'Dečani monastery'], ['Cafés de Pristina', 'Prishtina’s café culture']]],
  ['doha', 'Doha', 'Catar', 'Qatar', '🇶🇦', 'world', ['city', 'culture', 'adventure'], 110, 25.29, 51.53, 'DOH', [11, 12, 1, 2, 3], [
    ['Museo de Arte Islámico', 'Museum of Islamic Art'], ['Dunas y mar interior de Khor Al Adaid', 'Dunes of the Khor Al Adaid inland sea'], ['Souq Waqif de noche', 'Souq Waqif at night']]],
  ['luangprabang', 'Laos (Luang Prabang)', 'Laos', 'Laos', '🇱🇦', 'world', ['culture', 'nature'], 35, 19.89, 102.13, 'LPQ', [11, 12, 1, 2, 3], [
    ['Cascadas de Kuang Si', 'Kuang Si waterfalls'], ['Ofrenda a los monjes al amanecer', 'Morning alms giving'], ['Mercado nocturno y monte Phousi', 'Night market and Mount Phousi']]],
  ['hoian', 'Hoi An y Da Nang', 'Vietnam', 'Vietnam', '🇻🇳', 'world', ['beach', 'food', 'culture'], 40, 15.88, 108.33, 'DAD', [2, 3, 4, 5, 6, 7, 8], [
    ['Farolillos de Hoi An de noche', 'Hoi An lanterns at night'], ['Puente Dorado en Ba Na Hills', 'Golden Bridge at Ba Na Hills'], ['Clase de cocina y bánh mì', 'Cooking class and bánh mì']]],
  ['busan', 'Busan', 'Corea del Sur', 'South Korea', '🇰🇷', 'world', ['beach', 'food', 'city'], 75, 35.18, 129.08, 'PUS', [4, 5, 6, 9, 10], [
    ['Pueblo de colores de Gamcheon', 'Gamcheon culture village'], ['Mercado de pescado de Jagalchi', 'Jagalchi fish market'], ['Playa de Haeundae', 'Haeundae beach']]],
  ['mauritius', 'Isla Mauricio', 'Mauricio', 'Mauritius', '🇲🇺', 'world', ['beach', 'nature', 'adventure'], 110, -20.16, 57.5, 'MRU', [4, 5, 6, 9, 10, 11, 12], [
    ['Le Morne y la cascada submarina', 'Le Morne and the underwater waterfall'], ['Tierra de los Siete Colores', 'Seven Coloured Earths'], ['Nadar con delfines en Tamarin', 'Swimming with dolphins in Tamarin']]],
  ['seychelles', 'Seychelles', 'Seychelles', 'Seychelles', '🇸🇨', 'world', ['beach', 'nature'], 160, -4.62, 55.45, 'SEZ', [4, 5, 10, 11], [
    ['Anse Source d’Argent en La Digue', 'Anse Source d’Argent on La Digue'], ['Vallée de Mai en Praslin', 'Vallée de Mai on Praslin'], ['Snorkel con tortugas', 'Snorkelling with turtles']]],
  ['namibia', 'Namibia (Sossusvlei)', 'Namibia', 'Namibia', '🇳🇦', 'world', ['adventure', 'nature'], 90, -22.56, 17.08, 'WDH', [5, 6, 7, 8, 9, 10], [
    ['Dunas rojas de Sossusvlei', 'Red dunes of Sossusvlei'], ['Safari en Etosha', 'Safari in Etosha'], ['Deadvlei al amanecer', 'Deadvlei at sunrise']]],
  ['madagascar', 'Madagascar', 'Madagascar', 'Madagascar', '🇲🇬', 'world', ['nature', 'adventure', 'beach'], 50, -18.88, 47.51, 'TNR', [4, 5, 6, 7, 8, 9, 10], [
    ['Avenida de los Baobabs', 'Avenue of the Baobabs'], ['Lémures en Andasibe', 'Lemurs in Andasibe'], ['Playas de Nosy Be', 'Beaches of Nosy Be']]],
  ['senegal', 'Senegal (Dakar)', 'Senegal', 'Senegal', '🇸🇳', 'world', ['culture', 'beach', 'party'], 50, 14.69, -17.45, 'DSS', [11, 12, 1, 2, 3, 4, 5], [
    ['Isla de Gorée', 'Gorée island'], ['Lago Rosa', 'Pink Lake (Lac Rose)'], ['Música en directo en Dakar', 'Live music in Dakar']]],
  ['puertorico', 'Puerto Rico', 'Puerto Rico', 'Puerto Rico', '🇵🇷', 'world', ['beach', 'party', 'nature'], 100, 18.47, -66.11, 'SJU', [12, 1, 2, 3, 4], [
    ['Viejo San Juan', 'Old San Juan'], ['Bahía bioluminiscente de Vieques', 'Bioluminescent bay in Vieques'], ['Selva de El Yunque', 'El Yunque rainforest']]],
  ['jamaica', 'Jamaica', 'Jamaica', 'Jamaica', '🇯🇲', 'world', ['beach', 'party', 'nature'], 90, 18.47, -77.92, 'MBJ', [12, 1, 2, 3, 4], [
    ['Atardecer en Rick’s Café (Negril)', 'Sunset at Rick’s Café (Negril)'], ['Cataratas del río Dunn', 'Dunn’s River Falls'], ['Ruta de Bob Marley en Kingston', 'Bob Marley trail in Kingston']]],
  ['bahamas', 'Bahamas', 'Bahamas', 'Bahamas', '🇧🇸', 'world', ['beach', 'nature'], 150, 25.05, -77.35, 'NAS', [12, 1, 2, 3, 4, 5], [
    ['Cerdos nadadores de Exuma', 'Swimming pigs of Exuma'], ['Playa rosa de Harbour Island', 'Pink sand of Harbour Island'], ['Snorkel en Thunderball Grotto', 'Snorkelling at Thunderball Grotto']]],
  ['mongolia', 'Mongolia', 'Mongolia', 'Mongolia', '🇲🇳', 'world', ['adventure', 'nature'], 50, 47.89, 106.91, 'UBN', [6, 7, 8, 9], [
    ['Noche en un ger nómada', 'A night in a nomad ger'], ['Festival Naadam (julio)', 'Naadam festival (July)'], ['Desierto del Gobi en camello', 'Camel ride in the Gobi']]],
  ['kyrgyzstan', 'Kirguistán', 'Kirguistán', 'Kyrgyzstan', '🇰🇬', 'world', ['adventure', 'nature'], 35, 42.87, 74.59, 'FRU', [6, 7, 8, 9], [
    ['Lago Song-Kul a caballo', 'Song-Kul lake on horseback'], ['Cañón de Skazka', 'Skazka (Fairy Tale) canyon'], ['Lago Issyk-Kul', 'Lake Issyk-Kul']]],
  ['almaty', 'Almaty', 'Kazajistán', 'Kazakhstan', '🇰🇿', 'world', ['nature', 'city', 'snow'], 50, 43.24, 76.89, 'ALA', [1, 2, 6, 7, 8, 9], [
    ['Cañón de Charyn', 'Charyn canyon'], ['Gran Lago de Almaty', 'Big Almaty Lake'], ['Esquí en Shymbulak', 'Skiing at Shymbulak']]],
  ['fiji', 'Fiyi', 'Fiyi', 'Fiji', '🇫🇯', 'world', ['beach', 'nature', 'adventure'], 120, -17.76, 177.44, 'NAN', [5, 6, 7, 8, 9, 10], [
    ['Islas Yasawa en barco', 'Yasawa islands by boat'], ['Snorkel con mantas', 'Snorkelling with manta rays'], ['Ceremonia del kava en un poblado', 'Kava ceremony in a village']]],
  ['borabora', 'Polinesia (Bora Bora)', 'Polinesia Francesa', 'French Polynesia', '🇵🇫', 'world', ['beach', 'nature'], 220, -16.5, -151.74, 'BOB', [5, 6, 7, 8, 9, 10], [
    ['Laguna de Bora Bora en lancha', 'Boat tour of the Bora Bora lagoon'], ['Nadar con rayas y tiburones de arrecife', 'Swimming with rays and reef sharks'], ['Ferry a Moorea', 'Ferry to Moorea']]],
  ['roatan', 'Roatán', 'Honduras', 'Honduras', '🇭🇳', 'world', ['beach', 'adventure'], 70, 16.32, -86.54, 'RTB', [2, 3, 4, 5, 6, 7, 8], [
    ['Buceo en el arrecife mesoamericano', 'Diving the Mesoamerican reef'], ['Playa de West Bay', 'West Bay beach'], ['Cayos Cochinos', 'Cayos Cochinos']]],
  ['belize', 'Belice', 'Belice', 'Belize', '🇧🇿', 'world', ['beach', 'adventure', 'culture'], 90, 17.5, -88.2, 'BZE', [12, 1, 2, 3, 4], [
    ['Gran Agujero Azul', 'The Great Blue Hole'], ['Caye Caulker en bici', 'Caye Caulker by bike'], ['Cueva ATM y ruinas mayas', 'ATM cave and Mayan ruins']]],
  ['nicaragua', 'Nicaragua (Granada)', 'Nicaragua', 'Nicaragua', '🇳🇮', 'world', ['nature', 'adventure', 'beach'], 40, 11.93, -85.96, 'MGA', [12, 1, 2, 3, 4], [
    ['Sandboard en el volcán Cerro Negro', 'Volcano boarding on Cerro Negro'], ['Isla de Ometepe', 'Ometepe island'], ['Surf en San Juan del Sur', 'Surfing in San Juan del Sur']]],
  ['oaxaca', 'Oaxaca', 'México', 'Mexico', '🇲🇽', 'world', ['food', 'culture'], 45, 17.07, -96.73, 'OAX', [10, 11, 12, 1, 2, 3], [
    ['Mercado 20 de Noviembre y mole', 'Mercado 20 de Noviembre and mole'], ['Hierve el Agua', 'Hierve el Agua'], ['Día de Muertos (1-2 nov.)', 'Day of the Dead (1-2 Nov)']]],
  ['salvador', 'Salvador de Bahía', 'Brasil', 'Brazil', '🇧🇷', 'world', ['beach', 'party', 'culture'], 55, -12.97, -38.5, 'SSA', [9, 10, 11, 12, 1, 2], [
    ['Pelourinho y tambores', 'Pelourinho and its drummers'], ['Morro de São Paulo', 'Morro de São Paulo'], ['Carnaval de Salvador', 'Salvador carnival']]],
  ['lima', 'Lima', 'Perú', 'Peru', '🇵🇪', 'world', ['food', 'city', 'culture'], 60, -12.05, -77.04, 'LIM', [12, 1, 2, 3, 4], [
    ['Ceviche en Miraflores', 'Ceviche in Miraflores'], ['Barranco al atardecer', 'Barranco at sunset'], ['Islas Ballestas y oasis de Huacachina', 'Ballestas islands and Huacachina oasis']]],
  ['mendoza', 'Mendoza', 'Argentina', 'Argentina', '🇦🇷', 'world', ['food', 'nature', 'adventure'], 55, -32.89, -68.83, 'MDZ', [3, 4, 10, 11, 12], [
    ['Bodegas de Luján de Cuyo en bici', 'Cycling the Luján de Cuyo wineries'], ['Mirador del Aconcagua', 'Aconcagua viewpoint'], ['Rafting en el río Mendoza', 'Rafting on the Mendoza river']]],
  ['chefchaouen', 'Chefchaouen y Tánger', 'Marruecos', 'Morocco', '🇲🇦', 'world', ['culture', 'nature'], 40, 35.17, -5.27, 'TNG', [3, 4, 5, 6, 9, 10], [
    ['Perderse por la medina azul', 'Getting lost in the blue medina'], ['Cascadas de Akchour', 'Akchour waterfalls'], ['Kasbah y cafés de Tánger', 'Tangier’s kasbah and cafés']]],
  ['luxor', 'Luxor y crucero por el Nilo', 'Egipto', 'Egypt', '🇪🇬', 'world', ['culture', 'adventure'], 50, 25.69, 32.64, 'LXR', WINTER_SUN, [
    ['Globo al amanecer sobre el Valle de los Reyes', 'Sunrise balloon over the Valley of the Kings'], ['Templo de Karnak', 'Karnak temple'], ['Crucero hasta Asuán', 'Cruise to Aswan']]],
  ['neworleans', 'Nueva Orleans', 'Estados Unidos', 'United States', '🇺🇸', 'world', ['party', 'food', 'culture'], 130, 29.95, -90.07, 'MSY', [2, 3, 4, 10, 11], [
    ['Jazz en Frenchmen Street', 'Jazz on Frenchmen Street'], ['Beignets en el Café du Monde', 'Beignets at Café du Monde'], ['Excursión por los pantanos', 'Swamp tour']]],
  ['banff', 'Banff y Rocosas', 'Canadá', 'Canada', '🇨🇦', 'world', ['nature', 'snow', 'adventure'], 130, 51.18, -115.57, 'YYC', [1, 2, 3, 6, 7, 8, 9, 12], [
    ['Lago Moraine y Louise', 'Moraine Lake and Lake Louise'], ['Icefields Parkway', 'Icefields Parkway'], ['Esquí en Sunshine Village', 'Skiing at Sunshine Village']]],
]

/** Nombre en inglés de los destinos cuyo nombre cambia (el resto se escribe igual). */
const CITY_EN: Record<string, string> = {
  seville: 'Seville',
  lisbon: 'Lisbon',
  porto: 'Porto',
  rome: 'Rome',
  florence: 'Florence',
  venice: 'Venice',
  naples: 'Naples & Amalfi',
  palermo: 'Sicily (Palermo)',
  paris: 'Paris',
  nice: 'Nice & the Riviera',
  amsterdam: 'Amsterdam',
  brussels: 'Brussels & Bruges',
  berlin: 'Berlin',
  munich: 'Munich',
  prague: 'Prague',
  vienna: 'Vienna',
  krakow: 'Kraków',
  sofia: 'Sofia',
  london: 'London',
  edinburgh: 'Edinburgh',
  dublin: 'Dublin',
  copenhagen: 'Copenhagen',
  stockholm: 'Stockholm',
  reykjavik: 'Iceland',
  zurich: 'Zurich & the Alps',
  athens: 'Athens',
  split: 'Split & Hvar',
  istanbul: 'Istanbul',
  andorra: 'Andorra / Pyrenees',
  cairo: 'Cairo',
  nyc: 'New York',
  mexico: 'Mexico City',
  cancun: 'Cancún & Tulum',
  rio: 'Rio de Janeiro',
  cusco: 'Cusco & Machu Picchu',
  tokyo: 'Tokyo',
  seoul: 'Seoul',
  bangkok: 'Bangkok & islands',
  hanoi: 'Vietnam (Hanoi)',
  dubai: 'Dubai',
  capetown: 'Cape Town',
  cadiz: 'Cádiz & Tarifa',
  milan: 'Milan & Lake Como',
  sardinia: 'Sardinia',
  bologna: 'Bologna',
  bordeaux: 'Bordeaux',
  provence: 'Marseille & Provence',
  hamburg: 'Hamburg',
  cologne: 'Cologne',
  crete: 'Crete',
  corfu: 'Corfu',
  albania: 'Albanian Riviera',
  ljubljana: 'Ljubljana & Bled',
  tallinn: 'Tallinn',
  tromso: 'Tromsø (northern lights)',
  bergen: 'Bergen & fjords',
  lapland: 'Lapland (Rovaniemi)',
  cappadocia: 'Cappadocia',
  fes: 'Fez',
  petra: 'Jordan (Petra)',
  losangeles: 'Los Angeles',
  lasvegas: 'Las Vegas & Grand Canyon',
  havana: 'Havana',
  kyoto: 'Kyoto',
  phuket: 'Phuket & Krabi',
  sydney: 'Sydney',
  cordoba: 'Córdoba',
  warsaw: 'Warsaw',
  vilnius: 'Vilnius',
  brasov: 'Transylvania (Brașov)',
  belgrade: 'Belgrade',
  sarajevo: 'Sarajevo & Mostar',
  luxembourg: 'Luxembourg',
  cyprus: 'Cyprus (Paphos)',
  tbilisi: 'Tbilisi',
  salzburg: 'Salzburg',
  lucerne: 'Lucerne',
  verona: 'Verona & Lake Garda',
  strasbourg: 'Strasbourg',
  corsica: 'Corsica',
  hawaii: 'Hawaii (Honolulu)',
  jaipur: 'Rajasthan (Jaipur)',
  maldives: 'Maldives',
  singapore: 'Singapore',
  shanghai: 'Shanghai',
  beijing: 'Beijing',
  taipei: 'Taipei',
  siemreap: 'Angkor (Siem Reap)',
  kathmandu: 'Nepal (Kathmandu)',
  zanzibar: 'Zanzibar',
  kenya: 'Kenya (safari)',
  tunisia: 'Tunisia',
  capeverde: 'Cape Verde',
  montevideo: 'Montevideo & Punta del Este',
  galapagos: 'Galápagos',
  uyuni: 'Uyuni Salt Flat',
  panama: 'Panama',
  oman: 'Oman (Muscat)',
  samarkand: 'Samarkand',
  girona: 'Costa Brava (Girona)',
  rhodes: 'Rhodes',
  zagreb: 'Zagreb & Plitvice',
  gothenburg: 'Gothenburg',
  galway: 'Galway & the Cliffs of Moher',
  liverpool: 'Liverpool & Manchester',
  dolomites: 'Dolomites',
  biarritz: 'Biarritz & French Basque Country',
  tirana: 'Tirana & Berat',
  yerevan: 'Yerevan',
  baku: 'Baku',
  chisinau: 'Moldova (Chișinău)',
  faroe: 'Faroe Islands',
  luangprabang: 'Laos (Luang Prabang)',
  hoian: 'Hoi An & Da Nang',
  mauritius: 'Mauritius',
  senegal: 'Senegal (Dakar)',
  kyrgyzstan: 'Kyrgyzstan',
  fiji: 'Fiji',
  borabora: 'French Polynesia (Bora Bora)',
  belize: 'Belize',
  salvador: 'Salvador (Bahia)',
  chefchaouen: 'Chefchaouen & Tangier',
  luxor: 'Luxor & Nile cruise',
  neworleans: 'New Orleans',
  banff: 'Banff & the Rockies',
  chile: 'Santiago (Chile)',
  patagonia: 'Patagonia (El Calafate)',
  guatemala: 'Guatemala (Antigua)',
  hokkaido: 'Hokkaido (Sapporo)',
  highlands: 'Highlands (Inverness)',
  palawan: 'Palawan (El Nido)',
  namibia: 'Namibia (Sossusvlei)',
  prishtina: 'Kosovo (Prizren)',
  nicaragua: 'Nicaragua (Granada)',
  algarve: 'Algarve (Lagos)',
  puglia: 'Puglia (Bari)',
  cartagena: 'Cartagena (Colombia)',
  santiago: 'Santiago de Compostela',
}

export const DESTINATIONS: Destination[] = ROWS.map(
  ([id, city, es, en, flag, region, tags, daily, lat, lon, iata, months, ideas]) => ({
    id, city, cityEn: CITY_EN[id] ?? city, country: { es, en }, flag, region, tags, daily, lat, lon, iata, months,
    ideas: ideas.map(([e, n]) => ({ es: e, en: n })),
  }),
)

/** Nombre del destino en el idioma de la interfaz. */
export const cityName = (d: Destination, lang: 'es' | 'en') => (lang === 'en' ? d.cityEn : d.city)

const BY_NAME = new Map<string, Destination>()
for (const d of DESTINATIONS) {
  BY_NAME.set(d.city, d)
  BY_NAME.set(d.cityEn, d)
}

/** Nombre de una ciudad guardada en el idioma `lang`, si es un destino de la lista (si no, tal cual). */
export function localCity(name: string, lang: 'es' | 'en'): string {
  const d = BY_NAME.get(name)
  return d ? cityName(d, lang) : name
}
