# 高品質｜農產商城演示

以 GitHub Pages 或本機 HTTP 伺服器開啟 `index.html`。從商品頁加入商品，再從購物車操作會員註冊與模擬結帳。會員欄位從空白開始，請輸入虛構資料。手機號碼須以 09 開頭、共 10 碼；帳號須為 6–20 碼英數字且包含數字；密碼至少 8 碼且包含數字。生日可直接輸入或用日期選擇器。結帳不會自動帶入會員資料。

| 功能 | HTML | CSS | JavaScript |
|---|---|---|---|
| 商品 | `index.html` | `products.css` | `products.js` |
| 會員 | `member.html` | `member.css` | `member.js` |
| 購物車＋結帳 | `checkout.html` | `checkout.css` | `checkout.js` |

`styles.css` 提供基本樣式，`product-photos.css` 定義兩張本機商品圖的裁切位置。購物車的商品編號與數量，以及會員演練的完成狀態，會暫存在目前分頁。
