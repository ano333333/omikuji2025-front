import type {
  ReservationCreateResponse,
  ReservationStatusResponse,
  OmikujiResult,
} from "./types"

/**
 * おみくじAPIのインターフェース（予約ベース）
 */
export interface IOmikujiApi {
  /**
   * おみくじの予約を作成
   * @param userInput ユーザー入力テキスト
   * @returns 予約UUID
   */
  createReservation(userInput: string): Promise<ReservationCreateResponse>

  /**
   * 予約の状態を確認
   * @param uuid 予約UUID
   * @returns 予約の状態
   */
  getReservationStatus(uuid: string): Promise<ReservationStatusResponse>

  /**
   * おみくじを取得（予約→ポーリング→完了までの全フロー）
   * @param userInput ユーザー入力テキスト
   * @param onStatusChange ステータス変更時のコールバック
   * @returns おみくじ結果
   */
  getOmikuji(userInput: string, onStatusChange?: (status: ReservationStatusResponse) => void): Promise<OmikujiResult>
}
