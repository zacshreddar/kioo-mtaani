/**
 * Proverbs for the thank-you email — one is picked at random per supporter.
 * Each carries its origin so nothing is passed off as "an old saying".
 * The original-language line is only included where the wording is certain.
 */
export type Proverb = {
  /** English rendering. */
  text: string;
  /** The saying in its own language, when known. */
  original?: string;
  origin: string;
};

export const PROVERBS: Proverb[] = [
  /* ---------------------------- Swahili ---------------------------- */
  { original: "Haba na haba hujaza kibaba.", text: "Little by little fills the measure.", origin: "Swahili proverb, East Africa" },
  { original: "Kutoa ni moyo, usambe utajiri.", text: "Giving comes from the heart, not from wealth.", origin: "Swahili proverb, East Africa" },
  { original: "Umoja ni nguvu, utengano ni udhaifu.", text: "Unity is strength; division is weakness.", origin: "Swahili proverb, East Africa" },
  { original: "Mkono mmoja haulei mwana.", text: "One hand cannot raise a child.", origin: "Swahili proverb, East Africa" },
  { original: "Mvumilivu hula mbivu.", text: "The patient one eats the ripe fruit.", origin: "Swahili proverb, East Africa" },
  { original: "Penye nia pana njia.", text: "Where there is a will, there is a way.", origin: "Swahili proverb, East Africa" },
  { original: "Pole pole ndio mwendo.", text: "Slowly, slowly — that is the way to travel.", origin: "Swahili proverb, East Africa" },
  { original: "Mwenda pole hajikwai.", text: "He who walks gently does not stumble.", origin: "Swahili proverb, East Africa" },
  { original: "Heri kujikwaa kidole kuliko kujikwaa ulimi.", text: "Better to stumble with the toe than to stumble with the tongue.", origin: "Swahili proverb, East Africa" },
  { original: "Kidole kimoja hakivunji chawa.", text: "One finger cannot crush a louse.", origin: "Swahili proverb, East Africa" },
  { original: "Asiyefunzwa na mamaye hufunzwa na ulimwengu.", text: "The one not taught by their mother will be taught by the world.", origin: "Swahili proverb, East Africa" },

  /* ------------------------- Rest of Africa ------------------------- */
  { original: "Umuntu ngumuntu ngabantu.", text: "A person is a person through other people.", origin: "Zulu proverb, Southern Africa" },
  { text: "When spider webs unite, they can tie up a lion.", origin: "Ethiopian proverb" },
  { text: "Wisdom is like a baobab tree; no one individual can embrace it.", origin: "Akan proverb, Ghana" },
  { original: "Se wo were fi na wosankofa a yenkyi.", text: "It is not wrong to go back for what you have forgotten.", origin: "Akan proverb (Sankofa), Ghana" },

  /* ------------------------------ Asia ------------------------------ */
  { text: "A journey of a thousand miles begins with a single step.", origin: "Laozi, China" },
  { original: "七転び八起き (Nana-korobi ya-oki)", text: "Fall seven times, stand up eight.", origin: "Japanese proverb" },
  { text: "One kind word can warm three winter months.", origin: "Japanese proverb" },
  { original: "Uống nước nhớ nguồn.", text: "When drinking water, remember its source.", origin: "Vietnamese proverb" },
  { original: "Damlaya damlaya göl olur.", text: "Drop by drop, a lake is formed.", origin: "Turkish proverb" },
  { text: "Patience is the key to relief.", origin: "Arabic proverb" },
  { original: "Vasudhaiva Kutumbakam.", text: "The world is one family.", origin: "Sanskrit, from the Maha Upanishad, India" },
  { original: "시작이 반이다 (Sijagi bani-da)", text: "Starting is half the work.", origin: "Korean proverb" },
  { original: "Sedikit demi sedikit, lama-lama menjadi bukit.", text: "Little by little, in time, it becomes a hill.", origin: "Malay and Indonesian proverb" },

  /* ----------------------------- Europe ----------------------------- */
  { original: "Chi va piano, va sano e va lontano.", text: "He who goes slowly goes safely, and goes far.", origin: "Italian proverb" },
  { original: "Petit à petit, l'oiseau fait son nid.", text: "Little by little, the bird builds its nest.", origin: "French proverb" },
  { original: "Aller Anfang ist schwer.", text: "Every beginning is hard.", origin: "German proverb" },
  { original: "Ar scáth a chéile a mhaireann na daoine.", text: "It is in each other's shelter that people live.", origin: "Irish proverb" },
  { original: "Gość w dom, Bóg w dom.", text: "A guest in the house is God in the house.", origin: "Polish proverb" },
  { original: "Повторение — мать учения.", text: "Repetition is the mother of learning.", origin: "Russian proverb" },
  { text: "A society grows great when old men plant trees in whose shade they know they shall never sit.", origin: "Greek proverb" },

  /* ------------------- The Americas and the Pacific ------------------- */
  { original: "Camarón que se duerme, se lo lleva la corriente.", text: "The shrimp that falls asleep is carried off by the current.", origin: "Spanish proverb, Latin America" },
  { original: "Água mole em pedra dura, tanto bate até que fura.", text: "Soft water on hard stone keeps beating until it bores through.", origin: "Portuguese proverb, Brazil" },
  { original: "He aha te mea nui o te ao? He tangata, he tangata, he tangata.", text: "What is the most important thing in the world? It is people, it is people, it is people.", origin: "Māori whakataukī, Aotearoa New Zealand" },
];

export function randomProverb(): Proverb {
  return PROVERBS[Math.floor(Math.random() * PROVERBS.length)];
}
