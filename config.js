/* ===== Q寶 Sweet 訂購網頁設定 =====
   改這裡就好，訂購頁和後台都會一起更新。
   價格或品項有改，「後端_GoogleSheet/Code.gs」最上面的 PRODUCTS 也要改成一樣。 */
window.QCONFIG = {
  // 貼上 Google Apps Script 部署後的網址（https://script.google.com/macros/s/…/exec）
  API_URL: 'https://script.google.com/macros/s/AKfycbx6H6Lkvo8xLEZEotiyaPfGdBUj28guQ3fU4nCYSJx-C45Ka_u7-7fJlpHyF30YCgIvwQ/exec',

  LINE_ID: '@071ovokh',
  LEAD_DAYS: 10,           // 最快幾天後可以取貨
  MAX_DAYS: 60,            // 最多可以預約到幾天後
  FREE_SHIP: 3000,         // 宅配滿額免運

  PRODUCTS: [
    { id: 'pudding',   name: '焦糖布丁',     price: 60,  img: 'assets/pudding.jpg',   desc: '濃郁蛋香，杯底藏著微苦焦糖', ship: false },
    { id: 'lemon',     name: '法式檸檬塔',   price: 80,  img: 'assets/lemon.jpg',     desc: '酸甜檸檬餡，內藏 72% 黑巧克力', ship: true },
    { id: 'blueberry', name: '藍莓生乳酪塔', price: 120, img: 'assets/blueberry.jpg', desc: '整顆新鮮藍莓，塔底是 75% 黑巧克力', ship: true },
  ],
};
