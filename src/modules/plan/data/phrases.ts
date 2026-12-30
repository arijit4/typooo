/**
 * Hand-written practice material. Each list only uses keys taught by the day
 * that first draws from it (checked by plan/logic.test.ts).
 */

export const NAMES = (
  "Alice Ben Carla David Elena Farid Grace Hana Isaac Julia Kofi Lena Mateo Nadia Omar Priya Quinn Rosa Sam Tara " +
  "Umar Vera Wren Xavier Yusuf Zara London Paris Tokyo Cairo Lima Oslo Delhi Kyoto Berlin Madrid Nairobi Toronto " +
  "Sydney Dhaka Seoul Monday Friday April June August Europe Asia Africa Amazon Nile Everest Sahara Pacific Atlantic"
).split(" ");

export const ACRONYMS = (
  "NASA HTTP JSON HTML USB PDF FAQ DIY ASAP CEO GPS LED RAM CPU URL API SQL XML UNESCO NATO " +
  "OK TV PC ID EU UK USA WIFI LAN VPN ZIP JPEG"
).split(" ");

export const TITLES = [
  "The Old Man and the Sea",
  "A Tale of Two Cities",
  "The Wind in the Willows",
  "Pride and Prejudice",
  "The Secret Garden",
  "Around the World in Eighty Days",
  "The Call of the Wild",
  "Alice Through the Looking Glass",
  "The Jungle Book",
  "War of the Worlds",
  "Little Women",
  "The Time Machine",
  "Great Expectations",
  "The Count of Monte Cristo",
];

export const CAP_SENTENCES = [
  "Nina and Omar flew from Oslo to Cairo in May.",
  "Every Monday, Sam calls Priya in New Delhi.",
  "The Nile, the Amazon and the Volga are long rivers.",
  "Julia met David at King Street Station.",
  "Kofi Annan was born in Ghana.",
  "In June, Lena drives from Paris to Rome.",
  "Mount Everest sits between Nepal and Tibet.",
  "Grace Hopper worked for the US Navy.",
  "Tara, Wren and Yusuf study at Oxford.",
  "The Red Sea lies between Africa and Asia.",
  "Ask Hana if Friday or Sunday works for Ben.",
  "We saw Big Ben, Tower Bridge and Hyde Park.",
  "Marie Curie moved from Warsaw to Paris.",
  "Xavier, Zara and Quinn took the Eurostar to London.",
  "Our Tokyo team meets the Berlin team in April.",
  "Alan Turing and Ada Lovelace loved puzzles.",
];

export const NUMBER_SENTENCES = [
  "The train leaves platform 9 at 1845.",
  "She ran 42 km in under 4 hours.",
  "Room 307 is on the 3rd floor.",
  "Order 128 of the 250 ml bottles.",
  "The city was founded in 1608.",
  "Water boils at 100 degrees and freezes at 0.",
  "He scored 96 out of 100 on the quiz.",
  "Flight 759 lands at gate 26.",
  "The box weighs 3.5 kg and costs 70 dollars.",
  "Pi starts 3.14159 and never ends.",
  "Our code is 5082, not 5028.",
  "About 71 percent of Earth is water.",
];

export const PUNCT_WORDS = [
  "don't", "it's", "we're", "can't", "you'll", "I'm", "they've", "o'clock", '"yes"', '"no"', '"maybe"', "why?", "how?", "when?",
  "stop!", "wow!", "go!", "note:", "today:", "warning:", "well-known", "self-made", "up-to-date", "part-time", "twenty-one",
  "she'd", "let's", '"hello,"', "really?", "done!",
];

export const PUNCT_SENTENCES = [
  '"Where did you put the keys?" asked Tom.',
  "It's easy to rush, but don't!",
  "We need three things: time, focus and patience.",
  "Isn't that a well-known fact?",
  '"Wait!" she shouted. "You\'ve dropped your ticket!"',
  "The part-time job starts at 9:30; don't be late.",
  "Can't we try again? Of course we can!",
  "His advice was simple: slow down.",
  "I'm sure they'll say, \"Yes, let's do it.\"",
  "Who's ready for the state-of-the-art tour?",
];

export const SYMBOL_PAIRS = [
  "(a)", "[0]", "{}", "<b>", "()", "[i]", "{id}", "<p>", "(x, y)", "[a, b]", "{key: 1}", "<br/>", "f()", "arr[n]", "</div>",
  "(yes)", "[no]", "{ ok }",
];

export const SYMBOL_EVERYDAY = [
  "user@mail.com", "#launch", "50%", "$9.99", "A&B", "5*3", "~/docs", "snake_case", "x^2", "C#", "@team", "100%", "$40",
  "a|b", "C:\\temp", "#42", "R&D", "+1", "=SUM(A1)", "`npm run`",
];

export const SYMBOL_LINES = [
  "total += price * qty;",
  "if (a >= 10 && b <= 5) {}",
  "const url = `${host}/api`;",
  "x = y !== z ? 1 : 0;",
  "name ||= \"guest\";",
  "count %= 60;",
  "<a href=\"/home\">Home</a>",
  "mask = flags & ~bit ^ 3;",
  "rows.map((r) => r.id);",
  "sum = [1, 2, 3];",
];
