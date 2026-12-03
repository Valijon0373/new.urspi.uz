import { getLocalizedField, toUzbekLatin } from '../../../api/menuStorage.js';

const CYRILLIC_TO_LATIN = {
    'а': 'a', 'б': 'b', 'в': 'v', 'г': 'g', 'д': 'd', 'е': 'e', 'ё': 'yo',
    'ж': 'j', 'з': 'z', 'и': 'i', 'й': 'y', 'к': 'k', 'л': 'l', 'м': 'm',
    'н': 'n', 'о': 'o', 'п': 'p', 'р': 'r', 'с': 's', 'т': 't', 'у': 'u',
    'ф': 'f', 'х': 'x', 'ц': 'ts', 'ч': 'ch', 'ш': 'sh', 'щ': 'sh', 'ъ': '',
    'ы': 'i', 'ь': '', 'э': 'e', 'ю': 'yu', 'я': 'ya', 'ў': 'o', 'қ': 'q',
    'ғ': 'g', 'ҳ': 'h',
};

const STOP_WORDS = new Set([
    'va', 'ham', 'bilan', 'uchun', 'haqida', 'boyi', 'boyicha', 'qayerda',
    'qanday', 'qaysi', 'menga', 'meng', 'kerak', 'bering', 'ber', 'link',
    'havola', 'ssilka', 'otish', 'kirish', 'ochish', 'sahifa', 'sahifasi',
    'sahifasiga', 'bolim', 'bolimi', 'bolimiga', 'bolimini', 'bolimlari',
    'bolimlar', 'qism', 'qismi', 'sayt', 'saytda', 'saytning', 'institut',
    'instituti', 'institutining', 'urspi', 'urdpi', 'urganch', 'davlat',
    'pedagogika', 'iltimos', 'salom', 'assalomu', 'alaykum', 'mumkin',
    'bor', 'bormi', 'topish', 'topib', 'korsat', 'korsating', 'qidirish',
    'где', 'как', 'найти', 'ссылка', 'раздел', 'страница', 'институт',
    'the', 'for', 'and', 'about', 'where', 'page', 'section', 'link', 'show',
]);

/**
 * Normalizes Uzbek (standard Latin, reformed Latin ş/ç/ö/ğ, Cyrillic),
 * Russian, and English text for tolerant keyword & title matching.
 */
export function normalizeQueryText(input = '') {
    let text = String(input || '').toLowerCase();

    // Transliterate Cyrillic characters to Latin
    let converted = '';
    for (const ch of text) {
        converted += CYRILLIC_TO_LATIN[ch] !== undefined ? CYRILLIC_TO_LATIN[ch] : ch;
    }

    return converted
        .replace(/ş/g, 'sh')
        .replace(/ç/g, 'ch')
        .replace(/ö/g, 'o')
        .replace(/ğ/g, 'g')
        .replace(/[ʻʼ’‘'`´]/g, '')
        .replace(/[^a-z0-9\s-]/g, ' ')
        .replace(/-/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
}

export function isExternalUrl(url) {
    return /^(https?:\/\/|mailto:|tel:)/i.test(String(url || '').trim());
}

function tokenize(normalized) {
    if (!normalized) return [];
    return normalized
        .split(' ')
        .map((t) => t.trim())
        .filter((t) => t.length >= 2);
}

/**
 * Static site sections & external UrSPI e-systems.
 * Every internal route matches src/App.jsx exactly.
 */
export const STATIC_SECTIONS = [
    {
        id: 'leadership',
        title: 'Rahbariyat',
        url: '/leadership',
        label: 'Rahbariyat sahifasiga ötiş',
        answer: 'Institut rahbariyati (rektor va prorektorlar) haqida batafsil ma\'lumotni "Rahbariyat" bölimidan topişingiz mumkin.',
        keywords: [
            'rahbariyat', 'rektor', 'prorektor', 'rahbar', 'boshliq', 'boshqaruv',
            'rektorat', 'leadership', 'management', 'rukovodstvo',
        ],
    },
    {
        id: 'faculties',
        title: 'Fakultetlar',
        url: '/faculties',
        label: 'Fakultetlar sahifasiga ötiş',
        answer: 'Institutimizdagi barça fakultetlar va ularning faoliyati bilan "Fakultetlar" bölimida tanişişingiz mumkin.',
        keywords: [
            'fakultet', 'fakultetlar', 'fakulteti', 'dekan', 'dekanat',
            'faculties', 'faculty', 'fakultety',
        ],
    },
    {
        id: 'faculty-staff',
        title: 'Fakultet xodimlari',
        url: '/faculty-staff',
        label: 'Fakultet xodimlari sahifasiga ötiş',
        answer: 'Fakultet dekanlari, dekan öribosarlari va xodimlari röyxatini "Fakultet xodimlari" bölimidan körişingiz mumkin.',
        keywords: [
            'fakultet xodimlari', 'dekanat xodimlari', 'dekan orinbosari',
            'zamdekan', 'faculty staff',
        ],
    },
    {
        id: 'departments',
        title: 'Kafedralar',
        url: '/departments',
        label: 'Kafedralar sahifasiga ötiş',
        answer: 'Institut kafedralari va ularning yunalishlari haqida "Kafedralar" bölimidan ma\'lumot olişingiz mumkin.',
        keywords: [
            'kafedra', 'kafedralar', 'kafedrasi', 'mudir', 'kafedra mudiri',
            'departments', 'department', 'kafedry',
        ],
    },
    {
        id: 'department-staff',
        title: 'Kafedra xodimlari (Öqituvçilar)',
        url: '/department-staff',
        label: 'Kafedra öqituvçilari sahifasiga ötiş',
        answer: 'Kafedralarning professor-öqituvçilari tarkibi bilan "Kafedra xodimlari" bölimida tanişişingiz mumkin.',
        keywords: [
            'oqituvchi', 'oqituvchilar', 'professor', 'ustoz', 'ustozlar',
            'kafedra xodimlari', 'teachers', 'prepodavateli',
        ],
    },
    {
        id: 'centers',
        title: 'Markaz va bölimlar',
        url: '/centers',
        label: 'Markaz va bölimlar sahifasiga ötiş',
        answer: 'Institutning barça markazlari va tarkibiy bölimlari haqida "Markaz va bölimlar" sahifasidan ma\'lumot olişingiz mumkin.',
        keywords: [
            'markaz', 'markazlar', 'markaz va bolimlar', 'bolimlar', 'tarkibiy bolim',
            'rttm', 'axborot resurs', 'buxgalteriya', 'kadrlar', 'marketing',
            'centers', 'tsentry', 'otdely',
        ],
    },
    {
        id: 'structure',
        title: 'Institut tuzilmasi',
        url: '/structure',
        label: 'Institut tuzilmasi sahifasiga ötiş',
        answer: 'Urganç davlat pedagogika institutining taşkiliy tuzilmasini "Institut tuzilmasi" sahifasida körişingiz mumkin.',
        keywords: [
            'tuzilma', 'tuzilmasi', 'tashkiliy tuzilma', 'sxema',
            'structure', 'struktura',
        ],
    },
    {
        id: 'infographic',
        title: 'Institut tarixi va infografika',
        url: '/infographic',
        label: 'Institut tarixi va infografika sahifasiga ötiş',
        answer: 'Institut tarixi, asosiy körsatkiçlar va infografika ma\'lumotlarini "Institut tarixi" bölimidan körişingiz mumkin.',
        keywords: [
            'tarix', 'tarixi', 'infografika', 'statistika', 'institut haqida',
            'biz haqimizda', 'korsatkich', 'raqamlar', 'yonalishlar soni',
            'history', 'infographic', 'statistics', 'istoriya', 'about',
        ],
    },
    {
        id: 'news',
        title: 'Yangiliklar',
        url: '/news',
        label: 'Yangiliklar sahifasiga ötiş',
        answer: 'Institut hayotidagi sönggi yangiliklar va tadbirlar bilan "Yangiliklar" sahifasida tanişişingiz mumkin.',
        keywords: [
            'yangilik', 'yangiliklar', 'xabar', 'xabarlar', 'tadbir', 'tadbirlar',
            'matbuot', 'news', 'novosti',
        ],
    },
    {
        id: 'announcements',
        title: 'E\'lonlar',
        url: '/announcements',
        label: 'E\'lonlar sahifasiga ötiş',
        answer: 'Dolzarb e\'lonlar, tanlovlar va bildirişnomalarni "E\'lonlar" bölimidan kuzatişingiz mumkin.',
        keywords: [
            'elon', 'elonlar', 'tanlov', 'tanlovlar', 'konkurs', 'bildirishnoma',
            'announcements', 'announcement', 'obyavleniya', 'obyavlenie',
        ],
    },
    {
        id: 'bachelor',
        title: 'Bakalavriat (Qabul)',
        url: '/bachelor',
        label: 'Bakalavriat sahifasiga ötiş',
        answer: 'Bakalavriat ta\'lim yönalişlari, qabul kvotalari va imtihonlar haqida "Bakalavriat" bölimidan ma\'lumot olişingiz mumkin.',
        keywords: [
            'bakalavr', 'bakalavriat', 'abituriyent', 'abiturient', 'qabul',
            'oqishga kirish', 'imtihon', 'kvota', 'yonalish', 'yonalishlar',
            'kunduzgi', 'sirtqi', 'kechki', 'dual', 'bachelor', 'admission', 'priem',
        ],
    },
    {
        id: 'master',
        title: 'Magistratura (Qabul)',
        url: '/master',
        label: 'Magistratura sahifasiga ötiş',
        answer: 'Magistratura mutaxassisliklari va qabul tartibi haqida "Magistratura" bölimidan batafsil ma\'lumot olişingiz mumkin.',
        keywords: [
            'magistr', 'magistratura', 'mutaxassislik', 'qabul', 'abituriyent',
            'master', 'masters', 'admission', 'priem',
        ],
    },
    {
        id: 'dormitory',
        title: 'Yotoqxona va ijara xonadonlari',
        url: '/dormitory',
        label: 'Yotoqxona sahifasiga ötiş',
        answer: 'Talabalar turar joyi (TTJ) va talabalar uçun ijara xonadonlari haqida "Yotoqxona" bölimidan ma\'lumot olişingiz mumkin.',
        keywords: [
            'yotoqxona', 'ttj', 'turar joy', 'talabalar turar joyi', 'ijara',
            'ijara xonadon', 'ijara xonadonlari', 'kvartira', 'dormitory', 'accommodation',
            'obshchezhitie', 'arenda',
        ],
    },
    {
        id: 'green-institute',
        title: 'Yaşil institut',
        url: '/green-institute',
        label: 'Yaşil institut sahifasiga ötiş',
        answer: 'Institutning ekologik taşabbuslari va barqaror rivojlaniş loyihalari bilan "Yaşil institut" bölimida tanişişingiz mumkin.',
        keywords: [
            'yashil', 'yashil institut', 'yashil universitet', 'ekologiya', 'eko',
            'green', 'green institute', 'zeleniy', 'zelenyy',
        ],
    },
    {
        id: 'anti-corruption',
        title: 'Korrupsiyaga qarşi kuraşiş',
        url: '/anti-corruption',
        label: 'Korrupsiyaga qarşi kuraşiş sahifasiga ötiş',
        answer: 'Korrupsiya holatlari böyiça xabar beriş, işonç telefoni va anonim murojaat yuboriş uçun "Korrupsiyaga qarşi kuraşiş" bölimiga ötişingiz mumkin.',
        keywords: [
            'korrupsiya', 'korrupsiyaga qarshi', 'pora', 'ishonch telefoni',
            'shikoyat', 'murojaat', 'anonim', 'anticorruption', 'anti corruption',
            'korruptsiya', 'protivodeystvie',
        ],
    },
    {
        id: 'international-cooperation',
        title: 'Xalqaro hamkorlik',
        url: 'https://studyin-uzbekistan.uz/universities/122',
        label: 'Xalqaro hamkorlik sahifasiga ötiş',
        answer: 'Xalqaro hamkorlik va xorijiy talabalar uçun ma\'lumotlar bilan quyidagi havola orqali tanişişingiz mumkin.',
        keywords: [
            'xalqaro hamkorlik', 'xalqaro', 'international cooperation', 'international',
            'mezhdunarodnoe sotrudnichestvo', 'studyin uzbekistan', 'xorijiy talabalar',
        ],
    },
    {
        id: 'home',
        title: 'Boş sahifa',
        url: '/',
        label: 'Boş sahifaga ötiş',
        answer: 'Saytning asosiy sahifasiga ötiş uçun quyidagi havoladan foydalanişingiz mumkin.',
        keywords: [
            'bosh sahifa', 'asosiy sahifa', 'bosh', 'asosiy', 'home', 'glavnaya',
        ],
    },
    // External E-Systems
    {
        id: 'esystem-hemis',
        title: 'HEMIS Student tizimi',
        url: 'https://hemis.urspi.uz/dashboard/login',
        label: 'HEMIS tizimiga ötiş',
        answer: 'HEMIS Student axborot tizimiga kirish uçun quyidagi havoladan foydalaning.',
        keywords: ['hemis', 'xemis', 'student hemis', 'shaxsiy kabinet', 'dars jadvali', 'baholar'],
    },
    {
        id: 'esystem-akbt',
        title: 'AKBT Elektron kutubxona',
        url: 'https://akbt.urspi.uz/',
        label: 'Elektron kutubxonaga ötiş',
        answer: 'Elektron darsliklar va adabiyotlar bazasi — AKBT Elektron kutubxonasiga quyidagi havola orqali ötişingiz mumkin.',
        keywords: ['kutubxona', 'akbt', 'kitob', 'kitoblar', 'elektron kutubxona', 'darslik', 'library', 'biblioteka'],
    },
    {
        id: 'esystem-lms',
        title: 'Masofaviy ta\'lim (LMS / Moodle)',
        url: 'https://lms.urspi.uz/auth/login',
        label: 'Masofaviy ta\'lim (LMS) tizimiga ötiş',
        answer: 'Masofaviy ta\'lim (Moodle / LMS) platformasiga kirish uçun quyidagi havoladan foydalaning.',
        keywords: ['moodle', 'lms', 'masofaviy', 'masofaviy talim', 'onlayn talim', 'distance learning'],
    },
    {
        id: 'esystem-email',
        title: 'Korporativ elektron poçta',
        url: 'https://mail.urspi.uz/',
        label: 'Elektron poçta tizimiga ötiş',
        answer: 'UrSPI korporativ elektron poçta tizimiga kirish uçun quyidagi havoladan foydalaning.',
        keywords: ['webmail', 'korporativ pochta', 'mail urspi', 'elektron pochta tizimi'],
    },
    {
        id: 'esystem-feedback',
        title: 'Feedback platformasi',
        url: 'https://feedback.urspi.uz/',
        label: 'Feedback platformasiga ötiş',
        answer: 'Fikr-mulohaza va takliflar qoldiriş uçun Feedback platformasiga ötişingiz mumkin.',
        keywords: ['feedback', 'taklif', 'fikr', 'qayta aloqa'],
    },
    {
        id: 'esystem-110b',
        title: '110 Ballik Platforma',
        url: 'https://110b.urspi.uz/',
        label: '110 Ballik platformaga ötiş',
        answer: 'Professor-öqituvçilar reytingi — 110 ballik platformaga quyidagi havola orqali ötişingiz mumkin.',
        keywords: ['110', '110 ball', '110b', 'reyting'],
    },
    {
        id: 'esystem-live',
        title: 'Onlayn kuzatuv (Live)',
        url: 'https://live.urspi.uz/',
        label: 'Onlayn kuzatuv sahifasiga ötiş',
        answer: 'Imtihon va jarayonlarni jonli kuzatiş uçun "Onlayn kuzatuv" platformasiga ötişingiz mumkin.',
        keywords: ['live', 'jonli', 'onlayn kuzatuv', 'kamera', 'efir'],
    },
];

export const QUICK_SUGGESTIONS = [
    { label: 'Rahbariyat', query: 'Rahbariyat' },
    { label: 'Fakultetlar', query: 'Fakultetlar' },
    { label: 'Kafedralar', query: 'Kafedralar' },
    { label: 'Markaz va bölimlar', query: 'Markaz va bölimlar' },
    { label: 'Qabul', query: 'Qabul' },
    { label: 'Yotoqxona', query: 'Yotoqxona' },
];

export const DEFAULT_FALLBACK_ACTIONS = [
    { url: '/leadership', label: 'Rahbariyat' },
    { url: '/faculties', label: 'Fakultetlar' },
    { url: '/departments', label: 'Kafedralar' },
    { url: '/centers', label: 'Markaz va bölimlar' },
    { url: '/bachelor', label: 'Qabul (Bakalavr)' },
    { url: '/news', label: 'Yangiliklar' },
];

/**
 * Flattens dynamic API menu hierarchy (Menu -> Category -> SubCategory)
 * into searchable navigation items with exact Navbar URLs.
 */
export function buildDynamicMenuItems(menuTree = [], lang = 'uz') {
    const items = [];
    if (!Array.isArray(menuTree)) return items;

    for (const menu of menuTree) {
        const menuTitle = menu?.name || getLocalizedField(menu, 'name', lang) || '';
        const normMenuTitle = normalizeQueryText(menuTitle);
        const menuSlug = String(menu?.slug || '').toLowerCase().trim();
        if (
            menuSlug === 'xalqaro-hamkorlik' ||
            menuSlug === 'international-cooperation' ||
            menuSlug === 'international' ||
            normMenuTitle.includes('xalqaro hamkorlik') ||
            normMenuTitle.includes('international cooperation') ||
            normMenuTitle.includes('mezhdunarodnoe sotrudnichestvo')
        ) {
            continue;
        }
        const menuDirectLink = menu?.linkPath && menu.linkPath !== '#' ? String(menu.linkPath).trim() : null;
        const menuUrl = menuDirectLink || (menu?.id ? `/menu/${menu.id}` : null);

        if (menuTitle && menuUrl) {
            items.push({
                id: `dyn-menu-${menu.id}`,
                title: menuTitle,
                displayTitle: lang === 'uz' ? toUzbekLatin(menuTitle) : menuTitle,
                url: menuUrl,
                label: `${lang === 'uz' ? toUzbekLatin(menuTitle) : menuTitle} bölimiga ötiş`,
                source: 'menu',
                keywords: [menuTitle, menu?.slug || ''],
            });
        }

        const categories = Array.isArray(menu?.categories) ? menu.categories : [];
        for (const cat of categories) {
            const catTitle = cat?.name || getLocalizedField(cat, 'name', lang) || '';
            const subs = Array.isArray(cat?.subCategories) ? cat.subCategories : [];

            const firstSub = subs[0];
            const firstSubHref = firstSub
                ? (firstSub.contentType === 'LINK' && firstSub.linkPath && firstSub.linkPath !== '#'
                    ? String(firstSub.linkPath).trim()
                    : `/subcategories/${firstSub.id}`)
                : null;

            const catDirectLink = cat?.linkPath && cat.linkPath !== '#' ? String(cat.linkPath).trim() : null;
            const catUrl = catDirectLink || (subs.length === 1 && firstSubHref ? firstSubHref : `/category/${cat.id}`);

            if (catTitle && catUrl) {
                const display = lang === 'uz' ? toUzbekLatin(catTitle) : catTitle;
                items.push({
                    id: `dyn-cat-${cat.id}`,
                    title: catTitle,
                    displayTitle: display,
                    parentTitle: menuTitle,
                    url: catUrl,
                    label: `${display} sahifasiga ötiş`,
                    source: 'category',
                    keywords: [catTitle, `${menuTitle} ${catTitle}`, cat?.slug || ''],
                });
            }

            for (const sub of subs) {
                const subTitle = sub?.name || getLocalizedField(sub, 'name', lang) || '';
                const subUrl = sub?.contentType === 'LINK' && sub?.linkPath && sub.linkPath !== '#'
                    ? String(sub.linkPath).trim()
                    : (sub?.id ? `/subcategories/${sub.id}` : null);

                if (subTitle && subUrl) {
                    const display = lang === 'uz' ? toUzbekLatin(subTitle) : subTitle;
                    items.push({
                        id: `dyn-sub-${sub.id}`,
                        title: subTitle,
                        displayTitle: display,
                        parentTitle: catTitle || menuTitle,
                        url: subUrl,
                        label: `${display} sahifasiga ötiş`,
                        source: 'subcategory',
                        keywords: [subTitle, `${catTitle} ${subTitle}`, sub?.slug || ''],
                    });
                }
            }
        }
    }

    return items;
}

/**
 * Builds searchable items for dynamic faculties, departments, and centers.
 */
export function buildEntityItems({ centers = [], faculties = [], departments = [] }, lang = 'uz') {
    const items = [];

    for (const c of centers) {
        const name = getLocalizedField(c, 'name', lang) || c?.name || '';
        if (name && c?.id) {
            const display = lang === 'uz' ? toUzbekLatin(name) : name;
            items.push({
                id: `entity-center-${c.id}`,
                title: name,
                displayTitle: display,
                url: `/centers/${c.id}`,
                label: `${display} sahifasiga ötiş`,
                source: 'center',
                keywords: [name, c?.nameUz || '', c?.nameRu || '', c?.nameEn || ''],
            });
        }
    }

    for (const f of faculties) {
        const name = getLocalizedField(f, 'name', lang) || f?.name || '';
        if (name && f?.id) {
            const display = lang === 'uz' ? toUzbekLatin(name) : name;
            items.push({
                id: `entity-faculty-${f.id}`,
                title: name,
                displayTitle: display,
                url: `/faculty-staff/${f.id}`,
                label: `${display} sahifasiga ötiş`,
                source: 'faculty',
                keywords: [name, f?.nameUz || '', f?.nameRu || '', f?.nameEn || ''],
            });
        }
    }

    for (const d of departments) {
        const name = getLocalizedField(d, 'name', lang) || d?.name || '';
        if (name && d?.id) {
            const display = lang === 'uz' ? toUzbekLatin(name) : name;
            items.push({
                id: `entity-dept-${d.id}`,
                title: name,
                displayTitle: display,
                url: `/department-staff?id=${d.id}`,
                label: `${display} sahifasiga ötiş`,
                source: 'department',
                keywords: [name, d?.nameUz || '', d?.nameRu || '', d?.nameEn || ''],
            });
        }
    }

    return items;
}

function scoreEntry(normQuery, meaningfulTokens, entry) {
    let bestScore = 0;

    const normTitle = normalizeQueryText(entry.title || '');
    const allPhrases = [
        normTitle,
        ...(entry.keywords || []).map((k) => normalizeQueryText(k)),
    ].filter(Boolean);

    // 1. Direct phrase matching
    for (let i = 0; i < allPhrases.length; i++) {
        const phrase = allPhrases[i];
        if (!phrase || phrase.length < 2) continue;
        const isTitle = i === 0;

        if (normQuery === phrase) {
            bestScore = Math.max(bestScore, isTitle ? 120 : 110);
        } else if (phrase.length >= 3 && ` ${normQuery} `.includes(` ${phrase} `)) {
            // Whole-word / whole-phrase match inside query
            const lenBonus = Math.min(phrase.length, 20);
            bestScore = Math.max(bestScore, (isTitle ? 85 : 75) + 15 + lenBonus);
        } else if (phrase.length >= 5 && normQuery.includes(phrase)) {
            // Prefix/substring match only for sufficiently specific phrases (5+ chars)
            const lenBonus = Math.min(phrase.length, 20);
            bestScore = Math.max(bestScore, (isTitle ? 75 : 65) + lenBonus);
        } else if (normQuery.length >= 4 && ` ${phrase} `.includes(` ${normQuery} `)) {
            bestScore = Math.max(bestScore, isTitle ? 85 : 65);
        }
    }

    // 2. Token-level matching (handles inflections like "fakultetlari", "kafedrasiga", "yotoqxonasi")
    if (meaningfulTokens.length > 0) {
        const entryTokenSet = new Set();
        for (const phrase of allPhrases) {
            for (const tok of tokenize(phrase)) {
                if (!STOP_WORDS.has(tok)) entryTokenSet.add(tok);
            }
        }
        const entryTokens = Array.from(entryTokenSet);

        let matchedTokens = 0;
        let tokenScoreSum = 0;

        for (const qTok of meaningfulTokens) {
            let bestTokMatch = 0;
            for (const eTok of entryTokens) {
                if (qTok === eTok) {
                    bestTokMatch = Math.max(bestTokMatch, 40);
                } else if (
                    qTok.length >= 4 &&
                    eTok.length >= 4 &&
                    (qTok.startsWith(eTok) || eTok.startsWith(qTok))
                ) {
                    const ratio = Math.min(qTok.length, eTok.length) / Math.max(qTok.length, eTok.length);
                    if (ratio >= 0.55) {
                        bestTokMatch = Math.max(bestTokMatch, Math.round(32 * ratio));
                    }
                }
            }
            if (bestTokMatch > 0) {
                matchedTokens += 1;
                tokenScoreSum += bestTokMatch;
            }
        }

        if (matchedTokens > 0) {
            const coverageBonus = matchedTokens === meaningfulTokens.length ? 25 : 0;
            const totalTokenScore = tokenScoreSum + coverageBonus;
            bestScore = Math.max(bestScore, totalTokenScore);
        }
    }

    return bestScore;
}

/**
 * Resolves a user message into a response text + clickable navigation actions.
 */
export function resolveAiResponse(rawInput, { dynamicMenuItems = [], entityItems = [] } = {}) {
    const normQuery = normalizeQueryText(rawInput);
    const allTokens = tokenize(normQuery);
    const meaningfulTokens = allTokens.filter((t) => !STOP_WORDS.has(t));

    // 1. Greetings (only if the message is purely a greeting without a section request)
    const greetingWords = ['salom', 'assalom', 'assalomu', 'alaykum', 'hayrli', 'xayrli', 'qalay', 'yaxshimisiz', 'privet', 'hello', 'hi'];
    const isGreetingOnly =
        allTokens.length > 0 &&
        allTokens.every((t) => greetingWords.some((g) => t === g || t.startsWith(g)));

    if (isGreetingOnly) {
        return {
            text: "Assalomu alaykum! Urganç davlat pedagogika instituti (UrSPI) sun'iy intellekt yordamçisiga xuş kelibsiz.\n\nQaysi bölimni qidiryapsiz? Nomini yozing, sizga töğridan-töğri havola beraman.",
            actions: [],
        };
    }

    // 2. Contact / Location / Address queries (only explicit address/contact queries, not "<section> qayerda?")
    const contactKeywords = ['manzil', 'lokatsiya', 'joylashuv', 'joylashgan', 'aloqa', 'telefon', 'raqam', 'boglanish', 'adres', 'address', 'contact', 'kontakty', 'xarita', 'karta', 'avtobus'];
    const isExplicitLocationOnly =
        meaningfulTokens.length === 0 &&
        (normQuery.includes('qayerda') || normQuery.includes('joylashgan'));
    const isContactQuery =
        (isExplicitLocationOnly ||
            (meaningfulTokens.length <= 3 &&
                contactKeywords.some((kw) => ` ${normQuery} `.includes(` ${kw} `) || normQuery.includes(kw)))) &&
        !normQuery.includes('korrupsiya') &&
        !normQuery.includes('ishonch') &&
        !normQuery.includes('yotoqxona');

    if (isContactQuery) {
        return {
            text: "Urganç davlat pedagogika instituti manzili va aloqa ma'lumotlari:\n• Manzil: Özbekiston, 220100, Urganç şahri, Gurlan köçasi, 1-A uy\n• Telefon: (+998) 62 229-18-40\n• Elektron poçta: study_info@urspi.uz\n• Avtobuslar: 7, 18, 19",
            actions: [
                { url: 'https://www.google.com/maps?q=41.567223,60.622521', label: 'Xaritada köriş (Google Maps)' },
                { url: 'tel:+998622291840', label: 'Qönğiroq qiliş: (+998) 62 229-18-40' },
                { url: 'https://t.me/UrDPI_UZ', label: 'Rasmiy Telegram kanal' },
            ],
        };
    }

    // 3. Site creator / about bot
    const creatorKeywords = ['yaratuvchi', 'kim qilgan', 'kim yaratgan', 'dasturchi'];
    if (creatorKeywords.some((kw) => normQuery.includes(kw))) {
        return {
            text: "Uşbu sayt va sun'iy intellekt yordamçisi UrSPI Raqamli ta'lim texnologiyalari markazi (RTTM) jamoasi tomonidan işlab çiqilgan.",
            actions: [
                { url: '/centers', label: 'Markaz va bölimlar sahifasiga ötiş' },
            ],
        };
    }

    // 3b. E-systems overview query
    const esystemsKeywords = ['elektron tizim', 'elektron tizimlar', 'platformalar', 'e systems', 'esystems', 'tizimlar'];
    if (esystemsKeywords.some((kw) => normQuery.includes(kw))) {
        return {
            text: "Urganç davlat pedagogika institutining asosiy elektron tizimlari va platformalari:",
            actions: [
                { url: 'https://hemis.urspi.uz/dashboard/login', label: 'HEMIS Student tizimi' },
                { url: 'https://akbt.urspi.uz/', label: 'AKBT Elektron kutubxona' },
                { url: 'https://lms.urspi.uz/auth/login', label: 'Masofaviy ta\'lim (LMS)' },
                { url: 'https://feedback.urspi.uz/', label: 'Feedback platformasi' },
            ],
        };
    }

    // 4. Broad "all sections / menu / help" request
    const allSectionsKeywords = ['barcha bolim', 'hamma bolim', 'menyu', 'sahifalar', 'qanday bolimlar', 'bolimlar royxati', 'yordam'];
    if (allSectionsKeywords.some((kw) => normQuery.includes(kw)) && meaningfulTokens.length <= 3) {
        return {
            text: "Saytimizning asosiy bölimlariga quyidagi havolalar orqali töğridan-töğri ötişingiz mumkin. Yoki aniq bir bölim nomini yozing:",
            actions: DEFAULT_FALLBACK_ACTIONS,
        };
    }

    // 5. Score all static sections + dynamic menu items + dynamic entities
    const candidates = [
        ...STATIC_SECTIONS.map((s) => ({ ...s, priority: 2 })),
        ...dynamicMenuItems.map((m) => ({ ...m, priority: 1.5 })),
        ...entityItems.map((e) => ({ ...e, priority: 1 })),
    ];

    const scored = [];
    for (const entry of candidates) {
        const score = scoreEntry(normQuery, meaningfulTokens, entry);
        if (score >= 28) {
            scored.push({ entry, score });
        }
    }

    scored.sort((a, b) => {
        if (b.score !== a.score) return b.score - a.score;
        return (b.entry.priority || 0) - (a.entry.priority || 0);
    });

    // Deduplicate by normalized URL and take top relevant matches
    const seenUrls = new Set();
    const topMatches = [];
    const topScore = scored[0]?.score || 0;

    for (const item of scored) {
        // Keep items reasonably close to the best match score
        if (topMatches.length > 0 && item.score < topScore * 0.65) break;
        const cleanUrl = String(item.entry.url || '').trim();
        if (!cleanUrl || cleanUrl === '#' || seenUrls.has(cleanUrl)) continue;
        seenUrls.add(cleanUrl);
        topMatches.push(item);
        if (topMatches.length >= 4) break;
    }

    if (topMatches.length > 0) {
        const primary = topMatches[0].entry;
        const actions = topMatches.map(({ entry }) => ({
            url: entry.url,
            label: entry.label || `${entry.displayTitle || entry.title} sahifasiga ötiş`,
        }));

        let responseText;
        if (topMatches.length === 1 && primary.answer) {
            responseText = primary.answer;
        } else if (topMatches.length === 1) {
            const title = primary.displayTitle || primary.title;
            responseText = `"${title}" bölimiga ötiş uçun quyidagi havolani bosing:`;
        } else if (primary.answer && topMatches.every((m) => m.entry.id === 'bachelor' || m.entry.id === 'master')) {
            responseText = "Qabul jarayonlari va ta'lim yönalişlari haqida ma'lumot oliş uçun kerakli bölimni tanlang:";
        } else {
            responseText = "Sörovingizga mos keluvçi bölimlar topildi. Kerakli sahifaga ötiş uçun quyidagi havolalardan birini bosing:";
        }

        return {
            text: responseText,
            actions,
        };
    }

    // 6. Helpful fallback with main section links so the user is never at a dead end
    return {
        text: "Keçirasiz, uşbu sörov böyiça aniq bölim topa olmadim. Iltimos, bölim nomini aniqroq yozing (masalan: Rahbariyat, Fakultetlar, Kafedralar, Qabul, Yotoqxona, HEMIS) yoki quyidagi asosiy bölimlardan birini tanlang:",
        actions: DEFAULT_FALLBACK_ACTIONS,
    };
}
