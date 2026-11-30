# 目次（どこに何が書いてあるか）

このリポジトリの文書とファイルの案内です。知りたいことから探すときは「1. 知りたいことから探す」、
フォルダの中身を知りたいときは「2. フォルダごとの中身」を見てください。

## 1. 知りたいことから探す

### アプリを使う人

| 知りたいこと | 見る所 |
|---|---|
| どんなアプリか、画面の様子 | [README](../README.md) |
| アプリを開く | [公開版](https://maitona.github.io/paper-reader-hub/) |
| ホーム画面への追加、毎日の使い方、困ったとき | [使い方](usage.md)（1節 はじめに・3節 毎日の使い方・7節 困ったとき） |
| 教材を作って取り込む（はじめから順番に、画面写真つき） | [教材の作り方と取り込み方](../prompts/README.md)（指示文の本体は [教材づくりプロンプト](../prompts/paper-reader-prompt.md)） |
| 書くタブの添削を自分の AI に頼む | [使い方](usage.md) の 4節 |
| バックアップ、パソコンとスマホの両方で使う | [使い方](usage.md) の 5・6節 |
| 記録の保存・個人情報・著作権などの約束ごと | [利用規約と注意事項](terms.md) |
| これまでに何が変わったか、今の版 | [更新履歴](../CHANGELOG.md) |
| このアプリをまねした・パクったアプリを見つけたとき | [アプリをまねされたときの対処](copycat.md) |

### コードを読む人・直す人

| 知りたいこと | 見る所 |
|---|---|
| まず最初に読むもの（決まりと、ファイルの役割） | [CLAUDE.md](../CLAUDE.md) |
| 作り替えの計画と、今どの段階か | [作り替えの計画](PLAN.md) |
| しくみの図と、工夫したところ | [README](../README.md) の「しくみと工夫したところ」 |
| ハブ本体の機能・データの形・コードの地図・守ること | [引き継ぎ資料](hub-README.md)（4〜6節は必読） |
| 章のデータファイルの書式 | [教材づくりプロンプト](../prompts/paper-reader-prompt.md)（元の版は [prompt-v7.md](prompt-v7.md) の 5節） |
| バックアップのファイルの形、2台の記録を「合わせる」決まり | [バックアップの形](backup-format.md) |
| claude.ai 版のハブから教材と記録を移す手順 | [移行](migrate.md) |
| テストの動かし方 | [README](../README.md) の「手元で動かす」、[CLAUDE.md](../CLAUDE.md) の「テストの動かし方」 |
| 公開のしくみ（テスト → GitHub Pages） | [`.github/workflows/pages.yml`](../.github/workflows/pages.yml) |
| ソースコードのライセンス | [LICENSE](../LICENSE)（MIT。教材には及びません） |

## 2. フォルダごとの中身

### いちばん上

| ファイル | 中身 |
|---|---|
| [README.md](../README.md) | アプリの紹介（ポートフォリオ向け）。画面写真、できること、しくみ、使った技術 |
| [CHANGELOG.md](../CHANGELOG.md) | 更新履歴。版の番号と、各版で変わったこと |
| [CLAUDE.md](../CLAUDE.md) | 作業の決まり（ユーザーが決めた仕様・絶対に守ること・ファイルの役割・テスト） |
| [LICENSE](../LICENSE) | ソースコードの MIT ライセンス |

### [`hub/`](../hub/) アプリ本体（このフォルダがそのまま GitHub Pages に公開される）

| ファイル | 役割 |
|---|---|
| [`index.html`](../hub/index.html) | アプリの本体（画面・CSS・動き）。もとは claude.ai 版のハブ |
| [`local-db.js`](../hub/local-db.js) | 記録と教材をスマホの中（IndexedDB）に保存する部品 |
| [`import.js`](../hub/import.js) | 教材のファイルを取り込む前に、組み立てて点検する |
| [`relay.js`](../hub/relay.js) | 書くタブで、自分の AI から貼り戻された添削の返事を読み取る |
| [`pwa.js`](../hub/pwa.js) | ホーム画面のアプリにするしくみ、バックアップの作成と点検、アプリの版の番号 |
| [`merge.js`](../hub/merge.js) | バックアップを読み込むときに、2台の記録を合わせる |
| [`sw.js`](../hub/sw.js) | Service Worker（通信できないときも開けるように、ファイルの写しを持つ） |
| [`manifest.webmanifest`](../hub/manifest.webmanifest)・[`icons/`](../hub/icons/) | ホーム画面に出る名前とアイコン |
| [`samples/`](../hub/samples/) | 「見本で試す」の教材（情報・生物・経済・論文の読み方）。このアプリのために書いた英文 |
| [`paper-reader-prompt.md`](../hub/paper-reader-prompt.md) | 教材づくりプロンプトの写し（アプリの「教材づくりの設定」が読む。元は `prompts/`） |

### [`prompts/`](../prompts/) 教材づくり

| ファイル | 中身 |
|---|---|
| [`README.md`](../prompts/README.md) | 教材の作り方と取り込み方（最初に1回だけの準備、章の頼み方、アプリへの取り込み、困ったとき。画面写真つき） |
| [`paper-reader-prompt.md`](../prompts/paper-reader-prompt.md) | 教材づくりプロンプト（AI に貼る指示文）の本体 |

### [`docs/`](./) 文書

| ファイル | 中身 |
|---|---|
| [`INDEX.md`](INDEX.md) | この目次 |
| [`usage.md`](usage.md) | アプリの使い方 |
| [`terms.md`](terms.md) | 利用規約と注意事項 |
| [`copycat.md`](copycat.md) | アプリをまねされたときの対処（MIT ライセンスで許していること、証拠の残し方、申し立ての窓口、相談先） |
| [`PLAN.md`](PLAN.md) | 作り替えの計画と段階（段階0〜7） |
| [`backup-format.md`](backup-format.md) | バックアップのファイルの形と「合わせる」決まり |
| [`migrate.md`](migrate.md) | claude.ai 版のハブからの移行の手順 |
| [`hub-README.md`](hub-README.md) | claude.ai 版のハブの引き継ぎ資料（機能・データの形・コードの地図） |
| [`prompt-v7.md`](prompt-v7.md) | claude.ai 版で使っていた生成プロンプト（今の教材づくりプロンプトの元） |
| [`plan-token-2026-11.md`](plan-token-2026-11.md) | claude.ai 版のころの、トークン削減の計画（記録として残している） |
| [`images/`](images/) | README の画面写真と動く画面、教材の取り込み方の画面写真（`guide-*.png`）。どれも見本の教材で撮ったもの |

### [`tests/`](../tests/) 自動テスト

| ファイル | 中身 |
|---|---|
| [`run_all.sh`](../tests/run_all.sh) | すべてのテストを動かす |
| [`harness.js`](../tests/harness.js) | テストの共通部品（ブラウザの代わりの jsdom と、データベースの偽物） |
| [`gen_fixtures.py`](../tests/gen_fixtures.py)・[`prep_fixtures.py`](../tests/prep_fixtures.py) | テスト用の教材（意味の無い語）を作る |
| `t1_…js` 〜 `t22_…js` | 1本ずつのテスト。何を確かめるかは [CLAUDE.md](../CLAUDE.md) の表と各ファイルの先頭 |

### [`tools/`](../tools/) 道具

| ファイル | 中身 |
|---|---|
| [`build_unit.py`](../tools/build_unit.py)・[`check_hub_data.py`](../tools/check_hub_data.py) | 章の組み立てと点検の Python 版（`hub/import.js` の元。比べるために残している） |
| [`ov_build_example.py`](../tools/ov_build_example.py) | 全体図の見本の作り方 |
| [`make_backup.py`](../tools/make_backup.py) | claude.ai 版のハブの写しからバックアップを作る（[移行](migrate.md)で使う） |
| [`make_icons.py`](../tools/make_icons.py) | アプリのアイコンを作る |
| [`screenshots.js`](../tools/screenshots.js)・[`demo-gif.js`](../tools/demo-gif.js) | README の画面写真と動く画面を撮る |
| [`import-guide-shots.js`](../tools/import-guide-shots.js) | [教材の作り方と取り込み方](../prompts/README.md)の画面写真を撮る（押す所を赤い枠で囲む） |

### [`.github/workflows/`](../.github/workflows/)

| ファイル | 中身 |
|---|---|
| [`pages.yml`](../.github/workflows/pages.yml) | push と PR でテストを動かし、main なら `hub/` を GitHub Pages に公開する |

---

ファイルや文書を足したり場所を変えたりしたら、この目次も直してください。
