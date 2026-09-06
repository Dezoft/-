document.addEventListener('DOMContentLoaded', () => {
    const CART_KEY = 'vipVkusKitayaCart';
    let cart = [];

    try {
        cart = JSON.parse(localStorage.getItem(CART_KEY)) || [];
    } catch (e) {
        cart = [];
    }

    const cartContainer = document.getElementById('cart__container');
    const cartCountEl = document.getElementById('cart__count');

    if (!cartContainer || !cartCountEl) return;

    // --- build dropdown markup ---
    const dropdown = document.createElement('div');
    dropdown.className = 'cart__dropdown';
    dropdown.innerHTML = `
        <div class="cart__dropdown__header">
            <p>Ваш заказ</p>
            <button type="button" class="cart__close" aria-label="Закрыть корзину">&times;</button>
        </div>
        <div class="cart__items"></div>
        <p class="cart__empty">Корзина пока пуста. Загляните в меню — там есть чем поживиться.</p>
        <div class="cart__footer">
            <div class="cart__total__row">
                <span>Итого:</span>
                <span class="cart__total">0 ₽</span>
            </div>
            <button type="button" class="cart__checkout">Оформить заказ</button>
        </div>
    `;
    cartContainer.appendChild(dropdown);

    const itemsEl = dropdown.querySelector('.cart__items');
    const emptyEl = dropdown.querySelector('.cart__empty');
    const totalEl = dropdown.querySelector('.cart__total');
    const footerEl = dropdown.querySelector('.cart__footer');
    const closeBtn = dropdown.querySelector('.cart__close');
    const checkoutBtn = dropdown.querySelector('.cart__checkout');

    function saveCart() {
        try {
            localStorage.setItem(CART_KEY, JSON.stringify(cart));
        } catch (e) {
        }
    }

    function updateBadge() {
        const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
        cartCountEl.textContent = totalQty;
    }

    function render() {
        itemsEl.innerHTML = '';

        if (cart.length === 0) {
            emptyEl.style.display = 'block';
            footerEl.style.display = 'none';
        } else {
            emptyEl.style.display = 'none';
            footerEl.style.display = 'flex';

            cart.forEach((item, index) => {
                const row = document.createElement('div');
                row.className = 'cart__item';
                row.innerHTML = `
                    <img src="${item.img}" alt="${item.name}">
                    <div class="cart__item__info">
                        <p class="cart__item__name">${item.name}</p>
                        <p class="cart__item__price">${item.price.toLocaleString('ru-RU')} ₽</p>
                    </div>
                    <div class="cart__item__controls">
                        <button type="button" class="cart__qty__btn cart__qty__minus" data-index="${index}" aria-label="Уменьшить">−</button>
                        <span class="cart__qty__value">${item.qty}</span>
                        <button type="button" class="cart__qty__btn cart__qty__plus" data-index="${index}" aria-label="Увеличить">+</button>
                    </div>
                    <button type="button" class="cart__item__remove" data-index="${index}" aria-label="Удалить товар">&times;</button>
                `;
                itemsEl.appendChild(row);
            });
        }

        const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
        totalEl.textContent = total.toLocaleString('ru-RU') + ' ₽';

        updateBadge();
        saveCart();
    }

    function addItem(name, price, img) {
        const existing = cart.find(item => item.name === name);
        if (existing) {
            existing.qty += 1;
        } else {
            cart.push({ name, price, img, qty: 1 });
        }
        render();
        openCart();
    }

    function openCart() {
        dropdown.classList.add('open');
    }

    function closeCart() {
        dropdown.classList.remove('open');
    }

    document.querySelectorAll('.menu__card').forEach(card => {
        const btn = card.querySelector('.buy__button');
        const nameEl = card.querySelector('.food__name');
        const priceEl = card.querySelector('.food__price');
        const imgEl = card.querySelector('.food__info img');

        if (!btn || !nameEl || !priceEl || !imgEl) return;

        const name = nameEl.textContent.trim();
        const price = parseInt(priceEl.textContent.replace(/\D/g, ''), 10) || 0;
        const img = imgEl.getAttribute('src');

        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            addItem(name, price, img);
        });
    });

    itemsEl.addEventListener('click', (e) => {
        const target = e.target;
        const index = target.dataset.index;
        if (index === undefined) return;

        e.stopPropagation();

        const i = parseInt(index, 10);

        if (target.classList.contains('cart__qty__plus')) {
            cart[i].qty += 1;
        } else if (target.classList.contains('cart__qty__minus')) {
            cart[i].qty -= 1;
            if (cart[i].qty <= 0) cart.splice(i, 1);
        } else if (target.classList.contains('cart__item__remove')) {
            cart.splice(i, 1);
        }
        render();
    });

    cartContainer.addEventListener('click', (e) => {
        if (e.target.closest('.cart__dropdown')) return;
        dropdown.classList.toggle('open');
    });

    closeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        closeCart();
    });

    checkoutBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (cart.length === 0) return;
        alert('Спасибо за заказ! Наш менеджер свяжется с вами в ближайшее время для подтверждения.');
        cart = [];
        render();
        closeCart();
    });

    document.addEventListener('click', (e) => {
        if (!cartContainer.contains(e.target)) {
            closeCart();
        }
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeCart();
    });

    render();

    const scrollTopBtn = document.getElementById('scroll__top__button');
    if (scrollTopBtn) {
        scrollTopBtn.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    const filterButtons = document.querySelectorAll('.menu__select button');
    const menuCards = document.querySelectorAll('.menu__card');

    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            filterButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const filter = btn.dataset.filter || 'all';

            menuCards.forEach(card => {
                const matches = filter === 'all' || card.dataset.category === filter;
                card.style.display = matches ? '' : 'none';
            });
        });
    });
});