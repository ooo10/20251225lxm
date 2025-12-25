// 全局状态
let currentBread = {
    type: null,
    basePrice: 0,
    toppings: {
        butter: { quantity: 0, price: 2, name: '黄油' },
        strawberry: { quantity: 0, price: 3, name: '草莓' },
        chips: { quantity: 0, price: 4, name: '巧克力豆' },
        nuts: { quantity: 0, price: 3, name: '坚果' },
        honey: { quantity: 0, price: 2, name: '蜂蜜' },
        cream: { quantity: 0, price: 3, name: '奶油' }
    }
};

let cart = [];
let cartVisible = false;

// 面包类型映射
const breadTypes = {
    basic: { name: '经典原味面包', class: 'basic' },
    chocolate: { name: '巧克力面包', class: 'chocolate' },
    wholewheat: { name: '全麦面包', class: 'wholewheat' }
};

// 选择面包
function selectBread(type, price) {
    currentBread.type = type;
    currentBread.basePrice = price;
    
    // 更新UI选中状态
    document.querySelectorAll('.bread-card').forEach(card => {
        card.classList.remove('selected');
    });
    document.querySelector(`[data-type="${type}"]`).classList.add('selected');
    
    // 更新预览
    updatePreview();
    updatePrice();
}

// 改变配料数量
function changeQuantity(topping, change) {
    const newQuantity = currentBread.toppings[topping].quantity + change;
    
    if (newQuantity >= 0) {
        currentBread.toppings[topping].quantity = newQuantity;
        document.getElementById(`${topping}-qty`).textContent = newQuantity;
        
        // 更新预览和价格
        updatePreview();
        updatePrice();
    }
}

// 更新面包预览
function updatePreview() {
    const previewBase = document.getElementById('previewBase');
    const previewToppings = document.getElementById('previewToppings');
    
    // 清空配料显示
    previewToppings.innerHTML = '';
    
    if (currentBread.type) {
        // 设置面包基础样式
        previewBase.className = `preview-base ${breadTypes[currentBread.type].class}`;
        previewBase.textContent = '';
        
        // 添加配料指示器
        Object.entries(currentBread.toppings).forEach(([topping, data], index) => {
            if (data.quantity > 0) {
                for (let i = 0; i < Math.min(data.quantity, 3); i++) {
                    const indicator = document.createElement('div');
                    indicator.className = 'topping-indicator';
                    indicator.textContent = getToppingEmoji(topping);
                    
                    // 随机分布位置
                    const angle = (360 / 3) * i + (index * 60);
                    const radius = 60;
                    const x = Math.cos(angle * Math.PI / 180) * radius;
                    const y = Math.sin(angle * Math.PI / 180) * radius;
                    
                    indicator.style.left = `calc(50% + ${x}px)`;
                    indicator.style.top = `calc(50% + ${y}px)`;
                    indicator.style.animationDelay = `${i * 0.2}s`;
                    
                    previewToppings.appendChild(indicator);
                }
            }
        });
    } else {
        previewBase.className = 'preview-base';
        previewBase.textContent = '请选择面包基础';
    }
}

// 获取配料emoji
function getToppingEmoji(topping) {
    const emojiMap = {
        butter: '🧈',
        strawberry: '🍓',
        chips: '🍫',
        nuts: '🥜',
        honey: '🍯',
        cream: '🥛'
    };
    return emojiMap[topping] || '•';
}

// 更新价格显示
function updatePrice() {
    const basePrice = currentBread.basePrice;
    const toppingsPrice = Object.values(currentBread.toppings)
        .reduce((total, topping) => total + (topping.quantity * topping.price), 0);
    const totalPrice = basePrice + toppingsPrice;
    
    document.getElementById('basePrice').textContent = basePrice;
    document.getElementById('toppingsPrice').textContent = toppingsPrice;
    document.getElementById('totalPrice').textContent = totalPrice;
}

// 添加到购物车
function addToCart() {
    if (!currentBread.type) {
        showNotification('请先选择面包基础！', 'error');
        return;
    }
    
    const basePrice = currentBread.basePrice;
    const toppingsPrice = Object.values(currentBread.toppings)
        .reduce((total, topping) => total + (topping.quantity * topping.price), 0);
    const totalPrice = basePrice + toppingsPrice;
    
    // 获取配料列表
    const selectedToppings = [];
    Object.entries(currentBread.toppings).forEach(([key, data]) => {
        if (data.quantity > 0) {
            selectedToppings.push(`${data.name} x${data.quantity}`);
        }
    });
    
    const cartItem = {
        id: Date.now(),
        breadType: breadTypes[currentBread.type].name,
        basePrice: basePrice,
        toppings: selectedToppings,
        toppingsPrice: toppingsPrice,
        totalPrice: totalPrice,
        timestamp: new Date().toLocaleString('zh-CN')
    };
    
    cart.push(cartItem);
    updateCartDisplay();
    resetCurrentBread();
    showNotification('已添加到购物车！', 'success');
}

// 更新购物车显示
function updateCartDisplay() {
    const cartItems = document.getElementById('cartItems');
    const cartCount = document.querySelector('.cart-count');
    const cartTotal = document.querySelector('.cart-total');
    
    if (cart.length === 0) {
        cartItems.innerHTML = '<p class="empty-cart">购物车是空的</p>';
        cartCount.textContent = '0';
        cartTotal.textContent = '0';
        return;
    }
    
    let html = '';
    let total = 0;
    
    cart.forEach(item => {
        const toppingsText = item.toppings.length > 0 ? item.toppings.join(', ') : '无配料';
        const seasonalBadge = item.isSeasonal ? '<span class="seasonal-badge-cart">🍂 季节限定</span>' : '';
        
        html += `
            <div class="cart-item">
                <div class="cart-item-info">
                    <div class="cart-item-name">${item.breadType} ${seasonalBadge}</div>
                    <div class="cart-item-details">配料: ${toppingsText}</div>
                    <div class="cart-item-details">添加时间: ${item.timestamp}</div>
                </div>
                <div class="cart-item-price">¥${item.totalPrice}</div>
                <button class="remove-btn" onclick="removeFromCart(${item.id})">移除</button>
            </div>
        `;
        
        total += item.totalPrice;
    });
    
    cartItems.innerHTML = html;
    cartCount.textContent = cart.length;
    cartTotal.textContent = total;
    
    // 检查会员优惠
    setTimeout(() => showMembershipInfo(), 100);
}

// 从购物车移除
function removeFromCart(itemId) {
    cart = cart.filter(item => item.id !== itemId);
    updateCartDisplay();
    showNotification('已从购物车移除', 'info');
}

// 重置当前面包选择
function resetCurrentBread() {
    currentBread = {
        type: null,
        basePrice: 0,
        toppings: {
            butter: { quantity: 0, price: 2, name: '黄油' },
            strawberry: { quantity: 0, price: 3, name: '草莓' },
            chips: { quantity: 0, price: 4, name: '巧克力豆' },
            nuts: { quantity: 0, price: 3, name: '坚果' },
            honey: { quantity: 0, price: 2, name: '蜂蜜' },
            cream: { quantity: 0, price: 3, name: '奶油' }
        }
    };
    
    // 重置UI
    document.querySelectorAll('.bread-card').forEach(card => {
        card.classList.remove('selected');
    });
    
    Object.keys(currentBread.toppings).forEach(topping => {
        document.getElementById(`${topping}-qty`).textContent = '0';
    });
    
    updatePreview();
    updatePrice();
}

// 切换购物车显示
function toggleCart() {
    const cartSection = document.getElementById('cartSection');
    cartVisible = !cartVisible;
    
    if (cartVisible) {
        cartSection.scrollIntoView({ behavior: 'smooth' });
    }
}

// 添加季节限定商品到购物车
function addSeasonalItem(itemName, price) {
    const cartItem = {
        id: Date.now(),
        breadType: itemName,
        basePrice: price,
        toppings: ['季节限定套餐'],
        toppingsPrice: 0,
        totalPrice: price,
        timestamp: new Date().toLocaleString('zh-CN'),
        isSeasonal: true
    };
    
    cart.push(cartItem);
    updateCartDisplay();
    showNotification(`已添加季节限定：${itemName}！`, 'success');
}

// 会员等级计算
function calculateMembershipLevel() {
    const totalSpent = cart.reduce((total, item) => total + item.totalPrice, 0);
    
    if (totalSpent >= 800) {
        return { level: 'gold', name: '黄金会员', discount: 0.85 };
    } else if (totalSpent >= 300) {
        return { level: 'silver', name: '白银会员', discount: 0.9 };
    } else if (totalSpent >= 100) {
        return { level: 'bronze', name: '青铜会员', discount: 0.95 };
    }
    return { level: 'none', name: '普通顾客', discount: 1 };
}

// 显示会员信息
function showMembershipInfo() {
    const membership = calculateMembershipLevel();
    const cartTotal = document.querySelector('.cart-total');
    const originalTotal = cart.reduce((total, item) => total + item.totalPrice, 0);
    
    if (membership.level !== 'none') {
        const discountedTotal = Math.floor(originalTotal * membership.discount);
        const savedAmount = originalTotal - discountedTotal;
        
        if (savedAmount > 0) {
            cartTotal.textContent = discountedTotal;
            showNotification(`${membership.name}已为您节省¥${savedAmount}！`, 'success');
        }
    }
}

// 显示通知
function showNotification(message, type) {
    // 创建通知元素
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? '#00b894' : type === 'error' ? '#ff4757' : '#0984e3'};
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 10px;
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.2);
        z-index: 1000;
        animation: slideIn 0.3s ease;
        max-width: 300px;
    `;
    
    // 添加动画样式
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from {
                transform: translateX(100%);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
        @keyframes slideOut {
            from {
                transform: translateX(0);
                opacity: 1;
            }
            to {
                transform: translateX(100%);
                opacity: 0;
            }
        }
    `;
    document.head.appendChild(style);
    
    document.body.appendChild(notification);
    
    // 3秒后自动消失
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

// 初始化页面
document.addEventListener('DOMContentLoaded', function() {
    updatePreview();
    updatePrice();
    updateCartDisplay();
    
    // 添加一些交互效果
    document.querySelectorAll('.bread-card').forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.animation = 'pulse 0.5s ease';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.animation = '';
        });
    });
    
    // 添加键盘快捷键支持
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            toggleCart();
        }
    });
});

// 添加购物车自动保存到localStorage
window.addEventListener('beforeunload', function() {
    localStorage.setItem('aiBakeryCart', JSON.stringify(cart));
});

// 页面加载时恢复购物车
window.addEventListener('load', function() {
    const savedCart = localStorage.getItem('aiBakeryCart');
    if (savedCart) {
        try {
            cart = JSON.parse(savedCart);
            updateCartDisplay();
        } catch (e) {
            console.log('无法恢复购物车数据');
        }
    }
    
    // 添加平滑滚动
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
    
    // 添加页面滚动动画
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);
    
    // 观察所有section
    document.querySelectorAll('section').forEach(section => {
        section.style.opacity = '0';
        section.style.transform = 'translateY(20px)';
        section.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(section);
    });
});