import { useEffect, useState } from "react";
import { ApiClient, Category, Listing } from "../shared/api";
import { OrderFlow } from "./OrderFlow";

const categoryDetails: Record<Category, { icon: string; label: string; tone: string }> = {
  design: { icon: "🎨", label: "创意设计", tone: "creative" },
  education: { icon: "📚", label: "知识陪练", tone: "education" },
  companionship: { icon: "☕", label: "温暖陪伴", tone: "companionship" },
  home: { icon: "🏡", label: "生活帮手", tone: "home" },
  consulting: { icon: "💡", label: "经验咨询", tone: "consulting" },
  other: { icon: "🍁", label: "小镇其他", tone: "other" },
};

interface BrowseProps {
  api: ApiClient;
  buyerId: string | null;
  ensureBuyer?: () => Promise<string>;
  /** The seller account in this browser — its own stalls can't be booked. */
  ownSellerId?: string | null;
}

export function Browse({ api, buyerId, ensureBuyer, ownSellerId = null }: BrowseProps) {
  const [listings, setListings] = useState<Listing[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    setError("");
    void api
      .listListings()
      .then((feed) => {
        if (active) setListings(feed.filter((listing) => listing.active));
      })
      .catch((caught: unknown) => {
        if (active) {
          setError(caught instanceof Error ? caught.message : "摊位没有加载成功，请稍后再来逛逛");
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [api]);

  return (
    <section className="town">
      <header className="town-heading">
        <span className="pixel-kicker">TOWN DISCOVERY</span>
        <h2 aria-label="逛逛">今天想找点什么帮你？</h2>
        <p>逛逛小镇里正在营业的摊位，也许正好遇见合适的人。</p>
      </header>
      {isLoading ? (
        <div className="status-message status-message--loading" role="status">
          <span aria-hidden="true">🍁</span>
          <div><strong>正在逛遍小镇</strong><p>稍等一下，好摊位马上出现。</p></div>
        </div>
      ) : error ? (
        <div className="status-message status-message--error" role="alert">
          <span aria-hidden="true">🍂</span>
          <div><strong>这条小路暂时走不通</strong><p>{error}</p></div>
        </div>
      ) : listings.length === 0 ? (
        <div className="card town-empty">
          <span aria-hidden="true">🏘️</span>
          <p className="empty-state">镇上还很安静，等第一个摊位开张吧。</p>
        </div>
      ) : (
        <div className="browse-list" aria-label="小镇摊位">
          {listings.map((listing) => (
            <article className="listing-card" key={listing.id}>
              <div className={`listing-card-visual listing-card-visual--${categoryDetails[listing.category].tone}`}>
                <span className="listing-card-emoji" aria-hidden="true">
                  {categoryDetails[listing.category].icon}
                </span>
                <span className="listing-card-available">● 现在可约</span>
              </div>
              <div className="listing-card-body">
                <span className="listing-card-category">
                  {categoryDetails[listing.category].label}
                </span>
                <h3>{listing.title}</h3>
                <div className="listing-card-price-row">
                  <span className="listing-card-price">
                    <small>服务价</small> ¥{listing.priceGmv}
                  </span>
                  <span className="listing-card-trust">安心托管 · 完成后结算</span>
                </div>
              </div>
              <div className="listing-card-order">
                {listing.sellerId === ownSellerId ? (
                  <div className="status-message status-message--compact" role="note">
                    <span aria-hidden="true">🏠</span>
                    <p>这是你的摊位</p>
                  </div>
                ) : (
                  <OrderFlow
                    api={api}
                    listing={listing}
                    buyerId={buyerId}
                    {...(ensureBuyer ? { ensureBuyer } : {})}
                  />
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
