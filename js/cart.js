
/* TOP STITCH — SHOPPING CART */

document.addEventListener("DOMContentLoaded", () => {
    const CART_KEY = "topStitchCart";

    const itemsContainer = document.getElementById("cart-items");
    const emptyState = document.getElementById("cart-empty");
    const summary = document.getElementById("cart-summary");
    const checkoutButton = document.getElementById("checkout-button");

    if (!itemsContainer) return;

    function getCart() {
        try {
            const stored = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
            return Array.isArray(stored) ? stored : [];
        } catch {
            return [];
        }
    }

    function saveCart(cart) {
        localStorage.setItem(CART_KEY, JSON.stringify(cart));
    }

    function getProduct(productId) {
        return typeof PRODUCTS !== "undefined"
            ? PRODUCTS.find(product => product.id === productId)
            : null;
    }

    function formatPrice(amount) {
        return new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 0
        }).format(amount);
    }

    function safeQuantity(value) {
        const quantity = Number.parseInt(value, 10);
        return Number.isFinite(quantity) ? Math.min(99, Math.max(1, quantity)) : 1;
    }

    function updateHeaderCount(cart) {
        const total = cart.reduce(
            (sum, item) => sum + safeQuantity(item.quantity),
            0
        );

        document.querySelectorAll(".cart-count, #header-cart-count")
            .forEach(element => {
                element.textContent = total;
            });
    }

    function renderCart() {
        const cart = getCart();

        itemsContainer.replaceChildren();

        let validCart = cart.filter(item =>
            item &&
            typeof item.productId === "string" &&
            getProduct(item.productId)
        );

        if (validCart.length !== cart.length) {
            saveCart(validCart);
        }

        const totalItems = validCart.reduce(
            (sum, item) => sum + safeQuantity(item.quantity),
            0
        );

        const subtotal = validCart.reduce((sum, item) => {
            const product = getProduct(item.productId);
            const price = product ? product.price : 0;
            return sum + price * safeQuantity(item.quantity);
        }, 0);

        updateHeaderCount(validCart);

        document.getElementById("cart-total-items").textContent = totalItems;
        document.getElementById("cart-subtotal").textContent = formatPrice(subtotal);
        document.getElementById("cart-grand-total").textContent = formatPrice(subtotal);

        const isEmpty = validCart.length === 0;
        emptyState.hidden = !isEmpty;
        summary.hidden = isEmpty;
        checkoutButton.setAttribute("aria-disabled", String(isEmpty));
        checkoutButton.classList.toggle("checkout-disabled", isEmpty);
        checkoutButton.href = isEmpty ? "shop.html" : "checkout.html";

        if (isEmpty) {
            return;
        }

        validCart.forEach((item, index) => {
            const product = getProduct(item.productId);
            const quantity = safeQuantity(item.quantity);

            const article = document.createElement("article");
            article.className = "cart-item";

            const imageLink = document.createElement("a");
            imageLink.className = "cart-item-image";
            imageLink.href = `product.html?id=${encodeURIComponent(product.id)}`;

            const image = document.createElement("img");
            image.src = product.image;
            image.alt = `${product.colour} ${product.name}`;
            image.loading = "lazy";
            image.addEventListener("error", () => {
                image.hidden = true;
                imageLink.classList.add("cart-image-unavailable");
            }, { once: true });

            imageLink.appendChild(image);

            const details = document.createElement("div");
            details.className = "cart-item-details";

            const nameLink = document.createElement("a");
            nameLink.className = "cart-item-name";
            nameLink.href = `product.html?id=${encodeURIComponent(product.id)}`;
            nameLink.textContent = product.name;

            const colour = document.createElement("p");
            colour.textContent = `Colour: ${item.colour || product.colour}`;

            const size = document.createElement("p");
            size.textContent = `Size: ${item.size || "Not selected"}`;

            const price = document.createElement("p");
            price.className = "cart-item-price";
            price.textContent = formatPrice(product.price);

            const controls = document.createElement("div");
            controls.className = "cart-item-controls";

            const quantityLabel = document.createElement("span");
            quantityLabel.textContent = "Qty";

            const quantityControl = document.createElement("div");
            quantityControl.className = "cart-quantity-control";

            const minus = document.createElement("button");
            minus.type = "button";
            minus.textContent = "−";
            minus.setAttribute("aria-label", `Decrease quantity of ${product.name}`);

            const quantityText = document.createElement("span");
            quantityText.textContent = quantity;

            const plus = document.createElement("button");
            plus.type = "button";
            plus.textContent = "+";
            plus.setAttribute("aria-label", `Increase quantity of ${product.name}`);

            minus.disabled = quantity <= 1;
            plus.disabled = quantity >= 99;

            minus.addEventListener("click", () => {
                const updated = getCart();
                if (updated[index]) {
                    updated[index].quantity = safeQuantity(updated[index].quantity) - 1;
                    if (updated[index].quantity < 1) updated[index].quantity = 1;
                    saveCart(updated);
                    renderCart();
                }
            });

            plus.addEventListener("click", () => {
                const updated = getCart();
                if (updated[index]) {
                    updated[index].quantity = Math.min(
                        99,
                        safeQuantity(updated[index].quantity) + 1
                    );
                    saveCart(updated);
                    renderCart();
                }
            });

            quantityControl.append(minus, quantityText, plus);

            const remove = document.createElement("button");
            remove.type = "button";
            remove.className = "cart-remove";
            remove.textContent = "Remove";

            remove.addEventListener("click", () => {
                const updated = getCart();
                updated.splice(index, 1);
                saveCart(updated);
                renderCart();
            });

            controls.append(quantityLabel, quantityControl, remove);
            details.append(nameLink, colour, size, price, controls);
            article.append(imageLink, details);
            itemsContainer.appendChild(article);
        });
    }

    renderCart();
});
