import type { IOmikujiApi } from "./interface"
import type {
  ReservationCreateResponse,
  ReservationStatusResponse,
  OmikujiResult,
} from "./types"

/**
 * モック予約ベースおみくじAPI実装
 * バックエンドの予約フローをシミュレート
 *
 * 挙動:
 * 1. POSTでuuidを生成し返す
 * 2. GETのレスポンスは待ち3人から開始し、数回ごとに1人ずつ減らす
 * 3. 待ちが0人になったら、生成中のレスポンスを数回返す
 * 4. 最後に生成完了レスポンスとしてテストテキストを返す
 */
export class OmikujiReservationApiMock implements IOmikujiApi {
  private mockData = new Map<
    string,
    {
      status: "waiting" | "generating" | "completed" | "error"
      queuePosition?: number
      result?: OmikujiResult
      error?: string
      getCallCount: number
      createdAt: number
    }
  >()

  async createReservation(_userInput: string): Promise<ReservationCreateResponse> {
    // UUIDを生成（簡易版）
    const uuid = `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`

    // 初期状態を設定（待機中、待ち3人）
    this.mockData.set(uuid, {
      status: "waiting",
      queuePosition: 3,
      getCallCount: 0,
      createdAt: Date.now(),
    })

    return { uuid }
  }

  async getReservationStatus(uuid: string): Promise<ReservationStatusResponse> {
    const data = this.mockData.get(uuid)

    if (!data) {
      throw new Error("予約が見つかりません")
    }

    // GET呼び出し回数をインクリメント
    data.getCallCount++

    // 待機中の場合、数回ごとに待ち人数を減らす
    if (data.status === "waiting" && data.queuePosition !== undefined) {
      // 2回のGETリクエストごとに待ち人数を1人減らす
      if (data.getCallCount % 2 === 0 && data.queuePosition > 0) {
        data.queuePosition--
      }

      // 待ち人数が0になったら生成中に遷移
      if (data.queuePosition === 0) {
        data.status = "generating"
        data.queuePosition = undefined
      }
    }

    // 生成中の場合、数回（5回）のGETリクエスト後に完了に遷移
    if (data.status === "generating") {
      const generatingCallCount = data.getCallCount - 6 // 待機中に6回呼ばれている想定
      if (generatingCallCount >= 5) {
        data.status = "completed"
        data.result = {
          fortune: "大吉",
          message: "新年あけましておめでとうございます！\n今年は素晴らしい一年になるでしょう。\n\n積極的に行動することで、さらなる幸運を引き寄せます。新しいことに挑戦する勇気を持ってください。",
          face: 5,
          created_at: new Date().toISOString(),
        }
      }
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
    userInput: string,
    onStatusChange?: (status: ReservationStatusResponse) => void
  ): Promise<OmikujiResult> {
    // 1. 予約を作成
    const { uuid } = await this.createReservation(userInput)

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
}
