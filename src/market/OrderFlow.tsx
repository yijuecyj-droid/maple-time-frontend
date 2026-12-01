import { useState } from "react";
import { ApiClient, Listing, Order } from "../shared/api";

interface OrderFlowProps {
  api: ApiClient;
  listing: Listing;
  buyerId: string | null;
  /** Creates (or restores) the buyer account the first time someone orders. */
  ensureBuyer?: () => Promise<string>;
}

export function OrderFlow({ api, listing, buyerId, ensureBuyer }: OrderFlowProps) {
  const [order, setOrder] = useState<Order | null>(null);
  const [isCompleting, setIsCompleting] = useState(false);
  const [rated, setRated] = useState(false);
  const [error, setError] = useState("");

  async function placeOrder() {
    setError("");
    try {
      const id = buyerId ?? (ensureBuyer ? await ensureBuyer() : null);
      if (!id) {
        setError("正在准备你的身份，请稍后再试");
        return;
      }
      const created = await api.placeOrder({ listingId: listing.id, buyerId: id });
      setOrder({ ...created });
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "预约失败，请再试一次");
    }
  }

  async function completeOrder() {
    if (!order) return;
    setError("");
    setIsCompleting(true);
    try {
      const completed = await api.completeOrder(order.id);
      setOrder({ ...completed });
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "完成失败，请再试一次");
    } finally {
      setIsCompleting(false);
    }
  }

  async function rateOrder(rating: number) {
    if (!order) return;
    setError("");
    try {
      const updated = await api.rateOrder(order.id, rating);
      setOrder({ ...updated });
      setRated(true);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "评价失败，请再试一次");
    }
  }

  const visualState = rated
    ? "celebrated"
    : order?.status === "completed"
      ? "completed"
      : isCompleting
        ? "active"
        : order
          ? "ordered"
          : "idle";

  return (
    <div className={`order-flow order-flow--${visualState}`} aria-live="polite">
      {!order ? (
        <div className="order-idle">
          <p>喜欢这个摊位？先预约，款项由平台安心托管。</p>
          <button className="btn-primary" type="button" onClick={placeOrder}>
            预约
          </button>
        </div>
      ) : order.status === "created" ? (
        isCompleting ? (
          <div className="order-state order-state--active">
            <span className="order-status"><i aria-hidden="true" />进行中</span>
            <p>正在确认这次服务，请稍候…</p>
          </div>
        ) : (
          <div className="order-state order-state--ordered">
            <div className="order-state-copy">
              <span className="order-status"><i aria-hidden="true">1</i>已下单</span>
              <p>预约已送达，完成服务后回来确认。</p>
            </div>
            <button className="btn-primary" type="button" onClick={completeOrder}>
              完成
            </button>
          </div>
        )
      ) : rated ? (
        <div className="thanks">
          <span className="thanks-sparkles" aria-hidden="true">✦　✧　✦</span>
          <strong>谢谢你的评价！</strong>
          <span>这份温暖会照亮小镇里的下一次相遇。</span>
        </div>
      ) : (
        <div className="rating-panel">
          <span className="order-status"><i aria-hidden="true">✓</i>已完成</span>
          <strong>给这次相遇留颗星吧</strong>
          <p>你的认真评价，会让小镇变得更值得信任。</p>
          <div className="rating-stars" aria-label="为订单评分">
            {[1, 2, 3, 4, 5].map((rating) => (
              <button
                key={rating}
                type="button"
                aria-label={`${rating} 星`}
                onClick={() => rateOrder(rating)}
              >
                ★
              </button>
            ))}
          </div>
        </div>
      )}
      {error ? <p className="form-error status-message--error" role="alert">{error}</p> : null}
    </div>
  );
}
