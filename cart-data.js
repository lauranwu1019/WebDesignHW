'use strict';
const products = [
  {id:"rice",category:"grain",name:"香米",detail:"1 kg｜日常煮飯",price:140,label:"日常好米",art:"rice"},
  {id:"brown",category:"grain",name:"全粒糙米",detail:"1 kg｜保留米糠層",price:180,label:"米穀雜糧",art:"brown"},
  {id:"sweet",category:"grain",name:"紫心地瓜",detail:"600 g｜適合蒸烤",price:125,label:"鮮採根莖",art:"sweet"},
  {id:"guava",category:"fresh",name:"紅心芭樂",detail:"四入｜常溫水果",price:220,label:"鮮果",art:"guava"},
  {id:"citrus",category:"fresh",name:"鮮採蜜柑",detail:"六入｜柑橘果香",price:240,label:"鮮果",art:"citrus"},
  {id:"dragon",category:"fresh",name:"白肉火龍果",detail:"三入｜清甜果肉",price:230,label:"鮮果",art:"dragon"},
  {id:"tea",category:"tea",name:"紅茶茶包",detail:"20 入｜熱泡或冷泡",price:200,label:"茶飲",art:"tea"},
  {id:"oolong",category:"tea",name:"清香烏龍",detail:"75 g｜散裝茶葉",price:320,label:"茶飲",art:"oolong"},
  {id:"honey",category:"tea",name:"龍眼花蜜",detail:"300 g｜沖泡或搭配吐司",price:360,label:"蜂蜜",art:"honey"},
  {id:"shiitake",category:"pantry",name:"乾燥香菇",detail:"100 g｜泡發後料理",price:270,label:"乾貨",art:"shiitake"},
  {id:"sesame",category:"pantry",name:"黑芝麻油",detail:"250 mL｜料理調味",price:290,label:"調味",art:"sesame"},
  {id:"plum",category:"pantry",name:"紫蘇梅果醬",detail:"220 g｜搭配麵包與優格",price:210,label:"果醬",art:"plum"},
  {id:"fruit",category:"snack",name:"鳳梨果乾",detail:"150 g｜果香點心",price:180,label:"果乾",art:"fruit"},
  {id:"snack",category:"snack",name:"香脆米餅",detail:"100 g｜海苔口味",price:109,label:"米食點心",art:"snack"},
  {id:"peanut",category:"snack",name:"花生脆糖",detail:"160 g｜含花生",price:155,label:"點心",art:"peanut"},
  {id:"gift",category:"gift",name:"茶蜜果醬禮盒",detail:"烏龍茶、蜂蜜與果醬｜三入組",price:650,label:"伴手禮",art:"gift"}
];

const cartKey = 'quality-farm-cart';
const knownProductIds = new Set(products.map(product => product.id));

function readCart() {
  try {
    const entries = JSON.parse(sessionStorage.getItem(cartKey) || '[]');
    if (!Array.isArray(entries)) return new Map();
    return new Map(entries.filter(entry => Array.isArray(entry) &&
      knownProductIds.has(entry[0]) && Number.isSafeInteger(entry[1]) && entry[1] > 0));
  } catch {
    return new Map();
  }
}

function saveCart(cart) {
  try {
    sessionStorage.setItem(cartKey, JSON.stringify([...cart]));
    return true;
  } catch {
    return false;
  }
}
