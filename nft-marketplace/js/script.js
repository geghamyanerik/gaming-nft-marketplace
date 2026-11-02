// ===== Load Header & Footer =====
async function loadComponent(id, path) {
    try {
        const response = await fetch(path);
        const html = await response.text();
        document.getElementById(id).innerHTML = html;
        highlightActiveNav();
    } catch (error) {
        console.error('Error loading component:', error);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('header')) {
        loadComponent('header', 'components/header.html');
    }
    if (document.getElementById('footer')) {
        loadComponent('footer', 'components/footer.html');
    }
});

// ===== Highlight Active Navigation =====
function highlightActiveNav() {
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.nav-link').forEach(link => {
        const href = link.getAttribute('href');
        if (href === currentPage) {
            link.classList.add('active');
        }
    });
}

// ===== Wallet Modal =====
function openWalletModal() {
    document.getElementById('walletModal').classList.add('active');
}

function closeWalletModal() {
    document.getElementById('walletModal').classList.remove('active');
}

function connectWallet(walletName) {
    alert(`Connecting to ${walletName}...\n\nMetaMask will ask you to approve the connection.`);
    closeWalletModal();
}

// ===== Sell Modal =====
function showSellModal() {
    document.getElementById('sellModal').classList.add('active');
}

function closeSellModal() {
    document.getElementById('sellModal').classList.remove('active');
}

function confirmSale() {
    alert('MetaMask will ask you to approve: "Approve Marketplace to handle your NFT"\n\nAfter confirmation, your NFT will be listed on the marketplace!');
    closeSellModal();
}

// Close modals on outside click
document.addEventListener('click', (e) => {
    if (e.target.classList.contains('modal')) {
        e.target.classList.remove('active');
    }
});

// ===== Filter Buttons =====
document.addEventListener('click', (e) => {
    if (e.target.classList.contains('filter-btn')) {
        const parent = e.target.parentElement;
        parent.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
    }
});

// ===== Category List =====
document.addEventListener('click', (e) => {
    if (e.target.closest('.category-list li')) {
        const parent = e.target.closest('.category-list');
        parent.querySelectorAll('li').forEach(li => li.classList.remove('active'));
        e.target.closest('li').classList.add('active');
    }
});

// ===== Auth Tabs =====
document.addEventListener('click', (e) => {
    if (e.target.classList.contains('auth-tab')) {
        document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
        e.target.classList.add('active');

        const tabName = e.target.getAttribute('data-tab');
        const loginForm = document.getElementById('loginForm');
        const registerForm = document.getElementById('registerForm');
        
        if (loginForm && registerForm) {
            if (tabName === 'login') {
                loginForm.classList.remove('hidden');
                registerForm.classList.add('hidden');
            } else {
                loginForm.classList.add('hidden');
                registerForm.classList.remove('hidden');
            }
        }
    }
});

// ===== Form Submissions =====
document.addEventListener('submit', (e) => {
    if (e.target.id === 'loginForm') {
        e.preventDefault();
        alert('Login successful! Welcome to GameVault.');
        window.location.href = 'index.html';
    }
    if (e.target.id === 'registerForm') {
        e.preventDefault();
        alert('Account created successfully!');
        window.location.href = 'index.html';
    }
});