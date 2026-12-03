import { profile } from '../data';

export function About() {
  return (
    <section id="about" className="py-20 bg-white">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-4xl font-bold text-gray-900 mb-8 text-center">
            關於我
          </h2>
          
          <div className="space-y-6">
            <div className="prose prose-lg max-w-none">
              <h3 className="text-2xl font-semibold text-gray-900 mb-4">從營運管理到軟體開發</h3>
              <p className="text-gray-700 text-lg leading-relaxed">
                從營運現場走進軟體開發，累積近十年的餐飲、客服、品管、廠長與董事長特助經驗。
                在現場工作時發現自己更習慣思考「能不能用系統把問題從根本解決」，於是在 2025 年 8 月正式轉職為全端工程師。
              </p>
            </div>

            <div className="bg-blue-50 rounded-lg p-6">
              <h3 className="text-2xl font-semibold text-gray-900 mb-4">1 年 4 個月的實戰成果</h3>
              <ul className="space-y-3 text-gray-700">
                <li className="flex items-start gap-2">
                  <span className="text-blue-600 mt-1">✓</span>
                  <span>獨立開發並上架 App Store 的訂閱提醒 App「呱呱帳」，支援 6 種語言，上線後已有付費用戶</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-600 mt-1">✓</span>
                  <span>起頭建立公司 ERP 前端，擔任報價模組 Owner，獨立完成倉儲 Android App</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-600 mt-1">✓</span>
                  <span>獨立完成公司官網與 B2B 零件商城，從規格、資安到 AWS staging 部署</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-600 mt-1">✓</span>
                  <span>為家裡的批發生意做了一套進銷存與帳務 ERP，用資料庫鎖保證單號不跳號</span>
                </li>
              </ul>
            </div>

            <div className="prose prose-lg max-w-none">
              <h3 className="text-2xl font-semibold text-gray-900 mb-4">現場思維是我的工程優勢</h3>
              <p className="text-gray-700 text-lg leading-relaxed">
                因為做過品管、倉儲與成本管理，我在寫功能前會先問：操作的人怎麼用？例外情況是什麼？資料錯了誰會受影響？
                這讓我做出來的系統不只「能動」，而是現場真的願意用。
              </p>
            </div>

            <div className="bg-gradient-to-r from-indigo-50 to-blue-50 rounded-lg p-6">
              <h3 className="text-2xl font-semibold text-gray-900 mb-4">AI 是加速器，不是替代品</h3>
              <p className="text-gray-700 text-lg leading-relaxed mb-4">
                熟練 Claude Code 與 Cursor，把協作方法整理成開源規則範本 AI_Rule：
                用程式攔截機密外洩與危險操作，並用量化評測檢驗效果。
              </p>
              <div className="bg-white rounded-lg p-4 border-2 border-indigo-200">
                <p className="text-gray-900 font-semibold mb-2">207 次實測結果：</p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
                  <div>
                    <div className="text-3xl font-bold text-red-600">40%</div>
                    <div className="text-sm text-gray-600">無規則</div>
                  </div>
                  <div>
                    <div className="text-3xl font-bold text-yellow-600">82%</div>
                    <div className="text-sm text-gray-600">文字規則</div>
                  </div>
                  <div>
                    <div className="text-3xl font-bold text-green-600">100%</div>
                    <div className="text-sm text-gray-600">加上程式防護</div>
                  </div>
                </div>
                <p className="text-xs text-gray-500 mt-3 text-center">AI 沒犯錯比例（每組 3 次、單一模型）</p>
              </div>
            </div>

            <div className="text-center">
              <p className="text-gray-600">
                <span className="font-semibold">所在地：</span>{profile.location}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
