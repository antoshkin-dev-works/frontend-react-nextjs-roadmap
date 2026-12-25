import './MobileMenu.css';

const MENU_ITEMS = [
  { id: 'how', num: '01', title: 'Как проходит тренировка' },
  { id: 'card', num: '02', title: 'Из чего состоит разбор' },
  { id: 'decks', num: '03', title: 'Колоды' },
  { id: 'comfort', num: '04', title: 'Клавиатура и телефон' },
  { id: 'faq', num: '05', title: 'FAQ' },
];

function MobileMenu({ onClose }: { onClose: () => void }) {
  return (
    <div onClick={onClose}>
      {MENU_ITEMS.map((item) => (
        <div key={item.id}>{item.title}</div>
      ))}
    </div>
  );
}

export default MobileMenu;
