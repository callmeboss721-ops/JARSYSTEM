"use client";

import Image from "next/image";
import { MENU } from "./menu-data";
import {
  STOCK_META,
  useMenuStock,
  type StockStatus,
} from "./use-menu-stock";

const STATUS_ORDER: readonly StockStatus[] = ["in_stock", "low_stock", "out_of_stock"];

/** Staff & Owner 3-level Live Stock controller for storefront menu items. */
export function MenuStockPanel() {
  const { getStatus, setItemStatus, resetAllInStock } = useMenuStock();

  return (
    <section
      className="v3-stock-panel"
      aria-label="จัดการสถานะสต็อกหน้าร้านสด"
      data-testid="live-stock-panel"
    >
      <div className="v3-stock-panel__head">
        <div>
          <span className="v3-layer-kicker">LIVE STOCK CONTROL</span>
          <h2>จัดการสต็อกสินค้าหน้าร้านสด (/order)</h2>
          <p>
            สลับสถานะ 3 ระดับ (พร้อมส่ง / ใกล้หมด / หมดชั่วคราว) อัปเดตบนการ์ดสินค้าหน้าสั่งซื้อทันที
            โดยไม่กระทบระบบแต้มสมาชิก
          </p>
        </div>
        <button
          type="button"
          className="btn btn-ghost"
          onClick={resetAllInStock}
          data-testid="stock-reset-all"
        >
          ตั้งทั้งหมดเป็นพร้อมส่ง
        </button>
      </div>

      <ul className="v3-stock-panel__list">
        {MENU.map((item) => {
          const current = getStatus(item.id);
          return (
            <li
              key={item.id}
              className="v3-stock-panel__row"
              data-testid={`stock-row-${item.id}`}
            >
              <div className="v3-stock-panel__item">
                <Image
                  src={item.img}
                  alt={item.name}
                  width={44}
                  height={44}
                  className="v3-stock-panel__thumb"
                />
                <div className="v3-stock-panel__meta">
                  <strong>{item.name}</strong>
                  <span>
                    {item.club === "kratom" ? "น้ำท่อม" : "ดอก"} · {item.price}฿ / {item.unit}
                  </span>
                </div>
              </div>

              <div
                className="v3-stock-panel__switch"
                role="group"
                aria-label={`สถานะสต็อก ${item.name}`}
              >
                {STATUS_ORDER.map((status) => {
                  const meta = STOCK_META[status];
                  const active = current === status;
                  return (
                    <button
                      key={status}
                      type="button"
                      aria-pressed={active}
                      data-status={status}
                      data-active={active}
                      data-testid={`stock-btn-${item.id}-${status}`}
                      className="v3-stock-panel__btn"
                      onClick={() => setItemStatus(item.id, status)}
                    >
                      {meta.shortLabel}
                    </button>
                  );
                })}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
