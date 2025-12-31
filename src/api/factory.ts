import type { IOmikujiApi } from "./interface"
import { OmikujiReservationApi } from "./omikuji-reservation-api"
import { OmikujiReservationApiMock } from "./omikuji-reservation-api-mock"

/**
 * 環境変数に基づいてOmikujiApiのインスタンスを生成するファクトリ
 */
export class OmikujiApiFactory {
  /**
   * 環境変数VITE_USE_MOCKに基づいてAPIインスタンスを作成
   * @returns IOmikujiApiの実装インスタンス
   */
  static create(): IOmikujiApi {
    const useMock = import.meta.env.VITE_USE_MOCK === "true"

    if (useMock) {
      return new OmikujiReservationApiMock()
    }

    return new OmikujiReservationApi()
  }
}
