import { useEffect } from 'react';
import { Header, Footer } from '../components';
import { PixelOfficeDemo } from '../components/ai-office/PixelOfficeDemo';
import { Link } from '../lib/Link';
import { applyDocumentMeta } from '../lib/documentMeta';

export function AiOfficePage() {
  useEffect(() => {
    applyDocumentMeta('/ai-office');
  }, []);

  return (
    <div className="min-h-screen bg-slate-50">
      <Header variant="page" />
      <main className="pt-20 pb-16">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            <nav className="mb-6 text-sm text-gray-600">
              <Link to="/" className="text-blue-600 hover:text-blue-700">
                首頁
              </Link>
              <span className="mx-2">/</span>
              <span className="text-gray-900">Teddy&apos;s AI Company · Pixel Office</span>
            </nav>

            <header className="mb-8">
              <p className="text-sm font-semibold tracking-wide text-blue-700 mb-2">
                CASE STUDY · 公開示範
              </p>
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-3">
                Teddy&apos;s AI Company — Pixel Office
              </h1>
              <p className="text-lg text-gray-700 max-w-3xl">
                以像素風辦公室儀表板，把多個 AI 代理人編成「公司部門」的治理與狀態可視化。
                下方示範使用完全虛構的客戶與任務；真實系統為私人環境。
              </p>
            </header>

            <section className="mb-12" aria-label="互動示範">
              <PixelOfficeDemo />
            </section>

            <section className="max-w-3xl space-y-8 text-gray-800">
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-3">這是什麼</h2>
                <p className="leading-relaxed">
                  Teddy 編排多個 AI 代理人，各自扮演董事長室、總經理室、研發、資安、行銷、業務、財務、數據成長等部門。
                  共用辦公室以共享雲端資料夾（shared cloud folder）作為協作中樞；任務卡、任務看板與像素儀表板同步顯示狀態。
                  老闆透過公文匣／核准佇列做最終決策。
                </p>
              </div>

              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-3">治理規則</h2>
                <ul className="list-disc pl-5 space-y-2 leading-relaxed">
                  <li>
                    每份交付物必須由<strong>不同</strong>的 AI 跨模型複審；自審不算通過，複審後才進入老闆公文匣。
                  </li>
                  <li>老闆只在核准佇列做批准或退回；狀態回寫到任務卡、看板與儀表板。</li>
                  <li>
                    代理人踩到的坑會被記錄：哪個代理人、問題、修正方式與預防措施，方便之後複用。
                  </li>
                  <li>
                    硬性護欄：未經明確核准不得部署、不得對外發訊息、不得 merge；未定價格一律標為
                    TBD。
                  </li>
                </ul>
              </div>

              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-3">儀表板效能與版面</h2>
                <p className="leading-relaxed mb-3">
                  真實儀表板曾做過效能與平板版面修正。下列數字來自
                  <strong>手機 modal 捲動情境（每 2 秒取樣）</strong>
                  的量測，不是整站／整儀表板的綜合分數：
                </p>
                <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white">
                  <table className="min-w-full text-sm">
                    <caption className="text-left px-4 py-2 text-gray-600 bg-gray-50">
                      手機 modal 捲動情境（每 2 秒取樣）
                    </caption>
                    <thead className="bg-gray-50 text-left">
                      <tr>
                        <th className="px-4 py-2 font-semibold">指標</th>
                        <th className="px-4 py-2 font-semibold">優化前</th>
                        <th className="px-4 py-2 font-semibold">優化後</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-t">
                        <td className="px-4 py-2">Smooth frames / 2s</td>
                        <td className="px-4 py-2">25</td>
                        <td className="px-4 py-2">59</td>
                      </tr>
                      <tr className="border-t">
                        <td className="px-4 py-2">Janky frames / 2s</td>
                        <td className="px-4 py-2">26</td>
                        <td className="px-4 py-2">0</td>
                      </tr>
                      <tr className="border-t">
                        <td className="px-4 py-2">Background redraws / s</td>
                        <td className="px-4 py-2">12.8</td>
                        <td className="px-4 py-2">0.9</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <p className="leading-relaxed mt-3 text-gray-700">
                  另外修正平板寬度下氣泡與名牌重疊的問題（本頁公開示範亦維持各寬度無重疊）。示範以 CSS{' '}
                  <code className="text-sm bg-gray-100 px-1 rounded">transform</code> /{' '}
                  <code className="text-sm bg-gray-100 px-1 rounded">opacity</code>{' '}
                  動畫，並在分頁隱藏或{' '}
                  <code className="text-sm bg-gray-100 px-1 rounded">prefers-reduced-motion</code>{' '}
                  時暫停。
                </p>
              </div>

              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-3">為什麼這樣設計</h2>
                <p className="leading-relaxed">
                  Teddy 約有十年營運與商業管理經驗（餐飲、客服、品管、廠長、董事長特助）。
                  組織分工、跨單位複審、核准閘門與坑洞紀錄，來自現場營運的治理習慣，而不是「多開幾個聊天視窗」。
                </p>
              </div>

              <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-amber-950">
                <p className="font-semibold mb-1">關於本示範</p>
                <p className="text-sm leading-relaxed">
                  客戶名稱（例如 Demo Skincare Co.）、任務與對話皆為虛構。真實 AI
                  公司系統與畫面為私人資產，未提交私有截圖或任何可識別的營運資料。
                </p>
              </div>

              <div className="pt-2">
                <Link
                  to="/#projects"
                  className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium"
                >
                  ← 回到作品列表
                </Link>
              </div>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
