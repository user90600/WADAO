import {
  doc,
  onSnapshot
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";


import {
  db,
  PRODUCT_ID
} from "./firebase.js";


// ========================================
// 商品圖片
// ========================================

const POSSIBLE_IMAGES = [
  "https://picsum.photos/seed/wadao01/1000/1000",
  "https://picsum.photos/seed/wadao02/1000/1000",
  "https://picsum.photos/seed/wadao03/1000/1000",
  "https://picsum.photos/seed/wadao04/1000/1000",
  "https://picsum.photos/seed/wadao05/1000/1000",
  "https://picsum.photos/seed/wadao06/1000/1000"
];


let galleryImages = [];

let currentImageIndex = 0;


// ========================================
// 小工具
// ========================================

function getElement(id) {

  return document.getElementById(id);

}


function setText(
  id,
  value
) {

  const element =
    getElement(id);

  if (!element) return;

  element.textContent =
    value ?? "";

}


function money(value) {

  const number =
    Number(value || 0);

  return `NT$${number.toLocaleString("zh-TW")}`;

}


function escapeHTML(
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


// ========================================
// 判斷圖片是否存在
// ========================================

function checkImage(src) {

  return new Promise(
    resolve => {

      const image =
        new Image();


      image.onload =
        () => {

          resolve(src);

        };


      image.onerror =
        () => {

          resolve(null);

        };


      image.src =
        `${src}?v=${Date.now()}`;

    }
  );

}


// ========================================
// 載入商品圖片
// ========================================

async function initGallery() {

  const results =
    await Promise.all(

      POSSIBLE_IMAGES.map(
        checkImage
      )

    );


  galleryImages =
    results.filter(Boolean);


  if (
    galleryImages.length === 0
  ) {

    console.warn(
      "沒有找到商品圖片"
    );

    return;

  }


  currentImageIndex = 0;

  renderGallery();

}


// ========================================
// 商品主圖
// ========================================

function renderGallery() {

  if (
    galleryImages.length === 0
  ) {

    return;

  }


  if (
    currentImageIndex < 0
  ) {

    currentImageIndex =
      galleryImages.length - 1;

  }


  if (
    currentImageIndex >=
    galleryImages.length
  ) {

    currentImageIndex = 0;

  }


  const mainImage =
    getElement(
      "mainProductImage"
    );


  if (mainImage) {

    mainImage.style.opacity =
      ".45";


    setTimeout(
      () => {

        mainImage.src =
          galleryImages[
            currentImageIndex
          ];


        mainImage.style.opacity =
          "1";

      },

      70
    );

  }


  setText(

    "imageCounter",

    `${currentImageIndex + 1} / ${galleryImages.length}`

  );


  renderDots();

  renderThumbnails();

}


// ========================================
// 小圓點
// ========================================

function renderDots() {

  const container =
    getElement(
      "galleryDots"
    );


  if (!container) return;


  container.innerHTML =
    galleryImages

      .map(
        (
          image,
          index
        ) => {

          return `

            <button
              class="
                gallery-dot
                ${
                  index ===
                  currentImageIndex

                    ? "active"

                    : ""
                }
              "
              data-index="${index}"
              type="button"
            ></button>

          `;

        }
      )

      .join("");


  container

    .querySelectorAll(
      ".gallery-dot"
    )

    .forEach(
      button => {

        button.addEventListener(

          "click",

          () => {

            currentImageIndex =
              Number(
                button.dataset.index
              );


            renderGallery();

          }

        );

      }
    );

}


// ========================================
// 縮圖
// ========================================

function renderThumbnails() {

  const container =
    getElement(
      "thumbnailRow"
    );


  if (!container) return;


  container.innerHTML =
    galleryImages

      .map(
        (
          src,
          index
        ) => {

          return `

            <button
              class="
                thumbnail
                ${
                  index ===
                  currentImageIndex

                    ? "active"

                    : ""
                }
              "
              data-index="${index}"
              type="button"
            >

              <img
                src="${src}"
                alt="商品圖片 ${index + 1}"
              >

            </button>

          `;

        }
      )

      .join("");


  container

    .querySelectorAll(
      ".thumbnail"
    )

    .forEach(
      button => {

        button.addEventListener(

          "click",

          () => {

            currentImageIndex =
              Number(
                button.dataset.index
              );


            renderGallery();

          }

        );

      }
    );

}


// ========================================
// 上一張 / 下一張
// ========================================

function nextImage() {

  currentImageIndex++;

  renderGallery();

}


function previousImage() {

  currentImageIndex--;

  renderGallery();

}


const nextButton =
  getElement(
    "nextImage"
  );


if (nextButton) {

  nextButton.addEventListener(

    "click",

    nextImage

  );

}


const previousButton =
  getElement(
    "previousImage"
  );


if (previousButton) {

  previousButton.addEventListener(

    "click",

    previousImage

  );

}


// ========================================
// 手機左右滑
// ========================================

const mainImageBox =
  getElement(
    "mainImageBox"
  );


let touchStartX = 0;

let touchEndX = 0;


if (mainImageBox) {

  mainImageBox.addEventListener(

    "touchstart",

    event => {

      touchStartX =
        event
          .changedTouches[0]
          .screenX;

    },

    {
      passive: true
    }

  );


  mainImageBox.addEventListener(

    "touchend",

    event => {

      touchEndX =
        event
          .changedTouches[0]
          .screenX;


      const distance =
        touchEndX -
        touchStartX;


      if (
        Math.abs(
          distance
        ) < 40
      ) {

        return;

      }


      if (
        distance < 0
      ) {

        nextImage();

      }

      else {

        previousImage();

      }

    },

    {
      passive: true
    }

  );

}


// ========================================
// 商品特色
// ========================================

function renderFeatures(
  features = []
) {

  const container =
    getElement(
      "features"
    );


  if (!container) return;


  if (
    !Array.isArray(
      features
    )
    ||
    features.length === 0
  ) {

    container.innerHTML = `
      <article class="feature-item">

        <h3>
          商品情報整理中
        </h3>

        <p>
          更多商品特色即將補上。
        </p>

      </article>
    `;

    return;

  }


  container.innerHTML =
    features

      .map(
        item => {

          const title =
            escapeHTML(
              item.title || ""
            );


          const text =
            escapeHTML(
              item.text || ""
            );


          return `

            <article class="feature-item">

              <h3>
                ${title}
              </h3>

              <p>
                ${text}
              </p>

            </article>

          `;

        }
      )

      .join("");

}


// ========================================
// 規格
// ========================================

function renderSpecs(
  specs = []
) {

  const container =
    getElement(
      "specGrid"
    );


  if (!container) return;


  if (
    !Array.isArray(
      specs
    )
    ||
    specs.length === 0
  ) {

    container.innerHTML = "";

    return;

  }


  container.innerHTML =
    specs

      .map(
        item => {

          return `

            <div class="spec-item">

              <span>

                ${
                  escapeHTML(
                    item.title || ""
                  )
                }

              </span>


              <strong>

                ${
                  escapeHTML(
                    item.text || ""
                  )
                }

              </strong>

            </div>

          `;

        }
      )

      .join("");

}


// ========================================
// FAQ
// ========================================

function renderFAQ(
  faq = []
) {

  const container =
    getElement(
      "faq"
    );


  if (!container) return;


  if (
    !Array.isArray(
      faq
    )
    ||
    faq.length === 0
  ) {

    container.innerHTML = "";

    return;

  }


  container.innerHTML =
    faq

      .map(
        item => {

          const question =
            escapeHTML(

              item.question
              ||
              item.title
              ||
              ""

            );


          const answer =
            escapeHTML(

              item.answer
              ||
              item.text
              ||
              ""

            );


          return `

            <details class="faq-item">

              <summary>
                ${question}
              </summary>

              <p>
                ${answer}
              </p>

            </details>

          `;

        }
      )

      .join("");

}


// ========================================
// 判斷現在是哪一鏟
// ========================================

function getCurrentTier(data) {

  const preorderCount =
    Number(
      data.preorderCount || 0
    );


  const tier1Limit =
    Number(
      data.tier1Limit || 5
    );


  const tier2Limit =
    Number(
      data.tier2Limit || 15
    );


  const tier1Price =
    Number(
      data.tier1Price || 499
    );


  const tier2Price =
    Number(
      data.tier2Price || 549
    );


  const normalPrice =
    Number(
      data.normalPrice || 599
    );


  if (
    preorderCount <
    tier1Limit
  ) {

    return {

      number: 1,

      name:
        "第一鏟",

      price:
        tier1Price

    };

  }


  const secondEnd =
    tier1Limit +
    tier2Limit;


  if (
    preorderCount <
    secondEnd
  ) {

    return {

      number: 2,

      name:
        "第二鏟",

      price:
        tier2Price

    };

  }


  return {

    number: 3,

    name:
      "一起挖",

    price:
      normalPrice

  };

}


// ========================================
// Firebase 商品資料
// ========================================

function renderProduct(
  data
) {

  const preorderCount =
    Number(
      data.preorderCount || 0
    );


  const target =
    Number(
      data.target || 20
    );


  const retailPrice =
    Number(
      data.retailPrice || 699
    );


  const tier1Limit =
    Number(
      data.tier1Limit || 5
    );


  const tier2Limit =
    Number(
      data.tier2Limit || 15
    );


  const tier1Price =
    Number(
      data.tier1Price || 499
    );


  const tier2Price =
    Number(
      data.tier2Price || 549
    );


  const normalPrice =
    Number(
      data.normalPrice || 599
    );


  const tier =
    getCurrentTier(
      data
    );


  // --------------------------------
  // 商品文字
  // --------------------------------

  setText(

    "category",

    data.category
    ||
    "WADAO SELECT"

  );


  setText(

    "productName",

    data.name
    ||
    "冰感掛脖風扇"

  );


  setText(

    "buyProductName",

    data.name
    ||
    "冰感掛脖風扇"

  );


  setText(

    "subtitle",

    data.subtitle || ""

  );


  setText(

    "shortDescription",

    data.shortDescription || ""

  );


  // --------------------------------
  // 價格
  // --------------------------------

  setText(

    "currentPrice",

    money(
      tier.price
    )

  );


  setText(

    "retailPrice",

    money(
      retailPrice
    )

  );


  const saving =
    Math.max(

      retailPrice -
      tier.price,

      0

    );


  setText(

    "savingText",

    saving > 0

      ? `現省 NT$${saving}`

      : ""

  );


  // --------------------------------
  // 進度
  // --------------------------------

  setText(

    "progressNumber",

    `${preorderCount} / ${target}`

  );


  if (
    preorderCount >=
    target
  ) {

    setText(

      "progressTitle",

      "挖到了！這次寶藏已成功成團"

    );

  }

  else {

    setText(

      "progressTitle",

      `一起挖到 ${target} 件就成團`

    );

  }


  const progress =
    target > 0

      ? Math.min(

          (
            preorderCount /
            target
          )
          *
          100,

          100

        )

      : 0;


  const progressBar =
    getElement(
      "progressBar"
    );


  if (progressBar) {

    progressBar.style.width =
      `${progress}%`;

  }


  const progressMarker =
    getElement(
      "progressMarker"
    );


  if (progressMarker) {

    progressMarker.style.left =
      `${progress}%`;

  }


  // --------------------------------
  // 第一鏟
  // --------------------------------

  setText(

    "tier1Price",

    money(
      tier1Price
    )

  );


  setText(

    "tier1Limit",

    `限量 ${tier1Limit} 件`

  );


  const tier1Remain =
    Math.max(

      tier1Limit -
      preorderCount,

      0

    );


  setText(

    "tier1Remain",

    tier1Remain > 0

      ? `剩 ${tier1Remain} 件`

      : "已挖完"

  );


  // --------------------------------
  // 第二鏟
  // --------------------------------

  setText(

    "tier2Price",

    money(
      tier2Price
    )

  );


  setText(

    "tier2Limit",

    `限量 ${tier2Limit} 件`

  );


  const tier2End =
    tier1Limit +
    tier2Limit;


  let tier2Remain =
    tier2Limit;


  if (
    preorderCount >
    tier1Limit
  ) {

    tier2Remain =
      Math.max(

        tier2End -
        preorderCount,

        0

      );

  }


  setText(

    "tier2Remain",

    preorderCount >=
    tier2End

      ? "已挖完"

      : `剩 ${tier2Remain} 件`

  );


  // --------------------------------
  // 一般
  // --------------------------------

  setText(

    "normalPrice",

    money(
      normalPrice
    )

  );


  // --------------------------------
  // 顯示目前階段
  // --------------------------------

  [
    "tier1",
    "tier2",
    "tier3"
  ]
  .forEach(
    id => {

      const element =
        getElement(id);


      if (!element) return;


      element.classList.remove(
        "active",
        "finished"
      );

    }
  );


  if (
    tier.number === 1
  ) {

    getElement(
      "tier1"
    )
    ?.classList
    .add(
      "active"
    );

  }


  if (
    tier.number === 2
  ) {

    getElement(
      "tier1"
    )
    ?.classList
    .add(
      "finished"
    );


    getElement(
      "tier2"
    )
    ?.classList
    .add(
      "active"
    );

  }


  if (
    tier.number === 3
  ) {

    getElement(
      "tier1"
    )
    ?.classList
    .add(
      "finished"
    );


    getElement(
      "tier2"
    )
    ?.classList
    .add(
      "finished"
    );


    getElement(
      "tier3"
    )
    ?.classList
    .add(
      "active"
    );

  }


  // --------------------------------
  // 按鈕價格
  // --------------------------------

  setText(

    "mainBuyText",

    tier.name

  );


  setText(

    "mainBuyPrice",

    money(
      tier.price
    )

  );


  setText(

    "bottomPrice",

    money(
      tier.price
    )

  );


  setText(

    "stickyTier",

    tier.name

  );


  setText(

    "stickyPrice",

    money(
      tier.price
    )

  );


  // --------------------------------
  // 詳細介紹
  // --------------------------------

  const description =
    getElement(
      "longDescription"
    );


  if (description) {

    description.innerHTML =
      escapeHTML(

        data.longDescription || ""

      )
      .replaceAll(

        "\n",

        "<br>"

      );

  }


  renderFeatures(
    data.features
  );


  renderSpecs(
    data.specs
  );


  renderFAQ(
    data.faq
  );

}


// ========================================
// Firestore
// ========================================

const productReference =
  doc(

    db,

    "products",

    PRODUCT_ID

  );


onSnapshot(

  productReference,


  snapshot => {

    if (
      !snapshot.exists()
    ) {

      console.log(
        "目前尚未建立商品資料"
      );

      return;

    }


    renderProduct(
      snapshot.data()
    );

  },


  error => {

    console.error(
      "讀取商品失敗：",
      error
    );

  }

);


// ========================================
// 預購按鈕
// ========================================

function openCheckout() {

  window.location.href =
    "checkout.html";

}


[
  "mainBuyButton",
  "bottomBuyButton",
  "stickyBuyButton"
]
.forEach(
  id => {

    const button =
      getElement(id);


    if (!button) return;


    button.addEventListener(

      "click",

      openCheckout

    );

  }
);


// ========================================
// 啟動圖片
// ========================================

initGallery();