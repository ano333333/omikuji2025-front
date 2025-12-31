import type { OmikujiRequest, OmikujiResponse } from "./types"

/**
 * おみくじAPIのインターフェース
 */
export interface IOmikujiApi {
  /**
   * おみくじを取得する
   * @param request ユーザーメッセージ
   * @returns おみくじ結果
   */
  getOmikuji(request: OmikujiRequest): Promise<OmikujiResponse>
}
