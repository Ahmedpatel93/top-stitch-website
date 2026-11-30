
document.addEventListener("DOMContentLoaded", () => {
    // Set the current year in the footer.
    document.querySelectorAll(".current-year").forEach((element) => {
        element.textContent = new Date().getFullYear();
    });

    // Mobile More menu.
    const moreButton = document.getElementById("more-button");
    const moreMenu = document.getElementById("more-menu");

    if (moreButton && moreMenu) {
        moreButton.addEventListener("click", () => {
            const isOpen =
                moreButton.getAttribute("aria-expanded") === "true";

            moreButton.setAttribute("aria-expanded", String(!isOpen));
            moreMenu.hidden = isOpen;
        });

        document.addEventListener("click", (event) => {
            if (
                !moreButton.contains(event.target) &&
                !moreMenu.contains(event.target)
            ) {
                moreMenu.hidden = true;
                moreButton.setAttribute("aria-expanded", "false");
            }
        });

        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape") {
                moreMenu.hidden = true;
                moreButton.setAttribute("aria-expanded", "false");
            }
        });
    }

    // Display cart item quantity when cart data is available.
    updateHeaderCartCount();
});

function updateHeaderCartCount() {
    const countElement = document.getElementById("header-cart-count");

    if (!countElement) return;

    try {
        const cart = JSON.parse(
            localStorage.getItem("topStitchCart") || "[]"
        );

        const count = Array.isArray(cart)
            ? cart.reduce((total, item) => {
                const quantity = Number(item.quantity) || 0;
                return total + quantity;
            }, 0)
            : 0;

        countElement.textContent = String(count);
    } catch (error) {
        countElement.textContent = "0";
    }
}
