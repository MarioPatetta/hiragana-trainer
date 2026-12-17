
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

export const katakanaSpecialSounds = [
  ["イェ", "ye"],
  ["ウィ", "wi"],
  ["ウェ", "we"],
  ["ウォ", "wo"],

  ["シェ", "she"],
  ["ジェ", "je"],
  ["チェ", "che"],
  ["スィ", "si"],
  ["ズィ", "zi"],

  ["ティ", "ti"],
  ["ディ", "di"],
  ["トゥ", "tu"],
  ["ドゥ", "du"],
  ["テュ", "tyu"],
  ["デュ", "dyu"],

  ["ファ", "fa"],
  ["フィ", "fi"],
  ["フェ", "fe"],
  ["フォ", "fo"],
  ["フュ", "fyu"],
  ["フョ", "fyo"],

  ["クァ", "kwa"],
  ["クィ", "kwi"],
  ["クェ", "kwe"],
  ["クォ", "kwo"],

  ["グァ", "gwa"],
  ["グィ", "gwi"],
  ["グェ", "gwe"],
  ["グォ", "gwo"],

  ["キェ", "kye"],
  ["ニェ", "nye"],
  ["ヒェ", "hye"],

  ["ツァ", "tsa"],
  ["ツィ", "tsi"],
  ["ツェ", "tse"],
  ["ツォ", "tso"],

  ["ヴァ", "va"],
  ["ヴィ", "vi"],
  ["ヴ", "vu"],
  ["ヴェ", "ve"],
  ["ヴォ", "vo"],
  ["ヴュ", "vyu"],
  ["ヴョ", "vyo"]
];


export function toKatakana(text) {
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

katakanaGroups.specialSounds = katakanaSpecialSounds;

// The available writing systems.
export const scriptOptions = [
  {
    id: "hiragana",
    label: "Hiragana",
    symbol: "あ"
  },
  {
    id: "katakana",
    label: "Katakana",
    symbol: "ア"
  }
];

// Character groups shared by both scripts.
// Future script-specific groups can be added here.
export const learningGroups = [
  {
    id: "basic",
    label: "Basic",
    scripts: ["hiragana", "katakana"]
  },
  {
    id: "dakuten",
    label: "Dakuten",
    scripts: ["hiragana", "katakana"]
  },
  {
    id: "handakuten",
    label: "Handakuten",
    scripts: ["hiragana", "katakana"]
  },
  {
    id: "combination",
    label: "Combinations",
    scripts: ["hiragana", "katakana"]
  },
  {
    id: "specialSounds",
    label: "Extended sounds",
    scripts: ["katakana"]
  }
];

// Character data indexed by writing system.
export const groups = {
  hiragana: hiraganaGroups,
  katakana: katakanaGroups
};

// Build the character collection from both selections.
export function getCharacters(selection = {}) {
  const selectedGroups = Array.isArray(selection)
    ? selection
    : selection.groups || ["basic"];

  const selectedScripts = Array.isArray(selection)
    ? ["hiragana"]
    : selection.scripts || ["hiragana"];

  return selectedScripts.flatMap(script =>
    selectedGroups.flatMap(group =>
      groups[script]?.[group] || []
    )
  );
}
