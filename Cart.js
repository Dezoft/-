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

    const dropdown = document.createElement('div');
    dropdown.className = 'cart__dropdown';
    dropdown.innerHTML = `
        <div class="cart__dropdown__header">
            <p>Ваш заказ</p>
            <button type="button" class="cart__close">&times;</button>
        </div>
        <div class="cart__items"></div>
        <p class="cart__empty">Корзина пока пуста.</p>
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

    function render() {
        localStorage.setItem(CART_KEY, JSON.stringify(cart));

        let totalCount = 0;
        for (let i = 0; i < cart.length; i++) {
            totalCount += cart[i].qty;
        }
        cartCountEl.textContent = totalCount;


        itemsEl.innerHTML = '';

        if (cart.length === 0) {
            emptyEl.style.display = 'block';
            footerEl.style.display = 'none';
            totalEl.textContent = '0 ₽';
            return;
        }

        emptyEl.style.display = 'none';
        footerEl.style.display = 'flex';

        let totalPrice = 0;


        for (let i = 0; i < cart.length; i++) {
            const item = cart[i];
            totalPrice += item.price * item.qty;

            const row = document.createElement('div');
            row.className = 'cart__item';
            row.innerHTML = `
                <img src="${item.img}" alt="${item.name}">
                <div class="cart__item__info">
                    <p class="cart__item__name">${item.name}</p>
                    <p class="cart__item__price">${item.price} ₽</p>
                </div>
                <div class="cart__item__controls">
                    <button type="button" class="cart__qty__btn cart__qty__minus" data-index="${i}">−</button>
                    <span class="cart__qty__value">${item.qty}</span>
                    <button type="button" class="cart__qty__btn cart__qty__plus" data-index="${i}">+</button>
                </div>
                <button type="button" class="cart__item__remove" data-index="${i}">&times;</button>
            `;
            itemsEl.appendChild(row);
        }

        totalEl.textContent = totalPrice + ' ₽';
    }

    const buyButtons = document.querySelectorAll('.buy__button');
    buyButtons.forEach(button => {
        button.addEventListener('click', (e) => {
            const card = e.target.closest('.menu__card');
            const name = card.querySelector('.food__name').textContent.trim();
            const priceText = card.querySelector('.food__price').textContent;
            const price = parseInt(priceText.replace(/\D/g, ''), 10);
            const img = card.querySelector('.food__info img').getAttribute('src');

            let found = false;
            for (let i = 0; i < cart.length; i++) {
                if (cart[i].name === name) {
                    cart[i].qty++;
                    found = true;
                    break;
                }
            }

            if (!found) {
                cart.push({ name: name, price: price, img: img, qty: 1 });
            }

            render();
            dropdown.classList.add('open');
        });
    });

    itemsEl.addEventListener('click', (e) => {
        const target = e.target;
        const index = target.getAttribute('data-index');
        if (index === null) return;

        e.stopPropagation();

        const i = parseInt(index, 10);

        if (target.classList.contains('cart__qty__plus')) {
            cart[i].qty++;
        } else if (target.classList.contains('cart__qty__minus')) {
            cart[i].qty--;
            if (cart[i].qty <= 0) {
                cart.splice(i, 1);
            }
        } else if (target.classList.contains('cart__item__remove')) {
            cart.splice(i, 1);
        }

        render();
    });

    cartContainer.addEventListener('click', () => {
        dropdown.classList.toggle('open');
    });

    closeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        dropdown.classList.remove('open');
    });

    document.addEventListener('click', (e) => {
        if (!cartContainer.contains(e.target)) {
            dropdown.classList.remove('open');
        }
    });

    checkoutBtn.addEventListener('click', (e) => {
        e.stopPropagation(); // Останавливаем всплытие
        if (cart.length === 0) return;
        alert('Спасибо за заказ! Менеджер свяжется с вами.');
        cart = [];
        render();
        dropdown.classList.remove('open');
    });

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

            const filter = btn.getAttribute('data-filter') || 'all';

            menuCards.forEach(card => {
                const category = card.getAttribute('data-category');
                if (filter === 'all' || category === filter) {
                    card.style.display = 'flex';
                } else {
                    card.style.display = 'none';
                }
            });
        });
    });

    render();
});