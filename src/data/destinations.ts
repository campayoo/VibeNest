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
  city: string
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
]

export const DESTINATIONS: Destination[] = ROWS.map(
  ([id, city, es, en, flag, region, tags, daily, lat, lon, iata, months, ideas]) => ({
    id, city, country: { es, en }, flag, region, tags, daily, lat, lon, iata, months,
    ideas: ideas.map(([e, n]) => ({ es: e, en: n })),
  }),
)
