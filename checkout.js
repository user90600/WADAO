import {
  doc,
  getDoc,
  collection,
  setDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";


import {
  db,
  PRODUCT_ID
} from "./firebase.js";


// ========================================
// 測試模式
// ========================================

const TEST_MODE = true;


// ========================================
// 銀行帳戶
//
// ↓↓↓ 這兩個之後改成你自己的 ↓↓↓
// ========================================

const BANK_INFO = {

  code:
    "請填銀行代碼",

  account:
    "請填銀行帳號"

};


// ========================================
// 運費
//
// 測試階段先設 0
// ========================================

const SHIPPING_FEE = 0;


// ========================================
// 狀態
// ========================================

let productData =
  null;


let quantity =
  1;


let transferProofFile =
  null;


// ========================================
// 小工具
// ========================================

function getElement(id) {

  return document.getElementById(id);

}


function money(value) {

  return `NT$${Number(
    value || 0
  ).toLocaleString("zh-TW")}`;

}


function getCheckedValue(name) {

  return document.querySelector(
    `input[name="${name}"]:checked`
  )?.value || "";

}


// ========================================
// 顯示銀行資料
// ========================================

getElement(
  "bankCode"
).textContent =
  BANK_INFO.code;


getElement(
  "bankAccount"
).textContent =
  BANK_INFO.account;


// ========================================
// 返回
// ========================================

getElement(
  "backButton"
)
?.addEventListener(

  "click",

  () => {

    history.back();

  }

);


// ========================================
// 讀取 Firebase 商品
// ========================================

async function loadProduct() {

  try {

    const reference =
      doc(

        db,

        "products",

        PRODUCT_ID

      );


    const snapshot =
      await getDoc(
        reference
      );


    if (
      !snapshot.exists()
    ) {

      alert(
        "找不到商品資料"
      );

      return;

    }


    productData =
      snapshot.data();


    getElement(
      "checkoutProductName"
    ).textContent =
      productData.name
      ||
      "WADAO 商品";


    updateCheckout();

  }

  catch (error) {

    console.error(
      "商品載入失敗：",
      error
    );


    alert(
      "商品載入失敗"
    );

  }

}


// ========================================
// 階梯價格
//
// 如果剩 1 個第一鏟
// 客人買 3 個：
//
// 1 個 = 第一鏟
// 2 個 = 第二鏟
// ========================================

function calculatePrice(
  requestedQuantity
) {

  if (!productData) {

    return {

      subtotal: 0,

      breakdown: []

    };

  }


  let remaining =
    requestedQuantity;


  let position =
    Number(
      productData.preorderCount || 0
    );


  const tier1Limit =
    Number(
      productData.tier1Limit || 5
    );


  const tier2Limit =
    Number(
      productData.tier2Limit || 15
    );


  const tier1Price =
    Number(
      productData.tier1Price || 499
    );


  const tier2Price =
    Number(
      productData.tier2Price || 549
    );


  const normalPrice =
    Number(
      productData.normalPrice || 599
    );


  const tier2End =
    tier1Limit +
    tier2Limit;


  const breakdown =
    [];


  // =========================
  // 第一鏟
  // =========================

  if (
    remaining > 0
    &&
    position <
    tier1Limit
  ) {

    const available =
      tier1Limit -
      position;


    const amount =
      Math.min(
        available,
        remaining
      );


    breakdown.push({

      name:
        "第一鏟",

      quantity:
        amount,

      unitPrice:
        tier1Price

    });


    remaining -=
      amount;


    position +=
      amount;

  }


  // =========================
  // 第二鏟
  // =========================

  if (
    remaining > 0
    &&
    position <
    tier2End
  ) {

    const available =
      tier2End -
      position;


    const amount =
      Math.min(
        available,
        remaining
      );


    breakdown.push({

      name:
        "第二鏟",

      quantity:
        amount,

      unitPrice:
        tier2Price

    });


    remaining -=
      amount;


    position +=
      amount;

  }


  // =========================
  // 一起挖
  // =========================

  if (
    remaining > 0
  ) {

    breakdown.push({

      name:
        "一起挖",

      quantity:
        remaining,

      unitPrice:
        normalPrice

    });

  }


  const subtotal =
    breakdown.reduce(

      (
        total,
        item
      ) => {

        return total
          +
          (
            item.quantity
            *
            item.unitPrice
          );

      },

      0

    );


  return {

    subtotal,

    breakdown

  };

}


// ========================================
// 更新訂單畫面
// ========================================

function updateCheckout() {

  if (!productData) {

    return;

  }


  getElement(
    "quantityValue"
  ).textContent =
    quantity;


  const calculation =
    calculatePrice(
      quantity
    );


  const firstPrice =
    calculation.breakdown[0];


  if (firstPrice) {

    getElement(
      "checkoutTier"
    ).textContent =
      firstPrice.name;


    getElement(
      "checkoutUnitPrice"
    ).textContent =
      money(
        firstPrice.unitPrice
      );

  }


  getElement(
    "pricingBreakdown"
  ).textContent =
    calculation
      .breakdown
      .map(
        item => {

          return (
            `${item.name} `
            +
            `${item.quantity} 件 × `
            +
            `${money(item.unitPrice)}`
          );

        }
      )
      .join(" ＋ ");


  getElement(
    "subtotal"
  ).textContent =
    money(
      calculation.subtotal
    );


  getElement(
    "shippingFeeText"
  ).textContent =
    money(
      SHIPPING_FEE
    );


  const total =
    calculation.subtotal
    +
    SHIPPING_FEE;


  getElement(
    "totalAmount"
  ).textContent =
    money(total);


  getElement(
    "bankTransferAmount"
  ).textContent =
    money(total);

}


// ========================================
// 數量 -
// ========================================

getElement(
  "qtyMinus"
)
?.addEventListener(

  "click",

  () => {

    if (
      quantity <= 1
    ) {

      return;

    }


    quantity--;

    updateCheckout();

  }

);


// ========================================
// 數量 +
// ========================================

getElement(
  "qtyPlus"
)
?.addEventListener(

  "click",

  () => {

    // 單筆先限制最多 10 件

    if (
      quantity >= 10
    ) {

      alert(
        "目前單筆訂單最多 10 件"
      );

      return;

    }


    quantity++;

    updateCheckout();

  }

);


// ========================================
// 付款方式切換
// ========================================

function updatePaymentUI() {

  const method =
    getCheckedValue(
      "paymentMethod"
    );


  const bankSection =
    getElement(
      "bankTransferSection"
    );


  const codSection =
    getElement(
      "codSection"
    );


  const storeSection =
    getElement(
      "storeSection"
    );


  // =========================
  // 銀行轉帳
  // =========================

  if (
    method ===
    "bank_transfer"
  ) {

    bankSection
      ?.classList
      .remove(
        "hidden"
      );


    codSection
      ?.classList
      .add(
        "hidden"
      );


    storeSection
      ?.classList
      .add(
        "hidden"
      );

  }


  // =========================
  // 貨到付款
  // =========================

  if (
    method ===
    "store_cod"
  ) {

    bankSection
      ?.classList
      .add(
        "hidden"
      );


    codSection
      ?.classList
      .remove(
        "hidden"
      );


    storeSection
      ?.classList
      .remove(
        "hidden"
      );

  }

}


// 監聽付款方式

document
  .querySelectorAll(
    'input[name="paymentMethod"]'
  )
  .forEach(
    input => {

      input.addEventListener(

        "change",

        updatePaymentUI

      );

    }
  );


updatePaymentUI();


// ========================================
// 選擇付款截圖
// ========================================

const proofInput =
  getElement(
    "transferProof"
  );


proofInput
?.addEventListener(

  "change",

  event => {

    const file =
      event.target.files[0];


    if (!file) {

      return;

    }


    // 必須是圖片

    if (
      !file.type.startsWith(
        "image/"
      )
    ) {

      alert(
        "請選擇圖片檔案"
      );


      proofInput.value =
        "";


      return;

    }


    // 最大 8MB

    const maxSize =
      8
      *
      1024
      *
      1024;


    if (
      file.size >
      maxSize
    ) {

      alert(
        "圖片請小於 8MB"
      );


      proofInput.value =
        "";


      return;

    }


    transferProofFile =
      file;


    const reader =
      new FileReader();


    reader.onload =
      event => {

        getElement(
          "proofPreview"
        ).src =
          event.target.result;


        getElement(
          "proofFileName"
        ).textContent =
          file.name;


        getElement(
          "proofPreviewBox"
        )
        .classList
        .remove(
          "hidden"
        );

      };


    reader.readAsDataURL(
      file
    );

  }

);


// ========================================
// 移除轉帳證明
// ========================================

getElement(
  "removeProofButton"
)
?.addEventListener(

  "click",

  () => {

    transferProofFile =
      null;


    proofInput.value =
      "";


    getElement(
      "proofPreview"
    ).src =
      "";


    getElement(
      "proofFileName"
    ).textContent =
      "";


    getElement(
      "proofPreviewBox"
    )
    .classList
    .add(
      "hidden"
    );

  }

);


// ========================================
// 建立訂單
// ========================================

getElement(
  "checkoutForm"
)
?.addEventListener(

  "submit",

  async event => {

    event.preventDefault();


    // =========================
    // 商品
    // =========================

    if (!productData) {

      alert(
        "商品資料還沒載入完成"
      );

      return;

    }


    // =========================
    // 使用者資料
    // =========================

    const name =
      getElement(
        "recipientName"
      )
      .value
      .trim();


    const phone =
      getElement(
        "recipientPhone"
      )
      .value
      .trim();


    const note =
      getElement(
        "orderNote"
      )
      .value
      .trim();


    if (
      !name
      ||
      !phone
    ) {

      alert(
        "請填寫姓名與手機號碼"
      );

      return;

    }


    // 基本手機格式檢查

    if (
      phone.length < 8
    ) {

      alert(
        "請確認手機號碼是否正確"
      );

      return;

    }


    // =========================
    // 付款方式
    // =========================

    const paymentMethod =
      getCheckedValue(
        "paymentMethod"
      );


    // =========================
    // 銀行轉帳
    // 一定要付款截圖
    // =========================

    if (
      paymentMethod ===
      "bank_transfer"
      &&
      !transferProofFile
    ) {

      alert(
        "請完成轉帳後，上傳轉帳證明截圖"
      );

      return;

    }


    // =========================
    // 超商資訊
    // =========================

    const storeType =
      getCheckedValue(
        "storeType"
      );


    const storeName =
      getElement(
        "storeName"
      ).value.trim();


    const storeCode =
      getElement(
        "storeCode"
      ).value.trim();


    const storeAddress =
      getElement(
        "storeAddress"
      ).value.trim();


    // COD 才要求門市

    if (
      paymentMethod ===
      "store_cod"
      &&
      !storeName
    ) {

      alert(
        "請填寫取貨門市名稱"
      );

      return;

    }


    // =========================
    // 金額
    // =========================

    const calculation =
      calculatePrice(
        quantity
      );


    const total =
      calculation.subtotal
      +
      SHIPPING_FEE;


    // =========================
    // 按鈕 Loading
    // =========================

    const button =
      getElement(
        "createOrderButton"
      );


    const buttonText =
      button.querySelector(
        "strong"
      );


    button.disabled =
      true;


    buttonText.textContent =
      "建立訂單中...";


    try {

      // =========================
      // 建立 Firestore 文件
      // =========================

      const orderReference =
        doc(
          collection(
            db,
            "orders"
          )
        );


      // =========================
      // 訂單編號
      // =========================

      const now =
        Date.now();


      const orderNumber =
        `WADAO-${
          now
            .toString(36)
            .toUpperCase()
        }-${
          orderReference.id
            .slice(0, 4)
            .toUpperCase()
        }`;


      // =========================
      // 訂單狀態
      // =========================

      const status =
        paymentMethod ===
        "bank_transfer"

          ? "transfer_review"

          : "new_cod";


      // =========================
      // Firestore
      // =========================

      await setDoc(

        orderReference,

        {

          orderNumber,


          productId:
            PRODUCT_ID,


          productName:
            productData.name
            ||
            "WADAO 商品",


          quantity,


          pricingBreakdown:
            calculation.breakdown,


          subtotal:
            calculation.subtotal,


          shippingFee:
            SHIPPING_FEE,


          totalAmount:
            total,


          paymentMethod,


          // =====================
          // 銀行轉帳證明
          //
          // 現階段只存檔案資訊
          // 還沒有真的上傳圖片
          // =====================

          transferProof:

            paymentMethod ===
            "bank_transfer"

              ? {

                  selected:
                    true,

                  fileName:
                    transferProofFile?.name
                    ||
                    "",

                  fileType:
                    transferProofFile?.type
                    ||
                    "",

                  fileSize:
                    transferProofFile?.size
                    ||
                    0

                }

              : null,


          // =====================
          // 配送
          // =====================

          delivery:

            paymentMethod ===
            "store_cod"

              ? {

                  type:
                    "store_to_store",

                  storeType,

                  storeName,

                  storeCode,

                  storeAddress

                }

              : {

                  type:
                    "to_be_confirmed"

                },


          // =====================
          // 顧客
          // =====================

          customer: {

            name,

            phone

          },


          note,


          status,


          // 尚未計入成團進度

          countedInProgress:
            false,


          testMode:
            TEST_MODE,


          createdAt:
            serverTimestamp()

        }

      );


      // =========================
      // 成功畫面
      // =========================

      getElement(
        "successOrderNumber"
      ).textContent =
        orderNumber;


      if (
        paymentMethod ===
        "bank_transfer"
      ) {

        getElement(
          "successMessage"
        ).textContent =
          TEST_MODE

            ? "測試訂單建立成功。付款證明目前只做前端預覽，還沒有真正上傳圖片到後台。"

            : "已收到你的訂單與付款證明，等待 WADAO 確認款項。";

      }

      else {

        getElement(
          "successMessage"
        ).textContent =
          TEST_MODE

            ? "測試取貨付款訂單建立成功。正式串接物流後，才會真的建立超商配送單。"

            : "訂單已建立，商品抵達門市後再付款取貨。";

      }


      getElement(
        "successOverlay"
      )
      .classList
      .remove(
        "hidden"
      );

    }

    catch (error) {

      console.error(
        "建立訂單失敗：",
        error
      );


      alert(
        `建立訂單失敗：${error.message}`
      );

    }

    finally {

      button.disabled =
        false;


      buttonText.textContent =
        "建立 WADAO 訂單";

    }

  }

);


// ========================================
// 成功後回商品頁
// ========================================

getElement(
  "successButton"
)
?.addEventListener(

  "click",

  () => {

    window.location.href =
      "index.html";

  }

);


// ========================================
// 啟動
// ========================================

loadProduct();