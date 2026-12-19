
/* TOP STITCH — PRODUCT DETAILS */

document.addEventListener("DOMContentLoaded", () => {
    if (typeof PRODUCTS === "undefined") return;

    const params = new URLSearchParams(window.location.search);
    const productId = params.get("id") || "TS001";
    const product = PRODUCTS.find(item => item.id === productId);

    const name = document.getElementById("product-name");
    const image = document.getElementById("product-image");
    const price = document.getElementById("product-price");
    const description = document.getElementById("product-description");
    const colour = document.getElementById("product-colour");
    const fabric = document.getElementById("product-fabric");
    const stock = document.getElementById("product-stock");
    const sizeOptions = document.getElementById("size-options");
    const quantityInput = document.getElementById("product-quantity");
    const addButton = document.getElementById("add-to-cart");
    const sizeError = document.getElementById("size-error");
    const feedback = document.getElementById("cart-feedback");

    if (!product) {
        name.textContent = "Product not found";
        description.textContent = "Please return to our collection and choose a product.";
        image.hidden = true;
        price.textContent = "";
        addButton.disabled = true;
        document.getElementById("product-stock").textContent = "";
        return;
    }

    const formatPrice = amount => new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0
    }).format(amount);

    document.title = `${product.name} | TOP STITCH`;
    // Dynamic SEO metadata
const pageTitle = `${product.name} in ${product.colour} | TOP STITCH Panvel`;

const pageDescription =
    `${product.description} ${product.name} in ${product.colour}, made with ${product.fabric}. Available at TOP STITCH, Old Panvel. Established in 1989.`;

document.title = pageTitle;

function updateMeta(attribute, key, content) {
    let element = document.querySelector(`meta[${attribute}="${key}"]`);

    if (!element) {
        element = document.createElement("meta");
        element.setAttribute(attribute, key);
        document.head.appendChild(element);
    }

    element.setAttribute("content", content);
}

updateMeta("name", "description", pageDescription);

updateMeta("property", "og:title", pageTitle);
updateMeta("property", "og:description", pageDescription);
updateMeta("property", "og:image",
    new URL(product.image, window.location.href).href
);
updateMeta("property", "og:url", window.location.href);

// Dynamic canonical URL
let canonical = document.querySelector('link[rel="canonical"]');

if (!canonical) {
    canonical = document.createElement("link");
    canonical.rel = "canonical";
    document.head.appendChild(canonical);
}

canonical.href = window.location.href;

// Product structured data
const productSchema = {
    "@context": "https://schema.org",
    "@type": "Product",
    "name": product.name,
    "image": new URL(product.image, window.location.href).href,
    "description": pageDescription,
    "sku": product.id,
    "brand": {
        "@type": "Brand",
        "name": "TOP STITCH"
    },
    "offers": {
        "@type": "Offer",
        "price": product.price,
        "priceCurrency": "INR",
        "availability": product.stock
            ? "https://schema.org/InStock"
            : "https://schema.org/OutOfStock"
    }
};

const schemaScript = document.createElement("script");
schemaScript.type = "application/ld+json";
schemaScript.textContent = JSON.stringify(productSchema);
document.head.appendChild(schemaScript);
    name.textContent = product.name;
    price.textContent = formatPrice(product.price);
    description.textContent = product.description;
    colour.textContent = product.colour;
    fabric.textContent = product.fabric;

    document.getElementById("breadcrumb-product").textContent = product.name;
    document.getElementById("details-description").textContent = product.description;
    document.getElementById("details-fabric").textContent =
        `${product.fabric}. Available sizes: ${product.sizes.join(", ")}.`;

    image.src = product.image;
    image.alt = `${product.colour} ${product.name}`;

    image.addEventListener("error", () => {
        image.alt = "Product image unavailable";
        image.closest(".product-main-image").classList.add("image-unavailable");
    }, { once: true });

    stock.textContent = product.stock ? "Available" : "Currently unavailable";
    stock.classList.toggle("out-of-stock", !product.stock);

    if (!product.stock) {
        addButton.disabled = true;
    }

    let selectedSize = "";

    sizeOptions.querySelectorAll("button").forEach(button => {
        const size = button.dataset.size;
        const available = product.sizes.includes(size);

        button.disabled = !available || !product.stock;

        button.addEventListener("click", () => {
            if (button.disabled) return;

            selectedSize = size;

            sizeOptions.querySelectorAll("button").forEach(option => {
                const selected = option === button;
                option.classList.toggle("selected", selected);
                option.setAttribute("aria-pressed", String(selected));
            });

            sizeError.textContent = "";
            feedback.replaceChildren();
            feedback.classList.remove("is-visible");
        });
    });

    function updateQuantity(change) {
        let quantity = Number.parseInt(quantityInput.value, 10) || 1;
        quantity = Math.min(10, Math.max(1, quantity + change));
        quantityInput.value = quantity;
    }

    document.getElementById("quantity-minus").addEventListener("click", () => {
        updateQuantity(-1);
    });

    document.getElementById("quantity-plus").addEventListener("click", () => {
        updateQuantity(1);
    });

    quantityInput.addEventListener("change", () => {
        let quantity = Number.parseInt(quantityInput.value, 10) || 1;
        quantityInput.value = Math.min(10, Math.max(1, quantity));
    });

    addButton.addEventListener("click", () => {
        if (!selectedSize) {
            sizeError.textContent = "Please select a size before adding to cart.";
            feedback.replaceChildren();
            feedback.classList.remove("is-visible");
            sizeOptions.scrollIntoView({ behavior: "smooth", block: "center" });
            return;
        }

        if (!product.stock) {
            feedback.textContent = "This product is currently unavailable.";
            return;
        }

        const quantity = Math.min(
            10,
            Math.max(1, Number.parseInt(quantityInput.value, 10) || 1)
        );

        let cart = [];

        try {
            const savedCart = JSON.parse(localStorage.getItem("topStitchCart") || "[]");
            cart = Array.isArray(savedCart) ? savedCart : [];
        } catch {
            cart = [];
        }

        const existingItem = cart.find(item =>
            item.productId === product.id &&
            item.size === selectedSize &&
            item.colour === product.colour
        );

        if (existingItem) {
            existingItem.quantity = Math.min(99, existingItem.quantity + quantity);
        } else {
            cart.push({
                productId: product.id,
                size: selectedSize,
                colour: product.colour,
                quantity,
                price: product.price
            });
        }

        localStorage.setItem("topStitchCart", JSON.stringify(cart));

        const totalItems = cart.reduce(
            (sum, item) => sum + (Number(item.quantity) || 0), 0
        );

        document.querySelectorAll("#header-cart-count, .cart-count").forEach(counter => {
            counter.textContent = totalItems;
        });

        
feedback.replaceChildren();

const successMessage = document.createElement("span");
successMessage.className = "cart-feedback-message";
successMessage.textContent = "✓ Added to your cart successfully!";

const viewCartLink = document.createElement("a");
viewCartLink.className = "cart-feedback-link";
viewCartLink.href = "cart.html";
viewCartLink.textContent = "View Cart";

feedback.append(successMessage, viewCartLink);
feedback.classList.add("is-visible");
feedback.scrollIntoView({ behavior: "smooth", block: "nearest" });

        sizeError.textContent = "";
    });
});
