# 工作量證明 Proof of Work 深入：proof of work 區塊鏈的工作量證明（截至 2026-12-13）

> 來源說明：標 **[已查證 2026-12]** 的條目是本次（2026-12-13）用搜尋或抓取頁面核對過的。標 **[經典文獻，連結未在本次重新抓取]** 的條目引用的是廣為人知的原始論文或官方頁面：網址是標準位置，內容根據已知文獻整理，但本次沒有逐頁重新抓取。撰寫者如需要百分之百確認，請優先核對這類條目。

---

## 1. 起源：從反垃圾郵件到 Bitcoin

### Takeaway
PoW 最早是一種「反垃圾郵件／反濫用」的計價機制（Dwork & Naor 1992，Hashcash 1997）。1999 年 Jakobsson & Juels 正式提出 "proof of work" 這個名稱，Finney 的 RPoW（2004）嘗試把 PoW token 做成可轉讓資產。Nakamoto（2008）把 Hashcash 式的 PoW 用作共識投票權，解決了開放網路的 Sybil 問題。

### Cited Findings
- **1992 Dwork & Naor《Pricing via Processing or Combatting Junk Mail》（CRYPTO '92）**：要求寄件者先算出一個中等難度的函數（"pricing function"）才能寄信，讓大量寄送的成本變高，而且設計了可讓授權方走捷徑的 trapdoor。這是 PoW 概念的起點。[經典文獻，1992] — [Dwork & Naor 1992 (Springer)](https://link.springer.com/chapter/10.1007/3-540-48071-4_10)
- **1997 Adam Back Hashcash**：在 cypherpunks 郵件列表上提出，2002 年發表論文《Hashcash – A Denial of Service Counter-Measure》。做法是找出一個字串，讓它的雜湊值有 k 個前導零位元（最早用 SHA-1）。驗證只需算一次雜湊，產生則平均需要 2^k 次。用途是反垃圾郵件和反 DoS。[經典文獻，2002] — [hashcash.org paper](http://www.hashcash.org/papers/hashcash.pdf)
- **1999 Jakobsson & Juels《Proofs of Work and Bread Pudding Protocols》**：首次正式提出 "proof of work" 一詞，並把它形式化。[經典文獻，1999] — [Jakobsson & Juels 1999 (Springer)](https://link.springer.com/chapter/10.1007/978-0-387-35568-9_18)
- **2004 Hal Finney RPoW（Reusable Proofs of Work）**：用一台可信伺服器（IBM 4758 安全協處理器加遠端證明）把 Hashcash token 換成可轉讓、可重複使用的 token。它仍依賴一台中心化伺服器，後來被視為 Bitcoin 的前身之一。[經典文獻，2004] — [Nakamoto Institute: RPoW](https://nakamotoinstitute.org/finney/rpow/)
- **2008 Satoshi Nakamoto《Bitcoin: A Peer-to-Peer Electronic Cash System》**：第 4 節 "Proof-of-Work" 直接引用 Hashcash，把 PoW 用於 timestamp server，並主張 "one-CPU-one-vote"，以多數決取代 one-IP-address-one-vote（後者很容易被大量分配 IP 的人操縱）。[經典文獻，2008] — [bitcoin.org whitepaper](https://bitcoin.org/bitcoin.pdf)

### Inferences
- PoW 原本的身份是「讓濫用變貴」的經濟閘門（rate limiter），後來才變成共識。所以第 7 節「PoW 回歸反爬蟲／反刷量」其實是回到它的本來用途。

### Gaps
- 本次沒有重新抓取各篇原始論文的全文，頁碼和精確措辭請以原文為準。

---

## 2. 機制：hash puzzle、nonce、target／difficulty、難度調整、最長（最重）鏈、機率最終性

### Takeaway
礦工反覆改變 block header 裡的 nonce（以及 extranonce／coinbase），直到 SHA-256d(header) ≤ target。Bitcoin 每 2016 個區塊調整一次難度，讓平均出塊時間維持在約 10 分鐘。節點選擇「累積工作量最大」的鏈，而不只是區塊數最多的鏈。最終性是機率性的：攻擊者算力比例 q < 0.5 時，追上的機率隨確認數 z 呈指數下降，業界慣例是 6 個確認。

### Cited Findings
- **Hash puzzle 與 nonce**：白皮書寫道，掃描一個值，讓它被雜湊後以若干個零位元開頭；平均需要的工作量隨零位元數呈指數增加，驗證只需一次雜湊。區塊內有一個 nonce 欄位，會遞增到滿足條件為止。[經典文獻，2008] — [bitcoin.org whitepaper §4](https://bitcoin.org/bitcoin.pdf)
- **難度調整**：白皮書寫到，難度由移動平均決定，目標是每小時固定的出塊數。實作上是每 2016 塊（約兩週）依照實際耗時重新計算 target，單次調整上限為 4 倍。[經典文獻] — [bitcoin.org whitepaper §4](https://bitcoin.org/bitcoin.pdf)；[Bitcoin Developer Guide – target/difficulty](https://developer.bitcoin.org/devguide/block_chain.html)
- **最長鏈／最重鏈規則**：白皮書說多數決由最長鏈代表，因為它投入的 PoW 最多；實作上比較的是 chainwork（累積工作量），不是區塊高度。[經典文獻] — [bitcoin.org whitepaper §4–5](https://bitcoin.org/bitcoin.pdf)
- **機率最終性**：白皮書第 11 節用 gambler's ruin／Poisson 模型計算攻擊者追上的機率。q=0.1 時，z=5 的機率約 0.0009137；q=0.3 時，要 z=24 才能低於 0.1%。業界常用的 6 個確認就是基於這類計算（q 約 10% 時，風險已小於千分之一）。[經典文獻] — [bitcoin.org whitepaper §11](https://bitcoin.org/bitcoin.pdf)
- **Sybil resistance**：投票權綁定在可驗證的計算成本上，不綁定身份或 IP，所以開再多假節點也拿不到更多投票權。[經典文獻] — [bitcoin.org whitepaper §4](https://bitcoin.org/bitcoin.pdf)
- **難度調整的實際例子（2026）**：2026-11-27 在區塊 977,760 上調 7.61%，難度約 145.09 T。下一次調整預定在區塊 979,776（約 12 月 12 日）。截至 12 月 9 日，mempool.space 根據平均約 10.6 分鐘的出塊間隔，預估下調約 6%。據 BSCN 統計，2026 年已出現 5 次 ≥5% 的下調，是 2009 年以來最多的一年。[已查證 2026-12，來自搜尋摘要] — [Cointelegraph / Yellow 等報導彙整](https://yellow.com/news/bitcoin-mining-difficulty-lowest-2026)；[Pickaxe 2026-12-06](https://www.pickaxe.io/resources/news/bitcoin-mining-sees-hashrate-stability-on-dec-6-2026)
- **2026-02 大幅下調**：2026 年 2 月難度下調約 11%，是 2021 年中國禁令以來最大的負向調整。[已查證 2026-12] — [The Block 2026-02-07](https://www.theblock.co/news/ecosystems/2026-02-07-bitcoin-mining-difficulty-drops-11-in-largest-negative-adjustment-since-chinas-2021-ban-388955)

### Inferences
- 難度調整是 PoW 的「自我平衡器」：算力退場時出塊變慢，接著難度下調，剩下礦工的利潤隨之回升。2026 年頻繁的下調反映了礦工退場或轉向 AI（見第 5 節）。

### Gaps
- 12 月 12 日那次調整的最終幅度，本次沒有找到確認報導（抓取 mempool.space API 失敗）。撰寫者如需要，請到 mempool.space 查區塊 979,776。

---

## 3. 安全性分析：誠實多數、Backbone、自私挖礦、51% 攻擊、算力租用、安全預算

### Takeaway
PoW 的安全性建立在「誠實算力佔多數」加上網路延遲夠小的假設上（Backbone 模型已形式化）。自私挖礦顯示，理性礦工只要約 25% 到 33% 的算力就可能獲得超額收益。小型 PoW 鏈在現實中多次遭受 51% 攻擊（ETC、BTG），根本原因是算力可以租用。Bitcoin 的長期隱憂是「安全預算」：區塊補貼每四年減半，而 2026 年手續費只佔礦工收入約 0.5% 到 0.7%。

### Cited Findings
- **Garay–Kiayias–Leonardos《The Bitcoin Backbone Protocol》（EUROCRYPT 2015）**：在同步網路模型下證明了 common prefix 和 chain quality 兩個性質，前提是誠實算力超過敵手算力（並考慮網路延遲參數）。這是 Nakamoto consensus 的第一個嚴格安全性證明。[經典文獻，2015] — [IACR ePrint 2014/765](https://eprint.iacr.org/2014/765)
- **Eyal & Sirer《Majority is not Enough: Bitcoin Mining is Vulnerable》（2013 arXiv／FC 2014）**：selfish mining 讓擁有約 1/3 算力（網路傳播完全不利時是 1/3，最有利時可趨近 0）的礦池，獲得超過其算力比例的收益。他們提出的修補方案能把門檻拉到 25%。[經典文獻，2014] — [arXiv:1311.0243](https://arxiv.org/abs/1311.0243)
- **ETC 2020 三次 51% 攻擊**：2020 年 8 月 ETC 連續遭到三次攻擊，reorg 分別約 3,693 塊、約 4,000 塊，以及 8 月 29 日超過 7,000 塊（約兩天的出塊量，由 Bitfly 報告）。第一次攻擊雙花約 560 萬美元的 ETC，損失由 OKEx 承擔。Decrypt 報導攻擊用的是租來的算力。當時 Crypto51 估計攻擊 ETC 一小時的理論成本約 4,860 美元。[已查證 2026-12，報導日期 2020] — [The Block 2020-08-31](https://www.theblock.co/news/ecosystems/2020-08-31-ethereum-classic-etc-third-51-attack-76431)；[Decrypt 2020](https://decrypt.co/40196/hackers-launch-third-51-attack-on-ethereum-classic-this-month)
- **ETC 2019**：2019 年 1 月 ETC 也發生過 51% 攻擊與雙花，Coinbase 偵測到 deep reorg。[經典事件，本次未重新抓取] — [Coinbase blog 2019](https://www.coinbase.com/blog/ethereum-classic-etc-is-currently-being-51-attacked)
- **BTG（Bitcoin Gold）**：2018 年 5 月遭 51% 攻擊，交易所被雙花約 1,800 萬美元；2020 年 1 月再次遭攻擊。[經典事件，本次未重新抓取，數字請再核對] — [Crypto51 / 相關報導](https://www.crypto51.app/)
- **Crypto51**：這個網站按 NiceHash 的租用價格，列出各 PoW 幣「租算力攻擊一小時」的理論成本，以及可租算力佔全網的比例。對小型鏈來說，可租算力常常超過 100%。[網站，本次未重新抓取即時數字] — [crypto51.app](https://www.crypto51.app/)
- **安全預算（2026 數據）**：2026 年手續費佔礦工收入約 0.5% 到 0.7%。Glassnode 數據顯示 4 月低至 0.52%，11 月 26 日約 0.74%（30 日平均約 0.65%）。2026 年截至 11 月中的全年手續費約 912 BTC，而 2024 年約 15,178 BTC、2025 年約 1,711 到 1,720 BTC。歷史峰值是 2024-04-20（減半當天，Runes 上線）的 75.2%。這是十年左右的低點，不是歷史最低。[已查證 2026-12，來自搜尋摘要，各來源數字略有差異] — [Cointelegraph 2026-08](https://cointelegraph.com/news/bitcoin-miners-earn-under-07-of-revenue-from-fees-in-new-10-year-low)；[KuCoin blog 2026](https://www.kucoin.com/blog/bitcoin-miner-transaction-fees-912-btc-2026-network-security)；[The Block（fees 12-month low）](https://www.theblock.co/post/379291/bitcoin-miner-fees-fall-12-month-low)

### Inferences
- Bitcoin 礦工收入目前幾乎完全依賴 3.125 BTC 的區塊補貼，下一次減半預計在 2028 年。如果手續費市場沒有成長，以美元計的安全預算就只能靠幣價撐住。這是 PoW 長期安全性最大的結構性辯論點。
- 51% 攻擊的現實門檻不在於「買礦機」，而在於「能不能租到相同演算法的算力」。同演算法裡市佔小的鏈最脆弱。這也是為什麼 ASIC-resistance 和 merged mining 對小鏈特別重要。

### Gaps
- 本次沒有抓取 Crypto51 2026 年的即時攻擊成本，也沒有找到 2024 到 2026 年間主要 PoW 鏈新的 51% 攻擊事件報導（可能沒有大型事件，也可能是搜尋涵蓋不足）。

---

## 4. 變體：SHA-256d、Scrypt、Ethash、RandomX、kHeavyHash／GHOSTDAG、merged mining、useful PoW

### Takeaway
各種 PoW 演算法的差異主要在於「對 ASIC 的態度」和「記憶體硬度」。SHA-256d 已完全 ASIC 化。Scrypt 和 Ethash 曾標榜 ASIC-resistant，最終都被 ASIC 攻破。RandomX（Monero）以 CPU 為導向，至今仍相對有效。Kaspa 用 GHOSTDAG（blockDAG）提高出塊率。Merged mining 讓小鏈共用大鏈的算力。Useful PoW 是長期研究題目，但缺少成功的大型案例。

### Cited Findings
- **SHA-256d（Bitcoin）**：區塊頭做兩次 SHA-256，最早以 CPU 挖礦，之後依序被 GPU、FPGA、ASIC（2013 年起）取代。[經典文獻] — [Bitcoin Developer Guide](https://developer.bitcoin.org/devguide/block_chain.html)
- **Scrypt（Litecoin, 2011）**：Colin Percival 設計的 memory-hard KDF，Litecoin 用它來抵抗 ASIC，但 2014 年後還是出現了 Scrypt ASIC。目前 Litecoin 與 Dogecoin 以 merged mining 共享算力。[經典事件，本次未重新抓取] — [Percival scrypt paper](https://www.tarsnap.com/scrypt/scrypt.pdf)
- **Ethash（Ethereum 2015–2022）**：使用大型 DAG（數 GB）做記憶體硬度設計。2022-09-15 The Merge 之後，Ethereum 改為 PoS。官方稱能耗下降約 99.95%。[經典文獻] — [ethereum.org – The Merge](https://ethereum.org/en/roadmap/merge/)；[ethereum.org – energy consumption](https://ethereum.org/en/energy-consumption/)
- **RandomX（Monero, 2019-11 起）**：隨機產生程式並在虛擬機中執行，針對通用 CPU 最佳化（大量 cache 與分支），讓 ASIC 相對於 CPU 的優勢大幅縮小。[經典文獻，本次未重新抓取] — [tevador/RandomX GitHub](https://github.com/tevador/RandomX)
- **kHeavyHash + GHOSTDAG（Kaspa）**：GHOSTDAG 是 Sompolinsky 等人提出的 PHANTOM 系列協議，允許平行區塊形成 DAG，再以 k-cluster 排序，藉此提高出塊率（Kaspa 2025 年 Crescendo 升級到 10 BPS）。[本次未重新抓取，數字請核對] — [PHANTOM/GHOSTDAG paper, IACR ePrint 2018/104](https://eprint.iacr.org/2018/104)
- **Merged mining（AuxPoW）**：Namecoin（2011）首創，讓礦工用同一份工作同時為多條鏈出塊。RSK（Rootstock）的大部分算力也來自 Bitcoin 礦池的 merged mining。[經典事件，本次未重新抓取] — [Namecoin wiki – Merged Mining](https://wiki.namecoin.org/index.php?title=Merged_Mining)；[Rootstock docs](https://dev.rootstock.io/)
- **Useful PoW**：Primecoin（Sunny King, 2013）以搜尋 Cunningham 質數鏈作為 PoW。學界也提出 PoUW（例如 Ball et al. 2017《Proofs of Useful Work》），近年更有「以 AI 訓練／推理作為 PoW」的提案。不過 useful work 通常很難同時滿足「難以產生、容易驗證、難度可調、不可預先計算」這幾個條件。[經典文獻，本次未重新抓取] — [Primecoin whitepaper](https://primecoin.io/bin/primecoin-paper.pdf)；[Ball et al., IACR ePrint 2017/203](https://eprint.iacr.org/2017/203)

### Inferences
- 「ASIC-resistance」的歷史比較像一場軍備競賽：Scrypt 和 Ethash 都失守了，目前只有 RandomX 這類「把 CPU 本身當成 ASIC」的設計仍然有效。
- 跟第 3 節呼應：同演算法中市佔小的鏈，可以靠 merged mining 借用大鏈的安全性，代價是對大礦池產生依賴。

### Gaps
- 本次沒有核對 Kaspa、Monero 2026 年的算力數據，也沒有查 2025 到 2026 年 AI-PoUW 專案的實際落地情況。

---

## 5. 經濟學與 2026 年現況：算力、難度、減半、hashprice、收入結構、礦池集中度、轉向 AI/HPC、Stratum V2、能耗、監管

### Takeaway
2026 年是 PoW 挖礦的「壓力年」：2024-04 減半後補貼降到 3.125 BTC，幣價從 2025-10 的高點（約 12.5 萬美元）回落，hashprice 在 2026 Q1 跌到減半後最低（約 28 到 30 美元/PH/s/日），手續費佔比不到 1%。全網算力從約 1,160 EH/s 的高峰回落，並在 850 到 1,020 EH/s 之間波動（12 月初約 960 到 970 EH/s，來源較弱）。上市礦企大舉轉向 AI/HPC，已簽合約超過 700 億美元。礦池高度集中，前兩大約佔 45% 到 48%。Stratum V2 在 2026-05 獲得約 75% 算力的礦池表態支持，但實際部署仍少。

### Cited Findings
**算力與難度**
- 全網算力在 2025-10 初達到約 1,160 EH/s 的高峰，2026-02 初跌到約 850 EH/s，2026-03 時回升到約 1,020 EH/s。2025 年底連續三次負向難度調整，是 2022-07 以來首見。[已查證 2026-12，報導日期 2026-03-26，引用 CoinShares] — [The Block 2026-03-26](https://www.theblock.co/post/395259/bitcoin-miners-face-breakeven-pressure-as-ai-pivot-accelerates-coinshares-says)
- 2026-12-06 前後全網算力約 970 EH/s，難度 145.09 T，預估 12 月 11 到 12 日下調約 6.4%。（來源 Pickaxe 只寫「多個 dashboard」，可信度較低。）[已查證 2026-12] — [Pickaxe 2026-12-06](https://www.pickaxe.io/resources/news/bitcoin-mining-sees-hashrate-stability-on-dec-6-2026)
- 有報導稱 2026 年全網算力「同比下降約 8%，是 2021 年中國禁令以來首次年度下降」（日期不明，屬於快訊類）。[已查證 2026-12，弱來源] — [KuCoin flash](https://www.kucoin.com/news/flash/bitcoin-hash-rate-drops-8-year-over-year-first-decline-since-2021-china-mining-ban)
- 來源衝突：KuCoin 日文文章（2026-07-28）稱 7 月底難度約 126.23 T，年初至今下降 13.82%。這和 11 月底的 145.09 T 合起來，代表下半年難度大幅反彈。兩者可能都對，但本次無法用一手數據串起來。[已查證 2026-12] — [KuCoin JP 2026-07](https://www.kucoin.com/ja/blog/ae-bitcoin-mining-difficulty-drop-ai-pivot-2026)

**Hashprice、成本、收入結構**
- CoinShares：hashprice 在 2025 年底約 36 到 38 美元/PH/s/日，2026 Q1 降到約 28 到 30 美元，是減半後新低。上市礦企 2025 Q4 的加權平均「現金成本」約 79,995 美元/BTC（不含折舊與 SBC）。如果 BTC 回到 10 萬美元，hashprice 估計約 37 美元；回到約 12.6 萬美元則約 59 美元。[已查證 2026-12，報導日期 2026-03-26] — [The Block 2026-03-26](https://www.theblock.co/post/395259/bitcoin-miners-face-breakeven-pressure-as-ai-pivot-accelerates-coinshares-says)
- 2026-06 Cointelegraph 報導 hashprice 跌破許多礦工的損益平衡點，約 20% 的產業處於虧損。[已查證 2026-12，來自搜尋摘要] — [Cointelegraph](https://cointelegraph.com/news/bitcoin-miners-chase-30gw-ai-capacity-to-offset-hashprice-pressure)
- 收入結構：手續費約 0.5% 到 0.7%，其餘幾乎全是區塊補貼（細節見第 3 節）。[已查證 2026-12] — [Cointelegraph 2026-08](https://cointelegraph.com/news/bitcoin-miners-earn-under-07-of-revenue-from-fees-in-new-10-year-low)
- 2024-04 減半：區塊補貼從 6.25 BTC 降到 3.125 BTC（區塊高度 840,000）。[經典事實] — [bitcoin.org whitepaper / 協議規則](https://bitcoin.org/bitcoin.pdf)

**轉向 AI/HPC**
- 上市礦企宣布的 AI/HPC 合約累計超過 700 億美元。AI 收入佔比目前約 30%，CoinShares 估計到 2026 年底部分礦企可能達到 70%。TeraWulf 總債務 57 億美元，IREN 有 37 億美元可轉債，Cipher 有 17 億美元 senior secured notes。上市礦企的 BTC 持倉已從峰值減少超過 15,000 BTC，MARA 賣出 15,133 BTC。[已查證 2026-12，報導日期 2026-03-26] — [The Block 2026-03-26](https://www.theblock.co/post/395259/bitcoin-miners-face-breakeven-pressure-as-ai-pivot-accelerates-coinshares-says)
- 有 HPC 合約的礦企估值約 12.3 倍 NTM sales，純挖礦礦企約 5.9 倍。Core Scientific 的挖礦部門 2026 Q1 毛利為負，TeraWulf 有 128 億美元已簽約 HPC 收入。VanEck 在 2026-05-22 的報告稱這是「a full pivot away from Bitcoin mining」。[已查證 2026-12，來自搜尋摘要] — [CoinDesk 2026-03-27](https://www.coindesk.com/markets/2026/03/27/bitcoin-miners-are-becoming-ai-companies-and-selling-their-btc-to-fund-the-transition)；[Cointelegraph – 30GW AI capacity](https://cointelegraph.com/news/bitcoin-miners-chase-30gw-ai-capacity-to-offset-hashprice-pressure)
- 地理分布：美國、中國、俄羅斯合計約佔全球算力 68%，美國季增約 2 個百分點。巴拉圭、衣索比亞、阿曼進入前 10。[已查證 2026-12，引用 CoinShares] — [The Block 2026-03-26](https://www.theblock.co/post/395259/bitcoin-miners-face-breakeven-pressure-as-ai-pivot-accelerates-coinshares-says)

**礦池集中度**
- Hashrate Index（2025-12-31 發布）列出：Foundry USA 299 EH/s（30.1%）、AntPool 211 EH/s（18.3%）、ViaBTC 13.0%、F2Pool 10.0%、SpiderPool 8.8%、MARA Pool 5.7%、SecPool 4.9%、Luxor 3.4%、Binance Pool 2.3%、SBI Crypto 1.3%。前兩大合計約 48.4%（筆者計算）。[已查證 2026-12] — [Hashrate Index – Top 10 pools of 2026](https://hashrateindex.com/blog/top-10-bitcoin-mining-pools-of-2026/)
- CryptoSlate 引用 miningpoolstats（2026-06-23）：Foundry、AntPool、ViaBTC、F2Pool 四大礦池合計超過 70%。[已查證 2026-12，來自搜尋摘要] — [CryptoSlate 2026](https://cryptoslate.com/bitcoin-mining-pools-in-2026-hashrate-consolidation-is-creating-a-two-tier-market-and-smaller-miners-are-fe/)
- mempool.space 一週出塊快照：Foundry 約 24% 到 27%，AntPool 約 17% 到 23%。2026-12-06 前後的每日分布是 F2Pool 約 20%，Foundry 和 AntPool 各約 18% 到 19%（Pickaxe）。[已查證 2026-12，數字隨時間變動] — [mempool.space/mining](https://mempool.space/mining)；[Pickaxe 2026-12-06](https://www.pickaxe.io/resources/news/bitcoin-mining-sees-hashrate-stability-on-dec-6-2026)
- **Nakamoto coefficient（以礦池計）**：依 Hashrate Index 的數字，累積超過 50% 需要前 3 大礦池（30.1 + 18.3 + 13.0 = 61.4%），所以 NC = 3。若用 12 月初每日分布（F2Pool 20、Foundry 19、AntPool 19），也是 3。（推算，非來源直接陳述。）另外要注意，AntPool 屬於 Bitmain，而 Bitmain 同時是 ASIC 製造商，還有多個中小礦池被指與 AntPool 共用基礎設施（"AntPool & friends"），實際集中度可能更高。[推算] — [Hashrate Index](https://hashrateindex.com/blog/top-10-bitcoin-mining-pools-of-2026/)

**Stratum V2**
- 2026-05：Foundry、AntPool、F2Pool、SpiderPool、MARA、Block Inc.、DMND 共 7 家（約 75% 算力）加入 Stratum V2 Working Group。[已查證 2026-12] — [CoinDesk 2026-05-11](https://www.coindesk.com/markets/2026/05/11/bitcoin-mining-pools-with-75-of-btc-hashrate-join-open-standard-for-block-construction)；[Cointelegraph](https://cointelegraph.com/news/seven-major-bitcoin-mining-pools-stratum-v2)
- 生產環境的原生 SV2 礦池仍然很少：Braiins Pool、DEMAND（2025-11 上線，首個 V2-native 礦池），以及 ckpool（2026-07-31 加入 V2 支援）。OCEAN 走的是 DATUM 路線。SV2 的意義在於 Job Declaration，讓礦工（而非礦池）自己選擇區塊內的交易，降低礦池審查交易的風險。[已查證 2026-12，單一比較網站，請再核對] — [D-Central Stratum matrix (2026-08)](https://d-central.tech/data/stratum-protocol-matrix/)；[Spark research](https://www.spark.money/research/bitcoin-stratum-v2-mining-decentralization)

**能耗**
- 劍橋 CCAF《Cambridge Digital Mining Industry Report》（2025-04）：可持續能源佔 52.4%（再生能源 42.6% 加核能 9.8%），2022 年的 CBECI 估計是 37.6%。天然氣 38.2% 成為最大單一能源（2022 年為 25%），煤從 36.6% 降到 8.9%。年用電量約 138 TWh，約佔全球用電 0.54%，年增 17%。限制：調查樣本只涵蓋約 48% 的算力，且美國企業參與度高，可能高估了美國份額。[已查證 2026-12，報告日期 2025-04] — [Cambridge Judge Business School 2025](https://www.jbs.cam.ac.uk/2025/cambridge-study-sustainable-energy-rising-in-bitcoin-mining/)；[報告 PDF](https://www.jbs.cam.ac.uk/wp-content/uploads/2025/04/2025-04-cambridge-digital-mining-industry-report.pdf)
- 即時 CBECI 指數：[ccaf.io/cbnsi/cbeci](https://ccaf.io/cbnsi/cbeci)（本次未抓取 2026 即時值）。

**監管**
- 中國 2021 年 5 到 9 月全面禁止挖礦（2021-09 由人民銀行等十部委發文），全球算力隨後大規模外移（2021 年 7 月美國成為最大挖礦國）。不過 CoinShares 2026 年資料顯示中國仍在前三大（地下或私下挖礦）。[經典事件，本次未重新抓取原始公告；2026 份額見 The Block] — [The Block 2026-03-26](https://www.theblock.co/post/395259/bitcoin-miners-face-breakeven-pressure-as-ai-pivot-accelerates-coinshares-says)
- 美國德州：礦場參與 ERCOT 需量反應（demand response），用電高峰時停機並獲得補償。德州 2023 年 SB 1929 要求大型礦場登記。[經典事實，本次未重新抓取] — [Texas Legislature SB 1929 (2023)](https://capitol.texas.gov/BillLookup/History.aspx?LegSess=88R&Bill=SB1929)
- 歐盟 MiCA：要求 CASP 與白皮書揭露共識機制的氣候和環境影響指標，ESMA 已制定 sustainability indicators 的 RTS。[本次未重新抓取，細節請核對] — [ESMA MiCA](https://www.esma.europa.eu/esmas-activities/digital-finance-and-innovation/markets-crypto-assets-regulation-mica)

### Inferences
- 2026 年的關鍵結構變化：算力的邊際買家正在從「挖礦」變成「AI 資料中心」。電力和場地的機會成本上升，讓 Bitcoin 算力增長放緩甚至下降。這對安全預算是雙重壓力，因為補貼減半、手續費又極低。
- 礦池集中（NC 約 3）不等於礦工集中，礦工可以換礦池。不過在 SV2 普及之前，礦池掌握選擇交易的權力，所以審查風險是實際存在的。

### Gaps
- 沒有找到 2026-12 一手的即時 hashprice 數值（Hashrate Index 頁面沒有抓到）、CBECI 2026 年的 TWh 數值，以及 12/12 難度調整的實際結果。
- 美國聯邦層級 2026 年的挖礦監管動態（例如能源資訊署 EIA 調查的後續）本次沒有查到。

---

## 6. Ethereum 從 PoW 轉 PoS 與 PoW vs PoS 之爭

### Takeaway
2022-09-15 的 The Merge 讓 Ethereum 從 Ethash PoW 改為 PoS（Beacon Chain），官方估計能耗下降約 99.95%。PoW 派的論點是：成本外部化、客觀可驗證（新節點只需看最重鏈），而且沒有 "nothing at stake" 和 long-range attack 問題。PoS 派的論點是：能效高、經濟最終性（slashing），而且攻擊成本可以被「燒掉」。

### Cited Findings
- The Merge 發生於 2022-09-15，執行層與 Beacon Chain 合併，PoW 停止。[經典文獻] — [ethereum.org – The Merge](https://ethereum.org/en/roadmap/merge/)
- ethereum.org 稱 The Merge 讓 Ethereum 能耗下降約 99.95%。[經典文獻] — [ethereum.org – Energy consumption](https://ethereum.org/en/energy-consumption/)
- PoS 需要 weak subjectivity checkpoint 來防範 long-range attack；PoW 的新節點則可以只靠鏈本身判斷哪條是主鏈。[經典文獻] — [ethereum.org – Weak subjectivity](https://ethereum.org/en/developers/docs/consensus-mechanisms/pos/weak-subjectivity/)
- Merge 之後，原本的 Ethash 算力大量流向 ETC 等鏈，ETHW 分叉延續了 PoW，但市值很小。[本次未重新抓取]

### Inferences
- 對「公平發行」和「無需信任的啟動」（bootstrapping），PoW 仍然有獨特優勢。PoS 則在能效和快速最終性上明顯勝出。這場爭論在 2026 年已經從「哪個比較好」轉變為「PoW 是否只適合 Bitcoin 這類極度重視中立性的單一資產」。

### Gaps
- 本次沒有重新抓取 2026 年 PoW 鏈與 PoS 鏈的市值佔比數據。

---

## 7. 貨幣之外：PoW 作為反垃圾／反 Sybil／反爬蟲／反刷量

### Takeaway
PoW 正在回歸 Hashcash 的本來用途。2025 年起，Anubis 等開源工具用瀏覽器端的 SHA-256 PoW 阻擋 AI 爬蟲，GNOME、FFmpeg、多個 kernel.org 相關站點等開源基礎設施廣泛採用。Friendly Captcha、Cloudflare Turnstile 等商業產品也把 PoW 當作挑戰之一。不過它的經濟學只對「每請求成本」敏感的大規模攻擊有效。對單次價值高的刷量（例如刷一次瀏覽量就能換廣告分成），PoW 的成本通常太低。它最好當作多層防禦中的一層，不能單獨充當「真人證明」。

### Cited Findings
- **Anubis（Techaro／Xe Iaso，2025）**：放在 web 服務前的反向代理，結果分為 allow、challenge、deny 三種。Challenge 是 SHA-256 PoW，預設對所有 UA 含 "Mozilla" 的請求觸發。通過後發 cookie，之後的請求免挑戰。瀏覽器幾毫秒到幾秒就能解完，但對要發出數以萬計請求的爬蟲來說成本很高。[已查證 2026-12] — [Xe Iaso blog 2025](https://xeiaso.net/blog/2025/anubis/)；[The Register 2025-07-09](https://www.theregister.com/2025/07/09/anubis_fighting_the_llm_hordes/)；[GitHub TecharoHQ/anubis](https://github.com/TecharoHQ/anubis)
- **副作用與批評**：Anubis 自己的文件說明，它會擋掉停用 JavaScript 的使用者，可能影響搜尋引擎索引，而且要求開啟 cookie。LWN 決定不部署。HN 上有人指出經濟學不成立：攻擊方用原生最佳化實作或 GPU 解題遠比瀏覽器 JS 便宜，而且有決心的攻擊者花得起錢。另外，UA 不含 "Mozilla" 的爬蟲可以繞過。[已查證 2026-12] — [LWN](https://lwn.net/SubscriberLink/1028558/6640bdca9c856920/)；[HN 討論](https://hn.svelte.dev/item/45787775)；[404 Media via Slashdot 2025-07](https://news.slashdot.org/story/25/07/07/2146228/the-open-source-software-saving-the-internet-from-ai-bot-scrapers)
- **Friendly Captcha**：以客戶端 PoW 作為無需點選的 CAPTCHA 替代品，難度依風險訊號動態調整。**Cloudflare Turnstile**：挑戰組合包含 proof-of-work、proof-of-space、web API 探測等非互動式挑戰。[本次未重新抓取，請核對官方描述] — [Friendly Captcha docs](https://developer.friendlycaptcha.com/)；[Cloudflare Turnstile](https://developers.cloudflare.com/turnstile/)
- **經濟學原理**：Hashcash 論文本身就指出，PoW 的效果取決於「正常使用者的單次成本可以忽略，大量濫用者的總成本很高」。這是一種不對稱。[經典文獻，2002] — [hashcash.org paper](http://www.hashcash.org/papers/hashcash.pdf)
- **經典反論**：Laurie & Clayton《"Proof-of-Work" Proves Not to Work》（WEIS 2004）估算，要讓垃圾郵件不划算，PoW 難度會高到連正常使用者都無法接受（同時要考慮殭屍網路的免費算力）。[經典文獻，2004，本次未重新抓取] — [Laurie & Clayton 2004 PDF](https://www.cl.cam.ac.uk/~rnc1/proofwork.pdf)

### Inferences（針對內容／瀏覽量驗證、反刷量）
- **適用**：PoW 能把「每次瀏覽或每次請求」的邊際成本從接近 0 拉高到「幾毫秒到幾秒 CPU」的水準。對每次價值極低、靠量取勝的刷量（農場式刷瀏覽、爬蟲）有實際抑制效果，也能讓伺服器端的速率限制更難被分散式 IP 繞過。
- **不適用**：如果一次假瀏覽的收益（廣告分成、榜單排名、帶貨轉化）高於攻擊方用 GPU/ASIC 或雲端算出一個 PoW 的成本（通常不到 0.001 美元），PoW 就擋不住。殭屍網路和真實手機農場的算力幾乎是免費的。PoW 也證明不了「是真人」或「是唯一的人」，所以它只是 rate limiting，不是 personhood。
- **設計建議（推論）**：(1) 動態難度，依風險分數調高可疑來源的難度，正常使用者維持低難度；(2) 把 PoW token 綁定內容 ID、時間戳和 session，防止重放和預先計算（類似 Hashcash 的 resource 加 date 欄位）；(3) 與裝置證明（Private Access Tokens／Privacy Pass、App Attest、Play Integrity）、行為訊號和帳號信譽組合使用；(4) 瀏覽量計數採「PoW 加伺服器端去重加延遲結算」，讓刷量的成本與收益同步上升。
- 區塊鏈式的「把瀏覽量上鏈」本身不會解決 Sybil 問題。上鏈只確保紀錄不可竄改，不能確保紀錄的來源是真的。PoW 在這裡的角色仍然只是「讓每筆紀錄有成本」。

### Gaps
- 沒有找到獨立、量化的 Anubis 阻擋率研究（現有資料多為專案文件、評論或社群討論）。
- 沒有找到內容平台（影片、文章瀏覽量）實際以 PoW 作為反刷量主機制的公開案例或效果數據。
