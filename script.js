
document.addEventListener("DOMContentLoaded", () => {

    // ELEMENTS
    const menuGrid = document.getElementById("menuGrid");
    const products = [...document.querySelectorAll(".menu-card")];

    const categories = document.querySelectorAll(".category");
    const searchInput = document.getElementById("searchInput");
    const sortSelect = document.getElementById("sortSelect");

    const productCount = document.getElementById("productCount");
    const emptySearch = document.getElementById("emptySearch");
    const resetSearch = document.getElementById("resetSearch");

    const openCartButton = document.getElementById("openCart");
    const closeCartButton = document.getElementById("closeCart");
    const continueShopping = document.getElementById("continueShopping");

    const cartModal = document.getElementById("cartModal");
    const cartOverlay = document.getElementById("cartOverlay");

    const cartItems = document.getElementById("cartItems");
    const cartCount = document.getElementById("cartCount");
    const cartTotal = document.getElementById("cartTotal");

    const cartEmpty = document.getElementById("cartEmpty");
    const cartFooter = document.getElementById("cartFooter");

    const checkoutButton = document.getElementById("checkoutButton");

    const toast = document.getElementById("toast");
    const toastMessage = document.getElementById("toastMessage");

    const successOverlay = document.getElementById("successOverlay");
    const successTotal = document.getElementById("successTotal");
    const successClose = document.getElementById("successClose");
    const successDone = document.getElementById("successDone");

    const mobileMenu = document.getElementById("mobileMenu");
    const navLinks = document.getElementById("navLinks");


    // HELPERS

    const formatPrice = (price) => {
        return new Intl.NumberFormat("fa-IR").format(price) + " تومان";
    };

    const getProductData = (card) => ({
        id: card.dataset.id,
        name: card.dataset.name,
        english: card.dataset.en,
        category: card.dataset.category,
        price: Number(card.dataset.price),
        image: card.querySelector("img").getAttribute("src")
    });


    // PRODUCT DATABASE

    const productDatabase = products.map(getProductData);

    let activeCategory = "all";
    let searchTerm = "";
    let sortType = "default";


    // CART STORAGE

    const STORAGE_KEY = "nemooneCafeCart";

    let cart = [];

    try {
        const savedCart = JSON.parse(
            localStorage.getItem(STORAGE_KEY) || "[]"
        );

        if (Array.isArray(savedCart)) {
            cart = savedCart.filter(item =>
                productDatabase.some(product => product.id === item.id) &&
                Number.isInteger(item.quantity) &&
                item.quantity > 0 &&
                item.quantity <= 99
            );
        }

    } catch (error) {
        cart = [];
    }


    function saveCart() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
        } catch (error) {
            showToast("امکان ذخیره سفارش در مرورگر وجود ندارد.");
        }
    }


    // SEARCH AND FILTER

    function filterProducts() {

        let visibleProducts = productDatabase.filter(product => {

            const matchesCategory =
                activeCategory === "all" ||
                product.category === activeCategory;

            const normalizedSearch = searchTerm.toLocaleLowerCase();

            const matchesSearch =
                product.name.toLocaleLowerCase().includes(normalizedSearch) ||
                product.english.toLocaleLowerCase().includes(normalizedSearch);

            return matchesCategory && matchesSearch;

        });


        // SORTING

        if (sortType === "low") {
            visibleProducts.sort((a, b) => a.price - b.price);
        }

        if (sortType === "high") {
            visibleProducts.sort((a, b) => b.price - a.price);
        }

        if (sortType === "name") {
            visibleProducts.sort((a, b) =>
                a.name.localeCompare(b.name, "fa")
            );
        }


        // SHOW / HIDE CARDS

        const visibleIds = new Set(
            visibleProducts.map(product => product.id)
        );

        products.forEach(card => {

            const isVisible = visibleIds.has(card.dataset.id);

            card.classList.toggle("hidden", !isVisible);

        });
        visibleProducts.forEach(product => {
    const card = products.find(
        item => item.dataset.id === product.id
    );

    if (card) {
        menuGrid.appendChild(card);
    }
});


        productCount.textContent =
            new Intl.NumberFormat("fa-IR").format(visibleProducts.length);

        emptySearch.hidden = visibleProducts.length !== 0;

        menuGrid.style.display =
            visibleProducts.length === 0 ? "none" : "grid";

    }


    // CATEGORY FILTER

    categories.forEach(button => {

        button.addEventListener("click", () => {

            categories.forEach(item =>
                item.classList.remove("active")
            );

            button.classList.add("active");

            activeCategory = button.dataset.category;

            filterProducts();

        });

    });


    // SEARCH INPUT

    searchInput.addEventListener("input", () => {

        searchTerm = searchInput.value.trim();

        filterProducts();

    });


    // SORT PRODUCTS

    sortSelect.addEventListener("change", () => {

        sortType = sortSelect.value;

        filterProducts();

    });


    // RESET SEARCH

    resetSearch.addEventListener("click", () => {

        searchInput.value = "";
        searchTerm = "";

        activeCategory = "all";
        sortType = "default";

        sortSelect.value = "default";

        categories.forEach(button => {

            button.classList.toggle(
                "active",
                button.dataset.category === "all"
            );

        });

        filterProducts();

    });


    // CART MODAL

    function openCart() {

        cartModal.classList.add("active");
        cartOverlay.classList.add("active");

        cartModal.setAttribute("aria-hidden", "false");

        document.body.classList.add("modal-open");

        closeCartButton.focus();

    }


    function closeCart() {

        cartModal.classList.remove("active");
        cartOverlay.classList.remove("active");

        cartModal.setAttribute("aria-hidden", "true");

        document.body.classList.remove("modal-open");

        openCartButton.focus();

    }


    openCartButton.addEventListener("click", openCart);

    closeCartButton.addEventListener("click", closeCart);

    cartOverlay.addEventListener("click", closeCart);

    continueShopping.addEventListener("click", closeCart);


    // ESCAPE KEY

    document.addEventListener("keydown", event => {

        if (event.key === "Escape") {

            if (successOverlay.classList.contains("active")) {
                closeSuccess();
            } else if (cartModal.classList.contains("active")) {
                closeCart();
            }

        }

    });


    // TOAST MESSAGE

    let toastTimer;

    function showToast(message) {

        toastMessage.textContent = message;

        toast.classList.add("active");

        clearTimeout(toastTimer);

        toastTimer = setTimeout(() => {
            toast.classList.remove("active");
        }, 2500);

    }


    // ADD TO CART

    document.querySelectorAll("[data-add]").forEach(button => {

        button.addEventListener("click", () => {

            const productId = button.dataset.add;

            const product = productDatabase.find(
                item => item.id === productId
            );

            if (!product) return;

            const existingItem = cart.find(
                item => item.id === productId
            );

            if (existingItem) {

                if (existingItem.quantity >= 99) {
                    showToast("حداکثر تعداد مجاز ۹۹ عدد است.");
                    return;
                }

                existingItem.quantity++;

            } else {

                cart.push({
                    id: productId,
                    quantity: 1
                });

            }

            saveCart();
            renderCart();

            showToast(product.name + " به سفارش اضافه شد.");

            // OPEN CART AFTER ADDING

            openCart();

        });

    });


    // CHANGE QUANTITY

    function changeQuantity(productId, amount) {

        const item = cart.find(
            product => product.id === productId
        );

        if (!item) return;

        item.quantity += amount;

        if (item.quantity <= 0) {

            cart = cart.filter(
                product => product.id !== productId
            );

        }

        if (item.quantity > 99) {
            item.quantity = 99;
        }

        saveCart();
        renderCart();

    }


    // REMOVE PRODUCT

    function removeProduct(productId) {

        cart = cart.filter(
            item => item.id !== productId
        );

        saveCart();
        renderCart();

        showToast("محصول از سفارش حذف شد.");

    }


    // RENDER CART

    function renderCart() {

        cartItems.innerHTML = "";

        let totalPrice = 0;
        let totalQuantity = 0;

        cart.forEach(item => {

            const product = productDatabase.find(
                product => product.id === item.id
            );

            if (!product) return;

            const itemTotal = product.price * item.quantity;

            totalPrice += itemTotal;
            totalQuantity += item.quantity;


            const cartItem = document.createElement("article");

            cartItem.className = "cart-item";

            const image = document.createElement("img");
            image.src = product.image;
            image.alt = product.name;

            const details = document.createElement("div");

            const title = document.createElement("h3");
            title.textContent = product.name;

            const subtitle = document.createElement("small");
            subtitle.textContent = product.english;

            const price = document.createElement("div");
            price.className = "cart-item-price";
            price.textContent = formatPrice(itemTotal);

            const quantityControl = document.createElement("div");
            quantityControl.className = "quantity-control";

            const decreaseButton = document.createElement("button");
            decreaseButton.type = "button";
            decreaseButton.textContent = "−";
            decreaseButton.setAttribute("aria-label", "کاهش تعداد");

            const quantity = document.createElement("span");
            quantity.textContent = new Intl.NumberFormat("fa-IR")
                .format(item.quantity);

            const increaseButton = document.createElement("button");
            increaseButton.type = "button";
            increaseButton.textContent = "+";
            increaseButton.setAttribute("aria-label", "افزایش تعداد");

            decreaseButton.addEventListener("click", () => {
                changeQuantity(item.id, -1);
            });

            increaseButton.addEventListener("click", () => {
                changeQuantity(item.id, 1);
            });

            quantityControl.append(
                decreaseButton,
                quantity,
                increaseButton
            );

            details.append(
                title,
                subtitle,
                price,
                quantityControl
            );


            const removeButton = document.createElement("button");

            removeButton.className = "remove-item";
            removeButton.textContent = "حذف";
            removeButton.type = "button";

            removeButton.addEventListener("click", () => {
                removeProduct(item.id);
            });

            cartItem.append(
                image,
                details,
                removeButton
            );

            cartItems.appendChild(cartItem);

        });


        // UPDATE CART COUNT

        cartCount.textContent =
            new Intl.NumberFormat("fa-IR").format(totalQuantity);


        // UPDATE TOTAL PRICE

        cartTotal.textContent = formatPrice(totalPrice);


        // EMPTY CART

        const isEmpty = cart.length === 0;

        cartEmpty.style.display = isEmpty ? "block" : "none";

        cartFooter.hidden = isEmpty;

    }


    // CHECKOUT DEMO

    checkoutButton.addEventListener("click", () => {

        if (cart.length === 0) {
            showToast("سبد سفارش خالی است.");
            return;
        }

        const total = cart.reduce((sum, item) => {

            const product = productDatabase.find(
                product => product.id === item.id
            );

            return sum + (product.price * item.quantity);

        }, 0);


        successTotal.textContent = formatPrice(total);

        closeCart();

        successOverlay.classList.add("active");

        document.body.classList.add("modal-open");

    });


    // CLOSE SUCCESS MODAL

    function closeSuccess() {

        successOverlay.classList.remove("active");

        document.body.classList.remove("modal-open");

        cart = [];

        saveCart();
        renderCart();

    }


    successClose.addEventListener("click", closeSuccess);

    successDone.addEventListener("click", closeSuccess);


    successOverlay.addEventListener("click", event => {

        if (event.target === successOverlay) {
            closeSuccess();
        }

    });


    // MOBILE MENU

    mobileMenu.addEventListener("click", () => {

        navLinks.classList.toggle("open");

        const isOpen = navLinks.classList.contains("open");

        mobileMenu.textContent = isOpen ? "×" : "☰";

        mobileMenu.setAttribute("aria-expanded", String(isOpen));

    });


    navLinks.querySelectorAll("a").forEach(link => {

        link.addEventListener("click", () => {

            navLinks.classList.remove("open");

            mobileMenu.textContent = "☰";

            mobileMenu.setAttribute("aria-expanded", "false");

        });

    });


    // INITIALIZE

    filterProducts();
    renderCart();

});
