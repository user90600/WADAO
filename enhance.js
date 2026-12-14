import { collection, addDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";
import { db } from "./firebase.js";

const $ = (s, r=document) => r.querySelector(s);

function addMeta(name, content, attr="name") {
  if (document.querySelector(`meta[${attr}="${name}"]`)) return;
  const m = document.createElement("meta");
  m.setAttribute(attr, name);
  m.content = content;
  document.head.appendChild(m);
}
addMeta("description", "WADAO 每期只挖一件值得買的商品，預購達標後統一採購，越早加入價格越低。");
addMeta("og:title", "WADAO｜今天挖到什麼？", "property");
addMeta("og:description", "一期一件，一起預購。達標採購，未達標依公告退款。", "property");
addMeta("og:type", "website", "property");

const priceCard = $(".price-card");
if (priceCard && !$(".trust-bar")) {
  const bar = document.createElement("div");
  bar.className = "trust-bar";
  bar.innerHTML = "<span>預購制</span><span>達標後統一採購</span><span>價格下單即鎖定</span><span>未達標依公告退款</span>";
  priceCard.after(bar);
}

const progressCard = $("#progressNumber")?.closest(".content-card");
if (progressCard && !$(".deadline-note")) {
  const note = document.createElement("p");
  note.className = "deadline-note";
  note.id = "deadlineNote";
  note.textContent = "開團截止日期與預估出貨時間，將於正式開團頁公告；本團不承諾特定節日前到貨。";
  progressCard.appendChild(note);
}

function section(map, title, body) {
  const s = document.createElement("section");
  s.className = "content-card wadao-plus";
  s.innerHTML = `<div class="section-title-row"><div><span class="map-number">${map}</span><h2>${title}</h2></div></div>${body}`;
  return s;
}

const finalSection = $(".final-section");
if (finalSection && !$(".wadao-plus")) {
  const how = section("MAP 07", "WADAO 怎麼挖？", `<div class="plus-grid">
    <article class="plus-item"><strong>01 發現</strong><p>我們先找商品、比價格、看規格，不把雜貨丟到你面前。</p></article>
    <article class="plus-item"><strong>02 開挖</strong><p>每期只開一件，價格分三段，越早加入越便宜。</p></article>
    <article class="plus-item"><strong>03 達標</strong><p>達到目標數量後統一採購，檢查完成再依序出貨。</p></article>
    <article class="plus-item"><strong>04 未達標</strong><p>若未達目標，依開團公告取消訂單並退款，不讓你空等。</p></article>
  </div>`);
  const why = section("MAP 08", "為什麼跟 WADAO 一起挖？", `<div class="plus-grid">
    <article class="plus-item"><strong>一期一件</strong><p>不亂上架，每件都先查規格、成本與適合季節。</p></article>
    <article class="plus-item"><strong>價格透明</strong><p>三段價格與名額寫清楚，下單當下價格鎖定。</p></article>
    <article class="plus-item"><strong>先確認再採購</strong><p>達標才統一進貨，減少囤貨浪費，也把成本壓下來。</p></article>
    <article class="plus-item"><strong>進度看得見</strong><p>開團進度公開更新，差幾件成團一目了然。</p></article>
  </div>`);
  const share = section("MAP 09", "跟朋友一起挖", `<p class="wish-status">差幾件就達標？把這團分享給也需要的人，一起把價格挖下來。</p>
    <div class="plus-actions">
      <button type="button" id="shareWadao">分享這團</button>
      <button type="button" id="copyWadao" class="secondary">複製連結</button>
    </div><p class="wish-status" id="shareStatus"></p>`);
  const wish = section("MAP 10", "下一團想挖什麼？", `<p class="wish-status">告訴我們你想買、卻一直嫌貴的東西。WADAO 會先去找、去比，再決定要不要開挖。</p>
    <form class="wish-form" id="wishForm">
      <input id="wishProduct" maxlength="80" placeholder="想買的商品，例如：保暖手套" required>
      <input id="wishPrice" maxlength="30" placeholder="希望價格，例如：NT$399 以內">
      <textarea id="wishNote" maxlength="300" placeholder="補充說明（選填）"></textarea>
      <button type="submit">送出許願</button>
      <p class="wish-status" id="wishStatus"></p>
    </form>`);
  const footer = document.createElement("footer");
  footer.className = "site-footer";
  footer.innerHTML = `<strong>WADAO.</strong><p>今天挖到什麼？<br>一期一件，一起預購。達標採購，未達標依公告退款。</p><p>聯絡方式、退換規則與賣家資訊，將於正式開團頁公告。</p>`;
  finalSection.before(how, why, share, wish);
  finalSection.after(footer);

  $("#shareWadao")?.addEventListener("click", async () => {
    const data = { title: document.title, text: "WADAO｜今天挖到什麼？一起挖寶團購", url: location.href };
    try {
      if (navigator.share) await navigator.share(data);
      else { await navigator.clipboard.writeText(location.href); $("#shareStatus").textContent = "連結已複製，可以貼給朋友了。"; }
    } catch {}
  });
  $("#copyWadao")?.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(location.href); $("#shareStatus").textContent = "連結已複製，可以貼給朋友了。"; }
    catch { $("#shareStatus").textContent = location.href; }
  });
  $("#wishForm")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const status = $("#wishStatus");
    status.textContent = "送出中...";
    try {
      await addDoc(collection(db, "wishes"), {
        product: $("#wishProduct").value.trim(),
        hopedPrice: $("#wishPrice").value.trim(),
        note: $("#wishNote").value.trim(),
        createdAt: serverTimestamp()
      });
      e.target.reset();
      status.textContent = "收到你的許願了，下一團選品會參考。";
    } catch {
      status.textContent = "目前無法送出，請稍後再試。";
    }
  });
}
