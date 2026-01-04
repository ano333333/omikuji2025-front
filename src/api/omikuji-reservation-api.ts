import type { IOmikujiApi } from "./interface"
import type {
  ReservationCreateResponse,
  ReservationStatusResponse,
  OmikujiResult,
} from "./types"

/**
 * API仕様書に基づく予約ベースのおみくじAPI実装
 */
export class OmikujiReservationApi implements IOmikujiApi {
  private readonly pollingInterval = 2000 // 2秒間隔

  async createReservation(userInput: string): Promise<ReservationCreateResponse> {
    const baseUrl = import.meta.env.BASE_URL
    const url = `${baseUrl}api/reservation`.replace(/([^:]\/)\/+/g, "$1")
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        user_input: userInput,
      }),
    })

    if (!response.ok) {
      // ステータスコードのみでエラーを識別
      if (response.status === 400) {
        throw new Error("CLIENT_ERROR_400")
      } else if (response.status === 429) {
        throw new Error("CLIENT_ERROR_429")
      } else if (response.status === 500) {
        throw new Error("SERVER_ERROR_500")
      } else {
        throw new Error(`UNKNOWN_ERROR_${response.status}`)
      }
    }

    return await response.json()
  }

  async getReservationStatus(uuid: string): Promise<ReservationStatusResponse> {
    const baseUrl = import.meta.env.BASE_URL
    const url = `${baseUrl}api/reservation/${uuid}`.replace(/([^:]\/)\/+/g, "$1")
    const response = await fetch(url, {
      method: "GET",
    })

    if (!response.ok) {
      // ステータスコードのみでエラーを識別
      if (response.status === 404) {
        throw new Error("CLIENT_ERROR_404")
      } else if (response.status === 500) {
        throw new Error("SERVER_ERROR_500")
      } else {
        throw new Error(`UNKNOWN_ERROR_${response.status}`)
      }
    }

    return await response.json()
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
              // 待機中は何もしない（ポーリング継続）
              break

            case "generating":
              // 生成中は何もしない（ポーリング継続）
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
      }, this.pollingInterval)
    })
  }
}
