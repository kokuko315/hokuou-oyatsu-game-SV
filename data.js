const GAME_DATA = {
  id: "sweden",
  name: "スウェーデン",
  passcode: "FIKA2027",
  partyKeyword: "KANEL",

  // アナログ絵を用意したら true にすると images/ 内のPNGを表示します
  useImageFiles: false,
  images: {
    normal: "images/normal.png",
    happy: "images/happy.png",
    eat: "images/eat.png"
  },

  // プロトタイプ用の軽量仮立ち絵（SVG）
  getPlaceholderSvg(mood = "normal") {
    const eyes = mood === "happy"
      ? `<path d="M76 92 Q84 82 92 92" fill="none" stroke="#2d3748" stroke-width="3.5" stroke-linecap="round"/>
         <path d="M108 92 Q116 82 124 92" fill="none" stroke="#2d3748" stroke-width="3.5" stroke-linecap="round"/>`
      : mood === "eat"
      ? `<circle cx="84" cy="90" r="4" fill="#2d3748"/><circle cx="116" cy="90" r="4" fill="#2d3748"/>
         <circle cx="75" cy="101" r="6" fill="#feb2b2" opacity="0.7"/><circle cx="125" cy="101" r="6" fill="#feb2b2" opacity="0.7"/>`
      : `<circle cx="84" cy="90" r="4.5" fill="#2d3748"/><circle cx="116" cy="90" r="4.5" fill="#2d3748"/>`;

    const mouth = mood === "happy"
      ? `<path d="M90 107 Q100 119 110 107" fill="none" stroke="#2d3748" stroke-width="3.5" stroke-linecap="round"/>`
      : mood === "eat"
      ? `<ellipse cx="100" cy="110" rx="7" ry="6" fill="#e53e3e"/>`
      : `<path d="M93 110 Q100 113 107 110" fill="none" stroke="#2d3748" stroke-width="3" stroke-linecap="round"/>`;

    return `
      <svg viewBox="0 0 200 250">
        <!-- 体（青ベース＋黄色の北欧クロス風ライン） -->
        <path d="M48 235 C48 165 65 148 100 148 C135 148 152 165 152 235 Z" fill="#2b6cb0" stroke="#1a365d" stroke-width="3"/>
        <rect x="82" y="150" width="12" height="83" fill="#ecc94b"/>
        <rect x="52" y="185" width="96" height="12" fill="#ecc94b"/>
        <!-- 顔 -->
        <circle cx="100" cy="92" r="44" fill="#fffaf0" stroke="#2d3748" stroke-width="3"/>
        <!-- ブロンド風の髪パーツ -->
        <path d="M56 88 C56 48 144 48 144 88 C136 66 116 62 100 72 C84 62 64 66 56 88 Z" fill="#f6e05e" stroke="#2d3748" stroke-width="3" stroke-linejoin="round"/>
        <!-- メガネ風フレーム -->
        <rect x="70" y="80" width="26" height="18" rx="4" fill="none" stroke="#4a5568" stroke-width="2.5"/>
        <rect x="104" y="80" width="26" height="18" rx="4" fill="none" stroke="#4a5568" stroke-width="2.5"/>
        <line x1="96" y1="89" x2="104" y2="89" stroke="#4a5568" stroke-width="2.5"/>
        ${eyes}
        ${mouth}
      </svg>`;
  },

  tapLines: [
    "ん？どうかしたか？",
    "冷蔵庫におやつが入ってたら、いつでも食べるぞ。",
    "材料が足りなくなったらクイズでコインを集めようか。",
    "無理せずゆっくりしていけよ。"
  ],
  givePops: ["Tack!", "Gott!!", "うまい…！", "Tack så mycket!", "最高だ！"],
  idlePops: ["おやつ食べたい!!", "godis!!", "fika…?", "むしゃむしゃ…", "甘いもの…"],
  idleFridgePops: ["冷蔵庫におやつが…！", "食べていいか？", "godis!!"],

  quizzes: [
    { id: "q1", q: "スウェーデンの甘いお菓子とコーヒーを楽しむ習慣は？", choices: ["フィーカ", "シエスタ", "ハイティー"], a: 0 },
    { id: "q2", q: "スウェーデン発祥の世界的家具ブランドは？", choices: ["IKEA", "無印良品", "ニトリ"], a: 0 },
    { id: "q3", q: "シナモンロールによく使われる爽やかな香りのスパイスは？", choices: ["カルダモン", "八角", "わさび"], a: 0 },
    { id: "q4", q: "夏至祭で人々が周りを踊る花飾りの柱は何と呼ばれる？", choices: ["メイポール", "トーテムポール", "クリスマスツリー"], a: 0 },
    { id: "q5", q: "スウェーデンの国旗に使われている2色は？", choices: ["青と黄色", "赤と白", "青と白"], a: 0 },
    { id: "q6", q: "ミートボールに添える定番の赤いジャムは？", choices: ["リンゴンベリー", "いちご", "ブルーベリー"], a: 0 },
    { id: "q7", q: "ノーベル賞の授賞式が行われるスウェーデンの都市は？", choices: ["ストックホルム", "ヨーテボリ", "マルメ"], a: 0 },
    { id: "q8", q: "スウェーデンの伝統的な赤い木彫りの馬の民芸品は？", choices: ["ダーラナホース", "トロル", "ムーミン"], a: 0 },
    { id: "q9", q: "土曜日にお菓子をまとめ買いして食べる習慣は？", choices: ["ルーダグスゴディス", "フィーカ", "ユールボード"], a: 0 },
    { id: "q10", q: "聖ルシア祭で頭にキャンドルの冠をのせて配る黄色いパンは？", choices: ["ルッセカット", "プレッツェル", "クロワッサン"], a: 0 },
    { id: "q11", q: "スウェーデンの首都ストックホルムは何と呼ばれることがある？", choices: ["北欧のヴェネツィア", "森の都", "氷の都"], a: 0 },
    { id: "q12", q: "クリスマス時期に楽しむ北欧の伝統的な祝宴ビュッフェは？", choices: ["ユールボード", "スモーガスボード", "オクトーバーフェスト"], a: 0 }
  ],

  materials: [
    { id: "flour", name: "小麦粉", cost: 1 },
    { id: "butter", name: "バター", cost: 1 },
    { id: "sugar", name: "砂糖", cost: 1 },
    { id: "cinnamon", name: "シナモン", cost: 2 },
    { id: "cardamom", name: "カルダモン", cost: 2 }
  ],

  recipes: [
    {
      id: "sv_r1",
      name: "カルダモン香るシナモンロール",
      isFree: true,
      recipeCost: 3,
      need: { flour: 1, butter: 1, cinnamon: 1 },
      ingredients: "強力粉200g、バター30g、砂糖30g、牛乳120ml、ドライイースト3g、シナモン・カルダモン適量",
      steps: "1. 生地をこねて約40分一次発酵させる。\n2. めん棒で伸ばし、溶かしバター・砂糖・シナモンを塗って巻く。\n3. 輪切りにして二次発酵後、200℃のオーブンで12分焼く。",
      memos: {
        2: "【2回あげたメモ】生地にカルダモンを少し混ぜると一気に本場の香りになるぞ。",
        3: "【3回目アレンジ】仕上げにざらめ（パールシュガー代用）を振ると食感が良くなる。",
        5: "【5回達成マスター】お前の作るシナモンロールが一番だ。ユールボードの合言葉は『KANEL』だ。"
      }
    },
    {
      id: "sv_r2",
      name: "ハッロングロットル（ラズベリークッキー）",
      isFree: false,
      recipeCost: 5,
      need: { flour: 1, butter: 1, sugar: 1 },
      ingredients: "薄力粉120g、バター100g、砂糖45g、片栗粉大さじ1（コーンスターチ代用）、ラズベリージャム適量",
      steps: "1. 室温に戻したバターと砂糖をすり混ぜ、粉類をさっくり混ぜる。\n2. 丸めて中央にくぼみを作り、ジャムをのせる。\n3. 180℃で約12〜15分焼く。",
      memos: {
        2: "【2回あげたメモ】日本の片栗粉を少し混ぜると、ほろっとした食感が出しやすい。",
        3: "【3回目アレンジ】ジャムをリンゴンベリーやブルーベリーに変えても美味しいぞ。"
      }
    }
  ]
};
