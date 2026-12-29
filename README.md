# FlastMC — Site Oficial

Site do servidor de Minecraft **FlastMC** (`flastmc.xyz`), publicado com GitHub Pages em:
https://srnijika.github.io/flastmc/

## Modos de jogo
- **Eventos** — competições, sorteios e recompensas
- **Practice** — duelos, arenas e ranking de PvP
- **Semi Anarquia** — liberdade para construir e dominar com anti-cheat

## Loja
Tags disponíveis: **VIP** (R$ 14,90), **PRO** (R$ 29,90) e **MVP** (R$ 49,90), com badges visuais nas cores dos modelos enviados.
O botão de cada tag abre o Discord para o jogador abrir um ticket e pagar via **PIX (Nubank)**.

## Recursos
- **Contador de players em tempo real** via `api.mcstatus.io/v2/status/java/flastmc.xyz` (fallbacks: `mcsrvstat.us` e `mcapi.us`), atualizado a cada 15 segundos, exibindo apenas a quantidade e as vagas (sem nicks)
- **Status online/offline**, MOTD e versão do servidor
- **Botão de copiar IP** no menu, no hero e no card de status
- **Loja de tags** (VIP, VIP+, MVP, LENDÁRIO) com lista de benefícios e preços
- **Link do Discord**, layout responsivo e logo oficial

## Como configurar

Todas as configurações ficam no topo de `script.js`:

1. **Discord**: já configurado em `DISCORD_URL` (convite usado pelos botões de pedido). Se quiser direcionar para um canal/ticket específico, troque esse link.
2. **Preços, nomes, cores e benefícios das tags**: edite o array `TAGS` em `script.js`.

## Publicar alterações
```bash
git add .
git commit -m "sua alteração"
git push origin main
```
O GitHub Pages atualiza automaticamente em ~1 minuto.

## Domínio próprio (opcional)
Se quiser acessar o site por `flastmc.xyz` (ou `site.flastmc.xyz`):
- Crie um arquivo `CNAME` na raiz com o domínio desejado, e
- Configure o registro DNS (CNAME ou A) no provedor do domínio.

> Atenção: se `flastmc.xyz` já aponta para o IP do servidor de Minecraft via registro `A`, use um subdomínio como `site.flastmc.xyz` para o site, ou configure registros `SRV` (`_minecraft._tcp.flastmc.xyz`) para liberar o domínio raiz para o site.
