import { useEffect, useState } from "react";
import { ApiClient, Listing } from "../shared/api";

const CATEGORY_DETAILS: Record<
  Listing["category"],
  { icon: string; label: string }
> = {
  design: { icon: "🎨", label: "设计" },
  education: { icon: "📚", label: "教学" },
  companionship: { icon: "☕", label: "陪伴" },
  home: { icon: "🏠", label: "居家" },
  consulting: { icon: "💡", label: "咨询" },
  other: { icon: "🍁", label: "其他" },
};

interface MyListingsProps {
  api: ApiClient;
  sellerId: string;
  refreshKey: number;
}

export function MyListings({ api, sellerId, refreshKey }: MyListingsProps) {
  const [listings, setListings] = useState<Listing[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    setError("");
    void api.listSellerListings(sellerId)
      .then((items) => {
        if (active) setListings(items);
      })
      .catch((caught: unknown) => {
        if (active) {
          setError(caught instanceof Error ? caught.message : "摊位没有加载成功，请稍后再试");
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [api, sellerId, refreshKey]);

  return (
    <section className="card my-listings" aria-label="我的摊位">
      <header className="seller-section-heading listings-heading">
        <div>
          <span className="pixel-kicker">MY STALLS</span>
          <h3>我的摊位</h3>
        </div>
        <span className="listing-count">{listings.length} 个</span>
      </header>
      {isLoading ? (
        <div className="status-message status-message--loading" role="status">
          <span aria-hidden="true">🍁</span>
          <div><strong>正在数一数摊位</strong><p>村庄马上就准备好。</p></div>
        </div>
      ) : error ? (
        <div className="status-message status-message--error" role="alert">
          <span aria-hidden="true">🍂</span>
          <div><strong>摊位暂时躲起来了</strong><p>{error}</p></div>
        </div>
      ) : listings.length === 0 ? (
        <div className="empty-state-panel">
          <span className="empty-state-icon" aria-hidden="true">🪧</span>
          <h4>第一块招牌，还等你挂上</h4>
          <p>从一件你愿意分享的小事开始，村庄会慢慢热闹起来。</p>
          <a className="btn-secondary empty-state-action" href="#listing-form">
            去发第一个摊位
          </a>
        </div>
      ) : (
        <ul className="listing-list">
          {listings.map((listing) => {
            const category = CATEGORY_DETAILS[listing.category];
            return (
              <li className="listing-item" key={listing.id}>
                <span className="listing-icon" aria-hidden="true">{category.icon}</span>
                <span className="listing-info">
                  <span className="listing-category">{category.label}</span>
                  <strong>{listing.title}</strong>
                  <span className="listing-meta">现在可约</span>
                </span>
                <span className="listing-price">¥{listing.priceGmv}</span>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
