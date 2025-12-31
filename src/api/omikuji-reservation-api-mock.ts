import type { IOmikujiApi } from "./interface"
import type {
  ReservationCreateResponse,
  ReservationStatusResponse,
  OmikujiResult,
} from "./types"

/**
 * モック予約ベースおみくじAPI実装
 * バックエンドの予約フローをシミュレート
 */
export class OmikujiReservationApiMock implements IOmikujiApi {
  private mockData = new Map<
    string,
    {
      status: "waiting" | "generating" | "completed" | "error"
      queuePosition?: number
      result?: OmikujiResult
      error?: string
      createdAt: number
    }
  >()

  private fortunes = [
    { level: "大吉", message: "素晴らしい一年になるでしょう！", advice: "積極的に行動することで、さらなる幸運を引き寄せます。" },
    { level: "吉", message: "良いことが起こる予感です。", advice: "前向きな気持ちで過ごしましょう。" },
    { level: "中吉", message: "穏やかで充実した日々が待っています。", advice: "周囲の人との絆を大切にしてください。" },
    { level: "小吉", message: "小さな幸せが積み重なる一年となるでしょう。", advice: "日々の小さな喜びに目を向けましょう。" },
    { level: "末吉", message: "じっくりと努力を重ねることで、良い結果が得られます。", advice: "焦らず着実に進んでいきましょう。" },
    { level: "凶", message: "困難があるかもしれませんが、乗り越えれば成長できます。", advice: "試練を成長の機会と捉えましょう。" },
  ]

  async createReservation(): Promise<ReservationCreateResponse> {
    // UUIDを生成（簡易版）
    const uuid = `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`

    // 初期状態を設定（待機中）
    this.mockData.set(uuid, {
      status: "waiting",
      queuePosition: Math.floor(Math.random() * 5) + 1, // 1-5人待ち
      createdAt: Date.now(),
    })

    // バックグラウンドで状態を更新
    this.simulateProcessing(uuid)

    return { uuid }
  }

  async getReservationStatus(uuid: string): Promise<ReservationStatusResponse> {
    const data = this.mockData.get(uuid)

    if (!data) {
      throw new Error("予約が見つかりません")
    }

    switch (data.status) {
      case "waiting":
        return {
          status: "waiting",
          queue_position: data.queuePosition!,
        }

      case "generating":
        return {
          status: "generating",
        }

      case "completed":
        return {
          status: "completed",
          result: data.result!,
        }

      case "error":
        return {
          status: "error",
          error: data.error!,
        }
    }
  }

  async getOmikuji(
    onStatusChange?: (status: ReservationStatusResponse) => void
  ): Promise<OmikujiResult> {
    // 1. 予約を作成
    const { uuid } = await this.createReservation()

    // 2. ポーリングで状態を確認
    return new Promise((resolve, reject) => {
      const intervalId = setInterval(async () => {
        try {
          const status = await this.getReservationStatus(uuid)

          // コールバックで状態を通知
          if (onStatusChange) {
            onStatusChange(status)
          }

          switch (status.status) {
            case "waiting":
            case "generating":
              // 待機中・生成中は何もしない（ポーリング継続）
              break

            case "completed":
              // 完了したらポーリングを停止して結果を返す
              clearInterval(intervalId)
              resolve(status.result)
              break

            case "error":
              // エラーが発生したらポーリングを停止してエラーを投げる
              clearInterval(intervalId)
              reject(new Error(status.error))
              break
          }
        } catch (error) {
          clearInterval(intervalId)
          reject(error)
        }
      }, 2000) // 2秒間隔
    })
  }

  /**
   * バックグラウンドで予約の状態を更新する（シミュレーション）
   */
  private simulateProcessing(uuid: string): void {
    const data = this.mockData.get(uuid)
    if (!data) return

    // 待機中 → 生成中への遷移（2-6秒後）
    const waitingTime = Math.random() * 4000 + 2000
    setTimeout(() => {
      const current = this.mockData.get(uuid)
      if (current && current.status === "waiting") {
        this.mockData.set(uuid, {
          ...current,
          status: "generating",
        })

        // 生成中 → 完了への遷移（3-5秒後）
        const generatingTime = Math.random() * 2000 + 3000
        setTimeout(() => {
          const current = this.mockData.get(uuid)
          if (current && current.status === "generating") {
            // ランダムにおみくじを選択
            const randomIndex = Math.floor(Math.random() * this.fortunes.length)
            const selectedFortune = this.fortunes[randomIndex]

            this.mockData.set(uuid, {
              ...current,
              status: "completed",
              result: {
                fortune: selectedFortune.level,
                message: selectedFortune.message,
                advice: selectedFortune.advice,
                created_at: new Date().toISOString(),
              },
            })
          }
        }, generatingTime)
      }
    }, waitingTime)
  }
}
