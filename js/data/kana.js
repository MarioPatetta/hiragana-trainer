
const hiraganaGroups = {
  basic: [
    ["あ","a"],["い","i"],["う","u"],["え","e"],["お","o"],
    ["か","ka"],["き","ki"],["く","ku"],["け","ke"],["こ","ko"],
    ["さ","sa"],["し","shi"],["す","su"],["せ","se"],["そ","so"],
    ["た","ta"],["ち","chi"],["つ","tsu"],["て","te"],["と","to"],
    ["な","na"],["に","ni"],["ぬ","nu"],["ね","ne"],["の","no"],
    ["は","ha"],["ひ","hi"],["ふ","fu"],["へ","he"],["ほ","ho"],
    ["ま","ma"],["み","mi"],["む","mu"],["め","me"],["も","mo"],
    ["や","ya"],["ゆ","yu"],["よ","yo"],
    ["ら","ra"],["り","ri"],["る","ru"],["れ","re"],["ろ","ro"],
    ["わ","wa"],["を","wo"],["ん","n"]
  ],
  dakuten: [
    ["が","ga"],["ぎ","gi"],["ぐ","gu"],["げ","ge"],["ご","go"],
    ["ざ","za"],["じ","ji"],["ず","zu"],["ぜ","ze"],["ぞ","zo"],
    ["だ","da"],["ぢ","ji"],["づ","zu"],["で","de"],["ど","do"],
    ["ば","ba"],["び","bi"],["ぶ","bu"],["べ","be"],["ぼ","bo"]
  ],
  handakuten: [
    ["ぱ","pa"],["ぴ","pi"],["ぷ","pu"],["ぺ","pe"],["ぽ","po"]
  ],
  combination: [
    ["きゃ","kya"],["きゅ","kyu"],["きょ","kyo"],
    ["しゃ","sha"],["しゅ","shu"],["しょ","sho"],
    ["ちゃ","cha"],["ちゅ","chu"],["ちょ","cho"],
    ["にゃ","nya"],["にゅ","nyu"],["にょ","nyo"],
    ["ひゃ","hya"],["ひゅ","hyu"],["ひょ","hyo"],
    ["みゃ","mya"],["みゅ","myu"],["みょ","myo"],
    ["りゃ","rya"],["りゅ","ryu"],["りょ","ryo"],
    ["ぎゃ","gya"],["ぎゅ","gyu"],["ぎょ","gyo"],
    ["じゃ","ja"],["じゅ","ju"],["じょ","jo"],
    ["びゃ","bya"],["びゅ","byu"],["びょ","byo"],
    ["ぴゃ","pya"],["ぴゅ","pyu"],["ぴょ","pyo"]
  ]
};

// Convert Hiragana characters to their Katakana equivalents.
// Small kana and combination characters are converted too.
function toKatakana(text) {
  return [...text].map(character => {
    const code = character.codePointAt(0);

    if (code >= 0x3041 && code <= 0x3096) {
      return String.fromCodePoint(code + 0x60);
    }

    return character;
  }).join("");
}

const katakanaGroups = Object.fromEntries(
  Object.entries(hiraganaGroups).map(([group, characters]) => [
    group,
    characters.map(([character, romaji]) => [
      toKatakana(character),
      romaji
    ])
  ])
);

export const groups = {
  ...Object.fromEntries(
    Object.entries(hiraganaGroups).map(([group, characters]) => [
      `hiragana-${group}`,
      characters
    ])
  ),
  ...Object.fromEntries(
    Object.entries(katakanaGroups).map(([group, characters]) => [
      `katakana-${group}`,
      characters
    ])
  )
};

export const categoryGroups = [
  {
    id: "hiragana",
    label: "Hiragana",
    symbol: "あ",
    groups: [
      { id: "hiragana-basic", label: "Basic hiragana" },
      { id: "hiragana-dakuten", label: "Dakuten" },
      { id: "hiragana-handakuten", label: "Handakuten" },
      { id: "hiragana-combination", label: "Combinations" }
    ]
  },
  {
    id: "katakana",
    label: "Katakana",
    symbol: "ア",
    groups: [
      { id: "katakana-basic", label: "Basic katakana" },
      { id: "katakana-dakuten", label: "Dakuten" },
      { id: "katakana-handakuten", label: "Handakuten" },
      { id: "katakana-combination", label: "Combinations" }
    ]
  }
];

export function getCharacters(selectedGroups = ["hiragana-basic"]) {
  const selected = Array.isArray(selectedGroups)
    ? selectedGroups
    : selectedGroups === "all"
      ? Object.keys(groups)
      : [selectedGroups];

  return [...new Set(selected)].flatMap(
    group => groups[group] || []
  );
}
