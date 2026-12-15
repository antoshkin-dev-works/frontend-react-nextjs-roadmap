const pluralRules = new Intl.PluralRules('ru');

const CARD_FORMS: Record<Intl.LDMLPluralRule, string> = {
  zero: 'карточек',
  one: 'карточка',
  two: 'карточки',
  few: 'карточки',
  many: 'карточек',
  other: 'карточек',
};

const DECKS_FORMS: Record<Intl.LDMLPluralRule, string> = {
  zero: 'колод',
  one: 'колода',
  two: 'колоды',
  few: 'колод»',
  many: 'колод»',
  other: 'колод»',
};

export function formatCards(n: number): string {
  const form = pluralRules.select(Math.abs(n));
  return `${n} ${CARD_FORMS[form]}`;
}

export function formatDecks(n: number): string {
  const form = pluralRules.select(Math.abs(n));
  return `${n} ${DECKS_FORMS[form]}`;
}
