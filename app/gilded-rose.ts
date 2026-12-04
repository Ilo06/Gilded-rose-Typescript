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

const MIN_QUALITY = 0;
const MAX_QUALITY = 50;
const QUALITY_STEP = 1;
const DAY_STEP = 1;
const CONJURED_PREFIX = 'Conjured';
const CONJURED_DEGRADATION_FACTOR = 2;
const SELL_BY_DATE = 0;
const BACKSTAGE_FIRST_BONUS_THRESHOLD = 11;
const BACKSTAGE_SECOND_BONUS_THRESHOLD = 6;

export class GildedRose {
  items: Array<Item>;

  constructor(items = [] as Array<Item>) {
    this.items = items;
  }

  updateQuality() {
    for (let i = 0; i < this.items.length; i++) {
      if (this.items[i].name != 'Aged Brie' && this.items[i].name != 'Backstage passes to a TAFKAL80ETC concert') {
        if (this.items[i].quality > MIN_QUALITY) {
          if (this.items[i].name != 'Sulfuras, Hand of Ragnaros') {
            this.degrade(this.items[i])
          }
        }
      } else {
        if (this.items[i].quality < MAX_QUALITY) {
          this.items[i].quality = this.items[i].quality + QUALITY_STEP
          if (this.items[i].name == 'Backstage passes to a TAFKAL80ETC concert') {
            if (this.items[i].sellIn < BACKSTAGE_FIRST_BONUS_THRESHOLD) {
              if (this.items[i].quality < MAX_QUALITY) {
                this.items[i].quality = this.items[i].quality + QUALITY_STEP
              }
            }
            if (this.items[i].sellIn < BACKSTAGE_SECOND_BONUS_THRESHOLD) {
              if (this.items[i].quality < MAX_QUALITY) {
                this.items[i].quality = this.items[i].quality + QUALITY_STEP
              }
            }
          }
        }
      }
      if (this.items[i].name != 'Sulfuras, Hand of Ragnaros') {
        this.items[i].sellIn = this.items[i].sellIn - DAY_STEP;
      }
      if (this.items[i].sellIn < SELL_BY_DATE) {
        if (this.items[i].name != 'Aged Brie') {
          if (this.items[i].name != 'Backstage passes to a TAFKAL80ETC concert') {
            if (this.items[i].quality > MIN_QUALITY) {
              if (this.items[i].name != 'Sulfuras, Hand of Ragnaros') {
                this.degrade(this.items[i])
              }
            }
          } else {
            this.items[i].quality = this.items[i].quality - this.items[i].quality
          }
        } else {
          if (this.items[i].quality < MAX_QUALITY) {
            this.items[i].quality = this.items[i].quality + QUALITY_STEP
          }
        }
      }
    }

    return this.items;
  }

  private degrade(item: Item) {
    const isConjured = item.name.indexOf(CONJURED_PREFIX) === 0;
    const step = isConjured ? QUALITY_STEP * CONJURED_DEGRADATION_FACTOR : QUALITY_STEP;
    item.quality = Math.max(MIN_QUALITY, item.quality - step);
  }
}