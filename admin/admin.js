import {
  doc,
  getDoc,
  setDoc,
  collection,
  getDocs,
  query,
  orderBy,
  limit,
  updateDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";
import {
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js";

import {
  db,
  auth,
  ADMIN_UID,
  PRODUCT_ID
} from "../firebase.js";

// ==============================
// 小工具
// ==============================

function getElement(id) {
  return document.getElementById(id);
}


function getValue(id) {

  const element =
    getElement(id);

  if (!element) return "";

  return element.value.trim();
}


function getNumber(id) {

  const value =
    Number(getValue(id));

  return Number.isFinite(value)
    ? value
    : 0;
}


function setValue(id, value) {

  const element =
    getElement(id);

  if (!element) return;

  element.value =
    value ?? "";
}


// ==============================
// 解析：標題 | 內容
// ==============================

function parseTitleText(text) {

  if (!text.trim()) {
    return [];
  }


  return text
    .split("\n")
    .map(line => line.trim())
    .filter(Boolean)
    .map(line => {

      const separatorIndex =
        line.indexOf("|");


      if (separatorIndex === -1) {

        return {
          title: line,
          text: ""
        };

      }


      const title =
        line
          .slice(0, separatorIndex)
          .trim();


      const content =
        line
          .slice(separatorIndex + 1)
          .trim();


      return {
        title,
        text: content
      };

    });
}


// ==============================
// 解析 FAQ
// ==============================

function parseFAQ(text) {

  if (!text.trim()) {
    return [];
  }


  return text
    .split("\n")
    .map(line => line.trim())
    .filter(Boolean)
    .map(line => {

      const separatorIndex =
        line.indexOf("|");


      if (separatorIndex === -1) {

        return {
          question: line,
          answer: ""
        };

      }


      const question =
        line
          .slice(0, separatorIndex)
          .trim();


      const answer =
        line
          .slice(separatorIndex + 1)
          .trim();


      return {
        question,
        answer
      };

    });
}


// ==============================
// 陣列轉回 textarea
// ==============================

function titleTextToTextarea(items = []) {

  if (!Array.isArray(items)) {
    return "";
  }


  return items
    .map(item => {

      return `${item.title || ""} | ${item.text || ""}`;

    })
    .join("\n");
}


function faqToTextarea(items = []) {

  if (!Array.isArray(items)) {
    return "";
  }


  return items
    .map(item => {

      return `${item.question || ""} | ${item.answer || ""}`;

    })
    .join("\n");
}


// ==============================
// Firestore 商品位置
// ==============================

const productRef =
  doc(
    db,
    "products",
    PRODUCT_ID
  );


// ==============================
// 載入商品資料
// ==============================

async function loadProduct() {

  const status =
    getElement("saveStatus");


  try {

    const snapshot =
      await getDoc(productRef);


    // 第一次使用，Firestore 還沒有商品
    if (!snapshot.exists()) {

      setValue(
        "category",
        "WADAO SELECT"
      );

      setValue(
        "name",
        "冰感掛脖風扇"
      );

      setValue(
        "subtitle",
        "夏天通勤、上班、外出都能隨身吹"
      );

      setValue(
        "shortDescription",
        "輕鬆掛在脖子上，解放雙手的隨身風扇。"
      );

      setValue(
        "retailPrice",
        699
      );

      setValue(
        "target",
        20
      );

      setValue(
        "tier1Price",
        499
      );

      setValue(
        "tier1Limit",
        5
      );

      setValue(
        "tier2Price",
        549
      );

      setValue(
        "tier2Limit",
        15
      );

      setValue(
        "normalPrice",
        599
      );

      setValue(
        "preorderCount",
        0
      );


      setValue(
        "featuresText",
        `10000mAh 大容量 | 適合長時間外出使用
掛脖設計 | 不需要一直用手拿著
多段風速 | 可依照環境調整風量`
      );


      setValue(
        "specsText",
        `電池容量 | 10000mAh
顏色 | 冰川白
充電方式 | USB 充電`
      );


      setValue(
        "faqText",
        `什麼時候出貨？ | 成團後統一採購，到貨檢查完成後依序出貨。
如果沒有成團呢？ | 正式開放付款前會公布完整預購與退款規則。`
      );


      if (status) {

        status.textContent =
          "目前尚未建立商品，確認資料後按「儲存商品」。";

      }

      return;
    }


    // 已經有商品
    const data =
      snapshot.data();


    setValue(
      "category",
      data.category
    );

    setValue(
      "name",
      data.name
    );

    setValue(
      "subtitle",
      data.subtitle
    );

    setValue(
      "shortDescription",
      data.shortDescription
    );

    setValue(
      "longDescription",
      data.longDescription
    );


    setValue(
      "retailPrice",
      data.retailPrice
    );

    setValue(
      "target",
      data.target
    );

    setValue(
      "tier1Price",
      data.tier1Price
    );

    setValue(
      "tier1Limit",
      data.tier1Limit
    );

    setValue(
      "tier2Price",
      data.tier2Price
    );

    setValue(
      "tier2Limit",
      data.tier2Limit
    );

    setValue(
      "normalPrice",
      data.normalPrice
    );

    setValue(
      "preorderCount",
      data.preorderCount
    );


    setValue(
      "featuresText",
      titleTextToTextarea(
        data.features
      )
    );


    setValue(
      "specsText",
      titleTextToTextarea(
        data.specs
      )
    );


    setValue(
      "faqText",
      faqToTextarea(
        data.faq
      )
    );


    if (status) {

      status.textContent =
        "✅ 商品資料已載入";

    }

  }

  catch (error) {

    console.error(
      "載入商品失敗：",
      error
    );


    if (status) {

      status.textContent =
        `❌ 載入失敗：${error.message}`;

    }

  }
}


// ==============================
// 儲存商品
// ==============================

async function saveProduct() {

  const button =
    getElement("saveButton");

  const status =
    getElement("saveStatus");


  if (button) {

    button.disabled = true;

    button.textContent =
      "儲存中...";

  }


  if (status) {

    status.textContent =
      "正在儲存商品資料...";

  }


  try {

    const productData = {

      category:
        getValue("category"),

      name:
        getValue("name"),

      subtitle:
        getValue("subtitle"),

      shortDescription:
        getValue(
          "shortDescription"
        ),

      longDescription:
        getValue(
          "longDescription"
        ),


      retailPrice:
        getNumber("retailPrice"),

      target:
        getNumber("target"),

      tier1Price:
        getNumber("tier1Price"),

      tier1Limit:
        getNumber("tier1Limit"),

      tier2Price:
        getNumber("tier2Price"),

      tier2Limit:
        getNumber("tier2Limit"),

      normalPrice:
        getNumber("normalPrice"),

      preorderCount:
        getNumber(
          "preorderCount"
        ),


      features:
        parseTitleText(
          getValue("featuresText")
        ),

      specs:
        parseTitleText(
          getValue("specsText")
        ),

      faq:
        parseFAQ(
          getValue("faqText")
        ),


      updatedAt:
        new Date().toISOString()

    };


    await setDoc(
      productRef,
      productData,
      {
        merge: true
      }
    );


    if (status) {

      status.textContent =
        "✅ 商品已成功儲存";

    }

  }

  catch (error) {

    console.error(
      "儲存商品失敗：",
      error
    );


    if (status) {

      status.textContent =
        `❌ 儲存失敗：${error.message}`;

    }

  }

  finally {

    if (button) {

      button.disabled = false;

      button.textContent =
        "儲存商品";

    }

  }
}


// ==============================
// 驗證管理員登入狀態
// ==============================

onAuthStateChanged(
  auth,

  async user => {

    // 沒登入
    if (!user) {

      window.location.href =
        "admin-login.html";

      return;
    }


    // UID 不是管理員
    if (user.uid !== ADMIN_UID) {

      alert(
        "此帳號沒有管理員權限"
      );


      await signOut(auth);


      window.location.href =
        "admin-login.html";

      return;
    }


    // 管理員登入成功
    loadProduct();

loadOrders();

  }
);


// ==============================
// 儲存按鈕
// ==============================

const saveButton =
  getElement("saveButton");


if (saveButton) {

  saveButton.addEventListener(
    "click",
    saveProduct
  );

}


// ==============================
// 登出按鈕
// ==============================

const logoutButton =
  getElement("logoutButton");


if (logoutButton) {

  logoutButton.addEventListener(
    "click",

    async () => {

      try {

        await signOut(auth);

        window.location.href =
          "admin-login.html";

      }

      catch (error) {

        console.error(
          "登出失敗：",
          error
        );

      }

    }

  );

}
// ==============================================
// 訂單管理
// ==============================================

function escapeAdminHTML(
  value = ""
) {

  return String(value)

    .replaceAll(
      "&",
      "&amp;"
    )

    .replaceAll(
      "<",
      "&lt;"
    )

    .replaceAll(
      ">",
      "&gt;"
    )

    .replaceAll(
      '"',
      "&quot;"
    )

    .replaceAll(
      "'",
      "&#039;"
    );

}


function orderStatusText(
  status
) {

  const map = {

    awaiting_transfer:
      "等待轉帳",

    new_cod:
      "取貨付款新訂單",

    paid:
      "已付款",

    processing:
      "處理中",

    shipped:
      "已出貨",

    completed:
      "已完成",

    cancelled:
      "已取消"

  };


  return map[status]
    ||
    status
    ||
    "未知";

}


function paymentText(
  payment
) {

  if (
    payment ===
    "bank_transfer"
  ) {

    return "銀行轉帳";

  }


  if (
    payment ===
    "store_cod"
  ) {

    return "店到店取貨付款";

  }


  return payment || "";

}


function formatOrderTime(
  timestamp
) {

  if (
    !timestamp
    ||
    !timestamp.toDate
  ) {

    return "剛建立";

  }


  return timestamp
    .toDate()
    .toLocaleString(
      "zh-TW"
    );

}


async function loadOrders() {

  const container =
    getElement(
      "ordersList"
    );


  if (!container) {

    return;

  }


  container.innerHTML =
    "<p>載入訂單中...</p>";


  try {

    const ordersQuery =
      query(

        collection(
          db,
          "orders"
        ),

        orderBy(
          "createdAt",
          "desc"
        ),

        limit(50)

      );


    const snapshot =
      await getDocs(
        ordersQuery
      );


    if (
      snapshot.empty
    ) {

      container.innerHTML =
        "<p>目前還沒有訂單。</p>";

      return;

    }


    container.innerHTML =
      snapshot.docs

        .map(
          orderDoc => {

            const order =
              orderDoc.data();


            const delivery =
              order.delivery || {};


            const customer =
              order.customer || {};


            return `

              <article class="order-card">

                <div class="order-card-top">

                  <div>

                    <strong>
                      ${
                        escapeAdminHTML(
                          order.orderNumber
                          ||
                          orderDoc.id
                        )
                      }
                    </strong>

                    <small>
                      ${
                        escapeAdminHTML(
                          formatOrderTime(
                            order.createdAt
                          )
                        )
                      }
                    </small>

                  </div>


                  <strong class="order-total">
                    NT$${Number(order.totalAmount || 0).toLocaleString("zh-TW")}
                  </strong>

                </div>


                <div class="order-info-grid">

                  <div>

                    <small>
                      客人
                    </small>

                    <strong>
                      ${
                        escapeAdminHTML(
                          customer.name || ""
                        )
                      }
                    </strong>

                  </div>


                  <div>

                    <small>
                      手機
                    </small>

                    <strong>
                      ${
                        escapeAdminHTML(
                          customer.phone || ""
                        )
                      }
                    </strong>

                  </div>


                  <div>

                    <small>
                      商品
                    </small>

                    <strong>
                      ${
                        escapeAdminHTML(
                          order.productName || ""
                        )
                      }
                      ×
                      ${
                        Number(
                          order.quantity || 0
                        )
                      }
                    </strong>

                  </div>


                  <div>

                    <small>
                      付款
                    </small>

                    <strong>
                      ${
                        escapeAdminHTML(
                          paymentText(
                            order.paymentMethod
                          )
                        )
                      }
                    </strong>

                  </div>

                </div>


                <div class="order-store">

                  <small>
                    取貨門市
                  </small>

                  <strong>

                    ${
                      escapeAdminHTML(
                        delivery.storeType || ""
                      )
                    }

                    ·

                    ${
                      escapeAdminHTML(
                        delivery.storeName || ""
                      )
                    }

                  </strong>

                  <span>
                    ${
                      escapeAdminHTML(
                        delivery.storeAddress || ""
                      )
                    }
                  </span>

                </div>


                <label class="order-status-label">

                  訂單狀態

                  <select
                    class="order-status-select"
                    data-order-id="${orderDoc.id}"
                  >

                    <option
                      value="awaiting_transfer"
                      ${
                        order.status ===
                        "awaiting_transfer"
                          ? "selected"
                          : ""
                      }
                    >
                      等待轉帳
                    </option>

                    <option
                      value="new_cod"
                      ${
                        order.status ===
                        "new_cod"
                          ? "selected"
                          : ""
                      }
                    >
                      取貨付款新訂單
                    </option>

                    <option
                      value="paid"
                      ${
                        order.status ===
                        "paid"
                          ? "selected"
                          : ""
                      }
                    >
                      已付款
                    </option>

                    <option
                      value="processing"
                      ${
                        order.status ===
                        "processing"
                          ? "selected"
                          : ""
                      }
                    >
                      處理中
                    </option>

                    <option
                      value="shipped"
                      ${
                        order.status ===
                        "shipped"
                          ? "selected"
                          : ""
                      }
                    >
                      已出貨
                    </option>

                    <option
                      value="completed"
                      ${
                        order.status ===
                        "completed"
                          ? "selected"
                          : ""
                      }
                    >
                      已完成
                    </option>

                    <option
                      value="cancelled"
                      ${
                        order.status ===
                        "cancelled"
                          ? "selected"
                          : ""
                      }
                    >
                      已取消
                    </option>

                  </select>

                </label>

              </article>

            `;

          }
        )

        .join("");


    container
      .querySelectorAll(
        ".order-status-select"
      )
      .forEach(
        select => {

          select.addEventListener(

            "change",

            async () => {

              const orderId =
                select.dataset.orderId;


              select.disabled =
                true;


              try {

                await updateDoc(

                  doc(
                    db,
                    "orders",
                    orderId
                  ),

                  {

                    status:
                      select.value,

                    updatedAt:
                      serverTimestamp()

                  }

                );

              }

              catch (error) {

                console.error(
                  error
                );


                alert(
                  "更新訂單狀態失敗"
                );

              }

              finally {

                select.disabled =
                  false;

              }

            }

          );

        }
      );

  }

  catch (error) {

    console.error(
      "讀取訂單失敗：",
      error
    );


    container.innerHTML =
      `<p>❌ 訂單載入失敗：${escapeAdminHTML(error.message)}</p>`;

  }

}


const refreshOrdersButton =
  getElement(
    "refreshOrdersButton"
  );


if (
  refreshOrdersButton
) {

  refreshOrdersButton
    .addEventListener(

      "click",

      loadOrders

    );

}