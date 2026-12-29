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
//  CONTADOR DE PLAYERS EM TEMPO REAL
//  Fontes: mcstatus.io (cache 60s) -> mcsrvstat.us -> mcapi.us
// ============================================================
const playersEl = document.getElementById('players-online');
const playersMaxEl = document.getElementById('players-max');
const playersListEl = document.getElementById('players-list');
const statusIndicator = document.getElementById('status-indicator');
const statusText = document.getElementById('status-text');
const motdEl = document.getElementById('server-motd');
const versionEl = document.getElementById('server-version');
const lastUpdateEl = document.getElementById('last-update');

const STATUS_INTERVAL = 15000; // 15 segundos

function stripMinecraftFormatting(text) {
    if (!text) return '';
    return String(text)
        .replace(/§[0-9a-fk-or]/gi, '')
        .replace(/&#[0-9a-f]{6};/gi, '')
        .replace(/<[^>]*>/g, '')
        .replace(/[\u00a7\u0000-\u001f]/g, '')
        .replace(/\s+/g, ' ')
        .trim();
}

function fetchJson(url) {
    return fetch(url, { cache: 'no-store' }).then(res => {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
    });
}

function aplicarStatus({ online, atual, maximo, jogadores, motd, versao }) {
    playersEl.textContent = online ? atual : '0';
    playersMaxEl.textContent = online ? `de ${maximo} vagas • jogando agora` : 'servidor offline';
    statusIndicator.className = 'status-badge ' + (online ? 'online' : 'offline');
    statusText.textContent = online ? 'ONLINE' : 'OFFLINE';
    motdEl.textContent = online
        ? (stripMinecraftFormatting(motd) || 'Eventos • Practice • Semi Anarquia')
        : 'Servidor offline ou em manutenção. Volte em breve!';
    versionEl.textContent = versao ? 'Versão: ' + versao : 'Java Edition';

    playersListEl.innerHTML = '';
    if (online && jogadores.length) {
        jogadores.slice(0, 12).forEach(nome => {
            const chip = document.createElement('span');
            chip.className = 'player-chip';
            chip.textContent = nome;
            playersListEl.appendChild(chip);
        });
        if (jogadores.length > 12) {
            const mais = document.createElement('span');
            mais.className = 'player-chip';
            mais.textContent = '+' + (jogadores.length - 12);
            playersListEl.appendChild(mais);
        }
    }
}

async function atualizarStatus() {
    const t = Date.now(); // quebra cache do navegador/CDN

    // 1) mcstatus.io: CORS *, cache de 60s, traz lista de jogadores
    try {
        const d = await fetchJson(`https://api.mcstatus.io/v2/status/java/${SERVER_IP}?t=${t}`);
        const jogadores = Array.isArray(d.players?.list)
            ? d.players.list.map(p => p.name_clean || p.name_raw || p.name).filter(Boolean)
            : [];
        aplicarStatus({
            online: !!d.online,
            atual: d.players?.online ?? 0,
            maximo: d.players?.max ?? 20,
            jogadores,
            motd: d.motd?.clean,
            versao: d.version?.name_clean || d.version?.name_raw
        });
        marcarAtualizacao();
        return;
    } catch (e) { /* tenta próxima fonte */ }

    // 2) mcsrvstat.us com nocache
    try {
        const d = await fetchJson(`https://api.mcsrvstat.us/3/${SERVER_IP}?nocache=1&t=${t}`);
        const jogadores = Array.isArray(d.players?.list) ? d.players.list.map(p => p.name).filter(Boolean) : [];
        aplicarStatus({
            online: !!d.online,
            atual: d.players?.online ?? 0,
            maximo: d.players?.max ?? 20,
            jogadores,
            motd: Array.isArray(d.motd?.clean) ? d.motd.clean.join(' ') : d.motd?.clean,
            versao: d.version
        });
        marcarAtualizacao();
        return;
    } catch (e) { /* tenta próxima fonte */ }

    // 3) mcapi.us
    try {
        const d = await fetchJson(`https://mcapi.us/server/status?ip=${SERVER_IP}&t=${t}`);
        aplicarStatus({
            online: !!d.online,
            atual: d.players?.now ?? 0,
            maximo: d.players?.max ?? 20,
            jogadores: [],
            motd: d.motd,
            versao: ''
        });
        marcarAtualizacao();
    } catch (e) {
        playersEl.textContent = '--';
        statusIndicator.className = 'status-badge offline';
        statusText.textContent = 'INDISPONÍVEL';
        motdEl.textContent = 'Não foi possível consultar o status agora.';
        lastUpdateEl.textContent = 'Tentando novamente...';
    }
}

function marcarAtualizacao() {
    lastUpdateEl.textContent = 'Atualizado às ' + new Date().toLocaleTimeString('pt-BR', {
        hour: '2-digit', minute: '2-digit', second: '2-digit'
    });
}

atualizarStatus();
setInterval(atualizarStatus, STATUS_INTERVAL);
document.addEventListener('visibilitychange', () => { if (!document.hidden) atualizarStatus(); });
window.addEventListener('online', atualizarStatus);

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
