
/* TOP STITCH — SHOP PAGE */

document.addEventListener("DOMContentLoaded", () => {
    const grid = document.getElementById("shop-product-grid");
    const count = document.getElementById("product-count");
    const emptyState = document.getElementById("shop-empty-state");
    const colourFilter = document.getElementById("colour-filter");
    const sortFilter = document.getElementById("sort-filter");
    const categoryTabs = document.querySelectorAll(".category-tab");
    const clearButton = document.getElementById("clear-filters");
    const resetButton = document.getElementById("reset-empty-filters");

    if (!grid || typeof PRODUCTS === "undefined") return;

    let activeCategory = "All";

    function renderProducts() {
        let results = PRODUCTS.filter(product => {
            const matchesCategory =
                activeCategory === "All" ||
                product.category === activeCategory;

            const matchesColour =
                colourFilter.value === "All" ||
                product.colour === colourFilter.value;

            return matchesCategory && matchesColour;
        });

        if (sortFilter.value === "low-high") {
            results.sort((a, b) => a.price - b.price);
        } else if (sortFilter.value === "high-low") {
            results.sort((a, b) => b.price - a.price);
        } else if (sortFilter.value === "name") {
            results.sort((a, b) => a.name.localeCompare(b.name));
        } else {
            results.sort((a, b) => a.id.localeCompare(b.id));
        }

        grid.replaceChildren();
        count.textContent =
            `${results.length} ${results.length === 1 ? "product" : "products"}`;

        emptyState.hidden = results.length !== 0;
        grid.hidden = results.length === 0;

        results.forEach(product => {
            const card = document.createElement("article");
            card.className = "shop-product-card";

            const link = document.createElement("a");
            link.className = "shop-product-link";
            link.href = `product.html?id=${encodeURIComponent(product.id)}`;
            link.setAttribute("aria-label", `View ${product.name}, ${product.colour}`);

            const imageWrap = document.createElement("div");
            imageWrap.className = "shop-product-image";

            const image = document.createElement("img");
            image.src = product.image;
            image.alt = `${product.colour} ${product.name}`;
            image.loading = "lazy";

            image.addEventListener("error", () => {
                imageWrap.classList.add("image-unavailable");
                image.alt = "Product image unavailable";
            }, { once: true });

            imageWrap.appendChild(image);

            const info = document.createElement("div");
            info.className = "shop-product-info";

            const colour = document.createElement("p");
            colour.className = "shop-product-colour";
            colour.textContent = product.colour.toUpperCase();

            const name = document.createElement("h2");
            name.className = "shop-product-name";
            name.textContent = product.name;

            const price = document.createElement("p");
            price.className = "shop-product-price";
            price.textContent = new Intl.NumberFormat("en-IN", {
                style: "currency",
                currency: "INR",
                maximumFractionDigits: 0
            }).format(product.price);

            const stock = document.createElement("p");
            stock.className = "shop-product-stock";
            stock.textContent = product.stock ? "Available" : "Out of stock";
            stock.classList.toggle("out-of-stock", !product.stock);

            info.append(colour, name, price, stock);
            link.append(imageWrap, info);
            card.appendChild(link);
            grid.appendChild(card);
        });
    }

    categoryTabs.forEach(tab => {
        tab.addEventListener("click", () => {
            activeCategory = tab.dataset.category;

            categoryTabs.forEach(item => {
                const selected = item === tab;
                item.classList.toggle("active", selected);
                item.setAttribute("aria-pressed", String(selected));
            });

            renderProducts();
        });
    });

    colourFilter.addEventListener("change", renderProducts);
    sortFilter.addEventListener("change", renderProducts);

    function resetFilters() {
        activeCategory = "All";
        colourFilter.value = "All";
        sortFilter.value = "featured";

        categoryTabs.forEach(tab => {
            const selected = tab.dataset.category === "All";
            tab.classList.toggle("active", selected);
            tab.setAttribute("aria-pressed", String(selected));
        });

        renderProducts();
    }

    clearButton.addEventListener("click", resetFilters);
    resetButton.addEventListener("click", resetFilters);

    renderProducts();
});
