(function () {
    "use strict";

    const CURRENCY = "₹";
    const API_BASE = window.location.protocol === "file:" ? "http://localhost:8080" : "";
    const DAYS = [
        "SUNDAY",
        "MONDAY",
        "TUESDAY",
        "WEDNESDAY",
        "THURSDAY",
        "FRIDAY",
        "SATURDAY"
    ];

    const DAY_LABELS = {
        MONDAY: "Monday",
        TUESDAY: "Tuesday",
        WEDNESDAY: "Wednesday",
        THURSDAY: "Thursday",
        FRIDAY: "Friday",
        SATURDAY: "Saturday",
        SUNDAY: "Sunday"
    };

    // Sample catalog matching sql/setup.sql, used ONLY when Java/MySQL server is offline (Preview Mode)
    const SAMPLE_ITEMS = [
        { id: 1, name: "Aloo Tikki Burger", category: "Snacks", originalPrice: 90, discountPercent: 10, available: true },
        { id: 2, name: "Berry Mint Cooler", category: "Beverages", originalPrice: 75, discountPercent: 0, available: true },
        { id: 3, name: "Butter Chicken Bowl", category: "Mains", originalPrice: 210, discountPercent: 15, available: true },
        { id: 4, name: "Cheese Garlic Bread", category: "Snacks", originalPrice: 110, discountPercent: 0, available: true },
        { id: 5, name: "Chocolate Lava Cake", category: "Desserts", originalPrice: 120, discountPercent: 20, available: true },
        { id: 6, name: "Classic Cold Coffee", category: "Beverages", originalPrice: 95, discountPercent: 10, available: true },
        { id: 7, name: "Crispy Paneer Wrap", category: "Mains", originalPrice: 150, discountPercent: 10, available: true },
        { id: 8, name: "Dal Makhani Combo", category: "Combos", originalPrice: 195, discountPercent: 12, available: true },
        { id: 9, name: "Filter Coffee", category: "Beverages", originalPrice: 50, discountPercent: 0, available: true },
        { id: 10, name: "French Fries", category: "Snacks", originalPrice: 85, discountPercent: 0, available: true },
        { id: 11, name: "Grilled Veg Sandwich", category: "Snacks", originalPrice: 115, discountPercent: 15, available: true },
        { id: 12, name: "Gulab Jamun (2 pcs)", category: "Desserts", originalPrice: 65, discountPercent: 0, available: false },
        { id: 13, name: "Hakka Noodles", category: "Mains", originalPrice: 145, discountPercent: 10, available: true },
        { id: 14, name: "Lemon Iced Tea", category: "Beverages", originalPrice: 70, discountPercent: 5, available: true },
        { id: 15, name: "Mango Smoothie", category: "Beverages", originalPrice: 105, discountPercent: 0, available: false },
        { id: 16, name: "Masala Chai", category: "Beverages", originalPrice: 40, discountPercent: 0, available: true },
        { id: 17, name: "Masala Dosa", category: "Mains", originalPrice: 125, discountPercent: 10, available: true },
        { id: 18, name: "Mint Mojito", category: "Beverages", originalPrice: 85, discountPercent: 15, available: true },
        { id: 19, name: "Paneer Tikka Rice Bowl", category: "Mains", originalPrice: 185, discountPercent: 10, available: true },
        { id: 20, name: "Pav Bhaji", category: "Mains", originalPrice: 130, discountPercent: 0, available: true },
        { id: 21, name: "Samosa Platter", category: "Snacks", originalPrice: 60, discountPercent: 10, available: true },
        { id: 22, name: "Special Thali", category: "Combos", originalPrice: 240, discountPercent: 15, available: true },
        { id: 23, name: "Strawberry Sundae", category: "Desserts", originalPrice: 110, discountPercent: 10, available: false },
        { id: 24, name: "Veg Biryani", category: "Mains", originalPrice: 170, discountPercent: 10, available: true },
        { id: 25, name: "Veg Momos (6 pcs)", category: "Snacks", originalPrice: 95, discountPercent: 0, available: true }
    ].map((item) => {
        const discountAmount = Math.round((item.originalPrice * item.discountPercent / 100 + Number.EPSILON) * 100) / 100;
        const finalPrice = Math.round((item.originalPrice - discountAmount + Number.EPSILON) * 100) / 100;
        return { ...item, discountAmount, finalPrice };
    });

    const SAMPLE_DAILY_IDS = {
        MONDAY: [1, 6, 7, 10, 14, 16, 17, 21, 12],
        TUESDAY: [2, 4, 10, 11, 16, 20, 21, 25, 15],
        WEDNESDAY: [3, 5, 6, 8, 13, 18, 19, 24, 23],
        THURSDAY: [1, 4, 7, 9, 14, 17, 22, 25, 12],
        FRIDAY: [3, 5, 8, 11, 13, 18, 20, 24, 15],
        SATURDAY: [1, 2, 4, 5, 6, 10, 19, 22, 23],
        SUNDAY: [3, 7, 8, 9, 16, 17, 21, 22, 24, 12]
    };

    const state = {
        today: DAYS[new Date().getDay()],
        activeDay: DAYS[new Date().getDay()],
        searchQuery: "",
        menuItems: [],
        // Map of menuItemId -> { item, quantity, rawQuantityText, isValidQty }
        cart: new Map(),
        isSubmitting: false,
        previewMode: false,
        previewOrders: []
    };

    // DOM elements
    const loadingScreen = document.getElementById("loading-screen");
    const themeToggleBtn = document.getElementById("theme-toggle");
    const themeIcon = document.getElementById("theme-icon");
    const themeLabel = document.getElementById("theme-label");

    const statusBanner = document.getElementById("status-banner");
    const statusMessage = document.getElementById("status-message");
    const statusCloseBtn = document.getElementById("status-close");

    const dayTabs = document.getElementById("day-tabs");
    const activeDayLabel = document.getElementById("active-day-label");
    const menuCountLabel = document.getElementById("menu-count-label");
    const menuSearchInput = document.getElementById("menu-search");
    const menuGrid = document.getElementById("menu-grid");

    const tokenInput = document.getElementById("token-input");
    const nextTokenBtn = document.getElementById("next-token-btn");
    const clearOrderBtn = document.getElementById("clear-order-btn");
    const selectedCountBadge = document.getElementById("selected-count-badge");
    const orderItemsList = document.getElementById("order-items-list");
    const summarySubtotal = document.getElementById("summary-subtotal");
    const summaryDiscount = document.getElementById("summary-discount");
    const summaryTotal = document.getElementById("summary-total");
    const orderErrorBox = document.getElementById("order-error-box");
    const confirmOrderBtn = document.getElementById("confirm-order-btn");

    const mobileCartBar = document.getElementById("mobile-cart-bar");
    const mobileCartCount = document.getElementById("mobile-cart-count");
    const mobileCartTotal = document.getElementById("mobile-cart-total");
    const mobileJumpBtn = document.getElementById("mobile-jump-btn");
    const orderPanel = document.querySelector(".order-panel");

    const receiptModal = document.getElementById("receipt-modal");
    const closeReceiptBtn = document.getElementById("close-receipt-btn");
    const printReceiptBtn = document.getElementById("print-receipt-btn");
    const newOrderBtn = document.getElementById("new-order-btn");

    const historyBtn = document.getElementById("history-btn");
    const historyModal = document.getElementById("history-modal");
    const closeHistoryBtn = document.getElementById("close-history-btn");
    const historyList = document.getElementById("history-list");

    // ------------------------------------------------------------------------
    // Initialization
    // ------------------------------------------------------------------------
    document.addEventListener("DOMContentLoaded", init);

    async function init() {
        const startTime = Date.now();
        initTheme();
        bindEvents();
        highlightDayTabs();

        await Promise.all([
            loadMenuForDay(state.activeDay),
            fetchSuggestedToken()
        ]);

        // Keep the MealMint splash screen visible briefly so the transition feels smooth
        const elapsed = Date.now() - startTime;
        const remaining = Math.max(0, 750 - elapsed);
        setTimeout(() => {
            loadingScreen.classList.add("fade-out");
        }, remaining);
    }

    function bindEvents() {
        themeToggleBtn.addEventListener("click", toggleTheme);

        statusCloseBtn.addEventListener("click", () => {
            statusBanner.classList.add("hidden");
        });

        dayTabs.addEventListener("click", (event) => {
            const btn = event.target.closest(".day-tab");
            if (!btn) return;
            const day = btn.dataset.day;
            if (day && day !== state.activeDay) {
                state.activeDay = day;
                highlightDayTabs();
                loadMenuForDay(day);
            }
        });

        menuSearchInput.addEventListener("input", (event) => {
            state.searchQuery = event.target.value.trim().toLowerCase();
            renderMenuGrid();
        });

        nextTokenBtn.addEventListener("click", fetchSuggestedToken);
        clearOrderBtn.addEventListener("click", clearOrder);
        confirmOrderBtn.addEventListener("click", submitOrder);

        mobileJumpBtn.addEventListener("click", () => {
            orderPanel.scrollIntoView({ behavior: "smooth", block: "start" });
        });

        closeReceiptBtn.addEventListener("click", () => closeModal(receiptModal));
        printReceiptBtn.addEventListener("click", () => window.print());
        newOrderBtn.addEventListener("click", async () => {
            closeModal(receiptModal);
            clearOrder();
            await fetchSuggestedToken();
        });

        historyBtn.addEventListener("click", openHistoryModal);
        closeHistoryBtn.addEventListener("click", () => closeModal(historyModal));

        [receiptModal, historyModal].forEach((modal) => {
            modal.addEventListener("click", (event) => {
                if (event.target === modal) {
                    closeModal(modal);
                }
            });
        });

        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape") {
                closeModal(receiptModal);
                closeModal(historyModal);
            }
        });
    }

    // ------------------------------------------------------------------------
    // Theme Management
    // ------------------------------------------------------------------------
    function initTheme() {
        const current = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
        applyTheme(current);
    }

    function toggleTheme() {
        const current = document.documentElement.getAttribute("data-theme");
        const next = current === "dark" ? "light" : "dark";
        applyTheme(next);
    }

    function applyTheme(theme) {
        document.documentElement.setAttribute("data-theme", theme);
        try {
            localStorage.setItem("mealmint-theme", theme);
            sessionStorage.setItem("mealmint-theme", theme);
        } catch (e) {
            // Ignore storage restrictions
        }

        if (theme === "dark") {
            themeIcon.textContent = "☀️";
            themeLabel.textContent = "Light Mode";
        } else {
            themeIcon.textContent = "🌙";
            themeLabel.textContent = "Dark Mode";
        }
    }

    // ------------------------------------------------------------------------
    // Menu Loading & Rendering (A-Z)
    // ------------------------------------------------------------------------
    function highlightDayTabs() {
        const tabs = dayTabs.querySelectorAll(".day-tab");
        tabs.forEach((tab) => {
            const day = tab.dataset.day;
            tab.classList.toggle("active", day === state.activeDay);
            tab.classList.toggle("is-today", day === state.today);
        });
        const suffix = state.activeDay === state.today ? " (Today)" : "";
        activeDayLabel.textContent = `${DAY_LABELS[state.activeDay]} Menu${suffix}`;
    }

    async function loadMenuForDay(day) {
        menuGrid.innerHTML = `<p class="empty-order-msg">Loading ${DAY_LABELS[day]} menu...</p>`;
        try {
            const response = await fetch(`${API_BASE}/api/menu?day=${encodeURIComponent(day)}`);
            const data = await response.json();
            if (!response.ok) {
                throw new Error(data.error || "Unable to load menu.");
            }

            state.previewMode = false;
            // Guarantee strict A-Z ordering on the frontend as well
            state.menuItems = (data.items || []).slice().sort((a, b) =>
                a.name.localeCompare(b.name, undefined, { sensitivity: "base" })
            );
            renderMenuGrid();
        } catch (err) {
            activatePreviewMode();
            const dayIds = SAMPLE_DAILY_IDS[day] || [];
            state.menuItems = SAMPLE_ITEMS
                .filter((item) => dayIds.includes(item.id))
                .sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: "base" }));
            renderMenuGrid();
        }
    }

    function activatePreviewMode() {
        if (!state.previewMode) {
            state.previewMode = true;
            showStatusBanner(
                "Preview Mode: Java/MySQL server is not running on port 8080. Showing sample menus; start Main.java to save orders in MySQL.",
                true
            );
        }
    }

    function renderMenuGrid() {
        const filtered = state.menuItems.filter((item) => {
            if (!state.searchQuery) return true;
            return (
                item.name.toLowerCase().includes(state.searchQuery) ||
                item.category.toLowerCase().includes(state.searchQuery)
            );
        });

        menuCountLabel.textContent = `${filtered.length} item${filtered.length === 1 ? "" : "s"}`;

        if (filtered.length === 0) {
            menuGrid.innerHTML = `<p class="empty-order-msg">No food items match your search for ${DAY_LABELS[state.activeDay]}.</p>`;
            return;
        }

        menuGrid.innerHTML = "";
        filtered.forEach((item) => {
            const card = createMenuCard(item);
            menuGrid.appendChild(card);
        });
    }

    function createMenuCard(item) {
        const card = document.createElement("article");
        card.className = "menu-card" + (item.available ? "" : " unavailable");

        const hasDiscount = Number(item.discountPercent) > 0;
        const cartEntry = state.cart.get(item.id);
        const currentQty = cartEntry && cartEntry.isValidQty ? cartEntry.quantity : 0;

        // Top badges
        const topDiv = document.createElement("div");
        topDiv.className = "card-top";

        const catBadge = document.createElement("span");
        catBadge.className = "category-badge";
        catBadge.textContent = item.category;
        topDiv.appendChild(catBadge);

        if (!item.available) {
            const unavailBadge = document.createElement("span");
            unavailBadge.className = "unavailable-badge";
            unavailBadge.textContent = "Unavailable";
            topDiv.appendChild(unavailBadge);
        } else if (hasDiscount) {
            const discBadge = document.createElement("span");
            discBadge.className = "discount-badge";
            discBadge.textContent = `${formatPercent(item.discountPercent)}% OFF`;
            topDiv.appendChild(discBadge);
        }

        // Body
        const bodyDiv = document.createElement("div");

        const title = document.createElement("h3");
        title.className = "card-title";
        title.textContent = item.name;
        bodyDiv.appendChild(title);

        const priceBlock = document.createElement("div");
        priceBlock.className = "price-block";

        const finalPriceEl = document.createElement("span");
        finalPriceEl.className = "final-price";
        finalPriceEl.textContent = formatMoney(item.finalPrice);
        priceBlock.appendChild(finalPriceEl);

        if (hasDiscount) {
            const origPriceEl = document.createElement("span");
            origPriceEl.className = "original-price-strike";
            origPriceEl.textContent = formatMoney(item.originalPrice);
            priceBlock.appendChild(origPriceEl);
        }

        bodyDiv.appendChild(priceBlock);

        const savingsHint = document.createElement("p");
        savingsHint.className = "savings-hint";
        if (!item.available) {
            savingsHint.textContent = "Currently out of stock at the counter";
        } else if (hasDiscount) {
            savingsHint.textContent = `Original ${formatMoney(item.originalPrice)} • Save ${formatMoney(item.discountAmount)}`;
        } else {
            savingsHint.textContent = `Original ${formatMoney(item.originalPrice)} • No discount`;
        }
        bodyDiv.appendChild(savingsHint);

        // Action area
        const actionDiv = document.createElement("div");
        actionDiv.className = "card-action";

        if (!item.available) {
            const disabledBtn = document.createElement("button");
            disabledBtn.type = "button";
            disabledBtn.className = "btn btn-secondary btn-block";
            disabledBtn.disabled = true;
            disabledBtn.textContent = "Unavailable";
            actionDiv.appendChild(disabledBtn);
        } else if (currentQty === 0) {
            const addBtn = document.createElement("button");
            addBtn.type = "button";
            addBtn.className = "btn btn-primary btn-block";
            addBtn.textContent = "+ Add to Order";
            addBtn.addEventListener("click", () => setItemQuantity(item, 1));
            actionDiv.appendChild(addBtn);
        } else {
            actionDiv.appendChild(createQuantityStepper(item, cartEntry));
        }

        card.appendChild(topDiv);
        card.appendChild(bodyDiv);
        card.appendChild(actionDiv);
        return card;
    }

    function createQuantityStepper(item, cartEntry) {
        const stepper = document.createElement("div");
        stepper.className = "qty-stepper";

        const minusBtn = document.createElement("button");
        minusBtn.type = "button";
        minusBtn.className = "qty-btn";
        minusBtn.setAttribute("aria-label", `Decrease quantity for ${item.name}`);
        minusBtn.textContent = "−";
        minusBtn.addEventListener("click", () => {
            const nextQty = (cartEntry.isValidQty ? cartEntry.quantity : 1) - 1;
            setItemQuantity(item, nextQty);
        });

        const input = document.createElement("input");
        input.type = "text";
        input.inputMode = "numeric";
        input.className = "qty-input" + (cartEntry.isValidQty ? "" : " is-invalid");
        input.setAttribute("aria-label", `Quantity for ${item.name}`);
        input.value = cartEntry.rawQuantityText;
        input.addEventListener("change", (event) => {
            handleManualQuantityInput(item, event.target.value);
        });

        const plusBtn = document.createElement("button");
        plusBtn.type = "button";
        plusBtn.className = "qty-btn";
        plusBtn.setAttribute("aria-label", `Increase quantity for ${item.name}`);
        plusBtn.textContent = "+";
        plusBtn.addEventListener("click", () => {
            const nextQty = (cartEntry.isValidQty ? cartEntry.quantity : 0) + 1;
            setItemQuantity(item, nextQty);
        });

        stepper.appendChild(minusBtn);
        stepper.appendChild(input);
        stepper.appendChild(plusBtn);
        return stepper;
    }

    // ------------------------------------------------------------------------
    // Customer Order & Running Bill
    // ------------------------------------------------------------------------
    function setItemQuantity(item, quantity) {
        if (!item.available) {
            showOrderError(`"${item.name}" is unavailable and cannot be added to an order.`);
            return;
        }
        hideOrderError();

        if (quantity <= 0) {
            state.cart.delete(item.id);
        } else {
            state.cart.set(item.id, {
                item,
                quantity,
                rawQuantityText: String(quantity),
                isValidQty: true
            });
        }

        renderMenuGrid();
        renderOrderPanel();
    }

    function handleManualQuantityInput(item, rawText) {
        const trimmed = rawText.trim();
        const isWholePositive = /^[1-9]\d*$/.test(trimmed);

        if (!isWholePositive) {
            state.cart.set(item.id, {
                item,
                quantity: 0,
                rawQuantityText: rawText,
                isValidQty: false
            });
            showOrderError(`Invalid quantity "${rawText}" for ${item.name}. Enter a whole number of 1 or more.`);
            renderOrderPanel();
            return;
        }

        const parsed = Number(trimmed);
        if (parsed > 500) {
            state.cart.set(item.id, {
                item,
                quantity: 0,
                rawQuantityText: rawText,
                isValidQty: false
            });
            showOrderError(`Quantity for ${item.name} cannot exceed 500.`);
            renderOrderPanel();
            return;
        }

        hideOrderError();
        state.cart.set(item.id, {
            item,
            quantity: parsed,
            rawQuantityText: String(parsed),
            isValidQty: true
        });
        renderMenuGrid();
        renderOrderPanel();
    }

    function renderOrderPanel() {
        const entries = Array.from(state.cart.values());
        selectedCountBadge.textContent = String(entries.length);

        if (entries.length === 0) {
            orderItemsList.innerHTML = `
                <p class="empty-order-msg">
                    Select available food items from the menu to start building a bill.
                </p>`;
            updateTotalsDisplay(0, 0, 0, 0);
            return;
        }

        orderItemsList.innerHTML = "";

        let totalCount = 0;
        let subtotalSum = 0;
        let discountSum = 0;
        let finalSum = 0;

        entries.forEach((entry) => {
            const { item, quantity, rawQuantityText, isValidQty } = entry;
            const safeQty = isValidQty ? quantity : 0;

            const lineSubtotal = round2(Number(item.originalPrice) * safeQty);
            const lineDiscount = round2(Number(item.discountAmount) * safeQty);
            const lineTotal = round2(lineSubtotal - lineDiscount);

            totalCount += safeQty;
            subtotalSum = round2(subtotalSum + lineSubtotal);
            discountSum = round2(discountSum + lineDiscount);
            finalSum = round2(finalSum + lineTotal);

            const row = document.createElement("div");
            row.className = "order-line";

            const top = document.createElement("div");
            top.className = "order-line-top";

            const nameSpan = document.createElement("span");
            nameSpan.className = "order-line-name";
            nameSpan.textContent = item.name;

            const removeBtn = document.createElement("button");
            removeBtn.type = "button";
            removeBtn.className = "remove-line-btn";
            removeBtn.textContent = "Remove";
            removeBtn.addEventListener("click", () => setItemQuantity(item, 0));

            top.appendChild(nameSpan);
            top.appendChild(removeBtn);

            const meta = document.createElement("div");
            meta.className = "order-line-meta";
            if (!item.available) {
                meta.textContent = "Unavailable — remove before confirming";
            } else if (!isValidQty) {
                meta.textContent = "Invalid quantity — enter 1 or more";
            } else if (Number(item.discountPercent) > 0) {
                meta.textContent =
                    `${formatMoney(item.originalPrice)} × ${safeQty} = ${formatMoney(lineSubtotal)} ` +
                    `| Disc: -${formatMoney(lineDiscount)}`;
            } else {
                meta.textContent = `${formatMoney(item.originalPrice)} × ${safeQty}`;
            }

            const bottom = document.createElement("div");
            bottom.className = "order-line-bottom";

            const stepper = createQuantityStepper(item, {
                item,
                quantity: safeQty,
                rawQuantityText,
                isValidQty
            });

            const lineTotalEl = document.createElement("span");
            lineTotalEl.className = "order-line-total";
            lineTotalEl.textContent = formatMoney(lineTotal);

            bottom.appendChild(stepper);
            bottom.appendChild(lineTotalEl);

            row.appendChild(top);
            row.appendChild(meta);
            row.appendChild(bottom);
            orderItemsList.appendChild(row);
        });

        updateTotalsDisplay(totalCount, subtotalSum, discountSum, finalSum);
    }

    function updateTotalsDisplay(totalCount, subtotal, discount, finalTotal) {
        summarySubtotal.textContent = formatMoney(subtotal);
        summaryDiscount.textContent = `-${formatMoney(discount)}`;
        summaryTotal.textContent = formatMoney(finalTotal);

        if (totalCount > 0) {
            mobileCartBar.classList.remove("hidden");
            mobileCartCount.textContent = `${totalCount} item${totalCount === 1 ? "" : "s"}`;
            mobileCartTotal.textContent = formatMoney(finalTotal);
        } else {
            mobileCartBar.classList.add("hidden");
        }
    }

    function clearOrder() {
        state.cart.clear();
        hideOrderError();
        renderMenuGrid();
        renderOrderPanel();
    }

    async function fetchSuggestedToken() {
        try {
            const response = await fetch(`${API_BASE}/api/orders/next-token`);
            const data = await response.json();
            if (response.ok && data.tokenNumber) {
                tokenInput.value = data.tokenNumber;
                return;
            }
        } catch (err) {
            // Fall back to local suggested token in preview mode
        }
        let nextNum = 101 + state.previewOrders.length;
        const used = new Set(state.previewOrders.map((o) => o.tokenNumber));
        while (used.has(`MM-${nextNum}`)) {
            nextNum++;
        }
        tokenInput.value = `MM-${nextNum}`;
    }

    async function submitOrder() {
        if (state.isSubmitting) return;
        hideOrderError();

        const tokenNumber = tokenInput.value.trim();
        if (!tokenNumber) {
            showOrderError("Please enter a unique token number for this customer order.");
            tokenInput.focus();
            return;
        }
        if (!/^[A-Za-z0-9_-]{1,30}$/.test(tokenNumber)) {
            showOrderError("Token number may only use letters, numbers, hyphens (-), or underscores (_).");
            tokenInput.focus();
            return;
        }

        const entries = Array.from(state.cart.values());
        if (entries.length === 0) {
            showOrderError("Please select at least one available food item before confirming.");
            return;
        }

        for (const entry of entries) {
            if (!entry.item.available) {
                showOrderError(`"${entry.item.name}" is unavailable. Please remove it from the order.`);
                return;
            }
            if (!entry.isValidQty || entry.quantity < 1) {
                showOrderError(`Please enter a valid quantity (1 or more) for "${entry.item.name}".`);
                return;
            }
        }

        const payload = {
            tokenNumber,
            dayOfWeek: state.activeDay,
            items: entries.map((e) => ({
                menuItemId: e.item.id,
                quantity: e.quantity
            }))
        };

        state.isSubmitting = true;
        confirmOrderBtn.disabled = true;
        confirmOrderBtn.textContent = "Saving Order...";

        try {
            if (!state.previewMode) {
                const response = await fetch(`${API_BASE}/api/orders`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(payload)
                });
                const data = await response.json();
                if (!response.ok) {
                    throw new Error(data.error || "Could not confirm order.");
                }

                showStatusBanner(`Order ${data.tokenNumber} saved to MySQL successfully!`, true);
                openReceiptModal(data);
                return;
            }
        } catch (err) {
            // Only fall back to preview order if network failed; real validation errors (400/409) should surface!
            if (!(err instanceof TypeError)) {
                showOrderError(err.message || "Failed to save order.");
                state.isSubmitting = false;
                confirmOrderBtn.disabled = false;
                confirmOrderBtn.textContent = "Confirm Order & Generate Receipt";
                return;
            }
            activatePreviewMode();
        } finally {
            state.isSubmitting = false;
            confirmOrderBtn.disabled = false;
            confirmOrderBtn.textContent = "Confirm Order & Generate Receipt";
        }

        // Preview mode local receipt generation (when Java/MySQL server is not running)
        if (state.previewOrders.some((o) => o.tokenNumber === tokenNumber)) {
            showOrderError(`Token number '${tokenNumber}' is already in use. Please enter a unique token.`);
            return;
        }
        const previewReceipt = buildPreviewReceipt(tokenNumber, state.activeDay, entries);
        state.previewOrders.unshift(previewReceipt);
        showStatusBanner(`Preview receipt ${previewReceipt.tokenNumber} generated (start Java server to save to MySQL).`, true);
        openReceiptModal(previewReceipt);
    }

    function buildPreviewReceipt(tokenNumber, dayOfWeek, entries) {
        let subtotalAmount = 0;
        let discountAmount = 0;
        let finalTotal = 0;

        const items = entries.map(({ item, quantity }) => {
            const lineSubtotal = round2(item.originalPrice * quantity);
            const lineDiscount = round2(item.discountAmount * quantity);
            const lineTotal = round2(lineSubtotal - lineDiscount);
            subtotalAmount = round2(subtotalAmount + lineSubtotal);
            discountAmount = round2(discountAmount + lineDiscount);
            finalTotal = round2(finalTotal + lineTotal);
            return {
                menuItemId: item.id,
                itemName: item.name,
                quantity,
                unitOriginalPrice: item.originalPrice,
                unitDiscountPercent: item.discountPercent,
                unitDiscountAmount: item.discountAmount,
                unitFinalPrice: item.finalPrice,
                lineSubtotal,
                lineDiscount,
                lineTotal
            };
        });

        return {
            orderId: state.previewOrders.length + 1,
            tokenNumber,
            dayOfWeek,
            subtotalAmount,
            discountAmount,
            finalTotal,
            createdAt: new Date().toLocaleString(),
            isPreview: true,
            items
        };
    }

    // ------------------------------------------------------------------------
    // Receipt & Recent Orders Modals
    // ------------------------------------------------------------------------
    function openReceiptModal(receipt) {
        document.getElementById("rcp-token").textContent = receipt.tokenNumber;
        document.getElementById("rcp-datetime").textContent = receipt.createdAt || new Date().toLocaleString();
        document.getElementById("rcp-day").textContent = DAY_LABELS[receipt.dayOfWeek] || receipt.dayOfWeek;

        const tbody = document.getElementById("rcp-items-body");
        tbody.innerHTML = "";

        (receipt.items || []).forEach((line) => {
            const tr = document.createElement("tr");

            const tdName = document.createElement("td");
            tdName.textContent = line.itemName;

            const tdQty = document.createElement("td");
            tdQty.className = "num";
            tdQty.textContent = String(line.quantity);

            const tdPrice = document.createElement("td");
            tdPrice.className = "num";
            tdPrice.textContent = formatMoney(line.lineSubtotal);

            const tdDisc = document.createElement("td");
            tdDisc.className = "num";
            tdDisc.textContent = Number(line.lineDiscount) > 0
                ? `-${formatMoney(line.lineDiscount)}`
                : formatMoney(0);

            const tdTotal = document.createElement("td");
            tdTotal.className = "num";
            tdTotal.textContent = formatMoney(line.lineTotal);

            tr.appendChild(tdName);
            tr.appendChild(tdQty);
            tr.appendChild(tdPrice);
            tr.appendChild(tdDisc);
            tr.appendChild(tdTotal);
            tbody.appendChild(tr);
        });

        document.getElementById("rcp-subtotal").textContent = formatMoney(receipt.subtotalAmount);
        document.getElementById("rcp-discount").textContent = `-${formatMoney(receipt.discountAmount)}`;
        document.getElementById("rcp-final").textContent = formatMoney(receipt.finalTotal);

        const footerNote = document.getElementById("rcp-footer-note");
        if (footerNote) {
            footerNote.textContent = receipt.isPreview
                ? "Preview Receipt (not saved to MySQL — start Main.java to persist orders)."
                : "Thank you for dining with MealMint! Please keep your token handy.";
        }

        receiptModal.classList.remove("hidden");
    }

    async function openHistoryModal() {
        historyModal.classList.remove("hidden");
        historyList.innerHTML = `<p class="empty-order-msg">Loading recent orders...</p>`;

        try {
            let orders = state.previewOrders;
            if (!state.previewMode) {
                const response = await fetch(`${API_BASE}/api/orders?limit=15`);
                const data = await response.json();
                if (!response.ok) {
                    throw new Error(data.error || "Unable to fetch recent orders.");
                }
                orders = data.orders || [];
            }
            if (orders.length === 0) {
                historyList.innerHTML = `<p class="empty-order-msg">No orders have been placed yet.</p>`;
                return;
            }

            historyList.innerHTML = "";
            orders.forEach((order) => {
                const row = document.createElement("div");
                row.className = "history-item";

                const info = document.createElement("div");
                const title = document.createElement("strong");
                title.textContent = `Token ${order.tokenNumber} — ${formatMoney(order.finalTotal)}`;

                const meta = document.createElement("div");
                meta.className = "history-item-meta";
                const itemCount = (order.items || []).reduce((acc, i) => acc + i.quantity, 0);
                meta.textContent = `${order.createdAt} • ${DAY_LABELS[order.dayOfWeek] || order.dayOfWeek} • ${itemCount} item(s)`;

                info.appendChild(title);
                info.appendChild(meta);

                const viewBtn = document.createElement("button");
                viewBtn.type = "button";
                viewBtn.className = "btn btn-secondary btn-sm";
                viewBtn.textContent = "View / Print Receipt";
                viewBtn.addEventListener("click", () => {
                    closeModal(historyModal);
                    openReceiptModal(order);
                });

                row.appendChild(info);
                row.appendChild(viewBtn);
                historyList.appendChild(row);
            });
        } catch (err) {
            historyList.innerHTML = `<p class="empty-order-msg">${err.message}</p>`;
        }
    }

    function closeModal(modal) {
        modal.classList.add("hidden");
    }

    // ------------------------------------------------------------------------
    // Helpers
    // ------------------------------------------------------------------------
    function showOrderError(msg) {
        orderErrorBox.textContent = msg;
        orderErrorBox.classList.remove("hidden");
    }

    function hideOrderError() {
        orderErrorBox.textContent = "";
        orderErrorBox.classList.add("hidden");
    }

    function showStatusBanner(msg, isSuccess) {
        statusMessage.textContent = msg;
        statusBanner.classList.toggle("success", Boolean(isSuccess));
        statusBanner.classList.remove("hidden");
    }

    function round2(num) {
        return Math.round((Number(num) + Number.EPSILON) * 100) / 100;
    }

    function formatMoney(value) {
        return CURRENCY + round2(value).toFixed(2);
    }

    function formatPercent(value) {
        const num = Number(value);
        return Number.isInteger(num) ? String(num) : num.toFixed(1);
    }
})();
