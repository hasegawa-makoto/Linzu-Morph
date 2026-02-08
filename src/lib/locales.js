export const LOCALES = {
  jp: {
    title: "Linzu-Morph",
    levelLabel: "現在の形態",
    pointsLabel: "ポイント",
    nextLevelLabel: "次の進化まで",
    timeRemainingLabel: "残り時間（目安）",
    abilityLabel: "特殊能力",
    focusModeLabel: "集中モード",
    helpTitle: "Linzu-Morph ルール",
    helpContent: `
      <ul>
        <li><strong>娯楽サイト視聴:</strong> ブラックリストのサイトを見るとポイントが減少（悪へ近づく）。</li>
        <li><strong>自制:</strong> ブラックリスト以外のサイト利用でポイントが増加。</li>
        <li><strong>進化分岐:</strong>
          <ul>
            <li><strong>Nature (自然):</strong> 通常の自制で進化。穏やかな成長。</li>
            <li><strong>Cyber (技術):</strong> 「集中モード」ONで進化。高度な知性へ。</li>
            <li><strong>Chaos (混沌):</strong> 誘惑に負けると進化。予測不能な怪物へ。</li>
          </ul>
        </li>
      </ul>
    `,
    levels: {
      neutral: "ニュートラル (卵)",
      divine_1: "天使 (Lv.1)",
      divine_2: "大天使 (Lv.2)",
      monster_1: "インプ (Lv.1)",
      monster_2: "悪魔 (Lv.2)",
      // Nature Route
      nature_1: "卵 (Nature Lv.1)",
      nature_2: "芽吹き (Nature Lv.2)",
      nature_3: "フェアリー (Nature Lv.3)",
      nature_4: "天使 (Nature Lv.4)",
      nature_5: "神龍 (Nature Lv.5)",
      // Cyber Route
      cyber_1: "ビット (Cyber Lv.1)",
      cyber_2: "回路 (Cyber Lv.2)",
      cyber_3: "ロボット (Cyber Lv.3)",
      cyber_4: "AI (Cyber Lv.4)",
      cyber_5: "シンギュラリティ (Cyber Lv.5)",
      // Chaos Route
      chaos_1: "影 (Chaos Lv.1)",
      chaos_2: "小悪魔 (Chaos Lv.2)",
      chaos_3: "グレムリン (Chaos Lv.3)",
      chaos_4: "獣 (Chaos Lv.4)",
      chaos_5: "ボイドドラゴン (Chaos Lv.5)"
    },
    abilities: {
      neutral: "なし。可能性を秘めている。",
      // Nature
      nature_1: "静寂。心が落ち着く。",
      nature_2: "成長。集中力が少し続く。",
      nature_3: "癒やし。疲れが取れやすくなる。",
      nature_4: "祝福。作業が捗る。",
      nature_5: "超越。完全なる集中。",
      // Cyber
      cyber_1: "計算。論理的思考。",
      cyber_2: "接続。情報処理速度アップ。",
      cyber_3: "自動化。タスクを淡々とこなす。",
      cyber_4: "最適化。無駄がなくなる。",
      cyber_5: "特異点。全てを理解する。",
      // Chaos
      chaos_1: "不安。視界が暗くなる。",
      chaos_2: "悪戯。画面が少し歪む。",
      chaos_3: "混乱。操作が効きにくくなる。",
      chaos_4: "暴走。制御不能。",
      chaos_5: "虚無。全てを飲み込む。"
    },
    buttons: {
      blacklist: "ブラックリスト管理",
      backup: "データ保存",
      restore: "データ復元",
      close: "閉じる",
      save: "保存",
      minimize: "最小化"
    }
  },
  en: {
    title: "Linzu-Morph",
    levelLabel: "Current Form",
    pointsLabel: "Points",
    nextLevelLabel: "Next Evolution",
    timeRemainingLabel: "Time Remaining (Est.)",
    abilityLabel: "Special Ability",
    focusModeLabel: "Focus Mode",
    helpTitle: "Linzu-Morph Rules",
    helpContent: `
      <ul>
        <li><strong>Browsing Entertainment:</strong> Viewing blacklisted sites decreases points (towards Evil).</li>
        <li><strong>Abstinence:</strong> Avoiding blacklisted sites increases points.</li>
        <li><strong>Evolution Paths:</strong>
          <ul>
            <li><strong>Nature:</strong> Evolves through normal abstinence. Gentle growth.</li>
            <li><strong>Cyber:</strong> Evolves via "Focus Mode". Advanced intelligence.</li>
            <li><strong>Chaos:</strong> Evolves by succumbing to temptation. Unpredictable monsters.</li>
          </ul>
        </li>
      </ul>
    `,
    levels: {
      neutral: "Neutral (Egg)",
      divine_1: "Angel (Lv.1)",
      divine_2: "Archangel (Lv.2)",
      monster_1: "Imp (Lv.1)",
      monster_2: "Demon (Lv.2)",
      // Nature Route
      nature_1: "Egg (Nature Lv.1)",
      nature_2: "Sprout (Nature Lv.2)",
      nature_3: "Fairy (Nature Lv.3)",
      nature_4: "Angel (Nature Lv.4)",
      nature_5: "God Dragon (Nature Lv.5)",
      // Cyber Route
      cyber_1: "Bit (Cyber Lv.1)",
      cyber_2: "Circuit (Cyber Lv.2)",
      cyber_3: "Robot (Cyber Lv.3)",
      cyber_4: "AI (Cyber Lv.4)",
      cyber_5: "Singularity (Cyber Lv.5)",
      // Chaos Route
      chaos_1: "Shadow (Chaos Lv.1)",
      chaos_2: "Imp (Chaos Lv.2)",
      chaos_3: "Gremlin (Chaos Lv.3)",
      chaos_4: "Beast (Chaos Lv.4)",
      chaos_5: "Void Dragon (Chaos Lv.5)"
    },
    abilities: {
      neutral: "None. Full of potential.",
      // Nature
      nature_1: "Silence. Calms the mind.",
      nature_2: "Growth. Concentration lasts longer.",
      nature_3: "Healing. Reduces fatigue.",
      nature_4: "Blessing. Work flows smoothly.",
      nature_5: "Transcendence. Perfect focus.",
      // Cyber
      cyber_1: "Calculation. Logical thinking.",
      cyber_2: "Connection. Faster processing.",
      cyber_3: "Automation. Tasks done mechanically.",
      cyber_4: "Optimization. Zero waste.",
      cyber_5: "Singularity. Understands all.",
      // Chaos
      chaos_1: "Anxiety. Vision darkens.",
      chaos_2: "Prank. Screen distorts slightly.",
      chaos_3: "Confusion. Controls become slippery.",
      chaos_4: "Rampage. Out of control.",
      chaos_5: "Void. Swallows everything."
    },
    buttons: {
      blacklist: "Manage Blacklist",
      backup: "Backup Data",
      restore: "Restore Data",
      close: "Close",
      save: "Save",
      minimize: "Minimize"
    }
  }
};
