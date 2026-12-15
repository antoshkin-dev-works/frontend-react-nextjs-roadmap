const pluralRules = new Intl.PluralRules('ru');

const CARD_FORMS: Record<Intl.LDMLPluralRule, string> = {
  one: 'карточка',
  few: 'карточки',
  many: 'карточек',
  other: 'карточки',
};

export function formatCards(n: number): string {
  const form = pluralRules.select(Math.abs(n));
  return `${n} ${CARD_FORMS[form]}`;
}
