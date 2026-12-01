import { FormEvent, useState } from "react";
import { ApiClient, Category } from "../shared/api";

interface ListingFormProps {
  api: ApiClient;
  sellerId: string;
  onCreated: () => void;
}

export function ListingForm({ api, sellerId, onCreated }: ListingFormProps) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<Category>("design");
  const [price, setPrice] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const priceGmv = Number(price);

    if (!Number.isFinite(priceGmv) || priceGmv <= 0) {
      setError("价格必须大于 0");
      return;
    }

    setError("");
    try {
      await api.createListing({
        sellerId,
        title: title.trim(),
        category,
        priceGmv,
      });
      setTitle("");
      setPrice("");
      onCreated();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "发布失败，请再试一次");
    }
  }

  return (
    <section className="card listing-form-card" id="listing-form">
      <header className="seller-section-heading">
        <div>
          <span className="pixel-kicker">NEW STALL</span>
          <h3>发一个新摊位</h3>
          <p>把你愿意分享的时间，认真标一个价。</p>
        </div>
        <span className="section-heading-icon" aria-hidden="true">🪧</span>
      </header>
      <form className="seller-form" onSubmit={handleSubmit} noValidate>
        <label className="form-field">
          摊位名称
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            required
            maxLength={80}
            placeholder="例如：帮你设计一张海报"
          />
        </label>
        <label className="form-field">
          分类
          <select
            value={category}
            onChange={(event) => setCategory(event.target.value as Category)}
          >
            <option value="design">设计</option>
            <option value="education">教学</option>
            <option value="companionship">陪伴</option>
            <option value="home">居家</option>
            <option value="consulting">咨询</option>
            <option value="other">其他</option>
          </select>
        </label>
        <label className="form-field">
          价格
          <span className="price-input">
            <span aria-hidden="true">¥</span>
            <input
              type="number"
              value={price}
              onChange={(event) => setPrice(event.target.value)}
              required
              placeholder="80"
            />
          </span>
        </label>
        {error ? <p className="form-error status-message--error" role="alert">{error}</p> : null}
        <button className="btn-primary listing-submit" type="submit" aria-label="发布摊位">
          发布摊位 →
        </button>
      </form>
    </section>
  );
}
