# 共識機制向 BFT 收斂，Web3 退回金融本業

pollux，先說結論。到 2026 年 12 月，主流公鏈的共識設計幾乎都收斂到同一個範式：用 PoS 抵抗 Sybil，再用 2/3 quorum 的 BFT 投票取得決定性 finality。Ethereum（Gasper，正往 3-slot finality 演進）、Solana（Alpenglow 於 2026-10-21 上線）、Filecoin（F3）、Sui/Aptos/IOTA（DAG-BFT）都走這條路。仍堅持純機率性 finality 的主要只剩 Bitcoin 的 PoW 和 Kaspa。決定設計空間的是幾條數學硬約束（FLP、DLS 的 n ≥ 3f+1、CAP 與 availability–finality dilemma、permissionless 不可能性），「區塊鏈三難」只是工程啟發式，不能當定理用。各鏈的差異，主要在網路分割時犧牲什麼、驗證者規模與 finality 延遲怎麼取捨、MEV 與質押集中這類「規格外」激勵怎麼處理。PoW 在 2026 年承受結構性壓力：手續費只佔礦工收入約 0.5–0.7%，上市礦企把超過 700 億美元的合約押在 AI/HPC 上。PoW 卻也正回到 Hashcash 的本來用途，在網頁層做反爬蟲、反濫用。Web3 整體在 2026 Q4 處於明顯熊市：DeFi TVL 約 $59B，穩定幣出現 2022 年以來最大收縮。逆勢成長的是合規金融（RWA、穩定幣立法、預測市場），SocialFi 與創作者代幣則幾近崩解。內容領域的結論最直接：播放量無法靠共識機制「去中心化地觀測」，只能用 zkTLS「可驗證地搬運」平台數據；PoW 能提高每次刷量的成本，但證明不了觀看者是真人。

> **可信度說明**：本報告根據 2026-12-13 整理的六份研究筆記寫成。文中標「未本次重新驗證」的是經典文獻或既有知識，研究時沒有重新抓取網頁；標「二手來源」的來自新聞或彙整站；標「數據衝突」的表示不同來源說法不一致。這些標註請保留，不要把對應數字當成確定事實引用。

## 安全、活性、最終性：三個不可能性結果劃出設計邊界

### Finality 要回答三個問題：誰能推翻、要付出多少、能不能追責

共識的兩個核心性質是 **safety**（誠實節點不會確認互相衝突的紀錄）和 **liveness**（交易最終會被納入）。區塊鏈在這之上又分出三種 finality。第一種是 **probabilistic finality**：Nakamoto 共識的確認深度 k 越大，被翻轉的機率按指數下降，但永遠不會是零（[Nakamoto 2008 §11](https://bitcoin.org/bitcoin.pdf)）。第二種是 **economic / accountable finality**：Casper FFG 證明，兩個衝突的 checkpoint 要同時被 finalize，至少 1/3 依存款加權的驗證者必須違反 slashing condition，所以至少 1/3 的總質押會被罰沒，而且違規者可以被識別出來（[Buterin & Griffith, arXiv 1710.09437, 2017](https://arxiv.org/abs/1710.09437)；[eth2book](https://eth2book.info/latest/part2/consensus/casper_ffg)）。第三種是傳統 BFT 的 **deterministic finality**，前提是 f < n/3。HotStuff 這類 propose-and-vote 協議同樣可以做到 accountable safety（[Neu, Tas, Tse, arXiv 2010.10447, 2020](https://arxiv.org/abs/2010.10447)）。

ethereum.org（2026-11-10 更新）把各質押門檻的後果列得很清楚。**≥33% 能阻止 finality**，但會觸發 inactivity leak，把攻擊者的質押扣到 1/3 以下。34% 再加上網路時序控制，可以造成 double finality，代價是這 34% 按最高的 correlation penalty 被 slash。**>50% 能主導 fork choice**，做短程 reorg、審查和 MEV 榨取。**≥66% 能自行 finalize 任何鏈**。最後一道防線是 social layer（[ethereum.org: PoS attack and defense](https://ethereum.org/developers/docs/consensus-mechanisms/pos/attack-and-defense/)）。

「去中心化」最常用的量化指標是 **Nakamoto coefficient**，也就是控制某個子系統 51% 所需的最少實體數（[Srinivasan & Lee, 2017-07](https://news.earn.com/quantifying-decentralization-e39db233c28e)）。這個指標有兩個問題：部分子系統的數據是自報的（[Nakamoto Institute](https://nakamotoinstitute.org/mempool/against-the-minimum-majority-measure/)）；而且對 BFT 系統來說，真正有意義的門檻是 1/3（破壞 liveness）和 2/3（破壞 safety），不是 51%（[arXiv 2506.02324, 2025](https://arxiv.org/pdf/2506.02324)）。實務上，應該按協議的實際門檻分層計算，並把 client、staking pool、relay/builder 分開列。

### FLP、CAP 與 availability–finality dilemma

**FLP（1985）**證明：在完全非同步的網路中，只要可能有一個節點 crash，任何確定性協議都無法同時保證 safety 和 termination（[Fischer, Lynch, Paterson, JACM 1985](https://dl.acm.org/doi/10.1145/3149.214121)）。**DLS（1988）**用 partial synchrony（存在一個未知的 GST）繞開 FLP，並證明此模型下 Byzantine 容錯的上限是 **n ≥ 3f+1**（[Dwork, Lynch, Stockmeyer, JACM 1988](https://dl.acm.org/doi/10.1145/42282.42283)）。PBFT、Tendermint、HotStuff 的理論基礎都在這裡。**CAP** 則說，網路分割時一致性與可用性只能二選一（[Gilbert & Lynch, SIGACT News 2002](https://dl.acm.org/doi/10.1145/564585.564601)）。

CAP 在區塊鏈上的對應版本是 Neu–Tas–Tse 提出的 **availability–finality dilemma**（IEEE S&P 2021）：在動態參與下保持 live 的協議，無法在網路分割時同時保持 safe。他們的解法是 ebb-and-flow 雙帳本。一本是 dynamically available 的完整帳本，在醒著的節點中惡意者 <50% 時安全；另一本是 finalized prefix，在惡意者 <33% 時即使網路分割也安全（[arXiv 2009.04987](https://arxiv.org/abs/2009.04987)；[Tse Lab](https://tselab.stanford.edu/research/blockchains-decentralized-systems/availability-finality-dilemma/)）。Ethereum 的「LMD-GHOST 可用鏈 + Casper FFG finalized 前綴」就是這個架構，inactivity leak 則是它在網路分割時的修復機制。

Lewis-Pye 與 Roughgarden 進一步證明 **permissionless 嚴格比 permissioned 難**。在 fully permissionless 且同步的設定下，確定性 BA 一定存在永不終止的執行。在 quasi-permissionless（如 PoS）且部分同步的設定下，確定性 SMR 可行。在同步設定下，只用 time-malleable 密碼學原語的 PoS 必然受 long-range attack 影響（[arXiv 2304.14701, v5 2024-03](https://arxiv.org/abs/2304.14701)）。最後這點說明，**PoS 需要 weak subjectivity 是數學上的必然，不是工程上偷懶**。

所以選共識協議，本質上是選「網路分割時犧牲什麼」。Tendermint 類選 finality，分割時停機。Nakamoto 類選 availability，分割時兩邊都繼續出塊，事後 reorg。Ethereum 用雙帳本，把兩種保證分別給需要的人：交易所等 finality，一般用戶看 head。

### 拜占庭容錯：permissionless 系統的 n 其實是資源比例

Byzantine Generals 問題證明，只用口頭（未簽名）訊息時，需要 3m+1 個將軍才能容忍 m 個叛徒（[Lamport, Shostak, Pease, TOPLAS 1982](https://dl.acm.org/doi/10.1145/357172.357176)）。PBFT 是第一個實用的部分同步、n = 3f+1 的 SMR 協議（[Castro & Liskov, OSDI 1999](https://pmg.csail.mit.edu/papers/osdi99.pdf)）。3f+1 的直覺是：兩個大小為 2f+1 的 quorum 至少重疊 f+1 個節點，其中至少一個是誠實的。accountable safety 的做法，就是把這個重疊集合變成可以被 slash 的對象。permissionless 鏈沒有固定的身分集合，要先用 PoW 或 PoS 把「節點數」換成「資源比例」，所以這裡的 n 是資源加權後的身分。**質押池或礦池的集中度，直接決定實際能容忍的 f。**

### 區塊鏈三難是啟發式，不是定理

Buterin 對 trilemma 的表述是：只用簡單技術的鏈，只能在 scalability、decentralization、security 三者中取二；sharding 加上 DAS 和 ZK 證明可以突破這個限制（[Buterin, 2021-04-07](https://vitalik.eth.limo/general/2021/04/07/sharding.html)）。據 2026 年 1 月的二手報導，他主張 ZK-EVM 加 PeerDAS「在原理上」已經解決 trilemma，但承認安全性方面還有大量工作（[Yahoo Tech, 2026-01，二手來源](https://tech.yahoo.com/science/articles/vitalik-buterin-claims-ethereum-solved-113000447.html)）。形式化的批評認為 trilemma 語意含糊、缺乏可操作指標（[arXiv 2507.05809](https://arxiv.org/abs/2507.05809)）。不過這篇的作者是 Craig Wright，在業界爭議極大，引用時要注意。本報告的立場是：**真正有數學效力的是 FLP、CAP、3f+1 和 permissionless 不可能性；trilemma 只用來描述設計空間**。

### 威脅模型：從 Sybil 到 MEV，再到協議層審查

**Sybil**：沒有中心化身分機構時，無法防止一個實體偽造多個身分（[Douceur, IPTPS 2002](https://www.microsoft.com/en-us/research/publication/the-sybil-attack/)）。PoW 和 PoS 的第一個任務就是解決這個問題。

**長程攻擊與無利害關係（nothing-at-stake）**是 PoS 特有的問題。對策是 weak subjectivity checkpoint：新節點或長期離線的節點從社會共識取得一個近期 checkpoint。nothing-at-stake 則靠「對兩條鏈都簽名就罰沒」來解決（[Buterin, 2014-11-25](https://blog.ethereum.org/2014/11/25/proof-stake-learned-love-weak-subjectivity)）。研究筆記沒有找到 nothing-at-stake 的形式化量化研究。

**自私挖礦**：在最不利的網路條件下，約 1/3 算力就能獲得超額收益，網路條件有利時門檻趨近 0；論文提出的修補方案可以把門檻拉到 1/4（[Eyal & Sirer, arXiv 1311.0243](https://arxiv.org/abs/1311.0243)）。

**51% 攻擊**在小算力 PoW 鏈上多次真實發生，下一節詳述。

**MEV**：Flash Boys 2.0 提出 time-bandit attack 的概念：當歷史區塊中的 MEV 超過區塊獎勵，礦工就有動機 reorg 歷史來搶奪這些 MEV，這會變成共識安全問題（[Daian et al., arXiv 1904.05234, 2019](https://arxiv.org/abs/1904.05234)）。PBS 把集中化從 proposer 端推到 builder 端。約 90% 以上的區塊經 MEV-Boost 產出（[arXiv 2407.13931, 2024](https://arxiv.org/html/2407.13931v1)）；2023-10 到 2024-03，三個 builder 產出約 80% 的 MEV-Boost 區塊（[arXiv 2405.01329](https://arxiv.org/html/2405.01329v3)）。

**審查**：2022-08 OFAC 制裁 Tornado Cash 後，OFAC-compliant 區塊比例一度約 80%，2023-05 降到 27%（[The Block, 2023](https://www.theblock.co/post/230179/ethereums-ofac-compliant-blocks-fall-to-27-marking-a-drop-in-protocol-level-censorship)）。2025-03-21，美國財政部把 Tornado Cash 從 SDN list 移除（[OFAC](https://ofac.treasury.gov/recent-actions/20250321)）。法律壓力既可能出現也可能逆轉，所以協議需要自己的包含保證。Ethereum 的對策是 **FOCIL（EIP-7805）**：由驗證者委員會強制 builder 包含特定交易。它已定為 Hegotá 升級的 headliner，官方 roadmap 寫 mainnet 預計 2027 Q2，但「Date not yet confirmed」（[ethereum.org/roadmap/hegota, 2026-10-16](https://ethereum.org/roadmap/hegota/)）。較早的報導說 2026 下半年上線，與此不一致，本報告以官方為準。

**短程 reorg**：ex-ante reorg 最早在 30% 質押下展示，後續研究把門檻降到很低。proposer boost 是緩解措施，但在理想延遲下，約 7% 的質押仍可能從中獲利（[ethereum.org, 2026-11](https://ethereum.org/developers/docs/consensus-mechanisms/pos/attack-and-defense/)）。

**Eclipse**：攻擊者壟斷受害節點的所有 P2P 連線，用來輔助雙花和自私挖礦（[Heilman et al., USENIX Security 2015](https://www.usenix.org/conference/usenixsecurity15/technical-sessions/presentation/heilman)）。

## proof of work 區塊鏈的工作量證明：從反垃圾郵件到安全預算危機

PoW 值得單獨一節。它是 permissionless 共識的原型，在 2026 年卻同時面對經濟和意義上的雙重轉折。

### 起源：PoW 原本是「讓濫用變貴」的閘門

PoW 最早不是為了共識。Dwork 與 Naor 1992 年提出「pricing function」：寄件人要先算出一個中等難度的函數才能寄信，藉此提高大量寄送垃圾郵件的成本（[Dwork & Naor, CRYPTO '92](https://link.springer.com/chapter/10.1007/3-540-48071-4_10)）。Adam Back 1997 年在 cypherpunks 郵件列表上提出 Hashcash，2002 年發表論文。做法是找一個字串，讓它的雜湊值有 k 個前導零位元：驗證只需算一次雜湊，產生平均需要 2^k 次（[Hashcash paper, 2002](http://www.hashcash.org/papers/hashcash.pdf)）。1999 年 Jakobsson 與 Juels 首次正式提出「proof of work」這個名稱（[Springer, 1999](https://link.springer.com/chapter/10.1007/978-0-387-35568-9_18)）。2004 年 Hal Finney 的 RPoW 想把 PoW token 做成可轉讓的資產，但仍依賴一台可信伺服器（[Nakamoto Institute](https://nakamotoinstitute.org/finney/rpow/)）。2008 年，Nakamoto 在白皮書第 4 節直接引用 Hashcash，把 PoW 從「計價閘門」改造成「投票權」，以 one-CPU-one-vote 取代容易被操縱的 one-IP-one-vote（[Bitcoin whitepaper](https://bitcoin.org/bitcoin.pdf)）。以上均為經典文獻，研究時未重新抓取全文。

所謂 **proof of work 區塊鏈的工作量證明**，核心只有一件事：**把投票權綁在可驗證、無法偽造的外部成本上**。開再多假節點也拿不到更多投票權，因為投票權來自算力，不來自身分。這解決了開放網路的 Sybil 問題，代價是把安全性換算成持續的能源支出。

### 機制：nonce、target、chainwork 與機率最終性

礦工反覆修改 block header 裡的 nonce（以及 extranonce/coinbase），直到 SHA-256d(header) ≤ target。Bitcoin 每 2016 個區塊重新計算一次 target，讓平均出塊時間維持在約 10 分鐘，單次調整上限 4 倍。分叉時，節點選擇**累積工作量（chainwork）最大**的鏈，不是區塊數最多的鏈（[Bitcoin Developer Guide](https://developer.bitcoin.org/devguide/block_chain.html)）。白皮書第 11 節用 gambler's ruin 模型計算攻擊者追上的機率：攻擊者算力 q = 10%、確認數 z = 5 時，機率約 0.09%；q = 30% 時，要 24 個確認才能把機率壓到 0.1% 以下。「等 6 個確認」的慣例就是從這類計算來的。

難度調整讓 PoW 能自我平衡：算力退場，出塊變慢，難度下調，留下來的礦工利潤回升。2026 年這個平衡器動得很頻繁。2 月難度下調約 11%，是 2021 年中國禁礦以來最大的負向調整（[The Block, 2026-02-07](https://www.theblock.co/news/ecosystems/2026-02-07-bitcoin-mining-difficulty-drops-11-in-largest-negative-adjustment-since-chinas-2021-ban-388955)）。11 月 27 日在區塊 977,760 上調 7.61%，難度約 145.09 T；據 BSCN 統計，2026 年已出現 5 次 ≥5% 的下調，是 2009 年以來最多（[Yellow 等報導彙整，來自搜尋摘要](https://yellow.com/news/bitcoin-mining-difficulty-lowest-2026)）。12 月 12 日那次調整，mempool.space 預估下調約 6%，但研究時找不到最終結果的確認報導。

### 安全性：誠實多數、自私挖礦與可以租用的 51% 攻擊

Garay、Kiayias、Leonardos 的 Bitcoin Backbone 論文在同步網路模型下，證明了 common prefix 與 chain quality 兩個性質，前提是誠實算力超過敵手算力，並考慮延遲參數。這是 Nakamoto 共識的第一個嚴格安全性證明（[IACR ePrint 2014/765](https://eprint.iacr.org/2014/765)）。但是「誠實多數」不足以保證激勵相容，自私挖礦約 25–33% 算力就可能獲利。

51% 攻擊的現實門檻不是「買礦機」，而是「能不能租到同演算法的算力」。**ETC 在 2020 年 8 月連續遭到三次攻擊**。第一次 reorg 約 3,693 個區塊，807,260 ETC（約 $5.6M）遭雙花（[Cointelegraph](https://cointelegraph.com/news/51-attack-bleeds-more-than-5m-from-ethereum-classic)）。第二次 reorg 約 4,000 個區塊，成功雙花約 $1.68M（[CoinDesk, 2020-08-07](https://www.coindesk.com/markets/2020/08/07/ethereum-classic-attacker-successfully-double-spends-168m-in-second-attack-report/)）。第三次在 8 月 29 日，reorg 超過 7,000 個區塊（[The Block, 2020-08-31](https://www.theblock.co/news/ecosystems/2020-08-31-ethereum-classic-etc-third-51-attack-76431)）。當時 Crypto51 估計攻擊 ETC 一小時的理論成本只有約 $4,860（[Decrypt, 2020](https://decrypt.co/40196/hackers-launch-third-51-attack-on-ethereum-classic-this-month)）。BTG 在 2018 年 5 月被雙花約 $18M（依時點估值不同；[BleepingComputer, 2018](https://www.bleepingcomputer.com/news/security/hacker-makes-over-18-million-in-double-spend-attack-on-bitcoin-gold-network/)）；2020 年 1 月再次被攻擊，用的也是租來的算力，損失金額 $70K（Cointelegraph）與 $87.5K（Yahoo）兩說不一致（數據衝突；[Cointelegraph](https://cointelegraph.com/news/bitcoin-gold-blockchain-hit-by-51-attack-leading-to-70k-double-spend)）。ETC 2019 年 1 月約 $1.1M 的事件屬經典引用，研究時未重新抓取。研究筆記沒有找到 2024–2026 年主要 PoW 鏈的新 51% 攻擊報導，可能真的沒有大型事件，也可能是搜尋涵蓋不足。

### 變體：ASIC 軍備競賽、merged mining 與 useful PoW

各種 PoW 演算法的差別，主要在對 ASIC 的態度和記憶體硬度。SHA-256d 從 2013 年起完全 ASIC 化。Scrypt（Litecoin）和 Ethash 都曾標榜 ASIC-resistant，最後都失守（[Percival scrypt paper](https://www.tarsnap.com/scrypt/scrypt.pdf)）。Monero 的 **RandomX** 隨機產生程式、在虛擬機中執行，等於把通用 CPU 當成 ASIC，至今仍相對有效（[tevador/RandomX](https://github.com/tevador/RandomX)）。Kaspa 用 GHOSTDAG blockDAG 允許平行出塊（[IACR 2018/104](https://eprint.iacr.org/2018/104)），2025-05-05 的 Crescendo 硬分叉把出塊率從 1 BPS 提高到 10 BPS（[Kaspa](https://kaspa.org/?p=53214)）。Merged mining 從 Namecoin 開始，讓小鏈借用大鏈的算力，代價是依賴大礦池（[Namecoin wiki](https://wiki.namecoin.org/index.php?title=Merged_Mining)）。Useful PoW 從 Primecoin 到「用 AI 訓練當 PoW」的提案都有，但 useful work 很難同時滿足四個條件：難以產生、容易驗證、難度可調、不能預先計算（[Ball et al., IACR 2017/203](https://eprint.iacr.org/2017/203)）。以上多為經典文獻，研究時未重新抓取。

### 2026 年現況：hashprice 觸底，算力的邊際買家變成 AI

2024-04 減半後，區塊補貼降到 3.125 BTC。BTC 從 2025-10 約 $126k 的高點回落，12 月初一度跌破 $41k（[The Company Chronicle, 2026-12-11](https://thecompanychronicle.com/story/crypto-prices-today-december-11-2026)）。CoinShares 的數據是：**hashprice 從 2025 年底約 $36–38/PH/s/日，降到 2026 Q1 約 $28–30**，是減半後新低；上市礦企 2025 Q4 的加權平均現金成本約 $79,995/BTC，不含折舊與 SBC（[The Block, 2026-03-26](https://www.theblock.co/post/395259/bitcoin-miners-face-breakeven-pressure-as-ai-pivot-accelerates-coinshares-says)）。2026-06 的報導稱約 20% 的產業處於虧損（[Cointelegraph，來自搜尋摘要](https://cointelegraph.com/news/bitcoin-miners-chase-30gw-ai-capacity-to-offset-hashprice-pressure)）。算力在 2025-10 達到約 1,160 EH/s 的高峰，2026-02 跌到約 850 EH/s，3 月回到約 1,020 EH/s（CoinShares 數據，見同篇 The Block）。12 月初約 970 EH/s，但這個數字來自 Pickaxe，來源只寫「多個 dashboard」，可信度較低（[Pickaxe, 2026-12-06](https://www.pickaxe.io/resources/news/bitcoin-mining-sees-hashrate-stability-on-dec-6-2026)）。另外有快訊稱 2026 年算力同比下降約 8%，是 2021 年以來首次年度下降（[KuCoin flash，弱來源](https://www.kucoin.com/news/flash/bitcoin-hash-rate-drops-8-year-over-year-first-decline-since-2021-china-mining-ban)）。難度數字也有衝突：7 月底約 126.23 T、年初至今 −13.82%，11 月底卻是 145.09 T，代表下半年明顯反彈，但研究時無法用一手數據串起來。

**安全預算是 PoW 最大的結構性問題。2026 年手續費只佔礦工收入約 0.5–0.7%**：4 月低到 0.52%，11 月 26 日約 0.74%。2026 年截至 11 月中的全年手續費約 912 BTC，而 2024 年約 15,178 BTC、2025 年約 1,711 BTC（[Cointelegraph, 2026-08](https://cointelegraph.com/news/bitcoin-miners-earn-under-07-of-revenue-from-fees-in-new-10-year-low)；[KuCoin blog，二手來源](https://www.kucoin.com/blog/bitcoin-miner-transaction-fees-912-btc-2026-network-security)；各來源數字略有差異）。這是約十年來的低點，不是歷史最低；歷史峰值是 2024-04-20 減半當天的 75.2%。下一次減半在 2028 年，如果手續費市場不成長，以美元計的安全預算就只能靠幣價撐。

**AI 轉型**正在改變算力供給。上市礦企宣布的 AI/HPC 合約累計超過 $70B，AI 收入佔比約 30%，CoinShares 估計部分礦企到年底可能達到 70%。MARA 賣出 15,133 BTC，TeraWulf 總債務 $5.7B（[The Block, 2026-03-26](https://www.theblock.co/post/395259/bitcoin-miners-face-breakeven-pressure-as-ai-pivot-accelerates-coinshares-says)）。有 HPC 合約的礦企估值約 12.3 倍 NTM sales，純挖礦礦企約 5.9 倍；VanEck 稱這是「a full pivot away from Bitcoin mining」（[CoinDesk, 2026-03-27](https://www.coindesk.com/markets/2026/03/27/bitcoin-miners-are-becoming-ai-companies-and-selling-their-btc-to-fund-the-transition)）。電力和場地的機會成本上升，Bitcoin 算力的增長因此放緩。

**礦池集中度**方面，Hashrate Index（2025-12-31）列出 Foundry 30.1%、AntPool 18.3%、ViaBTC 13.0%、F2Pool 10.0%（[Hashrate Index](https://hashrateindex.com/blog/top-10-bitcoin-mining-pools-of-2026/)）。前三大合計 61.4%，所以以礦池計的 **Nakamoto coefficient 約為 3**。這是研究者推算，不是來源原文。AntPool 屬於 ASIC 製造商 Bitmain，還有中小礦池被指與它共用基礎設施，實際集中度可能更高。不過礦池集中不等於礦工集中，礦工可以換礦池。2026-05，合計約 75% 算力的 7 家礦池加入 Stratum V2 Working Group（[CoinDesk, 2026-05-11](https://www.coindesk.com/markets/2026/05/11/bitcoin-mining-pools-with-75-of-btc-hashrate-join-open-standard-for-block-construction)）。SV2 的 Job Declaration 讓礦工自己挑選區塊內的交易，能降低礦池審查的風險。但原生 SV2 礦池仍然很少，只有 Braiins、DEMAND、ckpool 等（[D-Central, 2026-08，單一來源](https://d-central.tech/data/stratum-protocol-matrix/)）。

**能耗**：劍橋 CCAF 2025-04 的報告顯示，可持續能源佔 52.4%（2022 年估計為 37.6%），天然氣 38.2% 成為最大單一能源，煤從 36.6% 降到 8.9%；年用電約 138 TWh，約佔全球用電 0.54%。限制是調查樣本只涵蓋約 48% 的算力，可能高估美國的份額（[Cambridge Judge, 2025-04](https://www.jbs.cam.ac.uk/2025/cambridge-study-sustainable-energy-rising-in-bitcoin-mining/)）。地理上，美國、中國、俄羅斯合計約佔 68%；中國雖然在 2021 年禁礦，仍在前三大之列（CoinShares，見 The Block 同篇）。

### The Merge 之爭：PoW 退守「中立貨幣」的位置

2022-09-15 The Merge 讓 Ethereum 從 Ethash 轉到 PoS，官方估計能耗下降約 99.95%（[ethereum.org: The Merge](https://ethereum.org/en/roadmap/merge/)；[energy consumption](https://ethereum.org/en/energy-consumption/)）。PoW 派的論點有兩個。第一是**客觀性**：新節點只需要找到最重鏈，不需要 weak subjectivity checkpoint（[ethereum.org: weak subjectivity](https://ethereum.org/en/developers/docs/consensus-mechanisms/pos/weak-subjectivity/)），而 Lewis-Pye–Roughgarden 已證明 PoS 在數學上離不開這種 checkpoint。第二是**成本外部化**：攻擊者必須持續燒掉真實資源，沒有 nothing-at-stake 問題。PoS 派則有能效、快速的經濟最終性，以及「攻擊者的質押會被 slash」這種懲罰能力。

本報告的判斷是：到 2026 年，這場爭論已經從「哪個比較好」變成「**PoW 是否只適合 Bitcoin 這種極度重視中立性與公平發行的單一資產**」。新的高性能 L1 沒有一條選擇 PoW。PoW 真正擴張的地方，反而是鏈外的網頁層，第七節會再談。

## 主流機制橫向比較：亞秒級 finality 換來的是小驗證者集合

### PoS 與 Ethereum Gasper：從 12.8 分鐘走向約 10 秒

Gasper 由 LMD-GHOST（fork choice，提供 liveness）和 Casper FFG（finality gadget，2/3 投票）組成。slot 12 秒，epoch 32 個 slot，正常情況下約 2 個 epoch（約 **12.8 分鐘**）達到 finality；容錯門檻是 <1/3 的拜占庭質押，提供 accountable safety（[Gasper, arXiv 2003.03052](https://arxiv.org/abs/2003.03052)，未本次重新驗證）。驗證者規模方面，2026-10-06 約 **863,000 active validators**、約 43.7M ETH 質押，年初約 975,000（[CryptoBriefing, 2026-10](https://cryptobriefing.com/ethereum-validator-count-falls-staked-eth-rises/)；實測快照，沒有 12 月的數字）。驗證者數下降而質押量上升，最合理的解釋是 Pectra（2025-05-07）的 **EIP-7251** 把單一驗證者的最大有效餘額從 32 ETH 提高到 2,048 ETH，促成 consolidation（[EIP-7251](https://eips.ethereum.org/EIPS/eip-7251)；[Everstake](https://everstake.one/resources/blog/pectra-anniversary-how-ethereum-changed-2026)）。驗證者變少，聚合投票的壓力就變小，這是單槽最終性的前提條件。

**單槽最終性（SSF）的進度**：Beam Chain 已併入「Lean Ethereum」路線（[Blockworks](https://blockworks.co/news/beam-to-lean-ethereum)）。2026 年的規劃目標是 4 秒 slot、**3-slot finality（3SF）**，以及 MinRoot VDF 隨機性（[lean 2026 planning](https://hackmd.io/je_2gejPRPCm0ZBBUpP9lA.md)）。LambdaClass 的 ethlambda 實作了 3SF-mini，以 4 秒 slot 計，平均約 10 秒達到 finality（[LambdaClass](https://blog.lambdaclass.com/finality-in-leanconsensus-how-ethlambda-implements-3sf-mini/)）。但 Lean Devnet-1（2025-12 到 2026-01）的 finality 並不穩定，節點重啟後常常失去 finality（[Devnet-1 retrospective](https://hackmd.io/@katya-blockchain-dev/lean-devnet-1-retrospective)）。目前的關鍵瓶頸是在 4 秒內簽署並聚合後量子 hash-based 簽章。Orbit SSF 仍是研究提案，沒有上線時程。

**Glamsterdam 的狀態有數據衝突**。ethereum.org 在 2026-12-13 抓取時寫的是「Mainnet activation is not yet scheduled」：Sepolia 自 2026-10-06 已上線，Hoodi 預定 2026-12-15 分叉（[ethereum.org/roadmap/glamsterdam](https://ethereum.org/roadmap/glamsterdam/)）。另一份筆記引述的版本則是 Hoodi 2026-10-27、主網預期 2026 Q4。本報告以 12-13 抓取的官方頁面為準：**截至 2026-12-13，ePBS（EIP-7732）尚未排定主網時間**。

### DPoS：極小的驗證者集合

TRON 由前 27 名 Super Representatives 出塊，每 6 小時重新計票，3 秒出塊（[TRON developers](https://developers.tron.network/docs/super-representatives)）。第三方資料稱 finality 需要 19/27 個 SR 確認。EOS 改名 Vaulta 後，Spring 1.0 引入 HotStuff 系的 **Savanna** 共識，21 個 BP、0.5 秒出塊（[EOS Network](https://docs.eosnetwork.com/docs/latest/node-operation/migration-guides/switch-to-savanna)）。常見的「約 1 秒 finality」說法，研究時沒有找到一手數字。DPoS 的弱點是結構性的：投票集中在交易所和大戶，容易出現賄選和共謀。

### BFT 家族：從 PBFT 的 O(n²) 到 DAG-BFT

**PBFT**：O(n²) 訊息複雜度，view change O(n³)，決定性 finality（[OSDI 1999](https://pmg.csail.mit.edu/papers/osdi99.pdf)）。**Tendermint/CometBFT**：propose→prevote→precommit，單一區塊即時 finality，Cosmos Hub 驗證者上限約 180，典型出塊 5–6 秒（[arXiv 1807.04938](https://arxiv.org/abs/1807.04938)；驗證者數未本次重新驗證）。**HotStuff** 把 leader 的通訊降到線性，並支援 pipelining（[arXiv 1803.05069](https://arxiv.org/abs/1803.05069)），衍生出 Jolteon、HyperBFT、MonadBFT、Savanna。

DAG-BFT 的演進是 Narwhal（把 mempool 和共識分離）→ Bullshark → Shoal/Shoal++ → **Mysticeti**（uncertified DAG，3 個 message delay 即可 commit）（[arXiv 2310.14821](https://arxiv.org/pdf/2310.14821v6)）。Sui 的 Mysticeti v1 在 2024-07 上主網，論文報告共識延遲約 390 ms（Bullshark 約 1.9 s）。v2 把交易驗證併入共識流程，Mysten 宣稱延遲再降 25–35%（[Sui blog](https://blog.sui.io/mysticeti-v2-sui-consensus)；官方宣稱）。Aptos 的 Baby Raptr 在 2025-06 上主網，共識從 6 hops 降到 4 hops（[Aptos Foundation](https://aptosfoundation.org/currents/baby-raptr-lands-on-mainnet)）。IOTA 的 **Starfish** 在 2026-04 下旬取代 Mysticeti，主網日期有 04-23 和 04-28 兩說（[IOTA blog](https://blog.iota.org/starfish-mainnet-release/)）。新興的高性能 BFT 中，**Monad** 官方稱 300 ms 出塊、600 ms 決定性 finality；目標 10,000 TPS，但報導的觀察值約 2,000 TPS（[Monad blog](https://monad.xyz/blog/300ms-block-times)）。**Hyperliquid HyperBFT** 官方稱同機房中位延遲 0.2 秒，Glassnode 從 AWS Tokyo 量測的中位數則是 884 ms（[Glassnode](https://latency.glassnode.com/about)）。

### Solana：PoH 退出 finality 核心

舊架構是 PoH（SHA-256 序列時鐘）加 Tower BFT（vote lockout 指數加倍），約 32 個 slot（約 12.8 秒）後區塊成為 rooted。**Alpenglow** 的 Votor 取代了 Tower BFT 和 PoH 的投票與 finality 角色，採雙路徑：80% 質押投票一輪即 fast-finalize，60% 質押兩輪 slow-finalize。安全模型是「**20+20**」，容忍 20% 拜占庭加上額外 20% 離線（[Anza whitepaper](https://www.anza.xyz/alpenglow-1-1)，未本次重新驗證）。Alpenglow 在 **2026-10-21（epoch 1064）上主網**，官方目標 finality 約 150 ms。但上線當天儀表板顯示 finality 6.6 秒、吞吐 4,721 TPS（[Cointelegraph, 2026-10-21](https://cointelegraph.com/news/solanas-alpenglow-launches-mainnet-99-faster-finality)；單一來源實測快照，口徑可能不同）。這個變化等於承認 PoH 已經不是 finality 的核心。代價是容錯門檻低於經典的 1/3。另外，Firedancer 的質押佔比各來源說法差很多，從 2.5% 到 26% 都有（數據衝突）；CryptoSlate 批評 Solana 沒有遵守「單一 client 不超過 1/3」的安全原則（[CryptoSlate](https://cryptoslate.com/firedancer-is-live-but-solana-is-violating-the-one-safety-rule-ethereum-treats-as-non-negotiable/)）。

### Avalanche Snow：用亞取樣換規模

Snow 家族讓每個節點反覆隨機抽樣 k 個節點投票，達到 quorum α、連續 β 次後確認。safety 是機率性的，但失敗機率可以調到極低，設計上能擴展到上萬個驗證者（[arXiv 1906.08936](https://arxiv.org/abs/1906.08936)，未本次重新驗證）。弱點是攻擊者規模超過 O(√n) 時，可以對 Snowman 發動 liveness 攻擊。**Frosty** 的做法是平時跑 Snowman，遭到攻擊時切換到 quorum-based fallback；Avalanche 稱至今沒有觀察到惡意 liveness 攻擊（[Avalanche blog](https://avax.network/blog/frosty-bringing-strong-liveness-guarantees-to-the-snow-family-of-consensus-protocols)）。

### DAG、PoA、PoSpace/PoST

**Hedera Hashgraph** 用 gossip-about-gossip 加 virtual voting，屬於 aBFT，由約 30 個許可制 council 節點運行（[Hashgraph whitepaper, 2016](https://www.swirlds.com/downloads/SWIRLDS-TR-2016-01.pdf)，未本次重新驗證）。**Kaspa** 是 PoW blockDAG，finality 仍是機率性的；參數無關的 DAGKnight 還沒有上主網（[IACR 2022/1494](https://eprint.iacr.org/2022/1494)）。**PoA** 方面，Clique 需要 >50% 誠實簽名者，沒有正式 finality（[EIP-225](https://eips.ethereum.org/EIPS/eip-225)）。BNB Chain 的 PoSA 有約 21–45 個驗證者，2025 年出塊縮到 0.75 秒（未本次重新驗證）。**Filecoin** 用 PoRep 加 WindowPoSt 證明持續儲存，原本的 Expected Consensus 要約 7.5 小時才達到 finality。**F3（GossiPBFT）**在 2025-04-29 上主網後，多數情況 2 個 epoch 內就能 finalize，官方稱加速 450 倍（[go-f3](https://github.com/filecoin-project/go-f3)；[Filecoin blog](https://filecoin.io/blog/how-f3-is-transforming-the-filecoin-network)）。**Chia** 用 Proof of Space 加 VDF timelord，最長鏈規則，finality 是機率性的（[Chia docs](https://docs.chia.net/consensus-intro/)，未本次重新驗證）。

### 主流共識機制對比表（2026-12-13 快照）

| 機制／代表項目 | 安全假設（容錯門檻／同步模型） | Finality 類型 | Finality 時間 | 吞吐（宣稱／實測） | 驗證者規模 | 主要弱點 |
|---|---|---|---|---|---|---|
| PoW／Bitcoin | 誠實算力 >50%（自私挖礦下約 25–33%）；同步 | 機率性 | 約 60 分鐘（6 確認） | 約 3–7 TPS（未本次重新驗證） | 礦池數十個，NC 約 3 | 安全預算、能耗、51% 租算力 |
| PoW blockDAG／Kaspa | <50% 算力；同步（k 參數） | 機率性 | 約 10 秒量級（未本次重新驗證） | 10 BPS | 礦工 | 頻寬、DAGKnight 未上線 |
| PoS Gasper／Ethereum | <1/3 質押（accountable）；部分同步（ebb-and-flow） | 決定性（FFG）＋ fork choice | 約 12.8 分鐘 | L1 十幾到數十 TPS（未本次重新驗證） | 約 86.3 萬驗證者／43.7M ETH（2026-10） | finality 慢、MEV 與 LST 集中 |
| Lean Ethereum 3SF | <1/3；部分同步 | 決定性 | 目標約 10 秒 | — | devnet | 後量子簽章聚合 |
| DPoS／TRON | >2/3 SR（19/27） | 準決定性 | 數十秒（未本次重新驗證） | — | 27 SR | 集中、賄選 |
| DPoS＋HotStuff／Vaulta Savanna | <1/3 of 21；部分同步 | 決定性（BLS QC） | 宣稱約 1 秒（無一手數字） | — | 21 BP | 集中 |
| PBFT | f < n/3；部分同步 | 決定性 | 1 輪 | O(n²) 通訊 | 數十 | 擴展性 |
| Tendermint／CometBFT | <1/3；部分同步 | 決定性（單塊） | 約 6 秒（未本次重新驗證） | — | 約 180（Cosmos Hub） | 網路分割即停機 |
| HotStuff 系／Monad、HyperBFT | <1/3；部分同步 | 決定性 | Monad 600 ms（宣稱）；HyperBFT 0.2 秒宣稱／0.884 秒實測 | Monad 宣稱 10k、報導約 2k TPS | 約 20–200 | 驗證者少、leader DoS |
| DAG-BFT／Sui Mysticeti、Aptos、IOTA Starfish | <1/3；部分同步 | 決定性 | 約 390 ms 共識（論文）；亞秒（宣稱） | Raptr 實驗室 250k TPS | 約百級（未本次重新驗證） | 驗證者集中、升級 bug 停機 |
| Solana Alpenglow | 20% 拜占庭＋20% 離線；部分同步 | 決定性（80%/60% 雙路徑） | 宣稱約 150 ms；上線快照 6.6 秒 | 上線快照 4,721 TPS | 約千級（未本次重新驗證） | 門檻低於 1/3、client 集中 |
| Avalanche Snowman＋Frosty | 機率性 safety；liveness 攻擊門檻 O(√n) | 機率性（失敗率極低） | 約 1–2 秒（未本次重新驗證） | — | 千級（未取得 2026 數字） | √n liveness 攻擊 |
| Hashgraph／Hedera | <1/3；非同步（aBFT） | 決定性 | 約 3–5 秒（未本次重新驗證） | — | 約 30 個 council 節點 | 許可制 |
| PoA／Clique、BNB PoSA | Clique >50% 誠實簽名者；BNB <1/3 | Clique 無；BNB 決定性（BEP-126） | BNB 約 2 個 slot（未本次重新驗證） | — | 少數到 21–45 | 許可、共謀 |
| PoSpace/PoST／Filecoin EC＋F3、Chia | EC 誠實多數 power；F3 <1/3 | EC 機率性＋F3 決定性；Chia 機率性 | Filecoin 從 7.5 小時降到約 1 分鐘 | — | 儲存提供者／農民 | 硬體密集、timelord 集中 |

這張表有兩個值得注意的地方。第一，**宣稱值和實測值普遍差好幾倍**：Alpenglow 宣稱 150 ms、快照 6.6 秒；HyperBFT 宣稱 0.2 秒、實測 0.884 秒；Monad 宣稱 10k TPS、報導約 2k TPS。差距大多來自量測口徑，例如共識內延遲和使用者端到端延遲不同，量測點的地理距離也不同。研究時找不到任何一份「同口徑」的跨鏈實測。第二，**驗證者規模和 finality 速度之間的取捨仍然存在**：Ethereum 約 86 萬個驗證者，finality 以分鐘計；HyperBFT、Monad 只有數十到兩百個驗證者，finality 在亞秒級。Avalanche 是少數想打破這個取捨的設計，代價是機率性安全和 √n 的 liveness 弱點。

## 激勵層：協議外的收入決定協議內的集中度

### 質押經濟與 slashing：把「集中」的成本內生化

Ethereum 每個驗證者的基礎獎勵與 √(總質押) 成反比，所以**質押越多，單位收益越低，但總發行量越高**（[ethereum.org: rewards and penalties](https://ethereum.org/en/developers/docs/consensus-mechanisms/pos/rewards-and-penalties/)）。2026 年質押量創新高，年中約 40.9–41M ETH，約佔供給 33.5%（[CryptoBriefing，二手來源](https://cryptobriefing.com/ethereum-staking-queue-imbalance-13x/)）。這讓「降低發行」從學術議題變成治理議題。Elowsson 的 Minimum Viable Issuance 主張，發行只要足以維持「夠用」的質押率就好（[notes.ethereum.org](https://notes.ethereum.org/@anderselowsson/MinimumViableIssuance)）。反方的模型預測，降發行會擠出 solo staker，讓質押更集中到 CEX（[arXiv 2503.14385](https://arxiv.org/html/2503.14385v2)）。2026 年的新草案 EIP-8363 改用燒毀，移除「質押超過 50% ETH」的發行誘因，目前仍是 Draft（[EIP-8363](https://eips.ethereum.org/EIPS/eip-8363)）。Lido 的份額在 2026 H1 從 23.93% 降到 21.18%（[CryptoSlate](https://cryptoslate.com/ethereums-institutional-staking-boom-is-growing-but-lidos-share-is-shrinking/)）。集中風險因此從「單一 DAO」轉向「少數受監管的託管商」（ETF、BitMine 這類 treasury 公司）。

Slashing 只懲罰可以客觀證明的錯誤：同一個 slot 提議兩個區塊、double vote、surround vote（[Buterin, Minimal Slashing Conditions, 2017](https://medium.com/@VitalikButerin/minimal-slashing-conditions-20f0b500fc6c)）。懲罰分三段：初始懲罰（Pectra 後為 effective balance/4096）、約第 18 天的 **correlation penalty**（全網約 1/3 同時被 slash 時，全額沒收）、36 天強制退出期間的離線懲罰（[EIP-7251](https://eips.ethereum.org/EIPS/eip-7251)；既有知識）。correlation penalty 是關鍵設計：同時出錯的人越多，每個人罰得越重，等於把「集中化」的成本內生化，鼓勵 client 和基礎設施多樣化。真實的 slash 事件幾乎都是營運失誤，不是惡意攻擊。2023-10-11 Launchnodes 有 20 個驗證者被 slash，根因是「infrastructure and signer configuration issues」，營運商賠付 25.663 ETH（[Lido post-mortem](https://blog.lido.fi/post-mortem-launchnodes-slashing-incident/)）。

### 獎勵分配與 MEV：ePBS 尚未上線

基礎獎勵中，attestation 的權重約佔 84%，proposer 佔 1/8（[consensus-specs Altair](https://github.com/ethereum/consensus-specs/blob/dev/specs/altair/beacon-chain.md)）。但 proposer 的 MEV 收入像彩票一樣不均。到 2025-12，超過 92.5% 的區塊經由 PBS 產出；2024-01 到 2025-04，前三大 builder 佔 85.9%，HHI 3,186（[arXiv 2506.04940](https://arxiv.org/html/2506.04940v2)）。不在協議層處理 MEV，就會出現 builder 寡占，proposer 收益也會變成彩票，進而推動質押集中到能平滑收益的大池。協議層的對策有三個：ePBS（把 relay 的角色移進協議）、FOCIL（強制包含交易）、MEV burn（讓 builder 的出價被燒毀，[ethresear.ch, 2023](https://ethresear.ch/t/mev-burn-a-simple-design/15590)）。截至 2026-12，三者都還沒上主網。Flashbots 也警告，ePBS 可能因為 free-option 問題導致空塊增加（[Flashbots Collective](https://collective.flashbots.net/t/an-mev-perspective-on-glamsterdam/5116)）。

### 再質押：積分退潮後的真實罰沒

EigenLayer 在 **2025-04-17** 主網啟用 slashing（ELIP-002 到 004），當時有超過 190 個 AVS、超過 80,000 名 staker（[EigenCloud blog](https://blog.eigencloud.xyz/slashing-goes-live/)）。liquid restaking 的 TVL 從 2024-12 超過 $18.3B 的峰值降到約 $12B，主因是積分激勵枯竭（[The Defiant](https://thedefiant.io/news/defi/ethereum-liquid-restaking-sector-slumps-as-incentives-dry-up)）。Karak 在 2026-12-07 只剩約 $3.63M（[DefiLlama](https://defillama.com/protocol/karak-protocol?denomination=USD)）。2026 年 KelpDAO 遭攻擊後，DeFi TVL 下滑約 14%（[The Block, 2026-05-26](https://www.theblock.co/news/defi/2026-05-26-defi-tvl-slides-14-since-kelpdao-exploit-as-risk-appetite-retreats-402641)）。有來源稱 EigenLayer 在 2026-03 達到 $19B，但無法核實，存疑。框架性的警告仍是 Vitalik 2023 年那篇：如果外部協議失敗時期待 Ethereum 用社會共識硬分叉來救，就是在「overload」共識（[Don't overload Ethereum's consensus, 2023-05-21](https://vitalik.eth.limo/general/2023/05/21/dont_overload.html)）。restaking 的 TVL 一碰到真實罰沒就大量撤出，可見其中多數是投機資金。AVS 自身的收入能不能撐起安全預算，仍是沒有答案的問題。

### 共享排序器失敗，L2 仍是單一 sequencer

Celestia 生態的共享排序器 **Astria 在 2025-12-02 停機**，累計募資 $18M，運作約一年，原因是採用不足（[The Block, 2025-12-02](https://www.theblock.co/news/ecosystems/2025-12-02-celestia-based-astria-network-sunsets-sequencer-network-after-raising-18-million-381138)）。失敗的機制根源很清楚：排序費加 MEV 是 L2 的主要營收，L2 團隊沒有動機把排序權外包。L2BEAT 的 Stages 框架中，Arbitrum One、OP Mainnet、Base 都在 **Stage 1**，有 permissionless fraud proof，但**都是單一中心化 sequencer**（[The Block, 2025-12-23](https://www.theblock.co/news/ecosystems/2025-12-23-2026-layer-2-outlook-383329)；[L2BEAT stages](https://l2beat.com/stages)）。替代路線是 based rollup：由 L1 proposer 排序，Taiko 是主要實作（[ethresear.ch, 2023](https://ethresear.ch/t/based-rollups-superpowers-from-l1-sequencing/15016)），再加上 preconfirmation。研究時沒有確認是否已有主要的通用 L2 達到 Stage 2。

### 數據可用性：容量遠大於用量

Ethereum 的路線是：Dencun（2024-03-13）引入 blob，Pectra 把 blob 參數提高到 target 6 / max 9，**Fusaka（2025-12-03）上線 PeerDAS**。PeerDAS 讓每個節點只存約 1/8 的 blob 資料，任何 50% 的資料都能重建完整內容（[EF blog, 2025-11-06](https://blog.ethereum.org/2025/11/06/fusaka-mainnet-announcement)）。之後透過 BPO fork 逐步調參數：2025-12-09 到 10/15，2026-01-07 到 14/21。較早的排程草案列的是 BPO1 9/14，與此不一致，本報告以 EF 官方公告為準。BPO 的意義是把 blob 擴容從「需要大硬分叉」變成「調參數」，這削弱了外部 DA 的成本優勢。

外部 DA 方面，**Celestia** 用 DAS、2D Reed-Solomon 編碼和 Namespaced Merkle Tree。Matcha 升級（約 2025-11）把區塊上限提高到 128MB，TIA 通膨降到約 2.5%（[Celestia blog](https://blog.celestia.org/matcha/)）。**EigenDA V2** 在 2025-07-30 上主網，宣稱 100 MB/s，但 L2BEAT 顯示過去一日的實際平均只有約 0.02 MiB/s（[EigenCloud](https://blog.eigencloud.xyz/introducing-eigenda-v2-on-mainnet-at-100-mb-s)；[L2BEAT](https://l2beat.com/data-availability/projects/eigenda/eigenda-v2)）。EigenDA 沒有 DAS，依賴 operator 簽名，所以 L2BEAT 把它的安全假設評為弱於 Ethereum 和 Celestia。Avail 主網為 4MB/區塊（[BlockEden，二手來源](https://blockeden.xyz/blog/2026/02/24/modular-blockchain-wars-data-availability/)）。**容量遠大於用量，DA 費用因此趨近零**，DA 代幣只能靠降通膨撐住價值，這是 DA 層尚未解決的機制設計問題。

## 設計方法論：先寫威脅模型，再選協議家族

### 七步設計流程與每步的取捨

設計一個新的共識協議，可以按七個步驟依序決定，前一步的選擇會約束後一步。**第一步是威脅模型**：容錯比例要 f < n/3（BFT、部分同步）還是 f < n/2（同步、最長鏈）；是否考慮 adaptive adversary、long-range attack、賄賂和 MEV。**第二步是同步性假設**：同步、部分同步，還是非同步（要靠隨機化繞過 FLP，例如 HoneyBadger）。同時要決定網路分割時保 safety 還是保 liveness。**第三步是參與者與委員會**：全體投票加 BLS 聚合，或用 VRF 抽樣委員會（如 Algorand），還有 EIP-7251 這類壓縮驗證者數量的手段。**第四步是 leader 輪替**：可預測的 leader 容易被 DoS，對策是 secret leader election（SSLE/Whisk）。**第五步是 finality**：即時、機率性，或疊加 gadget。**第六步是激勵**：獎勵曲線、slashing 的可歸責性、MEV 處理。**第七步是網路與資料傳播**：gossipsub 或樹狀 erasure coding（Turbine/Rotor），以及 DA 抽樣。最常見的錯誤是先選協議家族，再回頭補威脅模型。核心的取捨有兩組：網路分割時保什麼；驗證者數量、finality 延遲和頻寬三者怎麼平衡。Ethereum 的雙層設計和 Solana Alpenglow 是這組取捨的兩個極端。

### 形式化驗證與模擬：證明抽象協議，測試實際實作

業界常用的組合分四層。**模型檢查與定理證明**：Runtime Verification 和 EF 在 Coq 中證明了 Gasper 的 accountable safety、plausible liveness 和 slashable bound（[Runtime Verification](https://runtimeverification.com/blog/formally-verifying-finality-in-gasper-the-core-of-the-beacon-chain)）。Galois 用 Ivy 驗證 Tendermint（[Galois](https://www.galois.com/articles/formally-verifying-the-tendermint-blockchain-protocol)），Informal Systems 用 **TLA+／Apalache** 檢查 fork accountability。2025 年的技術報告指出 TLC 難以處理共識演算法，改用符號模型檢查器 Apalache 對 3SF 建模（[arXiv 2501.07958](https://arxiv.org/pdf/2501.07958)）。**可執行規格**：Ethereum 的 consensus-specs 用 Python 撰寫，產生共用測試向量（[consensus-specs](https://github.com/ethereum/consensus-specs)）。**經濟模擬**：**cadCAD** 是 BlockScience 的開源 Python 框架，可以做 agent-based 到 system dynamics 的模擬；CADLabs 用 radCAD 建了 Ethereum 驗證者經濟模型，beaconrunner 則把 consensus spec 直接跑在 cadCAD 裡（[CADLabs](https://github.com/CADLabs/ethereum-economic-model/blob/main/)；[beaconrunner](https://ethereum.github.io/beaconrunner/notebooks/beaconrunner/br.html)）。**網路模擬與混沌測試**：Shadow、Kurtosis/attacknet，以及 Jepsen 對 Tendermint 的分割測試（[Jepsen](https://jepsen.io/analyses/tendermint-0-10-2)；未本次重新驗證）。形式化證明大多只覆蓋抽象協議，而歷次事故大多出在實作、設定和資源耗盡上。**所以 differential/fuzz testing 和多客戶端，跟證明一樣重要。**

### 事故清單：多數停機來自實作與升級，不是協議本身

**2023-05-11/12 Ethereum 主網兩度失去 finality**，第二次的參與率最低到 30.7%。原因是 Prysm 和 Teku 處理舊 attestation 時資源耗盡，Lighthouse 正常運作，事件也觸發了 inactivity leak（[Prysm postmortems](https://prysm.offchainlabs.com/docs/misc/mainnet-postmortems/)）。**2025-02-24 Holesky 事件**：Geth、Nethermind、Besu 三個執行層客戶端沒有設定正確的 deposit contract 地址，無效區塊被超多數 attest，成為 justified checkpoint。測試網直到 3 月中才恢復 finalize，開發者甚至要協調關閉 slashing protection 才能脫困（[Sigma Prime](https://sigmaprime.io/blog/pectra-holesky-incident/)；[Holesky debrief](https://ethereum-magicians.org/t/holesky-incident-debrief-february-26-2025/22998)）。教訓有兩個：**超多數客戶端的 bug 會被「最終化」**；slashing protection 反而會妨礙從錯誤分叉恢復。Solana 2021–2024 年多次停機，例如 2021-09-14 bot 洪流導致約 17 小時停機，2024-02-06 JIT cache bug 導致約 5 小時停機（[Solana report](https://solana.com/news/02-06-24-solana-mainnet-beta-outage-report)）。Sui 在 2024-11-21 停了約 2.5 小時；2026 年又有一次約 6 小時的停機，Sui 把三次主網停機都歸因於升級 bug，其中包括一個已知帶有停機風險的修復（[The Block](https://www.theblock.co/post/403124/sui-traces-three-mainnet-halts-to-upgrade-bugs-including-a-fix-it-knew-carried-halt-)）。Avalanche 在 2023-03 因為準備 Cortina 升級時的錯誤，C-Chain 兩度停止（[Unchained](https://unchainedcrypto.com/avalanche-issues-fix-after-network-instability/)）。Terra 2022-05 和 BNB Chain 2022-10 則是驗證者主動協調停鏈。

這些事故有三個反覆出現的模式。第一，新功能在升級後馬上觸發停機，所以測試網的設定必須和主網同源。第二，垃圾流量導致資源耗盡，需要本地費市場和 QoS。第三，超多數客戶端的 bug 會被 finalize，所以任何一個客戶端的份額都應該低於 1/3，至少低於 2/3。在設計階段，就應該把「停鏈後如何恢復」的社會共識流程寫清楚，因為 Terra、BNB、Holesky 都是靠人工協調才恢復的。Aptos、Hedera、NEAR、Polygon 的停機事件，研究時沒有取得一手 postmortem，本報告不列入。

## 2026 年 12 月的 Web3：熊市中只有合規金融在成長

### 生態格局：流動性往 Ethereum、Base、Arbitrum 集中

2026-12-11，全球加密市值約 **$1.79T**，BTC dominance 約 52.5%（[Analytics Insight](https://www.analyticsinsight.net/price-analysis/crypto-prices-today-global-crypto-market-cap-at-us-179t-as-bitcoin-dominance-stands-at-5252)）。11 月 dominance 曾到約 58%，各來源相差 1–2 個百分點，屬二手報導。BTC 從 2025-10 約 $126k 的高點跌到 12 月初的 $41k 以下，「量子／加密演算法恐慌」讓它四天內跌了約 30%；ETH 約 $1,449（[The Company Chronicle, 2026-12-11](https://thecompanychronicle.com/story/crypto-prices-today-december-11-2026)；[ETV Bharat, 2026-12-10](https://www.etvbharat.com/en/business/why-are-investors-dumping-bitcoin-and-ethereum-key-factors-behind-2026-crypto-crash-enn26121002145)）。DefiLlama 在 2026-12-12 的 **DeFi TVL 只有 $59.2B**，其中 Ethereum $32.1B、Solana $4.0B、Tron $3.9B（[DefiLlama Chains](https://defillama.com/chains)）。L2 的 TVS 從 2026-05 約 $48B 縮到 8 月約 $30B，Base 加 Arbitrum 約佔 80%（[CryptoDaily, 2026-07，二手來源](https://cryptodaily.co.uk/2026/07/ethereum-l2-tvl-two-year-low-liquidity)）。部分縮水來自 L2BEAT 從 Arbitrum 剔除了約 $7B 被操縱的 RAIN 代幣。**穩定幣供應在 2026-11-30 為 $282.2B**（USDT $173.5B、USDC $69.3B），比 5 月約 $315B 的高點明顯回落（[Stablecoin Insider](https://stablecoininsider.org/stablecoin-supply-snapshot-2026-11-30/)）。Glassnode 指出，截至 11 月初的 30 天收縮了 $14.2B，是 2022-06 以來最快的一次（[The Block, 2026-11-11](https://www.theblock.co/news/ecosystems/2026-11-11-stablecoin-supply-drops-14-2-billion-largest-contraction-since-2022-bear-market-437907)）。

### 賽道：RWA 與預測市場逆勢成長，SocialFi 崩解，DePIN 收入仍小

**RWA**：2026-10-06，rwa.xyz 口徑的 distributed RWA 為 $38.8B，其中代幣化美債 $14.8B（[eco.com，二手轉引](https://eco.com/support/en/articles/15002235-rwa-tokens-2026-guide)）。**預測市場**：2026-11 單月總量 $147.7B，連續第三個月創紀錄；Kalshi 佔 82%（[FinanceFeeds，引 Artemis](https://financefeeds.com/prediction-markets-smash-november-volume-record/)），而 2025-11 兩大平台合計還不到 $8B（[The Block](https://www.theblock.co/post/380909/kalshi-and-polymarket-post-strongest-months-yet-with-nearly-8-billion-in-combined-november-volume)）。不過 Kalshi 是受 CFTC 監管的 DCM，不在鏈上，這部分成長不應全部算成 Web3。**現貨 BTC ETF** 在 2026-11 淨流出 $6.20B，是史上最大單月（Farside 口徑；[Daily Crypto Briefs](https://dailycryptobriefs.com/news/bitcoin-etf-record-outflows-november-2026/)）。SoSoValue 口徑則是 $4.71B，數據衝突。**DePIN**：據 Messari，2025 全年全行業的鏈上收入只有約 $72M（[BlockEden 轉引，二手來源](https://blockeden.xyz/blog/2026/03/21/depin-march-2026-reality-check-650-projects-19b-market-cap-revenue/)）；Helium 2026 Q1 的應用收入 $6.9M（[Messari](https://messari.io/report/state-of-solana-q1-2026)）。**SocialFi** 細節見下一節。**去中心化身份**真正落地的是政府主導的 EUDI Wallet，法定期限是 2026-12-24，但德國要到 2027-01-02 才上線，多國會延誤（[Forbes, 2026-08-05](https://www.forbes.com/sites/boazsobrado/2026/08/05/you-can-fake-everything-27-nations-race-one-digital-id-deadline/)）。它用的是 W3C VC 2.0 這類標準（[W3C](https://www.w3.org/TR/vc-data-model-2.0/)），不是代幣化身份。

### 監管：美國穩定幣有法、市場結構無法；中國內地與香港一嚴一寬

**美國**：GENIUS Act 在 2025-07-18 簽署成法。OCC 於 2026-10-21 發布最終規則，**2027-01-18 生效**，要求儲備至少 5% 為即時可用工具，並禁止僅因持有就支付收益（[OCC Bulletin 2026-50](https://www.occ.gov/news-issuances/bulletins/2026/bulletin-2026-50.html)）。市場結構法 **CLARITY Act 在 2026-09-15 參議院 cloture 投票以 49–50 失敗**，新國會開議後法案失效（[Orrick, 2026-10](https://www.orrick.com/en/Insights/2026/10/The-CLARITY-Act-Stalls-in-the-Senate-Whats-Next-for-Digital-Asset-Regulation)）。SEC 和 CFTC 改用 token taxonomy 的解釋性發布，以及 innovation exemption 來填補空白；innovation exemption 是否已正式發布，各來源說法不一（[Astraea Law](https://astraea.law/insights/sec-innovation-exemption-founders-guide)）。換一屆政府，這些做法就可能被逆轉。**歐盟**：MiCA 過渡期在 2026-07-01 全面結束；2026-10-12 共有 367 家獲授權的 CASP，其中 73 家是 7-01 之後獲批（[Vantegris，二手來源](https://vantegris.com/blog/mica-casp-register-2026/)）。**香港**：HKMA 在 **2026-04-10 發出首兩張穩定幣牌照**，給 Anchorpoint Financial（渣打、HKT、Animoca 合資）和 HSBC，首輪共收到 36 份申請（[HKMA, 2026-04-10](https://www.hkma.gov.hk/eng/news-and-media/press-releases/2026/04/20260410-4/)）；後續發牌時間「沒有定論」（[LCQ6, 2026-06-10](https://www.info.gov.hk/gia/general/202606/10/P2026061000429.htm)）。**中國內地**：2026-02-06 的**銀發〔2026〕42 號**廢止了 2021 年的通知，維持虛擬貨幣禁令，並把禁令明確擴大到兩方面：未經批准在境外發行錨定人民幣的穩定幣，以及境內 RWA 代幣化（經主管部門批准、基於特定金融基礎設施的業務除外）。挖礦繼續禁止（[Library of Congress, 2026-05-21](https://www.loc.gov/item/global-legal-monitor/2026-05-21/china-cryptocurrency-ban-extended-to-stablecoins-and-rwa-tokenization)）。這份文件實際上切斷了 2025 年「內地企業經香港做 RWA」的路徑。

### 用戶與資金：最新的用戶估計仍停在 2025 年

研究時沒有找到 2026 版的 a16z State of Crypto，最新的用戶估計仍是 2025 年的**月活 4,000–7,000 萬**（[a16z crypto](https://x.com/a16zcrypto/status/1983910972646391882)）。Electric Capital 的 2025 數據（截至 9 月）是：Ethereum 活躍開發者 31,869、Solana 17,708、Bitcoin 11,036（[Cointelegraph](https://cointelegraph.com/news/ethereum-attracted-16k-new-developers-9-months)）。Galaxy 的數據顯示，2026 Q3 VC 融資 $4.52B、296 筆，季減 20%；前三季累計 $14.54B（[Crypto Briefing](https://cryptobriefing.com/crypto-vc-investment-q3-2026-galaxy/)）。資金集中在後期輪和基礎設施，早期輪和新基金的募資幾乎枯竭。安全事件方面，2026 年的數字多是二手：CertiK 稱 H1 損失約 $1.32B；北韓相關攻擊到 10 月已超過 $1B，其中包括 9 月 Bitget 約 $387.5M（[CoinLaw，二手來源，未見 Chainalysis 原文](https://coinlaw.io/crypto-exchange-hacks-and-security-statistics/)）。

## 內容與創作者經濟：共識觀測不到播放量，PoW 只能讓刷量變貴

### 旗艦項目的結局：代幣投機收入一退就崩

截至 2026-12，Web3 社交和創作者經濟的旗艦項目大多已經收縮、易主或轉型。**Farcaster** 在 2026-01-21 被 Neynar 收購（[The Block](https://www.theblock.co/news/deals/2026-01-21-haun-backed-neynar-acquires-farcaster-after-founders-pivot-to-wallet-app-386549)）；Merkle 累計募資約 $180M，承諾全額退還投資人。Farcaster 加 Clanker 的收入從 2026 Q1 約 $27.88M 跌到 Q3（不完整）約 $246K，大部分來自 Clanker 的發幣費用。2026-08-17 Neynar 宣布再找新營運方（[crypto.news, 2026-08-18](https://crypto.news/farcaster-seeks-new-operator-seven-months-after-sale/)），另有報導稱 10-15 起由 Balaji 的 Network School 接手（[HTX News，二手來源](https://www.htx.com/news/farcaster-changes-hands-again-the-hottest-potato-in-the-dece-mB3Lp4Hs/)）。**Lens** 在 2026-01-20 由 Aave 團隊交給 Mask Network（[The Block](https://www.theblock.co/amp/post/386293/mask-network-takes-over-lens-protocol-with-goal-to-build-products-people-actually-use)），Mask 的 CEO 承認多數用戶不想在 Lens Chain 上管理資產（[blockchain.news](https://blockchain.news/news/lens-protocol-roadmap-mask-network-stewardship-2026)）。**Zora** 的季度收入從 2025 Q3 約 $5.64M 跌到 2026 Q2 約 $106.5K，跌幅超過 98%（[RootData](https://www.rootdata.com/projects/detail/zora?k=MjQ3OA%3D%3D)）；Zora Coins 的月度 DEX 交易量從 5 月約 $58.7K 跌到 11 月約 $1.9K（[DeFiLlama](https://defillama.com/protocol/zora-coins)）。Base 在 2026-02 停掉 Creator Rewards，Jesse Pollak 承認鏈上社交這個押注失敗（[BeInCrypto](https://beincrypto.com/jesse-pollak-base-zora-social-bet/)）。Zora 之後轉往 Solana 做 attention markets，本質上更接近預測市場（[The Block](https://www.theblock.co/post/390249/zora-launches-attention-markets-solana)）。**friend.tech** 在 2024-09 把合約控制權轉到 null address，結束前 30 天收入只有 $21（[CryptoSlate, 2024](https://cryptoslate.com/generating-only-21-in-revenue-in-30-days-friendtech-relinquishes-control-of-contracts/)）。**LBRY** 的代幣銷售被法院認定為未註冊證券，2023 年停止營運（[Bloomberg Law, 2023](https://news.bloomberglaw.com/litigation/lbry-loses-crypto-token-fight-with-sec-but-vows-it-wont-appeal)）。

還在運作的項目主要是兩類。一類賣有法幣需求的基礎設施：**Livepeer** 2026 Q1 需求端費用 $257.3K，創歷史新高，其中約 60% 來自 AI；處理分鐘數季增 71.9%（[Livepeer / Messari Q1 2026](https://livepeer.org/blog/q1-2026-messari-state-of-livepeer)）。但年化只有約 $1M 量級，規模仍然很小。**Theta** 轉向 EdgeCloud GPU，研究時找不到收入數字（[Gate News](https://www.gate.com/news/detail/18516256)）；它的「Proof of Engagement」也找不到官方機制說明。另一類是本來就有大量非加密用戶、把代幣當成附加功能的產品：**Brave** 截至 2026-05-31 有 MAU 1.176 億（[Brave Transparency](https://brave.com/transparency)），但它的「注意力」是在客戶端本地計算的，不是由共識驗證。

### 歸屬驗證與切片分潤：機制已經完整，收入卻沒有流進來

**Story Protocol** 用 PIL 授權條款和 Royalty Module 表達「原作 → 切片 → 二次切片」的多層分潤。LAP 讓整條衍生鏈的所有下游都要分潤給上游；LRP 只對直接衍生生效（[Story Docs: LRP](https://docs.story.foundation/concepts/royalty-module/liquid-relative-percentage.md)；[Proof-of-Creativity](https://learn.story.foundation/proof-of-creativity-protocol)）。機制本身很完整，但 2026 年鏈上日收入不到 $100，團隊也把首次大額解鎖延到 2026-08-13（[Yahoo Finance](https://finance.yahoo.com/news/story-delays-ip-token-supply-044345315.html)），2026-06 又轉向 AI 訓練資料授權（[BeInCrypto](https://beincrypto.com/story-protocol-ai-token-interview-andrea-muttoni)）。瓶頸不在合約：原作者幾乎都不在鏈上登記；收入發生在 YouTube 和 TikTok，不會自動流進鏈上的 Royalty Vault；鏈上登記也沒有法律強制力（[Mirror 評論](https://mirror.xyz/100y.eth/t8UeIYSfrivqzQTV6ZMPYA9_3v-kgQCz97kaPBP2VSQ)）。真正有規模、在付錢的切片市場是中心化的 **Content Rewards**（源自 Whop），由品牌按 CPM 付錢給切片手（[Content Rewards](https://contentrewards.com/about)）。它買的是曝光，不是授權，和 Story 的模型方向相反。來源認證方面，非區塊鏈的 **C2PA** 採用度遠高於任何鏈上方案：Gemini 的 Content Credentials 驗證已被使用 5,000 萬次（[Google I/O 2026](https://blog.google/innovation-and-ai/products/making-it-easier-to-understand-how-content-was-created-and-edited/)），TikTok 在 2026-07 加入 C2PA Steering Committee（[C2PA](https://c2pa.org/c2pa-welcomes-tiktok-to-steering-committee/)）。

### Proof-of-View：真正能做的是 zkTLS 搬運，不是共識觀測

「去中心化播放量」卡在 oracle problem 上：播放發生在平台的伺服器上，鏈上節點看不到，**沒有任何項目讓多個獨立節點去觀測同一次播放**。2025–2026 年實際落地的是 **zkTLS**。Reclaim Protocol 可以從 studio.youtube.com 的有效登入會話產生 ZK 證明，揭露過去 28 天的播放數、觀看時長等數據（[Reclaim provider](https://dev.reclaimprotocol.org/provider/details/25bf063d-dd7e-4fa8-850d-334937b88e99)）。團隊 2026 年在 IACR 發表的論文，把協議形式化為「deployment-aligned trust model」下的方案（[ePrint 2026/2187](https://eprint.iacr.org/2026/2187)）。ClipStake 按「每 1,000 次經驗證的播放」付款；Reclaim 部落格標題稱已驗證超過 4 億次播放，但原文研究時是 404，數字無法核實（[Reclaim Blog](https://blog.reclaimprotocol.org/posts/clipstake)）。DASHH 只在 Solana Devnet 上測試。

所以「Proof-of-View」實際上是「Proof-of-Platform-Dashboard」：zkTLS 能證明**數據確實來自平台、沒被篡改**，卻**證明不了播放者是真人**。信任根只是從平台換成了「平台的 TLS 憑證加 attestor」。連中心化的 Content Rewards 都承認，bot score 加人工審核加 30 天追蹤期，只能「降低」而不能「杜絕」為假播放付錢（[Content Rewards: Clipping View Fraud](https://contentrewards.com/articles/clipping-view-fraud.md)）。YouTube 事後扣除無效播放後，鏈上已經結算的款項不會自動追回，所以必須設計延遲結算。Steem/Hive 的 Proof-of-Brain 用質押加權投票決定內容獎勵，長期被指控有 vote-buying 問題，但指控多半來自競爭鏈陣營，屬偏頗來源（[publish0x](https://www.publish0x.com/the-dark-side-of-hive/exposing-the-buildawhale-scam-farm-on-hive-a-forensic-deep-d-xjyjnez)）。

### 呼應 PoW：Anubis 證明它能讓刷量變貴，也證明它的上限

回到第二節。proof of work 區塊鏈的工作量證明之所以能做 Sybil resistance，前提是「投票權」的價值和算力成本掛鉤。到了內容層，PoW 只剩下 Hashcash 的原始功能，也就是讓每一次請求都有成本。2025 年起，**Anubis**（Techaro / Xe Iaso）用瀏覽器端的 SHA-256 PoW 擋 AI 爬蟲，GNOME、FFmpeg 等開源基礎設施廣泛採用。瀏覽器只要幾毫秒到幾秒就能解完，但對需要發出數以萬計請求的爬蟲來說成本很高（[Xe Iaso, 2025](https://xeiaso.net/blog/2025/anubis/)；[The Register, 2025-07-09](https://www.theregister.com/2025/07/09/anubis_fighting_the_llm_hordes/)）。它的局限同樣清楚：會擋掉停用 JavaScript 的使用者，LWN 因此不部署（[LWN](https://lwn.net/SubscriberLink/1028558/6640bdca9c856920/)）；攻擊方用原生程式碼或 GPU 解題比瀏覽器 JS 便宜得多；UA 不含「Mozilla」的爬蟲可以直接繞過。Laurie 與 Clayton 早在 2004 年就算過，要讓垃圾郵件不划算，PoW 的難度會高到正常使用者也無法接受，何況殭屍網路的算力幾乎免費（[Proof-of-Work Proves Not to Work, WEIS 2004](https://www.cl.cam.ac.uk/~rnc1/proofwork.pdf)，未本次重新驗證）。

用來防刷播放量時，判斷很直接。PoW 能把每次播放的邊際成本從接近零拉到幾毫秒到幾秒的 CPU 時間，對「單價極低、靠量取勝」的農場式刷量確實有抑制作用。但如果一次假播放能換到的廣告分成、榜單排名或帶貨轉化，高於用 GPU 或雲端算出一個 PoW 的成本（通常不到 $0.001），PoW 就擋不住。而且 **PoW 是 rate limiting，不是 personhood**。研究時沒有找到 Anubis 阻擋率的獨立量化研究，也沒有找到任何內容平台以 PoW 作為主要反刷量機制的公開案例。可行的做法是把它當成多層防禦中的一層：依風險分數動態調整難度；把 PoW token 綁定內容 ID、時間戳和 session，防止重放和預先計算；再結合 Privacy Pass / App Attest 這類裝置證明、伺服器端去重，以及延遲結算。以上設計建議是研究者的推論，不是已驗證的生產方案。

## Conclusion

pollux，這份研究最值得帶走的觀察是：**共識機制的進展與 Web3 的商業成敗已經脫鉤**。2026 年的共識工程達成了 1990 年代 BFT 文獻只能想像的事：數十萬個驗證者也能拿到 accountable finality，亞秒級 BFT 跑在真實的主網上。但這些能力換到的需求，集中在美元上鏈、證券代幣化和事件合約上，正好是最需要法律強制力、最不需要「去信任」的領域。反過來，最需要「去信任」的內容與注意力市場，卡在共識根本觸及不到的地方：鏈下世界發生了什麼。共識能保證帳本不可竄改，卻保證不了寫進帳本的東西是真的。所以內容領域可行的架構是「平台數據 → zkTLS → 延遲結算 → 鏈上 split」，它的價值在結算透明、可以跨平台組合，不在去信任化。任何把播放量直接連到代幣發行的設計，都會重演 Proof-of-Brain 和 creator coins 的套利問題。

PoW 的處境是這個脫鉤最清楚的例子。在幣層，它的安全預算愈來愈依賴幣價，算力的邊際買家正變成 AI 資料中心。在網頁層，它回到了 Hashcash 的原點，成為 AI 時代的反爬蟲和反濫用工具。往後看，判斷一個 Web3 設計，可以先問三個問題：它的安全預算來自協議外的哪種真實收入；它在網路分割或升級出 bug 時，靠什麼恢復；它宣稱「去信任」的部分，是不是真的在鏈上發生。三個問題答不清楚的設計，2026 年已經給出了結局。
