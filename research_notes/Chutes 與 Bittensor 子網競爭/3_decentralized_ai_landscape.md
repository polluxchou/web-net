# 去中心化 AI 網路全景：Bittensor/Chutes 的定位（截至 2026-12）

> 研究日期：2026-12-13。整體資料品質提醒：2026 年度的「權威報告」（Messari/Galaxy/Delphi）全文多數無法直接取得，許多數字來自部落格、聚合站與專案自報，彼此常有衝突；下文逐條標註來源與衝突。Bittensor 內部機制與 Chutes 細節由其他研究員負責，此處只簡述。

---

## 1. Compute / Inference 層：Akash、io.net、Render、Aethir、Targon (SN4)、Hyperbolic、Ritual、Atoma

### Takeaway
Compute 層已分化為「GPU 租賃市場」（Akash、io.net、Render、Aethir）與「可驗證/機密推論」（Targon、Atoma、Hyperbolic、Ritual、Chutes）。Aethir 自報營收最大，但各家數字多為自報或「估算」，Akash 與 io.net 的鏈上實收遠小於行銷數字；Bittensor 的 Chutes/Targon 屬於推論 API 層，直接與 OpenRouter 上的中心化供應商競爭。

### Cited Findings
**分層地圖**
- 2026-07 一份全景整理把 io.net、Akash、Render、Aethir、Targon、Bittensor compute 子網歸為 compute marketplace；Venice、Chutes、OpenGradient、Targon 歸為 inference & verification；訓練層為 Prime Intellect、Nous、Gensyn（當時描述為 pre-token/testnet，已過時）、Macrocosmos、Pluralis/Templar；資料層 Grass、Vana、Filecoin、Walrus；隱私層 Nillion、Arcium、Oasis；結算層 x402（Coinbase，USDC 結算，無代幣） — [prompt20, 2026-07-24 更新](https://blog.prompt20.com/posts/decentralized-ai/)
- 同文：x402 至 2026-05 超過 1.73 億筆交易；agentic payments 至 2026-06 累計 $125M；Virtuals 約 238 萬 agent jobs、約 $480M「agentic GDP」 — [prompt20](https://blog.prompt20.com/posts/decentralized-ai/)

**Akash**
- Messari Q4 2025：新 lease 季增 28% 至 34,300 — [Coinpaprika 引 Messari](https://coinpaprika.com/education/akash-network/)；[Akash Q4 2025 Report](https://akash.network/blog/q4-2025-report/)
- Messari Q1 2026：新 lease 季增 27.1% 至 43,540，但 lease（compute）營收同期**下降 45% 至 $253,250**；至 2026-03-31 BME（burn-mint equilibrium）燒毀 53,520 AKT — [Coinpaprika 引 Messari](https://coinpaprika.com/education/akash-network/)
- 衝突：另一來源稱 Messari Q1 2026 報告顯示 Akash「compute spend 突破 $5M 創新高」，且 managed inference 到 2026-07 每日處理 >10B tokens；同時有來源指 Q1 2026 活躍 provider 降至 58 家 — [Go2Mars/Medium 等彙整之搜尋結果](https://medium.com/@Go2Mars/2026-real-progress-and-investment-opportunities-in-decentralized-compute-networks-depin-5791ceed802a)（$5M 與 $253K 差距大，可能是「累計/含 AKT 計價」與「當季 USD lease 營收」口徑不同，未能核實）
- Q3 2026：租戶在 Akash lease 上花費 $806,464，為 Q1 的 3.2 倍（Coinpaprika 稱與 Messari 誤差 0.2%） — [Coinpaprika](https://coinpaprika.com/education/akash-network/)
- 2026-11-02 Proposal 346 以 97.27% 通過，將 Akash 遷往 Solana（未經一手來源核實） — [Coinpaprika](https://coinpaprika.com/education/akash-network/)
- 2026 年經濟升級將 compute 付款導入 AKT 並燒毀；AKT 2026 年大部分時間低於 $1；支持者宣稱比大型雲便宜 70–90% — [HOGE Wire, 2026-08-29](https://hoge.gg/decentralized-inference-2026-verification-trust/)

**io.net**
- 2026-12-09 公告累計 network earnings $30.1M（客戶購買 GPU compute），2026-10 單月 $1.13M；經 OpenRouter 的峰值日推論量由 6 月約 4B tokens 增至 10 月約 20B — [Unite.AI](https://www.unite.ai/io-net-reports-network-earnings-milestone-as-inference-demand-grows/)
- io.net 文件自承這些數字「reflect estimated values based on compute provided, not actual payments or finalized settlements」；年化約 $16.3M（30 日口徑，2026-11-20） — 同上及 [GitHub DePIN Dispatch, 2026-09](https://github.com/Ricosworks1/depin-research-reports/releases/tag/depin-dispatch-marketing-metrics-machine-reality-20260916)
- GPU 數量爭議：2026-11-20 explorer 顯示 1,702 張活躍 GPU，官網宣稱「30,000+」；某指數 H100 $3.87/hr（io.net）vs $6.88/hr（AWS） — [KuCoin blog 等搜尋彙整](https://www.kucoin.com/blog/depin-vs-big-tech-gpu-marketplaces)
- 宣稱聚合 100+ 國家 100,000+ GPU（基於 Ray）；IO 代幣 2026-08 底約 $0.14 — [HOGE Wire](https://hoge.gg/decentralized-inference-2026-verification-trust/)

**Render**
- 由 3D 渲染擴展到 AI inference/ML；2026 待決提案擬整合 Salad 去中心化 GPU 網路，新增約 60,000 GPU；未找到 2026 經核實營收 — [KuCoin blog](https://www.kucoin.com/blog/ai-compute-crypto-depin-narrative)
- 一來源稱 DePIN Pulse 上有鏈上營收的 Render + Akash 合計年化約 $9.3M — [GitHub Comparative Analysis, 2026-09](https://github.com/Ricosworks1/blockchain-payment-flow-analysis/releases/tag/comparative-analysis-depin-revenue-vs-token-prices-sept-2026)

**Aethir**
- 數字衝突極大：約 $166M ARR、>1.5B compute hours（未註日期） — [prompt20](https://blog.prompt20.com/posts/decentralized-ai/)；約 $150M ARR／2025 年營收 $127.8M（部落格）；但 2026-11 文章引 Aethir 自家 dashboard 僅 $47.68M/年 — [GitHub DePIN 報告彙整](https://github.com/Ricosworks1/blockchain-payment-flow-analysis/releases/tag/deep-dive-decentralized-gpu-compute-ai-market-sept-2026)；另稱 2026-01 Aethir 單月 DePIN 營收居冠 — [KuCoin blog](https://www.kucoin.com/blog/depin-vs-big-tech-gpu-marketplaces)

**Targon (SN4, Manifold Labs)**
- 產品為機密 GPU 雲；2026 推出 TargonOS，可租 VM；2026-03 與 Intel 合作白皮書：Intel TDX（CPU 加密 VM）+ NVIDIA Confidential Computing（GPU 記憶體/PCIe 加密） — [Targon Intel Whitepaper](https://targon.com/releases/intel-whitepaper)
- Manifold 2025-08 完成 $10.5M Series A — [Manifold](https://manifold.inc/releases/series-a-announcement)
- 營收：自報約 $10.4M ARR（Pine Analytics 指為「projection」非審計數字）；RootData 列自報近 90 日僅約 $100K，兩者差兩個數量級 — [RootData](https://www.rootdata.com/projects/detail/targon?k=MjAwOTY%3D)；[iq.wiki](https://iq.wiki/en/wiki/targon)
- Dippy（號稱 8M+ 用戶）將後端遷至 Targon — [bex.co, 2026-05-03](https://bex.co/blog/2026/05/03/bittensor-43m-revenue-decentralized-ai-inflection/)

**Hyperbolic / Atoma / Ritual**
- Hyperbolic：GPU marketplace + 推論協調網路；驗證研究 SVIP（hashing-based verifiable LLM inference）；在 hashing 與 sampling 類別被歸類 — [Equilibrium](https://equilibrium.co/writing/state-of-verifiable-inference/)；[HOGE Wire](https://hoge.gg/decentralized-inference-2026-verification-trust/)
- Atoma：TEE 節點做可驗證+機密推論，無 TEE 硬體時用 random sampling — [Equilibrium](https://equilibrium.co/writing/state-of-verifiable-inference/)
- Ritual：建構專用推論層（Ritual Chain，舊資料稱 closed testnet），**未發幣**，任何自稱 Ritual 的代幣應視為詐騙；與 Allora 合作（Ritual 跑端到端推論，Allora 協助產生新模型） — [HOGE Wire](https://hoge.gg/decentralized-inference-2026-verification-trust/)；[Messari Allora](https://messari.io/report/allora-network-inference-synthesis-validated-on-mainnet)

### Inferences
- 「營收」口徑混亂是本層最大問題：io.net 的 earnings 是估算值、Akash 的 lease 營收僅數十萬美元/季、Aethir 自報與 dashboard 差 3 倍。報告撰寫時應以「鏈上實收」為主、自報 ARR 為輔。
- Akash lease 數成長但營收下降（Q1 2026），暗示單價下滑或小額 lease 增加——典型的補貼型需求跡象；Q3 回升 3.2 倍說明有真實需求，但絕對值仍很小（季 <$1M）。
- 相較之下，Chutes（Bittensor）以推論 API 形態切入 OpenRouter 流量，與 io.net 在 OpenRouter 上直接競爭；Targon 則與 Atoma/Phala 在「TEE 機密推論」上競爭。

### Gaps
- 未取得 Messari 2026 Q2/Q3 Akash、Render、io.net 原始報告；Render 2026 營收無可靠來源。
- Hyperbolic、Atoma 2026 年最新營運數據、融資狀況未找到；Ritual mainnet 狀態未確認。
- Galaxy/Delphi/a16z 2026 DeAI 報告未能取得全文。

---

## 2. Training 層：Prime Intellect、Nous Psyche、Gensyn、Templar/Covenant (SN3)、Pluralis

### Takeaway
2026 年去中心化預訓練規模到達 40B–72B（Nous Consilience 40B、Covenant-72B），但最具商業成果的團隊（Prime Intellect、Nous）旗艦模型實際多在中心化叢集完成或以 post-training 為主，且其營收來自中心化產品。Bittensor 最重要的訓練子網 Templar 的團隊 Covenant AI 於 2026-04-09 出走，是 Bittensor 在訓練層的重大挫折。

### Cited Findings
**Prime Intellect**
- INTELLECT-1：10B 參數、1T tokens、約 30 名貢獻者跨三大洲；宣稱通訊量比標準 data-parallel 減少 400x（DiLoCo 系） — [prompt20](https://blog.prompt20.com/posts/decentralized-ai/)
- INTELLECT-2：32B 推理模型，全球分散式非同步 RL（PRIME-RL、SHARDCAST），推論 worker 可低至 4 張 RTX 3090 — [Prime Intellect blog](https://www.primeintellect.ai/blog/intellect-2)
- INTELLECT-3（技術報告 2025-12-18）：106B MoE / 12B active，基於 GLM-4.5-Air 做大規模 RL post-train；在 **512 張 H200、64 節點的中心化叢集**上訓練約兩個月；開源 prime-rl 與 environments — [arXiv 2512.16144](https://arxiv.org/abs/2512.16144v1)；批評：「open-source ambition meets centralized reality」 — [Implicator](https://www.implicator.ai/prime-intellects-intellect-3-open-source-ambition-meets-centralized-reality/)
- 2026-07-08 完成 $130M Series A，估值 $1B，Radical Ventures 領投，NVIDIA Ventures、Intel Capital、Dell 參投；總融資 >$150M — [SiliconANGLE](https://siliconangle.com/2026/07/08/prime-intellect-raises-130m-1b-valuation-ai-training-platform/)；[Intel Capital](https://intelcapital.com/prime-intellect-raises-130m-series-a-to-build-the-open-superintelligence-stack)
- 融資前年化營收超過 $100M，約 6,000 客戶（報導引述）；CB Insights 另列 2026-01 一筆 $49.94M，與上述未能調和 — [搜尋彙整：SiliconANGLE/CB Insights](https://www.cbinsights.com/company/prime-intellect/financials)
- 2026-10 hosted training 支援 full-parameter training（beta） — [Sacra](https://sacra.com/research/prime-intellect)
- 未找到 INTELLECT-4 的任何公告。

**Nous Research / Psyche**
- Psyche 以 Solana 協調訓練、鏈上評分與獎勵各節點 gradient 貢獻（DisTrO 低通訊優化器） — [Spheron](https://www.spheron.network/blog/decentralized-llm-training-pluralis-prime-intellect-nous-psyche/)
- Nous 自稱 Consilience 40B（約 20T tokens）是「the largest distributed pre-training run ever」（當時口徑）；計畫在 Psyche 上以 ByteDance 36B 訓練 Hermes 4 — [Nous: The Next Phase of Psyche](https://nousresearch.com/the-next-phase-of-psyche)
- 融資：2026-07 報導以 $1.5B 估值募至少 $75M（Robot Ventures 領投） — [The Block](https://www.theblock.co/post/408237)；2026-10-07 TechCrunch 報導 $90M Series B、累計 $158M（另有來源稱 $145M） — [Crypto Briefing](https://cryptobriefing.com/nous-research-series-b-hermes-agent/)；資金用於 Hermes Agent 與 Hermes for Businesses
- 有來源指 Psyche 參與者為 curated/gated（非完全 permissionless） — [Spheron 等搜尋彙整](https://www.spheron.network/blog/decentralized-llm-training-pluralis-prime-intellect-nous-psyche/)

**Gensyn**
- 2023-06 a16z 領投 $43M Series A（總計約 $50M） — [CoinDesk](https://www.coindesk.com/business/2023/06/11/blockchain-based-ai-compute-protocol-gensyn-closes-43m-series-a-funding-round-led-by-a16z)
- Verde 驗證論文 2025-02（optimistic/refereed delegation 類） — [arXiv 2502.19405](https://arxiv.org/abs/2502.19405)
- 2026-04-22 mainnet（Ethereum L2 rollup），宣稱首日 5,000+ H100 等效算力；2026-04-29 $AI TGE，總量 10B，Binance HODLer airdrop 1 億枚；2026-09 底 $AI 約 $0.02，較 4 月高點跌約 80%，流通約 13% — [HOGE Wire: Gensyn in 2026](https://hoge.gg/gensyn-2026-bandwidth-wall-decentralized-ai-training/)；[StartupFortune](https://startupfortune.com/gensyn-launches-its-mainnet-and-bets-that-ai-agents-can-fix-the-broken-economics-of-decentralized-compute/)
- 2026 推出 Delphi（AI 結算預測市場）與 Judge（可驗證模型評估）；文件**未列出任何官方 RL Swarm 正在運行** — 同上
- 衝突：2026-07 的 prompt20 仍描述 Gensyn 為「pre-token, testnet」，已過時 — [prompt20](https://blog.prompt20.com/posts/decentralized-ai/)

**Templar (SN3) / Covenant AI**
- 2026-03-10 完成 Covenant-72B，被稱為史上最大去中心化 LLM 預訓練，70+ 貢獻者、商用網路、permissionless — [bex.co](https://bex.co/blog/2026/05/03/bittensor-43m-revenue-decentralized-ai-inflection/)；[The Block](https://www.theblock.co/post/396959)
- 2026-04-09 Covenant AI（Sam Dare）宣布退出 Bittensor，稱三人 triumvirate 多簽是「decentralization theatre」，指控 Jacob Steeves（Const）暫停其子網 emissions、撤銷管理權限、單方面棄用基礎設施；TAO 兩小時內由 $338 跌至 $285（約 -15%），後回到 $294 — [The Block](https://www.theblock.co/post/396959)
- Steeves 間接回應，宣稱將推出「lock-based subnet ownership」；隔日有標題稱他否認暫停 emissions — 同上
- Covenant 同時帶走 Basilica (SN39)、Grail (SN81)；CryptoSlate 報導退出前疑似拋售約 37,000 TAO 等值子網 alpha（未證實） — [CryptoSlate](https://cryptoslate.com/?p=528997)；[KuCoin](https://www.kucoin.com/news/flash/covenant-ai-exits-bittensor-network-criticizes-centralized-governance)

**Pluralis Research**
- 路線為 Protocol Learning：model parallelism（pipeline）跨低頻寬節點，模型權重不完整存在任一節點 — [Pluralis blog](https://pluralis.ai/blog/a-third-path-protocol-learning/)；研究基礎 arXiv 2506.01260（NeurIPS 2025）
- Node0-7.5B（2025-09，36.6B tokens）→ Agora 系統；Pluralis-8B（2026-05，531.8B tokens，非同步 SPARTA）；Pluralis-13B（2026-09，62.4B tokens，系統測試） — [Pluralis docs](https://pluralis.ai/docs/)；技術報告 [arXiv 2607.13332](https://www.alphaxiv.org/abs/2607.13332.md)
- Protocol NanoGPT 挑戰賽 2026-09-29 至 12-01，模擬 200 Mb/s、50 ms 延遲 — [Pluralis events](https://pluralis.ai/events/)

### Inferences
- 規模排序（2026 年公開資料）：Covenant-72B（Bittensor 激勵、permissionless）> Consilience 40B（Psyche）> Pluralis 13B/8B（model-parallel）> INTELLECT-1 10B。但這些模型品質均遠落後前沿閉源模型。
- 「去中心化訓練」的商業化實際走向是中心化產品化：Prime Intellect（$100M+ ARR、hosted training）、Nous（Hermes Agent）——融資與營收主要不依賴代幣。Bittensor 的訓練子網則依賴 emissions，Covenant 出走顯示其治理集中風險會直接摧毀子網資產價值。
- Gensyn 的代幣表現（-80%）與無活躍 swarm，說明 TGE 先於產品需求的風險。

### Gaps
- Templar/SN3 在 Covenant 退出後是否由他人接手、Covenant 新專案為何，未找到。
- Consilience 40B 最終是否完成及其評測，未直接核實。
- Prime Intellect $100M ARR 的組成（GPU 轉售 vs 訓練服務）不明。

---

## 3. 其他 Bittensor 子網與非 Bittensor「激勵競賽」網路（Allora、Numerai 等）

### Takeaway
Bittensor 子網營收高度集中於少數（Chutes、Targon），2026 Q1 子網服務營收據報約 $43M；非 Bittensor 的「激勵競賽」模式中，Numerai 是唯一有長期真實金融產出的案例，Allora 已上 mainnet 但仍早期。

### Cited Findings
- Bittensor 2026 年中約 128 個活躍子網，路線圖往 256；dTAO 於 2025-02 上線；共識為 Yuma Consensus（validator 權重的中位數式聚合） — [prompt20](https://blog.prompt20.com/posts/decentralized-ai/)
- 2026 Q1 子網層服務營收約 $43M（年化 $172M，不含 emissions）；Chutes (SN64) >9.1T tokens、>400K 用戶、約 20–25% 日流量來自 OpenRouter、首個累計推論量破 $100M 的子網；Templar 營收不計入 $43M；2025-12 halving 後每日 emissions 7,200 → 3,600 TAO — [bex.co, 2026-05-03](https://bex.co/blog/2026/05/03/bittensor-43m-revenue-decentralized-ai-inflection/)（注意：bex.co 為利害關係方，數字來自二手新聞，未經鏈上核實；文中「Nvidia 投入約 $420M 於 TAO」之說高度可疑，不宜引用）
- 營收集中於少數高用量客戶；Q1 有子網退出導致約 $10M TAO 被拋售 — 同上
- Chutes 2026-02-27 關閉免費層，部分用戶取得付費 100–324 倍的價值；訂閱上限改為 PAYG 價值的 5 倍 — [HOGE Wire 引 Sulat](https://hoge.gg/decentralized-inference-2026-verification-trust/)
- **Allora**：mainnet 運行；Messari 2026-03 報告稱 inference synthesis 在 mainnet 驗證，觀察期方向準確率 58.56%；2025-12 擴展至 Solana 提供推論 feed；第三方評論稱 2026-11 有 48.55% 內部人 cliff unlock（低權威來源，需核實） — [Messari](https://messari.io/report/allora-network-inference-synthesis-validated-on-mainnet)；[ownyourmind.ai](https://ownyourmind.ai/projects/allora/)
- **Numerai**：2025-08 JPMorgan Asset Management 承諾最多 $500M，NMR 漲約 33% — [The Block](https://www.theblock.co/post/368342/ai-hedge-fund-numerai-secures-up-to-500-million-from-jpmorgan)；Blockworks 2026-11-02 稱全公司 AUM 約 $770M，同文又說「approaching $1B」（自相矛盾）；2025-07 至 2026-07 回購約 $3.2M NMR — [Blockworks](https://blockworks.com/newsletter/0xresearch/issue/post_28edabc6-9322-45ad-b4af-50e42c7f2a10)

### Inferences
- Numerai 模式（staking 預測、以真實基金績效回饋）是「激勵競賽」最接近可持續的範例：外部資金（AUM）而非代幣通膨支撐價值。Bittensor 子網若要擺脫 emissions 依賴，需類似的外部付費需求。
- 在 Bittensor 內，Chutes 的競爭者主要是 Targon（同為推論/機密運算）；Covenant 系子網（SN3/39/81）退出後，訓練與 compute 子網版圖出現空缺。

### Gaps
- 未取得 Ridges、Gradients、Score、Macrocosmos 等子網 2026 年營收或用量的可靠數據（由其他研究員負責 Bittensor 內部，故未深追）。
- Allora 的 ALLO 代幣價格與 2026 下半年用量未找到可靠來源。

---

## 4. 驗證機制：TEE、proof-of-learning、optimistic、zkML、validator scoring

### Takeaway
2026 年實務上「可用」的是 TEE（約 5–10% 開銷）與 hashing/抽樣類（TOPLOC 約 1%），zkML 對大模型仍貴 100–10,000 倍；optimistic 需確定性計算與誠實挑戰者；Bittensor 的 validator scoring 成本最低但最易被 score-farming。各網路正在趨同於 TEE + 抽樣混合。

### Cited Findings
- 開銷比較（Equilibrium 調查）：zkML 為原生執行的 100–10,000 倍（Polyhedra 在單 CPU 上證明 8B Llama 的 50–100 tokens 需 2–4 小時）；TEE 約 5–10% 且隨模型變大而縮小；TOPLOC 約 1% — [Equilibrium](https://equilibrium.co/writing/state-of-verifiable-inference/)；[HOGE Wire](https://hoge.gg/decentralized-inference-2026-verification-trust/)
- zkML 團隊：EZKL、Lagrange（DeepProve，以 EigenLayer 再質押保護 prover 網路）、Polyhedra、Giza — [HOGE Wire](https://hoge.gg/decentralized-inference-2026-verification-trust/)
- opML：預設誠實、挑戰期常為數日；代表 Ora、Gensyn Verde；需確定性計算與至少一個誠實 watcher — 同上；[Verde arXiv](https://arxiv.org/abs/2502.19405)
- TEE：Phala、Marlin、Atoma、Near AI；Chutes 為隱私用戶加入 TEE；Targon 使用 Intel TDX + NVIDIA CC；信任根在晶片商，曾有 side-channel 攻破；Vitalik 提醒勿將硬體視為不可破信任根 — [HOGE Wire](https://hoge.gg/decentralized-inference-2026-verification-trust/)；[Targon whitepaper](https://targon.com/releases/intel-whitepaper)
- Hashing：Prime Intellect 的 TOPLOC 對 activations 做指紋，持開放權重的驗證者可重算；Hyperbolic（SVIP）、Ambient 同類；Random sampling / proof of sampling：Atoma、Hyperbolic、Warden — 同上
- 2026 研究：optimistic TEE-rollup（TEE 提供快速暫時最終性，fraud-proof 作後備） — [arXiv 2512.20176](https://arxiv.org/abs/2512.20176)；對分散式 LLM 推論 watchdog 的對抗擾動攻擊 — [arXiv 2611.01097](https://arxiv.org/pdf/2611.01097)
- Bittensor Yuma Consensus 的弱點在 validation quality，可能退化為 score-farming — [prompt20](https://blog.prompt20.com/posts/decentralized-ai/)
- Psyche：鏈上評分 gradient 貢獻（Solana）——屬 proof-of-learning 類 — [Spheron](https://www.spheron.network/blog/decentralized-llm-training-pluralis-prime-intellect-nous-psyche/)
- 缺乏驗證時，節點可替換更便宜/量化模型、重放快取答案或跳層，流暢輸出會掩蓋詐欺 — [HOGE Wire](https://hoge.gg/decentralized-inference-2026-verification-trust/)

### Inferences
- 取捨表（綜合上述）：
  | 方法 | 開銷 | 信任假設 | 適用 | 代表 |
  |---|---|---|---|---|
  | zkML | 100–10,000x | 純密碼學 | 小模型/關鍵結果 | EZKL、Lagrange、Polyhedra |
  | opML | 低（但延遲數日） | ≥1 誠實挑戰者、確定性 | 非即時任務、訓練 | Ora、Gensyn Verde |
  | TEE | 5–10% | 信任 Intel/NVIDIA | 即時推論 + 隱私 | Targon、Chutes TEE、Atoma、Phala |
  | Hashing/抽樣 | ~1% + 重算成本 | 開放權重、機率性 | 推論完整性 | TOPLOC、SVIP、Atoma |
  | Validator scoring | 最低 | validator 誠實與能力 | 開放式競賽 | Bittensor Yuma |
- Chutes/Targon 走 TEE 路線，與 Atoma/Phala/Near AI 同陣營；這是業界在即時推論上的事實標準，但把信任交還給中心化晶片廠。

### Gaps
- 未找到 Chutes 或 Targon TEE 實作的第三方安全審計。

---

## 5. Traction 與價格：營收、用量、融資；去中心化 vs 中心化推論價格

### Takeaway
「真實營收」排序大致：Prime Intellect（$100M+ ARR，但屬中心化業務）> Aethir（自報 $47M–166M，衝突大）> Bittensor 子網合計（Q1 2026 約 $43M，二手來源）> io.net（估算 $30.1M 累計）> Akash（季 <$1M）。價格上，去中心化推論並非一律最便宜：Chutes TEE 端點的 DeepSeek V4 Flash 價格高於 DeepSeek 官方，與 Together/Fireworks 相近。

### Cited Findings
- 價格（2026-08/09 觀測，聚合站數據）：
  - DeepSeek 官方 V4 Flash：$0.14 in / $0.28 out per 1M tokens（2026-08-20） — [deai.org](https://www.deai.org/news/run-deepseek-v4-flash-api)
  - Chutes（TEE）DeepSeek-V4-Flash：$0.44 / $1.32（2026-09-15 觀測） — [deai.org cheapest LLM API](https://www.deai.org/news/cheapest-llm-api)
  - Together、Fireworks DeepSeek V4.1 Flash：$0.30 / $1.20；Together V4 Pro：$1.32 / $3.96 — [aibizhub](https://aibizhub.io/articles/openrouter-vs-together-vs-fireworks-2026/)；[getoffgridai](https://getoffgridai.co/articles/together-ai-vs-fireworks-vs-deepinfra-in-2026-open-model-prices-per-million-tokens/)
  - DeepInfra V4.1 Flash：$0.098 / $0.294（另有來源 $0.20 input，衝突）；OpenRouter 最低路由約 $0.051 / $0.567（含 5.5% 儲值費，常為 4/8-bit 量化端點） — 同上
- GPU 租價：H100 io.net $3.87/hr vs AWS $6.88/hr — [KuCoin blog](https://www.kucoin.com/blog/depin-vs-big-tech-gpu-marketplaces)；Akash 宣稱便宜 70–90% — [HOGE Wire](https://hoge.gg/decentralized-inference-2026-verification-trust/)
- 「DePIN 營收成長 800% 但代幣跌 94%」 — [GitHub Comparative Analysis, 2026-09](https://github.com/Ricosworks1/blockchain-payment-flow-analysis/releases/tag/comparative-analysis-depin-revenue-vs-token-prices-sept-2026)
- 宏觀：AI-crypto 代幣類別市值約 $24.6–26.6B；去中心化 compute 市場 $9B（2024）→ $22B（2035）預測 — [prompt20](https://blog.prompt20.com/posts/decentralized-ai/)；Messari 2025 稱 DePIN 約 $10B 板塊、鏈上可驗證營收僅數千萬美元級 — [Messari State of DePIN 2025](https://messari.io/report/state-of-depin-2025)
- 融資摘要：Prime Intellect $130M A（2026-07，$1B）；Nous $90M B（2026-10，約 $1.5B）；Gensyn $43M A（2023）+ 2026 TGE；Manifold/Targon $10.5M A（2025-08）；Numerai JPMorgan 最多 $500M 承諾（2025-08） — 見上各節來源
- TAO 價格：2026-04 約 $294–338；2026-08 底約 $220–235 — [The Block](https://www.theblock.co/post/396959)；[HOGE Wire](https://hoge.gg/decentralized-inference-2026-verification-trust/)

### Inferences
- 去中心化推論的價格優勢主要來自（a）emissions 補貼、（b）量化模型、（c）閒置 GPU。當 Chutes 改走 TEE 並停止免費層後，價格向中心化供應商靠攏，甚至高於 DeepSeek 官方與 DeepInfra——差異化從「便宜」轉向「隱私/可驗證」。
- 拿到最大融資與營收的團隊（Prime Intellect、Nous）是股權公司，代幣非核心；這與 Bittensor 子網「以 alpha token 融資」的模式形成對比。

### Gaps
- 無法取得 Chutes 一手價格頁；OpenAI 閉源模型與開源模型價格不具直接可比性，未列入。
- Together/Fireworks 2026 營收未查（中心化對照基準）。

---

## 6. 主要批評與風險

### Takeaway
核心風險三項：(1) 代幣 emissions 補貼讓用量看似需求、實為套利；(2) 品質與驗證（模型替換、量化、score-farming）；(3) 治理集中與監管不確定。Covenant 出走與 Chutes 免費層關閉是 2026 年 Bittensor 生態最具體的兩個風險實例。

### Cited Findings
- 補貼套利：代幣補貼使消費價低於實際 GPU 成本，導致 Chutes 免費層關閉；部分折扣來自 emissions 而非可持續利潤；代幣大跌可能令運營者離開、服務降級 — [HOGE Wire](https://hoge.gg/decentralized-inference-2026-verification-trust/)
- Token reflexivity 使供給順週期，emissions 驅動的用量會被誤認為需求；協調與驗證開銷在瓶頸不存在時是純成本；異質消費級硬體慢且不可靠；非同步訓練有 staleness 問題 — [prompt20](https://blog.prompt20.com/posts/decentralized-ai/)
- 營運指標灌水：io.net 官網 30,000+ GPU vs explorer 1,702 活躍；earnings 為估算非實付 — [GitHub DePIN Dispatch](https://github.com/Ricosworks1/depin-research-reports/releases/tag/depin-dispatch-marketing-metrics-machine-reality-20260916)；[Unite.AI](https://www.unite.ai/io-net-reports-network-earnings-milestone-as-inference-demand-grows/)
- 「去中心化」名不副實：INTELLECT-3 在中心化 512×H200 叢集訓練 — [Implicator](https://www.implicator.ai/prime-intellects-intellect-3-open-source-ambition-meets-centralized-reality/)；Bittensor triumvirate 被稱「decentralization theatre」 — [The Block](https://www.theblock.co/post/396959)
- 監管：compute token 是否為證券未定；跑開放/未審查模型將合規責任轉給營運者與用戶；企業需 SLA 時仍留在 hyperscaler；無法提供閉源前沿模型 — [HOGE Wire](https://hoge.gg/decentralized-inference-2026-verification-trust/)
- 代幣解鎖：Gensyn 流通僅約 13%、價格較高點 -80% — [HOGE Wire Gensyn](https://hoge.gg/gensyn-2026-bandwidth-wall-decentralized-ai-training/)；Allora 2026-11 大額內部人解鎖（待核實） — [ownyourmind.ai](https://ownyourmind.ai/projects/allora/)
- 頻寬牆：Gensyn 等訓練網路「Trust was the easy part. Bandwidth isn't.」 — [HOGE Wire Gensyn](https://hoge.gg/gensyn-2026-bandwidth-wall-decentralized-ai-training/)

### Inferences
- 對 Chutes 的定位意涵：在推論層，Chutes 的直接競爭者不只是 Targon/io.net，更是 DeepInfra、Together、Fireworks 與 OpenRouter 上的廉價量化路由；在 emissions 減半（2025-12）與免費層關閉後，Chutes 的護城河需轉向 TEE 隱私、模型廣度與 OpenRouter 分銷。
- Bittensor 相對其他網路的獨特優勢是「單一代幣經濟下多子網競賽」與相對高的子網營收合計；獨特劣勢是治理集中（Covenant 事件）與 validator scoring 品質。

### Gaps
- 未找到 Galaxy/Delphi/a16z crypto 2026 年針對 DeAI 的正式批評報告全文。
- 美國/歐盟 2026 年針對去中心化 AI 推論的具體監管行動未找到。
