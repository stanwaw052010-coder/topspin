/** Search normalisation shared by server index and client highlighting. */
const map: Record<string, string> = {
  а: 'a', б: 'b', в: 'v', г: 'h', ґ: 'g', д: 'd', е: 'e', є: 'ie', ж: 'zh', з: 'z', и: 'y', і: 'i', ї: 'i', й: 'i', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'kh', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'shch', ь: '', ю: 'iu', я: 'ia', ы: 'y', э: 'e', ё: 'e', ъ: '',
};

export function normalize(s: string) {
  return s
    .toLowerCase()
    .replace(/[’'`ʼ"«»]/g, '')
    .replace(/[×x](?=\d)/g, 'x')
    .replace(/[^\p{L}\p{N}.]+/gu, ' ')
    .trim();
}

export function translit(s: string) {
  return [...s].map((ch) => map[ch] ?? ch).join('');
}

/** Phonetic-ish latin key so «бабола», «babolat», «бабалат» meet. */
export function latinKey(s: string) {
  return translit(normalize(s))
    .replace(/kh/g, 'h')
    .replace(/[yi]/g, 'i')
    .replace(/ck|q/g, 'k')
    .replace(/w/g, 'v')
    .replace(/(.)\1+/g, '$1');
}

/** Query word → extra terms that should also match. */
export const synonyms: Record<string, string[]> = {
  ракетка: ['racket', 'rackets'],
  ракетки: ['racket', 'rackets'],
  racket: ['ракетка'],
  струна: ['string', 'strings'],
  струни: ['string', 'strings'],
  струны: ['string', 'strings'],
  мяч: ['ball', 'balls'],
  мячі: ['ball', 'balls'],
  мячи: ['ball', 'balls'],
  мяча: ['ball', 'balls'],
  кросівки: ['shoes'],
  кроссовки: ['shoes'],
  взуття: ['shoes'],
  обувь: ['shoes'],
  обмотка: ['overgrip'],
  намотка: ['overgrip'],
  віброгасник: ['dampener'],
  виброгаситель: ['dampener'],
  сумка: ['bag', 'racket-bag'],
  чохол: ['bag', 'racket-bag'],
  чехол: ['bag', 'racket-bag'],
  рюкзак: ['backpack'],
  дитяча: ['junior', 'kids'],
  дитячі: ['junior', 'kids'],
  детская: ['junior', 'kids'],
  падел: ['padel'],
  лікоть: ['comfort', 'multi', 'elbow'],
  ліктя: ['comfort', 'multi', 'elbow'],
  локоть: ['comfort', 'multi', 'elbow'],
  сертифікат: ['gift'],
  подарунок: ['gift'],
  футболка: ['tee'],
  поло: ['polo'],
  шорти: ['shorts'],
  спідниця: ['skirt'],
  сукня: ['dress'],
  худі: ['hoodie'],
  шкарпетки: ['socks'],
  перетяжка: ['stringing'],
};
