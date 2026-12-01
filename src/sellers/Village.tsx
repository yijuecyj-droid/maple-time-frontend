import { useState } from "react";
import { LevelPage } from "../level/LevelPage";
import { ApiClient, User } from "../shared/api";
import { ListingForm } from "./ListingForm";
import { MyListings } from "./MyListings";
import { SellerOnboarding } from "./SellerOnboarding";

interface VillageProps {
  api: ApiClient;
  seller: User | null;
  onSellerCreated: (seller: User) => void;
}

export function Village({ api, seller, onSellerCreated }: VillageProps) {
  const [refreshKey, setRefreshKey] = useState(0);
  const [showLevel, setShowLevel] = useState(false);

  if (!seller) {
    return <SellerOnboarding api={api} onCreated={onSellerCreated} />;
  }

  if (showLevel) {
    return (
      <div className="village">
        <button className="btn-link" type="button" onClick={() => setShowLevel(false)}>
          ← 返回村庄
        </button>
        <LevelPage api={api} sellerId={seller.id} />
      </div>
    );
  }

  return (
    <div className="village">
      <section className="village-heading">
        <span className="village-heading-leaf" aria-hidden="true">🍁</span>
        <span className="pixel-kicker village-kicker">VILLAGE MODE</span>
        <div className="village-identity">
          <span className="village-avatar" aria-hidden="true">🦊</span>
          <div>
            <h2>{seller.displayName}的村庄</h2>
            <p>把时间摆上摊，也把日子过成自己的样子。</p>
          </div>
        </div>
        <button className="btn-secondary village-level-button" type="button" onClick={() => setShowLevel(true)}>
          查看等级 →
        </button>
      </section>
      <ListingForm
        api={api}
        sellerId={seller.id}
        onCreated={() => setRefreshKey((current) => current + 1)}
      />
      <MyListings api={api} sellerId={seller.id} refreshKey={refreshKey} />
    </div>
  );
}
