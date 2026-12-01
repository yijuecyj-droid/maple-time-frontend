import { FormEvent, useState } from "react";
import { ApiClient, User } from "../shared/api";

interface SellerOnboardingProps {
  api: ApiClient;
  onCreated: (seller: User) => void;
}

export function SellerOnboarding({ api, onCreated }: SellerOnboardingProps) {
  const [displayName, setDisplayName] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    try {
      const seller = await api.createUser({
        displayName: displayName.trim(),
        role: "seller",
      });
      onCreated(seller);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "开村失败，请再试一次");
    }
  }

  return (
    <section className="card-paper seller-onboarding">
      <span className="onboarding-leaf onboarding-leaf-one" aria-hidden="true">🍁</span>
      <span className="onboarding-leaf onboarding-leaf-two" aria-hidden="true">🍂</span>
      <div className="onboarding-emblem" aria-hidden="true">⛵</div>
      <span className="pixel-kicker">NEW VILLAGE</span>
      <h2>我的村庄</h2>
      <p className="onboarding-copy">
        欢迎来到枫叶村。先告诉大家怎么称呼你，再把拿手本领摆上摊。
      </p>
      <form className="seller-form" onSubmit={handleSubmit}>
        <label className="form-field">
          你的名字
          <input
            value={displayName}
            onChange={(event) => setDisplayName(event.target.value)}
            required
            maxLength={40}
            placeholder="例如：小枫"
          />
        </label>
        {error ? <p className="form-error status-message--error" role="alert">{error}</p> : null}
        <button className="btn-primary onboarding-submit" type="submit" aria-label="开村">
          开村 →
        </button>
      </form>
    </section>
  );
}
