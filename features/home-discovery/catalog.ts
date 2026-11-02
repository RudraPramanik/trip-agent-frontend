export type DiscoveryCard = {
  id: string;
  placeName: string;
  line: string;
  imageUrl: string;
  credit: string;
  /** Alt text. Always the place name. */
  alt: string;
  width: number;
  height: number;
};

export type DiscoverySection = {
  id: "stay" | "flights" | "eat";
  title: "Stay" | "Flights" | "Eat";
  cards: readonly DiscoveryCard[];
};

const thumb = (path: string, file: string) =>
  `https://upload.wikimedia.org/wikipedia/commons/thumb/${path}/960px-${file}`;

export const discoverySections: readonly DiscoverySection[] = [
  {
    id: "stay",
    title: "Stay",
    cards: [
      {
        id: "stay-kyoto",
        placeName: "Kyoto",
        alt: "Kyoto",
        line: "Plan quiet days around the temple lanes.",
        imageUrl: thumb(
          "6/6b/Kiyomizu-dera%2C_Kyoto%2C_November_2016_-07.jpg",
          "Kiyomizu-dera%2C_Kyoto%2C_November_2016_-07.jpg",
        ),
        credit: "Martin Falbisoner / Wikimedia Commons, CC BY-SA 4.0",
        width: 960,
        height: 1280,
      },
      {
        id: "stay-lisbon",
        placeName: "Lisbon",
        alt: "Lisbon",
        line: "Plan a stay among the hills and trams.",
        imageUrl: thumb(
          "6/62/Tram_28_Lisbon_Portuguese.jpg",
          "Tram_28_Lisbon_Portuguese.jpg",
        ),
        credit: "Ввласенко / Wikimedia Commons, CC BY-SA 4.0",
        width: 960,
        height: 602,
      },
      {
        id: "stay-marrakech",
        placeName: "Marrakech",
        alt: "Marrakech",
        line: "Plan nights around the square.",
        imageUrl: thumb(
          "7/7a/Jamaa_El_Fna%2C_Marrakesh%2C_Morocco%2C_20250124_1804_7017.jpg",
          "Jamaa_El_Fna%2C_Marrakesh%2C_Morocco%2C_20250124_1804_7017.jpg",
        ),
        credit: "Jakub Hałun / Wikimedia Commons, CC BY 4.0",
        width: 960,
        height: 522,
      },
      {
        id: "stay-reykjavik",
        placeName: "Reykjavik",
        alt: "Reykjavik",
        line: "Plan a base before the coast road.",
        imageUrl: thumb(
          "8/81/View_of_Reykjav%C3%ADk_from_Hallgr%C3%ADmskirkja%2C_20230507_1229_5733.jpg",
          "View_of_Reykjav%C3%ADk_from_Hallgr%C3%ADmskirkja%2C_20230507_1229_5733.jpg",
        ),
        credit: "Jakub Hałun / Wikimedia Commons, CC BY-SA 4.0",
        width: 960,
        height: 641,
      },
    ],
  },
  {
    id: "flights",
    title: "Flights",
    cards: [
      {
        id: "flights-tokyo",
        placeName: "Tokyo",
        alt: "Tokyo",
        line: "Plan the city you land in.",
        imageUrl: thumb(
          "3/35/Minato_City%2C_Tokyo%2C_Japan.jpg",
          "Minato_City%2C_Tokyo%2C_Japan.jpg",
        ),
        credit: "David Kernan / Wikimedia Commons, CC BY 4.0",
        width: 960,
        height: 540,
      },
      {
        id: "flights-paris",
        placeName: "Paris",
        alt: "Paris",
        line: "Plan the days after you arrive.",
        imageUrl: thumb(
          "a/a8/Tour_Eiffel_Wikimedia_Commons.jpg",
          "Tour_Eiffel_Wikimedia_Commons.jpg",
        ),
        credit: "Benh LIEU SONG / Wikimedia Commons, public domain",
        width: 960,
        height: 1777,
      },
      {
        id: "flights-istanbul",
        placeName: "Istanbul",
        alt: "Istanbul",
        line: "Plan a stop between continents.",
        imageUrl: thumb(
          "7/77/Blue_Mosque_Courtyard_Dusk_Wikimedia_Commons.jpg",
          "Blue_Mosque_Courtyard_Dusk_Wikimedia_Commons.jpg",
        ),
        credit: "Benh LIEU SONG / Wikimedia Commons, CC BY-SA 3.0",
        width: 960,
        height: 675,
      },
      {
        id: "flights-singapore",
        placeName: "Singapore",
        alt: "Singapore",
        line: "Plan the arrival into a few days.",
        imageUrl: thumb(
          "f/f3/ArtScience_Museum%2C_Marina_Bay_Sands%2C_Singapore.jpg",
          "ArtScience_Museum%2C_Marina_Bay_Sands%2C_Singapore.jpg",
        ),
        credit: "Basile Morin / Wikimedia Commons, CC BY-SA 4.0",
        width: 960,
        height: 640,
      },
    ],
  },
  {
    id: "eat",
    title: "Eat",
    cards: [
      {
        id: "eat-bologna",
        placeName: "Bologna",
        alt: "Bologna",
        line: "Plan meals around the old square.",
        imageUrl: thumb(
          "8/88/Bologna_-_Piazza_Maggiore_from_Palazzo_Comunale.jpg",
          "Bologna_-_Piazza_Maggiore_from_Palazzo_Comunale.jpg",
        ),
        credit: "Ingo Mehling / Wikimedia Commons, CC BY-SA 4.0",
        width: 960,
        height: 523,
      },
      {
        id: "eat-bangkok",
        placeName: "Bangkok",
        alt: "Bangkok",
        line: "Plan where to eat along the alley.",
        imageUrl: thumb(
          "f/f9/Rambutri_Lukas_Bergstrom.jpg",
          "Rambutri_Lukas_Bergstrom.jpg",
        ),
        credit: "Lukas Bergstrom / Wikimedia Commons, CC BY 2.0",
        width: 960,
        height: 720,
      },
      {
        id: "eat-mexico-city",
        placeName: "Mexico City",
        alt: "Mexico City",
        line: "Plan food in the historic center.",
        imageUrl: thumb(
          "5/56/Mexico_City_Metropolitan_Cathedral.jpg",
          "Mexico_City_Metropolitan_Cathedral.jpg",
        ),
        credit: "Jeanne18 / Wikimedia Commons, CC BY-SA 3.0",
        width: 960,
        height: 720,
      },
      {
        id: "eat-lyon",
        placeName: "Lyon",
        alt: "Lyon",
        line: "Plan a table after the river walk.",
        imageUrl: thumb(
          "b/b1/Lyon_from_Fourvi%C3%A8re.jpg",
          "Lyon_from_Fourvi%C3%A8re.jpg",
        ),
        credit: "Mardochee1 / Wikimedia Commons, CC BY-SA 4.0",
        width: 960,
        height: 720,
      },
    ],
  },
];
