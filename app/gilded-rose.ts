export class Item {
  name: string;
  sellIn: number;
  quality: number;

  constructor(name, sellIn, quality) {
    this.name = name;
    this.sellIn = sellIn;
    this.quality = quality;
  }
}

const AGED_BRIE = 'Aged Brie';
const BACKSTAGE_PASS = 'Backstage passes to a TAFKAL80ETC concert';
const SULFURAS = 'Sulfuras, Hand of Ragnaros';
const CONJURED_PREFIX = 'Conjured';

const MIN_QUALITY = 0;
const MAX_QUALITY = 50;
const SELL_BY_DATE = 0;
const DAYS_PER_UPDATE = 1;

const QUALITY_STEP = 1;
const EXPIRED_FACTOR = 2;
const CONJURED_FACTOR = 2;

// Ordered from nearest to farthest: the first tier reached applies
const BACKSTAGE_TIERS = [
  { maxDaysLeft: 5, increase: 3 },
  { maxDaysLeft: 10, increase: 2 },
];

type ItemState = Readonly<Pick<Item, 'sellIn' | 'quality'>>;

// A quality already out of bounds is not brought back into range
function increaseQuality(quality: number, amount: number): number {
  return quality < MAX_QUALITY ? Math.min(MAX_QUALITY, quality + amount) : quality;
}

function decreaseQuality(quality: number, amount: number): number {
  return quality > MIN_QUALITY ? Math.max(MIN_QUALITY, quality - amount) : quality;
}

function isExpired(sellIn: number): boolean {
  return sellIn < SELL_BY_DATE;
}

function expirationFactor(sellIn: number): number {
  return isExpired(sellIn) ? EXPIRED_FACTOR : 1;
}

function isConjured(name: string): boolean {
  return name.indexOf(CONJURED_PREFIX) === 0;
}

function backstageIncrease(daysLeft: number): number {
  const reachedTiers = BACKSTAGE_TIERS.filter(tier => daysLeft <= tier.maxDaysLeft);
  return reachedTiers.length > 0 ? reachedTiers[0].increase : QUALITY_STEP;
}

function nextAgedBrie({ sellIn, quality }: ItemState): ItemState {
  const nextSellIn = sellIn - DAYS_PER_UPDATE;
  const increase = QUALITY_STEP * expirationFactor(nextSellIn);
  return { sellIn: nextSellIn, quality: increaseQuality(quality, increase) };
}

function nextBackstagePass({ sellIn, quality }: ItemState): ItemState {
  const nextSellIn = sellIn - DAYS_PER_UPDATE;
  const nextQuality = isExpired(nextSellIn)
    ? MIN_QUALITY
    : increaseQuality(quality, backstageIncrease(sellIn));
  return { sellIn: nextSellIn, quality: nextQuality };
}

function nextDegradingItem({ sellIn, quality }: ItemState, baseDecrease: number): ItemState {
  const nextSellIn = sellIn - DAYS_PER_UPDATE;
  const decrease = baseDecrease * expirationFactor(nextSellIn);
  return { sellIn: nextSellIn, quality: decreaseQuality(quality, decrease) };
}

function nextState(item: Readonly<Item>): ItemState {
  switch (item.name) {
    case SULFURAS:
      return { sellIn: item.sellIn, quality: item.quality };
    case AGED_BRIE:
      return nextAgedBrie(item);
    case BACKSTAGE_PASS:
      return nextBackstagePass(item);
    default:
      return nextDegradingItem(
        item,
        isConjured(item.name) ? QUALITY_STEP * CONJURED_FACTOR : QUALITY_STEP,
      );
  }
}

export class GildedRose {
  items: Array<Item>;

  constructor(items = [] as Array<Item>) {
    this.items = items;
  }

  // Mutates items in place: the Item class and items property must not be altered
  updateQuality() {
    this.items.forEach(item => {
      const { sellIn, quality } = nextState(item);
      item.sellIn = sellIn;
      item.quality = quality;
    });
    return this.items;
  }
}
