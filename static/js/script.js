/* =====================================================
   APPLE STORE - CART SYSTEM
===================================================== */

let cart = JSON.parse(localStorage.getItem("appleCart")) || [];

let allProducts = [];


/* =====================================================
   LOAD PRODUCTS
===================================================== */

async function loadProducts() {

    try {

        const response =
            await fetch("/api/products");

        allProducts =
            await response.json();

        console.log(
            "Products loaded:",
            allProducts
        );

        updateCartCount();

        renderRecommendations();

    } catch (error) {

        console.error(
            "Products loading error:",
            error
        );

    }

}

/* =====================================================
   ADD TO CART
===================================================== */

function addToCart(productName) {

    console.log(
        "ADD TO CART CLICKED:",
        productName
    );


    /* FIND PRODUCT */

    const product =
        allProducts.find(
            item =>
                String(item.name).trim() ===
                String(productName).trim()
        );


    /* IF API PRODUCTS NOT LOADED */

    if (!product) {

        console.error(
            "Product not found:",
            productName
        );

        console.log(
            "Available products:",
            allProducts
        );

        return;

    }


    /* CHECK EXISTING PRODUCT */

    const existing =
        cart.find(
            item =>
                item.id === product.id
        );


    /* ADD / INCREASE QUANTITY */

    if (existing) {

        existing.quantity += 1;

    } else {

        cart.push({

            id: product.id,

            name: product.name,

            category: product.category,

            price: Number(product.price),

            image: product.image,

            description:
                product.description,

            quantity: 1

        });

    }


    /* SAVE CART */

    localStorage.setItem(
        "appleCart",
        JSON.stringify(cart)
    );


    /* UPDATE NUMBER */

    updateCartCount();


    /* SHOW OLD NOTIFICATION */

    showToast(
        product.name
    );


    /* UPDATE RECOMMENDATIONS */

    renderRecommendations();


    console.log(
        "CART UPDATED:",
        cart
    );

}


/* =====================================================
   CART COUNT
===================================================== */

function updateCartCount() {

    const countElement =
        document.getElementById("cart-count");

    if (!countElement) return;

    const total = cart.reduce(
        (sum, item) =>
            sum + item.quantity,
        0
    );

    countElement.textContent = total;

}


/* =====================================================
   OLD ADD TO CART NOTIFICATION
===================================================== */

function showToast(productName) {

    const toast =
        document.getElementById("toast");

    const toastProduct =
        document.getElementById("toast-product");

    if (!toast) return;

    if (toastProduct) {
        toastProduct.textContent =
            productName;
    }

    toast.classList.add("show");

    setTimeout(() => {

        toast.classList.remove("show");

    }, 2500);

}


/* =====================================================
   OPEN CART
===================================================== */

function showCart() {

    const drawer =
        document.getElementById("cart-drawer");

    const overlay =
        document.getElementById("cart-overlay");

    if (drawer) {
        drawer.classList.add("cart-open");
    }

    if (overlay) {
        overlay.classList.add("overlay-show");
    }

    renderCart();

    renderRecommendations();

}


/* =====================================================
   CLOSE CART
===================================================== */

function closeCart() {

    const drawer =
        document.getElementById("cart-drawer");

    const overlay =
        document.getElementById("cart-overlay");

    if (drawer) {
        drawer.classList.remove("cart-open");
    }

    if (overlay) {
        overlay.classList.remove("overlay-show");
    }

}


/* =====================================================
   RENDER CART
===================================================== */

function renderCart() {

    const container =
        document.getElementById("cart-items");

    if (!container) return;


    if (cart.length === 0) {

        container.innerHTML = `

            <div class="empty-cart">

                <div class="empty-cart-icon">
                    🛍
                </div>

                <h3>
                    Your cart is empty
                </h3>

                <p>
                    Discover something beautiful
                    for your everyday.
                </p>

            </div>

        `;

        return;

    }


    container.innerHTML = cart.map(
        item => `

        <div class="cart-item">

            <div class="cart-item-image">

                <img
                    src="${item.image}"
                    alt="${item.name}"
                    onerror="
                    this.src='/static/images/fallback/product.png'
                    "
                >

            </div>

            <div class="cart-item-info">

                <span>
                    ${item.category}
                </span>

                <h4>
                    ${item.name}
                </h4>

                <strong>
                    ₹${item.price.toLocaleString("en-IN")}
                </strong>

                <div class="quantity-control">

                    <button
                        onclick="changeQuantity(${item.id}, -1)"
                    >
                        −
                    </button>

                    <b>
                        ${item.quantity}
                    </b>

                    <button
                        onclick="changeQuantity(${item.id}, 1)"
                    >
                        +
                    </button>

                </div>

            </div>

            <button
                class="remove-cart-item"
                onclick="removeFromCart(${item.id})"
            >
                ×
            </button>

        </div>

        `
    ).join("");


    updateCartTotal();

}


/* =====================================================
   CART TOTAL
===================================================== */

function updateCartTotal() {

    const totalElement =
        document.getElementById("cart-total");

    if (!totalElement) return;

    const total = cart.reduce(
        (sum, item) =>
            sum +
            (item.price * item.quantity),
        0
    );

    totalElement.textContent =
        "₹" +
        total.toLocaleString("en-IN");

}


/* =====================================================
   CHANGE QUANTITY
===================================================== */

function changeQuantity(
    productId,
    change
) {

    const product =
        cart.find(
            item => item.id === productId
        );

    if (!product) return;

    product.quantity += change;

    if (product.quantity <= 0) {

        cart = cart.filter(
            item =>
                item.id !== productId
        );

    }

    localStorage.setItem(
        "appleCart",
        JSON.stringify(cart)
    );

    updateCartCount();

    renderCart();

    renderRecommendations();

}


/* =====================================================
   REMOVE PRODUCT
===================================================== */

function removeFromCart(productId) {

    cart = cart.filter(
        item =>
            item.id !== productId
    );

    localStorage.setItem(
        "appleCart",
        JSON.stringify(cart)
    );

    updateCartCount();

    renderCart();

    renderRecommendations();

}


/* =====================================================
   RECOMMENDED PRODUCTS
===================================================== */

function renderRecommendations() {

    const container =
        document.getElementById(
            "recommendation-grid"
        );

    if (!container) return;

    if (!allProducts.length) return;


    const cartIds =
        cart.map(
            item => item.id
        );


    const recommendations =
        allProducts
        .filter(
            product =>
                !cartIds.includes(
                    product.id
                )
        )
        .slice(0, 3);


    container.innerHTML =
        recommendations.map(
            product => `

            <div class="recommendation-card">

                <div class="recommendation-image">

                    <img
                        src="${product.image}"
                        alt="${product.name}"
                        onerror="
                        this.src='/static/images/fallback/product.png'
                        "
                    >

                </div>

                <div class="recommendation-info">

                    <span>
                        ${product.category}
                    </span>

                    <h4>
                        ${product.name}
                    </h4>

                    <strong>
                        ₹${product.price.toLocaleString("en-IN")}
                    </strong>

                    <button
                        onclick="
                        addToCart('${product.name}')
                        "
                    >
                        Add +
                    </button>

                </div>

            </div>

            `
        ).join("");

}


/* =====================================================
   FILTER PRODUCTS
===================================================== */

function filterProducts(
    category,
    button
) {

    const cards =
        document.querySelectorAll(
            ".product-card"
        );

    const buttons =
        document.querySelectorAll(
            ".category-filter button"
        );


    buttons.forEach(
        btn =>
            btn.classList.remove(
                "active"
            )
    );


    button.classList.add(
        "active"
    );


    cards.forEach(
        card => {

            if (
                category === "all" ||
                card.dataset.category === category
            ) {

                card.style.display =
                    "";

            } else {

                card.style.display =
                    "none";

            }

        }
    );

}


/* =====================================================
   WISHLIST
===================================================== */

function toggleWishlist(button) {

    button.classList.toggle("liked");

    button.textContent =
        button.classList.contains("liked")
        ? "♥"
        : "♡";

}


/* =====================================================
   AI BUTTON
===================================================== */

function recommend() {

    document
        .getElementById("products")
        .scrollIntoView({
            behavior: "smooth"
        });

}


/* =====================================================
   NEWSLETTER
===================================================== */

function subscribe(event) {

    event.preventDefault();

    alert(
        "Thank you for subscribing!"
    );

}


/* =====================================================
   START
===================================================== */

document.addEventListener(
    "DOMContentLoaded",
    () => {

        loadProducts();

    }
);
/* =====================================================
   PROCEED TO CHECKOUT
===================================================== */

function goToCheckout() {

    if (cart.length === 0) {

        alert(
            "Your cart is empty. Please add a product first."
        );

        return;

    }

    window.location.href =
        "/checkout";

}
/* =====================================================
   WISHLIST SYSTEM - FIXED
===================================================== */

let wishlist = JSON.parse(
    localStorage.getItem("appleWishlist") || "[]"
);


/* =====================================================
   UPDATE WISHLIST COUNT
===================================================== */

function updateWishlistCount() {

    const countElement =
        document.getElementById("wishlist-count");

    if (!countElement) return;

    countElement.textContent =
        wishlist.length;

}


/* =====================================================
   TOGGLE PRODUCT WISHLIST
===================================================== */

function toggleWishlist(button) {

    const productCard =
        button.closest(".product-card");

    if (!productCard) return;


    const productNameElement =
        productCard.querySelector("h3");

    if (!productNameElement) return;


    const productName =
        productNameElement.textContent.trim();


    const product =
        allProducts.find(
            item =>
                item.name.trim() === productName
        );


    if (!product) {

        console.log(
            "Wishlist product not found:",
            productName
        );

        return;

    }


    const existing =
        wishlist.find(
            item =>
                item.id === product.id
        );


    if (existing) {

        wishlist =
            wishlist.filter(
                item =>
                    item.id !== product.id
            );

        button.textContent = "♡";

        button.classList.remove("liked");

    } else {

        wishlist.push(product);

        button.textContent = "♥";

        button.classList.add("liked");

    }


    localStorage.setItem(
        "appleWishlist",
        JSON.stringify(wishlist)
    );


    updateWishlistCount();

    renderWishlist();

}


/* =====================================================
   OPEN WISHLIST
===================================================== */

function showWishlist() {

    console.log(
        "Wishlist opened"
    );


    const drawer =
        document.getElementById(
            "wishlist-drawer"
        );

    const overlay =
        document.getElementById(
            "wishlist-overlay"
        );


    if (!drawer) {

        console.log(
            "wishlist-drawer not found"
        );

        return;

    }


    drawer.classList.add(
        "wishlist-open"
    );


    if (overlay) {

        overlay.classList.add(
            "wishlist-overlay-show"
        );

    }


    renderWishlist();

}


/* =====================================================
   CLOSE WISHLIST
===================================================== */

function closeWishlist() {

    const drawer =
        document.getElementById(
            "wishlist-drawer"
        );

    const overlay =
        document.getElementById(
            "wishlist-overlay"
        );


    if (drawer) {

        drawer.classList.remove(
            "wishlist-open"
        );

    }


    if (overlay) {

        overlay.classList.remove(
            "wishlist-overlay-show"
        );

    }

}


/* =====================================================
   RENDER WISHLIST
===================================================== */

function renderWishlist() {

    const container =
        document.getElementById(
            "wishlist-items"
        );


    if (!container) return;


    if (wishlist.length === 0) {

        container.innerHTML = `

            <div class="empty-wishlist">

                <div>
                    ♡
                </div>

                <h3>
                    Your Wishlist is Empty
                </h3>

                <p>
                    Save your favourite Apple products here.
                </p>

            </div>

        `;

        return;

    }


    container.innerHTML =
        wishlist.map(
            product => `

            <div class="wishlist-product">

                <div class="wishlist-product-image">

                    <img
                        src="${product.image}"
                        alt="${product.name}"
                        onerror="
                        this.src='/static/images/fallback/product.png'
                        "
                    >

                </div>


                <div class="wishlist-product-info">

                    <span>
                        ${product.category}
                    </span>

                    <h3>
                        ${product.name}
                    </h3>

                    <strong>
                        ₹${product.price.toLocaleString("en-IN")}
                    </strong>


                    <div class="wishlist-actions">

                        <button
                            type="button"
                            onclick="
                            addToCart('${product.name}')
                            "
                        >
                            Add to Cart
                        </button>


                        <button
                            type="button"
                            onclick="
                            removeFromWishlist(${product.id})
                            "
                        >
                            Remove
                        </button>

                    </div>

                </div>

            </div>

            `
        ).join("");

}


/* =====================================================
   REMOVE FROM WISHLIST
===================================================== */

function removeFromWishlist(
    productId
) {

    wishlist =
        wishlist.filter(
            item =>
                item.id !== productId
        );


    localStorage.setItem(
        "appleWishlist",
        JSON.stringify(wishlist)
    );


    updateWishlistCount();

    renderWishlist();

}


/* =====================================================
   RESTORE WISHLIST HEARTS
===================================================== */

function restoreWishlistHearts() {

    document
        .querySelectorAll(
            ".product-card"
        )
        .forEach(
            card => {

                const nameElement =
                    card.querySelector("h3");

                const button =
                    card.querySelector(
                        ".wishlist"
                    );


                if (
                    !nameElement ||
                    !button
                ) return;


                const name =
                    nameElement.textContent.trim();


                const exists =
                    wishlist.some(
                        item =>
                            item.name === name
                    );


                if (exists) {

                    button.textContent =
                        "♥";

                    button.classList.add(
                        "liked"
                    );

                }

            }
        );

}


/* =====================================================
   START WISHLIST
===================================================== */

document.addEventListener(
    "DOMContentLoaded",
    () => {

        updateWishlistCount();

        renderWishlist();

        restoreWishlistHearts();

    }
);