// ============================================================================
// WOODLANDS — Dedicated Firefly City Shop System (Glimmer's Curios & Blades)
// Supports Buying consumables/weapons/armor, Selling items, and Bribe/Clear Heat
// ============================================================================

import { audio } from './audio.js?v=20270101v17';
import { store } from './state.js';
import { ITEMS, SHOP_STOCK } from '../content/chapter1/items.js?v=20270101v17';
import { renderDetailedPortrait } from './characters.js?v=20270101v17';
import { modals } from './ui_modals.js';

class ShopController {
  constructor() {
    this.modal = document.getElementById('shop-modal');
    this.goldEl = document.getElementById('shop-gold-val');
    this.statsEl = document.getElementById('shop-stats-val');
    this.keeperLineEl = document.getElementById('shop-keeper-line');
    this.listEl = document.getElementById('shop-items-list');
    this.portraitCanvas = document.getElementById('shop-keeper-portrait');
    this.portraitCtx = this.portraitCanvas ? this.portraitCanvas.getContext('2d') : null;
    this.tabBtns = Array.from(document.querySelectorAll('.shop-tab'));

    this.activeTab = 'buy';
    this.animTime = 0;
    this.talkTimer = 0;
    this.onCloseCb = null;

    this._bindEvents();
  }

  isOpen() {
    return this.modal && !this.modal.classList.contains('hidden');
  }

  _bindEvents() {
    if (!this.modal) return;
    const close = () => this.close();
    document.getElementById('btn-close-shop')?.addEventListener('click', close);
    document.getElementById('btn-shop-leave')?.addEventListener('click', close);

    this.tabBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        audio.playUiMove();
        this.activeTab = btn.dataset.tab;
        this.tabBtns.forEach((b) => b.classList.toggle('active', b.dataset.tab === this.activeTab));
        this._renderList();
      });
    });

    window.addEventListener('keydown', (e) => {
      if (this.isOpen() && e.code === 'Escape') {
        e.preventDefault();
        this.close();
      }
    });
  }

  open({ onClose } = {}) {
    if (!this.modal) return;
    this.onCloseCb = onClose || null;
    this.activeTab = 'buy';
    this.tabBtns.forEach((b) => b.classList.toggle('active', b.dataset.tab === 'buy'));

    if (store.game.wantedLevel > 0) {
      this._setKeeperLine(
        `"Whoa—easy, killer! You've got ${store.game.wantedLevel} ★ on your head! Buy fast before the Lantern Watch kicks my door in—or toss me some hush gold."`
      );
    } else {
      this._setKeeperLine(
        `"Welcome to Glimmer’s Curios & Blades! Finest snacks, sharpest blades, zero goddamn questions asked."`
      );
    }

    this._renderHeader();
    this._renderList();
    this.modal.classList.remove('hidden');
    audio.playUiConfirm();
  }

  close() {
    if (!this.isOpen()) return;
    audio.playUiCancel();
    this.modal.classList.add('hidden');
    if (this.onCloseCb) {
      const cb = this.onCloseCb;
      this.onCloseCb = null;
      cb();
    }
  }

  update(dt) {
    if (!this.isOpen() || !this.portraitCtx) return;
    this.animTime += dt;
    if (this.talkTimer > 0) this.talkTimer = Math.max(0, this.talkTimer - dt);
    const talkOpen = this.talkTimer > 0 && Math.floor(this.animTime * 12) % 2 === 0;
    renderDetailedPortrait(this.portraitCtx, 'firefly_shop', 'neutral', this.animTime, talkOpen);
  }

  _setKeeperLine(text) {
    if (this.keeperLineEl) this.keeperLineEl.textContent = text;
    this.talkTimer = 1.25;
  }

  _renderHeader() {
    const p = store.game.player;
    if (this.goldEl) this.goldEl.textContent = `${p.gold || 0} G`;
    if (this.statsEl) {
      this.statsEl.textContent = `ATK ${p.atk} · DEF ${p.def} · HP ${p.hp}/${p.maxHp}`;
    }
  }

  _renderList() {
    if (!this.listEl) return;
    this.listEl.innerHTML = '';
    const p = store.game.player;

    if (this.activeTab === 'buy') {
      // Optional crooked bribe option right at top if player is wanted by Firefly Police!
      if (store.game.wantedLevel > 0) {
        const bribeCost = store.game.wantedLevel * 20;
        const row = document.createElement('div');
        row.className = 'shop-item-row bribe-row';
        row.innerHTML = `
          <div class="shop-item-info">
            <div class="shop-item-head">
              <strong>BRIBE THE WATCH (CLEAR ${store.game.wantedLevel} ★)</strong>
              <span class="shop-badge crime">BOUNTY</span>
            </div>
            <p>Glimmer slips gold to the Precinct sergeant. Clears all Police heat immediately.</p>
          </div>
        `;
        const btn = document.createElement('button');
        btn.className = 'shop-buy-btn';
        btn.textContent = `${bribeCost} G`;
        btn.disabled = (p.gold || 0) < bribeCost;
        btn.addEventListener('click', () => {
          if ((p.gold || 0) < bribeCost) return;
          store.addGold(-bribeCost);
          store.game.wantedLevel = 0;
          audio.playCoin();
          modals.showSaveToast('★ POLICE BOUNTY CLEARED');
          this._setKeeperLine(`"Pleasure doing shady business! Tell the boys in blue Glimmer says hi."`);
          this._renderHeader();
          this._renderList();
        });
        row.appendChild(btn);
        this.listEl.appendChild(row);
      }

      SHOP_STOCK.forEach((itemId) => {
        const item = ITEMS[itemId];
        if (!item) return;
        const ownedEquip =
          (item.equipSlot === 'weapon' && p.weapon === item.name) ||
          (item.equipSlot === 'armor' && p.armor === item.name) ||
          (item.isWand && store.hasWand(item.id));
        const invSlot = store.game.inventory.find((i) => i.id === itemId);
        const ownedQty = invSlot ? invSlot.qty : 0;

        const statTag = item.heal
          ? `+${item.heal} HP`
          : item.isWand
          ? `INVENTORY WAND +${item.atkBonus} ATK`
          : item.atkBonus
          ? `+${item.atkBonus} ATK`
          : item.defBonus
          ? `+${item.defBonus} DEF`
          : '';

        const row = document.createElement('div');
        row.className = 'shop-item-row';
        row.innerHTML = `
          <div class="shop-item-info">
            <div class="shop-item-head">
              <strong>${item.name}</strong>
              <span class="shop-badge${item.isWand ? ' crime' : ''}">${item.category || 'ITEM'} ${statTag}</span>
              ${ownedQty > 0 && !item.isWand ? `<span class="shop-owned">OWNED x${ownedQty}</span>` : ''}
            </div>
            <p>${item.desc}</p>
          </div>
        `;

        const btn = document.createElement('button');
        btn.className = 'shop-buy-btn';
        if (ownedEquip) {
          btn.textContent = item.isWand ? 'IN PACK' : 'EQUIPPED';
          btn.disabled = true;
        } else {
          btn.textContent = `BUY · ${item.price} G`;
          btn.disabled = (p.gold || 0) < item.price;
          btn.addEventListener('click', () => this._buyItem(item));
        }

        row.appendChild(btn);
        this.listEl.appendChild(row);
      });
    } else {
      // SELL TAB
      if (store.game.inventory.length === 0) {
        this.listEl.innerHTML = `<p style="color:var(--text-muted);font-size:.86rem;">Your pockets are totally empty, pal.</p>`;
        return;
      }
      store.game.inventory.forEach((slot) => {
        const item = ITEMS[slot.id];
        if (!item) return;
        const sellVal = Math.max(5, Math.floor((item.price || 12) * 0.55));
        const row = document.createElement('div');
        row.className = 'shop-item-row';
        row.innerHTML = `
          <div class="shop-item-info">
            <div class="shop-item-head">
              <strong>${item.name}</strong>
              <span class="shop-owned">x${slot.qty}</span>
            </div>
            <p>${item.desc}</p>
          </div>
        `;
        const btn = document.createElement('button');
        btn.className = 'shop-buy-btn sell';
        btn.textContent = `SELL +${sellVal} G`;
        btn.addEventListener('click', () => {
          store.consumeItem(slot.id);
          store.addGold(sellVal);
          audio.playCoin();
          this._setKeeperLine(`"Sold! Here’s ${sellVal} G. I’ll dust the blood off and mark it up double."`);
          this._renderHeader();
          this._renderList();
        });
        row.appendChild(btn);
        this.listEl.appendChild(row);
      });
    }
  }

  _buyItem(item) {
    const p = store.game.player;
    if ((p.gold || 0) < item.price) {
      audio.playUiCancel();
      this._setKeeperLine(`"Short on coin, kid! Go fight a monster or check loose floorboards."`);
      return;
    }

    store.addGold(-item.price);
    audio.playCoin();

    if (item.isWand) {
      store.addItem(item.id, 1);
      store.game.wandName = item.name;
      const baseAtk = 8 + Math.max(0, (p.lv || 1) - 1) * 3;
      p.atk = Math.max(p.atk, baseAtk + (item.atkBonus || 7));
      p.weapon = item.name;
      audio.playGunshot(item.id === 'elder_wand');
      this._setKeeperLine(`"Whoa—careful with that ${item.name}! It’s tucked in your ITEMS pack—cast it from ITEMS or up close and their whole body’ll explode!"`);
      modals.showSaveToast(`🪄 ${item.name.toUpperCase()} ADDED TO ITEMS!`);
    } else if (item.equipSlot === 'weapon') {
      const baseAtk = 8 + Math.max(0, (p.lv || 1) - 1) * 3;
      p.atk = Math.max(p.atk, baseAtk + item.atkBonus);
      p.weapon = item.name;
      this._setKeeperLine(`"Oho! The ${item.name}! Equipped right away—don’t test it on my counter!"`);
      modals.showSaveToast(`⚔ EQUIPPED ${item.name.toUpperCase()}`);
    } else if (item.equipSlot === 'armor') {
      const baseDef = 2;
      p.def = Math.max(p.def, baseDef + item.defBonus);
      p.armor = item.name;
      this._setKeeperLine(`"Sharp fit! That ${item.name}’ll keep your ribs in one piece."`);
      modals.showSaveToast(`✦ EQUIPPED ${item.name.toUpperCase()}`);
    } else {
      store.addItem(item.id, 1);
      this._setKeeperLine(`"One ${item.name}, wrapped warm! Pleasure taking your gold!"`);
    }

    this._renderHeader();
    this._renderList();
  }
}

export const shop = new ShopController();
