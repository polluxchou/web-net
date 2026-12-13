# Chutes 靠補貼贏下 Bittensor 排放戰

Chutes（Bittensor SN64，Rayon Labs）是 Bittensor 兩層競爭機制下最典型的贏家，但它贏的方式也最能說明這套機制的問題。**第一層是子網內部**：validators 給 miners 打分，Yuma Consensus 以 stake 加權取共識並 clip 離群分數，miners 和 validators 各分 41%。在 SN64，miners 比的其實是「出租多少 TEE GPU 時間」，不是模型品質，而且主要 validator 由 Rayon 自己營運。**第二層是子網之間**：各子網用 alpha token 的市場訊號爭奪 TAO emissions。分配規則在 22 個月內改了三次，從 dTAO 的 EMA price，到 Taoflow 的淨質押流入，再回到 EMA price 加 miner-burn 懲罰，2026-07-27 又加上只讓約前 32 名拿到主要份額的 Hill gate。Chutes 用 emissions 補貼把 GPU 價格壓到市價 50–60%，經 OpenRouter 吸到大量真實流量，再用「organic traffic 最多的子網」這個敘事吸引質押資金，因此長期排在 emissions 前 1–3 名。它的份額從 2025 年中約 14% 降到 2026 年下半年約 6–9%（各來源口徑衝突）。**外部收入估計只有每年 $1.1M 到 $10M，emissions 每年約 $52M，補貼是收入的 22–40 倍**，這個落差是整個生態最大的爭議。放到更大的去中心化 AI 版圖看，Bittensor 是唯一用「單一代幣、多子網競賽」把 compute、inference、training 全包進同一套激勵的網路。代價有兩個：驗證主要靠 validator 主觀打分，也就是各種方案中最便宜、最容易被 score-farming 的一種；治理則被 Covenant AI 出走事件證明高度集中。附帶查證：「Build on open intelligence」**找不到任何經過驗證的官方出處**，不應歸給 Bittensor 或 OTF。

> 資料可靠度標記（全文通用）：**〔一手〕** 指協議文件、原始碼、論文、鏈上數據；**〔自述〕** 指專案方自己公布的營運數字（即使出自官方部落格，仍屬未經第三方驗證的自報）；**〔二手〕** 指媒體、分析師、聚合站。每條數據都附上日期。研究日期為 2026-12-13，但 Chutes 能找到的最新資料大約停在 2026-09～10，2026-11～12 的數據全部缺漏。

## 兩層競爭：子網內比打分，子網間比市場價格

Bittensor 的競爭是一個巢狀結構。外層決定「每個子網拿多少 TAO」，內層決定「子網裡的人怎麼分這些 TAO」。兩層用的計分訊號完全不同：外層看資本市場，內層看 validator 打分。用文字圖示如下：

```
                 每個 block 鑄造 TAO（2025-12 halving 後 0.5 TAO/block ≈ 3,600 TAO/日）
                                          │
         ┌──────────── 第二層：子網之間 ───────────────────────────────┐
         │ 計分訊號 = 各子網 alpha 的 EMA price × (1 − miner_burned)  │
         │ → 跨子網正規化 → Hill gate（θ = 第 32 名份額，h = 3）       │
         │ → 長尾被壓向 0；128 個 slot 滿額時，EMA price 最低者被除名  │
         └──────────────────────────┬─────────────────────────────────┘
                                    │ 注入各子網的 TAO/alpha AMM 池
         ┌──────────── 第一層：子網內部（每個 tempo ≈ 72 分鐘） ──────┐
         │ validators 對 miners 打 weights                            │
         │ → Yuma Consensus：stake 加權共識基準，clip 超出部分（κ=0.5）│
         │ → 分潤：Owner 18% / Miners 41% / Validators+stakers 41%    │
         │   （現可由 owner 在 miner ≥33%、validator ≤50% 內調整）     │
         │ → validators 靠 EMA bonds 分 dividends：越準、越早越多      │
         └────────────────────────────────────────────────────────────┘
```

下表比較兩層競爭的差異：

| 維度 | 第一層：子網內（miner vs miner、validator vs validator） | 第二層：子網間（subnet vs subnet） |
|---|---|---|
| 誰在競爭 | miners 比產出被評分的高低；validators 比誰「準確且及早」貼近共識 | 128 個子網（dTAO 上線時為 64 個）爭奪 TAO emission 份額 |
| 計分訊號 | validator weights，經 Yuma Consensus 聚合 | alpha token 的 EMA price（曾經是淨質押流入） |
| 防作弊 | clipping、commit-reveal（time-lock 加密）、bonds EMA、Liquid Alpha、Yuma 3 | miner-burn 懲罰、EMA 平滑（新子網調整更慢）、Hill gate |
| 出局機制 | miner UID 被擠出；註冊用浮動 burn 價（每次 ×1.26），被除名不退款 | 滿 128 時 EMA price 最低的非 immune 子網被 deregister（2025-09 恢復） |
| 錨點 | validator stake | 資本市場（TAO 質押進出、alpha 交易） |
| 可靠度 | 〔一手〕協議文件 | 〔一手〕協議文件 + 〔二手〕FalconX、Taostats |

第一層的機制細節都來自協議文件〔一手〕。YC 把超過「至少 κ（預設 0.5）比例 stake 支持的最高 weight」的部分 clip 掉，miners 按 clip 之後的排名分 41%，validators 則按 bonds 分 41%。**validator 的 weight 越貼近共識，EMA bonds 越強，能分到的 emissions 越多** ([latent-to/developer-docs](https://github.com/latent-to/developer-docs/blob/main/docs/learn/yuma-consensus.md))。這套設計最大的漏洞是 weight copying：validator 不做評估，直接抄共識 weights 領 dividends。OTF 在 2024-05 自己發表研究承認這個問題，對策是 commit-reveal 和 Liquid Alpha ([BT Weight Copier paper](https://docs.learnbittensor.org/papers/BT_Weight_Copier-29May2024.pdf))。Yuma 3 修掉了「早期發現好 miner 的 validator 要等大 validator 跟進才拿得到 bonds」的問題，並改用 fixed-point 修正 bonds 精度不足的 bug ([YC3 blog](https://docs.learnbittensor.org/learn/yc3-blog))。YC3 的正式上線日期有兩個互相矛盾的版本，無法確認。

這個結構的根本弱點，接續前一份報告討論過的 useful PoW 困境。useful work 很難同時做到「難以產生、容易驗證、難度可調、不能預先計算」([Ball et al., IACR 2017/203](https://eprint.iacr.org/2017/203))。Bittensor 的做法是乾脆放棄密碼學式的「容易驗證」，改用 stake 加權的人為打分。這讓任何 digital commodity 都能被激勵，代價是兩件事：品質只能靠 validator 的誠實與能力保證；**獎勵實際上由 stake 決定**。Lui & Sun 分析 64 個子網的鏈上數據後，結論是「rewards are overwhelmingly driven by stake」，並建議把 stake 上限設在第 88 百分位 ([arXiv:2507.02951, 2025-06](https://arxiv.org/abs/2507.02951))〔一手，學術〕。第二層同樣以資本為錨，只是錨從 validator stake 換成了市場價格。兩層都沒有直接衡量 AI 產出的品質或收入。

## 排放規則改了三次，每次都重新洗牌 Chutes 的份額

子網間的計分方式在 2025-02 到 2026-07 之間大改了三次，每次都是在回應上一版被刷分的方式。Chutes 的 emission 份額跟著這些改動起伏，但各來源的數字常常互相衝突，可能是瞬時值和移動平均的口徑不同。

| 時間 | 規則 | 設計意圖／被刷方式 | 對 Chutes 的影響 | 可靠度 |
|---|---|---|---|---|
| 2025-02 前 | root network top 64 validators 投票決定各子網份額 | 少數 validators 掌控分配 | 2025-01 成為 OpenRouter 第一個免費 DeepSeek R1 provider，開始累積流量 ([Rayon Labs on X](https://x.com/rayon_labs/status/1884587405010686288)) | 〔二手〕FalconX；〔自述〕Rayon |
| 2025-02 dTAO（block 4,920,351） | 各子網 alpha + TAO/alpha AMM，按 EMA price 分配 | 分配權從 validators 移到市場 ([bittensor.com docs](https://www.bittensor.com/docs/concepts/emissions)) | 2025-02 自稱 OpenRouter 上 >5B tokens/日、「most organic traffic of any subnet」([Rayon Labs on X](https://x.com/rayon_labs/status/1894750683544334405))；2025-05 份額約 **14.39%** ([ChainUp](https://chainup.com/market-update/bittensor-the-ai-alpha/)) | 〔一手〕協議；〔自述〕流量；〔二手〕份額 |
| 2025-09 | 恢復 deregistration：滿 128 時 EMA price 最低者出局；新子網 4 個月 immunity | slot 變成稀缺資產 | 不受威脅（長期排在前段） | 〔二手〕FalconX |
| 2025-11 Taoflow | 按淨 TAO 質押流入分配，流入為零或負的子網拿 0 | operator 買自家池子刷流入、在多個子網間輪轉 emission ([tao.media, 2026-06-24](https://www.tao.media/inside-consts-latest-upgrade-bittensors-new-emission-formula/))；2026-04 時有 67/128 個子網 burn 掉 99%+ 的 miner incentive | 2026-01 底約 8.19% ([Subnet Edge](https://subnetedge.substack.com/p/maestro-strategy-note-012926))；2026-03-12 被稱「dTAO 以來最低」([TAO Daily](https://taodaily.io/chutes-emissions-are-at-a-post-dtao-low-that-might-be-the-most-bullish-signal-nobodys-talking-about)) | 〔二手〕；平滑窗口 87 天 vs 30 天互相矛盾 |
| 2025-12 第一次 halving | 7,200 → 3,600 TAO/日 | 整塊餅縮小一半 | 2026-02 時 Chutes emissions 約 $54K/日，halving 後減半 ([tao.media](https://www.tao.media/the-investors-guide-to-chutes-bittensors-inference-layer/)) | 〔一手〕協議；〔二手〕金額 |
| 2026-06-23 回到 price + miner-burn 懲罰 | 平滑 alpha price；把獎勵導給 owner 或 burn 掉的子網按比例少拿 | 「挖礦型子網不該比不挖礦的吃虧」([Taostats](https://taostats.io/docs/concepts/how-emission-works/tao-emission)) | 理論上有利：Chutes 真的付錢給 GPU miners。但找不到實際份額變化的數據 | 〔一手〕Taostats；影響屬推論 |
| 2026-07-27 v440 Hill gate | demand = EMA price × (1 − miner_burned)；gate = 1/(1+(θ/share)^3)，θ = 第 32 名份額 | 贏家通吃，長尾被壓向 0；「Tao Flow no longer drive emission」([bittensor.com docs](https://www.bittensor.com/docs/concepts/emissions)) | HOGE 稱 gate 後份額「減半以上」([HOGE Wire](https://hoge.gg/rayon-labs-chutes-bittensor-subnet-emissions-2026/))；2026-08-15 6.55%、2026-09-22 5.82% ([Own Your Mind](https://ownyourmind.ai/tokenomics/chutes-bittensor-revenue-machine/))；但另有 90 日平均從 2026-07-16 的 7.21% 升到 2026-10-13 的 8.87%，Taoswap 標 Rank #2 ([Taoswap](https://taoswap.org/subnets/64)) | 〔二手〕，彼此衝突 |

這條時間線要特別說明兩點。第一，HOGE 引用 Pine 的「2026-03 份額 14.39%」，和 ChainUp 2025-05 的數字一模一樣。這個時點 Taoflow 正在讓 Chutes 跌到低點，所以 14.39% 很可能是被重複引用的舊數字，不應該當成 2026-03 的讀數。第二，Hill gate 對 Chutes 的淨影響方向不明：一方面 gate 本身保護前 32 名，Chutes 穩在其中；另一方面多個來源記錄到份額在 gate 之後下降。比較合理的解讀是：gate 前後份額下降的主因，是 Taoflow 時期資金流出和 alpha 價格下跌（SN64 在 2026-09-02 約 $16.27，比 ATH 低 78–85%）〔二手，搜尋摘要〕，gate 本身不是主因。

外層競爭的強度可以從 slot 價格看出來。2026-05-12 前後，新子網註冊價格從 230 TAO 漲到 1,500 TAO，一個 slot 約值 $470K ([Crypto Briefing](https://cryptobriefing.com/bittensor-subnet-registration-cost-rises/))〔二手〕。2026-05-01 時，約 49.6% 的 TAO 質押在 root（SN0），只有 21.3% 直接押在子網 ([FalconX, 2026-05-13](https://www.falconx.io/newsroom/state-of-bittensor-subnet-adoption-trends-network-mechanics-and-covenants-departure))〔二手〕。也就是說，大部分資本選擇押注整個「指數」，而不是挑選個別子網。

## Chutes 的勝出路徑：用補貼換流量，再用流量敘事換資金

Chutes 的產品是 serverless 開源模型推論，涵蓋 LLM、diffusion、speech、embedding，模型數超過 50 個 ([tao.media, 2026-02-24](https://www.tao.media/the-investors-guide-to-chutes-bittensors-inference-layer/))。它的勝出邏輯是一個飛輪：miners 為了搶 emissions 願意投入 sunk capex，GPU 庫存因此能以**約市價 50–60%** 的價格出售；低價透過 OpenRouter 吸到真實流量；「流量最多的子網」這個敘事在 dTAO 和 Taoflow 下轉化為質押流入，再換回最高的 emissions。到 2026 年初，Rayon Labs 旗下的 SN64（Chutes）、SN56（Gradients，fine-tuning）、SN19（Nineteen，低延遲推論）合計約占 **23.7%** TAO emissions；到 2026-09-24 鏈上讀數只剩 **7.97%** ([HOGE Wire](https://hoge.gg/rayon-labs-chutes-bittensor-subnet-emissions-2026/)；[Own Your Mind](https://ownyourmind.ai/tokenomics/chutes-bittensor-revenue-machine/))〔二手〕。

### SN64 子網內：miners 比的是 GPU 時間和 TEE，不是模型品質

Chutes 的子網內競爭和「miners 比誰的模型好」的典型 Bittensor 敘事不一樣。現行官方 scoring 規則是：miner 分數等於它的 compute units 占全體的比例，compute units 等於有效 instance 的 overlap 秒數乘上 multiplier。multiplier 的因子包括硬體、bounty、urgency、TEE、private deployment，視窗為一天，按 UTC 整點提交 weights ([Chutes docs: Scoring](https://chutes.ai/docs/miner-resources/scoring))〔一手〕。2026-02 以前的舊版描述是 7 日視窗、capacity 55% / speed 20% / availability 20% / bounties 5%，而且同一 coldkey 只有最高分的 hotkey 得獎。這和現行文件衝突，應以官方文件為準。驗證方式也從 GraVal（GPU 矩陣驗證）轉向全面 TEE：chutes-miner README 寫明 legacy GraVal 已不再支援，沒有 TEE label 的 node 會被拒 ([chutes-miner README](https://raw.githubusercontent.com/chutesai/chutes-miner/main/README.md))〔一手，經搜尋摘要〕。

這代表 Yuma Consensus 的 clipping 和 bonds 機制在 SN64 幾乎沒有作用空間。打分是可計量的 GPU 時間，**主要 validator 由 Rayon 自己營運（約 16 張 H200）**，miner 也必須在設定裡指定 validator 清單，而不是從 metagraph 取得 ([tao.media](https://www.tao.media/the-investors-guide-to-chutes-bittensors-inference-layer/))〔二手〕。再加上 miner、validator 和核心平台程式碼都是私有的，只有 client SDK 公開 ([Own Your Mind](https://ownyourmind.ai/tokenomics/chutes-bittensor-revenue-machine/))〔二手〕。SN64 實際上是一個由團隊集中排程、用 emissions 付款的 GPU 供應市場，形式上掛在 Bittensor 的共識框架之下。

### 從「量」轉向「值」：自報數字和可驗證數字差一個數量級

2026 年 Chutes 主動犧牲 token 量來換單位收入。官方 2026-03-20 的文章說，過去約 6 週 token 量下降 45%、收入下降約 25%，但每百萬 token 收入自 2/1 起上升 37.7%，每 GPU 收入從 $4.05 升到 $5.89〔自述〕。被砍掉的流量包括：TNG Tech 贊助的 OpenRouter 免費 tier（約 20B/日）；每日 200 次的免費額度（約 10B/日，零收入）；成本收入比 9:1 的私有託管模型；以及 3–4 家公司用 $20/月 subscription 轉售用量 ([Chutes: From Volume to Value](https://chutes.ai/news/from-volume-to-value-building-a-sustainable-ai-inference-platform-2))。2026-07-20 官方研究頁稱每 trillion LLM tokens 收入 $340K，創新高 ([chutes.ai research](https://chutes.ai/app/research))〔自述，搜尋摘要〕。

用量數字的落差是 Chutes 可信度最大的問題：

| 指標 | 數值 | 日期 | 可靠度 |
|---|---|---|---|
| 自報日處理量 | 約 120B tokens/日，峰值 160B（免費期間） | 2026-02、2026-05 | 〔自述〕([tao.media](https://www.tao.media/inside-chutes-next-phase-revenue-efficiency-ai-training-and-secure-infrastructure/)) |
| 自報累計／用戶 | 34T+ tokens；696,000+ 用戶（不含 OpenRouter） | 2026-02 | 〔自述〕 |
| OpenRouter 可驗證吞吐 | 峰值約 42B/日（2026-02-07）→ 89 日平均約 7.8B/日，與 160B 有「24x gap」 | 2026-04 發布、2026-10-06 更新 | 〔二手，基於公開 OpenRouter 數據〕([Own Your Mind](https://ownyourmind.ai/tokenomics/chutes-bittensor-revenue-machine/)) |
| OpenRouter 平均 | 約 8.1B/日 | 2026-05-21～08-17 | 〔二手〕([HOGE Wire](https://hoge.gg/rayon-labs-chutes-bittensor-subnet-emissions-2026/)) |
| 公開日收入序列 | 最後 90 日平均 $15.6K/日，峰值 $22.5K（2026-03-25）；序列已在 2026 年中撤下 | 2026 年中 | 〔二手，引用已撤下的自述數據〕 |

自報約 20–25% 流量經 OpenRouter。把這個比例套到 OpenRouter 可驗證的約 8B/日，總量會落在 32–40B/日，仍遠低於 120B。差距可能來自直連 API 流量，但沒有第三方能驗證，而撤下日收入公開序列又讓外部驗證更困難。

Chutes 在 2026 年也往兩個方向做差異化。一是 TEE-only 基礎設施：它同時是企業隱私賣點和反作弊升級，還能省掉跑 GraVal 的 validator GPU。二是去中心化 training（Parallax），2026-06 的 draft 技術報告在異質 GPU 上訓練 sparse MoE，但 20B runs 只給 point estimates，沒有重複測試，也沒有實測 wall-clock 加速 ([Parallax draft tech report](https://storage.googleapis.com/chutes-random/parallax-draft-tech-report.pdf))〔一手，草稿〕。另有報導稱在 13 國 240 張 RTX 5090 上做過展示，但標題寫 8B、內文談 20B，數字前後不一 ([CryptoBriefing](https://cryptobriefing.com/chutes-ai-parallax-gaming-gpu-model/))〔二手〕。

TEE 化之後，Chutes 的價格優勢也消失了。2026-09-15 觀測到 Chutes（TEE）DeepSeek-V4-Flash 的價格是 $0.44 / $1.32 per 1M tokens，高於 DeepSeek 官方的 $0.14 / $0.28，和 Together、Fireworks 同級產品（$0.30 / $1.20）接近 ([deai.org](https://www.deai.org/news/cheapest-llm-api)；[deai.org V4 Flash](https://www.deai.org/news/run-deepseek-v4-flash-api))〔二手，聚合站〕。**Chutes 的護城河已經從「便宜」轉向「隱私與可驗證」**。這個方向是對的，但在這條賽道上它要和 Targon、Phala、Atoma 正面競爭。

## Bittensor 在去中心化 AI 版圖中：覆蓋最廣，驗證最弱

把 Chutes 放回整個去中心化 AI 版圖，可以看到兩條分化線。第一條按層分：compute 租賃、推論、訓練、激勵競賽。第二條按驗證方式分：密碼學證明、硬體信任、抽樣或雜湊、人為打分。Bittensor 的特殊之處是四層都有子網（Chutes／Targon 做推論、Templar 做訓練、Gradients 做 fine-tuning），但全部共用 validator scoring 這個最弱的驗證層，必要時再由個別子網自己疊上 TEE。

### 驗證機制的成本與信任假設

| 方法 | 開銷 | 信任假設 | 代表 | 可靠度 |
|---|---|---|---|---|
| zkML | 原生執行的 100–10,000x（8B Llama 證明 50–100 tokens 需 2–4 小時） | 純密碼學 | EZKL、Lagrange、Polyhedra、Giza | 〔二手，Equilibrium 調查〕([Equilibrium](https://equilibrium.co/writing/state-of-verifiable-inference/)) |
| opML（optimistic） | 低，但挑戰期常為數日 | 計算可重現、至少 1 個誠實挑戰者 | Ora、Gensyn Verde | 〔一手〕([Verde arXiv](https://arxiv.org/abs/2502.19405)) |
| TEE | 約 5–10%，模型越大越低 | 信任 Intel／NVIDIA；曾被 side-channel 攻破 | Chutes、Targon（TDX + NVIDIA CC）、Atoma、Phala | 〔二手〕([HOGE Wire](https://hoge.gg/decentralized-inference-2026-verification-trust/))；〔一手〕([Targon whitepaper](https://targon.com/releases/intel-whitepaper)) |
| Hashing／抽樣 | TOPLOC 約 1% + 重算成本 | 開放權重、機率性 | Prime Intellect TOPLOC、Hyperbolic SVIP、Atoma | 〔二手〕 |
| Proof-of-learning（鏈上評分 gradient） | 中 | 協調者與評分規則 | Nous Psyche | 〔二手〕([Spheron](https://www.spheron.network/blog/decentralized-llm-training-pluralis-prime-intellect-nous-psyche/)) |
| Validator scoring（Yuma） | 最低 | validator 誠實與能力；stake 加權 | Bittensor 全體子網 | 〔一手〕協議；弱點見 ([prompt20](https://blog.prompt20.com/posts/decentralized-ai/)) |

沒有驗證時，節點可以換成更便宜的量化模型、重放快取答案，甚至跳層計算，流暢的輸出會掩蓋這些詐欺 ([HOGE Wire](https://hoge.gg/decentralized-inference-2026-verification-trust/))。即時推論目前的業界事實標準是 TEE，Chutes 和 Targon 都已轉向 TEE。這解決了「miner 有沒有偷工」的問題，但把信任根交還給中心化的晶片廠，而且找不到 Chutes 或 Targon TEE 實作的第三方安全審計。

### 各網路分層比較

| 層 | 專案 | 驗證方式 | Traction（日期） | 可靠度旗標 |
|---|---|---|---|---|
| Compute 租賃 | Akash | 市場撮合 + 租戶自行驗收 | Q1 2026 lease 營收 **$253,250（季減 45%）**；Q3 2026 租戶花費 $806,464 ([Coinpaprika 引 Messari](https://coinpaprika.com/education/akash-network/)) | 〔二手引 Messari〕；另有「$5M compute spend」說法，口徑衝突 |
| Compute 租賃 | io.net | 市場撮合 | 累計 network earnings $30.1M（2026-12-09），但官方自承是「estimated values…not actual payments」；explorer 1,702 張活躍 GPU vs 官網 30,000+ ([Unite.AI](https://www.unite.ai/io-net-reports-network-earnings-milestone-as-inference-demand-grows/)) | 〔自述〕估算值；GPU 數灌水爭議 |
| Compute 租賃 | Aethir | 未詳 | 自報約 $150–166M ARR vs 自家 dashboard $47.68M/年 ([GitHub DePIN 報告](https://github.com/Ricosworks1/blockchain-payment-flow-analysis/releases/tag/deep-dive-decentralized-gpu-compute-ai-market-sept-2026)) | 〔自述〕，差約 3 倍 |
| Compute 租賃 | Render | 未詳 | 擬整合 Salad 約 60,000 GPU；沒有可核實的 2026 營收 | 〔二手〕，缺數據 |
| 推論 | **Chutes（SN64）** | TEE（已淘汰 GraVal）+ validator scoring | 外部收入 $1.1–10M／年（估計衝突大）；OpenRouter 約 8B tokens／日 | 〔自述〕120–160B／日 vs 〔二手〕約 8B／日 |
| 推論 | Targon（SN4） | Intel TDX + NVIDIA CC | 自報約 $10.4M ARR（Pine 稱屬「projection」）vs RootData 近 90 日約 $100K ([RootData](https://www.rootdata.com/projects/detail/targon?k=MjAwOTY%3D))；$10.5M Series A（2025-08） | 〔自述〕vs〔二手〕，差兩個數量級 |
| 推論 | Atoma／Hyperbolic／Ritual | TEE + 抽樣／SVIP 雜湊／專用推論鏈 | 2026 營運數據缺；Ritual 未發幣 | 〔二手〕，缺數據 |
| 訓練 | Prime Intellect | TOPLOC、非同步 RL | INTELLECT-3 在 **512 張 H200 中心化叢集**上訓練 ([arXiv 2512.16144](https://arxiv.org/abs/2512.16144v1))；$130M Series A、估值 $1B（2026-07）；報導稱 ARR >$100M ([SiliconANGLE](https://siliconangle.com/2026/07/08/prime-intellect-raises-130m-1b-valuation-ai-training-platform/)) | 〔一手〕論文；ARR 為〔二手〕，組成不明 |
| 訓練 | Nous Psyche | Solana 鏈上評分 gradient | Consilience 40B；$90M Series B（2026-10）([Crypto Briefing](https://cryptobriefing.com/nous-research-series-b-hermes-agent/)) | 〔自述〕「最大分散式預訓練」；參與者有篩選，非完全 permissionless |
| 訓練 | Gensyn | Verde（opML） | 2026-04-22 mainnet；$AI 較高點跌約 80%，流通約 13%；文件未列出正在運行的 RL Swarm ([HOGE Wire](https://hoge.gg/gensyn-2026-bandwidth-wall-decentralized-ai-training/)) | 〔二手〕 |
| 訓練 | Templar（SN3）／Covenant | Bittensor validator scoring | Covenant-72B（2026-03-10），70+ 貢獻者、permissionless；**團隊 2026-04-09 出走** ([The Block](https://www.theblock.co/post/396959)) | 〔二手〕 |
| 訓練 | Pluralis | Protocol Learning（model parallel） | Pluralis-8B（531.8B tokens，2026-05）、13B（2026-09）([Pluralis docs](https://pluralis.ai/docs/)) | 〔一手〕專案文件 |
| 激勵競賽 | Bittensor 全網 | Yuma Consensus | 網路收入年化 $17M+（註冊費 + 交易費）([FalconX](https://www.falconx.io/newsroom/state-of-bittensor-subnet-adoption-trends-network-mechanics-and-covenants-departure))；子網服務營收 Q1 2026 約 $43M ([bex.co](https://bex.co/blog/2026/05/03/bittensor-43m-revenue-decentralized-ai-inflection/)) | 〔二手〕；bex.co 是利害關係方，未經鏈上核實 |
| 激勵競賽 | Allora | inference synthesis | mainnet，方向準確率 58.56% ([Messari](https://messari.io/report/allora-network-inference-synthesis-validated-on-mainnet)) | 〔二手〕 |
| 激勵競賽 | Numerai | staking 預測 + 真實基金績效 | JPMorgan 承諾最多 $500M（2025-08）([The Block](https://www.theblock.co/post/368342/ai-hedge-fund-numerai-secures-up-to-500-million-from-jpmorgan))；AUM 約 $770M（自相矛盾說法「接近 $1B」） | 〔二手〕 |

這張表的關鍵在於：拿到最多真實收入和融資的團隊（Prime Intellect、Nous）是股權公司，旗艦成果大多在中心化叢集上完成，代幣不是核心。Numerai 則是激勵競賽模式中唯一由外部資金（AUM）而非代幣通膨支撐價值的案例。Bittensor 子網合計的營收在去中心化陣營中確實排得上前段，但高度集中在 Chutes 和 Targon 兩家推論子網，而這兩家的自報數字都和第三方數據差了一到兩個數量級。

## 三大爭議：補貼大於收入、名義去中心化、Covenant 出走

### Emissions 遠大於收入，用量可能只是套利

在 Chutes 層級，外部收入估計彼此差距很大：Pine Analytics（2026-03）估 $1.3–2.4M 年化；Own Your Mind 實測 $1.1–5.6M；tao.media（2026-02）估約 $5.5M，其中 25% 是 sponsored；「接近 $10M ARR」的說法則被指出處是 Altcoin Buzz，不是 Rayon ([HOGE Wire](https://hoge.gg/rayon-labs-chutes-bittensor-subnet-emissions-2026/)；[Own Your Mind](https://ownyourmind.ai/tokenomics/chutes-bittensor-revenue-machine/))〔二手〕。對比 emissions 約 **$52M／年**，**Pine 估計補貼是客戶收入的 22–40 倍**。不含補貼的 break-even 約 $1.41／百萬 token，而 Together.ai 的 Llama 70B 約 $0.88。為 Chutes 辯護最有力的說法來自 Const（Steeves）：整個產業的推論都高度補貼，Chutes 的成本覆蓋率 40%，大型 labs 只有 1–2% ([tao.media](https://www.tao.media/the-investors-guide-to-chutes-bittensors-inference-layer/))〔自述，生態創辦人〕。這個論點把 emissions 比作創投燒錢，但兩者有一個關鍵差異：VC 的錢來自看好未來收入的投資人，emissions 則由所有 TAO 持有者透過通膨共同承擔。

在全網層級，網路收入年化 $17M+，子網 emissions 每年價值數億美元 ([FalconX](https://www.falconx.io/newsroom/state-of-bittensor-subnet-adoption-trends-network-mechanics-and-covenants-departure))〔二手〕。prompt20 指出 token reflexivity 會讓供給順週期，emissions 驅動的用量容易被誤認為需求 ([prompt20](https://blog.prompt20.com/posts/decentralized-ai/))。Chutes 在 2026-02-27 關閉免費層，正好就是這個風險的實例：部分重度用戶當時拿到的價值是付費的 100–324 倍 ([HOGE Wire](https://hoge.gg/decentralized-inference-2026-verification-trust/))。

### 中心化：從子網 validator 到全網 Triumvirate

中心化出現在三個層次。子網層：Chutes 的主 validator 由 Rayon 營運、程式碼私有。Own Your Mind 在查過的登記處找不到 Rayon Labs 或 Jon Durbin 名下的公司實體，這和 HOGE 所稱的 Chutes Global Corp 互相衝突；共同創辦人 namoray 也只有 handle 可查 ([Own Your Mind](https://ownyourmind.ai/tokenomics/chutes-bittensor-revenue-machine/))。團隊層：同一個傘形品牌在 2026 年初同時拿走約四分之一的全網 emissions。協議層：Lui & Sun 證明 stake 與獎勵高度集中；網路升級由三人多簽的 Triumvirate 執行，**有報導指 2023 到 2026 年 41 次升級中有 38 次由 Steeves 控制的基礎設施提出、首簽並部署** ([The Block, 2026-04-09](https://www.theblock.co/news/ecosystems/2026-04-09-covenant-ai-exits-bittensor-tao-396959))〔二手〕。2026-02 提出的治理路線圖，目標是在 2026 年底前以 nominated PoS 和輪替組取代 Triumvirate ([FalconX](https://www.falconx.io/newsroom/state-of-bittensor-subnet-adoption-trends-network-mechanics-and-covenants-departure))。但 2026-06 的報導說 Steeves 承認 Bittensor 目前並不像 Bitcoin 那樣去中心化，並把目標延到 2027-12 ([HOGE Wire](https://hoge.gg/rayon-labs-chutes-bittensor-subnet-emissions-2026/))。兩個目標日期互相矛盾，是否如期達成也無法查證。

### Covenant 出走：治理風險直接打到子網資產價值

2026-04-09，Covenant AI 的 Sam Dare 宣布帶 Templar（SN3）、Basilica（SN39）、Grail（SN81）退出，三者都是市值前 15 大的子網。他稱 Bittensor 治理是「decentralization theatre」，並指控 Steeves 暫停其子網 emissions、撤銷管理權限。TAO 在兩小時內從 $338 跌到 $285（約 −15%）。Steeves 否認自己能暫停 emission，說他「沒有任何超出一般 TAO 持有者的特權」([The Block](https://www.theblock.co/news/ecosystems/2026-04-09-covenant-ai-exits-bittensor-tao-396959)；[The Block: Steeves 否認](https://theblock.co/post/397028/bittensor-co-founder-denies-suspending-subnet-emissions-after-covenant-ai-exit))〔二手〕。跌幅數字各家不一致，FalconX 的說法是 TAO 數小時內跌 24%、相關子網最多跌 40%。CryptoSlate 報導 Covenant 退出前疑似拋售約 37,000 TAO 等值的子網 alpha，但未經證實 ([CryptoSlate](https://cryptoslate.com/?p=528997))。

這件事對理解 Chutes 的處境很重要。Covenant 才在一個月前（2026-03-10）完成 Covenant-72B，也就是公開資料中規模最大的 permissionless 去中心化預訓練。Bittensor 在訓練層最強的資產，因為治理衝突一夕離場。這說明子網 alpha 的價值不只取決於產品，也取決於 owner 和協議核心團隊的關係。Chutes 沒有捲入這次事件，2026-07-13 兩個子網 owner 錢包被盜時也未受影響〔搜尋摘要，未核實〕。但它在結構上同樣暴露在這個風險之下。

## 「Build on open intelligence」沒有可驗證的官方出處

精確字串搜尋沒有任何結果。2026-12-13 抓取的 bittensor.com 首頁，headline 是「Bittensor — decentralized machine intelligence network」，副標描述 Bittensor 是由 independent subnets 生產 digital commodities、以 TAO 支付貢獻者的 open network，頁面上沒有出現「open intelligence」([bittensor.com](https://bittensor.com))〔一手〕。最接近的說法有兩個：Macrocosmos（營運多個子網的團隊）的 tagline「Open intelligence, incentivised」([Macrocosmos Substack](https://macrocosmosai.substack.com/about))〔一手，但屬子網營運方而非協議方〕；以及 Opentensor Foundation 把使命描述為以可程式化激勵加速 open-source intelligence markets ([Opentensor Foundation LinkedIn](https://ca.linkedin.com/company/bittensor))〔一手〕。結論是：**這句話應視為未經驗證的出處不明文案**，可能出自某個子網、活動頁或第三方的行銷素材，不應歸給 Bittensor、OTF 或 Chutes 的官方 tagline。如需引用，最多只能說它和 Macrocosmos 的「Open intelligence, incentivised」語意相近。

## 資料缺口

下表列出本報告無法回答或只能部分回答的問題，以及建議的補查方向：

| 缺口 | 影響 | 建議補查 |
|---|---|---|
| Chutes 2026-11～12 的 emission 份額、alpha 市值排名、token 量、用戶數 | 「目前表現」只能停在 2026-09～10 的快照 | taostats.io SN64 即時頁、OpenRouter provider 頁 |
| Chutes emission 份額各來源互相衝突（瞬時 vs 90 日平均） | 時間線上的份額數字只能看大方向 | 直接查鏈上歷史數據，統一口徑 |
| 2026-06-23 miner-burn 懲罰對 Chutes 份額的實際影響 | 只能推論有利 | 比較 2026-06 前後的 taostats 數據 |
| 2026-07 以後是否還有新的 emission 規則 | 可能遺漏最新一次改版 | Subtensor GitHub releases、Taostats changelog |
| Taoflow 的 EMA 窗口（87 天 vs 30 天 half-life） | 無法精確說明 Taoflow 期間的資金反應速度 | Subtensor 原始碼 |
| YC3 正式上線日期、commit-reveal 現行版本 | 子網內防作弊機制的時間點不明 | 官方 docs（舊連結已轉址） |
| Chutes 各 multiplier 的數值、TEE 硬體要求、miner 數量、TEE 節點比例 | 無法量化 SN64 內部競爭強度 | chutes-api 原始碼（多數私有） |
| buyback／auto-stake 回購 SN64 alpha 的官方文件、規模、頻率 | 「收入回流 token」的說法無法驗證 | 鏈上追蹤 Chutes 收款地址 |
| Chutes、Targon TEE 實作的第三方安全審計 | 「可驗證推論」的實際強度未知 | 審計公司公告 |
| 子網註冊費現行規則（lock 可退 vs burn） | 子網進入成本的計算 | Taostats 文件或鏈上數據 |
| Bittensor 2026 年底治理目標是否達成、Triumvirate 是否已被取代 | 中心化爭議是否已緩解 | OTF 公告、鏈上治理模組 |
| Templar／SN3 在 Covenant 退出後的去向 | 訓練層版圖 | taostats SN3 owner 變更紀錄 |
| Messari／Galaxy／Delphi 2026 DeAI 報告全文 | 多數比較數字只能依賴二手轉引 | 付費取得原文 |

## Conclusion

Chutes 的故事揭露了 Bittensor 兩層競爭的真正分工。內層的 Yuma Consensus 在 Chutes 這類「可計量資源」子網裡幾乎退化成記帳工具，真正的驗證交給 TEE 硬體，排程權則留在團隊手上。外層的市場價格計分，獎勵的是「能吸引資本的敘事」，而不是收入。Chutes 之所以贏，是因為它最早把 emissions 補貼轉換成一個外部可見的指標（OpenRouter 流量），而這個指標又能被市場解讀為需求。協議三次改規則，每次都在縮小「敘事和資金流」與「真實付費」之間可被套利的空間。miner-burn 懲罰和 Hill gate 是迄今最接近「把 emissions 綁到實際付出」的設計，但仍然沒有任何一項直接衡量收入。

往後看，有兩個訊號值得追蹤。第一，Chutes 在 TEE 化之後價格已經不比中心化供應商便宜；如果 2027 年的收入還追不上 emissions 下降的速度（下一次 halving 約在 2029 年），它就要證明自己能在「隱私推論」這個新賽道上和 Targon、Phala 這類非補貼型對手競爭。第二，Covenant 事件說明，在 Bittensor 上建立的子網資產，最大的系統性風險不是對手子網，而是協議治理本身。Bittensor 能否把「去中心化 AI 市場」從口號變成事實，關鍵不在 emission 公式再改幾次，而在 Triumvirate 何時、以什麼方式交出升級權。
