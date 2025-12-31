import type { IOmikujiApi } from "./interface"
import type { OmikujiRequest, OmikujiResponse } from "./types"

/**
 * モックAPIクラス
 * バックエンドとの通信をシミュレートし、ダミーデータを返す
 */
export class OmikujiApiMock implements IOmikujiApi {
  private mockFortuneMessages = [
    "大吉：素晴らしい一年になるでしょう！2025年は新しい挑戦に最適な年です。",
    "吉：良いことが起こる予感です。前向きな気持ちで過ごしましょう。",
    "中吉：穏やかで充実した日々が待っています。",
    "小吉：小さな幸せが積み重なる一年となるでしょう。",
    "末吉：じっくりと努力を重ねることで、良い結果が得られます。",
    "凶：困難があるかもしれませんが、乗り越えれば成長できます。",
  ]

  async getOmikuji(request: OmikujiRequest): Promise<OmikujiResponse> {
    // ネットワーク遅延をシミュレート（500ms〜1500ms）
    const delay = Math.random() * 1000 + 500
    await new Promise((resolve) => setTimeout(resolve, delay))

    // ランダムにおみくじを選択
    const randomIndex = Math.floor(Math.random() * this.mockFortuneMessages.length)
    const fortune = this.mockFortuneMessages[randomIndex]

    // ユーザーメッセージを含んだレスポンスを生成
    const enhancedFortune = `【あなたの抱負】\n${request.message}\n\n【占い結果】\n${fortune}`

    return { fortune: enhancedFortune }
  }
}
