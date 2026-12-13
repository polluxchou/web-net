# Chutes（Bittensor Subnet 64，Rayon Labs）與子網競爭

> 研究日期：2026-12-13。注意：搜尋未找到 2026 年 11–12 月的 Chutes 專門報導，最新可引用資料約在 2026-09～10 月。下列數字多為不同時點快照，且第三方來源彼此衝突，已逐條標註日期與出處。

## 1. 產品：serverless 開源模型 inference、定價、OpenRouter、TEE、去中心化 training、使用量

### Takeaway
Chutes 是跑在 SN64 上的 serverless open-model inference 平台（LLM、diffusion、speech、embedding，50+ 模型），靠 miner 補貼的低價在 2025 年衝成 OpenRouter 頭號 provider；2026 年轉向「從量到值」——砍免費額度、修 subscription、全面 TEE 化，並用 Parallax 進軍去中心化 training。自報 token 量（120–160B/day）與 OpenRouter 可驗證數據（~7–8B/day）差距很大。

### Cited Findings
- 定位：開源、去中心化 compute provider，部署並執行開源模型，模型端點稱為 "chutes"；50+ 模型，涵蓋 LLM、diffusion、speech、embeddings（2026-02-24）— [tao.media Investor's Guide](https://www.tao.media/the-investors-guide-to-chutes-bittensors-inference-layer/)
- 自報使用量（2026-02）：累計 34+ trillion tokens；monetization 後約 120B tokens/day，峰值 160B；用戶 696,000+（不含 OpenRouter）；約 20–25% 流量經 OpenRouter，Chutes 為 OpenRouter 頂級 provider — [tao.media](https://www.tao.media/the-investors-guide-to-chutes-bittensors-inference-layer/)
- 160B tokens/day 是「免費期間」單日高峰（2026-05-15 報導）— [tao.media Next Phase](https://www.tao.media/inside-chutes-next-phase-revenue-efficiency-ai-training-and-secure-infrastructure/)
- OpenRouter 可驗證吞吐：2026-02-07 峰值約 42B/day → 3 月底 8–12B → 約 6.8B（18 個模型）；最新 89 天平均 7.8B/day；作者稱與 160B 自報有「24x gap」（2026-04-10 發布、2026-10-06 更新）— [Own Your Mind](https://ownyourmind.ai/tokenomics/chutes-bittensor-revenue-machine/)；HOGE 另稱 2026-05-21～08-17 平均約 8.1B/day — [HOGE Wire](https://hoge.gg/rayon-labs-chutes-bittensor-subnet-emissions-2026/)
- 2026-05-30 報導：SN64 每日處理 100–120B tokens，20–25% 經 OpenRouter — [KuCoin/CryptoBriefing](https://www.kucoin.com/news/flash/bittensor-integrates-confidential-routing-layer-with-openrouter-processes-up-to-120-billion-tokens-daily)
- 定價/訂閱（官方 2026-03-20 文）：過去約 6 週 token 量 -45%、收入約 -25%；每百萬 token 收入自 2/1 起 +37.7%；每 GPU 收入 $4.05→$5.89；移除的流量包括：OpenRouter 上 TNG Tech 贊助的免費 tier（~20B/day，到期結束）、給 ~11,000 用戶每日 200 requests 的免費額度（~10B/day，零收入）、9:1 成本收入比的私有託管模型（~10B/day）、3–4 家公司透過 $20/月 subscription 轉售 pay-as-you-go 用量（單帳號最高 $6,400 用量）；subscription 每月虧損數十萬美元；高用量客戶改導向 pay-as-you-go — [Chutes: From Volume to Value](https://chutes.ai/news/from-volume-to-value-building-a-sustainable-ai-inference-platform-2)
- 2026-02 Chutes 稱重度用戶拿到訂閱價值的 56x–324x，隨後移除免費 tier 並把 4 個 frontier 模型從 Base tier 拿掉 — [Own Your Mind](https://ownyourmind.ai/tokenomics/chutes-bittensor-revenue-machine/)
- GPU inventory 定價約為市場價 50–60%（miner 競爭 emissions + sunk capex）— [tao.media](https://www.tao.media/the-investors-guide-to-chutes-bittensors-inference-layer/)
- 2026-05：庫存比 12 月減近三分之二但收入持平；每 trillion LLM tokens 收入 7 日均值接近 $300K；計畫把價格拉近市價；朝 100% TEE-only 基礎設施前進（可能暫時影響部分模型可用性），可省掉跑 GraVal 的 validator GPU — [tao.media Next Phase](https://www.tao.media/inside-chutes-next-phase-revenue-efficiency-ai-training-and-secure-infrastructure/)
- 官方研究頁：2026-07-20 每 trillion LLM tokens 收入 $340K，創新高 — [chutes.ai research](https://chutes.ai/app/research)（經搜尋摘要，未全文核實）
- chutes-miner README：legacy GraVal GPU 驗證已不再支援，沒有 TEE label 的 node 會被拒 — [chutes-miner README](https://raw.githubusercontent.com/chutesai/chutes-miner/main/README.md)（經搜尋摘要）
- 2026-05-30：Bittensor 透過 SN28（"gm"）與 OpenRouter 整合 confidential routing layer，使用 TEE 並產生可驗證 attestation；OpenRouter 2026-05 以 $1.3B 估值融資 $113M — [KuCoin/CryptoBriefing](https://www.kucoin.com/news/flash/bittensor-integrates-confidential-routing-layer-with-openrouter-processes-up-to-120-billion-tokens-daily)
- 去中心化 training（Parallax）：2026-06 Jon Durbin draft tech report，在異質 GPU 上訓練 sparse MoE；20B runs 只給 point estimates，無重複等價測試或實測 wall-clock 加速 — [Parallax draft tech report](https://storage.googleapis.com/chutes-random/parallax-draft-tech-report.pdf)；20B 模型單 GPU/composer 訓練，與傳統端到端差距約 ≤1.5% — [tao.media Next Phase](https://www.tao.media/inside-chutes-next-phase-revenue-efficiency-ai-training-and-secure-infrastructure/)
- 2026-07-08：宣稱 non-blocking 去中心化訓練 recurrent model，品質差距約 0.6% — [Chutes news](https://chutes.ai/news/non-blocking-recurrent-training)；[CryptoBriefing](https://cryptobriefing.com/chutes-ai-non-blocking-decentralized-training-recurrent-models/)；另有報導稱在 13 國 240 張消費級顯卡（RTX 5090 叢集）展示，標題寫 8B 但內文/報告談 20B，數字待核 — [CryptoBriefing](https://cryptobriefing.com/chutes-ai-parallax-gaming-gpu-model/)
- 曾宣稱比 AWS 同級便宜 85–90%（2026-03-12，社論）— [TAO Daily](https://taodaily.io/chutes-emissions-are-at-a-post-dtao-low-that-might-be-the-most-bullish-signal-nobodys-talking-about)

### Inferences
- 2026 年上半 Chutes 主動犧牲「token 量」換「單位收入」，表示它從 emissions 補貼的流量生意轉型為追求真實收入；160B 這類頭條數字應視為歷史峰值行銷口徑。
- TEE-only 既是隱私賣點（企業客戶），也是 anti-cheat 升級（取代 GraVal），雙重作用。

### Gaps
- 未找到官方現行 per-token 價目表與 subscription 各層價格（除 $20/月 tier）。
- 未找到 2026 Q4 的 token/day 或用戶數更新。
- Parallax 的 8B vs 20B 說法未能統一；是否已有 whitepaper 正式發表未確認。

## 2. Miner incentive 設計：validator 如何打分、anti-cheating、硬體

### Takeaway
SN64 miner 本質是「出租 GPU 跑 chutes」：分數以 compute units（有效 instance 時間 × multiplier）佔比計算，multiplier 含硬體、bounty、urgency、TEE、private deployment 因子；驗證從 GraVal（GPU 矩陣驗證）轉向 TEE attestation。舊版文件與新版文件的權重描述不同。

### Cited Findings
- 現行官方 scoring：miner score = max(0, miner compute units) / Σ 全體；instance compute units = Σ(overlap seconds × recorded multiplier)；一天視窗；multiplier 因子包含 hardware allocation、bounty、urgency、TEE、private-deployment；request/bounty 數不再是獨立百分比項；blacklist hotkey 排除；文件明說「不」套用 per-coldkey 只取最高 hotkey 的規則；權重以 UTC 整點視窗提交；可用 `api.chutes.ai/miner/scores` 查分 — [Chutes docs: Scoring](https://chutes.ai/docs/miner-resources/scoring)（頁尾 © 2026）
- 舊版描述（2026-02 及更早）：7 日滾動視窗，compute capacity 55%、speed 20%、availability 20%、bounties 5%；同 coldkey 只有最高分 hotkey 得獎 — [tao.media](https://www.tao.media/the-investors-guide-to-chutes-bittensors-inference-layer/)；[HOGE Wire](https://hoge.gg/rayon-labs-chutes-bittensor-subnet-emissions-2026/)；與現行官方文件衝突，應以官方為準
- validator 清單須在 miner 設定中明確指定，非取自 metagraph — [chutes-miner README](https://raw.githubusercontent.com/chutesai/chutes-miner/main/README.md)（搜尋摘要）
- GraVal legacy 驗證不再支援，非 TEE node 被拒；CoinGecko/部分 Substack 仍描述 GraVal 為現行，屬過時 — [chutes-miner README](https://raw.githubusercontent.com/chutesai/chutes-miner/main/README.md)；[Asymmetric Jump Substack](https://asymmetricjump.substack.com/p/bittensor-subnet-research-chutes)
- 主要 validator 由 Rayon Labs 營運（約 16 張 H200）— 被列為集中化風險 — [tao.media](https://www.tao.media/the-investors-guide-to-chutes-bittensors-inference-layer/)
- 官方 2026-03 縮減 active H200 數量；提到全球 GPU 短缺 — [Chutes: From Volume to Value](https://chutes.ai/news/from-volume-to-value-building-a-sustainable-ai-inference-platform-2)
- miner/validator 與核心平台程式碼為私有，只有 client SDK 公開（批評點）— [Own Your Mind](https://ownyourmind.ai/tokenomics/chutes-bittensor-revenue-machine/)

### Inferences
- 打分與「真實付費需求」只透過 bounty/urgency multiplier 間接連動；miner 主要是被動提供 GPU 時間，競爭在於硬體等級與 TEE 能力，而非模型品質。
- 由 Rayon 自營主 validator + 私有碼，意味評分規則由團隊集中控制。

### Gaps
- 未取得各 multiplier 的數值、TEE 硬體具體要求（H100/H200 CC 模式、Intel TDX 等）與最低硬體門檻；需讀 chutes-api 原始碼或 miner docs。
- miner 數量、TEE 節點比例無可靠資料。

## 3. Rayon Labs 其他子網與團隊

### Takeaway
Rayon Labs 是 Chutes（SN64）、Gradients（SN56，fine-tuning）、Nineteen（SN19，低延遲 inference）的傘形品牌；2026 初三者合計約 23.7% TAO emissions，2026-09 降至約 8%。創辦人 Jon Durbin（Airoboros 作者），共同創辦人 namoray 僅以 handle 為人所知。

### Cited Findings
- 2026-03 emission share：SN64 14.39%、SN56 6.66%、SN19 2.71%，合計 ~23.7%；法律實體：Chutes Global Corp、Grads LLC、Rayon Labs（HOGE，2026-09-27）— [HOGE Wire](https://hoge.gg/rayon-labs-chutes-bittensor-subnet-emissions-2026/)。注意：該文把 Jacob Steeves 描述得像與團隊相關，Steeves 實為 Bittensor 共同創辦人，此處疑有誤讀
- 2026-09-24 鏈上讀數：三子網合計 7.97% — [Own Your Mind](https://ownyourmind.ai/tokenomics/chutes-bittensor-revenue-machine/)
- 團隊：Jon Durbin（Chutes founder，Airoboros）；co-founder Namoray 僅有 handle；作者在查過的登記處找不到 Rayon Labs 或 Jon Durbin 的註冊公司實體（與 HOGE 所稱 Chutes Global Corp 衝突）；Rayon 自稱「independent teams collaborating」；平台碼在 github.com/chutesai — [Own Your Mind](https://ownyourmind.ai/tokenomics/chutes-bittensor-revenue-machine/)
- Gradients 訓練定價約 $5/hour（引 OAK Research）— [HOGE Wire](https://hoge.gg/rayon-labs-chutes-bittensor-subnet-emissions-2026/)
- Nineteen、Targon 亦上 OpenRouter — [KuCoin/CryptoBriefing](https://www.kucoin.com/news/flash/bittensor-integrates-confidential-routing-layer-with-openrouter-processes-up-to-120-billion-tokens-daily)
- 2025-07 推出 Chutes Startup Accelerator（最高 $20k 免費 credits、不取股權）— [Rayon Labs on X](https://x.com/rayon_labs/status/1947686436763001209)

### Inferences
- 三子網形成「訓練（Gradients）→ 部署/推理（Chutes）→ 低延遲推理（Nineteen）」垂直堆疊，讓同一團隊在多個子網同時吃 emissions，這正是集中化批評的核心。

### Gaps
- namoray 的具體角色、Nineteen 是否已併入 Chutes 等 2026 下半年組織變動未找到可靠來源。

## 4. 經濟：alpha 市值排名、emissions 份額、真實收入 vs emissions、buyback/burn

### Takeaway
Chutes 長期是 emissions 第 1–2 名的子網，但 2026 年份額從 ~14% 掉到 ~6–9%（Taoflow 資金流出 + 2025-12 halving + v440 Emission Gate）。真實收入估計從 $1.1M 到 ~$10M ARR 不等，各方都承認 emissions 補貼遠大於客戶收入（Pine：22–40x）。收入據報以 auto-stake 方式回購 SN64 alpha。

### Cited Findings
- Emission share 時序：2025-05 約 14.39% — [ChainUp](https://chainup.com/market-update/bittensor-the-ai-alpha/)；2026-01 底約 8.19% — [Subnet Edge](https://subnetedge.substack.com/p/maestro-strategy-note-012926)（搜尋摘要）；2026-03 Pine 引 14.39%（~518 TAO/day）；2026-08-15 6.55%；2026-09-22 5.82% — [Own Your Mind](https://ownyourmind.ai/tokenomics/chutes-bittensor-revenue-machine/)；另一來源稱 90 日份額由 2026-07-16 的 7.21% 升到 2026-10-13 的 8.87%、Taoswap 標 Rank #2 / 8.89% — [bittensor.ai](https://bittensor.ai/subnets/64)（403，僅搜尋摘要）；[Taoswap](https://taoswap.org/subnets/64)。來源間互相衝突（3 月 14.39% vs 1 月 8.19%、9 月 5.82% vs 10 月 8.87%），可能是不同計算口徑（瞬時 vs 平均）
- 2026-03-12 社論：Chutes 份額跌至 dTAO（2025-02）上線以來最低；Taoflow 下 emissions 跟 ~30 日平滑的淨質押流入掛鉤，而非產品品質；miner 賣壓約佔 emission outflow 30%；2025 年底子網估值約 $91.8M — [TAO Daily](https://taodaily.io/chutes-emissions-are-at-a-post-dtao-low-that-might-be-the-most-bullish-signal-nobodys-talking-about)
- v440（2026-07-27）Emission Gate：emission 改兩段計算，以 Hill-function gate 在 quantile bar 決定，低於門檻的子網被壓向 0，Taoflow 不再直接決定 emission — [Taostats docs](https://docs2.taostats.io/concepts/tao-emission/)；[Bittensor v440](https://www.bittensor.com/releases/v440-upgrade)；HOGE 稱 gate 後 Chutes 份額減半以上 — [HOGE Wire](https://hoge.gg/rayon-labs-chutes-bittensor-subnet-emissions-2026/)
- Halving：2025-12-14 每日發行 7,200→3,600 TAO；下次約 2029-12 — [Own Your Mind](https://ownyourmind.ai/tokenomics/chutes-bittensor-revenue-machine/)
- 收入估計（衝突）：Pine Analytics（2026-03）外部客戶收入 $1.3–2.4M 年化；Own Your Mind 實測 $1.1–5.6M；tao.media（2026-02）~$5.5M 年化（75% organic / 25% sponsored）；Rayon 稱接近 $10M ARR（2026-04，OYM 指出出處是 Altcoin Buzz 而非 Rayon）— [HOGE Wire](https://hoge.gg/rayon-labs-chutes-bittensor-subnet-emissions-2026/)；[Own Your Mind](https://ownyourmind.ai/tokenomics/chutes-bittensor-revenue-machine/)；2025-11 月收入 $1,022,186（日收入 >$10K）— [TAO Daily](https://taodaily.io/chutes-breaks-1-million-revenue-barrier)
- Chutes 日收入公開序列於 2026 年中撤下；最後 90 天平均 $15.6K/day，峰值 2026-03-25 $22.5K — [Own Your Mind](https://ownyourmind.ai/tokenomics/chutes-bittensor-revenue-machine/)
- 補貼比：emissions ~$52M/年 vs 外部收入 ~$2.4M；Pine：補貼為客戶收入 22–40x；不含補貼 break-even ~$1.41/百萬 token，Together.ai Llama 70B 約 $0.88 — [HOGE Wire](https://hoge.gg/rayon-labs-chutes-bittensor-subnet-emissions-2026/)；2026-02 emissions 約 $54K/day（halving 後將減半）— [tao.media](https://www.tao.media/the-investors-guide-to-chutes-bittensors-inference-layer/)
- Buyback/burn：tao.media 稱收入流向 token buyback；第三方稱收入經 auto-staking 機制買回 SN64 alpha，另稱已 burn 約 1.3% alpha supply — [tao.media](https://www.tao.media/the-investors-guide-to-chutes-bittensors-inference-layer/)；[CoinGecko Learn](https://www.coingecko.com/learn/top-bittensor-subnets-dtao)（搜尋摘要，數字未核）
- 價格：2026-09-02 SN64 約 $16.27，較 2025 年中 ATH 低 78–85% — [Chutes SN64 review](https://ourcryptotalk.com/news/chutes-sn64-review)（搜尋摘要）；CoinGecko 某快照市值約 $132.9M（約 219 天前，2026 年中左右）— 搜尋摘要
- TAO 約 $329、市值 ~$3.74B、排名 #33（HOGE 2026-09 引 CoinGecko）— [HOGE Wire](https://hoge.gg/rayon-labs-chutes-bittensor-subnet-emissions-2026/)

### Inferences
- 即使份額下滑，Chutes 在 2026 下半年多數快照仍位於 emission 前 2–3 名；但「真實收入 / emissions」比仍遠低於 1，經濟上仍高度依賴 TAO 補貼。
- 撤下日收入公開序列會削弱外界驗證，屬透明度退步。

### Gaps
- 無可靠的 2026-12 alpha 市值排名、確切 emission share；需 taostats 即時查詢。
- buyback 機制的官方文件、規模與頻率未找到一手來源。

## 5. Chutes 如何在 dTAO 子網競爭中「勝出」，以及批評/爭議

### Takeaway
Chutes 的勝出路徑是：用 emissions 補貼把價格壓到市價一半 → 透過 OpenRouter 免費/低價 endpoint（如首個免費 DeepSeek R1 provider）吸走大量真實流量 → 「最多 organic traffic 的子網」敘事吸引質押資金流入 → dTAO/Taoflow 下取得最高 emissions。批評集中在補貼依賴、指標可驗證性、團隊集中與閉源。

### Cited Findings
- 2025-01 成為 OpenRouter 首個免費 DeepSeek R1 provider — [Rayon Labs on X](https://x.com/rayon_labs/status/1884587405010686288)；2025-02 OpenRouter 上 >5B tokens/day，自稱「most organic traffic of any subnet」— [Rayon Labs on X](https://x.com/rayon_labs/status/1894750683544334405)
- dTAO 2025-02 上線；Taoflow 時期 emissions 追蹤淨質押流入 — [TAO Daily](https://taodaily.io/chutes-emissions-are-at-a-post-dtao-low-that-might-be-the-most-bullish-signal-nobodys-talking-about)；[HOGE Wire](https://hoge.gg/rayon-labs-chutes-bittensor-subnet-emissions-2026/)
- Const（Steeves）：產業 inference 普遍高度補貼，Chutes 成本覆蓋 40% vs labs 1–2% — [tao.media](https://www.tao.media/the-investors-guide-to-chutes-bittensors-inference-layer/)
- 批評：補貼依賴、160B vs OpenRouter 數據落差、找不到註冊實體、emissions 集中、程式碼閉源、共同創辦人匿名 — [Own Your Mind](https://ownyourmind.ai/tokenomics/chutes-bittensor-revenue-machine/)
- 生態爭議：2026-04 Covenant AI 的 Sam Dare 退出並稱去中心化承諾是「a lie」，TAO 兩小時跌約 15%（$338→$285）；2026-06 Steeves 承認 Bittensor 目前並非像 Bitcoin 那樣去中心化，設 2027-12 去中心化目標 — [HOGE Wire](https://hoge.gg/rayon-labs-chutes-bittensor-subnet-emissions-2026/)
- 2026-07-13 另兩個子網 owner 錢包被盜，Chutes 未受影響 — 搜尋摘要（[Big Five Substack](https://taoexplained.substack.com/p/the-big-five-top-bittensor-subnets) 等，未全文核實）
- 風險：sponsored 收入佔 25%、與 Together/RunPod/Fireworks/DeepInfra 價格競爭、主 validator 集中 — [tao.media](https://www.tao.media/the-investors-guide-to-chutes-bittensors-inference-layer/)

### Inferences
- v440 Emission Gate 後，emissions 不再單純由資金流決定，Chutes 的「流量敘事 → 資金流入」飛輪效果減弱；後續競爭力更取決於真實收入與 TEE/training 等差異化。

### Gaps
- 未找到 Rayon 官方對 160B 數字落差或閉源批評的正式回應。

## 6. 黑客松/生態計畫（簡述）

### Takeaway
Chutes Hack Malaysia 2026 由 Nyala Labs 主辦、Chutes 與 Infinity8 合作，為期 5 天，要求以 Chutes 為 compute provider。

### Cited Findings
- 5 天 AI + Web3 活動，含 agentic workflow 與 on-chain inference 工作坊，學生與企業組，免費參加，提供 credits — [Luma](https://luma.com/gdre3p9z)
- 分 University / Corporate 兩組前三名 + 「Sign In with Chutes」獨立賽道（獎項含 Chutes credits、周邊、$246 現金）；未用 Chutes 為 compute 者取消資格 — [Startup Networks](https://www.startupnetworks.co.uk/links/link/30299-chutes-hack-malaysia-2026/)
- 2025-07 Startup Accelerator（最高 $20k credits）— [Rayon Labs on X](https://x.com/rayon_labs/status/1947686436763001209)

### Inferences
- 「Sign In with Chutes」賽道顯示 Chutes 正推動身分/OAuth 式整合，以擴大開發者黏著。

### Gaps
- 黑客松確切日期與決賽場地（頁面標 TBC）未確認。
