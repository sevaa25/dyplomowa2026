interface FaqItem {
  id: string
  question: string
  answer: string
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: "item-1",
    question: "Ile czasu zajmuje rozwiązanie testu?",
    answer:
      "Większość kwestionariuszy składa się z serii pytań zamkniętych lub skali Likerta (od nigdy do zawsze, od 1 do 7, i td.). Czas wypełniania rzadko przekracza 10–15 minut.",
  },
  {
    id: "item-2",
    question: "Czy moje wyniki są poufne?",
    answer:
      "Tak. Wszystkie zbierane dane służą wyłącznie celom diagnostycznym oraz badawczym w ramach platformy i są przechowywane zgodnie z zasadami ochrony prywatności.",
  },
  {
    id: "item-3",
    question: "W jaki sposób wyliczany jest profil psychologiczny?",
    answer:
      "Każda odpowiedź ma swoją wagę powiązaną ze wskazanymi w teście profilami. Wyniki oraz rozkład wag zależą całkowicie od twórcy testu",
  },
  {
    id: "item-4",
    question: "Czy mogę tworzyć swoje własne testy?",
    answer:
      "Dyplomowane psychologowie lub firmy mogą się uzyskać takie uprawnienia po wcześniejszym kontakcie z nami",
  },
  {
    id: "item-5",
    question: "Czym różnią się poszczególne kategorie testów?",
    answer:
      "Kategorie grupują badania według specyfiki mierzonego konstruktu – od funkcji poznawczych (inteligencja), przez zachowania w konkretnych scenariuszach (testy sytuacyjne), po trwałe cechy osobowości.",
  },
]