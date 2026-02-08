export const LOCALES = {
  jp: {
    title: "Linzu-Morph",
    levelLabel: "現在の形態",
    pointsLabel: "ポイント",
    nextLevelLabel: "次の進化まで",
    timeRemainingLabel: "残り時間（目安）",
    abilityLabel: "特殊能力",
    helpTitle: "Linzu-Morph ルール",
    helpContent: `
      <ul>
        <li><strong>娯楽サイト視聴:</strong> ブラックリストのサイトを見るとポイントが減少（悪へ近づく）。</li>
        <li><strong>自制:</strong> ブラックリスト以外のサイト利用でポイントが増加（善へ近づく）。</li>
        <li><strong>進化:</strong> ポイントに応じて姿が変化します。</li>
        <li><strong>警告:</strong> 悪の形態になると画面が見づらくなるペナルティが発生します。</li>
      </ul>
    `,
    levels: {
      neutral: "ニュートラル (卵)",
      divine_1: "天使 (Lv.1)",
      divine_2: "大天使 (Lv.2)",
      monster_1: "インプ (Lv.1)",
      monster_2: "悪魔 (Lv.2)"
    },
    abilities: {
      neutral: "なし。可能性を秘めている。",
      divine_1: "精神集中。作業効率が向上する気がする。",
      divine_2: "神聖な加護。迷いがなくなる。",
      monster_1: "視界不良。画面が少し見づらくなる。",
      monster_2: "カオス。画面操作が困難になる。"
    },
    buttons: {
      blacklist: "ブラックリスト管理",
      backup: "データ保存",
      restore: "データ復元",
      close: "閉じる",
      save: "保存"
    }
  },
  en: {
    title: "Linzu-Morph",
    levelLabel: "Current Form",
    pointsLabel: "Points",
    nextLevelLabel: "Next Evolution",
    timeRemainingLabel: "Time Remaining (Est.)",
    abilityLabel: "Special Ability",
    helpTitle: "Linzu-Morph Rules",
    helpContent: `
      <ul>
        <li><strong>Browsing Entertainment:</strong> Viewing blacklisted sites decreases points (towards Evil).</li>
        <li><strong>Abstinence:</strong> Avoiding blacklisted sites increases points (towards Good).</li>
        <li><strong>Evolution:</strong> Your form changes based on points.</li>
        <li><strong>Warning:</strong> Evil forms trigger visual penalties making the screen hard to see.</li>
      </ul>
    `,
    levels: {
      neutral: "Neutral (Egg)",
      divine_1: "Angel (Lv.1)",
      divine_2: "Archangel (Lv.2)",
      monster_1: "Imp (Lv.1)",
      monster_2: "Demon (Lv.2)"
    },
    abilities: {
      neutral: "None. Full of potential.",
      divine_1: "Focus. Work efficiency feels improved.",
      divine_2: "Divine Protection. No hesitation.",
      monster_1: "Blurred Vision. Screen becomes slightly hard to see.",
      monster_2: "Chaos. Screen operation becomes difficult."
    },
    buttons: {
      blacklist: "Manage Blacklist",
      backup: "Backup Data",
      restore: "Restore Data",
      close: "Close",
      save: "Save"
    }
  }
};
