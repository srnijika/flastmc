// ============================================================
//  CONFIGURAÇÕES DO FLASMC
// ============================================================
const SERVER_IP = 'flastmc.xyz';

// Links de checkout de cada tag.
// Substitua pelo link real do seu Mercado Pago / PayPal / Stripe / Loja Integrada.
// Se deixar null, abre um aviso de demonstração.
const TAGS = [
    {
        id: 'vip',
        name: 'VIP',
        display: '[VIP]',
        icon: '🥉',
        color: '#38bdf8',
        price: '14,90',
        popular: false,
        checkoutUrl: null,
        benefits: [
            'Tag [VIP] no chat e no tablist',
            'Acesso ao comando /fly no lobby',
            '2 slots extras de casa/terreno',
            'Bônus de 20% em dinheiro do servidor',
            'Kit VIP diário'
        ]
    },
    {
        id: 'vip-plus',
        name: 'VIP+',
        display: '[VIP+]',
        icon: '🥈',
        color: '#a855f7',
        price: '29,90',
        popular: false,
        checkoutUrl: null,
        benefits: [
            'Todos os benefícios do VIP',
            'Tag [VIP+] colorida no chat',
            'Acesso a /craft, /ec e /enderchest',
            '3 slots extras de casa/terreno',
            'Bônus de 35% em dinheiro do servidor',
            'Prioridade na fila de entrada'
        ]
    },
    {
        id: 'mvp',
        name: 'MVP',
        display: '[MVP]',
        icon: '🥇',
        color: '#ffb800',
        price: '49,90',
        popular: true,
        checkoutUrl: null,
        benefits: [
            'Todos os benefícios do VIP+',
            'Tag [MVP] em dourado no chat',
            'Acesso a /repair e /feed',
            '5 slots extras de casa/terreno',
            'Bônus de 50% em dinheiro do servidor',
            'Partículas exclusivas e pet',
            'Acesso antecipado a novos modos'
        ]
    },
    {
        id: 'lendario',
        name: 'LENDÁRIO',
        display: '[LENDÁRIO]',
        icon: '👑',
        color: '#ff5a1f',
        price: '89,90',
        popular: false,
        checkoutUrl: null,
        benefits: [
            'Todos os benefícios do MVP',
            'Tag [LENDÁRIO] animada no chat',
            'Efeito de entrada no servidor',
            '10 slots extras de casa/terreno',
            'Bônus de 75% em dinheiro do servidor',
            'Cosméticos exclusivos e /nick',
            'Suporte prioritário no Discord'
        ]
    }
];

const DISCORD_URL = 'https://discord.gg/GhzZVyDgCE';

// ============================================================
//  CONTADOR DE PLAYERS (API pública mcsrvstat.us)
// ============================================================
const playersEl = document.getElementById('players-online');
const statusIndicator = document.getElementById('status-indicator');
const statusText = document.getElementById('status-text');
const motdEl = document.getElementById('server-motd');
const versionEl = document.getElementById('server-version');
const lastUpdateEl = document.getElementById('last-update');

function stripMinecraftFormatting(text) {
    return (text || '')
        .replace(/§[0-9a-fk-or]/gi, '')
        .replace(/<[^>]*>/g, '')
        .trim();
}

async function atualizarStatus() {
    try {
        const res = await fetch(`https://api.mcsrvstat.us/3/${SERVER_IP}`, { cache: 'no-store' });
        if (!res.ok) throw new Error('API indisponível');
        const data = await res.json();

        if (data.online) {
            const online = data.players?.online ?? 0;
            const max = data.players?.max ?? '?';
            playersEl.textContent = online;
            statusIndicator.className = 'status-badge online';
            statusText.textContent = 'ONLINE';
            motdEl.textContent = stripMinecraftFormatting(
                Array.isArray(data.motd?.clean) ? data.motd.clean.join(' ') : data.motd?.clean
            ) || 'Eventos • Practice • Semi Anarquia';
            versionEl.textContent = 'Versão: ' + (data.version || 'Java Edition');
        } else {
            playersEl.textContent = '0';
            statusIndicator.className = 'status-badge offline';
            statusText.textContent = 'OFFLINE';
            motdEl.textContent = 'Servidor offline ou em manutenção. Volte em breve!';
            versionEl.textContent = 'Java Edition';
        }
    } catch (err) {
        // Fallback: api.mcapi.us
        try {
            const res2 = await fetch(`https://mcapi.us/server/status?ip=${SERVER_IP}`, { cache: 'no-store' });
            const data2 = await res2.json();
            if (data2.online) {
                playersEl.textContent = data2.players?.now ?? 0;
                statusIndicator.className = 'status-badge online';
                statusText.textContent = 'ONLINE';
                motdEl.textContent = stripMinecraftFormatting(data2.motd) || 'Bem-vindo ao FlastMC!';
            } else {
                throw new Error('offline');
            }
        } catch (err2) {
            playersEl.textContent = '--';
            statusIndicator.className = 'status-badge offline';
            statusText.textContent = 'INDISPONÍVEL';
            motdEl.textContent = 'Não foi possível consultar o status agora.';
        }
    }
    const agora = new Date();
    lastUpdateEl.textContent = 'Atualizado às ' + agora.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
}

atualizarStatus();
setInterval(atualizarStatus, 30000); // Atualiza a cada 30 segundos

// ============================================================
//  LOJA DE TAGS
// ============================================================
function renderizarTags() {
    const grid = document.getElementById('tags-grid');
    grid.innerHTML = TAGS.map(tag => `
        <div class="tag-card ${tag.popular ? 'destaque' : ''}" style="--tag-color: ${tag.color}">
            ${tag.popular ? '<span class="tag-popular">MAIS VENDIDA</span>' : ''}
            <div class="tag-icon">${tag.icon}</div>
            <div class="tag-name">${tag.name}</div>
            <div class="tag-display">Ex: ${tag.display} SeuNick</div>
            <div class="tag-price">R$ ${tag.price} <span>/ pagamento único</span></div>
            <ul class="tag-benefits">
                ${tag.benefits.map(b => `<li>${b}</li>`).join('')}
            </ul>
            <button class="btn-buy" data-tag="${tag.id}">Comprar ${tag.name}</button>
        </div>
    `).join('');

    grid.querySelectorAll('.btn-buy').forEach(btn => {
        btn.addEventListener('click', () => {
            const tag = TAGS.find(t => t.id === btn.dataset.tag);
            if (tag.checkoutUrl) {
                window.location.href = tag.checkoutUrl;
            } else {
                mostrarToast(`💎 Checkout da tag ${tag.name} ainda não configurado!`);
                console.info(`Configure o link de pagamento da tag ${tag.name} no array TAGS em script.js`);
            }
        });
    });
}

renderizarTags();

// ============================================================
//  UTILITÁRIOS
// ============================================================
let toastTimeout;
function mostrarToast(mensagem) {
    const toast = document.getElementById('toast');
    toast.textContent = mensagem;
    toast.classList.add('show');
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => toast.classList.remove('show'), 2800);
}

async function copiarIP(btn) {
    try {
        await navigator.clipboard.writeText(SERVER_IP);
    } catch {
        const input = document.createElement('textarea');
        input.value = SERVER_IP;
        document.body.appendChild(input);
        input.select();
        document.execCommand('copy');
        input.remove();
    }
    mostrarToast(`IP ${SERVER_IP} copiado! ✔`);
    if (btn && btn.querySelector('.btn-label')) {
        const label = btn.querySelector('.btn-label');
        label.textContent = 'Copiado! ✔';
        setTimeout(() => { label.textContent = 'Copiar IP'; }, 2000);
    }
}

document.getElementById('discord-link').href = DISCORD_URL;

const menuToggle = document.getElementById('menu-toggle');
const navLinks = document.getElementById('nav-links');
menuToggle.addEventListener('click', () => navLinks.classList.toggle('open'));
navLinks.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => navLinks.classList.remove('open'));
});
