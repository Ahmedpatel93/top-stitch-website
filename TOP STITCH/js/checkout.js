
/* TOP STITCH — CHECKOUT AND WHATSAPP ORDER */

document.addEventListener("DOMContentLoaded", () => {
    const CART_KEY = "topStitchCart";
    const WHATSAPP_NUMBER = "919892947294";

    const form = document.getElementById("checkout-form");
    const content = document.getElementById("checkout-content");
    const emptyState = document.getElementById("checkout-empty");
    const confirmation = document.getElementById("checkout-confirmation");
    const errorElement = document.getElementById("form-error");
    const itemsContainer = document.getElementById("checkout-items");

    function getCart() {
        try {
            const cart = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
            return Array.isArray(cart) ? cart : [];
        } catch {
            return [];
        }
    }

    function getProduct(id) {
        return typeof PRODUCTS !== "undefined"
            ? PRODUCTS.find(product => product.id === id)
            : null;
    }

    function money(value) {
        return new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 0
        }).format(value);
    }

    function quantityOf(item) {
        const quantity = Number.parseInt(item.quantity, 10);
        return Number.isFinite(quantity) ? Math.min(99, Math.max(1, quantity)) : 1;
    }

    function loadValidCart() {
        const cart = getCart().filter(item =>
            item &&
            typeof item.productId === "string" &&
            getProduct(item.productId)
        );

        localStorage.setItem(CART_KEY, JSON.stringify(cart));
        return cart;
    }

    function renderSummary() {
        const cart = loadValidCart();

        itemsContainer.replaceChildren();

        const totalItems = cart.reduce(
            (sum, item) => sum + quantityOf(item), 0
        );

        const subtotal = cart.reduce((sum, item) => {
            const product = getProduct(item.productId);
            return sum + product.price * quantityOf(item);
        }, 0);

        document.getElementById("checkout-item-count").textContent = totalItems;
        document.getElementById("checkout-subtotal").textContent = money(subtotal);
        document.getElementById("checkout-total").textContent = money(subtotal);

        document.querySelectorAll(".cart-count, #header-cart-count")
            .forEach(element => element.textContent = totalItems);

        if (cart.length === 0) {
            content.hidden = true;
            emptyState.hidden = false;
            return;
        }

        content.hidden = false;
        emptyState.hidden = true;

        cart.forEach(item => {
            const product = getProduct(item.productId);
            const quantity = quantityOf(item);

            const row = document.createElement("div");
            row.className = "checkout-item";

            const image = document.createElement("img");
            image.src = product.image;
            image.alt = "";
            image.loading = "lazy";

            const details = document.createElement("div");
            details.className = "checkout-item-details";

            const name = document.createElement("p");
            name.className = "checkout-item-name";
            name.textContent = product.name;

            const variant = document.createElement("p");
            variant.textContent =
                `${item.colour || product.colour} · Size ${item.size} · Qty ${quantity}`;

            const itemPrice = document.createElement("p");
            itemPrice.className = "checkout-item-price";
            itemPrice.textContent = money(product.price * quantity);

            details.append(name, variant, itemPrice);
            row.append(image, details);
            itemsContainer.appendChild(row);
        });
    }

    function value(id) {
        return document.getElementById(id).value.trim();
    }

    function showError(message) {
        errorElement.textContent = message;
    }

    renderSummary();

    form.addEventListener("input", () => {
        errorElement.textContent = "";
    });

    form.addEventListener("submit", event => {
        event.preventDefault();
        showError("");

        const cart = loadValidCart();

        if (cart.length === 0) {
            content.hidden = true;
            emptyState.hidden = false;
            showError("Your cart is empty. Please add a product first.");
            return;
        }

        if (!form.reportValidity()) return;

        const customer = {
            name: value("customer-name"),
            mobile: value("customer-mobile"),
            address: value("customer-address"),
            city: value("customer-city"),
            pin: value("customer-pin"),
            landmark: value("customer-landmark"),
            note: value("customer-note")
        };

        const mobileDigits = customer.mobile.replace(/\D/g, "");

        if (mobileDigits.length < 10 || mobileDigits.length > 15) {
            showError("Please enter a valid mobile number.");
            document.getElementById("customer-mobile").focus();
            return;
        }

        if (!/^\d{6}$/.test(customer.pin)) {
            showError("Please enter a valid 6-digit Indian PIN code.");
            document.getElementById("customer-pin").focus();
            return;
        }

        const subtotal = cart.reduce((sum, item) => {
            const product = getProduct(item.productId);
            return sum + product.price * quantityOf(item);
        }, 0);

        const lines = [
            "TOP STITCH — NEW ORDER REQUEST",
            "--------------------------------",
            "",
            "CUSTOMER DETAILS",
            `Name: ${customer.name}`,
            `Mobile: ${customer.mobile}`,
            `Address: ${customer.address}`,
            `City: ${customer.city}`,
            `PIN Code: ${customer.pin}`
        ];

        if (customer.landmark) {
            lines.push(`Landmark: ${customer.landmark}`);
        }

        lines.push(
            "",
            "ORDER ITEMS"
        );

        cart.forEach((item, index) => {
            const product = getProduct(item.productId);
            const quantity = quantityOf(item);

            lines.push(
                "",
                `${index + 1}. ${product.name}`,
                `Product ID: ${product.id}`,
                `Colour: ${item.colour || product.colour}`,
                `Size: ${item.size}`,
                `Quantity: ${quantity}`,
                `Price each: ${money(product.price)}`,
                `Item total: ${money(product.price * quantity)}`
            );
        });

        lines.push(
            "",
            "--------------------------------",
            `SUBTOTAL: ${money(subtotal)}`,
            "Delivery: To be confirmed",
            "Payment: Not collected online",
            ""
        );

        if (customer.note) {
            lines.push(`Customer note: ${customer.note}`, "");
        }

        lines.push(
            "Please confirm product availability, delivery charges and the order.",
            "This is an order request, not a confirmed order."
        );

        const message = lines.join("\n");
        const whatsappURL =
            `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

        // Open WhatsApp directly from the user's submit action.
        const whatsappWindow = window.open(whatsappURL, "_blank");

        if (whatsappWindow) {
    whatsappWindow.opener = null;

    confirmation.hidden = false;
    confirmation.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
} else {
    // If pop-ups are blocked, open WhatsApp in the current tab.
    window.location.href = whatsappURL;
}
    });
});
