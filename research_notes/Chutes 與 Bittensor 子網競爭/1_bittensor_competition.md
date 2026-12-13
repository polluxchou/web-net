# Bittensor 兩層競爭機制（子網內 miner 競爭 + 子網間搶 emissions）——截至 2026-12

> 調研日期：2026-12-13。研究範圍共 17 次工具呼叫。docs.learnbittensor.org 舊連結多數已 301 轉到 bittensor.com/docs；部分官方頁面無法直接抓取，相關內容改用搜尋摘要或第三方文件補足，並在文中標明。

## Q1. Yuma Consensus：validator weights 如何變成 miner/validator 獎勵（clipping、bonds、commit-reveal、weight copying、Yuma 3、Liquid Alpha）

### Takeaway
在子網內，validators 對 miners 打分（weights），Yuma Consensus（YC）在鏈上取 stake 加權的共識基準，把超過基準的分數裁掉（clipping, κ 預設 0.5）。miners 依裁剪後排名分 miner 份額；validators 則依 EMA bonds 分 validator 份額，給分越接近共識，分到越多。weight copying（抄共識權重白拿 dividends）是長期漏洞，官方用 commit-reveal（time-lock 加密）、bonds EMA、Liquid Alpha 防範。Yuma 3（YC3）修正了「早期發現者」拿不到 bonds 的問題，以及 bonds 精度不足的 bug。

### Cited Findings
- YC 在 Subtensor 鏈上執行，把 validators 的 weight vectors 轉成 miner 與 validator emissions。超出共識基準的 weight 會被 clip，超出部分 miner 與 validator 都拿不到。基準定義為「至少 κ 比例 total stake 支持的最高 weight 水準」，κ 預設 0.5 — [latent-to/developer-docs: yuma-consensus.md](https://github.com/latent-to/developer-docs/blob/main/docs/learn/yuma-consensus.md)
- miners 拿子網 emissions 的 41%，各 miner 份額為裁剪後 stake 加權排名除以總和。validators 拿 41%，依其對 miners 的 bonds 總和、按 miner emission 份額加權分配 — [latent-to/developer-docs](https://github.com/latent-to/developer-docs/blob/main/docs/learn/yuma-consensus.md)
- bonds 以 EMA 更新：B(t) = α·ΔB + (1−α)·B(t−1)。weight 超過共識的 validator 其 bond 會被 β（bonds penalty）懲罰，bond-weight = (1−β)W + β·W̄。文件原話是 validator 越貼近共識，EMA bonds 越強，能抽取的 emissions 越多 — [latent-to/developer-docs](https://github.com/latent-to/developer-docs/blob/main/docs/learn/yuma-consensus.md)；相關 hyperparameters：[bonds_penalty](https://www.bittensor.com/docs/hyperparameters/bonds-penalty)、[bonds_moving_avg](https://www.bittensor.com/docs/hyperparameters/bonds-moving-avg)
- 學術描述：YC 計算 stake 加權的中位數基準、裁剪離群 weights，再按裁剪後的總和分配 miner emissions — [Lui & Sun, arXiv:2507.02951 (2025-06)](https://arxiv.org/pdf/2507.02951)
- **Weight copying**：OTF 在 2024 年發表研究（BT Weight Copier, 2024-05-29），內容是 validator 不做評估、直接抄共識 weights 以拿 dividends。對策 commit-reveal 讓 weights 在一段 interval 內隱藏，之後用 time-lock 加密自動揭露；在適當條件下能壓低抄襲者收益，讓抄襲不划算 — [BT_Weight_Copier-29May2024.pdf](https://docs.learnbittensor.org/papers/BT_Weight_Copier-29May2024.pdf)；[weight-copying-in-bittensor](https://docs.learnbittensor.org/concepts/weight-copying-in-bittensor)（搜尋摘要）
- commit-reveal 的前提是共識權重矩陣在隱藏期間變化夠大。若 weights 變動很慢（例如每週一次），文件建議改用 Liquid Alpha 2 讓抄襲者被淘汰 — [commit-reveal docs](https://docs.learnbittensor.org/concepts/commit-reveal)（搜尋摘要；頁面本身已轉址，未能全文讀取）
- **Liquid Alpha**：每個 miner（YC3 下為每對 validator-miner）有自己的 bonds EMA α 值。validator 的 weight 與 bond 接近共識時 α 偏高（bonds 調整快），偏離時 α 偏低。預設上下限為 0.7 / 0.9。由於 bonds 是累積的，從零 bonds 起步的抄襲者，無法立刻拿到與長期誠實評分 validator 相同的 dividends — [Liquid Alpha](https://learnbittensor.org/concepts/scoring-rewards/liquid-alpha)；[consensus-based-weights](https://docs.learnbittensor.org/concepts/consensus-based-weights)（搜尋摘要）
- **Yuma 3（YC3）**：Yuma v2 下，validator 給某 miner 打分時，必須有 ≥50% 的 validators 也在投該 miner，才累積得到 bonds，結果「早期發現者」要等大 validators 跟進才拿得到 bonds。YC3 讓 validator 能透過 EMA 獨立累積 bonds，開啟 Liquid Alpha 後每對 validator-miner 有自己的 α。YC3 也修了 16-bit 整數精度不足、部分 validator 有給 weight 卻拿不到 bonds 的 bug，改用 fixed-point 運算 — [YC3 blog](https://docs.learnbittensor.org/learn/yc3-blog)；[YC3 Migration Guide](https://docs.learnbittensor.org/learn/yuma3-migration-guide)（搜尋摘要）
- `yuma_version` 是子網級 hyperparameter：2 = classic Yuma，3 = Yuma3 bond 計算，由各子網選用 — [bittensor.com hyperparameters: yuma3-enabled / yuma_version](https://www.bittensor.com/docs/hyperparameters/yuma3-enabled)
- tempo（epoch）預設 360 blocks（約 72 分鐘），子網 owner 可在 360 到 50,400 blocks（約 7 天）之間設定。emission 在 epoch 結束時結算，付給當下持有該 UID 的人 — [bittensor.com/docs/concepts/emissions](https://www.bittensor.com/docs/concepts/emissions)
- miner 註冊（UID registration）是浮動 burn 價：每次成功註冊價格 ×1.26（burn_increase_mult），每 360 blocks 減半回落，區間 min_burn τ0.0005 到 max_burn 100 TAO。burn 掉的 TAO 會換成子網 alpha 移出流通，deregister 不退款 — [bittensor.com: Registration burn](https://www.bittensor.com/llms.mdx/docs/guides/mining/burn/content.md)

### Inferences
- 子網內的競爭其實有兩場：miners 比誰的產出被 validators 評分高；validators 比誰「準確且及早」貼近共識（靠 bonds 拿 dividends）。clipping 限制單一 validator 抬高自家 miner，bonds 則獎勵早期而準確的評分。
- 整套機制以 stake 為錨，validator 的影響力與 stake 成正比，這是後面「中心化」批評的技術根源（見 Q4）。

### Gaps
- YC3 正式上線日期與預設啟用的子網比例：搜到的兩份 YC3 blog 副本編輯日期不同（2025-06 與 2026-08），無法確認。
- commit-reveal 目前版本（CRv3/CRv4、Drand 參數、預設 interval）：官方頁面已轉址，未能讀到全文。

## Q2. dTAO 與子網間 emissions 分配（alpha、AMM、分配公式演變、分潤比例、halving）

### Takeaway
2025 年 2 月 dTAO 上線後，每個子網都有自己的 alpha token 和 TAO/alpha AMM 池，子網之間比的是「市場給的需求訊號」。分配公式到目前改了三次：先按 EMA 價格；2025-11 改成 Taoflow（淨質押流入）；Taoflow 被批評容易刷，2026-06-23 改回 EMA 價格，並加上 miner-burn 懲罰；2026-07-27 起再加一道 Hill-function gate，只有大約前 32 名子網能拿到主要份額。2025 年 12 月第一次 halving 後，每 block 發行量從 1 TAO 降到 0.5 TAO（約 3,600 TAO/天）。

### Cited Findings
- **dTAO 前**：top 64 validators（按 TAO stake）決定各子網 emission 比例，等於由一小群 validator 掌控 — [FalconX/SubnetStats, 2026-05-13](https://www.falconx.io/newsroom/state-of-bittensor-subnet-adoption-trends-network-mechanics-and-covenants-departure)
- **dTAO 上線**：2025 年 2 月，第一個 dTAO block 為 4,920,351。原有 stake 轉為 root（SN0）TAO stake。每個子網有 alpha token，與 TAO 組成 AMM 池 — [bittensor.com/docs/concepts/emissions](https://www.bittensor.com/docs/concepts/emissions)；[FalconX](https://www.falconx.io/newsroom/state-of-bittensor-subnet-adoption-trends-network-mechanics-and-covenants-departure)
- **兩階段**：每個 block 的 coinbase 會鑄造 TAO、分給各子網並注入池子；每個 tempo（epoch）各子網再用 YC 分配累積的 alpha — [bittensor.com/docs](https://www.bittensor.com/docs/concepts/emissions)
- **Taoflow（2025-11 至 2026-06）**：分配依據改為各子網淨 TAO 質押流入（stake 減 unstake），先 gross 後 net。只有 EMA flow 為正的子網拿得到注入，零或負流入的子網拿 0 — [Taostats docs](https://taostats.io/docs/concepts/how-emission-works/tao-emission)；[KuCoin 新聞](https://www.kucoin.com/news/flash/bittensor-launches-taoflow-restructures-emission-model-around-real-time-staking-flows)
  - 平滑窗口來源互相矛盾：FalconX 說約 87 天 EMA；其他來源說約 30 天 half-life 或 rolling 30 天 — [FalconX](https://www.falconx.io/newsroom/state-of-bittensor-subnet-adoption-trends-network-mechanics-and-covenants-departure) vs [tao.media](https://www.tao.media/inside-consts-latest-upgrade-bittensors-new-emission-formula/)
- **Taoflow 被刷的方式**：operator 買入自家子網池子把流入訊號推正，收完額外 emission 後在窗口重置前賣出，再到別的子網重複。「在自己的多個子網之間輪轉 emission」成了一種策略 — [tao.media, 2026-06-24](https://www.tao.media/inside-consts-latest-upgrade-bittensors-new-emission-formula/)
- **Taoflow 副作用**：子網用 buyback、壓低 miner incentive 來美化 flow。2026-04-16 時，128 個子網中有 67 個把 99%+ 的 miner incentive burn 掉，只有 20 個 burn 0% — [FalconX](https://www.falconx.io/newsroom/state-of-bittensor-subnet-adoption-trends-network-mechanics-and-covenants-departure)
- **2026-06-23 改回價格制，加 miner-burn 懲罰**：Taostats 原文是 Taoflow「was replaced on 2026-06-23 by the price-based shares + miner-burn scaling design」。tao.media 報導的提案（PR #2781，v3.4.6-421）包含平滑 alpha 價格、root proportion（新子網有結構性加成，隨成熟遞減）、miner burn 懲罰（把獎勵導給 owner 或 burn 掉的子網按比例少拿），理由是「挖礦型子網不該比不挖礦的吃虧」 — [Taostats](https://taostats.io/docs/concepts/how-emission-works/tao-emission)；[tao.media](https://www.tao.media/inside-consts-latest-upgrade-bittensors-new-emission-formula/)
- **2026-07-27 Spec 440：emission gate（現行機制，Taostats 頁面 2026-09-15 複核）**：
  - demand_i = subnet_moving_price × (1 − miner_burned)，再跨子網正規化。之後 PR #2800 移除了 root_proportion 加權 — [Taostats](https://taostats.io/docs/concepts/how-emission-works/tao-emission)
  - gate = 1 / (1 + (θ/share)^h)，h 預設 3，θ 為第 32 高的 adjusted share，每 360 blocks 重算。高於門檻的子網幾乎保有全部份額，長尾被壓向 0。最終 e_i = s_i·gate(s_i) / Σ s_j·gate(s_j) — [bittensor.com/docs](https://www.bittensor.com/docs/concepts/emissions)；[Taostats](https://taostats.io/docs/concepts/how-emission-works/tao-emission)
  - Taostats 原文：「Tao Flow / Net Tao Flow no longer drive emission」
  - EMA 價格平滑：ema_alpha = base_alpha × blocks_since_start / (blocks_since_start + halving_blocks)，halving_blocks 預設 201,600（約 4 週），所以新子網的 EMA 價格調整得慢。輸入 EMA 的 spot price 上限為 1.0 — [bittensor.com/docs](https://www.bittensor.com/docs/concepts/emissions)
- **池子注入**：tao_in = 子網 emission 份額；alpha_in = tao_in / price，所以注入不影響價格。池子為 Balancer 式加權池，權重起始 0.5/0.5，限制在 [0.01, 0.99]。參與者端 alpha_out 每 block 最多 1 alpha，年輕子網每 block 合計最多鑄 2 alpha。注入不了的 TAO 會在自家池換成 alpha，成為 protocol-owned alpha — [bittensor.com/docs](https://www.bittensor.com/docs/concepts/emissions)
- **子網內分潤（historical default）**：Owner 18%、Miners 41%、Validators 及其 stakers 41%。現在 owner 可在鏈上限制內設定 [burn, recycle, owner, validator, miner] 向量：miner ≥33%、validator ≤50%，owner 份額可設 0。若 miner incentive 總和為 0，miner 份額轉給 validators — [bittensor.com/docs](https://www.bittensor.com/docs/concepts/emissions)
- **Root（SN0）分潤**：root 基本份額 = 41% × x/(x+A)，x = root_tao × TaoWeight，A = 子網 alpha 發行量，從 validator 份額頂端扣除。TaoWeight 目前為 0.18（治理設定）。只有在合格非 root 子網 EMA 價格總和 > 1.0 時，root alpha 才會支付，否則 recycle — [bittensor.com/docs](https://www.bittensor.com/docs/concepts/emissions)
- 2026-05-01 時，約 21.3% 的 TAO 質押在子網、49.6% 在 root（SN0）。市值最大的子網 Chutes root proportion 為 15% — [FalconX](https://www.falconx.io/newsroom/state-of-bittensor-subnet-adoption-trends-network-mechanics-and-covenants-departure)
- **Halving**：觸發條件是 total issuance 達到中點（10.5M、15.75M…），不是固定 block 數；recycled TAO 和手續費會延後 halving。第一次 halving 發生在 2025 年 12 月，每 block 從 1 TAO 降到 0.5 TAO（約 7,200 → 3,600 TAO/天） — [bittensor.com/docs](https://www.bittensor.com/docs/concepts/emissions)；事前報導預估日期為 2025-12-14 — [The Block, 2025-12-07](https://www.theblock.co/news/ecosystems/2025-12-07-bittensors-halving-tao-price-381638)
- 各子網 alpha token 也有自己的 halving（該子網 token 發行達 10.5M 時觸發），最老的子網估計最早 2027 年發生。TAO halving 時，子網池的 TAO 與 alpha 注入同步減半 — [FalconX](https://www.falconx.io/newsroom/state-of-bittensor-subnet-adoption-trends-network-mechanics-and-covenants-departure)；[Crypto.com](https://crypto.com/us/market-updates/bittensor-halving-all-you-need-to-know)
- 2026-05-04 時，42 個子網獲得 chain buys，最高 330 TAO/天（約 $92K） — [FalconX](https://www.falconx.io/newsroom/state-of-bittensor-subnet-adoption-trends-network-mechanics-and-covenants-departure)

### Inferences
- 子網間競爭的「計分方式」在 22 個月內改了 3 次（price → flow → price+burn → price+burn+gate），說明協議一直在跟刷分行為賽跑。現行 gate 設計讓前約 32 名子網拿走絕大部分 emission，形成明顯的贏家通吃結構。
- miner-burn 懲罰直接回應「owner 把 miner 份額 burn 掉、拿 emission 去護盤」的做法：子網若不真的付錢給 miners，就會少拿 emission。
- halving 讓全網新增 TAO 減半，子網之間爭的是一塊縮小中的餅，gate 又把長尾壓到 0，長尾子網的生存壓力上升（屬推論，未找到 halving 後的實證數據）。

### Gaps
- Taoflow EMA 窗口確切參數（87 天 vs 30 天 half-life）：來源互相矛盾。
- 2026-07 以後到 2026-12 是否還有新改動：未找到 2026-09 以後的來源。
- halving 實際發生的確切 block / 日期與對 TAO 價格、子網的事後影響：只找到事前報導。

## Q3. 子網註冊成本、deregistration、子網數量、root network 變化

### Takeaway
子網上限 128 個（dTAO 上線時為 64 個），已滿。新子網註冊價格由演算法決定，每次有人註冊就倍增、沒人註冊就慢慢衰減，2026-05 一度從 230 TAO 跳到 1,500 TAO。2025-09 起恢復 deregistration：額滿時新註冊會把「非 immunity 期、EMA 價格最低」的子網踢出，alpha 持有者按比例換回 TAO。社群討論過擴容到 256 個，但未見已生效的證據。

### Cited Findings
- 子網數：dTAO 上線時（2025-02）64 個，2026-05 時 128 個。社群在討論把上限擴到 256 — [FalconX, 2026-05-13](https://www.falconx.io/newsroom/state-of-bittensor-subnet-adoption-trends-network-mechanics-and-covenants-departure)；2025-12 halving 前報導為 129 個 active subnets — [Crypto.com](https://crypto.com/us/market-updates/bittensor-halving-all-you-need-to-know)
- **Deregistration**：2025-09 重新引入。網路滿 128 時若有新子網註冊，非 immune 子網中 EMA 價格最低者被 deregister，其 alpha 轉回 TAO 退給參與者。新子網有 4 個月 immunity，兩次註冊或 deregistration 之間至少間隔 2 天 — [FalconX](https://www.falconx.io/newsroom/state-of-bittensor-subnet-adoption-trends-network-mechanics-and-covenants-departure)；[subnet-deregistration docs](https://docs.learnbittensor.org/subnets/subnet-deregistration)（搜尋摘要，頁面最後編輯 2026-06）
- **註冊成本**：演算法定價，每次成功註冊倍增，無人註冊時緩慢衰減。2026-05-12 前後從 230 TAO 升到 1,500 TAO（漲 6.5 倍），一個 slot 約值 $470K — [Crypto Briefing](https://cryptobriefing.com/bittensor-subnet-registration-cost-rises/)；[ValueTheMarkets](https://www.valuethemarkets.com/cryptocurrency/news/bittensors-subnet-registration-costs-soar-to-470000-implications-for-investors)
- **lock 還是 burn（來源矛盾）**：Crypto Briefing 說註冊 TAO 是 lock，deregister 後可取回。Taostats 文件（搜尋摘要）則說 2025-10-01 之後註冊的子網，註冊費一部分注入子網流動性池、其餘 recycle/burn，不再退 lock cost，舊的 alpha-to-owner 機制也已移除 — [Crypto Briefing](https://cryptobriefing.com/bittensor-subnet-registration-cost-rises/) vs [Taostats Subnet Registration](https://docs.taostats.io/docs/subnet-registration)
- 二級市場買現成子網可能比新註冊便宜。網路收入（註冊費 + 交易費）年化 $17M+（Artemis 數據） — [FalconX](https://www.falconx.io/newsroom/state-of-bittensor-subnet-adoption-trends-network-mechanics-and-covenants-departure)
- **Root network 變化**：dTAO 前由 root 的 top 64 validators 投票決定子網 emission。dTAO 後 root 變成 SN0，是 TAO 質押的「指數式」選項，透過 root proportion 從各子網 validator 份額分 TAO dividends（見 Q2） — [FalconX](https://www.falconx.io/newsroom/state-of-bittensor-subnet-adoption-trends-network-mechanics-and-covenants-departure)；[bittensor.com/docs](https://www.bittensor.com/docs/concepts/emissions)

### Inferences
- 「上限 128 + 最低價者出局 + 註冊價倍增」把子網 slot 變成稀缺資產，排名墊底的子網面臨被淘汰的實質風險，競爭不只是 emission 多寡，也關乎能不能留在網路上。
- 2026-07 的 gate 用的也是價格，與 deregistration 標準（EMA 價格最低）一致，價格同時決定拿多少與能不能留下。

### Gaps
- 2026-12 當下的確切子網數、註冊價格：未找到即時數據（taostats 頁面為動態內容）。
- 256 上限是否已上線：未找到確認來源。
- 註冊費 lock 與 burn 的現行規則：來源衝突，建議以 Taostats 或鏈上數據為準。

## Q4. 批評：中心化（OTF / 創辦人 / 大 validator）、mercenary miners、emission-chasing vs 真實收入、價格驅動分配；以及 "Build on open intelligence" 出處

### Takeaway
主要批評集中在四點：(1) 治理中心化，Triumvirate 多簽、共同創辦人 Jacob Steeves 被指實質控制，2026-04 Covenant AI 以「decentralization theatre」為由退出；(2) 獎勵主要由 stake 決定，與品質關聯弱；(3) emission 分配一再被刷（Taoflow 輪轉、burn miner 份額護盤）；(4) 網路真實收入（約 $17M 年化）與 emission 價值（每年數億美元）落差大。"Build on open intelligence" 這句話沒有找到官方出處。

### Cited Findings
- **Covenant AI 退出（2026-04-09）**：Covenant（Templar、Grail、Basilica 等子網，皆屬市值前 15 大）創辦人 Sam Dare 稱 Bittensor 治理是「decentralization theatre」，指 Steeves 實質控制 Triumvirate（三人多簽，負責網路升級）、單方面部署變更。有報導指 2023 到 2026 年 41 次升級中有 38 次由 Steeves 控制的基礎設施提出、首簽並部署。TAO 跌約 15% 到 18%。Steeves 否認能暫停 emission，說自己「沒有任何超出一般 TAO 持有者的特權」 — [The Block, 2026-04-09](https://www.theblock.co/news/ecosystems/2026-04-09-covenant-ai-exits-bittensor-tao-396959)；[The Block: Steeves 否認](https://theblock.co/post/397028/bittensor-co-founder-denies-suspending-subnet-emissions-after-covenant-ai-exit)；[Cointelegraph](https://cointelegraph.com/news/covenant-ai-leaves-bittensor-decentralization-tao-drops-18)
- FalconX 的說法：Covenant 退出後賣出全部子網 token，相關子網價格一度跌達 40%、TAO 數小時內跌 24%。有第三方指出 Covenant 的公告全文由 AI 撰寫 — [FalconX](https://www.falconx.io/newsroom/state-of-bittensor-subnet-adoption-trends-network-mechanics-and-covenants-departure)（跌幅數字與 The Block 不一致，可能取的時間窗不同）
- **治理路線圖（2026-02 提出）**：轉向 nominated PoS 與鏈上治理，目標在 2026 年底前完全去中心化治理，以頂尖子網 operator 與 validator 組成的輪替組取代 Triumvirate — [FalconX](https://www.falconx.io/newsroom/state-of-bittensor-subnet-adoption-trends-network-mechanics-and-covenants-departure)（是否如期完成未查證）
- **stake 驅動獎勵**：分析全部 64 個子網的鏈上數據後，發現 stake 與 rewards 都相當集中，「rewards are overwhelmingly driven by stake」，品質與報酬明顯錯配。建議的改法包括 performance-weighted emission split，以及把 stake 上限設在第 88 百分位，以提高發動 51% 攻擊所需的聯盟規模 — [Lui & Sun, arXiv:2507.02951, 2025-06-29](https://arxiv.org/abs/2507.02951)
- **Emission-chasing / 刷分**：Taoflow 期間 operator 會買入自家池子刷流入，再在子網之間輪轉 — [tao.media](https://www.tao.media/inside-consts-latest-upgrade-bittensors-new-emission-formula/)。2026-04 時過半子網（67/128）burn 掉 99%+ 的 miner incentive，用來護盤或美化 flow — [FalconX](https://www.falconx.io/newsroom/state-of-bittensor-subnet-adoption-trends-network-mechanics-and-covenants-departure)
- **真實收入 vs emission**：網路收入年化 $17M+；幾個子網年化收入超過 $1M；子網 emissions 每年價值數億美元；TAO 市值 $2.4B（2026-05） — [FalconX](https://www.falconx.io/newsroom/state-of-bittensor-subnet-adoption-trends-network-mechanics-and-covenants-departure)
- **Weight copying** 是 OTF 自己承認的結構性問題（見 Q1）— [BT_Weight_Copier-29May2024.pdf](https://docs.learnbittensor.org/papers/BT_Weight_Copier-29May2024.pdf)
- **"Build on open intelligence" 出處**：精確字串搜尋沒有任何結果。bittensor.com 首頁 headline 為「Bittensor — decentralized machine intelligence network」，副標說 Bittensor 是 independent subnets 生產 digital commodities、鏈以 TAO 支付貢獻者的 open network，頁面上沒有出現「open intelligence」 — [bittensor.com](https://bittensor.com)（2026-12-13 抓取）。相近說法：Macrocosmos（多個子網的營運方）的 tagline「Open intelligence, incentivised」 — [Macrocosmos Substack](https://macrocosmosai.substack.com/about)；OTF 描述使命為以可程式化激勵加速 open-source intelligence markets — [Opentensor Foundation LinkedIn](https://ca.linkedin.com/company/bittensor)

### Inferences
- 「Build on open intelligence」較可能是報告撰寫方自訂的 framing，或某個子網、活動、第三方的文案，而不是 Bittensor/OTF 的官方 tagline。建議報告中不要把它歸為官方說法。
- 從「top 64 validators 決定」到「市場價格決定」，分配權從少數 validators 轉到資本市場，但兩者都不直接衡量 AI 產出品質。批評者的核心論點是：emission 跟著資本與投機走，不跟著真實需求或收入走。
- 2026-06 的 miner-burn 懲罰與 gate 機制，可視為官方對「emission-chasing、不付錢給 miners」批評的部分回應。

### Gaps
- top validators（如 OTF 自營 validator 等）的具體 stake 集中度數字（Gini、前 N 名占比）：arXiv 全文未讀取，摘要中沒有。
- mercenary miners（短期套利、跨子網追 emission 的 miners）的量化研究：未找到可靠來源。
- Messari / Galaxy / Delphi 的報告：本輪未讀取全文（搜尋結果中有 [Messari: less leakage more leverage](https://messari.io/report/bittensor-less-leakage-more-leverage)，未查閱）。
- 2026 年底去中心化治理目標是否達成、Triumvirate 是否已被取代：未找到 2026 下半年的來源。
