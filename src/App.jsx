import { useState, useEffect, useRef, useMemo, useCallback } from "react";

// ============================================================
// HSK 1 SO'ZLAR
// Format: { id, hanzi, pinyin, uzbek, pos, s1zh, s1py, s1uz, s2zh, s2py, s2uz, lesson }
// ============================================================
const HSK1_WORDS = [
  // ── 1-DARS: 你好 / Salomlashish ──
  { id: 1,  hanzi: "你",    pinyin: "nǐ",       uzbek: "sen",                     pos: "olmosh",  s1zh: "你好！",                  s1py: "Nǐ hǎo!",                      s1uz: "Salom!",                           s2zh: "你是学生吗？",          s2py: "Nǐ shì xuéshēng ma?",          s2uz: "Sen o'quvchimisan?",                lesson: 1 },
  { id: 2,  hanzi: "好",    pinyin: "hǎo",      uzbek: "yaxshi; salom (birikma)",  pos: "sifat",   s1zh: "你好！",                  s1py: "Nǐ hǎo!",                      s1uz: "Salom!",                           s2zh: "大家好！",              s2py: "Dàjiā hǎo!",                   s2uz: "Hammaga salom!",                    lesson: 1 },
  { id: 3,  hanzi: "您",    pinyin: "nín",      uzbek: "Siz (hurmatli)",           pos: "olmosh",  s1zh: "您好！",                  s1py: "Nín hǎo!",                     s1uz: "Salom! (hurmat bilan)",            s2zh: "您是老师吗？",          s2py: "Nín shì lǎoshī ma?",           s2uz: "Siz o'qituvchimisiz?",              lesson: 1 },
  { id: 4,  hanzi: "大家",  pinyin: "dàjiā",    uzbek: "hammа, barcha",            pos: "olmosh",  s1zh: "大家好！",                s1py: "Dàjiā hǎo!",                   s1uz: "Hammaga salom!",                  s2zh: "大家是学生。",          s2py: "Dàjiā shì xuéshēng.",          s2uz: "Barchasi o'quvchi.",                lesson: 1 },
  { id: 5,  hanzi: "学生",  pinyin: "xuéshēng", uzbek: "o'quvchi, talaba",         pos: "ot",      s1zh: "我是学生。",              s1py: "Wǒ shì xuéshēng.",             s1uz: "Men o'quvchiman.",                s2zh: "她是好学生。",          s2py: "Tā shì hǎo xuéshēng.",         s2uz: "U yaxshi o'quvchi.",                lesson: 1 },
  { id: 6,  hanzi: "们",    pinyin: "men",      uzbek: "ko'plik qo'shimchasi",     pos: "qo'shim", s1zh: "我们是学生。",            s1py: "Wǒmen shì xuéshēng.",          s1uz: "Biz o'quvchimiz.",                s2zh: "老师们好！",            s2py: "Lǎoshīmen hǎo!",               s2uz: "O'qituvchilar, salom!",             lesson: 1 },
  { id: 7,  hanzi: "老师",  pinyin: "lǎoshī",   uzbek: "o'qituvchi",               pos: "ot",      s1zh: "她是老师。",              s1py: "Tā shì lǎoshī.",               s1uz: "U o'qituvchi.",                   s2zh: "老师好！",              s2py: "Lǎoshī hǎo!",                  s2uz: "O'qituvchi, salom!",                lesson: 1 },
  { id: 8,  hanzi: "老师们",pinyin: "lǎoshīmen",uzbek: "o'qituvchilar (ko'plik)",   pos: "ot",      s1zh: "老师们好！",              s1py: "Lǎoshīmen hǎo!",               s1uz: "O'qituvchilar, salom!",           s2zh: "老师们很忙。",          s2py: "Lǎoshīmen hěn máng.",          s2uz: "O'qituvchilar juda band.",           lesson: 1 },
  { id: 9,  hanzi: "你们",  pinyin: "nǐmen",    uzbek: "sizlar, senlar",           pos: "olmosh",  s1zh: "你们好！",                s1py: "Nǐmen hǎo!",                   s1uz: "Sizlarga salom!",                 s2zh: "你们是学生吗？",        s2py: "Nǐmen shì xuéshēng ma?",       s2uz: "Sizlar o'quvchimisizlar?",           lesson: 1 },
  { id: 10, hanzi: "谢谢",  pinyin: "xièxie",   uzbek: "rahmat",                   pos: "fe'l",    s1zh: "谢谢你！",                s1py: "Xièxie nǐ!",                   s1uz: "Senga rahmat!",                   s2zh: "谢谢老师。",            s2py: "Xièxie lǎoshī.",               s2uz: "O'qituvchiga rahmat.",               lesson: 1 },
  { id: 11, hanzi: "不客气",pinyin: "bù kèqi",  uzbek: "arzimaydi, marhamat",      pos: "ibora",   s1zh: "谢谢！—不客气！",          s1py: "Xièxie! — Bù kèqi!",           s1uz: "Rahmat! — Arzimaydi!",            s2zh: "不客气，这是我的工作。", s2py: "Bù kèqi, zhè shì wǒ de gōngzuò.", s2uz: "Arzimaydi, bu mening ishim.", lesson: 1 },
  { id: 12, hanzi: "同学",  pinyin: "tóngxué",  uzbek: "sinfdosh, o'rtoq",         pos: "ot",      s1zh: "同学们好！",              s1py: "Tóngxuémen hǎo!",              s1uz: "Sinfdoshlar, salom!",             s2zh: "她是我的同学。",        s2py: "Tā shì wǒ de tóngxué.",        s2uz: "U mening sinfdoshim.",              lesson: 1 },
  { id: 13, hanzi: "再见",  pinyin: "zàijiàn",  uzbek: "xayr, ko'rishguncha",      pos: "ibora",   s1zh: "再见！",                  s1py: "Zàijiàn!",                     s1uz: "Xayr!",                           s2zh: "老师，再见！",          s2py: "Lǎoshī, zàijiàn!",            s2uz: "O'qituvchi, xayr!",                lesson: 1 },

  // ── 2-DARS: 我叫李文 ──
  { id: 14, hanzi: "请问",  pinyin: "qǐngwèn",  uzbek: "uzr, bir so'rasam",        pos: "ibora",   s1zh: "请问，你叫什么名字？",    s1py: "Qǐngwèn, nǐ jiào shénme míngzi?", s1uz: "Uzr, ismingiz nima?",     s2zh: "请问，你是学生吗？",    s2py: "Qǐngwèn, nǐ shì xuéshēng ma?", s2uz: "Kechirasiz, siz o'quvchimisiz?",  lesson: 2 },
  { id: 15, hanzi: "叫",    pinyin: "jiào",     uzbek: "ismim ... / deb atalmoq",  pos: "fe'l",    s1zh: "我叫李文。",              s1py: "Wǒ jiào Lǐ Wén.",              s1uz: "Mening ismim Li Ven.",            s2zh: "你叫什么名字？",        s2py: "Nǐ jiào shénme míngzi?",       s2uz: "Sening isming nima?",               lesson: 2 },
  { id: 16, hanzi: "什么",  pinyin: "shénme",   uzbek: "nima?",                    pos: "olmosh",  s1zh: "你叫什么名字？",          s1py: "Nǐ jiào shénme míngzi?",       s1uz: "Isming nima?",                   s2zh: "这是什么？",            s2py: "Zhè shì shénme?",              s2uz: "Bu nima?",                          lesson: 2 },
  { id: 17, hanzi: "名字",  pinyin: "míngzi",   uzbek: "ism, nom",                 pos: "ot",      s1zh: "你叫什么名字？",          s1py: "Nǐ jiào shénme míngzi?",       s1uz: "Isming nima?",                   s2zh: "我的名字是李文。",      s2py: "Wǒ de míngzi shì Lǐ Wén.",     s2uz: "Mening ismim Li Ven.",              lesson: 2 },
  { id: 18, hanzi: "我",    pinyin: "wǒ",       uzbek: "men",                      pos: "olmosh",  s1zh: "我是学生。",              s1py: "Wǒ shì xuéshēng.",             s1uz: "Men o'quvchiman.",                s2zh: "我叫李文。",            s2py: "Wǒ jiào Lǐ Wén.",              s2uz: "Mening ismim Li Ven.",              lesson: 2 },
  { id: 19, hanzi: "不",    pinyin: "bù",       uzbek: "yo'q, emas (inkor)",       pos: "yuklama", s1zh: "我不是老师。",            s1py: "Wǒ bú shì lǎoshī.",            s1uz: "Men o'qituvchi emasman.",         s2zh: "他不喝茶。",            s2py: "Tā bù hē chá.",                s2uz: "U choy ichmaydi.",                  lesson: 2 },
  { id: 20, hanzi: "是",    pinyin: "shì",      uzbek: "bo'lmoq (...man/...san)",   pos: "fe'l",    s1zh: "我是学生。",              s1py: "Wǒ shì xuéshēng.",             s1uz: "Men o'quvchiman.",                s2zh: "她是老师。",            s2py: "Tā shì lǎoshī.",               s2uz: "U o'qituvchi.",                     lesson: 2 },
  { id: 21, hanzi: "对不起",pinyin: "duìbuqǐ",  uzbek: "kechirasiz, uzr",          pos: "ibora",   s1zh: "对不起！—没关系。",       s1py: "Duìbuqǐ! — Méi guānxi.",       s1uz: "Kechirasiz! — Arzimaydi.",        s2zh: "对不起，我不知道。",    s2py: "Duìbuqǐ, wǒ bù zhīdào.",       s2uz: "Kechirasiz, bilmayman.",            lesson: 2 },
  { id: 22, hanzi: "没关系",pinyin: "méi guānxi",uzbek: "arzimaydi, hech gap yo'q", pos: "ibora",   s1zh: "对不起！—没关系！",       s1py: "Duìbuqǐ! — Méi guānxi!",       s1uz: "Kechirasiz! — Arzimaydi!",        s2zh: "没关系，没事。",        s2py: "Méi guānxi, méi shì.",          s2uz: "Arzimaydi, hech nima yo'q.",        lesson: 2 },
  { id: 23, hanzi: "没事",  pinyin: "méi shì",  uzbek: "hech gap yo'q (norasmiy)", pos: "ibora",   s1zh: "没事，没关系！",          s1py: "Méi shì, méi guānxi!",         s1uz: "Hech gap yo'q, arzimaydi!",      s2zh: "你没事吗？—没事！",     s2py: "Nǐ méi shì ma? — Méi shì!",    s2uz: "Yaxshimisan? — Yaxshi!",           lesson: 2 },
  { id: 24, hanzi: "很高兴",pinyin: "hěn gāoxìng",uzbek: "juda xursand",          pos: "ibora",   s1zh: "很高兴认识你！",          s1py: "Hěn gāoxìng rènshi nǐ!",       s1uz: "Seni tanishganımdan xursandman!",s2zh: "我很高兴。",            s2py: "Wǒ hěn gāoxìng.",              s2uz: "Men juda xursandman.",              lesson: 2 },
  { id: 25, hanzi: "认识",  pinyin: "rènshi",   uzbek: "tanishmoq, bilmoq",        pos: "fe'l",    s1zh: "很高兴认识你！",          s1py: "Hěn gāoxìng rènshi nǐ!",       s1uz: "Seni tanishganımdan xursandman!",s2zh: "我认识她。",            s2py: "Wǒ rènshi tā.",                s2uz: "Men uni taniman.",                  lesson: 2 },
  { id: 26, hanzi: "也",    pinyin: "yě",       uzbek: "ham",                      pos: "yuklama", s1zh: "我也是学生。",            s1py: "Wǒ yě shì xuéshēng.",          s1uz: "Men ham o'quvchiman.",            s2zh: "她也很高兴。",          s2py: "Tā yě hěn gāoxìng.",           s2uz: "U ham juda xursand.",               lesson: 2 },

  // ── 3-DARS: 我是中国人 ──
  { id: 27, hanzi: "人",    pinyin: "rén",      uzbek: "kishi, odam",              pos: "ot",      s1zh: "她是中国人。",            s1py: "Tā shì Zhōngguórén.",          s1uz: "U xitoylik.",                    s2zh: "你是哪国人？",          s2py: "Nǐ shì nǎ guó rén?",           s2uz: "Sen qaysi mamlakatdansan?",         lesson: 3 },
  { id: 28, hanzi: "的",    pinyin: "de",       uzbek: "ning (egalik belgisi)",    pos: "yuklama", s1zh: "她是我的女朋友。",        s1py: "Tā shì wǒ de nǚpéngyou.",      s1uz: "U mening qiz do'stimdir.",       s2zh: "我们的老师很好。",      s2py: "Wǒmen de lǎoshī hěn hǎo.",     s2uz: "Bizning o'qituvchimiz yaxshi.",     lesson: 3 },
  { id: 29, hanzi: "中国",  pinyin: "Zhōngguó", uzbek: "Xitoy (mamlakat)",         pos: "ot",      s1zh: "我是中国人。",            s1py: "Wǒ shì Zhōngguórén.",          s1uz: "Men xitoylikman.",               s2zh: "她去中国了。",          s2py: "Tā qù Zhōngguó le.",           s2uz: "U Xitoyga ketdi.",                  lesson: 3 },
  { id: 30, hanzi: "法国",  pinyin: "Fǎguó",    uzbek: "Fransiya",                 pos: "ot",      s1zh: "她是法国人。",            s1py: "Tā shì Fǎguórén.",             s1uz: "U frantsuzman.",                 s2zh: "我想去法国。",          s2py: "Wǒ xiǎng qù Fǎguó.",           s2uz: "Men Fransiyaga bormoqchiman.",      lesson: 3 },
  { id: 31, hanzi: "中文",  pinyin: "Zhōngwén", uzbek: "xitoy tili",               pos: "ot",      s1zh: "我学中文。",              s1py: "Wǒ xué Zhōngwén.",             s1uz: "Men xitoy tilini o'rganaman.",   s2zh: "中文很难吗？",          s2py: "Zhōngwén hěn nán ma?",         s2uz: "Xitoy tili qiyinmi?",               lesson: 3 },
  { id: 32, hanzi: "这",    pinyin: "zhè",      uzbek: "bu (yaqin narsa/odam)",    pos: "olmosh",  s1zh: "这是我的书。",            s1py: "Zhè shì wǒ de shū.",           s1uz: "Bu mening kitobim.",             s2zh: "这是谁的名字？",        s2py: "Zhè shì shuí de míngzi?",      s2uz: "Bu kimning ismi?",                  lesson: 3 },
  { id: 33, hanzi: "谁",    pinyin: "shuí",     uzbek: "kim?",                     pos: "olmosh",  s1zh: "她是谁？",                s1py: "Tā shì shuí?",                 s1uz: "Bu (ayol) kim?",                 s2zh: "谁是你的老师？",        s2py: "Shuí shì nǐ de lǎoshī?",       s2uz: "Kim sening o'qituvching?",          lesson: 3 },
  { id: 34, hanzi: "女朋友",pinyin: "nǚpéngyou",uzbek: "qiz do'st, sevgili (qiz)", pos: "ot",      s1zh: "她是我的女朋友。",        s1py: "Tā shì wǒ de nǚpéngyou.",      s1uz: "U mening sevgilim (qiz).",       s2zh: "你有女朋友吗？",        s2py: "Nǐ yǒu nǚpéngyou ma?",         s2uz: "Sening sevgiliyinging bormi?",      lesson: 3 },
  { id: 35, hanzi: "哪",    pinyin: "nǎ",       uzbek: "qaysi? qayer?",            pos: "olmosh",  s1zh: "你是哪国人？",            s1py: "Nǐ shì nǎ guó rén?",           s1uz: "Sen qaysi mamlakatdansan?",      s2zh: "你在哪儿？",            s2py: "Nǐ zài nǎr?",                  s2uz: "Sen qayerdasin?",                   lesson: 3 },
  { id: 36, hanzi: "国",    pinyin: "guó",      uzbek: "mamlakat, davlat",         pos: "ot",      s1zh: "你是哪国人？",            s1py: "Nǐ shì nǎ guó rén?",           s1uz: "Qaysi mamlakatdansan?",          s2zh: "中国很大。",            s2py: "Zhōngguó hěn dà.",             s2uz: "Xitoy juda katta.",                 lesson: 3 },
  { id: 37, hanzi: "她",    pinyin: "tā",       uzbek: "u (ayol)",                 pos: "olmosh",  s1zh: "她是中国人。",            s1py: "Tā shì Zhōngguórén.",          s1uz: "U xitoylik (ayol).",             s2zh: "她是我的姐姐。",        s2py: "Tā shì wǒ de jiějie.",         s2uz: "U mening opam.",                    lesson: 3 },
  { id: 38, hanzi: "泰国",  pinyin: "Tàiguó",   uzbek: "Tailand",                  pos: "ot",      s1zh: "他是泰国人吗？",          s1py: "Tā shì Tàiguórén ma?",         s1uz: "U tailandlikmi?",                s2zh: "我想去泰国。",          s2py: "Wǒ xiǎng qù Tàiguó.",          s2uz: "Men Tailandga bormoqchiman.",       lesson: 3 },
  { id: 39, hanzi: "喂",    pinyin: "wèi",      uzbek: "allo (telefonda)",          pos: "undov",   s1zh: "喂？你好！",              s1py: "Wèi? Nǐ hǎo!",                s1uz: "Allo? Salom!",                   s2zh: "喂，你是谁？",          s2py: "Wèi, nǐ shì shuí?",            s2uz: "Allo, siz kimsiz?",                 lesson: 3 },
  { id: 40, hanzi: "姐姐",  pinyin: "jiějie",   uzbek: "opa (katta singil/opa)",   pos: "ot",      s1zh: "她是我的姐姐。",          s1py: "Tā shì wǒ de jiějie.",         s1uz: "U mening opam.",                 s2zh: "我姐姐是老师。",        s2py: "Wǒ jiějie shì lǎoshī.",        s2uz: "Mening opam o'qituvchi.",           lesson: 3 },
  { id: 41, hanzi: "工作",  pinyin: "gōngzuò",  uzbek: "ish, ishlamoq",            pos: "ot/fe'l", s1zh: "你工作忙吗？",            s1py: "Nǐ gōngzuò máng ma?",          s1uz: "Ishlarda bandsizmi?",            s2zh: "我不工作。",            s2py: "Wǒ bù gōngzuò.",               s2uz: "Men ishlamayman.",                  lesson: 3 },
  { id: 42, hanzi: "还",    pinyin: "hái",      uzbek: "hali ham; yana",           pos: "ravish",  s1zh: "她还忙吗？",              s1py: "Tā hái máng ma?",              s1uz: "U hali ham bandmi?",             s2zh: "我还想学中文。",        s2py: "Wǒ hái xiǎng xué Zhōngwén.",   s2uz: "Men hali ham xitoy tilini o'rganmoqchiman.", lesson: 3 },
  { id: 43, hanzi: "忙",    pinyin: "máng",     uzbek: "band (bo'lmoq)",           pos: "sifat",   s1zh: "我很忙。",                s1py: "Wǒ hěn máng.",                 s1uz: "Men juda bandman.",              s2zh: "太忙了！",              s2py: "Tài máng le!",                 s2uz: "Juda band!",                        lesson: 3 },
  { id: 44, hanzi: "吗",    pinyin: "ma",       uzbek: "savol zarrachasi",         pos: "yuklama", s1zh: "你是学生吗？",            s1py: "Nǐ shì xuéshēng ma?",          s1uz: "Sen o'quvchimisan?",             s2zh: "她忙吗？",              s2py: "Tā máng ma?",                  s2uz: "U bandmi?",                         lesson: 3 },
  { id: 45, hanzi: "对",    pinyin: "duì",      uzbek: "to'g'ri, ha (tasdiqlash)", pos: "ravish",  s1zh: "对，我是学生。",          s1py: "Duì, wǒ shì xuéshēng.",        s1uz: "To'g'ri, men o'quvchiman.",      s2zh: "对，她是中国人。",      s2py: "Duì, tā shì Zhōngguórén.",     s2uz: "To'g'ri, u xitoylik.",              lesson: 3 },
  { id: 46, hanzi: "太",    pinyin: "tài",      uzbek: "juda (emotsional)",        pos: "ravish",  s1zh: "太好了！",                s1py: "Tài hǎo le!",                  s1uz: "Juda zo'r!",                     s2zh: "太忙了！",              s2py: "Tài máng le!",                 s2uz: "Juda band!",                        lesson: 3 },
  { id: 47, hanzi: "我们",  pinyin: "wǒmen",    uzbek: "biz",                      pos: "olmosh",  s1zh: "我们是学生。",            s1py: "Wǒmen shì xuéshēng.",          s1uz: "Biz o'quvchimiz.",               s2zh: "我们都很忙。",          s2py: "Wǒmen dōu hěn máng.",          s2uz: "Biz hammamiz bandmiz.",             lesson: 3 },
  { id: 48, hanzi: "想",    pinyin: "xiǎng",    uzbek: "xohlamoq; sog'inmoq",      pos: "fe'l",    s1zh: "我想学中文。",            s1py: "Wǒ xiǎng xué Zhōngwén.",       s1uz: "Men xitoy tilini o'rganmoqchiman.", s2zh: "她想去法国。",        s2py: "Tā xiǎng qù Fǎguó.",           s2uz: "U Fransiyaga bormoqchi.",           lesson: 3 },

  // ── 4-DARS: 我有两个孩子 ──
  { id: 49, hanzi: "有",    pinyin: "yǒu",      uzbek: "bor bo'lmoq, egalik",      pos: "fe'l",    s1zh: "我有两个孩子。",          s1py: "Wǒ yǒu liǎng gè háizi.",       s1uz: "Mening ikki farzandim bor.",     s2zh: "你有哥哥吗？",          s2py: "Nǐ yǒu gēge ma?",              s2uz: "Sening aka-uking bormi?",           lesson: 4 },
  { id: 50, hanzi: "多少",  pinyin: "duōshao",  uzbek: "qancha? nechta? (katta son)", pos: "olmosh", s1zh: "你家有多少口人？",        s1py: "Nǐ jiā yǒu duōshao kǒu rén?",  s1uz: "Oilangda necha kishi bor?",      s2zh: "你有多少个孩子？",      s2py: "Nǐ yǒu duōshao gè háizi?",     s2uz: "Nechta farzandingiz bor?",          lesson: 4 },
  { id: 51, hanzi: "个",    pinyin: "gè",       uzbek: "dona (umumiy sanash birlik)", pos: "ölçü",  s1zh: "我有两个孩子。",          s1py: "Wǒ yǒu liǎng gè háizi.",       s1uz: "Mening ikki farzandim bor.",     s2zh: "三个学生。",            s2py: "Sān gè xuéshēng.",             s2uz: "Uch o'quvchi.",                     lesson: 4 },
  { id: 52, hanzi: "哥哥",  pinyin: "gēge",     uzbek: "aka",                      pos: "ot",      s1zh: "我有一个哥哥。",          s1py: "Wǒ yǒu yī gè gēge.",           s1uz: "Mening bir akam bor.",           s2zh: "他的哥哥是老师。",      s2py: "Tā de gēge shì lǎoshī.",       s2uz: "Uning akasi o'qituvchi.",           lesson: 4 },
  { id: 53, hanzi: "呢",    pinyin: "ne",       uzbek: "... chi? (qisqa savol)",    pos: "yuklama", s1zh: "我有两个孩子，你呢？",    s1py: "Wǒ yǒu liǎng gè háizi, nǐ ne?", s1uz: "Mening ikki farzandim bor, sen-chi?", s2zh: "她是学生，你呢？",   s2py: "Tā shì xuéshēng, nǐ ne?",      s2uz: "U o'quvchi, sen-chi?",             lesson: 4 },
  { id: 54, hanzi: "没有",  pinyin: "méiyǒu",   uzbek: "yo'q, mavjud emas (inkor)",pos: "fe'l",    s1zh: "我没有哥哥。",            s1py: "Wǒ méiyǒu gēge.",              s1uz: "Mening akam yo'q.",              s2zh: "他没有孩子。",          s2py: "Tā méiyǒu háizi.",             s2uz: "Uning farzandi yo'q.",              lesson: 4 },
  { id: 55, hanzi: "家",    pinyin: "jiā",      uzbek: "oila; uy",                 pos: "ot",      s1zh: "你家有几口人？",          s1py: "Nǐ jiā yǒu jǐ kǒu rén?",      s1uz: "Oilangda necha kishi bor?",      s2zh: "我家有四口人。",        s2py: "Wǒ jiā yǒu sì kǒu rén.",      s2uz: "Oilamda to'rt kishi bor.",          lesson: 4 },
  { id: 56, hanzi: "几",    pinyin: "jǐ",       uzbek: "nechta? (kichik son 1-10)", pos: "olmosh",  s1zh: "你家有几口人？",          s1py: "Nǐ jiā yǒu jǐ kǒu rén?",      s1uz: "Oilangda necha kishi bor?",      s2zh: "你有几个孩子？",        s2py: "Nǐ yǒu jǐ gè háizi?",         s2uz: "Nechta farzanding bor?",            lesson: 4 },
  { id: 57, hanzi: "口",    pinyin: "kǒu",      uzbek: "nafar (oila a'zosi uchun)", pos: "ölçü",   s1zh: "我家有四口人。",          s1py: "Wǒ jiā yǒu sì kǒu rén.",      s1uz: "Oilamda to'rt kishi bor.",       s2zh: "你家有几口人？",        s2py: "Nǐ jiā yǒu jǐ kǒu rén?",      s2uz: "Oilangizda necha nafar?",           lesson: 4 },
  { id: 58, hanzi: "爸爸",  pinyin: "bàba",     uzbek: "ota, dadam",               pos: "ot",      s1zh: "我爸爸是老师。",          s1py: "Wǒ bàba shì lǎoshī.",          s1uz: "Otam o'qituvchi.",               s2zh: "爸爸，您好！",          s2py: "Bàba, nín hǎo!",               s2uz: "Ota, salom!",                       lesson: 4 },
  { id: 59, hanzi: "妈妈",  pinyin: "māma",     uzbek: "ona, oyim",                pos: "ot",      s1zh: "我妈妈很忙。",            s1py: "Wǒ māma hěn máng.",            s1uz: "Onam juda band.",                s2zh: "妈妈，再见！",          s2py: "Māma, zàijiàn!",               s2uz: "Ona, xayr!",                        lesson: 4 },
  { id: 60, hanzi: "妹妹",  pinyin: "mèimei",   uzbek: "singilcha (kichik)",        pos: "ot",      s1zh: "我有一个妹妹。",          s1py: "Wǒ yǒu yī gè mèimei.",        s1uz: "Mening bir singlim bor.",        s2zh: "她的妹妹很漂亮。",      s2py: "Tā de mèimei hěn piàoliang.",  s2uz: "Uning singlichasi juda chiroyli.",  lesson: 4 },
  { id: 61, hanzi: "和",    pinyin: "hé",       uzbek: "va, bilan (bog'lovchi)",   pos: "bog'l",   s1zh: "爸爸和妈妈。",            s1py: "Bàba hé māma.",                s1uz: "Ota va ona.",                    s2zh: "我和他是朋友。",        s2py: "Wǒ hé tā shì péngyou.",        s2uz: "Men va u do'stmiz.",                lesson: 4 },
  { id: 62, hanzi: "儿子",  pinyin: "érzi",     uzbek: "o'g'il",                   pos: "ot",      s1zh: "我有一个儿子。",          s1py: "Wǒ yǒu yī gè érzi.",           s1uz: "Mening bir o'g'lim bor.",        s2zh: "他的儿子几岁了？",      s2py: "Tā de érzi jǐ suì le?",        s2uz: "Uning o'g'li necha yoshda?",        lesson: 4 },
  { id: 63, hanzi: "孩子",  pinyin: "háizi",    uzbek: "bola, farzand",            pos: "ot",      s1zh: "我有两个孩子。",          s1py: "Wǒ yǒu liǎng gè háizi.",       s1uz: "Mening ikki farzandim bor.",     s2zh: "孩子们好！",            s2py: "Háizimen hǎo!",                s2uz: "Bolalar, salom!",                   lesson: 4 },
  { id: 64, hanzi: "女儿",  pinyin: "nǚ'ér",    uzbek: "qiz (farzand)",            pos: "ot",      s1zh: "我有一个女儿。",          s1py: "Wǒ yǒu yī gè nǚ'ér.",         s1uz: "Mening bir qizim bor.",          s2zh: "她的女儿很聪明。",      s2py: "Tā de nǚ'ér hěn cōngming.",   s2uz: "Uning qizi juda aqlli.",            lesson: 4 },
  { id: 65, hanzi: "岁",    pinyin: "suì",      uzbek: "yosh (ot)",                pos: "ot",      s1zh: "他今年八岁。",            s1py: "Tā jīnnián bā suì.",           s1uz: "U bu yil sakkiz yoshda.",        s2zh: "你多大了？",            s2py: "Nǐ duō dà le?",                s2uz: "Siz necha yoshdasiz?",              lesson: 4 },
  { id: 66, hanzi: "他",    pinyin: "tā",       uzbek: "u (erkak)",                pos: "olmosh",  s1zh: "他是我的儿子。",          s1py: "Tā shì wǒ de érzi.",           s1uz: "U mening o'g'lim.",              s2zh: "他今年八岁。",          s2py: "Tā jīnnián bā suì.",           s2uz: "U bu yil sakkiz yoshda.",           lesson: 4 },
  { id: 67, hanzi: "今年",  pinyin: "jīnnián",  uzbek: "bu yil",                   pos: "ravish",  s1zh: "他今年八岁。",            s1py: "Tā jīnnián bā suì.",           s1uz: "U bu yil sakkiz yoshda.",        s2zh: "今年我三十岁。",        s2py: "Jīnnián wǒ sānshí suì.",       s2uz: "Bu yil men o'ttiz yoshdaman.",      lesson: 4 },
  { id: 68, hanzi: "多",    pinyin: "duō",      uzbek: "ko'p; qancha (savol)",     pos: "sifat",   s1zh: "你多大了？",              s1py: "Nǐ duō dà le?",                s1uz: "Siz necha yoshdasiz?",           s2zh: "你家有多少口人？",      s2py: "Nǐ jiā yǒu duōshao kǒu rén?",  s2uz: "Oilangda necha kishi?",            lesson: 4 },
  { id: 69, hanzi: "大",    pinyin: "dà",       uzbek: "katta, ulkan",             pos: "sifat",   s1zh: "你多大了？",              s1py: "Nǐ duō dà le?",                s1uz: "Necha yoshdasiz?",               s2zh: "中国很大。",            s2py: "Zhōngguó hěn dà.",             s2uz: "Xitoy juda katta.",                 lesson: 4 },

  // ── 5-DARS: 今天我休息 ──
  { id: 70, hanzi: "今天",  pinyin: "jīntiān",  uzbek: "bugun",                    pos: "ravish",  s1zh: "今天我休息。",            s1py: "Jīntiān wǒ xiūxi.",            s1uz: "Bugun men dam olaman.",          s2zh: "今天星期几？",          s2py: "Jīntiān xīngqī jǐ?",          s2uz: "Bugun haftaning nechanchi kuni?", lesson: 5 },
  { id: 71, hanzi: "号",    pinyin: "hào",      uzbek: "raqam; oy sanasi (og'zaki)",pos: "ot",     s1zh: "今天几号？",              s1py: "Jīntiān jǐ hào?",              s1uz: "Bugun nechanchi?",               s2zh: "今天三号。",            s2py: "Jīntiān sān hào.",             s2uz: "Bugun uchinchi.",                   lesson: 5 },
  { id: 72, hanzi: "日",    pinyin: "rì",       uzbek: "kun; oy sanasi (yozma)",   pos: "ot",      s1zh: "十月一日。",              s1py: "Shí yuè yī rì.",               s1uz: "Oktyabr' birinchi.",             s2zh: "今天是几月几日？",      s2py: "Jīntiān shì jǐ yuè jǐ rì?",   s2uz: "Bugun necha-necha?",                lesson: 5 },
  { id: 73, hanzi: "月",    pinyin: "yuè",      uzbek: "oy (yil ichidagi)",        pos: "ot",      s1zh: "今天是几月？",            s1py: "Jīntiān shì jǐ yuè?",          s1uz: "Bugun necha-oyda?",              s2zh: "一月、二月、三月……",    s2py: "Yī yuè, èr yuè, sān yuè...",   s2uz: "Yanvar, fevral, mart...",           lesson: 5 },
  { id: 74, hanzi: "星期",  pinyin: "xīngqī",   uzbek: "hafta; haftaning kuni",    pos: "ot",      s1zh: "今天星期几？",            s1py: "Jīntiān xīngqī jǐ?",          s1uz: "Bugun haftaning nechanchi kuni?", s2zh: "星期一我上班。",       s2py: "Xīngqīyī wǒ shàngbān.",        s2uz: "Dushanba kuni men ishga boraman.", lesson: 5 },
  { id: 75, hanzi: "星期日",pinyin: "xīngqīrì", uzbek: "yakshanba",                pos: "ot",      s1zh: "星期日我休息。",          s1py: "Xīngqīrì wǒ xiūxi.",           s1uz: "Yakshanba kuni dam olaman.",     s2zh: "今天星期日。",          s2py: "Jīntiān xīngqīrì.",            s2uz: "Bugun yakshanba.",                  lesson: 5 },
  { id: 76, hanzi: "星期天",pinyin: "xīngqītiān",uzbek: "yakshanba (og'zaki)",     pos: "ot",      s1zh: "星期天我不上班。",        s1py: "Xīngqītiān wǒ bù shàngbān.",   s1uz: "Yakshanba kuni ishga bormayman.", s2zh: "星期天我做饭。",       s2py: "Xīngqītiān wǒ zuòfàn.",        s2uz: "Yakshanba kuni ovqat pishiraman.", lesson: 5 },
  { id: 77, hanzi: "休息",  pinyin: "xiūxi",    uzbek: "dam olmoq",                pos: "fe'l",    s1zh: "今天我休息。",            s1py: "Jīntiān wǒ xiūxi.",            s1uz: "Bugun men dam olaman.",          s2zh: "星期日休息！",          s2py: "Xīngqīrì xiūxi!",              s2uz: "Yakshanba kuni dam olinadi!",       lesson: 5 },
  { id: 78, hanzi: "会",    pinyin: "huì",      uzbek: "qila olmoq (o'rganilgan)",  pos: "modal",   s1zh: "我会做饭。",              s1py: "Wǒ huì zuòfàn.",               s1uz: "Men ovqat pishira olaman.",      s2zh: "你会说中文吗？",        s2py: "Nǐ huì shuō Zhōngwén ma?",     s2uz: "Xitoy tilida gapira olasanmi?",     lesson: 5 },
  { id: 79, hanzi: "做饭",  pinyin: "zuòfàn",   uzbek: "ovqat pishirmoq",          pos: "fe'l",    s1zh: "我会做饭。",              s1py: "Wǒ huì zuòfàn.",               s1uz: "Men ovqat pishira olaman.",      s2zh: "妈妈做饭很好吃。",      s2py: "Māma zuòfàn hěn hǎochī.",      s2uz: "Onaning ovqati juda mazali.",       lesson: 5 },
  { id: 80, hanzi: "做",    pinyin: "zuò",      uzbek: "qilmoq, bajarmoq",         pos: "fe'l",    s1zh: "你做什么工作？",          s1py: "Nǐ zuò shénme gōngzuò?",       s1uz: "Sen qanday ish qilasan?",        s2zh: "她做饺子。",            s2py: "Tā zuò jiǎozi.",               s2uz: "U chuchvara qiladi.",               lesson: 5 },
  { id: 81, hanzi: "面条儿",pinyin: "miàntiáor", uzbek: "lapsha, makaron",          pos: "ot",      s1zh: "我做面条儿。",            s1py: "Wǒ zuò miàntiáor.",            s1uz: "Men lapsha qilaman.",            s2zh: "她喜欢吃面条儿。",      s2py: "Tā xǐhuan chī miàntiáor.",     s2uz: "U lapsha yeyishni sevadi.",         lesson: 5 },
  { id: 82, hanzi: "饺子",  pinyin: "jiǎozi",   uzbek: "chuchvara (xitoy)",        pos: "ot",      s1zh: "我会做饺子。",            s1py: "Wǒ huì zuò jiǎozi.",           s1uz: "Men chuchvara qila olaman.",     s2zh: "饺子很好吃。",          s2py: "Jiǎozi hěn hǎochī.",           s2uz: "Chuchvara juda mazali.",            lesson: 5 },
  { id: 83, hanzi: "一些",  pinyin: "yīxiē",    uzbek: "bir oz, biroz, ba'zi",     pos: "son",     s1zh: "我买了一些菜。",          s1py: "Wǒ mǎi le yīxiē cài.",         s1uz: "Men bir oz sabzavot oldim.",     s2zh: "做一些饺子。",          s2py: "Zuò yīxiē jiǎozi.",            s2uz: "Bir oz chuchvara qiling.",          lesson: 5 },
  { id: 84, hanzi: "菜",    pinyin: "cài",      uzbek: "sabzavot; taom, ovqat",    pos: "ot",      s1zh: "我买了一些菜。",          s1py: "Wǒ mǎi le yīxiē cài.",         s1uz: "Men bir oz sabzavot oldim.",     s2zh: "这个菜很好吃。",        s2py: "Zhège cài hěn hǎochī.",        s2uz: "Bu taom juda mazali.",             lesson: 5 },
  { id: 85, hanzi: "上班",  pinyin: "shàngbān", uzbek: "ishga bormoq",             pos: "fe'l",    s1zh: "我今天上班。",            s1py: "Wǒ jīntiān shàngbān.",         s1uz: "Men bugun ishga boraman.",       s2zh: "星期一到星期五上班。",  s2py: "Xīngqīyī dào xīngqīwǔ shàngbān.", s2uz: "Du-dan Ju-gacha ishlayman.", lesson: 5 },
  { id: 86, hanzi: "下班",  pinyin: "xiàbān",   uzbek: "ishdan qaytmoq",           pos: "fe'l",    s1zh: "她下班了。",              s1py: "Tā xiàbān le.",                s1uz: "U ishdan qaytdi.",               s2zh: "你几点下班？",          s2py: "Nǐ jǐ diǎn xiàbān?",          s2uz: "Sen necha da ishdan qaytasan?",     lesson: 5 },
  { id: 87, hanzi: "新",    pinyin: "xīn",      uzbek: "yangi",                    pos: "sifat",   s1zh: "这是我的新电脑。",        s1py: "Zhè shì wǒ de xīn diànnǎo.",  s1uz: "Bu mening yangi kompyuterim.",   s2zh: "我有新书。",            s2py: "Wǒ yǒu xīn shū.",              s2uz: "Mening yangi kitobim bor.",         lesson: 5 },
  { id: 88, hanzi: "电脑",  pinyin: "diànnǎo",  uzbek: "kompyuter",                pos: "ot",      s1zh: "这是我的新电脑。",        s1py: "Zhè shì wǒ de xīn diànnǎo.",  s1uz: "Bu mening yangi kompyuterim.",   s2zh: "我喜欢用电脑。",        s2py: "Wǒ xǐhuan yòng diànnǎo.",      s2uz: "Men kompyuter ishlatishni sevaman.", lesson: 5 },
  { id: 89, hanzi: "真",    pinyin: "zhēn",     uzbek: "haqiqatan, rostdan",       pos: "ravish",  s1zh: "真好看！",                s1py: "Zhēn hǎokàn!",                 s1uz: "Haqiqatan chiroyli!",            s2zh: "你真好！",              s2py: "Nǐ zhēn hǎo!",                 s2uz: "Sen haqiqatan yaxshisan!",          lesson: 5 },
  { id: 90, hanzi: "看",    pinyin: "kàn",      uzbek: "ko'rmoq, qaramoq",         pos: "fe'l",    s1zh: "我喜欢看电视。",          s1py: "Wǒ xǐhuan kàn diànshì.",       s1uz: "Men televizor ko'rishni sevaman.", s2zh: "看！真漂亮！",         s2py: "Kàn! Zhēn piàoliang!",         s2uz: "Qara! Haqiqatan chiroyli!",         lesson: 5 },
  { id: 91, hanzi: "好看",  pinyin: "hǎokàn",   uzbek: "ko'rishga yoqimli, chiroyli",pos: "sifat", s1zh: "这个电脑真好看！",        s1py: "Zhège diànnǎo zhēn hǎokàn!",   s1uz: "Bu kompyuter haqiqatan chiroyli!", s2zh: "她很好看。",           s2py: "Tā hěn hǎokàn.",               s2uz: "U juda chiroyli.",                  lesson: 5 },
  { id: 92, hanzi: "喜欢",  pinyin: "xǐhuan",   uzbek: "yoqmoq, sevmoq",           pos: "fe'l",    s1zh: "我喜欢做饭。",            s1py: "Wǒ xǐhuan zuòfàn.",            s1uz: "Men ovqat pishirishni sevaman.", s2zh: "你喜欢吃饺子吗？",      s2py: "Nǐ xǐhuan chī jiǎozi ma?",     s2uz: "Chuchvara yeyishni yoqtirasanmi?",  lesson: 5 },
  { id: 93, hanzi: "它",    pinyin: "tā",       uzbek: "u (narsa, hayvon)",        pos: "olmosh",  s1zh: "它很好看。",              s1py: "Tā hěn hǎokàn.",               s1uz: "U (narsa) juda chiroyli.",       s2zh: "我喜欢它。",            s2py: "Wǒ xǐhuan tā.",                s2uz: "Men uni (narsani) yaxshi ko'raman.", lesson: 5 },

  // ── 6-DARS: 你的手机号是多少？──
  { id: 94,  hanzi: "手机",  pinyin: "shǒujī",   uzbek: "mobil telefon",            pos: "ot",      s1zh: "你的手机号是多少？",      s1py: "Nǐ de shǒujī hào shì duōshao?", s1uz: "Telefon raqaming necha?",        s2zh: "我的手机在哪儿？",      s2py: "Wǒ de shǒujī zài nǎr?",        s2uz: "Mening telefonim qayerda?",         lesson: 6 },
  { id: 95,  hanzi: "电话",  pinyin: "diànhuà",  uzbek: "telefon (qo'ng'iroq)",     pos: "ot",      s1zh: "你的电话号是多少？",      s1py: "Nǐ de diànhuà hào shì duōshao?", s1uz: "Telefon raqaming necha?",       s2zh: "给我打电话！",          s2py: "Gěi wǒ dǎ diànhuà!",           s2uz: "Menga qo'ng'iroq qil!",             lesson: 6 },
  { id: 96,  hanzi: "明天",  pinyin: "míngtiān", uzbek: "ertaga",                   pos: "ravish",  s1zh: "明天我去超市。",          s1py: "Míngtiān wǒ qù chāoshì.",      s1uz: "Ertaga supermarketga boraman.",  s2zh: "明天你有时间吗？",      s2py: "Míngtiān nǐ yǒu shíjiān ma?",  s2uz: "Ertaga vaqting bormi?",             lesson: 6 },
  { id: 97,  hanzi: "去",    pinyin: "qù",       uzbek: "bormoq",                   pos: "fe'l",    s1zh: "我去超市。",              s1py: "Wǒ qù chāoshì.",               s1uz: "Men supermarketga boraman.",     s2zh: "你去哪儿？",            s2py: "Nǐ qù nǎr?",                   s2uz: "Sen qayerga borasan?",              lesson: 6 },
  { id: 98,  hanzi: "哪儿",  pinyin: "nǎr",      uzbek: "qayer?",                   pos: "olmosh",  s1zh: "你去哪儿？",              s1py: "Nǐ qù nǎr?",                   s1uz: "Sen qayerga borasan?",           s2zh: "超市在哪儿？",          s2py: "Chāoshì zài nǎr?",             s2uz: "Supermarket qayerda?",              lesson: 6 },
  { id: 99,  hanzi: "超市",  pinyin: "chāoshì",  uzbek: "supermarket",              pos: "ot",      s1zh: "我去超市买东西。",        s1py: "Wǒ qù chāoshì mǎi dōngxi.",    s1uz: "Supermarketga xarid qilgani boraman.", s2zh: "超市在哪儿？",      s2py: "Chāoshì zài nǎr?",             s2uz: "Supermarket qayerda?",              lesson: 6 },
  { id: 100, hanzi: "买",    pinyin: "mǎi",      uzbek: "sotib olmoq",              pos: "fe'l",    s1zh: "我买牛奶。",              s1py: "Wǒ mǎi niúnǎi.",               s1uz: "Men sut sotib olaman.",          s2zh: "去买一些东西。",        s2py: "Qù mǎi yīxiē dōngxi.",         s2uz: "Bir narsa sotib olishga boring.",   lesson: 6 },
  { id: 101, hanzi: "东西",  pinyin: "dōngxi",   uzbek: "narsa, buyum",             pos: "ot",      s1zh: "我去买东西。",            s1py: "Wǒ qù mǎi dōngxi.",            s1uz: "Men xarid qilgani boraman.",     s2zh: "你买什么东西？",        s2py: "Nǐ mǎi shénme dōngxi?",        s2uz: "Qanday narsalar sotib olasan?",     lesson: 6 },
  { id: 102, hanzi: "些",    pinyin: "xiē",      uzbek: "biroz, ba'zi (ko'plik)",   pos: "son",     s1zh: "买一些牛奶。",            s1py: "Mǎi yīxiē niúnǎi.",            s1uz: "Bir oz sut sotib oling.",        s2zh: "吃一些包子。",          s2py: "Chī yīxiē bāozi.",             s2uz: "Bir oz bao-tzi yeng.",              lesson: 6 },
  { id: 103, hanzi: "牛奶",  pinyin: "niúnǎi",   uzbek: "sut (sigir suti)",         pos: "ot",      s1zh: "买一些牛奶。",            s1py: "Mǎi yīxiē niúnǎi.",            s1uz: "Bir oz sut sotib oling.",        s2zh: "我喜欢喝牛奶。",        s2py: "Wǒ xǐhuan hē niúnǎi.",         s2uz: "Men sut ichishni yaxshi ko'raman.", lesson: 6 },
  { id: 104, hanzi: "吃",    pinyin: "chī",      uzbek: "yemoq",                    pos: "fe'l",    s1zh: "我们一起吃晚饭。",        s1py: "Wǒmen yīqǐ chī wǎnfàn.",       s1uz: "Biz birga kechki ovqat yeymiz.", s2zh: "你喜欢吃包子吗？",      s2py: "Nǐ xǐhuan chī bāozi ma?",      s2uz: "Bao-tzi yeyishni yoqtirasanmi?",   lesson: 6 },
  { id: 105, hanzi: "晚饭",  pinyin: "wǎnfàn",   uzbek: "kechki ovqat",             pos: "ot",      s1zh: "晚上吃晚饭。",            s1py: "Wǎnshang chī wǎnfàn.",         s1uz: "Kechqurun kechki ovqat yeyman.", s2zh: "一起吃晚饭吧！",        s2py: "Yīqǐ chī wǎnfàn ba!",          s2uz: "Birga kechki ovqat yeymiz!",        lesson: 6 },
  { id: 106, hanzi: "那边",  pinyin: "nàbiān",   uzbek: "u tomonda, o'sha yerda",   pos: "ravish",  s1zh: "那边有超市。",            s1py: "Nàbiān yǒu chāoshì.",          s1uz: "U tomonda supermarket bor.",     s2zh: "那边的包子很好吃。",    s2py: "Nàbiān de bāozi hěn hǎochī.",  s2uz: "U yoqdagi bao-tzi juda mazali.",   lesson: 6 },
  { id: 107, hanzi: "包子",  pinyin: "bāozi",    uzbek: "bao-tzi (bug'li pirozhki)",pos: "ot",      s1zh: "包子非常好吃！",          s1py: "Bāozi fēicháng hǎochī!",       s1uz: "Bao-tzi juda mazali!",           s2zh: "买一些包子吧。",        s2py: "Mǎi yīxiē bāozi ba.",          s2uz: "Bir oz bao-tzi sotib oling.",       lesson: 6 },
  { id: 108, hanzi: "非常",  pinyin: "fēicháng", uzbek: "juda, g'oyat (kuchli)",    pos: "ravish",  s1zh: "非常好吃！",              s1py: "Fēicháng hǎochī!",             s1uz: "Juda mazali!",                   s2zh: "今天非常忙。",          s2py: "Jīntiān fēicháng máng.",       s2uz: "Bugun juda band.",                  lesson: 6 },
  { id: 109, hanzi: "好吃",  pinyin: "hǎochī",   uzbek: "mazali (yeyishga yoqimli)",pos: "sifat",   s1zh: "包子非常好吃！",          s1py: "Bāozi fēicháng hǎochī!",       s1uz: "Bao-tzi juda mazali!",           s2zh: "这个菜很好吃。",        s2py: "Zhège cài hěn hǎochī.",        s2uz: "Bu taom juda mazali.",              lesson: 6 },
  { id: 110, hanzi: "米饭",  pinyin: "mǐfàn",    uzbek: "guruch (pishgan)",          pos: "ot",      s1zh: "你喜欢吃米饭吗？",        s1py: "Nǐ xǐhuan chī mǐfàn ma?",     s1uz: "Guruch yeyishni yoqtirasanmi?",  s2zh: "那边的米饭很好吃。",    s2py: "Nàbiān de mǐfàn hěn hǎochī.", s2uz: "U yoqdagi guruch juda mazali.",    lesson: 6 },
  { id: 111, hanzi: "怎么",  pinyin: "zěnme",    uzbek: "qanday? qanday qilib?",    pos: "olmosh",  s1zh: "怎么去超市？",            s1py: "Zěnme qù chāoshì?",            s1uz: "Supermarketga qanday borish?",   s2zh: "这个字怎么说？",        s2py: "Zhège zì zěnme shuō?",         s2uz: "Bu belgi qanday deyiladi?",         lesson: 6 },
  { id: 112, hanzi: "坐",    pinyin: "zuò",      uzbek: "o'tirmoq; transport bilan bormoq", pos: "fe'l", s1zh: "坐出租车去超市。",       s1py: "Zuò chūzūchē qù chāoshì.",    s1uz: "Taksi bilan supermarketga bor.", s2zh: "你坐什么去？",          s2py: "Nǐ zuò shénme qù?",            s2uz: "Nima bilan borasan?",               lesson: 6 },
  { id: 113, hanzi: "出租车",pinyin: "chūzūchē", uzbek: "taksi",                    pos: "ot",      s1zh: "坐出租车去。",            s1py: "Zuò chūzūchē qù.",             s1uz: "Taksi bilan boring.",            s2zh: "出租车很方便。",        s2py: "Chūzūchē hěn fāngbiàn.",       s2uz: "Taksi juda qulay.",                 lesson: 6 },

  // ── 7-DARS: 我晚上六点下班 ──
  { id: 114, hanzi: "现在",  pinyin: "xiànzài",  uzbek: "hozir",                    pos: "ravish",  s1zh: "现在几点？",              s1py: "Xiànzài jǐ diǎn?",             s1uz: "Hozir necha soat?",              s2zh: "你现在在哪儿？",        s2py: "Nǐ xiànzài zài nǎr?",          s2uz: "Sen hozir qayerdasiz?",             lesson: 7 },
  { id: 115, hanzi: "点",    pinyin: "diǎn",     uzbek: "soat (vaqt birlik)",        pos: "ot",      s1zh: "现在六点。",              s1py: "Xiànzài liù diǎn.",             s1uz: "Hozir soat 6.",                  s2zh: "八点上课。",            s2py: "Bā diǎn shàngkè.",             s2uz: "Soat 8 da dars boshlanadi.",        lesson: 7 },
  { id: 116, hanzi: "早上",  pinyin: "zǎoshang", uzbek: "ertalab (6-9)",             pos: "ravish",  s1zh: "早上好！",                s1py: "Zǎoshang hǎo!",                s1uz: "Xayrli tong!",                   s2zh: "早上八点上课。",        s2py: "Zǎoshang bā diǎn shàngkè.",    s2uz: "Ertalab 8 da dars boshlanadi.",    lesson: 7 },
  { id: 117, hanzi: "上午",  pinyin: "shàngwǔ",  uzbek: "tong-peshin (9-12)",        pos: "ravish",  s1zh: "上午十点开会。",          s1py: "Shàngwǔ shí diǎn kāihuì.",     s1uz: "Tong 10 da yig'ilish.",          s2zh: "上午我上课。",          s2py: "Shàngwǔ wǒ shàngkè.",          s2uz: "Tong payt darsim bor.",             lesson: 7 },
  { id: 118, hanzi: "分",    pinyin: "fēn",      uzbek: "daqiqa (aniq vaqt)",        pos: "ot",      s1zh: "六点十分。",              s1py: "Liù diǎn shí fēn.",             s1uz: "6:10.",                          s2zh: "三点零五分。",          s2py: "Sān diǎn líng wǔ fēn.",        s2uz: "3:05.",                             lesson: 7 },
  { id: 119, hanzi: "课",    pinyin: "kè",       uzbek: "dars (darsi)",              pos: "ot",      s1zh: "八点上课。",              s1py: "Bā diǎn shàngkè.",             s1uz: "Soat 8 da dars boshlanadi.",     s2zh: "下午三点下课。",        s2py: "Xiàwǔ sān diǎn xià kè.",       s2uz: "Peshindan so'ng 3 da dars tugaydi.", lesson: 7 },
  { id: 120, hanzi: "下午",  pinyin: "xiàwǔ",    uzbek: "tushdan keyin (12-18)",     pos: "ravish",  s1zh: "下午三点下课。",          s1py: "Xiàwǔ sān diǎn xià kè.",       s1uz: "Peshindan so'ng 3 da dars tugaydi.", s2zh: "下午你有事吗？",     s2py: "Xiàwǔ nǐ yǒu shì ma?",        s2uz: "Peshindan keyin ishing bormi?",    lesson: 7 },
  { id: 121, hanzi: "见",    pinyin: "jiàn",     uzbek: "ko'rmoq; ko'rishmoq",       pos: "fe'l",    s1zh: "明天见！",                s1py: "Míngtiān jiàn!",               s1uz: "Ertaga ko'rishamiz!",            s2zh: "二十分钟后见！",        s2py: "Èrshí fēnzhōng hòu jiàn!",     s2uz: "20 daqiqadan keyin ko'rishamiz!",  lesson: 7 },
  { id: 122, hanzi: "吧",    pinyin: "ba",       uzbek: "taklif/taxmin zarrachasi",  pos: "yuklama", s1zh: "我们去看电影吧！",        s1py: "Wǒmen qù kàn diànyǐng ba!",    s1uz: "Kino ko'rgani boramiz!",         s2zh: "你是学生吧？",          s2py: "Nǐ shì xuéshēng ba?",          s2uz: "Sen o'quvchidir, to'g'rimi?",      lesson: 7 },
  { id: 123, hanzi: "电影院",pinyin: "diànyǐngyuàn",uzbek: "kinoteatr",             pos: "ot",      s1zh: "电影院在哪儿？",          s1py: "Diànyǐngyuàn zài nǎr?",        s1uz: "Kinoteatr qayerda?",             s2zh: "我们在电影院见吧。",    s2py: "Wǒmen zài diànyǐngyuàn jiàn ba.", s2uz: "Kinoteatrda ko'rishamiz.",        lesson: 7 },
  { id: 124, hanzi: "电影",  pinyin: "diànyǐng", uzbek: "kino, film",                pos: "ot",      s1zh: "我们去看电影吧！",        s1py: "Wǒmen qù kàn diànyǐng ba!",    s1uz: "Kino ko'rgani boramiz!",         s2zh: "电影几点开始？",        s2py: "Diànyǐng jǐ diǎn kāishǐ?",     s2uz: "Film necha da boshlanadi?",         lesson: 7 },
  { id: 125, hanzi: "事",    pinyin: "shì",      uzbek: "ish, vazifa, muammo",       pos: "ot",      s1zh: "你有事吗？",              s1py: "Nǐ yǒu shì ma?",               s1uz: "Ishing bormi?",                  s2zh: "我有事，不能去。",      s2py: "Wǒ yǒu shì, bù néng qù.",      s2uz: "Ishim bor, bora olmayman.",         lesson: 7 },
  { id: 126, hanzi: "上课",  pinyin: "shàngkè",  uzbek: "dars boshlanmoq",           pos: "fe'l",    s1zh: "八点上课。",              s1py: "Bā diǎn shàngkè.",             s1uz: "Soat 8 da dars boshlanadi.",     s2zh: "你几点上课？",          s2py: "Nǐ jǐ diǎn shàngkè?",          s2uz: "Necha da darsga kirasiz?",          lesson: 7 },
  { id: 127, hanzi: "半",    pinyin: "bàn",      uzbek: "yarim (30 daqiqa)",         pos: "son",     s1zh: "六点半。",                s1py: "Liù diǎn bàn.",                s1uz: "6:30.",                          s2zh: "现在三点半。",          s2py: "Xiànzài sān diǎn bàn.",        s2uz: "Hozir 3:30.",                       lesson: 7 },
  { id: 128, hanzi: "下课",  pinyin: "xià kè",   uzbek: "dars tugamoq",              pos: "fe'l",    s1zh: "下午三点半下课。",        s1py: "Xiàwǔ sān diǎn bàn xià kè.",   s1uz: "3:30 da dars tugaydi.",          s2zh: "下课后我去图书馆。",    s2py: "Xià kè hòu wǒ qù túshūguǎn.", s2uz: "Dars tugagach kutubxonaga boraman.", lesson: 7 },
  { id: 129, hanzi: "在",    pinyin: "zài",      uzbek: "qayerdadir bo'lmoq (...da)", pos: "fe'l",   s1zh: "我在家。",                s1py: "Wǒ zài jiā.",                  s1uz: "Men uyda(man).",                 s2zh: "你在哪儿？",            s2py: "Nǐ zài nǎr?",                  s2uz: "Sen qayerdasiz?",                   lesson: 7 },
  { id: 130, hanzi: "家",    pinyin: "jiā",      uzbek: "uy, oila",                  pos: "ot",      s1zh: "我在家里休息。",          s1py: "Wǒ zài jiā lǐ xiūxi.",         s1uz: "Men uyda dam olaman.",           s2zh: "你家在哪儿？",          s2py: "Nǐ jiā zài nǎr?",              s2uz: "Uying qayerda?",                    lesson: 7 },
  { id: 131, hanzi: "里",    pinyin: "lǐ",       uzbek: "ichida, ...da (joy)",        pos: "yuklama", s1zh: "家里有人吗？",            s1py: "Jiā lǐ yǒu rén ma?",           s1uz: "Uyda odam bormi?",               s2zh: "超市里有牛奶。",        s2py: "Chāoshì lǐ yǒu niúnǎi.",       s2uz: "Supermarketda sut bor.",            lesson: 7 },
  { id: 132, hanzi: "晚上",  pinyin: "wǎnshang", uzbek: "kechqurun (18-24)",          pos: "ravish",  s1zh: "我晚上六点下班。",        s1py: "Wǒ wǎnshang liù diǎn xiàbān.", s1uz: "Men kechqurun 6 da ishdan qaytaman.", s2zh: "晚上好！",          s2py: "Wǎnshang hǎo!",               s2uz: "Xayrli kech!",                      lesson: 7 },
  { id: 133, hanzi: "医院",  pinyin: "yīyuàn",   uzbek: "kasalxona",                 pos: "ot",      s1zh: "她在医院工作。",          s1py: "Tā zài yīyuàn gōngzuò.",       s1uz: "U kasalxonada ishlaydi.",         s2zh: "医院在哪儿？",          s2py: "Yīyuàn zài nǎr?",              s2uz: "Kasalxona qayerda?",                lesson: 7 },
  { id: 134, hanzi: "上班",  pinyin: "shàngbān", uzbek: "ishga bormoq",              pos: "fe'l",    s1zh: "早上八点上班。",          s1py: "Zǎoshang bā diǎn shàngbān.",   s1uz: "Ertalab 8 da ishga boraman.",    s2zh: "你几点上班？",          s2py: "Nǐ jǐ diǎn shàngbān?",         s2uz: "Necha da ishga borasan?",           lesson: 7 },
  { id: 135, hanzi: "店",    pinyin: "diàn",     uzbek: "do'kon, magazin",           pos: "ot",      s1zh: "那边有一个店。",          s1py: "Nàbiān yǒu yī gè diàn.",       s1uz: "U tomonda bir do'kon bor.",      s2zh: "书店在哪儿？",          s2py: "Shūdiàn zài nǎr?",             s2uz: "Kitob do'koni qayerda?",            lesson: 7 },
  { id: 136, hanzi: "分钟",  pinyin: "fēnzhōng", uzbek: "daqiqa (davomiylik)",        pos: "ot",      s1zh: "二十分钟后见！",          s1py: "Èrshí fēnzhōng hòu jiàn!",     s1uz: "20 daqiqadan keyin ko'rishamiz!", s2zh: "我等了三十分钟。",      s2py: "Wǒ děng le sānshí fēnzhōng.",  s2uz: "Men 30 daqiqa kutdim.",             lesson: 7 },
  { id: 137, hanzi: "后",    pinyin: "hòu",      uzbek: "...dan keyin, so'ngra",     pos: "ravish",  s1zh: "下班后我去超市。",        s1py: "Xiàbān hòu wǒ qù chāoshì.",    s1uz: "Ishdan chiqqandan keyin supermarketga boraman.", s2zh: "下课后见！", s2py: "Xià kè hòu jiàn!",      s2uz: "Dars tugagach ko'rishamiz!",        lesson: 7 },

  // ── 8-DARS: 我爸爸也在医院工作 ──
  { id: 138, hanzi: "房间",  pinyin: "fángjiān", uzbek: "xona, hujra",               pos: "ot",      s1zh: "我的房间很小。",          s1py: "Wǒ de fángjiān hěn xiǎo.",     s1uz: "Mening xonam juda kichik.",      s2zh: "房间里有什么？",        s2py: "Fángjiān lǐ yǒu shénme?",      s2uz: "Xonada nima bor?",                  lesson: 8 },
  { id: 139, hanzi: "外",    pinyin: "wài",      uzbek: "tashqari, tash tomonida",   pos: "ravish",  s1zh: "外面有很多人。",          s1py: "Wàimiàn yǒu hěn duō rén.",     s1uz: "Tashqarida ko'p odam bor.",      s2zh: "猫在外面。",            s2py: "Māo zài wàimiàn.",             s2uz: "Mushuk tashqarida.",                lesson: 8 },
  { id: 140, hanzi: "只",    pinyin: "zhī",      uzbek: "dona (hayvon sanash birlik)",pos: "ölçü",   s1zh: "我有一只猫。",            s1py: "Wǒ yǒu yī zhī māo.",           s1uz: "Mening bir mushuqim bor.",       s2zh: "两只猫。",              s2py: "Liǎng zhī māo.",               s2uz: "Ikki mushuk.",                      lesson: 8 },
  { id: 141, hanzi: "小",    pinyin: "xiǎo",     uzbek: "kichik, mayda",             pos: "sifat",   s1zh: "猫很小，真漂亮！",        s1py: "Māo hěn xiǎo, zhēn piàoliang!", s1uz: "Mushuk juda kichik, haqiqatan chiroyli!", s2zh: "这个房间很小。", s2py: "Zhège fángjiān hěn xiǎo.",     s2uz: "Bu xona juda kichik.",             lesson: 8 },
  { id: 142, hanzi: "猫",    pinyin: "māo",      uzbek: "mushuk",                    pos: "ot",      s1zh: "猫在桌子下面。",          s1py: "Māo zài zhuōzi xiàmiàn.",      s1uz: "Mushuk stol ostida.",            s2zh: "我有一只猫。",          s2py: "Wǒ yǒu yī zhī māo.",           s2uz: "Mening bir mushuqim bor.",          lesson: 8 },
  { id: 143, hanzi: "没",    pinyin: "méi",      uzbek: "yo'q, bo'lmadi (inkor)",   pos: "yuklama", s1zh: "我没看见猫。",            s1py: "Wǒ méi kànjiàn māo.",          s1uz: "Men mushukni ko'rmadim.",        s2zh: "他今天没来。",          s2py: "Tā jīntiān méi lái.",          s2uz: "U bugun kelmadi.",                  lesson: 8 },
  { id: 144, hanzi: "看见",  pinyin: "kànjiàn",  uzbek: "ko'rmoq (natija bilan)",    pos: "fe'l",    s1zh: "你看见猫了吗？",          s1py: "Nǐ kànjiàn māo le ma?",        s1uz: "Mushukni ko'rdingmi?",           s2zh: "我没看见它。",          s2py: "Wǒ méi kànjiàn tā.",           s2uz: "Uni ko'rmadim.",                    lesson: 8 },
  { id: 145, hanzi: "桌子",  pinyin: "zhuōzi",   uzbek: "stol",                      pos: "ot",      s1zh: "书在桌子上面。",          s1py: "Shū zài zhuōzi shàngmiàn.",    s1uz: "Kitob stol ustida.",             s2zh: "猫在桌子下面。",        s2py: "Māo zài zhuōzi xiàmiàn.",      s2uz: "Mushuk stol ostida.",               lesson: 8 },
  { id: 146, hanzi: "下",    pinyin: "xià",      uzbek: "ostida, pastida; tushmoq",  pos: "ravish",  s1zh: "猫在桌子下面。",          s1py: "Māo zài zhuōzi xiàmiàn.",      s1uz: "Mushuk stol ostida.",            s2zh: "楼下有超市。",          s2py: "Lóu xià yǒu chāoshì.",         s2uz: "Pastki qavatda supermarket bor.",   lesson: 8 },
  { id: 147, hanzi: "漂亮",  pinyin: "piàoliang",uzbek: "chiroyli, go'zal",          pos: "sifat",   s1zh: "猫真漂亮！",              s1py: "Māo zhēn piàoliang!",          s1uz: "Mushuk haqiqatan chiroyli!",     s2zh: "她非常漂亮。",          s2py: "Tā fēicháng piàoliang.",       s2uz: "U juda chiroyli.",                  lesson: 8 },
  { id: 148, hanzi: "学校",  pinyin: "xuéxiào",  uzbek: "maktab, o'quv yurti",       pos: "ot",      s1zh: "书店在学校前面。",        s1py: "Shūdiàn zài xuéxiào qiánmiàn.", s1uz: "Kitob do'koni maktab oldida.", s2zh: "我在学校里学习。",      s2py: "Wǒ zài xuéxiào lǐ xuéxí.",    s2uz: "Men maktabda o'qiyman.",            lesson: 8 },
  { id: 149, hanzi: "书店",  pinyin: "shūdiàn",  uzbek: "kitob do'koni",             pos: "ot",      s1zh: "书店在学校前面。",        s1py: "Shūdiàn zài xuéxiào qiánmiàn.", s1uz: "Kitob do'koni maktab oldida.", s2zh: "书店里有很多书。",      s2py: "Shūdiàn lǐ yǒu hěn duō shū.", s2uz: "Kitob do'konida ko'p kitob bor.",   lesson: 8 },
  { id: 150, hanzi: "前",    pinyin: "qián",     uzbek: "oldida, oldingi",           pos: "ravish",  s1zh: "超市在学校前面。",        s1py: "Chāoshì zài xuéxiào qiánmiàn.", s1uz: "Supermarket maktab oldida.",   s2zh: "门前面有人。",          s2py: "Mén qiánmiàn yǒu rén.",        s2uz: "Eshik oldida odam bor.",            lesson: 8 },
  { id: 151, hanzi: "能",    pinyin: "néng",     uzbek: "qila olmoq (imkoniyat)",    pos: "modal",   s1zh: "我今天能去医院。",        s1py: "Wǒ jīntiān néng qù yīyuàn.",  s1uz: "Men bugun kasalxonaga bora olaman.", s2zh: "他不能来。",        s2py: "Tā bù néng lái.",              s2uz: "U kela olmaydi.",                   lesson: 8 },
  { id: 152, hanzi: "到",    pinyin: "dào",      uzbek: "yetib kelmoq, ...ga qadar", pos: "fe'l",    s1zh: "他六点能到家。",          s1py: "Tā liù diǎn néng dào jiā.",    s1uz: "U soat 6 da uyga yetib keladi.", s2zh: "我到了！",              s2py: "Wǒ dào le!",                   s2uz: "Yetib keldim!",                     lesson: 8 },
  { id: 153, hanzi: "午饭",  pinyin: "wǔfàn",    uzbek: "tushlik",                   pos: "ot",      s1zh: "我没吃午饭。",            s1py: "Wǒ méi chī wǔfàn.",           s1uz: "Men tushlik qilmadim.",          s2zh: "一起吃午饭吧！",        s2py: "Yīqǐ chī wǔfàn ba!",          s2uz: "Birga tushlik qilamiz!",            lesson: 8 },
  { id: 154, hanzi: "饭",    pinyin: "fàn",      uzbek: "ovqat, guruch taomi",       pos: "ot",      s1zh: "我们一起吃饭吧！",        s1py: "Wǒmen yīqǐ chīfàn ba!",       s1uz: "Birga ovqat yeymiz!",            s2zh: "做饭很好吃。",          s2py: "Zuòfàn hěn hǎochī.",           s2uz: "Tayyorlangan ovqat juda mazali.",   lesson: 8 },
  { id: 155, hanzi: "大",    pinyin: "dà",       uzbek: "katta, ulkan",              pos: "sifat",   s1zh: "病人很多，医院很大。",    s1py: "Bìngrén hěn duō, yīyuàn hěn dà.", s1uz: "Bemorlar ko'p, kasalxona juda katta.", s2zh: "这个房间很大。", s2py: "Zhège fángjiān hěn dà.",       s2uz: "Bu xona juda katta.",              lesson: 8 },
  { id: 156, hanzi: "病人",  pinyin: "bìngrén",  uzbek: "bemor, kasalxona bemorlari",pos: "ot",      s1zh: "病人很多，他很忙。",      s1py: "Bìngrén hěn duō, tā hěn máng.", s1uz: "Bemorlar ko'p, u juda band.",  s2zh: "病人在医院里。",        s2py: "Bìngrén zài yīyuàn lǐ.",       s2uz: "Bemorlar kasalxonada.",             lesson: 8 },
  { id: 157, hanzi: "多",    pinyin: "duō",      uzbek: "ko'p",                      pos: "sifat",   s1zh: "病人很多。",              s1py: "Bìngrén hěn duō.",             s1uz: "Bemorlar ko'p.",                 s2zh: "超市里有很多东西。",    s2py: "Chāoshì lǐ yǒu hěn duō dōngxi.", s2uz: "Supermarketda ko'p narsa bor.",  lesson: 8 },
  { id: 158, hanzi: "医生",  pinyin: "yīshēng",  uzbek: "shifokor, doktor",          pos: "ot",      s1zh: "我爸爸是医生。",          s1py: "Wǒ bàba shì yīshēng.",         s1uz: "Otam shifokor.",                 s2zh: "医生在医院工作。",      s2py: "Yīshēng zài yīyuàn gōngzuò.", s2uz: "Shifokor kasalxonada ishlaydi.",    lesson: 8 },
  { id: 159, hanzi: "工作",  pinyin: "gōngzuò",  uzbek: "ish; ishlamoq",             pos: "ot/fe'l", s1zh: "他在医院工作。",          s1py: "Tā zài yīyuàn gōngzuò.",       s1uz: "U kasalxonada ishlaydi.",        s2zh: "你做什么工作？",        s2py: "Nǐ zuò shénme gōngzuò?",       s2uz: "Sen qanday ish qilasan?",           lesson: 8 },

  // ── 9-DARS: 我明天上午在学校学习 ──
  { id: 160, hanzi: "前边",  pinyin: "qiánbiān", uzbek: "old tomonda, oldinda",      pos: "ravish",  s1zh: "学校前边有超市。",        s1py: "Xuéxiào qiánbiān yǒu chāoshì.", s1uz: "Maktab oldida supermarket bor.", s2zh: "前边那家店很好。",      s2py: "Qiánbiān nà jiā diàn hěn hǎo.", s2uz: "Oldingi u do'kon juda yaxshi.",    lesson: 9 },
  { id: 161, hanzi: "边",    pinyin: "biān",     uzbek: "tomon, chegara",            pos: "yuklama", s1zh: "左边是书店。",            s1py: "Zuǒbiān shì shūdiàn.",          s1uz: "Chap tomonda kitob do'koni.",    s2zh: "右边是医院。",          s2py: "Yòubiān shì yīyuàn.",           s2uz: "O'ng tomonda kasalxona.",           lesson: 9 },
  { id: 162, hanzi: "外边",  pinyin: "wàibiān",  uzbek: "tashqi tomonda",            pos: "ravish",  s1zh: "外边很冷！",              s1py: "Wàibiān hěn lěng!",             s1uz: "Tashqarida juda sovuq!",         s2zh: "猫在外边。",            s2py: "Māo zài wàibiān.",              s2uz: "Mushuk tashqarida.",                lesson: 9 },
  { id: 163, hanzi: "椅子",  pinyin: "yǐzi",     uzbek: "stul",                      pos: "ot",      s1zh: "书在椅子上边。",          s1py: "Shū zài yǐzi shàngbiān.",       s1uz: "Kitob stul ustida.",             s2zh: "椅子在桌子旁边。",      s2py: "Yǐzi zài zhuōzi pángbiān.",     s2uz: "Stul stol yonida.",                 lesson: 9 },
  { id: 164, hanzi: "上",    pinyin: "shàng",    uzbek: "ustida, yuqori",            pos: "ravish",  s1zh: "书在桌子上。",            s1py: "Shū zài zhuōzi shàng.",         s1uz: "Kitob stol ustida.",             s2zh: "椅子上有猫。",          s2py: "Yǐzi shàng yǒu māo.",           s2uz: "Stul ustida mushuk bor.",           lesson: 9 },
  { id: 165, hanzi: "本",    pinyin: "běn",      uzbek: "dona (kitob/daftar birlik)",pos: "ölçü",   s1zh: "我有三本书。",            s1py: "Wǒ yǒu sān běn shū.",           s1uz: "Mening uch kitobim bor.",        s2zh: "那本书是我的。",        s2py: "Nà běn shū shì wǒ de.",         s2uz: "U kitob meniki.",                   lesson: 9 },
  { id: 166, hanzi: "书",    pinyin: "shū",      uzbek: "kitob",                     pos: "ot",      s1zh: "这本书好看吗？",          s1py: "Zhè běn shū hǎokàn ma?",        s1uz: "Bu kitob qiziqarlimi?",          s2zh: "书在书包里。",          s2py: "Shū zài shūbāo lǐ.",            s2uz: "Kitob sumkada.",                    lesson: 9 },
  { id: 167, hanzi: "那",    pinyin: "nà",       uzbek: "u, o'sha (uzoq)",           pos: "olmosh",  s1zh: "那本书是我的。",          s1py: "Nà běn shū shì wǒ de.",         s1uz: "U kitob meniki.",                s2zh: "那是谁？",              s2py: "Nà shì shuí?",                  s2uz: "U kim?",                            lesson: 9 },
  { id: 168, hanzi: "第",    pinyin: "dì",       uzbek: "tartib son belgisi",        pos: "qo'shim", s1zh: "这是第一本书。",          s1py: "Zhè shì dì yī běn shū.",        s1uz: "Bu birinchi kitob.",             s2zh: "她是第一名。",          s2py: "Tā shì dì yī míng.",            s2uz: "U birinchi o'rinda.",               lesson: 9 },
  { id: 169, hanzi: "学习",  pinyin: "xuéxí",    uzbek: "o'rganmoq, o'qimoq",       pos: "fe'l",    s1zh: "我在学校学习。",          s1py: "Wǒ zài xuéxiào xuéxí.",         s1uz: "Men maktabda o'qiyman.",         s2zh: "你们学习中文吗？",      s2py: "Nǐmen xuéxí Zhōngwén ma?",     s2uz: "Sizlar xitoy tilini o'rganasizlarmi?", lesson: 9 },
  { id: 170, hanzi: "白天",  pinyin: "báitiān",  uzbek: "kunduzi",                   pos: "ravish",  s1zh: "白天我在家读书。",        s1py: "Báitiān wǒ zài jiā dúshū.",     s1uz: "Kunduzi uyda kitob o'qiyman.",   s2zh: "白天学习，晚上休息。",  s2py: "Báitiān xuéxí, wǎnshang xiūxi.", s2uz: "Kunduz o'qish, kechqurun dam olish.", lesson: 9 },
  { id: 171, hanzi: "读书",  pinyin: "dúshū",    uzbek: "kitob o'qimoq",             pos: "fe'l",    s1zh: "我喜欢读书。",            s1py: "Wǒ xǐhuan dúshū.",              s1uz: "Men kitob o'qishni sevaman.",    s2zh: "白天在家读书。",        s2py: "Báitiān zài jiā dúshū.",        s2uz: "Kunduzi uyda kitob o'qiyman.",      lesson: 9 },
  { id: 172, hanzi: "朋友",  pinyin: "péngyou",  uzbek: "do'st",                     pos: "ot",      s1zh: "我和朋友一起玩。",        s1py: "Wǒ hé péngyou yīqǐ wán.",       s1uz: "Men do'stim bilan birga o'ynayman.", s2zh: "她是我的好朋友。",   s2py: "Tā shì wǒ de hǎo péngyou.",    s2uz: "U mening yaxshi do'stim.",          lesson: 9 },
  { id: 173, hanzi: "唱",    pinyin: "chàng",    uzbek: "kuylamoq, qo'shiq aytmoq", pos: "fe'l",    s1zh: "我喜欢唱歌。",            s1py: "Wǒ xǐhuan chànggē.",            s1uz: "Men qo'shiq aytishni sevaman.",  s2zh: "和朋友一起唱歌。",      s2py: "Hé péngyou yīqǐ chànggē.",     s2uz: "Do'st bilan birga qo'shiq aytmoq.", lesson: 9 },
  { id: 174, hanzi: "歌",    pinyin: "gē",       uzbek: "qo'shiq",                   pos: "ot",      s1zh: "这首歌真好听！",          s1py: "Zhè shǒu gē zhēn hǎotīng!",    s1uz: "Bu qo'shiq haqiqatan yoqimli!", s2zh: "你会唱这首歌吗？",      s2py: "Nǐ huì chàng zhè shǒu gē ma?", s2uz: "Bu qo'shiqni kuylay olasanmi?",     lesson: 9 },
  { id: 175, hanzi: "好听",  pinyin: "hǎotīng",  uzbek: "eshitishga yoqimli",        pos: "sifat",   s1zh: "这首歌真好听！",          s1py: "Zhè shǒu gē zhēn hǎotīng!",    s1uz: "Bu qo'shiq haqiqatan yoqimli!", s2zh: "她唱得很好听。",        s2py: "Tā chàng de hěn hǎotīng.",     s2uz: "U juda yoqimli kuylaydi.",           lesson: 9 },
  { id: 176, hanzi: "电视",  pinyin: "diànshì",  uzbek: "televizor",                 pos: "ot",      s1zh: "我喜欢看电视。",          s1py: "Wǒ xǐhuan kàn diànshì.",        s1uz: "Men televizor ko'rishni sevaman.", s2zh: "电视在哪边？",         s2py: "Diànshì zài nǎbiān?",           s2uz: "Televizor qaysi tomonda?",          lesson: 9 },
  { id: 177, hanzi: "狗",    pinyin: "gǒu",      uzbek: "it, kuchuk",                pos: "ot",      s1zh: "我有一只狗。",            s1py: "Wǒ yǒu yī zhī gǒu.",           s1uz: "Mening bir itim bor.",           s2zh: "狗在外边玩。",          s2py: "Gǒu zài wàibiān wán.",          s2uz: "It tashqarida o'ynamoqda.",          lesson: 9 },
  { id: 178, hanzi: "玩",    pinyin: "wán",      uzbek: "o'ynamoq, vaqt o'tkazmoq", pos: "fe'l",    s1zh: "和朋友一起玩！",          s1py: "Hé péngyou yīqǐ wán!",          s1uz: "Do'st bilan birga o'ynamoq!",   s2zh: "狗喜欢在外边玩。",      s2py: "Gǒu xǐhuan zài wàibiān wán.",  s2uz: "It tashqarida o'ynashni sevadi.",    lesson: 9 },

  // ── 10-DARS: 这儿的苹果真便宜！──
  { id: 179, hanzi: "杯子",  pinyin: "bēizi",    uzbek: "piyola, stakan",           pos: "ot",      s1zh: "桌子上有一个杯子。",      s1py: "Zhuōzi shàng yǒu yī gè bēizi.", s1uz: "Stol ustida bir piyola bor.",    s2zh: "这个杯子多少钱？",      s2py: "Zhège bēizi duōshao qián?",     s2uz: "Bu piyola qancha?",                 lesson: 10 },
  { id: 180, hanzi: "售货员",pinyin: "shòuhuòyuán",uzbek: "sotuvchi",               pos: "ot",      s1zh: "售货员，这个多少钱？",    s1py: "Shòuhuòyuán, zhège duōshao qián?", s1uz: "Sotuvchi, bu qancha?",          s2zh: "售货员很热情。",        s2py: "Shòuhuòyuán hěn rèqíng.",      s2uz: "Sotuvchi juda mehribon.",           lesson: 10 },
  { id: 181, hanzi: "这边",  pinyin: "zhèbiān",  uzbek: "bu tomonda, bu yoqda",     pos: "ravish",  s1zh: "请到这边来。",            s1py: "Qǐng dào zhèbiān lái.",         s1uz: "Iltimos, bu tomonga keling.",    s2zh: "这边有水果。",          s2py: "Zhèbiān yǒu shuǐguǒ.",         s2uz: "Bu tomonda meva bor.",              lesson: 10 },
  { id: 182, hanzi: "这些",  pinyin: "zhèxiē",   uzbek: "bular, bu narsalar",       pos: "olmosh",  s1zh: "这些苹果多少钱？",        s1py: "Zhèxiē píngguǒ duōshao qián?", s1uz: "Bu olmalar qancha?",             s2zh: "这些都很便宜！",        s2py: "Zhèxiē dōu hěn piányí!",       s2uz: "Bular hammasi juda arzon!",         lesson: 10 },
  { id: 183, hanzi: "块",    pinyin: "kuài",     uzbek: "yuan (og'zaki pul birligi)",pos: "ot",     s1zh: "三块五一斤。",            s1py: "Sān kuài wǔ yī jīn.",           s1uz: "Bir jini 3.5 yuan.",             s2zh: "这件衣服五十块。",      s2py: "Zhè jiàn yīfu wǔshí kuài.",    s2uz: "Bu kiyim 50 yuan.",                 lesson: 10 },
  { id: 184, hanzi: "那些",  pinyin: "nàxiē",    uzbek: "ular, u narsalar",         pos: "olmosh",  s1zh: "那些衣服很贵。",          s1py: "Nàxiē yīfu hěn guì.",           s1uz: "U kiyimlar juda qimmat.",        s2zh: "那些苹果怎么样？",      s2py: "Nàxiē píngguǒ zěnmeyàng?",    s2uz: "U olmalar qanday?",                 lesson: 10 },
  { id: 185, hanzi: "这儿",  pinyin: "zhèr",     uzbek: "bu yer, bu yerda",         pos: "ravish",  s1zh: "这儿的苹果真便宜！",      s1py: "Zhèr de píngguǒ zhēn piányí!",  s1uz: "Bu yerdagi olmalar haqiqatan arzon!", s2zh: "这儿有水果吗？",     s2py: "Zhèr yǒu shuǐguǒ ma?",         s2uz: "Bu yerda meva bormi?",              lesson: 10 },
  { id: 186, hanzi: "水果",  pinyin: "shuǐguǒ",  uzbek: "meva",                     pos: "ot",      s1zh: "这儿的水果很新鲜。",      s1py: "Zhèr de shuǐguǒ hěn xīnxiān.", s1uz: "Bu yerdagi mevalar juda yangi.", s2zh: "你喜欢吃水果吗？",      s2py: "Nǐ xǐhuan chī shuǐguǒ ma?",    s2uz: "Meva yeyishni yoqtirasanmi?",       lesson: 10 },
  { id: 187, hanzi: "少",    pinyin: "shǎo",     uzbek: "oz, kam",                  pos: "sifat",   s1zh: "苹果少一点吧。",          s1py: "Píngguǒ shǎo yīdiǎn ba.",       s1uz: "Biroz kamroq olma bering.",      s2zh: "今天病人少。",          s2py: "Jīntiān bìngrén shǎo.",        s2uz: "Bugun bemorlar oz.",                lesson: 10 },
  { id: 188, hanzi: "斤",    pinyin: "jīn",      uzbek: "jin (500 gramm)",          pos: "ölçü",   s1zh: "苹果多少钱一斤？",        s1py: "Píngguǒ duōshao qián yī jīn?",  s1uz: "Olma bir jini qancha?",          s2zh: "我买两斤苹果。",        s2py: "Wǒ mǎi liǎng jīn píngguǒ.",    s2uz: "Men ikki jin olma olaman.",         lesson: 10 },
  { id: 189, hanzi: "苹果",  pinyin: "píngguǒ",  uzbek: "olma",                     pos: "ot",      s1zh: "这儿的苹果真便宜！",      s1py: "Zhèr de píngguǒ zhēn piányí!",  s1uz: "Bu yerdagi olmalar haqiqatan arzon!", s2zh: "我喜欢吃苹果。",     s2py: "Wǒ xǐhuan chī píngguǒ.",       s2uz: "Men olma yeyishni sevaman.",         lesson: 10 },
  { id: 190, hanzi: "便宜",  pinyin: "piányí",   uzbek: "arzon",                    pos: "sifat",   s1zh: "这儿的苹果真便宜！",      s1py: "Zhèr de píngguǒ zhēn piányí!",  s1uz: "Bu yerdagi olmalar haqiqatan arzon!", s2zh: "这比那便宜。",        s2py: "Zhè bǐ nà piányí.",            s2uz: "Bu undan arzon.",                   lesson: 10 },
  { id: 191, hanzi: "商店",  pinyin: "shāngdiàn",uzbek: "do'kon, magazin",          pos: "ot",      s1zh: "商店里有很多东西。",      s1py: "Shāngdiàn lǐ yǒu hěn duō dōngxi.", s1uz: "Do'konda ko'p narsa bor.",      s2zh: "那家商店在哪儿？",      s2py: "Nà jiā shāngdiàn zài nǎr?",    s2uz: "U do'kon qayerda?",                 lesson: 10 },
  { id: 192, hanzi: "衣服",  pinyin: "yīfu",     uzbek: "kiyim",                    pos: "ot",      s1zh: "这件衣服多少钱？",        s1py: "Zhè jiàn yīfu duōshao qián?",   s1uz: "Bu kiyim qancha?",               s2zh: "那件衣服很好看。",      s2py: "Nà jiàn yīfu hěn hǎokàn.",     s2uz: "U kiyim juda chiroyli.",            lesson: 10 },
  { id: 193, hanzi: "件",    pinyin: "jiàn",     uzbek: "dona (kiyim birligi)",      pos: "ölçü",   s1zh: "这件衣服多少钱？",        s1py: "Zhè jiàn yīfu duōshao qián?",   s1uz: "Bu kiyim qancha?",               s2zh: "买两件衣服吧。",        s2py: "Mǎi liǎng jiàn yīfu ba.",       s2uz: "Ikki kiyim sotib oling.",           lesson: 10 },
  { id: 194, hanzi: "元",    pinyin: "yuán",     uzbek: "yuan (rasmiy pul birligi)",pos: "ot",      s1zh: "这件衣服八十元。",        s1py: "Zhè jiàn yīfu bāshí yuán.",     s1uz: "Bu kiyim 80 yuan.",              s2zh: "一元等于十毛。",        s2py: "Yī yuán děngyú shí máo.",       s2uz: "Bir yuan o'n fenga teng.",          lesson: 10 },
  { id: 195, hanzi: "怎么样",pinyin: "zěnmeyàng",uzbek: "qanday? (baho so'rash)",   pos: "olmosh",  s1zh: "这件衣服怎么样？",        s1py: "Zhè jiàn yīfu zěnmeyàng?",     s1uz: "Bu kiyim qanday?",               s2zh: "今天怎么样？",          s2py: "Jīntiān zěnmeyàng?",           s2uz: "Bugun qanday bo'ldi?",              lesson: 10 },
  { id: 196, hanzi: "贵",    pinyin: "guì",      uzbek: "qimmat",                   pos: "sifat",   s1zh: "那件衣服太贵了！",        s1py: "Nà jiàn yīfu tài guì le!",     s1uz: "U kiyim juda qimmat!",           s2zh: "这里的东西很贵。",      s2py: "Zhèlǐ de dōngxi hěn guì.",     s2uz: "Bu yerdagi narsalar juda qimmat.",  lesson: 10 },
  { id: 197, hanzi: "穿",    pinyin: "chuān",    uzbek: "kiymoq",                   pos: "fe'l",    s1zh: "你穿这件衣服怎么样？",    s1py: "Nǐ chuān zhè jiàn yīfu zěnmeyàng?", s1uz: "Bu kiyimni kiysan qanday?",    s2zh: "她穿红衣服很好看。",    s2py: "Tā chuān hóng yīfu hěn hǎokàn.", s2uz: "U qizil kiyimda juda chiroyli.",  lesson: 10 },
  { id: 198, hanzi: "女",    pinyin: "nǚ",       uzbek: "ayol, qiz",                pos: "sifat",   s1zh: "那件女衣服多少钱？",      s1py: "Nà jiàn nǚ yīfu duōshao qián?", s1uz: "U ayollar kiyimi qancha?",       s2zh: "她是女学生。",          s2py: "Tā shì nǚ xuéshēng.",          s2uz: "U qiz o'quvchi.",                   lesson: 10 },
  { id: 199, hanzi: "男",    pinyin: "nán",      uzbek: "erkak, o'g'il",            pos: "sifat",   s1zh: "这件男衣服很好看。",      s1py: "Zhè jiàn nán yīfu hěn hǎokàn.", s1uz: "Bu erkaklar kiyimi juda chiroyli.", s2zh: "他是男学生。",        s2py: "Tā shì nán xuéshēng.",         s2uz: "U o'g'il o'quvchi.",                lesson: 10 },
  { id: 200, hanzi: "那儿",  pinyin: "nàr",      uzbek: "u yer, u yerda",           pos: "ravish",  s1zh: "那儿有水果吗？",          s1py: "Nàr yǒu shuǐguǒ ma?",           s1uz: "U yerda meva bormi?",            s2zh: "那儿的东西很便宜。",    s2py: "Nàr de dōngxi hěn piányí.",    s2uz: "U yerdagi narsalar juda arzon.",    lesson: 10 },

  // ── 11-DARS: 我读大学呢 ──
  { id: 201, hanzi: "时候",  pinyin: "shíhou",   uzbek: "payt, vaqt (noaniq)",      pos: "ot",      s1zh: "吃饭的时候不看手机。",    s1py: "Chīfàn de shíhou bù kàn shǒujī.", s1uz: "Ovqat yeyayotganda telefon ko'rma.", s2zh: "小的时候我喜欢玩。",   s2py: "Xiǎo de shíhou wǒ xǐhuan wán.", s2uz: "Kichik paytimda o'ynashni sevardim.", lesson: 11 },
  { id: 202, hanzi: "饭店",  pinyin: "fàndiàn",  uzbek: "restoran",                 pos: "ot",      s1zh: "那个饭店很好。",          s1py: "Nàge fàndiàn hěn hǎo.",         s1uz: "U restoran juda yaxshi.",         s2zh: "我不知道饭店在哪儿。",  s2py: "Wǒ bù zhīdào fàndiàn zài nǎr.", s2uz: "Restoran qayerdaligini bilmayman.", lesson: 11 },
  { id: 203, hanzi: "知道",  pinyin: "zhīdào",   uzbek: "bilmoq (fakt/ma'lumot)",   pos: "fe'l",    s1zh: "我不知道。",              s1py: "Wǒ bù zhīdào.",                s1uz: "Bilmayman.",                      s2zh: "你知道他在哪里吗？",    s2py: "Nǐ zhīdào tā zài nǎlǐ ma?",   s2uz: "Sen u qayerdaligini bilasanmi?",    lesson: 11 },
  { id: 204, hanzi: "正在",  pinyin: "zhèngzài", uzbek: "hozir ... qilmoqda",       pos: "ravish",  s1zh: "我正在吃饭呢。",          s1py: "Wǒ zhèngzài chīfàn ne.",        s1uz: "Men hozir ovqat yeyapman.",       s2zh: "他正在睡觉。",          s2py: "Tā zhèngzài shuìjiào.",         s2uz: "U hozir uxlamoqda.",                lesson: 11 },
  { id: 205, hanzi: "找",    pinyin: "zhǎo",     uzbek: "qidirmoq, izlamoq",        pos: "fe'l",    s1zh: "我在找我的书。",          s1py: "Wǒ zài zhǎo wǒ de shū.",        s1uz: "Men kitobimni qidirmoqdaman.",    s2zh: "你找什么？",            s2py: "Nǐ zhǎo shénme?",              s2uz: "Siz nima qidirmoqdasiz?",           lesson: 11 },
  { id: 206, hanzi: "开车",  pinyin: "kāichē",   uzbek: "mashina haydamoq",         pos: "fe'l",    s1zh: "他正在开车呢。",          s1py: "Tā zhèngzài kāichē ne.",        s1uz: "U hozir mashina haydamoqda.",     s2zh: "你会开车吗？",          s2py: "Nǐ huì kāichē ma?",            s2uz: "Mashina hayday olasanmi?",           lesson: 11 },
  { id: 207, hanzi: "车",    pinyin: "chē",      uzbek: "mashina, transport",        pos: "ot",      s1zh: "他在开车。",              s1py: "Tā zài kāichē.",               s1uz: "U mashina haydamoqda.",           s2zh: "坐车去吧。",            s2py: "Zuò chē qù ba.",               s2uz: "Mashina bilan boring.",             lesson: 11 },
  { id: 208, hanzi: "读",    pinyin: "dú",       uzbek: "o'qimoq (ovoz chiqarib)",  pos: "fe'l",    s1zh: "他读大学呢。",            s1py: "Tā dú dàxué ne.",               s1uz: "U universitetda o'qimoqda.",     s2zh: "请读这个句子。",        s2py: "Qǐng dú zhège jùzi.",          s2uz: "Iltimos, bu gapni o'qing.",         lesson: 11 },
  { id: 209, hanzi: "大学",  pinyin: "dàxué",    uzbek: "universitet",               pos: "ot",      s1zh: "我正在读大学呢。",        s1py: "Wǒ zhèngzài dú dàxué ne.",     s1uz: "Men hozir universitetda o'qimoqdaman.", s2zh: "大学在哪里？",      s2py: "Dàxué zài nǎlǐ?",             s2uz: "Universitet qayerda?",              lesson: 11 },
  { id: 210, hanzi: "大学生",pinyin: "dàxuéshēng",uzbek: "talaba",                  pos: "ot",      s1zh: "他是大学生。",            s1py: "Tā shì dàxuéshēng.",           s1uz: "U talaba.",                       s2zh: "大学生很忙。",          s2py: "Dàxuéshēng hěn máng.",         s2uz: "Talabalar juda band.",              lesson: 11 },
  { id: 211, hanzi: "学",    pinyin: "xué",      uzbek: "o'rganmoq, o'qimoq",       pos: "fe'l",    s1zh: "他要学医。",              s1py: "Tā yào xué yī.",               s1uz: "U tibbiyot o'rganmoqchi.",        s2zh: "我学中文。",            s2py: "Wǒ xué Zhōngwén.",             s2uz: "Men xitoy tilini o'rganaman.",      lesson: 11 },
  { id: 212, hanzi: "医",    pinyin: "yī",       uzbek: "tibbiyot, shifo",          pos: "ot",      s1zh: "他要学医。",              s1py: "Tā yào xué yī.",               s1uz: "U tibbiyot o'rganmoqchi.",        s2zh: "学医很难。",            s2py: "Xué yī hěn nán.",              s2uz: "Tibbiyot o'rganish qiyin.",         lesson: 11 },
  { id: 213, hanzi: "弟弟",  pinyin: "dìdi",     uzbek: "uka (kichik aka)",         pos: "ot",      s1zh: "我弟弟是大学生。",        s1py: "Wǒ dìdi shì dàxuéshēng.",      s1uz: "Ukam talaba.",                    s2zh: "弟弟在哪里？",          s2py: "Dìdi zài nǎlǐ?",              s2uz: "Uka qayerda?",                      lesson: 11 },
  { id: 214, hanzi: "起床",  pinyin: "qǐchuáng", uzbek: "o'rindan turmoq",          pos: "fe'l",    s1zh: "我七点起床。",            s1py: "Wǒ qī diǎn qǐchuáng.",         s1uz: "Men soat 7 da o'rindan turaman.", s2zh: "你几点起床？",          s2py: "Nǐ jǐ diǎn qǐchuáng?",         s2uz: "Sen necha da o'rindan turasan?",    lesson: 11 },
  { id: 215, hanzi: "睡觉",  pinyin: "shuìjiào", uzbek: "uxlamoq",                  pos: "fe'l",    s1zh: "他正在睡觉呢。",          s1py: "Tā zhèngzài shuìjiào ne.",      s1uz: "U hozir uxlamoqda.",             s2zh: "你几点睡觉？",          s2py: "Nǐ jǐ diǎn shuìjiào?",         s2uz: "Sen necha da uxlaysan?",            lesson: 11 },
  { id: 216, hanzi: "睡",    pinyin: "shuì",     uzbek: "uxlamoq (qisqaroq)",       pos: "fe'l",    s1zh: "他还在睡。",              s1py: "Tā hái zài shuì.",             s1uz: "U hali ham uxlamoqda.",           s2zh: "睡不着。",              s2py: "Shuì bù zháo.",                s2uz: "Uxlay olmayapman.",                 lesson: 11 },
  { id: 217, hanzi: "那里",  pinyin: "nàlǐ",     uzbek: "u yerda (janubiy shaklı)", pos: "ravish",  s1zh: "他在那里读大学。",        s1py: "Tā zài nàlǐ dú dàxué.",        s1uz: "U o'sha yerda universitetda o'qimoqda.", s2zh: "那里的大学很好。",   s2py: "Nàlǐ de dàxué hěn hǎo.",       s2uz: "U yerdagi universitetlar yaxshi.",  lesson: 11 },
  { id: 218, hanzi: "哪里",  pinyin: "nǎlǐ",     uzbek: "qayerda? (janubiy shakl)", pos: "olmosh",  s1zh: "你在哪里？",              s1py: "Nǐ zài nǎlǐ?",                s1uz: "Sen qayerdasiz?",                 s2zh: "饭店在哪里？",          s2py: "Fàndiàn zài nǎlǐ?",           s2uz: "Restoran qayerda?",                 lesson: 11 },
  { id: 219, hanzi: "昨天",  pinyin: "zuótiān",  uzbek: "kecha",                    pos: "ravish",  s1zh: "昨天我去了饭店。",        s1py: "Zuótiān wǒ qù le fàndiàn.",    s1uz: "Kecha men restoranga bordim.",    s2zh: "你昨天做什么了？",      s2py: "Nǐ zuótiān zuò shénme le?",    s2uz: "Kecha nima qilding?",               lesson: 11 },
  { id: 220, hanzi: "问",    pinyin: "wèn",      uzbek: "so'ramoq",                 pos: "fe'l",    s1zh: "我问他一个问题。",        s1py: "Wǒ wèn tā yī gè wèntí.",       s1uz: "Men undan bir savol so'radim.",   s2zh: "请问，饭店在哪儿？",    s2py: "Qǐngwèn, fàndiàn zài nǎr?",   s2uz: "Kechirasiz, restoran qayerda?",    lesson: 11 },
  { id: 221, hanzi: "对",    pinyin: "duì",      uzbek: "to'g'ri; ...ga (yo'nalish)",pos: "ravish", s1zh: "对，我知道。",            s1py: "Duì, wǒ zhīdào.",               s1uz: "To'g'ri, bilaman.",               s2zh: "他对我说你好。",        s2py: "Tā duì wǒ shuō nǐ hǎo.",       s2uz: "U menga 'salom' dedi.",             lesson: 11 },
  { id: 222, hanzi: "说",    pinyin: "shuō",     uzbek: "gapirmoq, aytmoq",         pos: "fe'l",    s1zh: "他对我说：你好！",        s1py: "Tā duì wǒ shuō: nǐ hǎo!",      s1uz: "U menga: 'Salom!' dedi.",         s2zh: "你会说中文吗？",        s2py: "Nǐ huì shuō Zhōngwén ma?",     s2uz: "Xitoy tilida gapira olasanmi?",     lesson: 11 },
  { id: 223, hanzi: "要",    pinyin: "yào",      uzbek: "kerak; xohlamoq (kuchli)",  pos: "modal",   s1zh: "我要去大学学习。",        s1py: "Wǒ yào qù dàxué xuéxí.",       s1uz: "Men universitetda o'qishga bormoqchiman.", s2zh: "不要看手机！",     s2py: "Bú yào kàn shǒujī!",           s2uz: "Telefon ko'rma!",                  lesson: 11 },
  { id: 224, hanzi: "小朋友",pinyin: "xiǎopéngyou",uzbek: "bola, yosh do'st",        pos: "ot",      s1zh: "小朋友们都很可爱。",      s1py: "Xiǎopéngyoumen dōu hěn kě'ài.", s1uz: "Bolalar hammasi juda sochiq.",    s2zh: "那个小朋友叫什么名字？",s2py: "Nàge xiǎopéngyou jiào shénme míngzi?", s2uz: "U bolaning ismi nima?", lesson: 11 },

  // ── 12-DARS: 昨天下雪了 ──
  { id: 225, hanzi: "天气",  pinyin: "tiānqì",   uzbek: "ob-havo",                  pos: "ot",      s1zh: "今天天气怎么样？",        s1py: "Jīntiān tiānqì zěnmeyàng?",    s1uz: "Bugun ob-havo qanday?",          s2zh: "天气很冷！",            s2py: "Tiānqì hěn lěng!",             s2uz: "Ob-havo juda sovuq!",               lesson: 12 },
  { id: 226, hanzi: "这里",  pinyin: "zhèlǐ",    uzbek: "bu yerda (janubiy shakl)",  pos: "ravish",  s1zh: "这里下雪了！",            s1py: "Zhèlǐ xià xuě le!",            s1uz: "Bu yerda qor yog'di!",            s2zh: "这里的天气很冷。",      s2py: "Zhèlǐ de tiānqì hěn lěng.",    s2uz: "Bu yerdagi ob-havo juda sovuq.",    lesson: 12 },
  { id: 227, hanzi: "天",    pinyin: "tiān",     uzbek: "kun; osmon",               pos: "ot",      s1zh: "今天天气怎么样？",        s1py: "Jīntiān tiānqì zěnmeyàng?",    s1uz: "Bugun ob-havo qanday?",          s2zh: "三天后我回来。",        s2py: "Sān tiān hòu wǒ huílái.",      s2uz: "Uch kundan keyin qaytaman.",        lesson: 12 },
  { id: 228, hanzi: "下雨",  pinyin: "xià yǔ",   uzbek: "yomg'ir yog'moq",          pos: "fe'l",    s1zh: "昨天下雨了。",            s1py: "Zuótiān xià yǔ le.",            s1uz: "Kecha yomg'ir yog'di.",           s2zh: "今天会下雨吗？",        s2py: "Jīntiān huì xià yǔ ma?",       s2uz: "Bugun yomg'ir yog'adimi?",          lesson: 12 },
  { id: 229, hanzi: "了",    pinyin: "le",       uzbek: "o'tgan/holat o'zg. belgisi",pos: "yuklama", s1zh: "昨天下雪了。",            s1py: "Zuótiān xià xuě le.",           s1uz: "Kecha qor yog'di.",               s2zh: "他来了！",              s2py: "Tā lái le!",                   s2uz: "U keldi!",                          lesson: 12 },
  { id: 230, hanzi: "雨",    pinyin: "yǔ",       uzbek: "yomg'ir",                  pos: "ot",      s1zh: "下雨了，快回来！",        s1py: "Xià yǔ le, kuài huílái!",      s1uz: "Yomg'ir yog'di, tez qayt!",      s2zh: "外边在下雨。",          s2py: "Wàibiān zài xià yǔ.",          s2uz: "Tashqarida yomg'ir yog'moqda.",    lesson: 12 },
  { id: 231, hanzi: "有点儿",pinyin: "yǒudiǎnr", uzbek: "biroz, sal (salbiy his)",   pos: "ravish",  s1zh: "我有点儿冷。",            s1py: "Wǒ yǒudiǎnr lěng.",            s1uz: "Men biroz sovuq (his qilayapman).", s2zh: "今天有点儿热。",      s2py: "Jīntiān yǒudiǎnr rè.",         s2uz: "Bugun biroz issiq.",                lesson: 12 },
  { id: 232, hanzi: "觉得",  pinyin: "juéde",    uzbek: "his qilmoq, deb o'ylamoq",  pos: "fe'l",    s1zh: "我觉得很冷。",            s1py: "Wǒ juéde hěn lěng.",           s1uz: "Men juda sovuq his qilyapman.",   s2zh: "你觉得怎么样？",        s2py: "Nǐ juéde zěnmeyàng?",          s2uz: "Sen qanday his qilyapsan?",         lesson: 12 },
  { id: 233, hanzi: "冷",    pinyin: "lěng",     uzbek: "sovuq",                    pos: "sifat",   s1zh: "今天很冷！",              s1py: "Jīntiān hěn lěng!",            s1uz: "Bugun juda sovuq!",               s2zh: "我有点儿冷。",          s2py: "Wǒ yǒudiǎnr lěng.",            s2uz: "Men biroz sovuq his qilyapman.",   lesson: 12 },
  { id: 234, hanzi: "下",    pinyin: "xià",      uzbek: "tushmoq; yog'moq (ob-havo)",pos: "fe'l",    s1zh: "下雨了！",                s1py: "Xià yǔ le!",                   s1uz: "Yomg'ir yog'di!",                s2zh: "昨天下雪了。",          s2py: "Zuótiān xià xuě le.",          s2uz: "Kecha qor yog'di.",                lesson: 12 },
  { id: 235, hanzi: "雪",    pinyin: "xuě",      uzbek: "qor",                      pos: "ot",      s1zh: "昨天下雪了！",            s1py: "Zuótiān xià xuě le!",           s1uz: "Kecha qor yog'di!",               s2zh: "这里的雪很大。",        s2py: "Zhèlǐ de xuě hěn dà.",         s2uz: "Bu yerdagi qor juda katta.",        lesson: 12 },
  { id: 236, hanzi: "来",    pinyin: "lái",      uzbek: "kelmoq",                   pos: "fe'l",    s1zh: "你来了！",                s1py: "Nǐ lái le!",                   s1uz: "Sen kelding!",                    s2zh: "明天我来找你。",        s2py: "Míngtiān wǒ lái zhǎo nǐ.",     s2uz: "Ertaga seni topgani kelaman.",     lesson: 12 },
  { id: 237, hanzi: "公司",  pinyin: "gōngsī",   uzbek: "kompaniya, firma",          pos: "ot",      s1zh: "我在公司工作。",          s1py: "Wǒ zài gōngsī gōngzuò.",       s1uz: "Men kompaniyada ishlayman.",       s2zh: "公司在哪里？",          s2py: "Gōngsī zài nǎlǐ?",            s2uz: "Kompaniya qayerda?",                lesson: 12 },
  { id: 238, hanzi: "生病",  pinyin: "shēngbìng",uzbek: "kasal bo'lmoq",             pos: "fe'l",    s1zh: "他生病了。",              s1py: "Tā shēngbìng le.",             s1uz: "U kasal bo'ldi.",                 s2zh: "你生病了吗？",          s2py: "Nǐ shēngbìng le ma?",          s2uz: "Kasal bo'ldingmi?",                lesson: 12 },
  { id: 239, hanzi: "看病",  pinyin: "kànbìng",  uzbek: "doktorga ko'rinmoq",        pos: "fe'l",    s1zh: "我要去看病。",            s1py: "Wǒ yào qù kànbìng.",           s1uz: "Men doktorga ko'rinishga boraman.", s2zh: "你去看病了吗？",      s2py: "Nǐ qù kànbìng le ma?",         s2uz: "Doktorga ko'rindingmi?",           lesson: 12 },
  { id: 240, hanzi: "病",    pinyin: "bìng",     uzbek: "kasallik; kasal",           pos: "ot/sifat",s1zh: "我有点儿病。",            s1py: "Wǒ yǒudiǎnr bìng.",            s1uz: "Men biroz kasalman.",             s2zh: "你病了吗？",            s2py: "Nǐ bìng le ma?",               s2uz: "Kasaldingmi?",                      lesson: 12 },
  { id: 241, hanzi: "一点儿",pinyin: "yīdiǎnr",  uzbek: "biroz, ozroq (iltimos/kam)",pos: "ravish",  s1zh: "便宜一点儿吧！",          s1py: "Piányí yīdiǎnr ba!",           s1uz: "Ozroq arzonlashtiring!",          s2zh: "喝一点儿热水。",        s2py: "Hē yīdiǎnr rè shuǐ.",          s2uz: "Biroz iliq suv iching.",            lesson: 12 },
  { id: 242, hanzi: "药",    pinyin: "yào",      uzbek: "dori",                     pos: "ot",      s1zh: "你吃药了吗？",            s1py: "Nǐ chī yào le ma?",            s1uz: "Dorini ichdingmi?",               s2zh: "医生给了我药。",        s2py: "Yīshēng gěi le wǒ yào.",       s2uz: "Shifokor menga dori berdi.",        lesson: 12 },
  { id: 243, hanzi: "回",    pinyin: "huí",      uzbek: "qaytmoq, orqaga kelmoq",   pos: "fe'l",    s1zh: "我回来了。",              s1py: "Wǒ huí lái le.",               s1uz: "Men qaytdim.",                    s2zh: "你几点回家？",          s2py: "Nǐ jǐ diǎn huí jiā?",          s2uz: "Sen necha da uyga qaytasan?",      lesson: 12 },
  { id: 244, hanzi: "再",    pinyin: "zài",      uzbek: "yana, yana bir marta",      pos: "ravish",  s1zh: "再喝一杯吧！",            s1py: "Zài hē yī bēi ba!",            s1uz: "Yana bir piyola iching!",         s2zh: "再见！",                s2py: "Zàijiàn!",                     s2uz: "Ko'rishguncha!",                    lesson: 12 },
  { id: 245, hanzi: "喝",    pinyin: "hē",       uzbek: "ichmoq (suyuqlik)",         pos: "fe'l",    s1zh: "喝一点儿热水。",          s1py: "Hē yīdiǎnr rè shuǐ.",          s1uz: "Biroz iliq suv iching.",          s2zh: "你喜欢喝什么？",        s2py: "Nǐ xǐhuan hē shénme?",         s2uz: "Siz nima ichishni yoqtirasiz?",    lesson: 12 },
  { id: 246, hanzi: "热",    pinyin: "rè",       uzbek: "issiq",                    pos: "sifat",   s1zh: "喝热水对身体好。",        s1py: "Hē rè shuǐ duì shēntǐ hǎo.",  s1uz: "Iliq suv ichish sog'liq uchun yaxshi.", s2zh: "今天很热！",         s2py: "Jīntiān hěn rè!",              s2uz: "Bugun juda issiq!",                lesson: 12 },
  { id: 247, hanzi: "水",    pinyin: "shuǐ",     uzbek: "suv",                      pos: "ot",      s1zh: "多喝热水！",              s1py: "Duō hē rè shuǐ!",              s1uz: "Ko'proq iliq suv iching!",        s2zh: "喝一点儿水吧。",        s2py: "Hē yīdiǎnr shuǐ ba.",          s2uz: "Biroz suv iching.",                lesson: 12 },

  // ── 13-DARS: 请给我一杯茶 ──
  { id: 248, hanzi: "可以",  pinyin: "kěyǐ",     uzbek: "mumkin, bo'ladi (ruxsat)",  pos: "modal",   s1zh: "可以坐这儿吗？",          s1py: "Kěyǐ zuò zhèr ma?",            s1uz: "Bu yerga o'tirsam bo'ladimi?",    s2zh: "可以，没问题！",        s2py: "Kěyǐ, méi wèntí!",            s2uz: "Bo'ladi, muammo yo'q!",             lesson: 13 },
  { id: 249, hanzi: "问题",  pinyin: "wèntí",    uzbek: "savol, muammo",             pos: "ot",      s1zh: "没问题！",                s1py: "Méi wèntí!",                   s1uz: "Muammo yo'q!",                    s2zh: "有问题吗？",            s2py: "Yǒu wèntí ma?",               s2uz: "Savolingiz bormi?",                lesson: 13 },
  { id: 250, hanzi: "卖",    pinyin: "mài",      uzbek: "sotmoq",                   pos: "fe'l",    s1zh: "这儿卖茶吗？",            s1py: "Zhèr mài chá ma?",             s1uz: "Bu yerda choy sotiladimi?",       s2zh: "他们卖面包。",          s2py: "Tāmen mài miànbāo.",           s2uz: "Ular non sotadi.",                  lesson: 13 },
  { id: 251, hanzi: "打电话",pinyin: "dǎ diànhuà",uzbek: "qo'ng'iroq qilmoq",        pos: "fe'l",    s1zh: "给他打电话吧。",          s1py: "Gěi tā dǎ diànhuà ba.",        s1uz: "Unga qo'ng'iroq qiling.",         s2zh: "可以打电话吗？",        s2py: "Kěyǐ dǎ diànhuà ma?",          s2uz: "Qo'ng'iroq qilsam bo'ladimi?",    lesson: 13 },
  { id: 252, hanzi: "一下",  pinyin: "yīxià",    uzbek: "bir lahza, biroz (yumshatish)",pos:"ravish", s1zh: "等一下！",                s1py: "Děng yīxià!",                  s1uz: "Bir lahza kuting!",               s2zh: "请给我看一下。",        s2py: "Qǐng gěi wǒ kàn yīxià.",       s2uz: "Iltimos, bir ko'rib bering.",       lesson: 13 },
  { id: 253, hanzi: "服务员",pinyin: "fúwùyuán", uzbek: "xizmatchi (restoran)",      pos: "ot",      s1zh: "服务员，请给我一杯茶！",  s1py: "Fúwùyuán, qǐng gěi wǒ yī bēi chá!", s1uz: "Xizmatchi, iltimos bir piyola choy!", s2zh: "服务员来了。",     s2py: "Fúwùyuán lái le.",             s2uz: "Xizmatchi keldi.",                 lesson: 13 },
  { id: 254, hanzi: "女士",  pinyin: "nǚshì",    uzbek: "xonim (rasmiy murojaat)",   pos: "ot",      s1zh: "女士，您好！",            s1py: "Nǚshì, nín hǎo!",             s1uz: "Xonim, salom!",                   s2zh: "这位女士叫什么？",      s2py: "Zhè wèi nǚshì jiào shénme?",  s2uz: "Bu xonimning ismi nima?",           lesson: 13 },
  { id: 255, hanzi: "请",    pinyin: "qǐng",     uzbek: "iltimos; marhamat (xushmuomalalik)", pos:"fe'l", s1zh: "请给我一杯茶。",      s1py: "Qǐng gěi wǒ yī bēi chá.",     s1uz: "Iltimos, menga bir piyola choy.", s2zh: "请坐！",                s2py: "Qǐng zuò!",                    s2uz: "Marhamat, o'tiring!",               lesson: 13 },
  { id: 256, hanzi: "坐",    pinyin: "zuò",      uzbek: "o'tirmoq",                 pos: "fe'l",    s1zh: "请坐！",                  s1py: "Qǐng zuò!",                    s1uz: "Marhamat, o'tiring!",             s2zh: "可以坐这儿吗？",        s2py: "Kěyǐ zuò zhèr ma?",           s2uz: "Bu yerga o'tirsam bo'ladimi?",    lesson: 13 },
  { id: 257, hanzi: "给",    pinyin: "gěi",      uzbek: "bermoq; ...ga (predlog)",   pos: "fe'l",    s1zh: "请给我一杯茶。",          s1py: "Qǐng gěi wǒ yī bēi chá.",     s1uz: "Iltimos, menga bir piyola choy.", s2zh: "给他打电话。",          s2py: "Gěi tā dǎ diànhuà.",           s2uz: "Unga qo'ng'iroq qil.",             lesson: 13 },
  { id: 258, hanzi: "杯",    pinyin: "bēi",      uzbek: "piyola (suyuqlik birligi)", pos: "ölçü",   s1zh: "请给我一杯茶。",          s1py: "Qǐng gěi wǒ yī bēi chá.",     s1uz: "Iltimos, menga bir piyola choy.", s2zh: "再来一杯热水。",        s2py: "Zài lái yī bēi rè shuǐ.",     s2uz: "Yana bir piyola iliq suv.",         lesson: 13 },
  { id: 259, hanzi: "早饭",  pinyin: "zǎofàn",   uzbek: "nonushta",                 pos: "ot",      s1zh: "你要什么早饭？",          s1py: "Nǐ yào shénme zǎofàn?",        s1uz: "Siz qanday nonushta olasiz?",     s2zh: "我要早饭。",            s2py: "Wǒ yào zǎofàn.",              s2uz: "Men nonushta olaман.",              lesson: 13 },
  { id: 260, hanzi: "这个",  pinyin: "zhège",    uzbek: "bu (dona + ko'rsatish)",    pos: "olmosh",  s1zh: "我要这个。",              s1py: "Wǒ yào zhège.",                s1uz: "Mana buni olaман.",               s2zh: "这个多少钱？",          s2py: "Zhège duōshao qián?",          s2uz: "Bu qancha?",                        lesson: 13 },
  { id: 261, hanzi: "面包",  pinyin: "miànbāo",  uzbek: "non, xo'buz",              pos: "ot",      s1zh: "请给我面包。",            s1py: "Qǐng gěi wǒ miànbāo.",         s1uz: "Iltimos, menga non bering.",      s2zh: "面包多少钱？",          s2py: "Miànbāo duōshao qián?",        s2uz: "Non qancha?",                       lesson: 13 },
  { id: 262, hanzi: "鸡蛋",  pinyin: "jīdàn",    uzbek: "tuxum",                    pos: "ot",      s1zh: "我要鸡蛋。",              s1py: "Wǒ yào jīdàn.",                s1uz: "Tuxum olaман.",                   s2zh: "一个鸡蛋多少钱？",      s2py: "Yī gè jīdàn duōshao qián?",   s2uz: "Bir tuxum qancha?",                lesson: 13 },
  { id: 263, hanzi: "先生",  pinyin: "xiānsheng",uzbek: "janob (erkak murojaat)",    pos: "ot",      s1zh: "先生，请坐！",            s1py: "Xiānsheng, qǐng zuò!",         s1uz: "Janob, marhamat o'tiring!",       s2zh: "这位先生叫什么？",      s2py: "Zhè wèi xiānsheng jiào shénme?", s2uz: "Bu janobning ismi nima?",       lesson: 13 },
  { id: 264, hanzi: "一半",  pinyin: "yībàn",    uzbek: "yarmi, yarmisi",            pos: "son",     s1zh: "我要一半面包。",          s1py: "Wǒ yào yībàn miànbāo.",        s1uz: "Yarim non olaман.",               s2zh: "一半给我。",            s2py: "Yībàn gěi wǒ.",                s2uz: "Yarmini menga bering.",             lesson: 13 },
  { id: 265, hanzi: "茶",    pinyin: "chá",      uzbek: "choy",                     pos: "ot",      s1zh: "请给我一杯茶。",          s1py: "Qǐng gěi wǒ yī bēi chá.",     s1uz: "Iltimos, menga bir piyola choy.", s2zh: "你喜欢喝茶吗？",        s2py: "Nǐ xǐhuan hē chá ma?",        s2uz: "Choy ichishni yoqtirasizmi?",      lesson: 13 },

  // ── 14-DARS: 我看了一个电影 ──
  { id: 266, hanzi: "火车",  pinyin: "huǒchē",   uzbek: "poyezd",                   pos: "ot",      s1zh: "我坐火车去北京。",        s1py: "Wǒ zuò huǒchē qù Běijīng.",    s1uz: "Men poyezd bilan Pekinга boraman.", s2zh: "火车几点开？",         s2py: "Huǒchē jǐ diǎn kāi?",          s2uz: "Poyezd necha da jo'naydi?",        lesson: 14 },
  { id: 267, hanzi: "中午",  pinyin: "zhōngwǔ",  uzbek: "tushlik vaqti (12:00)",    pos: "ravish",  s1zh: "中午我们吃饭吧。",        s1py: "Zhōngwǔ wǒmen chīfàn ba.",     s1uz: "Tushda birga ovqatlanamiz.",     s2zh: "中午十二点。",          s2py: "Zhōngwǔ shí'èr diǎn.",         s2uz: "Tush vaqti soat 12.",              lesson: 14 },
  { id: 268, hanzi: "开",    pinyin: "kāi",      uzbek: "ochmoq; jo'namoq (transport)",pos:"fe'l",  s1zh: "火车八点开。",            s1py: "Huǒchē bā diǎn kāi.",           s1uz: "Poyezd soat 8 da jo'naydi.",     s2zh: "开门！",                s2py: "Kāi mén!",                     s2uz: "Eshikni och!",                     lesson: 14 },
  { id: 269, hanzi: "有些",  pinyin: "yǒuxiē",   uzbek: "ba'zilari, ayrimlari",     pos: "olmosh",  s1zh: "有些学生喜欢写字。",      s1py: "Yǒuxiē xuéshēng xǐhuan xiě zì.", s1uz: "Ba'zi o'quvchilar harf yozishni sevadi.", s2zh: "有些汉字很难。",   s2py: "Yǒuxiē Hànzì hěn nán.",        s2uz: "Ba'zi xitoy harflari juda qiyin.", lesson: 14 },
  { id: 270, hanzi: "有的",  pinyin: "yǒude",    uzbek: "ba'zilari (kontrast)",     pos: "olmosh",  s1zh: "有的喜欢，有的不喜欢。",  s1py: "Yǒude xǐhuan, yǒude bù xǐhuan.", s1uz: "Ba'zilari yaxshi ko'radi, ba'zilari yo'q.", s2zh: "有的同学学汉字。", s2py: "Yǒude tóngxué xué Hànzì.",     s2uz: "Ba'zi sinfdoshlar xitoy yozuvini o'rganadi.", lesson: 14 },
  { id: 271, hanzi: "写",    pinyin: "xiě",      uzbek: "yozmoq",                   pos: "fe'l",    s1zh: "我看了电影，还写了作业。",s1py: "Wǒ kàn le diànyǐng, hái xiě le zuòyè.", s1uz: "Kino ko'rdim, uyga ishni ham yozdim.", s2zh: "你会写汉字吗？",    s2py: "Nǐ huì xiě Hànzì ma?",         s2uz: "Xitoy harflarini yoza olasanmi?",  lesson: 14 },
  { id: 272, hanzi: "都",    pinyin: "dōu",      uzbek: "hammasi, barchasi",         pos: "ravish",  s1zh: "他们都是学生。",          s1py: "Tāmen dōu shì xuéshēng.",       s1uz: "Ular hammasi o'quvchi.",          s2zh: "我们都喜欢看电影。",    s2py: "Wǒmen dōu xǐhuan kàn diànyǐng.", s2uz: "Biz hammamiz kino ko'rishni sevamiz.", lesson: 14 },
  { id: 273, hanzi: "听",    pinyin: "tīng",     uzbek: "eshitmoq, tinglаmoq",      pos: "fe'l",    s1zh: "我听了他说的话。",        s1py: "Wǒ tīng le tā shuō de huà.",   s1uz: "Men uning gaplarini eshitdim.",   s2zh: "听音乐很开心。",        s2py: "Tīng yīnyuè hěn kāixīn.",       s2uz: "Musiqa tinglash juda yoqimli.",    lesson: 14 },
  { id: 274, hanzi: "哪些",  pinyin: "nǎxiē",    uzbek: "qaysilar? (ko'plik savol)",pos: "olmosh",  s1zh: "哪些汉字你会写？",        s1py: "Nǎxiē Hànzì nǐ huì xiě?",      s1uz: "Qaysi xitoy harflarini yoza olasiz?", s2zh: "哪些同学在学汉语？",s2py: "Nǎxiē tóngxué zài xué Hànyǔ?", s2uz: "Qaysi sinfdoshlar xitoy tilini o'rganmoqda?", lesson: 14 },
  { id: 275, hanzi: "字",    pinyin: "zì",       uzbek: "harf, belgi, so'z",        pos: "ot",      s1zh: "你会写这个字吗？",        s1py: "Nǐ huì xiě zhège zì ma?",       s1uz: "Bu harfni yoza olasizmi?",       s2zh: "汉字很有意思。",        s2py: "Hànzì hěn yǒu yìsi.",           s2uz: "Xitoy harflari juda qiziqarli.",   lesson: 14 },
  { id: 276, hanzi: "汉语",  pinyin: "Hànyǔ",    uzbek: "xitoy tili (og'zaki)",     pos: "ot",      s1zh: "我在学汉语。",            s1py: "Wǒ zài xué Hànyǔ.",             s1uz: "Men xitoy tilini o'rganmoqdaman.", s2zh: "你的汉语很好！",       s2py: "Nǐ de Hànyǔ hěn hǎo!",         s2uz: "Sizning xitoychangiz juda yaxshi!", lesson: 14 },
  { id: 277, hanzi: "汉字",  pinyin: "Hànzì",    uzbek: "xitoy harflari (yozma)",   pos: "ot",      s1zh: "汉字很难写。",            s1py: "Hànzì hěn nán xiě.",            s1uz: "Xitoy harflarini yozish juda qiyin.", s2zh: "你会写几个汉字？",  s2py: "Nǐ huì xiě jǐ gè Hànzì?",      s2uz: "Siz nechta xitoy harfini yoza olasiz?", lesson: 14 },
  { id: 278, hanzi: "明年",  pinyin: "míngnián", uzbek: "kelgusi yil",               pos: "ravish",  s1zh: "明年我要去中国。",        s1py: "Míngnián wǒ yào qù Zhōngguó.", s1uz: "Kelgusi yil Xitoyga bormoqchiman.", s2zh: "明年你做什么？",      s2py: "Míngnián nǐ zuò shénme?",       s2uz: "Kelgusi yil nima qilasiz?",        lesson: 14 },
  { id: 279, hanzi: "中学",  pinyin: "zhōngxué", uzbek: "o'rta maktab",             pos: "ot",      s1zh: "他在中学学习。",          s1py: "Tā zài zhōngxué xuéxí.",        s1uz: "U o'rta maktabda o'qiydi.",      s2zh: "中学生很忙。",          s2py: "Zhōngxuéshēng hěn máng.",       s2uz: "O'rta maktab o'quvchilari juda band.", lesson: 14 },
  { id: 280, hanzi: "小学",  pinyin: "xiǎoxué",  uzbek: "boshlang'ich maktab",       pos: "ot",      s1zh: "她在小学教书。",          s1py: "Tā zài xiǎoxué jiāoshū.",       s1uz: "U boshlang'ich maktabda dars beradi.", s2zh: "小学生几岁？",     s2py: "Xiǎoxuéshēng jǐ suì?",          s2uz: "Boshlang'ich maktab o'quvchisi necha yosh?", lesson: 14 },
  { id: 281, hanzi: "中学生",pinyin: "zhōngxuéshēng", uzbek: "o'rta maktab o'quvchisi", pos:"ot",  s1zh: "他是中学生。",            s1py: "Tā shì zhōngxuéshēng.",         s1uz: "U o'rta maktab o'quvchisi.",     s2zh: "中学生们都很忙。",      s2py: "Zhōngxuéshēngmen dōu hěn máng.", s2uz: "O'rta maktab o'quvchilari hammasi band.", lesson: 14 },
  { id: 282, hanzi: "小学生",pinyin: "xiǎoxuéshēng", uzbek: "boshlang'ich maktab o'quvchisi", pos:"ot", s1zh: "小学生在学汉字。",    s1py: "Xiǎoxuéshēng zài xué Hànzì.",  s1uz: "Boshlang'ich o'quvchilar xitoy harflarini o'rganmoqda.", s2zh: "小学生很可爱。", s2py: "Xiǎoxuéshēng hěn kě'ài.",       s2uz: "Boshlang'ich o'quvchilar juda sochiq.", lesson: 14 },
  { id: 283, hanzi: "上学",  pinyin: "shàngxué", uzbek: "maktabga bormoq",           pos: "fe'l",    s1zh: "他每天上学。",            s1py: "Tā měitiān shàngxué.",          s1uz: "U har kuni maktabga boradi.",     s2zh: "你几点上学？",          s2py: "Nǐ jǐ diǎn shàngxué?",          s2uz: "Sen necha da maktabga borasan?",   lesson: 14 },
  { id: 284, hanzi: "他们",  pinyin: "tāmen",    uzbek: "ular (erkaklar yoki aralash)",pos:"olmosh", s1zh: "他们都是学生。",          s1py: "Tāmen dōu shì xuéshēng.",       s1uz: "Ular hammasi o'quvchi.",          s2zh: "他们在哪里？",          s2py: "Tāmen zài nǎlǐ?",               s2uz: "Ular qayerda?",                    lesson: 14 },
  { id: 285, hanzi: "她们",  pinyin: "tāmen",    uzbek: "ular (faqat ayollar)",      pos: "olmosh",  s1zh: "她们都很漂亮。",          s1py: "Tāmen dōu hěn piàoliang.",      s1uz: "Ular hammasi juda chiroyli.",     s2zh: "她们是同学。",          s2py: "Tāmen shì tóngxué.",             s2uz: "Ular sinfdosh.",                   lesson: 14 },
  { id: 286, hanzi: "它们",  pinyin: "tāmen",    uzbek: "ular (narsalar/hayvonlar)", pos: "olmosh",  s1zh: "它们都很可爱。",          s1py: "Tāmen dōu hěn kě'ài.",          s1uz: "Ular hammasi juda sochiq.",       s2zh: "它们在桌子上。",        s2py: "Tāmen zài zhuōzi shàng.",        s2uz: "Ular stol ustida.",                lesson: 14 },
  { id: 287, hanzi: "晚",    pinyin: "wǎn",      uzbek: "kech (vaqt); kechikmoq",    pos: "sifat",   s1zh: "你来晚了！",              s1py: "Nǐ lái wǎn le!",               s1uz: "Sen kech kelding!",               s2zh: "不要来晚了。",          s2py: "Bú yào lái wǎn le.",             s2uz: "Kech kelma.",                      lesson: 14 },

  // ── 15-DARS: 大兴机场见 ──
  { id: 288, hanzi: "爱",    pinyin: "ài",       uzbek: "sevmoq, muhabbat",          pos: "fe'l",    s1zh: "我爱中文！",              s1py: "Wǒ ài Zhōngwén!",              s1uz: "Men xitoy tilini sevaman!",       s2zh: "他爱他的家人。",        s2py: "Tā ài tā de jiārén.",           s2uz: "U oilasini sevadi.",                lesson: 15 },
  { id: 289, hanzi: "哪个",  pinyin: "nǎge",     uzbek: "qaysi biri? (dona savol)",  pos: "olmosh",  s1zh: "哪个机场？",              s1py: "Nǎge jīchǎng?",                s1uz: "Qaysi aeroport?",                s2zh: "你喜欢哪个城市？",      s2py: "Nǐ xǐhuan nǎge chéngshì?",     s2uz: "Qaysi shaharni yaxshi ko'rasiz?",  lesson: 15 },
  { id: 290, hanzi: "去年",  pinyin: "qùnián",   uzbek: "o'tgan yil",                pos: "ravish",  s1zh: "去年我去了西安。",        s1py: "Qùnián wǒ qù le Xī'ān.",       s1uz: "O'tgan yil men Si'anga bordim.", s2zh: "去年你做什么了？",      s2py: "Qùnián nǐ zuò shénme le?",      s2uz: "O'tgan yil nima qilding?",         lesson: 15 },
  { id: 291, hanzi: "男朋友",pinyin: "nánpéngyou",uzbek: "yigit do'st, sevgilisi",   pos: "ot",      s1zh: "她男朋友在北京。",        s1py: "Tā nánpéngyou zài Běijīng.",   s1uz: "Uning sevgilisi Pekinda.",        s2zh: "你有男朋友吗？",        s2py: "Nǐ yǒu nánpéngyou ma?",         s2uz: "Sevgilingiz bormi?",               lesson: 15 },
  { id: 292, hanzi: "几",    pinyin: "jǐ",       uzbek: "necha? (kichik son savol)",  pos: "olmosh",  s1zh: "你去了几年了？",          s1py: "Nǐ qù le jǐ nián le?",         s1uz: "Necha yil bo'ldi?",               s2zh: "几小时的飞机？",        s2py: "Jǐ xiǎoshí de fēijī?",          s2uz: "Necha soatlik parvoz?",             lesson: 15 },
  { id: 293, hanzi: "年",    pinyin: "nián",      uzbek: "yil",                       pos: "ot",      s1zh: "今年我要去中国。",        s1py: "Jīnnián wǒ yào qù Zhōngguó.", s1uz: "Bu yil Xitoyga bormoqchiman.",   s2zh: "他在北京住了三年了。",  s2py: "Tā zài Běijīng zhù le sān nián le.", s2uz: "U Pekinda uch yil yashadi.",     lesson: 15 },
  { id: 294, hanzi: "好玩儿",pinyin: "hǎowánr",  uzbek: "qiziqarli, mazali (er-hua)",pos: "sifat",   s1zh: "西安真好玩儿！",          s1py: "Xī'ān zhēn hǎowánr!",          s1uz: "Si'an haqiqatan qiziqarli!",     s2zh: "那个地方好玩儿吗？",    s2py: "Nàge dìfang hǎowánr ma?",        s2uz: "U joy qiziqarlimi?",               lesson: 15 },
  { id: 295, hanzi: "西安",  pinyin: "Xī'ān",    uzbek: "Si'an (shahar nomi)",       pos: "ot",      s1zh: "去年我去了西安。",        s1py: "Qùnián wǒ qù le Xī'ān.",       s1uz: "O'tgan yil men Si'anga bordim.", s2zh: "西安有很多好玩儿的地方。",s2py: "Xī'ān yǒu hěn duō hǎowánr de dìfang.", s2uz: "Si'anda ko'p qiziqarli joylar bor.", lesson: 15 },
  { id: 296, hanzi: "北京",  pinyin: "Běijīng",  uzbek: "Pekin (poytaxt)",           pos: "ot",      s1zh: "她男朋友在北京工作。",    s1py: "Tā nánpéngyou zài Běijīng gōngzuò.", s1uz: "Uning sevgilisi Pekinda ishlaydi.", s2zh: "北京有大兴机场。",   s2py: "Běijīng yǒu Dàxīng Jīchǎng.",  s2uz: "Pekinda Daxing aeroporti bor.",    lesson: 15 },
  { id: 297, hanzi: "飞机",  pinyin: "fēijī",    uzbek: "samolyot",                  pos: "ot",      s1zh: "我坐飞机去北京。",        s1py: "Wǒ zuò fēijī qù Běijīng.",     s1uz: "Men samolyot bilan Pekinга boraman.", s2zh: "飞机几点到？",       s2py: "Fēijī jǐ diǎn dào?",            s2uz: "Samolyot necha da yetib keladi?",  lesson: 15 },
  { id: 298, hanzi: "小时",  pinyin: "xiǎoshí",  uzbek: "soat (davomiylik)",          pos: "ot",      s1zh: "飞机要三个小时。",        s1py: "Fēijī yào sān gè xiǎoshí.",    s1uz: "Samolyot uch soat davom etadi.",  s2zh: "等了两个小时了。",      s2py: "Děng le liǎng gè xiǎoshí le.",  s2uz: "Ikki soatdan beri kutmoqdaman.",   lesson: 15 },
  { id: 299, hanzi: "家人",  pinyin: "jiārén",   uzbek: "oila a'zolari",             pos: "ot",      s1zh: "我的家人都在西安。",      s1py: "Wǒ de jiārén dōu zài Xī'ān.",  s1uz: "Mening oilamdagilar Si'anda.",    s2zh: "她很爱她的家人。",      s2py: "Tā hěn ài tā de jiārén.",       s2uz: "U oilasini juda sevadi.",           lesson: 15 },
  { id: 300, hanzi: "时间",  pinyin: "shíjiān",  uzbek: "vaqt (o'lchanadigan)",       pos: "ot",      s1zh: "你有时间吗？",            s1py: "Nǐ yǒu shíjiān ma?",           s1uz: "Vaqtingiz bormi?",               s2zh: "没有时间去机场。",      s2py: "Méiyǒu shíjiān qù jīchǎng.",    s2uz: "Aeroportga borish uchun vaqt yo'q.", lesson: 15 },
  { id: 301, hanzi: "机场",  pinyin: "jīchǎng",  uzbek: "aeroport",                  pos: "ot",      s1zh: "我去机场接你。",          s1py: "Wǒ qù jīchǎng jiē nǐ.",        s1uz: "Men aeroportga seni kutib olishga boraman.", s2zh: "机场在哪里？",   s2py: "Jīchǎng zài nǎlǐ?",            s2uz: "Aeroport qayerda?",               lesson: 15 },
  { id: 302, hanzi: "接",    pinyin: "jiē",      uzbek: "kutib olmoq, qabul qilmoq", pos: "fe'l",    s1zh: "我去机场接你。",          s1py: "Wǒ qù jīchǎng jiē nǐ.",        s1uz: "Men seni aeroportda kutib olaman.", s2zh: "他来接我了！",       s2py: "Tā lái jiē wǒ le!",             s2uz: "U meni kutib olishga keldi!",      lesson: 15 },
  { id: 303, hanzi: "住",    pinyin: "zhù",      uzbek: "yashаmoq, turmoq",           pos: "fe'l",    s1zh: "她住在北京。",            s1py: "Tā zhù zài Běijīng.",           s1uz: "U Pekinda yashaydi.",             s2zh: "你住在哪里？",          s2py: "Nǐ zhù zài nǎlǐ?",              s2uz: "Siz qayerda yashaysiz?",           lesson: 15 },
  { id: 304, hanzi: "早",    pinyin: "zǎo",      uzbek: "erta; xayrli tong",          pos: "sifat",   s1zh: "早！你来早了！",          s1py: "Zǎo! Nǐ lái zǎo le!",          s1uz: "Erta! Sen erta kelding!",         s2zh: "要早点来机场。",        s2py: "Yào zǎo diǎn lái jīchǎng.",     s2uz: "Aeroportga erta kelish kerak.",    lesson: 15 },
  { id: 305, hanzi: "那",    pinyin: "nà",       uzbek: "unda, u holda (bog'lovchi)", pos: "ravish",  s1zh: "那我去机场接你！",        s1py: "Nà wǒ qù jīchǎng jiē nǐ!",    s1uz: "Unda men aeroportga seni kutib olishga boraman!", s2zh: "那你去吧！",   s2py: "Nà nǐ qù ba!",                  s2uz: "Unda sen boring!",                 lesson: 15 },
  { id: 306, hanzi: "大兴机场",pinyin: "Dàxīng Jīchǎng", uzbek: "Daxing aeroporti (Pekin)", pos: "ot", s1zh: "大兴机场见！",           s1py: "Dàxīng Jīchǎng jiàn!",         s1uz: "Daxing aeroportida ko'rishamiz!", s2zh: "大兴机场在北京南边。",  s2py: "Dàxīng Jīchǎng zài Běijīng nánbiān.", s2uz: "Daxing aeroporti Pekinning janubida.", lesson: 15 },
];

// ============================================================
// HSK 1 GRAMMATIKALAR
// ============================================================
const HSK1_GRAMMAR = [
  // ── 1-DARS GRAMMATIKALARI ──
  {
    id: 1, lesson: 1,
    title: "1. 你 va 您 — Sen va Siz",
    rule: "你 (nǐ) = sen (oddiy) | 您 (nín) = Siz (hurmatli)",
    explanation: "Xitoy tilida ikki xil 'sen/siz' mavjud:\n\n• 你 (nǐ) — tengdosh yoki yaqin odamga, do'stga, yoshroq kishiga ishlatiladi.\n• 您 (nín) — o'qituvchi, katta yoshli, hurmat ko'rsatilishi kerak bo'lgan odamga ishlatiladi.\n\nO'zbek tilida ham xuddi shunday: 'sen' va 'Siz' farqi bor. Xitoy tilida bu farq juda muhim — o'qituvchingizga 你 deb murojaat qilsangiz, bu beadablik hisoblanishi mumkin!",
    examples: [
      { zh: "你好！（do'stga）", py: "Nǐ hǎo!", uz: "Salom! (tengdoshga)" },
      { zh: "您好！（o'qituvchiga）", py: "Nín hǎo!", uz: "Salom! (hurmat bilan)" },
      { zh: "您是老师吗？", py: "Nín shì lǎoshī ma?", uz: "Siz o'qituvchimisiz?" },
      { zh: "你是学生吗？", py: "Nǐ shì xuéshēng ma?", uz: "Sen o'quvchimisan?" },
    ]
  },
  {
    id: 2, lesson: 1,
    title: "2. 们 (men) — Ko'plik qo'shimchasi",
    rule: "Olmosh/ot + 们 → ko'plik ma'nosi",
    explanation: "们 (men) — faqat kishilarga qo'shiladigan ko'plik qo'shimchasi. Narsalarga qo'shib bo'lmaydi!\n\n• 你 → 你们 (senlar/sizlar)\n• 我 → 我们 (biz)\n• 他/她 → 他们/她们 (ular)\n• 老师 → 老师们 (o'qituvchilar)\n• 同学 → 同学们 (sinfdoshlar)\n• 学生 → 学生们 (o'quvchilar)\n\nDiqqat: 大家 (hamma) so'ziga 们 qo'shib bo'lmaydi — u allaqachon ko'plikni anglatadi!",
    examples: [
      { zh: "你们好！", py: "Nǐmen hǎo!", uz: "Sizlarga salom! (bir nechta kishiga)" },
      { zh: "我们是学生。", py: "Wǒmen shì xuéshēng.", uz: "Biz o'quvchimiz." },
      { zh: "老师们很好。", py: "Lǎoshīmen hěn hǎo.", uz: "O'qituvchilar juda yaxshi." },
      { zh: "同学们，再见！", py: "Tóngxuémen, zàijiàn!", uz: "Sinfdoshlar, xayr!" },
    ]
  },
  {
    id: 3, lesson: 1,
    title: "3. 你好 salomlashish formulasi",
    rule: "Kishi + 好 → salomlashish",
    explanation: "好 (hǎo) asosan 'yaxshi' degan ma'noni anglatadi. Lekin salomlashishda maxsus formula sifatida ishlatiladi:\n\n• 你好 = Sen + yaxshi → 'Salom!' (bitta kishiga)\n• 您好 = Siz + yaxshi → 'Salom!' (hurmatli)\n• 大家好 = Hamma + yaxshi → 'Hammaga salom!'\n• 老师好 = O'qituvchi + yaxshi → 'O'qituvchi, salom!'\n\nShu formula bilan istalgan odamga salomlashish mumkin: 妈妈好! (Oyi, salom!), 朋友好! (Do'st, salom!)",
    examples: [
      { zh: "你好！", py: "Nǐ hǎo!", uz: "Salom! (bir kishiga)" },
      { zh: "大家好！", py: "Dàjiā hǎo!", uz: "Hammaga salom!" },
      { zh: "老师好！", py: "Lǎoshī hǎo!", uz: "O'qituvchi, salom!" },
      { zh: "同学们好！", py: "Tóngxuémen hǎo!", uz: "Sinfdoshlar, salom!" },
    ]
  },
  {
    id: 4, lesson: 1,
    title: "4. 谢谢 va 不客气 — Minnatdorlik dialogи",
    rule: "谢谢(你/您) ↔ 不客气",
    explanation: "Bu ikki ibora doim juft ishlatiladi — savol-javob kabi:\n\n• 谢谢 (xièxie) = rahmat\n• 谢谢你 (xièxie nǐ) = senga rahmat\n• 谢谢您 (xièxie nín) = Sizga rahmat (hurmatli)\n• 不客气 (bù kèqi) = arzimaydi / marhamat\n\n不客气 so'zma-so'z: 不 = yo'q, emas | 客气 = andisha, mulozamat. Ya'ni: 'Andisha qilmang, arzimaydi!'\n\nBoshqa javob variantlari: 没关系 (méi guānxi) — hech qisi yo'q, 好的 (hǎo de) — xo'p.",
    examples: [
      { zh: "谢谢！—不客气！", py: "Xièxie! — Bù kèqi!", uz: "Rahmat! — Arzimaydi!" },
      { zh: "谢谢你，老师！", py: "Xièxie nǐ, lǎoshī!", uz: "O'qituvchi, rahmat!" },
      { zh: "谢谢您！—不客气。", py: "Xièxie nín! — Bù kèqi.", uz: "Sizga rahmat! — Arzimaydi." },
      { zh: "不客气，这是我的工作。", py: "Bù kèqi, zhè shì wǒ de gōngzuò.", uz: "Arzimaydi, bu mening ishim." },
    ]
  },
  {
    id: 5, lesson: 1,
    title: "5. 再见 — Xayrlashish",
    rule: "再见 = yana + ko'rmoq → Ko'rishguncha!",
    explanation: "再见 (zàijiàn) so'zma-so'z: 再 = yana, qayta | 见 = ko'rmoq, uchrashmoq. Ya'ni: 'Yana ko'rishguncha!'\n\nXayrlashish variantlari:\n• 再见 — umumiy 'xayr'\n• 明天见 (míngtiān jiàn) — ertaga ko'rishguncha\n• 下次见 (xià cì jiàn) — keyingi safar ko'rishguncha\n• 拜拜 (báibái) — norasmiy 'bye-bye'\n\nDiqqat: O'qituvchi bilan xayrlashganda 老师，再见！ deyish odatiy va to'g'ri.",
    examples: [
      { zh: "再见！", py: "Zàijiàn!", uz: "Xayr!" },
      { zh: "老师，再见！", py: "Lǎoshī, zàijiàn!", uz: "O'qituvchi, xayr!" },
      { zh: "同学们，再见！", py: "Tóngxuémen, zàijiàn!", uz: "Sinfdoshlar, xayr!" },
      { zh: "明天见！", py: "Míngtiān jiàn!", uz: "Ertaga ko'rishguncha!" },
    ]
  },

  // ── 2-DARS GRAMMATIKALARI: 我叫李文 ──
  {
    id: 6, lesson: 2,
    title: "1. 叫 (jiào) — Ism aytish formulasi",
    rule: "我叫 + Ism  |  你叫什么名字？",
    explanation: "叫 (jiào) so'zma-so'z 'chaqirmoq, nomlashmoq' demak. Ism aytishda asosiy formula:\n\n• 我叫 + [ism] → Mening ismim ...\n• 你叫什么？→ Sening isming nima?\n• 你叫什么名字？→ Sening to'liq isming nima?\n\n是 bilan farqi:\n• 我是李文 — Men Li Ven (o'quvchi/shaxs sifatida)\n• 我叫李文 — Mening ismim Li Ven (aniq ism aytish)\n\nIkkisi ham to'g'ri, lekin ism aytishda 叫 tabiiyroq.",
    examples: [
      { zh: "我叫李文。",         py: "Wǒ jiào Lǐ Wén.",          uz: "Mening ismim Li Ven." },
      { zh: "你叫什么名字？",     py: "Nǐ jiào shénme míngzi?",   uz: "Sening isming nima?" },
      { zh: "她叫王芳。",         py: "Tā jiào Wáng Fāng.",        uz: "Uning ismi Van Fang." },
      { zh: "老师叫什么名字？",   py: "Lǎoshī jiào shénme míngzi?", uz: "O'qituvchining ismi nima?" },
    ]
  },
  {
    id: 7, lesson: 2,
    title: "2. 什么 (shénme) — 'Nima?' so'roq olmoshi",
    rule: "什么 + Ot  |  Ot + 什么？",
    explanation: "什么 (shénme) = 'nima?' — eng ko'p ishlatiladigan so'roq olmoshlaridan biri.\n\n• 什么 gapda fe'l yoki otdan oldin keladi\n• 吗 kabi gap oxiriga qo'shilmaydi — o'zi savol yasaydi!\n• 什么 bilan 吗 birga ishlatilmaydi\n\nAsosiy birikmalar:\n• 什么名字 = qanday ism / nima ism\n• 什么意思 = nima ma'no (keyinroq)\n• 叫什么 = nima deb ataladi\n\n⚠️ 什么 bor gapga 吗 qo'shib bo'lmaydi: ❌ 你叫什么吗？",
    examples: [
      { zh: "你叫什么？",       py: "Nǐ jiào shénme?",         uz: "Sening isming nima?" },
      { zh: "这是什么？",       py: "Zhè shì shénme?",         uz: "Bu nima?" },
      { zh: "你叫什么名字？",   py: "Nǐ jiào shénme míngzi?",  uz: "Sening isming nima?" },
      { zh: "他叫什么名字？",   py: "Tā jiào shénme míngzi?",  uz: "Uning ismi nima?" },
    ]
  },
  {
    id: 8, lesson: 2,
    title: "3. 请问 (qǐngwèn) — Muloyim savol",
    rule: "请问 + savol → Uzr, ... / Bir so'rasam ...",
    explanation: "请问 (qǐngwèn) = 'Uzr, bir so'rasam...' / 'Iltimos, aytib o'tsingiz...'\n\n• 请 (qǐng) = iltimos, marhamat\n• 问 (wèn) = so'ramoq\n\nBu ibora savol oldida ishlatiladi va gapni muloyim, xushmuomalali qiladi. O'zbekchada 'Kechirasiz...' yoki 'Bir so'rasam...' ga teng.\n\nRasmiy va norasmiy holatlarda ham ishlatsa bo'ladi, ayniqsa notanish odamga murojaat qilganda zarur.",
    examples: [
      { zh: "请问，你叫什么名字？",   py: "Qǐngwèn, nǐ jiào shénme míngzi?",  uz: "Uzr, ismingiz nima?" },
      { zh: "请问，你是学生吗？",     py: "Qǐngwèn, nǐ shì xuéshēng ma?",    uz: "Kechirasiz, siz o'quvchimisiz?" },
      { zh: "请问，老师在哪儿？",     py: "Qǐngwèn, lǎoshī zài nǎr?",        uz: "Uzr, o'qituvchi qayerda?" },
      { zh: "请问，这是什么？",       py: "Qǐngwèn, zhè shì shénme?",        uz: "Kechirasiz, bu nima?" },
    ]
  },
  {
    id: 9, lesson: 2,
    title: "4. 对不起 / 没关系 / 没事 — Kechirim va javob",
    rule: "对不起 → 没关系 / 没事  (Kechirasiz → Arzimaydi)",
    explanation: "Bu uch ibora kechirim so'rash va javob berish uchun:\n\n🙏 KECHIRIM SO'RASH:\n• 对不起 (duìbuqǐ) — kechirasiz, uzr (kuchliroq, rasmiy)\n• 不好意思 (bù hǎoyìsi) — uyalaman, noqulaylik tug'dirdi (yumshoqroq)\n\n💚 JAVOB BERISH:\n• 没关系 (méi guānxi) — arzimaydi, hech gap yo'q (rasmiy)\n  → 没 = yo'q, 关系 = aloqa/munosabat: 'Hech qanday munosabat yo'q'\n• 没事 (méi shì) — hech gap yo'q, bo'pti (norasmiy)\n  → 没 = yo'q, 事 = ish/muammo: 'Muammo yo'q'\n\nFarqi: 对不起 jiddiy holatlarda, 不好意思 kichik noqulayliklararda.",
    examples: [
      { zh: "对不起！—没关系。",     py: "Duìbuqǐ! — Méi guānxi.",     uz: "Kechirasiz! — Arzimaydi." },
      { zh: "对不起，我不知道。",     py: "Duìbuqǐ, wǒ bù zhīdào.",     uz: "Kechirasiz, men bilmayman." },
      { zh: "没事，没关系！",         py: "Méi shì, méi guānxi!",        uz: "Hech gap yo'q, arzimaydi!" },
      { zh: "不好意思，请问……",       py: "Bù hǎoyìsi, qǐngwèn……",      uz: "Uzr, bir so'rasam..." },
    ]
  },
  {
    id: 10, lesson: 2,
    title: "5. 很高兴认识你 — Tanishish iborasi",
    rule: "很高兴认识你 / 认识你很高兴",
    explanation: "很高兴认识你 (hěn gāoxìng rènshi nǐ) = 'Siz bilan tanishganimdan xursandman!'\n\nSo'zma-so'z:\n• 很 (hěn) = juda, qattiq\n• 高兴 (gāoxìng) = xursand, shod\n• 认识 (rènshi) = tanishmoq, bilmoq\n• 你 (nǐ) = sen\n\nVariantlar:\n• 很高兴认识你！— Sen bilan tanishganimdan xursandman!\n• 认识你很高兴！— (xuddi shu ma'no, boshqacha tartib)\n• 我也很高兴认识你！— Men ham xursandman!\n\nBu ibora birinchi tanishuvda albatta ishlatiladi.",
    examples: [
      { zh: "很高兴认识你！",       py: "Hěn gāoxìng rènshi nǐ!",      uz: "Siz bilan tanishganimdan xursandman!" },
      { zh: "我也很高兴认识你！",   py: "Wǒ yě hěn gāoxìng rènshi nǐ!", uz: "Men ham sizni tanishganim uchun xursandman!" },
      { zh: "认识你很高兴。",       py: "Rènshi nǐ hěn gāoxìng.",       uz: "Sizni tanish juda yoqimli." },
      { zh: "很高兴认识大家！",     py: "Hěn gāoxìng rènshi dàjiā!",    uz: "Hammangiz bilan tanishganimdan xursandman!" },
    ]
  },
  {
    id: 11, lesson: 2,
    title: "6. 也 (yě) — 'Ham' zarrachasi",
    rule: "Ega + 也 + Fe'l/Sifat  |  也 fe'ldan OLDIN keladi",
    explanation: "也 (yě) = 'ham' — o'zbek tilidagi 'ham' ga to'liq mos keladi.\n\n⚠️ MUHIM QOIDA: 也 har doim fe'ldan OLDIN, egadan KEYIN keladi!\n✅ 我也是学生。(Men ham o'quvchiman.)\n❌ 我是学生也。(NOTO'G'RI — oxirida qo'yib bo'lmaydi)\n\nInkor bilan:\n也不 = ham ... emas\n• 我也不喝茶。— Men ham choy ichmayman.\n\n⚠️ Diqqat: 也 va 都 (dōu = hammasi) farqi:\n• 我也是学生 — Men ham o'quvchiman (bittasi qo'shilmoqda)\n• 我们都是学生 — Biz hammamiz o'quvchimiz (hammasi birga)",
    examples: [
      { zh: "我也叫李文。",         py: "Wǒ yě jiào Lǐ Wén.",         uz: "Mening ismim ham Li Ven." },
      { zh: "她也是学生。",         py: "Tā yě shì xuéshēng.",        uz: "U ham o'quvchi." },
      { zh: "我也很高兴认识你。",   py: "Wǒ yě hěn gāoxìng rènshi nǐ.", uz: "Men ham seni tanishganımdan xursandman." },
      { zh: "他也不喝茶。",         py: "Tā yě bù hē chá.",           uz: "U ham choy ichmaydi." },
    ]
  },

  // ── 3-DARS GRAMMATIKALARI: Sodda gap + 是 ──
  {
    id: 12, lesson: 3,
    title: "1. Sodda gap: Tasdiq shakli",
    rule: "Ega + Fe'l + To'ldiruvchi  |  主语 + 动词 + 宾语",
    explanation: "Xitoy tilida oddiy gap tartibi o'zbek tilinikiga o'xshaydi: kim → nima qiladi → nimani.\n\nLekin muhim farq: Xitoy tilida fe'l hech qachon o'zgarmaydi — na shaxs, na songa qarab! Har doim bir xil yoziladi.\n\nMisol: 我学 / 你学 / 他学 — hammasi bir xil '学', faqat olmosh o'zgaradi.",
    examples: [
      { zh: "我学中文。", py: "Wǒ xué Zhōngwén.", uz: "Men xitoy tilini o'rganaman." },
      { zh: "他喝茶。",   py: "Tā hē chá.",       uz: "U choy ichadi." },
      { zh: "我们吃饭。", py: "Wǒmen chīfàn.",     uz: "Biz ovqat yeymiz." },
      { zh: "你学中文。", py: "Nǐ xué Zhōngwén.", uz: "Sen xitoy tilini o'rganasan." },
    ]
  },
  {
    id: 13, lesson: 3,
    title: "2. Inkor gap: 不 (bù/bú)",
    rule: "Ega + 不 + Fe'l + To'ldiruvchi",
    explanation: "Xitoy tilida inkor hosil qilish juda oson — fe'l oldiga 不 (bù) qo'yiladi, boshqa hech narsa o'zgarmaydi!\n\n⚠️ MUHIM TALAFFUZ QOIDASI:\n• 不 odatda 4-ton: bù\n• Lekin 4-tonli so'z oldidan 2-tonga o'tadi: bú\n• Misol: 不是 → bú shì (chunki 是 ham 4-ton)",
    examples: [
      { zh: "我不学中文。", py: "Wǒ bù xué Zhōngwén.", uz: "Men xitoy tilini o'rganmayman." },
      { zh: "他不喝茶。",   py: "Tā bù hē chá.",       uz: "U choy ichmaydi." },
      { zh: "我们不吃饭。", py: "Wǒmen bù chīfàn.",     uz: "Biz ovqat yemaymiz." },
      { zh: "她不是老师。", py: "Tā bú shì lǎoshī.",    uz: "U o'qituvchi emas." },
    ]
  },
  {
    id: 14, lesson: 3,
    title: "3. Savol gap: 吗 (ma)",
    rule: "Tasdiq gap + 吗？ → savol",
    explanation: "Xitoy tilida savol hosil qilish eng oson usul: tayyor gapning oxiriga 吗 (ma) qo'shish!\n\n• Gapning boshqa hech narsasi o'zgarmaydi\n• Intonatsiya ham ko'tarilmaydi\n• 吗 — tonssiz bo'g'in (neutral tone)\n\n⚠️ 什么, 谁, 哪 kabi so'roq olmoshlari bor gapga 吗 qo'shilmaydi!",
    examples: [
      { zh: "你学中文吗？",   py: "Nǐ xué Zhōngwén ma?",   uz: "Sen xitoy tilini o'rganasanmi?" },
      { zh: "他喝茶吗？",     py: "Tā hē chá ma?",          uz: "U choy ichadimi?" },
      { zh: "你们是学生吗？", py: "Nǐmen shì xuéshēng ma?", uz: "Sizlar o'quvchimisizlar?" },
      { zh: "她是老师吗？",   py: "Tā shì lǎoshī ma?",      uz: "U o'qituvchimi?" },
    ]
  },
  {
    id: 15, lesson: 3,
    title: "4. 是 (shì) — Chuqur tahlil",
    rule: "Ega + 是 + Ot  |  ⚠️ Sifat oldida 是 emas, 很 ishlatiladi!",
    explanation: "是 (shì) ingliz tilidagi 'to be' ga teng — 'bo'lmoq, ...man, ...san, ...dir'.\n\n✅ Qachon ishlatiladi:\n• Kasb: 我是学生\n• Millat: 她是中国人\n• Kimligini aytish: 我们是朋友\n• Bu nima: 这是书\n\n⚠️ Sifat oldida 是 ISHLATILMAYDI — buning o'rniga 很 (hěn):\n❌ 我是高 → ✅ 我很高 (Men balandman)\n❌ 她是漂亮 → ✅ 她很漂亮 (U chiroyli)",
    examples: [
      { zh: "我是学生。",          py: "Wǒ shì xuéshēng.",  uz: "Men o'quvchiman. ✅ kasb" },
      { zh: "她是中国人。",        py: "Tā shì Zhōngguórén.", uz: "U xitoylik. ✅ millat" },
      { zh: "这是书。",            py: "Zhè shì shū.",       uz: "Bu kitob. ✅ narsa" },
      { zh: "我很高。（❌我是高）", py: "Wǒ hěn gāo.",        uz: "Men balandman. ✅ sifat → 很" },
    ]
  },

  // ── 3-DARS: "我是中国人" — YANGI GRAMMATIKALAR ──
  {
    id: 16, lesson: 3,
    title: "5. 的 (de) — Egalik belgisi",
    rule: "Ega + 的 + Ot  →  kimning narsa/kishi",
    explanation: "的 (de) — xitoy tilidagi egalik belgisi. O'zbekchada 'ning' ga to'liq mos keladi.\n\nFormula: Kim + 的 + Nima/Kim\n• 我的 = mening\n• 你的 = sening\n• 她的 = uning (ayol)\n• 他的 = uning (erkak)\n• 我们的 = bizning\n• 中国的 = Xitoyning\n\n⚠️ QISQARTIRISH QOIDASI:\nYaqin munosabatlarda (oila, do'st) 的 tushirib qoldirilishi mumkin:\n• 我妈妈 (≈ 我的妈妈) — mening onam\n• 我老师 (≈ 我的老师) — mening o'qituvchim\n\nLekin rasmiy gaplarda 的 yoziladi.",
    examples: [
      { zh: "她是我的女朋友。",   py: "Tā shì wǒ de nǚpéngyou.",   uz: "U mening qiz do'stimdim (sevgilim)." },
      { zh: "这是你的名字吗？",   py: "Zhè shì nǐ de míngzi ma?",  uz: "Bu sening isming?" },
      { zh: "我们的老师很好。",   py: "Wǒmen de lǎoshī hěn hǎo.",  uz: "Bizning o'qituvchimiz juda yaxshi." },
      { zh: "她是中国人。",       py: "Tā shì Zhōngguórén.",        uz: "U xitoylik." },
    ]
  },
  {
    id: 17, lesson: 3,
    title: "6. 哪国人 — Qaysi mamlakatdan?",
    rule: "你是哪国人？  |  我是 + 国名 + 人",
    explanation: "Millat va vatanni so'rash va aytish formulasi:\n\n❓ SO'RASH:\n• 你是哪国人？— Sen qaysi mamlakatdansan?\n  → 哪 (nǎ) = qaysi | 国 (guó) = mamlakat | 人 (rén) = kishi\n\n✅ JAVOB BERISH:\n• 我是 + [mamlakat] + 人\n• 我是中国人 — Men xitoylikman\n• 我是法国人 — Men frantsuzman\n• 我是泰国人 — Men tailandlikman\n\nMamlakat nomlari:\n• 中国 (Zhōngguó) = Xitoy\n• 法国 (Fǎguó) = Fransiya\n• 泰国 (Tàiguó) = Tailand\n• 美国 (Měiguó) = AQSh\n• 韩国 (Hánguó) = Koreya",
    examples: [
      { zh: "你是哪国人？",   py: "Nǐ shì nǎ guó rén?",    uz: "Sen qaysi mamlakatdansan?" },
      { zh: "我是中国人。",   py: "Wǒ shì Zhōngguórén.",   uz: "Men xitoylikman." },
      { zh: "她是法国人。",   py: "Tā shì Fǎguórén.",      uz: "U frantsuzman." },
      { zh: "他是泰国人吗？", py: "Tā shì Tàiguórén ma?",  uz: "U tailandlikmi?" },
    ]
  },
  {
    id: 18, lesson: 3,
    title: "7. 谁 (shuí) — 'Kim?' so'roq olmoshi",
    rule: "谁 + 是 ...？  |  这是谁？",
    explanation: "谁 (shuí / shéi) = 'kim?' — odam haqida so'rash uchun.\n\n⚠️ MUHIM QOIDALAR:\n1) 谁 bilan 吗 birga ishlatilmaydi — 谁 o'zi savol yasaydi\n2) 谁 gapda 是 dan oldin yoki keyin kelishi mumkin:\n   • 谁是老师？ — Kim o'qituvchi?\n   • 这是谁？ — Bu kim?\n   • 她是谁？ — Bu (ayol) kim?\n\n3) 这是谁的...？ — Bu kimning ...?\n   • 这是谁的书？— Bu kimning kitobi?",
    examples: [
      { zh: "谁是你的老师？",   py: "Shuí shì nǐ de lǎoshī?",  uz: "Kim sening o'qituvching?" },
      { zh: "她是谁？",         py: "Tā shì shuí?",             uz: "Bu (ayol) kim?" },
      { zh: "这是谁的女朋友？", py: "Zhè shì shuí de nǚpéngyou?", uz: "Bu kimning qiz do'sti?" },
      { zh: "谁是中国人？",     py: "Shuí shì Zhōngguórén?",    uz: "Kim xitoylik?" },
    ]
  },
  {
    id: 19, lesson: 3,
    title: "8. 太...了 (tài...le) — 'Juda ...!' kuchaytirish",
    rule: "太 + Sifat + 了  →  juda ...!  (emotsional)",
    explanation: "太...了 — his-tuyg'uni kuchaytirib ifodalash uchun ishlatiladi. Ko'pincha hayrat, quvonch yoki norozilik ifodalaydi.\n\n• 太好了！— Juda zo'r! Ajoyib!\n• 太忙了！— Juda band!\n• 太难了！— Juda qiyin!\n• 太贵了！— Juda qimmat!\n\n很 bilan farqi:\n• 很好 — yaxshi (oddiy ta'rif)\n• 太好了！— Juda zo'r! (emotsional, his bilan)\n\n⚠️ 了 (le) bu yerda zarracha — gapning ma'nosini tugallaydi va emotsiyani kuchaytiradi.",
    examples: [
      { zh: "太好了！",     py: "Tài hǎo le!",     uz: "Juda zo'r! / Ajoyib!" },
      { zh: "太忙了！",     py: "Tài máng le!",    uz: "Juda band!" },
      { zh: "她太漂亮了！", py: "Tā tài piàoliang le!", uz: "U juda chiroyli!" },
      { zh: "太难了！",     py: "Tài nán le!",     uz: "Juda qiyin!" },
    ]
  },
  {
    id: 20, lesson: 3,
    title: "9. 还 (hái) — 'Hali ham / Yana'",
    rule: "还 + Fe'l/Sifat  →  hali ham ... / yana ...",
    explanation: "还 (hái) ikki asosiy ma'noda ishlatiladi:\n\n1) HALI HAM (davom etmoqda):\n• 她还忙吗？— U hali ham bandmi?\n• 我还是学生。— Men hali ham o'quvchiman.\n\n2) YANA, BUNDAN TASHQARI (qo'shimcha):\n• 我还想学法语。— Men yana fransuz tilini ham o'rganmoqchiman.\n• 他还是我的朋友。— U bundan tashqari mening do'stim ham.\n\n还是 (hái shì) = hali ham / yoki (tanlov savoli)\n• 你还是学生吗？— Sen hali ham o'quvchimisan?\n• 你喝茶还是咖啡？— Choy ichasanmi yoki qahva?",
    examples: [
      { zh: "她还忙吗？",     py: "Tā hái máng ma?",       uz: "U hali ham bandmi?" },
      { zh: "我还想学中文。", py: "Wǒ hái xiǎng xué Zhōngwén.", uz: "Men hali ham xitoy tilini o'rganmoqchiman." },
      { zh: "他还是我的朋友。",py: "Tā hái shì wǒ de péngyou.", uz: "U hali ham mening do'stim." },
      { zh: "你还是学生吗？", py: "Nǐ hái shì xuéshēng ma?", uz: "Sen hali ham o'quvchimisan?" },
    ]
  },
  {
    id: 21, lesson: 3,
    title: "10. 喂 (wèi) — Telefon salomlashuvi",
    rule: "喂？→ faqat telefonda / kutilmagan chaqiriqda",
    explanation: "喂 (wèi/wéi) = telefon ko'tarilganda 'Allo?' deyish.\n\n• Telefon ko'tarilganda: 喂？(Allo?)\n• Kimnidir chaqirganda: 喂！(Hey! / Ey!)\n\n⚠️ Kundalik salomlashishda (yuzma-yuz) 喂 ISHLATILMAYDI — bu qo'pol tuyulishi mumkin!\n• Telefonda: 喂？你好！\n• Yuzma-yuz: 你好！ (喂 emas!)\n\nTon farqi:\n• wèi (4-ton) — chaqirish, e'tibor jalb qilish\n• wéi (2-ton) — telefon javob berish (ko'proq)\nIkkisi ham qabul qilinadi.",
    examples: [
      { zh: "喂？你好！",       py: "Wèi? Nǐ hǎo!",         uz: "Allo? Salom!" },
      { zh: "喂，你是谁？",     py: "Wèi, nǐ shì shuí?",    uz: "Allo, siz kimsiz?" },
      { zh: "喂？我是李文。",   py: "Wèi? Wǒ shì Lǐ Wén.",  uz: "Allo? Men Li Venman." },
      { zh: "喂！姐姐！",       py: "Wèi! Jiějie!",         uz: "Hey! Aka-opa!" },
    ]
  },
  {
    id: 22, lesson: 3,
    title: "11. 想 (xiǎng) — Xohlamoq / O'ylamoq",
    rule: "Ega + 想 + Fe'l  →  ... qilmoqchi",
    explanation: "想 (xiǎng) ikki ma'noda:\n\n1) XOHLAMOQ, NIYAT (asosiy):\n• 我想学中文。— Men xitoy tilini o'rganmoqchiman.\n• 她想去中国。— U Xitoyga bormoqchi.\n\n2) O'YLAMOQ, SOG'INMOQ:\n• 我想你。— Men seni sog'indim / o'ylayman.\n• 我想妈妈。— Men onamni sog'indim.\n\n想 bilan inkor:\n• 我不想学。— Men o'rganmoqchi emasman.\n\n想 vs 要 (yào):\n• 想 — xohish, niyat (yumshoq)\n• 要 — kerak, qat'iy niyat (kuchliroq)",
    examples: [
      { zh: "我想学中文。",   py: "Wǒ xiǎng xué Zhōngwén.",  uz: "Men xitoy tilini o'rganmoqchiman." },
      { zh: "她想去法国。",   py: "Tā xiǎng qù Fǎguó.",      uz: "U Fransiyaga bormoqchi." },
      { zh: "你想学什么？",   py: "Nǐ xiǎng xué shénme?",    uz: "Sen nima o'rganmoqchisan?" },
      { zh: "我不想工作。",   py: "Wǒ bù xiǎng gōngzuò.",    uz: "Men ishlamoqchi emasman." },
    ]
  },
  {
    id: 23, lesson: 3,
    title: "12. 忙 (máng) — Band bo'lmoq + holat fe'llari",
    rule: "很忙 / 太忙了 / 还忙吗？",
    explanation: "忙 (máng) = band bo'lmoq — xitoy tilida sifat sifatida ishlatiladi.\n\nHolat so'rash formulalari:\n• 你忙吗？— Bandmisan?\n• 你还忙吗？— Hali ham bandmisan?\n• 你工作忙吗？— Ishlarda bandsizmi?\n\n工作 (gōngzuò) = ish, ishlamoq:\n• 你工作吗？— Sen ishlaysanmi?\n• 我工作。— Men ishlaman.\n• 我不工作。— Men ishlamayman.\n\n对 (duì) = to'g'ri, ha (tasdiqlash):\n• 对！— To'g'ri! / Ha, shunday!\n• 对，我很忙。— To'g'ri, men juda bandman.",
    examples: [
      { zh: "你工作忙吗？",   py: "Nǐ gōngzuò máng ma?",   uz: "Ishlarda bandsizmi?" },
      { zh: "对，我太忙了！", py: "Duì, wǒ tài máng le!",   uz: "To'g'ri, men juda bandman!" },
      { zh: "她工作很忙。",   py: "Tā gōngzuò hěn máng.",  uz: "Uning ishi juda band." },
      { zh: "我们都很忙。",   py: "Wǒmen dōu hěn máng.",   uz: "Biz hammamiz juda bandmiz." },
    ]
  },

  // ── 4-DARS: 我有两个孩子 — GRAMMATIKALAR ──
  {
    id: 24, lesson: 4,
    title: "1. 有 (yǒu) — Bor bo'lmoq / Egalik",
    rule: "Ega + 有 + Narsa/Kishi  →  kimda/nida narsa/kishi bor",
    explanation: "有 (yǒu) — eng muhim fe'llardan biri. Ikki asosiy ma'no:\n\n1) EGALIK: Kimda narsa bor:\n• 我有两个孩子。— Mening ikki farzandim bor.\n• 他有哥哥。— Uning akasi bor.\n\n2) MAVJUDLIK: Qayerdadir narsa bor:\n• 教室里有学生。— Sinfda o'quvchilar bor.\n\n⚠️ INKOR: 有 ning inkori 没有 (méiyǒu) — 不有 EMAS!\n✅ 我没有哥哥。— Mening akam yo'q.\n❌ 我不有哥哥。— NOTO'G'RI!\n\n⚠️ 有 bilan 是 farqi:\n• 我有孩子。— Mening bolam bor. (egalik)\n• 我是老师。— Men o'qituvchiman. (kimlilik)",
    examples: [
      { zh: "我有两个孩子。",   py: "Wǒ yǒu liǎng gè háizi.",    uz: "Mening ikki farzandim bor." },
      { zh: "你有哥哥吗？",     py: "Nǐ yǒu gēge ma?",           uz: "Sening akang bormi?" },
      { zh: "我没有妹妹。",     py: "Wǒ méiyǒu mèimei.",         uz: "Mening singlim yo'q." },
      { zh: "他没有孩子。",     py: "Tā méiyǒu háizi.",          uz: "Uning farzandi yo'q." },
    ]
  },
  {
    id: 25, lesson: 4,
    title: "2. 几口人 va 多少 — Nechta? Qancha?",
    rule: "几 (jǐ) = 1-10 oralig'i  |  多少 (duōshao) = har qanday son",
    explanation: "Xitoy tilida 'nechta?' ikki xil so'z bilan so'raladi:\n\n📌 几 (jǐ) — kichik sonlar uchun (taxminan 1-10):\n• 你家有几口人？— Oilangda necha kishi bor?\n• 你有几个孩子？— Nechta farzanding bor?\n• 几 dan keyin SANASH BIRLIGI (个, 口) keladi\n\n📌 多少 (duōshao) — har qanday son, katta sonlar:\n• 你有多少个朋友？— Nechta do'sting bor?\n• 多少 dan keyin sanash birligi ixtiyoriy\n\n📌 口 (kǒu) — oila a'zolarini sanash birlik:\n• 我家有四口人。— Oilamda to'rt nafar bor.\n• 口 faqat odamlar uchun, ayniqsa oila haqida",
    examples: [
      { zh: "你家有几口人？",   py: "Nǐ jiā yǒu jǐ kǒu rén?",     uz: "Oilangda necha nafar bor?" },
      { zh: "我家有四口人。",   py: "Wǒ jiā yǒu sì kǒu rén.",     uz: "Oilamda to'rt nafar bor." },
      { zh: "你有多少个孩子？", py: "Nǐ yǒu duōshao gè háizi?",   uz: "Nechta farzanding bor?" },
      { zh: "我有两个孩子。",   py: "Wǒ yǒu liǎng gè háizi.",     uz: "Mening ikki farzandim bor." },
    ]
  },
  {
    id: 26, lesson: 4,
    title: "3. 个 (gè) — Umumiy sanash birligi",
    rule: "Son + 个 + Ot  →  nechta narsa/kishi",
    explanation: "Xitoy tilida narsalar va odamlarni sanaganda son va ot orasiga SANASH BIRLIGI (量词 liàngcí) qo'yiladi. 个 (gè) — eng keng tarqalgan, universal birlik.\n\nFormula: Son + 个 + Ot\n• 一个学生 — bir o'quvchi\n• 两个孩子 — ikki bola\n• 三个朋友 — uch do'st\n\n⚠️ MUHIM: 两 (liǎng) vs 二 (èr):\nSanash birligi bilan DOIM 两 ishlatiladi, 二 emas!\n✅ 两个孩子 (ikki bola)\n❌ 二个孩子 (NOTO'G'RI)\n\nBoshqa birliklar (keyinchalik): 口 (kǒu) — oila; 本 (běn) — kitob; 张 (zhāng) — qog'oz",
    examples: [
      { zh: "我有两个孩子。",   py: "Wǒ yǒu liǎng gè háizi.",    uz: "Mening ikki farzandim bor." },
      { zh: "三个学生。",       py: "Sān gè xuéshēng.",          uz: "Uch o'quvchi." },
      { zh: "一个哥哥。",       py: "Yī gè gēge.",               uz: "Bir aka." },
      { zh: "两个女儿和一个儿子。", py: "Liǎng gè nǚ'ér hé yī gè érzi.", uz: "Ikki qiz va bir o'g'il." },
    ]
  },
  {
    id: 27, lesson: 4,
    title: "4. 没有 (méiyǒu) — Yo'q (有 ning inkori)",
    rule: "Ega + 没有 + Narsa  |  ⚠️ 不有 EMAS — doim 没有!",
    explanation: "有 (bor) ning inkori maxsus: 没有 (méiyǒu) = yo'q, mavjud emas.\n\n• 没 (méi) — inkor zarrachasi (faqat 有 bilan)\n• 有 bilan inkor uchun 不 ISHLATILMAYDI!\n\nSolishtiring:\n✅ 我没有哥哥。(Mening akam yo'q.)\n❌ 我不有哥哥。(NOTO'G'RI!)\n\n没有 qisqarishi:\n• Gapdagi 有 tushirilib qoldirilishi mumkin:\n• 你有哥哥吗？→ 没有。(Yo'q.)\n• 你有孩子吗？→ 没有。(Yo'q.)\n\nSolishtirish jadvali:\n• 有 → 没有 (bor → yo'q)\n• 是 → 不是 (... man → emas)\n• 学 → 不学 (o'rganaman → o'rganmayman)",
    examples: [
      { zh: "我没有哥哥。",     py: "Wǒ méiyǒu gēge.",          uz: "Mening akam yo'q." },
      { zh: "他没有女儿。",     py: "Tā méiyǒu nǚ'ér.",         uz: "Uning qizi yo'q." },
      { zh: "你有孩子吗？—没有。", py: "Nǐ yǒu háizi ma? — Méiyǒu.", uz: "Farzanding bormi? — Yo'q." },
      { zh: "我没有妹妹，但有姐姐。", py: "Wǒ méiyǒu mèimei, dàn yǒu jiějie.", uz: "Singlim yo'q, lekin opam bor." },
    ]
  },
  {
    id: 28, lesson: 4,
    title: "5. 多大了 — Necha yoshda? (Yosh so'rash)",
    rule: "你多大了？→ 我今年 + Son + 岁。",
    explanation: "Yosh so'rash va aytish uchun maxsus formulalar:\n\n❓ SO'RASH:\n• 你多大了？— Siz necha yoshdasiz? (kattalar uchun)\n• 你今年几岁？— Bu yil necha yoshdasan? (bolalar uchun)\n• 他几岁了？— U necha yoshda?\n\n✅ JAVOB:\n• 我今年三十岁。— Men bu yil o'ttiz yoshdaman.\n• 他今年八岁。— U bu yil sakkiz yoshda.\n\nMuhim so'zlar:\n• 今年 (jīnnián) = bu yil\n• 岁 (suì) = yosh\n• 了 (le) = holat o'zgarish zarrachasi (yosh aytganda)\n\n⚠️ 多大 vs 几岁:\n• 多大 — kattalar uchun (hurmatli)\n• 几岁 — bolalar uchun (10 yoshgacha)",
    examples: [
      { zh: "你多大了？",         py: "Nǐ duō dà le?",             uz: "Siz necha yoshdasiz?" },
      { zh: "我今年三十岁。",     py: "Wǒ jīnnián sānshí suì.",    uz: "Men bu yil o'ttiz yoshdaman." },
      { zh: "他今年八岁。",       py: "Tā jīnnián bā suì.",        uz: "U bu yil sakkiz yoshda." },
      { zh: "你的孩子几岁了？",   py: "Nǐ de háizi jǐ suì le?",   uz: "Farzandingiz necha yoshda?" },
    ]
  },
  {
    id: 29, lesson: 4,
    title: "6. 和 (hé) — 'Va / Bilan' bog'lovchisi",
    rule: "A + 和 + B  →  A va B  |  faqat ot/olmoshlarni bog'laydi",
    explanation: "和 (hé) = 'va', 'bilan' — ot va olmoshlarni bog'lash uchun.\n\n⚠️ MUHIM CHEKLOV:\n和 faqat OT va OLMOSHLARNI bog'laydi — fe'l gaplarni EMAS!\n✅ 爸爸和妈妈 — ota va ona\n✅ 我和他 — men va u\n✅ 儿子和女儿 — o'g'il va qiz\n❌ 我学习和他工作。(NOTO'G'RI — fe'l gaplarni bog'lab bo'lmaydi)\n\nO'zbek tilidagi 'va' dan farqi:\n• O'zbekcha 'va' — har narsani bog'laydi\n• 和 — faqat ot/olmosh birliklarini bog'laydi\n• Fe'l gaplarni bog'lash uchun boshqa usullar ishlatiladi",
    examples: [
      { zh: "爸爸和妈妈。",           py: "Bàba hé māma.",              uz: "Ota va ona." },
      { zh: "我和他是朋友。",         py: "Wǒ hé tā shì péngyou.",      uz: "Men va u do'stmiz." },
      { zh: "儿子和女儿都很好。",     py: "Érzi hé nǚ'ér dōu hěn hǎo.", uz: "O'g'il va qiz ikkalasi ham yaxshi." },
      { zh: "哥哥和妹妹在家。",       py: "Gēge hé mèimei zài jiā.",    uz: "Aka va singil uyda." },
    ]
  },
  {
    id: 30, lesson: 4,
    title: "7. 呢 (ne) — '...chi?' qisqa savol zarrachasi",
    rule: "Javob + 你呢？/ 他呢？  →  Sen-chi? U-chi?",
    explanation: "呢 (ne) — oldindagi gapga asoslanib qisqa savol berish uchun.\n\nIshlash tamoyili:\nA biror narsa aytadi → B xuddi shu haqda A dan so'raydi:\n• A: 我有两个孩子。→ B: 你呢？(Sen-chi?)\n• A: 我是学生。→ B: 他呢？(U-chi?)\n\nFormula: Olmosh/Ot + 呢？\n• 你呢？— Sen-chi?\n• 他呢？— U-chi?\n• 你的哥哥呢？— Akang-chi?\n\n⚠️ 呢 va 吗 farqi:\n• 吗 — ha/yo'q savoli (yangi savol)\n• 呢 — mavjud mavzuga bog'liq qisqa savol",
    examples: [
      { zh: "我有两个孩子，你呢？",   py: "Wǒ yǒu liǎng gè háizi, nǐ ne?", uz: "Mening ikki farzandim bor, sen-chi?" },
      { zh: "我是中国人，你呢？",     py: "Wǒ shì Zhōngguórén, nǐ ne?",    uz: "Men xitoylikman, sen-chi?" },
      { zh: "我很忙，她呢？",         py: "Wǒ hěn máng, tā ne?",           uz: "Men juda bandman, u-chi?" },
      { zh: "我有哥哥，你呢？",       py: "Wǒ yǒu gēge, nǐ ne?",           uz: "Mening akam bor, sening-chi?" },
    ]
  },

  // ── 5-DARS: 今天我休息 — GRAMMATIKALAR ──
  {
    id: 31, lesson: 5,
    title: "1. Sana tizimi: 年月日号星期",
    rule: "年→月→日/号→星期  (Katta birlikdan kichikka)",
    explanation: "Xitoy tilida sana DOIM kattadan kichikka ketadi:\n年 (yil) → 月 (oy) → 日/号 (kun) → 星期 (hafta kuni)\n\n📅 OY NOMI:\nSonlar bilan: 一月(yanvar)、二月(fevral)...十二月(dekabr)\n\n📅 KUN (ikkita so'z):\n• 号 (hào) — og'zaki nutqda: 今天几号？\n• 日 (rì) — yozma/rasmiy: 十月一日\n\n📅 HAFTA KUNLARI:\n• 星期一 — Dushanba\n• 星期二 — Seshanba\n• 星期三 — Chorshanba\n• 星期四 — Payshanba\n• 星期五 — Juma\n• 星期六 — Shanba\n• 星期日 / 星期天 — Yakshanba\n\n📅 SO'RASH:\n• 今天几号？— Bugun nechanchi?\n• 今天星期几？— Bugun haftaning nechanchi kuni?\n• 现在几月？— Hozir necha oy?",
    examples: [
      { zh: "今天几号？",       py: "Jīntiān jǐ hào?",         uz: "Bugun nechanchi?" },
      { zh: "今天三号。",       py: "Jīntiān sān hào.",         uz: "Bugun uchinchi." },
      { zh: "今天星期几？",     py: "Jīntiān xīngqī jǐ?",      uz: "Bugun haftaning nechanchi kuni?" },
      { zh: "今天星期日。",     py: "Jīntiān xīngqīrì.",        uz: "Bugun yakshanba." },
    ]
  },
  {
    id: 32, lesson: 5,
    title: "2. 会 (huì) — Qila olmoq (o'rganilgan mahorat)",
    rule: "Ega + 会 + Fe'l  →  ... qila olmoq (bilish orqali)",
    explanation: "会 (huì) — modal fe'l, o'rganib olingan, bilish orqali erishilgan mahoratni ifodalaydi.\n\n• 我会做饭。— Men ovqat pishira olaman. (o'rganganman)\n• 你会说中文吗？— Xitoy tilida gapira olasanmi?\n\n⚠️ 会 vs 能 (néng) farqi:\n• 会 — o'rgangan, biladi (skill)\n• 能 — qila olish imkoniyati bor (circumstance)\n\n• 我会游泳。(Men suzishni bilaman — skill)\n• 我今天不能来。(Men bugun kela olmayman — imkoniyat yo'q)\n\n⚠️ 会 ning inkori: 不会 (bú huì)\n• 我不会做饭。— Men ovqat pishira olmayman.",
    examples: [
      { zh: "我会做饭。",         py: "Wǒ huì zuòfàn.",           uz: "Men ovqat pishira olaman." },
      { zh: "你会说中文吗？",     py: "Nǐ huì shuō Zhōngwén ma?", uz: "Xitoy tilida gapira olasanmi?" },
      { zh: "她会做饺子。",       py: "Tā huì zuò jiǎozi.",       uz: "U chuchvara qila oladi." },
      { zh: "我不会做面条儿。",   py: "Wǒ bù huì zuò miàntiáor.", uz: "Men lapsha qila olmayman." },
    ]
  },
  {
    id: 33, lesson: 5,
    title: "3. 做 (zuò) — Qilmoq, bajarmoq",
    rule: "做 + Narsa/Ish  →  narsani qilmoq/tayyorlamoq",
    explanation: "做 (zuò) — ko'p ma'noli universal fe'l:\n\n1) TAOM TAYYORLAMOQ:\n• 做饭 — ovqat pishirmoq (做+饭)\n• 做饺子 — chuchvara qilmoq\n• 做面条儿 — lapsha qilmoq\n\n2) ISH QILMOQ:\n• 做作业 — uy vazifasi qilmoq\n• 做工作 — ish qilmoq\n• 你做什么工作？— Sen qanday ish qilasan?\n\n3) BO'LMOQ (kasb):\n• 他做老师。— U o'qituvchi bo'lib ishlaydi.\n\n做 vs 作 (zuò):\n• 做 — jismoniy ish, tayyorlash\n• 作 — mavhum ish, ijodiy (作业, 作者)",
    examples: [
      { zh: "今天我做饭。",       py: "Jīntiān wǒ zuòfàn.",       uz: "Bugun men ovqat pishiraman." },
      { zh: "她做饺子和面条儿。", py: "Tā zuò jiǎozi hé miàntiáor.", uz: "U chuchvara va lapsha qiladi." },
      { zh: "你做什么工作？",     py: "Nǐ zuò shénme gōngzuò?",   uz: "Sen qanday ish qilasan?" },
      { zh: "我不会做菜。",       py: "Wǒ bù huì zuò cài.",        uz: "Men taom tayyorlay olmayman." },
    ]
  },
  {
    id: 34, lesson: 5,
    title: "4. 上班/下班 — Ishga borish va qaytish",
    rule: "上班 (shàngbān) = ishga bormoq  |  下班 (xiàbān) = ishdan qaytmoq",
    explanation: "上 (shàng) = yuqoriga, boshlash  |  下 (xià) = pastga, tugash\n班 (bān) = ish smenasi, ish kuni\n\n• 上班 — ishga bormoq, ish boshlanmoq\n• 下班 — ishdan qaytmoq, ish tugamoq\n\nBu juft so'zlar xuddi 'ish boshlab-tugatish' ma'nosini beradi:\n• 我今天上班。— Men bugun ishga boraman.\n• 她下班了。— U ishdan qaytdi.\n• 你几点下班？— Necha da ishdan qaytasan?\n\nO'xshash juftlar:\n• 上学 — maktabga bormoq\n• 下课 — dars tugamoq\n• 上课 — dars boshlanmoq",
    examples: [
      { zh: "我今天上班。",         py: "Wǒ jīntiān shàngbān.",      uz: "Men bugun ishga boraman." },
      { zh: "星期日我不上班。",     py: "Xīngqīrì wǒ bù shàngbān.", uz: "Yakshanba kuni ishga bormayman." },
      { zh: "她下班了。",           py: "Tā xiàbān le.",              uz: "U ishdan qaytdi." },
      { zh: "你几点下班？",         py: "Nǐ jǐ diǎn xiàbān?",        uz: "Necha da ishdan qaytasan?" },
    ]
  },
  {
    id: 35, lesson: 5,
    title: "5. 喜欢 (xǐhuan) — Yoqmoq, sevmoq",
    rule: "Ega + 喜欢 + Fe'l/Ot  →  ... sevmoq, yoqmoq",
    explanation: "喜欢 (xǐhuan) — o'zbek tilidagi 'yoqmoq' yoki 'sevmoq' ga mos keladi.\n\n⚠️ Ikki xil ishlatilish:\n1) 喜欢 + OT: narsani sevmoq\n   • 我喜欢饺子。— Men chuchvarani yaxshi ko'raman.\n   • 我喜欢中文。— Men xitoy tilini yaxshi ko'raman.\n\n2) 喜欢 + FE'L: fe'l harakatini sevmoq\n   • 我喜欢做饭。— Men ovqat pishirishni sevaman.\n   • 她喜欢看电视。— U televizor ko'rishni sevadi.\n\n⚠️ 爱 (ài) vs 喜欢:\n• 喜欢 — yoqmoq (kamroq kuchli)\n• 爱 — sevmoq, juda qattiq yaxshi ko'rmoq\n• 我喜欢你。(Menga yoqasan) vs 我爱你。(Seni sevaman)",
    examples: [
      { zh: "我喜欢做饭。",         py: "Wǒ xǐhuan zuòfàn.",         uz: "Men ovqat pishirishni sevaman." },
      { zh: "你喜欢吃饺子吗？",     py: "Nǐ xǐhuan chī jiǎozi ma?", uz: "Chuchvara yeyishni yoqtirasanmi?" },
      { zh: "她喜欢看电视。",       py: "Tā xǐhuan kàn diànshì.",   uz: "U televizor ko'rishni sevadi." },
      { zh: "我不喜欢上班。",       py: "Wǒ bù xǐhuan shàngbān.",   uz: "Men ishga borishni yoqtirmayman." },
    ]
  },
  {
    id: 36, lesson: 5,
    title: "6. 真 (zhēn) — Haqiqatan, rostdan",
    rule: "真 + Sifat/Fe'l  →  haqiqatan ...!",
    explanation: "真 (zhēn) = haqiqatan, rostdan, juda — his-tuyg'uni va quvonchni ifodalaydi.\n\n很 vs 真 vs 太...了 farqi:\n• 很好 — yaxshi (oddiy ta'rif)\n• 真好！— Haqiqatan yaxshi! (hayrat)\n• 太好了！— Juda zo'r! (kuchli emotsiya)\n\nQo'llash:\n• 真好看！— Haqiqatan chiroyli!\n• 真好吃！— Haqiqatan mazali!\n• 你真好！— Sen haqiqatan yaxshisan!\n• 真的吗？— Rostanmi? / Haqiqatanmi?\n\n真的 (zhēn de) = rostini aytganda, haqiqiy:\n• 真的！— Rost! / Haqiqatan!",
    examples: [
      { zh: "这个电脑真好看！",   py: "Zhège diànnǎo zhēn hǎokàn!", uz: "Bu kompyuter haqiqatan chiroyli!" },
      { zh: "你真好！",           py: "Nǐ zhēn hǎo!",               uz: "Sen haqiqatan yaxshisan!" },
      { zh: "饺子真好吃！",       py: "Jiǎozi zhēn hǎochī!",         uz: "Chuchvara haqiqatan mazali!" },
      { zh: "真的吗？",           py: "Zhēn de ma?",                 uz: "Rostanmi?" },
    ]
  },
  {
    id: 37, lesson: 5,
    title: "7. 它 (tā) — U (narsa yoki hayvon)",
    rule: "它 = u (narsa/hayvon)  |  她/他 = u (odam)",
    explanation: "Xitoy tilida 'u' uchun uch xil so'z bor:\n• 他 (tā) — u (erkak odam)\n• 她 (tā) — u (ayol odam)\n• 它 (tā) — u (narsa, hayvon)\n\nBarcha uchovi bir xil talaffuz qilinadi: tā\nFaqat yozilishida farq bor!\n\n它 ishlatish:\n• Bu kompyuter → 它很好看。(U juda chiroyli.)\n• Bu it → 它很可爱。(U juda sochiq.)\n• Bu kitob → 它很有意思。(U juda qiziqarli.)\n\n⚠️ Odamlarga 它 ishlatib bo'lmaydi!",
    examples: [
      { zh: "这是我的电脑。它很新。",   py: "Zhè shì wǒ de diànnǎo. Tā hěn xīn.",    uz: "Bu mening kompyuterim. U juda yangi." },
      { zh: "它真好看！",             py: "Tā zhēn hǎokàn!",                        uz: "U (narsa) haqiqatan chiroyli!" },
      { zh: "我喜欢它。",             py: "Wǒ xǐhuan tā.",                          uz: "Men uni (narsani) yaxshi ko'raman." },
      { zh: "那只猫，它很可爱。",     py: "Nà zhī māo, tā hěn kě'ài.",             uz: "U mushuk juda sochiq." },
    ]
  },

  // ── 6-DARS: 你的手机号是多少？ — GRAMMATIKALAR ──
  {
    id: 38, lesson: 6,
    title: "1. 去 (qù) + Joy — Bormoq",
    rule: "Ega + 去 + Joy  →  ...ga bormoq",
    explanation: "去 (qù) = bormoq — xitoy tilida harakatni ifodalaydi.\n\nFormula: Ega + 去 + Joy (manzil)\n• 我去超市。— Men supermarketga boraman.\n• 你去哪儿？— Sen qayerga borasan?\n\n想 + 去 = bormoqchi:\n• 我想去超市。— Men supermarketga bormoqchiman.\n• 明天我想去哪儿？— Ertaga qayerga bormoqchiman?\n\nVaqt + Ega + 去 + Joy:\n• 明天我去超市。— Ertaga men supermarketga boraman.\n\n⚠️ Xitoy tilida vaqt doim egadan OLDIN yoki gapning boshida keladi!",
    examples: [
      { zh: "我去超市。",         py: "Wǒ qù chāoshì.",          uz: "Men supermarketga boraman." },
      { zh: "明天我想去超市。",   py: "Míngtiān wǒ xiǎng qù chāoshì.", uz: "Ertaga supermarketga bormoqchiman." },
      { zh: "你去哪儿？",         py: "Nǐ qù nǎr?",              uz: "Sen qayerga borasan?" },
      { zh: "她去买东西。",       py: "Tā qù mǎi dōngxi.",       uz: "U xarid qilgani boradi." },
    ]
  },
  {
    id: 39, lesson: 6,
    title: "2. 哪儿 (nǎr) — Qayer? (joy so'roq olmoshi)",
    rule: "你去哪儿？  |  哪儿有...？",
    explanation: "哪儿 (nǎr) = qayer? — joy haqida so'rash uchun.\n\n• 你去哪儿？— Sen qayerga borasan?\n• 他在哪儿？— U qayerda?\n• 超市在哪儿？— Supermarket qayerda?\n\n哪儿 vs 哪 farqi:\n• 哪儿 (nǎr) = qayer (joy)\n• 哪 (nǎ) = qaysi (tanlov)\n\n⚠️ Shimoliy Xitoyda 哪儿, janubda 哪里 (nǎlǐ) ko'proq ishlatiladi — ikkalasi to'g'ri.\n\n在哪儿 = qayerda:\n• 你在哪儿？— Qayerdasiz?\n• 我在超市。— Men supermarketdaman.",
    examples: [
      { zh: "你去哪儿？",         py: "Nǐ qù nǎr?",              uz: "Qayerga borasan?" },
      { zh: "超市在哪儿？",       py: "Chāoshì zài nǎr?",        uz: "Supermarket qayerda?" },
      { zh: "你在哪儿？",         py: "Nǐ zài nǎr?",             uz: "Sen qayerdasiz?" },
      { zh: "他去哪儿买东西？",   py: "Tā qù nǎr mǎi dōngxi?",  uz: "U qayerga xarid qilgani bordi?" },
    ]
  },
  {
    id: 40, lesson: 6,
    title: "3. 怎么 (zěnme) — Qanday? Qanday qilib?",
    rule: "怎么 + Fe'l  →  qanday qilib ...?",
    explanation: "怎么 (zěnme) = qanday?, qanday qilib? — usul yoki yo'l so'rash.\n\n• 怎么去？— Qanday borish kerak?\n• 怎么坐？— Qanday o'tirish kerak?\n• 怎么说？— Qanday deyiladi?\n\n怎么 birikmalar:\n• 怎么去超市？— Supermarketga qanday borish kerak?\n• 怎么坐出租车？— Taksiga qanday o'tirish kerak?\n• 你怎么了？— Senga nima bo'ldi? (hol so'rash)\n\n怎么样 (zěnmeyàng) = qanday? (baho berish):\n• 饺子怎么样？— Chuchvara qanday?\n• 今天怎么样？— Bugun qanday?\n\n⚠️ 怎么 — usul/jarayon; 怎么样 — baho/fikr so'rash",
    examples: [
      { zh: "怎么去超市？",       py: "Zěnme qù chāoshì?",        uz: "Supermarketga qanday borish kerak?" },
      { zh: "怎么坐出租车？",     py: "Zěnme zuò chūzūchē?",      uz: "Taksi bilan qanday borish kerak?" },
      { zh: "这个字怎么说？",     py: "Zhège zì zěnme shuō?",     uz: "Bu belgi qanday deyiladi?" },
      { zh: "包子怎么样？",       py: "Bāozi zěnmeyàng?",         uz: "Bao-tzi (bug'da pishgan pirozhki) qanday?" },
    ]
  },
  {
    id: 41, lesson: 6,
    title: "4. 坐 (zuò) + Transport — Transport bilan bormoq",
    rule: "坐 + Transport + 去 + Joy  →  ... bilan ... ga bormoq",
    explanation: "坐 (zuò) = o'tirmoq → transport vositasida bormoq.\n\nFormula: 坐 + Transport\n• 坐出租车 — taksi bilan\n• 坐公共汽车 — avtobus bilan\n• 坐地铁 — metro bilan\n• 坐飞机 — samolyot bilan\n\nTo'liq gap:\n• 我坐出租车去超市。— Men taksi bilan supermarketga boraman.\n• 怎么去？— 坐出租车。— Qanday borish kerak? — Taksi bilan.\n\n骑 (qí) — transport ustida bormoq:\n• 骑自行车 — velosiped bilan\n• 骑摩托车 — mototsikl bilan\n\n⚠️ 坐 — ichiga kirib o'tiradigan transport (mashina, avtobus, metro)\n骑 — ustiga o'tirib boradigan transport (velosiped, ot)",
    examples: [
      { zh: "坐出租车去超市。",   py: "Zuò chūzūchē qù chāoshì.", uz: "Taksi bilan supermarketga boraman." },
      { zh: "怎么去？坐地铁。",   py: "Zěnme qù? Zuò dìtiě.",     uz: "Qanday borish? Metro bilan." },
      { zh: "我坐公共汽车上班。", py: "Wǒ zuò gōnggòng qìchē shàngbān.", uz: "Men avtobus bilan ishga boraman." },
      { zh: "你坐出租车还是地铁？",py: "Nǐ zuò chūzūchē háishi dìtiě?", uz: "Taksi bilanmi yoki metro bilan?" },
    ]
  },
  {
    id: 42, lesson: 6,
    title: "5. 买东西 — Xarid qilmoq",
    rule: "买 + Narsa  |  去买 + Narsa  →  ...ni sotib olmoq",
    explanation: "买 (mǎi) = sotib olmoq, xarid qilmoq.\n\n• 买东西 — xarid qilmoq (so'zma-so'z: narsa sotib olmoq)\n• 买牛奶 — sut sotib olmoq\n• 买包子 — bao-tzi sotib olmoq\n\n去买 = xarid qilgani bormoq:\n• 我去超市买东西。— Men supermarketga xarid qilgani boraman.\n• 你去买什么？— Sen nima sotib olishga borasan?\n\n一些 (yīxiē) = bir oz, biroz (miqdor):\n• 买一些牛奶 — bir oz sut sotib ol\n• 买一些东西 — bir necha narsa sotib ol\n\n⚠️ 卖 (mài) = sotmoq — 买 bilan adashtirmang!\n• 买 = sotib olmoq (xaridor)\n• 卖 = sotmoq (sotuvchi)",
    examples: [
      { zh: "我去超市买东西。",   py: "Wǒ qù chāoshì mǎi dōngxi.", uz: "Men supermarketga xarid qilgani boraman." },
      { zh: "买一些牛奶。",       py: "Mǎi yīxiē niúnǎi.",         uz: "Bir oz sut sotib oling." },
      { zh: "你去买什么？",       py: "Nǐ qù mǎi shénme?",          uz: "Nima sotib olishga borasan?" },
      { zh: "我买牛奶和包子。",   py: "Wǒ mǎi niúnǎi hé bāozi.",   uz: "Men sut va bao-tzi sotib olaman." },
    ]
  },
  {
    id: 43, lesson: 6,
    title: "6. 非常 (fēicháng) — Juda, g'oyat (kuchli daraja)",
    rule: "非常 + Sifat  →  juda, g'oyat (很 dan kuchliroq)",
    explanation: "Darajani kuchaytirish so'zlari qiyosi:\n\n• 好 — yaxshi (oddiy)\n• 很好 — juda yaxshi (ko'p qo'llanadi)\n• 非常好 — g'oyat yaxshi, juda zo'r\n• 真好 — haqiqatan yaxshi (hayrat)\n• 太好了 — juda zo'r! (emotsional)\n\n非常 + Sifat:\n• 非常好吃 — juda mazali\n• 非常忙 — g'oyat band\n• 非常漂亮 — juda chiroyli\n\n⚠️ 非常 — neytral, rasmiy nutqda ham;\n很 — kundalik nutqda;\n太...了 — emotsional, og'zaki",
    examples: [
      { zh: "包子非常好吃！",     py: "Bāozi fēicháng hǎochī!",    uz: "Bao-tzi juda mazali!" },
      { zh: "今天非常忙。",       py: "Jīntiān fēicháng máng.",    uz: "Bugun juda band." },
      { zh: "中文非常有意思。",   py: "Zhōngwén fēicháng yǒu yìsi.", uz: "Xitoy tili juda qiziqarli." },
      { zh: "她非常漂亮。",       py: "Tā fēicháng piàoliang.",    uz: "U juda chiroyli." },
    ]
  },
  {
    id: 44, lesson: 6,
    title: "7. 吃 (chī) + Taom — Yemoq",
    rule: "吃 + Taom  |  吃晚饭 = kechki ovqat yemoq",
    explanation: "吃 (chī) = yemoq — taom fe'li.\n\n常用 (ko'p ishlatiladigan) birikmalar:\n• 吃饭 — ovqat yemoq (umumiy)\n• 吃早饭 — nonushta qilmoq\n• 吃午饭 — tushlik qilmoq\n• 吃晚饭 — kechki ovqat yemoq\n• 吃包子 — bao-tzi yemoq\n• 吃米饭 — guruch yemoq\n\n好吃 (hǎochī) = mazali (so'zma-so'z: yeyishga yaxshi)\n• 包子好吃！— Bao-tzi mazali!\n• 非常好吃！— Juda mazali!\n\n不好吃 = mazasiz, yoqimsiz\n\nSolishtiring:\n• 好看 (hǎokàn) — ko'rishga yoqimli\n• 好吃 (hǎochī) — yeyishga mazali\n• 好听 (hǎotīng) — eshitishga yoqimli",
    examples: [
      { zh: "晚上我们吃晚饭。",   py: "Wǎnshang wǒmen chī wǎnfàn.", uz: "Kechqurun biz kechki ovqat yeymiz." },
      { zh: "包子非常好吃！",     py: "Bāozi fēicháng hǎochī!",    uz: "Bao-tzi juda mazali!" },
      { zh: "你喜欢吃米饭吗？",   py: "Nǐ xǐhuan chī mǐfàn ma?",  uz: "Guruch yeyishni yoqtirasanmi?" },
      { zh: "我不喜欢吃那边的包子。", py: "Wǒ bù xǐhuan chī nàbiān de bāozi.", uz: "Men u yoqdagi bao-tzini yoqtirmayman." },
    ]
  },

  // ── 7-DARS: 我晚上六点下班 — GRAMMATIKALAR ──
  {
    id: 45, lesson: 7,
    title: "1. Soat tizimi: 几点？ (jǐ diǎn)",
    rule: "现在几点？  |  [Son] + 点 + [分]  →  soat ... [daqiqa]",
    explanation: "Xitoy tilida vaqt aytish:\n\n• 点 (diǎn) = soat\n• 分 (fēn) = daqiqa\n• 半 (bàn) = yarim (30 daqiqa)\n• 刻 (kè) = chorak (15 daqiqa)\n\n📌 SOAT QANDAY AYTILADI:\n一点 (yī diǎn) = 1:00\n两点 (liǎng diǎn) = 2:00\n三点 (sān diǎn) = 3:00\n...\n十二点 (shí'èr diǎn) = 12:00\n\n📌 DAQIQA QO'SHILSA:\n六点十分 = 6:10\n八点二十分 = 8:20\n三点三十分 = 3:30 = 三点半\n\n📌 CHORAK:\n两点一刻 = 2:15\n三点三刻 = 3:45\n\n📌 SAVOL:\n现在几点？(Hozir necha soat?)\n你几点上班？(Necha da ishga borasan?)",
    examples: [
      { zh: "现在几点？",       py: "Xiànzài jǐ diǎn?",     uz: "Hozir necha soat?" },
      { zh: "现在六点半。",     py: "Xiànzài liù diǎn bàn.", uz: "Hozir 6:30." },
      { zh: "我八点上课。",     py: "Wǒ bā diǎn shàngkè.",  uz: "Men soat 8 da dars boshlanadi." },
      { zh: "我晚上六点下班。", py: "Wǒ wǎnshang liù diǎn xiàbān.", uz: "Men kechqurun soat 6 da ishdan qaytaman." },
    ]
  },
  {
    id: 46, lesson: 7,
    title: "2. 半 (bàn) va 分 (fēn) — Yarim va Daqiqa",
    rule: "六点半 = 6:30  |  六点二十分 = 6:20  |  六点零五分 = 6:05",
    explanation: "Daqiqa aytishning nozik qoidalari:\n\n📌 半 (bàn) = yarim soat (30 daqiqa):\n• 七点半 = 7:30 (yetti yarim)\n• 半 doim 点 dan keyin keladi\n\n📌 分 (fēn) = daqiqa:\n• 六点十分 = 6:10\n• 八点四十五分 = 8:45\n\n⚠️ MUHIM QOIDA — 零 (líng) = nol:\n10 dan kichik daqiqalarda 零 qo'shiladi:\n• 六点零五分 = 6:05 (líng = nol)\n• 三点零八分 = 3:08\nLekin: 六点十分 = 6:10 (零 yo'q)\n\n📌 分钟 (fēnzhōng) vs 分 (fēn):\n• 分 — aniq vaqt aytishda: 六点十分\n• 分钟 — davomiylik (muddat): 二十分钟 (20 daqiqa)\n• 我等了二十分钟。(20 daqiqa kutdim.)",
    examples: [
      { zh: "现在八点半。",       py: "Xiànzài bā diǎn bàn.",     uz: "Hozir 8:30." },
      { zh: "三点零五分。",       py: "Sān diǎn líng wǔ fēn.",    uz: "3:05." },
      { zh: "我等了二十分钟。",   py: "Wǒ děng le èrshí fēnzhōng.", uz: "Men 20 daqiqa kutdim." },
      { zh: "下课后二十分钟。",   py: "Xià kè hòu èrshí fēnzhōng.", uz: "Dars tugaganidan 20 daqiqa keyin." },
    ]
  },
  {
    id: 47, lesson: 7,
    title: "3. Kun qismlari: 早上/上午/下午/晚上",
    rule: "早上→上午→下午→晚上  |  Vaqt + 几点",
    explanation: "Kunning qismlari va ishlatilish:\n\n🌅 早上 (zǎoshang) = ertalab (taxminan 6-9)\n  • 早上好！— Xayrli tong!\n  • 早上八点上课。— Ertalab 8 da dars.\n\n🌤 上午 (shàngwǔ) = tong-peshin (9-12)\n  • 上午十点开会。— Tong 10 da yig'ilish.\n\n🌇 下午 (xiàwǔ) = tushdan keyin (12-18)\n  • 下午三点半下课。— Peshindan so'ng 3:30 da dars tugaydi.\n\n🌙 晚上 (wǎnshang) = kechqurun (18-24)\n  • 晚上六点下班。— Kechqurun 6 da ishdan qaytaman.\n  • 晚上好！— Xayrli kech!\n\n⚠️ Vaqt gapda EGADAN OLDIN yoki BOSHDA keladi:\n✅ 晚上我六点下班。\n✅ 我晚上六点下班。\n❌ 我下班晚上六点。",
    examples: [
      { zh: "早上好！",           py: "Zǎoshang hǎo!",              uz: "Xayrli tong!" },
      { zh: "上午十点上课。",     py: "Shàngwǔ shí diǎn shàngkè.", uz: "Tong 10 da dars boshlanadi." },
      { zh: "下午三点半下课。",   py: "Xiàwǔ sān diǎn bàn xià kè.", uz: "Peshindan so'ng 3:30 da dars tugaydi." },
      { zh: "我晚上六点下班。",   py: "Wǒ wǎnshang liù diǎn xiàbān.", uz: "Men kechqurun soat 6 da ishdan qaytaman." },
    ]
  },
  {
    id: 48, lesson: 7,
    title: "4. 在 (zài) — Qayerdadir bo'lmoq",
    rule: "在 + Joy  →  ...da bo'lmoq / turmoq  |  在 + Joy + Fe'l",
    explanation: "在 (zài) = ...da bo'lmoq, turmoq — joylashuvni ifodalaydi.\n\n📌 FORMULA 1 — Joylashuvni aytish:\nEga + 在 + Joy\n• 我在家。— Men uyda(man).\n• 她在医院。— U kasalxonada.\n• 他在学校。— U maktabda.\n\n📌 FORMULA 2 — Joyda harakat:\nEga + 在 + Joy + Fe'l\n• 我在家里学习。— Men uyda o'qiyman.\n• 她在医院工作。— U kasalxonada ishlaydi.\n\n📌 在哪儿？ = qayerda?\n• 你在哪儿？— Sen qayerdasiz?\n• 超市在哪儿？— Supermarket qayerda?\n\n⚠️ 在 vs 是 farqi:\n• 我是学生。— Men o'quvchiman. (kimlilik)\n• 我在学校。— Men maktabdaman. (joylashuv)\n\n⚠️ 有 vs 在:\n• 学校有超市。— Maktabda supermarket bor. (mavjudlik)\n• 我在超市。— Men supermarketdaman. (joylashuv)",
    examples: [
      { zh: "我在家。",           py: "Wǒ zài jiā.",              uz: "Men uyda(man)." },
      { zh: "她在医院工作。",     py: "Tā zài yīyuàn gōngzuò.",  uz: "U kasalxonada ishlaydi." },
      { zh: "你在哪儿？",         py: "Nǐ zài nǎr?",             uz: "Sen qayerdasiz?" },
      { zh: "我在家里看电影。",   py: "Wǒ zài jiā lǐ kàn diànyǐng.", uz: "Men uyda film ko'raman." },
    ]
  },
  {
    id: 49, lesson: 7,
    title: "5. 里 (lǐ) — Ichida, ...ning ichida",
    rule: "Joy + 里  →  ...ning ichida, ...da",
    explanation: "里 (lǐ) = ichida, ...da — joy qo'shimchasi.\n\n• 家里 — uyda (uy ichida)\n• 学校里 — maktabda (maktab ichida)\n• 教室里 — sinfda (sinf ichida)\n• 超市里 — supermarketda\n\n📌 里 QACHON QO'SHILADI:\nAniq joy chegarasini ko'rsatganda:\n• 书包里有书。— Sumkada kitob bor.\n• 冰箱里有牛奶。— Muzlatgichda sut bor.\n\n📌 里 QACHON TUSHIRILADI:\nUmumiy joylarda (shahar, mamlakat, ko'cha):\n• 我在中国。(不说 中国里)\n• 他在超市买东西。(里 ixtiyoriy)\n\n⚠️ 里面 (lǐmiàn) = ichida (kuchaytirish)\n• 书包里面有很多书。— Sumkaning ichida ko'p kitob bor.",
    examples: [
      { zh: "我在家里休息。",     py: "Wǒ zài jiā lǐ xiūxi.",       uz: "Men uyda dam olaman." },
      { zh: "教室里有学生。",     py: "Jiàoshì lǐ yǒu xuéshēng.", uz: "Sinfda o'quvchilar bor." },
      { zh: "冰箱里有牛奶。",     py: "Bīngxiāng lǐ yǒu niúnǎi.", uz: "Muzlatgichda sut bor." },
      { zh: "超市里有很多东西。", py: "Chāoshì lǐ yǒu hěn duō dōngxi.", uz: "Supermarketda ko'p narsa bor." },
    ]
  },
  {
    id: 50, lesson: 7,
    title: "6. 后 (hòu) — ...dan keyin",
    rule: "Vaqt/Fe'l + 后  →  ...dan keyin  |  [Son] + 分钟/小时 + 后",
    explanation: "后 (hòu) = keyin, ...dan so'ng — vaqt ketma-ketligini ifodalaydi.\n\n📌 ISHLATILISH:\n• 下班后 — ishdan chiqqandan keyin\n• 下课后 — dars tugagandan keyin\n• 吃饭后 — ovqat yegandan keyin\n\n📌 VAQT + 后:\n• 二十分钟后 — 20 daqiqadan keyin\n• 一个小时后 — 1 soatdan keyin\n• 三天后 — 3 kundan keyin\n\n📌 FORMULA:\nVaqt/Harakat + 后 + Yangi harakat\n• 下班后，我去超市。— Ishdan chiqqandan keyin supermarketga boraman.\n• 二十分钟后见！— 20 daqiqadan keyin ko'rishamiz!\n\n⚠️ 以后 (yǐhòu) vs 后:\n• 后 — aniq vaqt o'tgandan keyin\n• 以后 — kelajakda, bundan keyin (umumiy)",
    examples: [
      { zh: "下班后我去超市。",       py: "Xiàbān hòu wǒ qù chāoshì.",       uz: "Ishdan chiqqandan keyin supermarketga boraman." },
      { zh: "二十分钟后见！",         py: "Èrshí fēnzhōng hòu jiàn!",        uz: "20 daqiqadan keyin ko'rishamiz!" },
      { zh: "下课后我在家里学习。",   py: "Xià kè hòu wǒ zài jiā lǐ xuéxí.", uz: "Dars tugagandan keyin uyda o'qiyman." },
      { zh: "吃饭后我们去看电影吧。", py: "Chīfàn hòu wǒmen qù kàn diànyǐng ba.", uz: "Ovqat yegandan keyin film ko'rgani boramiz." },
    ]
  },
  {
    id: 51, lesson: 7,
    title: "7. 吧 (ba) — Taklif va taxmin zarrachasi",
    rule: "Gap + 吧  →  Taklif: ...lik kerakmi? / Taxmin: ...bo'lsa kerak",
    explanation: "吧 (ba) — modal zarracha, ikki asosiy vazifa:\n\n📌 1) TAKLIF / DALIL (yumshoq buyruq):\n• 我们去看电影吧！— Kino ko'rgani boramiz!\n• 一起吃晚饭吧！— Birga kechki ovqat yeymiz!\n• 走吧！— Ketamiz!\n\n📌 2) TAXMIN / TASDIQLASH SO'RASH:\n• 你是学生吧？— Sen o'quvchidir, to'g'rimi?\n• 明天你有时间吧？— Ertaga vaqting bordir?\n• 这是你的手机吧？— Bu sening telefonin, shundaymi?\n\n⚠️ 吧 vs 吗 farqi:\n• 吗 — javob bilmaganida: 你是学生吗？\n• 吧 — taxmin qilganida, tasdiqlash izlaydi: 你是学生吧？\n\n🔑 Kalit farq:\n吗 = ochiq savol (javob noma'lum)\n吧 = taxmin (javob ma'lum, tasdiqlash kerak)",
    examples: [
      { zh: "我们去看电影吧！",   py: "Wǒmen qù kàn diànyǐng ba!", uz: "Kino ko'rgani boramiz!" },
      { zh: "你是学生吧？",       py: "Nǐ shì xuéshēng ba?",       uz: "Sen o'quvchidir, to'g'rimi?" },
      { zh: "走吧！",             py: "Zǒu ba!",                   uz: "Ketamiz!" },
      { zh: "明天有时间吧？",     py: "Míngtiān yǒu shíjiān ba?",  uz: "Ertaga vaqting bordir?" },
    ]
  },
  {
    id: 52, lesson: 7,
    title: "8. 上课/下课 — Dars boshlanish va tugash",
    rule: "上课 = dars boshlanmoq  |  下课 = dars tugamoq",
    explanation: "上/下 — yuqori/past, boshlamoq/tugamoq ma'nosini beradi.\n\nDars juftlari:\n• 上课 (shàngkè) — dars boshlanmoq, darsga kirmoq\n• 下课 (xià kè) — dars tugamoq, darsdan chiqmoq\n\nIsh juftlari:\n• 上班 (shàngbān) — ishga bormoq\n• 下班 (xiàbān) — ishdan qaytmoq\n\nBoshqa juftlar:\n• 上学 (shàngxué) — maktabga bormoq\n• 上车 (shàng chē) — mashinaga chiqmoq\n• 下车 (xià chē) — mashinadan tushmoq\n\n📌 Vaqt bilan:\n• 八点上课。— Soat 8 da dars boshlanadi.\n• 下午三点下课。— Peshindan so'ng 3 da dars tugaydi.\n• 下课后我去图书馆。— Dars tugagach kutubxonaga boraman.",
    examples: [
      { zh: "八点上课。",           py: "Bā diǎn shàngkè.",          uz: "Soat 8 da dars boshlanadi." },
      { zh: "下午三点下课。",       py: "Xiàwǔ sān diǎn xià kè.",    uz: "Peshindan so'ng 3 da dars tugaydi." },
      { zh: "下课后我在哪儿？",     py: "Xià kè hòu wǒ zài nǎr?",   uz: "Dars tugagach qayerdaman?" },
      { zh: "你几点上课？",         py: "Nǐ jǐ diǎn shàngkè?",       uz: "Sen necha da darsga kirasiz?" },
    ]
  },
  {
    id: 53, lesson: 7,
    title: "9. 有事 / 没事 — Ishi bor/yo'q",
    rule: "有事 = ishi/muammosi bor  |  没事 = hech gap yo'q / bo'sh",
    explanation: "事 (shì) = ish, vazifa, muammo.\n\n• 有事 (yǒu shì) = ishi bor, bandi\n• 没事 (méi shì) = ishi yo'q, bo'sh; hech nima yo'q\n\n📌 QANDAY ISHLATILADI:\n• 你有事吗？— Ishlaring bormi? (bo'shmisan?)\n• 我有事，不能去。— Ishim bor, bora olmayman.\n• 没事，我有时间。— Hech gap yo'q, vaqtim bor.\n• 下午我没事。— Peshindan keyin bo'shman.\n\n📌 没事 ko'p ma'nosi:\n1) Ishi yo'q, bo'sh: 我下午没事。\n2) Hech gap yo'q (kechirimga javob): 对不起！— 没事！\n3) Xavotir olma: 没事，没关系。\n\n⚠️ 有时间 vs 有事:\n• 你有时间吗？— Vaqting bormi?\n• 你有事吗？— Bandi bo'lasanmi? / Muammo bormi?",
    examples: [
      { zh: "你下午有事吗？",       py: "Nǐ xiàwǔ yǒu shì ma?",    uz: "Peshindan keyin ishing bormi?" },
      { zh: "我有事，不能去。",     py: "Wǒ yǒu shì, bù néng qù.", uz: "Ishim bor, bora olmayman." },
      { zh: "下午我没事，有时间。", py: "Xiàwǔ wǒ méi shì, yǒu shíjiān.", uz: "Peshindan keyin bo'shman, vaqtim bor." },
      { zh: "没事，我们一起去吧！", py: "Méi shì, wǒmen yīqǐ qù ba!", uz: "Hech gap yo'q, birga ketamiz!" },
    ]
  },

  // ── 8-DARS: 我爸爸也在医院工作 — GRAMMATIKALAR ──
  {
    id: 54, lesson: 8,
    title: "1. 位置词 — Joy ko'rsatkich so'zlar (To'liq tizim)",
    rule: "Ot + 上/下/里/外/前/后/左/右/旁边  →  narsa/joy joylashuvi",
    explanation: "位置词 (wèizhìcí) — joylashuvni aniq ko'rsatadigan so'zlar.\n\nXitoy tilida joy olmoshlari OT DAN KEYIN keladi:\n\n📌 ASOSIY JUFTLAR:\n• 上 (shàng) / 上面 (shàngmiàn) = ustida, tepasida\n• 下 (xià) / 下面 (xiàmiàn) = ostida, pastida\n• 里 (lǐ) / 里面 (lǐmiàn) = ichida\n• 外 (wài) / 外面 (wàimiàn) = tashqarisida\n• 前 (qián) / 前面 (qiánmiàn) = oldida, oldingida\n• 后 (hòu) / 后面 (hòumiàn) = ortida, keyinida\n• 左 (zuǒ) / 左面 (zuǒmiàn) = chapida\n• 右 (yòu) / 右面 (yòumiàn) = o'ngida\n• 旁边 (pángbiān) = yonida, qoshida\n\n📌 FORMULA:\nNarsa/joy + 位置词 + 有/是 ...\nYoki: ... 在 + Narsa/joy + 位置词\n\n• 桌子上有书。— Stol ustida kitob bor.\n• 猫在桌子下面。— Mushuk stol ostida.\n• 学校前面有超市。— Maktab oldida supermarket bor.\n\n⚠️ 上/下 va 上面/下面:\n• 上/下 — qisqaroq, ko'p ishlatiladigan\n• 上面/下面 — to'liqroq, aniqroq\nIkkalasi ham to'g'ri, ma'no bir xil.",
    examples: [
      { zh: "书在桌子上。",         py: "Shū zài zhuōzi shàng.",       uz: "Kitob stol ustida." },
      { zh: "猫在桌子下面。",       py: "Māo zài zhuōzi xiàmiàn.",     uz: "Mushuk stol ostida." },
      { zh: "超市在学校前面。",     py: "Chāoshì zài xuéxiào qiánmiàn.", uz: "Supermarket maktab oldida." },
      { zh: "书店在医院旁边。",     py: "Shūdiàn zài yīyuàn pángbiān.", uz: "Kitob do'koni kasalxona yonida." },
    ]
  },
  {
    id: 55, lesson: 8,
    title: "2. 上面/下面 — Ustida va Ostida (chuqur)",
    rule: "上面 = ustida/tepasida  |  下面 = ostida/pastida",
    explanation: "上面 va 下面 — eng ko'p ishlatiladigan joy so'zlari.\n\n📌 上面 (shàngmiàn) = ustida, tepasida:\n• 桌子上面有书。— Stol ustida kitob bor.\n• 书包上面有我的名字。— Sumka ustida mening ismim bor.\n• 楼上 — yuqori qavat (上 + 楼=bino)\n\n📌 下面 (xiàmiàn) = ostida, pastida:\n• 猫在床下面。— Mushuk karavot ostida.\n• 桌子下面有猫。— Stol ostida mushuk bor.\n• 楼下 — quyi qavat\n\n📌 Jumlada tartib:\n방법 1: Narsa + 在 + Joy + 位置词\n• 猫在桌子下面。\n\nUsul 2: Joy + 位置词 + 有 + Narsa\n• 桌子下面有猫。\n\n⚠️ Ikki usul bir xil ma'no, lekin urg'u farq qiladi:\n• 猫在哪儿？→ 猫在桌子下面。(qayerda degan savolga)\n• 桌子下面有什么？→ 桌子下面有猫。(nima degan savolga)",
    examples: [
      { zh: "桌子上面有什么？",     py: "Zhuōzi shàngmiàn yǒu shénme?", uz: "Stol ustida nima bor?" },
      { zh: "书在桌子上面。",       py: "Shū zài zhuōzi shàngmiàn.",   uz: "Kitob stol ustida." },
      { zh: "猫在桌子下面。",       py: "Māo zài zhuōzi xiàmiàn.",     uz: "Mushuk stol ostida." },
      { zh: "包在床上面。",         py: "Bāo zài chuáng shàngmiàn.",   uz: "Sumka karavot ustida." },
    ]
  },
  {
    id: 56, lesson: 8,
    title: "3. 里面/外面 — Ichida va Tashqarida",
    rule: "里面 = ichida  |  外面 = tashqarida",
    explanation: "📌 里面 (lǐmiàn) = ichida:\n• 房间里面有桌子。— Xonada stol bor.\n• 超市里面有很多东西。— Supermarket ichida ko'p narsa bor.\n• 书包里面有书。— Sumka ichida kitob bor.\n\n📌 外面 (wàimiàn) = tashqarida:\n• 外面有很多人。— Tashqarida ko'p odam bor.\n• 猫在外面。— Mushuk tashqarida.\n• 外面很冷。— Tashqarida juda sovuq.\n\n📌 里 vs 里面:\n• 里 — qisqa, kundalik: 房间里有桌子\n• 里面 — aniqroq, ta'kidlash: 房间里面有桌子\nIkkalasi to'g'ri\n\n⚠️ 在外面 va 出去 farqi:\n• 猫在外面。— Mushuk tashqarida (holat)\n• 猫出去了。— Mushuk tashqariga chiqdi (harakat)",
    examples: [
      { zh: "房间里面有一只猫。",   py: "Fángjiān lǐmiàn yǒu yī zhī māo.", uz: "Xona ichida bir mushuk bor." },
      { zh: "外面有很多人。",       py: "Wàimiàn yǒu hěn duō rén.",    uz: "Tashqarida ko'p odam bor." },
      { zh: "猫不在外面，在里面。", py: "Māo bú zài wàimiàn, zài lǐmiàn.", uz: "Mushuk tashqarida emas, ichida." },
      { zh: "书包里面有什么？",     py: "Shūbāo lǐmiàn yǒu shénme?",  uz: "Sumka ichida nima bor?" },
    ]
  },
  {
    id: 57, lesson: 8,
    title: "4. 前面/后面 — Oldida va Ortida",
    rule: "前面 = oldida  |  后面 = ortida/keyinida",
    explanation: "📌 前面 (qiánmiàn) = oldida, ro'parasida:\n• 学校前面有书店。— Maktab oldida kitob do'koni bor.\n• 我前面有很多人。— Mendan oldinda ko'p odam bor.\n• 前面 → 前边 (qiánbiān) — ham to'g'ri\n\n📌 后面 (hòumiàn) = ortida, keyinida:\n• 超市后面是医院。— Supermarket ortida kasalxona.\n• 他在我后面。— U mening orqamda.\n\n📌 前 (vaqtda) vs 前面 (joyda):\n• 三天前 — 3 kun oldin (vaqt)\n• 学校前面 — maktab oldida (joy)\n\n📌 前后左右 — to'rtta yo'nalish:\n• 前 = old\n• 后 = orqa\n• 左 = chap\n• 右 = o'ng\n\nMashqlarda: 在...前面/后面/左面/右面",
    examples: [
      { zh: "书店在学校前面。",     py: "Shūdiàn zài xuéxiào qiánmiàn.", uz: "Kitob do'koni maktab oldida." },
      { zh: "医院在超市后面。",     py: "Yīyuàn zài chāoshì hòumiàn.", uz: "Kasalxona supermarket ortida." },
      { zh: "电影院在学校前面还是后面？", py: "Diànyǐngyuàn zài xuéxiào qiánmiàn háishì hòumiàn?", uz: "Kinoteatr maktab oldidami yoki ortidami?" },
      { zh: "超市前面有很多人。",   py: "Chāoshì qiánmiàn yǒu hěn duō rén.", uz: "Supermarket oldida ko'p odam bor." },
    ]
  },
  {
    id: 58, lesson: 8,
    title: "5. 能 (néng) — Imkoniyat, qila olish",
    rule: "Ega + 能 + Fe'l  →  qila olmoq (imkoniyat/ruxsat/shart)",
    explanation: "能 (néng) — modal fe'l, uch asosiy ma'no:\n\n📌 1) JISMONIY/SHAROITIY IMKONIYAT:\n• 我能去。— Men bora olaman. (imkoniyat bor)\n• 他病了，不能来。— U kasal, kela olmaydi.\n\n📌 2) RUXSAT (qila olamanmi?):\n• 这里能抽烟吗？— Bu yerda cheksa bo'ladimi?\n• 我能进来吗？— Kirsa bo'ladimi?\n\n📌 3) QOBILIYAT (o'rganilmagan, tabiiy):\n• 他能吃很多。— U ko'p yeya oladi.\n\n⚠️ 能 vs 会 vs 可以 FARQI — JUDA MUHIM!\n\n• 会 (huì) — o'rganilgan mahorat:\n  我会游泳。(Suzishni o'rgangan)\n\n• 能 (néng) — imkoniyat/sharoit:\n  我今天能游泳。(Bugun suzish imkonim bor)\n  我病了，不能游泳。(Kasal, suzolmayman)\n\n• 可以 (kěyǐ) — ruxsat (rasmiyroq):\n  这里可以游泳。(Bu yerda suzsa bo'ladi)\n  你可以走了。(Ketishingiz mumkin)\n\n🔑 Qisqa qoida:\n能 = sharoit/imkoniyat\n会 = o'rganilgan skill\n可以 = ruxsat",
    examples: [
      { zh: "我今天能去医院。",     py: "Wǒ jīntiān néng qù yīyuàn.",  uz: "Men bugun kasalxonaga bora olaman." },
      { zh: "他病了，不能上班。",   py: "Tā bìng le, bù néng shàngbān.", uz: "U kasal, ishga bora olmaydi." },
      { zh: "这里能停车吗？",       py: "Zhèlǐ néng tíngchē ma?",       uz: "Bu yerda to'xtasa bo'ladimi?" },
      { zh: "我能看看吗？",         py: "Wǒ néng kànkan ma?",           uz: "Bir qarasam bo'ladimi?" },
    ]
  },
  {
    id: 59, lesson: 8,
    title: "6. 没 + Fe'l — Harakatning inkori",
    rule: "没 + Fe'l  →  ...qilmadi / ...qilmagan  |  不 vs 没 farqi",
    explanation: "没 (méi) fe'l oldiga qo'yilganda harakatning amalga oshmaganini bildiradi.\n\n📌 没 + Fe'l = harakat bo'lmadi/emas:\n• 我没看见猫。— Men mushukni ko'rmadim.\n• 他没来。— U kelmadi.\n• 我没吃饭。— Men ovqat yemedim.\n\n⚠️ 不 vs 没 FARQI — JUDA MUHIM!\n\n• 不 (bù) — hozirgi/kelajak inkor, ixtiyoriy:\n  我不吃饭。— Men ovqat yemayman. (odatda / xohlamayman)\n  我不去。— Men bormayman. (niyat yo'q)\n\n• 没 (méi) — o'tgan zamon inkori, holat inkori:\n  我没吃饭。— Men ovqat yemedim. (bu safar)\n  他没来。— U kelmadi. (bo'lmadi)\n\n🔑 TEST:\n• Bugun uxladingizmi? — Yo'q: 我没睡觉。(没 — bo'lmadi)\n• Odatda uxlamasizmi? — 我不睡觉。(不 — odat/niyat)\n\n看见 (kàn jiàn) = ko'rdi, ko'rib oldi:\n没看见 = ko'rmadi (natija yo'q)",
    examples: [
      { zh: "我没看见猫。",         py: "Wǒ méi kànjiàn māo.",         uz: "Men mushukni ko'rmadim." },
      { zh: "他今天没来上班。",     py: "Tā jīntiān méi lái shàngbān.", uz: "U bugun ishga kelmadi." },
      { zh: "我没吃午饭。",         py: "Wǒ méi chī wǔfàn.",           uz: "Men tushlik qilmadim." },
      { zh: "猫没在外面，我没看见。", py: "Māo méi zài wàimiàn, wǒ méi kànjiàn.", uz: "Mushuk tashqarida emas edi, ko'rmadim." },
    ]
  },
  {
    id: 60, lesson: 8,
    title: "7. 看见 (kàn jiàn) — Ko'rish + Natija",
    rule: "看 + 见 = ko'rdi (natija bilan)  |  看 = faqat qaramoq",
    explanation: "看见 — bu xitoy tilidagi 结果补语 (jiéguǒ bǔyǔ) — natija to'ldiruvchi misoli.\n\n• 看 (kàn) = qaramoq, ko'rmoqchi bo'lmoq (jarayon)\n• 见 (jiàn) = ko'rmoq, uchramoq (natija)\n• 看见 (kàn jiàn) = ko'rdi, ko'rib oldi (jarayon + natija)\n\n📌 FARQ:\n• 我看了，但是没看见。— Qaradim, lekin ko'rmadim.\n• 我看见猫了！— Mushukni ko'rdim!\n\n📌 O'xshash juftlar:\n• 听 (tīng) = eshitmoq + 到 (dào) = 听到 eshitib oldi\n• 找 (zhǎo) = qidirmoq + 到 = 找到 topdi\n• 看 (kàn) = qaramoq + 见 = 看见 ko'rdi\n\n没看见 = ko'rmadi (natija bo'lmadi)\n⚠️ Inkor: 没看见 (то'g'ri) / 不看见 (NOTO'G'RI — bu konstruksiyada)",
    examples: [
      { zh: "你看见猫了吗？",       py: "Nǐ kànjian māo le ma?",       uz: "Mushukni ko'rdingmi?" },
      { zh: "我没看见，猫在哪儿？", py: "Wǒ méi kànjiàn, māo zài nǎr?", uz: "Ko'rmadim, mushuk qayerda?" },
      { zh: "我看见了！猫在桌子下面！", py: "Wǒ kànjiàn le! Māo zài zhuōzi xiàmiàn!", uz: "Ko'rdim! Mushuk stol ostida!" },
      { zh: "他看见我了吗？",       py: "Tā kànjiàn wǒ le ma?",        uz: "U meni ko'rdimi?" },
    ]
  },

  // ── 9-DARS: 我明天上午在学校学习 — GRAMMATIKALAR ──
  {
    id: 61, lesson: 9,
    title: "1. 边 tizimi — 前边/后边/外边/上边/下边 (chuqur)",
    rule: "Ot + 边  →  ...ning tomoni  |  面 vs 边 farqi",
    explanation: "边 (biān) va 面 (miàn) — ikkalasi ham joylashuv qo'shimchasi, lekin nozik farq bor:\n\n📌 面 (miàn) = yuz, tomon — aniq joylashuvda:\n• 上面 = ustida (aniq, aniq joy)\n• 桌子上面 — stol ustida\n\n📌 边 (biān) = tomon, chegara — umumiy yo'nalishda:\n• 上边 = yuqori tomonda, yuqorida\n• 前边 = oldinda, old tomonda\n\n📌 BARCHA JUFTLAR:\n• 上边 (shàngbiān) = yuqori tomonda ↔ 下边 (xiàbiān) = quyi tomonda\n• 前边 (qiánbiān) = old tomonda ↔ 后边 (hòubiān) = orqa tomonda\n• 左边 (zuǒbiān) = chap tomonda ↔ 右边 (yòubiān) = o'ng tomonda\n• 外边 (wàibiān) = tashqi tomonda ↔ 里边 (lǐbiān) = ichki tomonda\n• 旁边 (pángbiān) = yonida (边 bilan)\n\n⚠️ AMALDA:\n• 上面/上边 — ikkalasi ham ishlatiladi, ma'no deyarli bir xil\n• 边 — yo'nalish va solishtirmada ko'proq\n• 面 — aniq joylashuvda ko'proq\n\n右边 (yòubiān) / 右面 (yòumiàn) — ikkalasi to'g'ri",
    examples: [
      { zh: "学校前边有超市。",       py: "Xuéxiào qiánbiān yǒu chāoshì.",   uz: "Maktab oldida supermarket bor." },
      { zh: "外边很冷！",             py: "Wàibiān hěn lěng!",               uz: "Tashqarida juda sovuq!" },
      { zh: "书在椅子上边。",         py: "Shū zài yǐzi shàngbiān.",         uz: "Kitob stul ustida." },
      { zh: "书店在学校右边。",       py: "Shūdiàn zài xuéxiào yòubiān.",   uz: "Kitob do'koni maktabning o'ng tomonida." },
    ]
  },
  {
    id: 62, lesson: 9,
    title: "2. 这 va 那 — Ko'rsatish olmoshlari to'liq tizim",
    rule: "这 (zhè) = bu (yaqin)  |  那 (nà) = u, o'sha (uzoq)",
    explanation: "Xitoy tilida ko'rsatish olmoshlari:\n\n📌 YAKKA SHAKLLAR:\n• 这 (zhè) = bu (yaqin narsa/joy)\n• 那 (nà) = u, o'sha (uzoq narsa/joy)\n\n📌 + 个 (sanash birligi):\n• 这个 (zhège) = bu (dona)\n• 那个 (nàge) = u, o'sha (dona)\n\n📌 + 里/边 (joy):\n• 这里/这边 (zhèlǐ/zhèbiān) = bu yoqda, bu yerda\n• 那里/那边 (nàlǐ/nàbiān) = u yoqda, o'sha yerda\n\n📌 + 些 (ko'plik):\n• 这些 (zhèxiē) = bular, bu narsalar\n• 那些 (nàxiē) = ular, u narsalar\n\n📌 SAVOL SHAKLI:\n• 哪 (nǎ) = qaysi? (tanlov)\n• 哪个 = qaysi biri?\n• 哪里/哪边 = qayerda?\n\n⚠️ ESLAB QOLING:\n这/那 + 是 = Bu/U nima/kim?\n• 这是我的书。— Bu mening kitobim.\n• 那是谁？— U kim?\n• 那本书是我的。— U kitob meniki.",
    examples: [
      { zh: "这是我的书。",           py: "Zhè shì wǒ de shū.",             uz: "Bu mening kitobim." },
      { zh: "那本书在哪儿？",         py: "Nà běn shū zài nǎr?",            uz: "U kitob qayerda?" },
      { zh: "这些学生都很好。",       py: "Zhèxiē xuéshēng dōu hěn hǎo.",  uz: "Bu o'quvchilar hammasi yaxshi." },
      { zh: "那边有书店。",           py: "Nàbiān yǒu shūdiàn.",            uz: "U tomonda kitob do'koni bor." },
    ]
  },
  {
    id: 63, lesson: 9,
    title: "3. 和 (hé) — Va/Bilan (kengaytirilgan)",
    rule: "A + 和 + B  |  和...一起 = ... bilan birga",
    explanation: "和 (hé) = va, bilan — 4-darsda o'rganilgan. 9-darsda yangi qo'llanilish:\n\n📌 OT/OLMOSH BOG'LASH (avvalgi):\n• 我和他 — men va u\n• 爸爸和妈妈 — ota va ona\n\n📌 和...一起 = ... bilan birga (yangi):\n• 我和朋友一起唱歌。— Men do'stim bilan birga qo'shiq aytaman.\n• 和同学一起学习。— Sinfdosh bilan birga o'qimoq.\n\n📌 和...玩 = ... bilan o'ynamoq:\n• 我和猫玩。— Men mushuk bilan o'ynayman.\n• 和朋友一起玩。— Do'st bilan birga o'ynamoq.\n\n⚠️ ESLATMA (qaytarish):\n和 faqat OT/OLMOSH bog'laydi, fe'l gaplarni emas:\n✅ 我和他学习。(Men va u o'qiymiz.)\n❌ 我学习和他工作。(NOTO'G'RI)\n\n📌 一起 (yīqǐ) = birga:\n和 + kishi + 一起 + fe'l — eng ko'p ishlatiladigan formula",
    examples: [
      { zh: "我和朋友一起唱歌。",     py: "Wǒ hé péngyou yīqǐ chànggē.",   uz: "Men do'stim bilan birga qo'shiq aytaman." },
      { zh: "他和同学一起学习。",     py: "Tā hé tóngxué yīqǐ xuéxí.",     uz: "U sinfdoshi bilan birga o'qiydi." },
      { zh: "我和狗一起玩！",         py: "Wǒ hé gǒu yīqǐ wán!",           uz: "Men it bilan birga o'ynayman!" },
      { zh: "你和谁一起去？",         py: "Nǐ hé shuí yīqǐ qù?",           uz: "Sen kim bilan birga borasan?" },
    ]
  },
  {
    id: 64, lesson: 9,
    title: "4. 第 (dì) — Tartib soni",
    rule: "第 + Son  →  birinchi, ikkinchi... (tartib)",
    explanation: "第 (dì) — son oldiga qo'yib tartib sonini hosil qiladi.\n\nO'zbekchada: birinchi, ikkinchi, uchinchi...\n\n📌 FORMULA: 第 + Son (+ birlik + ot)\n• 第一 (dì yī) = birinchi\n• 第二 (dì èr) = ikkinchi\n• 第三 (dì sān) = uchinchi\n• 第四 (dì sì) = to'rtinchi\n• 第十 (dì shí) = o'ninchi\n\n📌 GAP ICHIDA:\n• 第一本书 — birinchi kitob\n• 第二个学生 — ikkinchi o'quvchi\n• 第三节课 — uchinchi dars\n\n📌 MAXSUS IBORALAR:\n• 第一次 (dì yī cì) = birinchi marta\n• 第一名 (dì yī míng) = birinchi o'rin\n\n⚠️ FARQ — Tartib vs Miqdor:\n• 一本书 = bir kitob (miqdor)\n• 第一本书 = birinchi kitob (tartib)\n\n⚠️ 第一 (birinchi) vs 一号 (1-sana):\n• 第一 — tartib (o'rin, ketma-ketlik)\n• 一号 — sana, raqam",
    examples: [
      { zh: "这是第一本书。",         py: "Zhè shì dì yī běn shū.",         uz: "Bu birinchi kitob." },
      { zh: "他是第二个学生。",       py: "Tā shì dì èr gè xuéshēng.",     uz: "U ikkinchi o'quvchi." },
      { zh: "今天第三节课学中文。",   py: "Jīntiān dì sān jié kè xué Zhōngwén.", uz: "Bugun uchinchi darsda xitoy tilini o'rganamiz." },
      { zh: "她是第一名！",           py: "Tā shì dì yī míng!",             uz: "U birinchi o'rinda!" },
    ]
  },
  {
    id: 65, lesson: 9,
    title: "5. 本 (běn) — Kitob sanash birligi",
    rule: "Son + 本 + Kitob/Daftar  →  nechta kitob",
    explanation: "本 (běn) — kitob, daftar va shunga o'xshash narsalarni sanash uchun maxsus birlik.\n\n📌 ISHLATILADI:\n• 书 (shū) = kitob → 一本书, 两本书\n• 词典 (cídiǎn) = lug'at → 一本词典\n• 笔记本 (bǐjìběn) = daftar → 三本笔记本\n\n📌 MISOLLAR:\n• 一本书 = bir kitob\n• 两本书 = ikki kitob\n• 那本书 = u kitob\n• 这本书 = bu kitob\n• 哪本书？= Qaysi kitob?\n\n⚠️ ESLATMA — 本 vs 个:\n• 本 — faqat kitob/daftar uchun\n• 个 — umumiy (odam, ko'p narsalar uchun)\n\nDiqqat: Bu 本 bilan 本 (书 ma'nosida, lekin o'zi ham kitob degan ma'no beradi) ni adashtirmang.\n本 = birlik | 本 ichida 书 ma'nosi ham bor (asl ma'nosi)",
    examples: [
      { zh: "我有三本书。",           py: "Wǒ yǒu sān běn shū.",           uz: "Mening uch kitobim bor." },
      { zh: "那本书是我的。",         py: "Nà běn shū shì wǒ de.",         uz: "U kitob meniki." },
      { zh: "这本书好看吗？",         py: "Zhè běn shū hǎokàn ma?",        uz: "Bu kitob qiziqarlimi?" },
      { zh: "书店里有很多本书。",     py: "Shūdiàn lǐ yǒu hěn duō běn shū.", uz: "Kitob do'konida juda ko'p kitob bor." },
    ]
  },
  {
    id: 66, lesson: 9,
    title: "6. 唱歌 / 玩 / 读书 — Dam olish fe'llari",
    rule: "唱歌 = qo'shiq aytmoq  |  玩 = o'ynamoq  |  读书 = kitob o'qimoq",
    explanation: "Dam olish va faoliyat fe'llari:\n\n• 唱歌 (chànggē) = qo'shiq aytmoq\n  → 唱 = kuylamoq + 歌 = qo'shiq\n• 玩 (wán) = o'ynamoq, dam olmoq, vaqt o'tkazmoq\n• 读书 (dúshū) = kitob o'qimoq, o'qimoq\n  → 读 = o'qimoq (ovoz chiqarib) + 书 = kitob\n• 学习 (xuéxí) = o'qimoq, o'rganmoq (darsda)\n\n📌 FARQ:\n• 读书 — kitob o'qish (ovoz chiqarib yoki diqqat bilan)\n• 学习 — o'rganish (darsda, maqsadli)\n• 看书 — kitob ko'rish/o'qish (ko'zdan o'tkazish)\n\n📌 好听 (hǎotīng) = eshitishga yoqimli (qo'shiq, musiqa haqida):\n• 这首歌好听！— Bu qo'shiq juda yoqimli!\n• 好看/好吃/好听 — yoqimlilik qatorlari",
    examples: [
      { zh: "我喜欢唱歌。",           py: "Wǒ xǐhuan chànggē.",             uz: "Men qo'shiq aytishni sevaman." },
      { zh: "和朋友一起玩！",         py: "Hé péngyou yīqǐ wán!",          uz: "Do'st bilan birga o'ynamoq!" },
      { zh: "白天我在家读书。",       py: "Báitiān wǒ zài jiā dúshū.",     uz: "Kunduzi uyda kitob o'qiyman." },
      { zh: "这首歌真好听！",         py: "Zhè shǒu gē zhēn hǎotīng!",    uz: "Bu qo'shiq haqiqatan yoqimli!" },
    ]
  },

  // ── 10-DARS: 这儿的苹果真便宜！ — GRAMMATIKALAR ──
  {
    id: 67, lesson: 10,
    title: "1. 这儿/那儿 — Bu yer / U yer",
    rule: "这儿 (zhèr) = bu yerda  |  那儿 (nàr) = u yerda, o'sha yerda",
    explanation: "这儿 va 那儿 — joylashuvni ko'rsatadigan olmoshlar:\n\n• 这儿 (zhèr) = bu yer, bu yerda (yaqin)\n• 那儿 (nàr) = u yer, u yerda (uzoq)\n• 哪儿 (nǎr) = qayer? (savol)\n\n📌 这儿/那儿 vs 这里/那里:\n• 这儿 (zhèr) — shimoliy Xitoy, og'zaki\n• 这里 (zhèlǐ) — janubiy Xitoy, yozma\nIkkalasi bir xil ma'no, ikkalasi to'g'ri.\n\n📌 QANDAY ISHLATILADI:\n• 这儿有苹果！— Bu yerda olma bor!\n• 那儿的东西很便宜。— U yerdagi narsalar juda arzon.\n• 你在哪儿？— Sen qayerdasiz?\n\n📌 + 的 bilan:\n• 这儿的苹果 = bu yerdagi olmalar\n• 那儿的衣服 = u yerdagi kiyimlar\n• 商店里的水果 = do'kondagi mevalar",
    examples: [
      { zh: "这儿的苹果真便宜！",   py: "Zhèr de píngguǒ zhēn piányí!",  uz: "Bu yerdagi olmalar haqiqatan arzon!" },
      { zh: "那儿有水果吗？",       py: "Nàr yǒu shuǐguǒ ma?",           uz: "U yerda meva bormi?" },
      { zh: "你在哪儿买的？",       py: "Nǐ zài nǎr mǎi de?",            uz: "Sen qayerdan sotib olding?" },
      { zh: "这儿的衣服怎么样？",   py: "Zhèr de yīfu zěnmeyàng?",       uz: "Bu yerdagi kiyimlar qanday?" },
    ]
  },
  {
    id: 68, lesson: 10,
    title: "2. 这些/那些 — Bular / Ular (ko'plik ko'rsatish)",
    rule: "这些 (zhèxiē) = bular  |  那些 (nàxiē) = ular  |  哪些 = qaysilar?",
    explanation: "这些 va 那些 — ko'plikni ko'rsatadigan olmoshlar:\n\n• 这些 (zhèxiē) = bular, bu narsalar (yaqin, ko'plik)\n• 那些 (nàxiē) = ular, u narsalar (uzoq, ko'plik)\n• 哪些 (nǎxiē) = qaysilar? (savol, ko'plik)\n\n📌 BIRIKMA: 这些/那些 + Ot:\n• 这些苹果 = bu olmalar\n• 那些衣服 = u kiyimlar\n• 这些学生 = bu o'quvchilar\n\n📌 BIRIKMA: 这些/那些 + 的:\n• 这些是我的。— Bular meniki.\n• 那些苹果怎么卖？— U olmalar qancha?\n\n⚠️ 这 vs 这些 farqi:\n• 这苹果 — bu olma (bitta, qisqartma)\n• 这些苹果 — bu olmalar (ko'plik, aniq)\n• 这个苹果 — bu (bitta) olma (dona)",
    examples: [
      { zh: "这些苹果多少钱？",     py: "Zhèxiē píngguǒ duōshao qián?",  uz: "Bu olmalar qancha?" },
      { zh: "那些衣服很贵。",       py: "Nàxiē yīfu hěn guì.",           uz: "U kiyimlar juda qimmat." },
      { zh: "这些水果都很便宜！",   py: "Zhèxiē shuǐguǒ dōu hěn piányí!", uz: "Bu mevalar hammasi juda arzon!" },
      { zh: "哪些是你的？",         py: "Nǎxiē shì nǐ de?",              uz: "Qaysilar seniki?" },
    ]
  },
  {
    id: 69, lesson: 10,
    title: "3. Pul birliklari: 块/元/毛/分",
    rule: "块 (kuài) = so'm (og'zaki)  |  元 (yuán) = yuan (rasmiy)  |  毛/角 = 10 fen",
    explanation: "Xitoy pul tizimi — yuan (人民币 rénmínbì):\n\n📌 ASOSIY BIRLIKLAR:\n• 元/块 (yuán/kuài) = 1 yuan (o'zbek so'miga o'xshash)\n  → 元 (yuán) — rasmiy, yozma\n  → 块 (kuài) — og'zaki, kundalik\n• 角/毛 (jiǎo/máo) = 0.1 yuan (10 fen)\n  → 角 (jiǎo) — rasmiy\n  → 毛 (máo) — og'zaki\n• 分 (fēn) = 0.01 yuan (1 fen)\n\n📌 NARX AYTISH:\n• 三块 = 3 yuan\n• 五块五 = 5.5 yuan\n• 十二块八 = 12.8 yuan\n• 两块五毛 = 2.5 yuan\n\n📌 NARX SO'RASH:\n• 多少钱？(duōshao qián?) = Qancha?\n• 这个多少钱？= Bu qancha?\n• 怎么卖？= Qanday sotiladi? (narx so'rash)\n\n⚠️ Oxirgi birlik tushirilishi mumkin:\n• 三块五 = 3 yuan 50 fen (毛 tushirilgan)\n• 五块 = 5 yuan (aniq son)",
    examples: [
      { zh: "这个苹果多少钱？",     py: "Zhège píngguǒ duōshao qián?",   uz: "Bu olma qancha?" },
      { zh: "三块一斤。",           py: "Sān kuài yī jīn.",               uz: "Bir jin uchun 3 yuan." },
      { zh: "这件衣服五十块。",     py: "Zhè jiàn yīfu wǔshí kuài.",     uz: "Bu kiyim 50 yuan." },
      { zh: "太贵了！便宜一点吧。", py: "Tài guì le! Piányí yīdiǎn ba.", uz: "Juda qimmat! Biroz arzonroq qiling." },
    ]
  },
  {
    id: 70, lesson: 10,
    title: "4. 斤 (jīn) va 件 (jiàn) — Og'irlik va kiyim birliklari",
    rule: "斤 = 500g (meva/sabzavot)  |  件 = dona (kiyim, narsa)",
    explanation: "Maxsus sanash birliklari:\n\n📌 斤 (jīn) = jin = 500 gramm:\n• Meva, sabzavot, go'sht uchun\n• 一斤苹果 = bir jin (500g) olma\n• 两斤苹果 = ikki jin (1 kg) olma\n• 多少钱一斤？= Bir jin qancha?\n\n📌 件 (jiàn) = dona (kiyim uchun):\n• Kiyim-kechak uchun maxsus birlik\n• 一件衣服 = bitta kiyim\n• 两件衬衫 = ikkita ko'ylak\n• 这件衣服多少钱？= Bu kiyim qancha?\n\nBoshqa birliklar eslatmasi:\n• 个 — umumiy (odam, meva, narsa)\n• 本 — kitob, daftar\n• 只 — hayvon (mushuk, it, qush)\n• 杯 — kosaga to'la (bir piyola)\n• 件 — kiyim, ish\n• 斤 — og'irlik (500g)",
    examples: [
      { zh: "这个苹果多少钱一斤？", py: "Zhège píngguǒ duōshao qián yī jīn?", uz: "Bu olma bir jini qancha?" },
      { zh: "我买两斤苹果。",       py: "Wǒ mǎi liǎng jīn píngguǒ.",    uz: "Men ikki jin olma sotib olaman." },
      { zh: "这件衣服很好看。",     py: "Zhè jiàn yīfu hěn hǎokàn.",    uz: "Bu kiyim juda chiroyli." },
      { zh: "那件衬衫多少钱？",     py: "Nà jiàn chènshān duōshao qián?", uz: "U ko'ylak qancha?" },
    ]
  },
  {
    id: 71, lesson: 10,
    title: "5. 贵/便宜 — Qimmat/Arzon va narx muzokarasi",
    rule: "贵 (guì) = qimmat  |  便宜 (piányí) = arzon  |  太贵了！便宜一点！",
    explanation: "Bozorda narx muzokarasi:\n\n📌 ASOSIY SO'ZLAR:\n• 贵 (guì) = qimmat\n• 便宜 (piányí) = arzon\n• 太贵了！= Juda qimmat!\n• 真便宜！= Haqiqatan arzon!\n\n📌 NARX MUZOKARA IBORALARI:\n• 多少钱？= Qancha?\n• 太贵了，便宜一点吧！= Juda qimmat, ozroq arzonlashtiring!\n• 可以便宜一点吗？= Ozroq arzonlashtirib bo'ladimi?\n• 这个价钱怎么样？= Bu narx qanday?\n\n📌 一点 (yīdiǎn) = biroz, ozroq:\n• 便宜一点 = ozroq arzon\n• 便宜一点吧！= Ozroq arzonlashtiring! (吧 taklif)\n\n📌 SIFAT DARAJALARI:\n• 便宜 → 很便宜 → 真便宜 → 非常便宜 → 太便宜了\n• 贵 → 很贵 → 真贵 → 非常贵 → 太贵了",
    examples: [
      { zh: "这儿的苹果真便宜！",   py: "Zhèr de píngguǒ zhēn piányí!",  uz: "Bu yerdagi olmalar haqiqatan arzon!" },
      { zh: "那件衣服太贵了！",     py: "Nà jiàn yīfu tài guì le!",      uz: "U kiyim juda qimmat!" },
      { zh: "便宜一点吧！",         py: "Piányí yīdiǎn ba!",             uz: "Ozroq arzonlashtiring!" },
      { zh: "这个价钱很便宜。",     py: "Zhège jiàqián hěn piányí.",     uz: "Bu narx juda arzon." },
    ]
  },
  {
    id: 72, lesson: 10,
    title: "6. 怎么样 (zěnmeyàng) — Qanday? (baho berish)",
    rule: "怎么样？= Qanday? / Qanday ko'rasan?  |  Narsa + 怎么样？",
    explanation: "怎么样 (zěnmeyàng) = qanday?, nima deysan? — baho so'rash uchun.\n\n📌 ASOSIY ISHLATILISH:\n• 这件衣服怎么样？— Bu kiyim qanday?\n• 那个苹果怎么样？— U olma qanday?\n• 今天怎么样？— Bugun qanday bo'ldi?\n\n📌 JAVOB BERISH:\n• 很好！= Juda yaxshi!\n• 非常好看！= Juda chiroyli!\n• 太贵了！= Juda qimmat!\n• 不太好。= Unchalik yaxshi emas.\n\n⚠️ 怎么 vs 怎么样 farqi (eslatma):\n• 怎么去？= Qanday borish? (usul/jarayon)\n• 这个怎么样？= Bu qanday? (baho/fikr)\n\n📌 TAKLIF/MASLAHAT UCHUN:\n• 我们去看电影怎么样？= Kino ko'rgani borsak qanday?\n• 你觉得怎么样？= Sen nima deb o'ylaysan?",
    examples: [
      { zh: "这件衣服怎么样？",     py: "Zhè jiàn yīfu zěnmeyàng?",     uz: "Bu kiyim qanday?" },
      { zh: "这些苹果怎么样？",     py: "Zhèxiē píngguǒ zěnmeyàng?",    uz: "Bu olmalar qanday?" },
      { zh: "我们去商店怎么样？",   py: "Wǒmen qù shāngdiàn zěnmeyàng?", uz: "Do'konga borsak qanday?" },
      { zh: "价钱怎么样？",         py: "Jiàqián zěnmeyàng?",            uz: "Narx qanday?" },
    ]
  },
  {
    id: 73, lesson: 10,
    title: "7. 穿 (chuān) — Kiymoq",
    rule: "穿 + Kiyim  →  kiymoq  |  穿 + 颜色 = ... rangda kiymoq",
    explanation: "穿 (chuān) = kiymoq, kiygizmoq.\n\n📌 ASOSIY QO'LLANILISH:\n• 穿衣服 = kiyim kiymoq\n• 穿裙子 = yubka kiymoq\n• 穿毛衣 = sviter kiymoq\n\n📌 KIYIM SO'ZLARI:\n• 衣服 (yīfu) = kiyim (umumiy)\n• 裙子 (qúnzi) = yubka\n• 裤子 (kùzi) = shim\n• 上衣 (shàngyī) = ustki kiyim\n\n📌 FARQ:\n• 穿 — kiyim, poyabzal (tanaga kiyadigan)\n• 戴 (dài) — aksessuar, shlyapa, ko'zoynak (tanaga taqadigan)\n\n• 穿衣服 — kiyim kiymoq ✅\n• 戴帽子 — shlyapa kiymoq ✅\n• 戴眼镜 — ko'zoynak kiymoq ✅\n\n📌 男/女 + 衣服:\n• 男衣服 / 男款 — erkaklar kiyimi\n• 女衣服 / 女款 — ayollar kiyimi",
    examples: [
      { zh: "你穿这件衣服怎么样？",  py: "Nǐ chuān zhè jiàn yīfu zěnmeyàng?", uz: "Bu kiyimni kiysan qanday ko'rinadi?" },
      { zh: "她穿红色衣服很好看。",  py: "Tā chuān hóngsè yīfu hěn hǎokàn.", uz: "U qizil kiyimda juda chiroyli ko'rinadi." },
      { zh: "这件男衣服多少钱？",    py: "Zhè jiàn nán yīfu duōshao qián?",  uz: "Bu erkaklar kiyimi qancha?" },
      { zh: "我喜欢穿那件衣服。",    py: "Wǒ xǐhuan chuān nà jiàn yīfu.",   uz: "Men u kiyimni kiyishni yaxshi ko'raman." },
    ]
  },

  // ── 11-DARS: 我读大学呢 — GRAMMATIKALAR ──
  {
    id: 74, lesson: 11,
    title: "1. 正在...呢 — Hozir ... qilmoqda (davom etayotgan harakat)",
    rule: "正在 + Fe'l (+ 呢)  →  hozir ... qilmoqda",
    explanation: "Xitoy tilida davom etayotgan harakatni ifodalash:\n\n📌 ASOSIY FORMULA:\n• 正在 (zhèngzài) = hozir ... qilmoqda\n• 呢 (ne) — gap oxirida davom etayotganligini ta'kidlaydi\n\n📌 VARIANTLAR:\n• 正在 + Fe'l + 呢 (to'liq, ta'kidli)\n• 正在 + Fe'l (正在 yetarli)\n• Fe'l + 呢 (呢 yetarli, sodda)\n\n📌 MISOLLAR:\n• 我正在吃饭呢。— Men hozir ovqat yeyapman.\n• 他正在睡觉。— U hozir uxlamoqda.\n• 我读大学呢。— Men hozir universitetda o'qimoqdaman.\n\n📌 在 vs 正在:\n• 在 = -yotgan, -moqda (qisqaroq)\n• 正在 = hozir aynan ... qilmoqda (kuchliroq ta'kid)\n• 我在吃饭。(Ovqat yeyapman.)\n• 我正在吃饭呢。(Men hozir ovqat yeyapman!)\n\n⚠️ Inglizcha Present Continuous ga o'xshash, lekin fe'l o'zgarmaydi.",
    examples: [
      { zh: "我正在吃饭呢。",           py: "Wǒ zhèngzài chīfàn ne.",        uz: "Men hozir ovqat yeyapman." },
      { zh: "他正在睡觉。",             py: "Tā zhèngzài shuìjiào.",         uz: "U hozir uxlamoqda." },
      { zh: "妈妈正在做饭呢。",         py: "Māma zhèngzài zuòfàn ne.",      uz: "Oyim hozir ovqat pishirmoqda." },
      { zh: "我读大学呢，你呢？",       py: "Wǒ dú dàxué ne, nǐ ne?",       uz: "Men universitetda o'qimoqdaman, sen-chi?" },
    ]
  },
  {
    id: 75, lesson: 11,
    title: "2. 的时候 (de shíhou) — ...paytida, ...vaqtida",
    rule: "Fe'l/Ot + 的时候  →  ... qilayotgan paytda / ... vaqtida",
    explanation: "的时候 (de shíhou) = paytida, vaqtida — vaqt sharti.\n\n📌 FORMULA:\n[Harakat/Holat] + 的时候 + [Asosiy gap]\n\n📌 QO'LLANILISH:\n1) Fe'l + 的时候:\n• 吃饭的时候 — ovqat yeyayotganda\n• 睡觉的时候 — uxlayotganda\n• 上课的时候 — dars paytida\n\n2) Ot/Olmosh + 的时候:\n• 小的时候 — kichik paytda, bolaligida\n• 以前的时候 — ilgari, avval\n\n📌 MISOL GAPLAR:\n• 吃饭的时候不要看手机。— Ovqat yeyayotganda telefon ko'rma.\n• 他睡觉的时候不开灯。— U uxlayotganda chiroq yoqmaydi.\n• 小的时候我喜欢玩。— Bolaligimda o'ynashni yaxshi ko'rardim.\n\n⚠️ 时候 vs 时间:\n• 时候 (shíhou) = payt, vaqt (noaniq)\n• 时间 (shíjiān) = vaqt (o'lchanadigan, aniq)\n• 你有时间吗？(Vaqting bormi?)\n• 那个时候 (o'sha paytda)",
    examples: [
      { zh: "吃饭的时候，不看手机。",   py: "Chīfàn de shíhou, bù kàn shǒujī.", uz: "Ovqat yeyayotganda, telefon ko'rma." },
      { zh: "他起床的时候几点？",       py: "Tā qǐchuáng de shíhou jǐ diǎn?", uz: "U o'rindan turganda necha soat?" },
      { zh: "小的时候我喜欢玩。",       py: "Xiǎo de shíhou wǒ xǐhuan wán.", uz: "Kichik paytimda o'ynashni yaxshi ko'rardim." },
      { zh: "上课的时候认真听。",       py: "Shàngkè de shíhou rènzhēn tīng.", uz: "Dars paytida diqqat bilan tinglang." },
    ]
  },
  {
    id: 76, lesson: 11,
    title: "3. 要 (yào) — Kerak, Xohlamoq, Bo'lmoqchi (kuchli niyat)",
    rule: "要 + Fe'l  →  ... kerak / ... bo'lmoqchi  |  不要 = qilma! (taqiq)",
    explanation: "要 (yào) — modal fe'l, bir necha ma'no:\n\n📌 1) XOHISH / NIYAT (想 dan kuchliroq):\n• 我要去大学。— Men universitetga bormoqchiman (qat'iy).\n• 我要买苹果。— Men olma sotib olmoqchiman.\n\n📌 2) KERAK, ZARUR:\n• 你要认真学习。— Sen diqqat bilan o'qishing kerak.\n• 我们要好好工作。— Biz yaxshilab ishlashimiz kerak.\n\n📌 3) BO'LISH ARAFASIDA:\n• 要下雨了！— Yomg'ir yog'moqchi!\n• 他要来了。— U kelmoqchi.\n\n⚠️ 不要 (bú yào) = qilma! (taqiq, buyruq):\n• 不要看手机！— Telefon ko'rma!\n• 不要睡觉！— Uxlama!\n\n📌 想 vs 要 vs 会 farqi:\n• 想 — xohish (yumshoq): 我想去\n• 要 — kuchli niyat/zaruriyat: 我要去\n• 会 — mahorat: 我会游泳",
    examples: [
      { zh: "我要去大学学习。",         py: "Wǒ yào qù dàxué xuéxí.",        uz: "Men universitetga o'qishga bormoqchiman." },
      { zh: "你要认真听课。",           py: "Nǐ yào rènzhēn tīng kè.",       uz: "Sen darsni diqqat bilan tinglashing kerak." },
      { zh: "不要看手机！",             py: "Bú yào kàn shǒujī!",            uz: "Telefon ko'rma!" },
      { zh: "他要起床了。",             py: "Tā yào qǐchuáng le.",           uz: "U o'rindan turmoqchi." },
    ]
  },
  {
    id: 77, lesson: 11,
    title: "4. 知道 (zhīdào) — Bilmoq (fakt/ma'lumot)",
    rule: "知道 + Gap/Savol  →  ... ekanligini bilmoq",
    explanation: "知道 (zhīdào) = bilmoq — ma'lumot, fakt bilish.\n\n📌 ASOSIY QO'LLANILISH:\n• 我知道。— Bilaman.\n• 我不知道。— Bilmayman.\n• 你知道吗？— Bilasanmi?\n\n📌 BILVOSITA SAVOL BILAN:\n• 我知道他在哪儿。— Men u qayerdaligini bilaman.\n• 你知道他几点来吗？— U qachon kelishini bilasanmi?\n\n⚠️ 知道 vs 认识 farqi:\n• 知道 — fakt/ma'lumot bilish\n  → 我知道他。(Men u haqida bilaman — eshitganman)\n• 认识 — shaxsan tanish bo'lish\n  → 我认识他。(Men uni tanaman — ko'rishganman)\n\n📌 知道 + Question word:\n• 你知道他叫什么名字吗？\n  — Sen uning ismini bilasanmi?\n• 我不知道那个饭店在哪儿。\n  — U restoran qayerdaligini bilmayman.",
    examples: [
      { zh: "我不知道那个饭店在哪儿。", py: "Wǒ bù zhīdào nàge fàndiàn zài nǎr.", uz: "U restoran qayerdaligini bilmayman." },
      { zh: "你知道他在做什么吗？",     py: "Nǐ zhīdào tā zài zuò shénme ma?", uz: "Sen u nima qilayotganini bilasanmi?" },
      { zh: "我知道他在大学学习。",     py: "Wǒ zhīdào tā zài dàxué xuéxí.",  uz: "Uning universitetda o'qishini bilaman." },
      { zh: "你知道吗？他要来了！",     py: "Nǐ zhīdào ma? Tā yào lái le!",  uz: "Bilasanmi? U kelmoqchi!" },
    ]
  },
  {
    id: 78, lesson: 11,
    title: "5. 说 va 问 — Gapirmoq va So'ramoq",
    rule: "说 (shuō) = gapirmoq, aytmoq  |  问 (wèn) = so'ramoq",
    explanation: "Muloqot fe'llari:\n\n📌 说 (shuō) = gapirmoq, aytmoq:\n• 他说中文。— U xitoy tilida gapiradi.\n• 你说什么？— Sen nima dedingiz?\n• 我说！— Men aytaman!\n• 说话 (shuōhuà) = gaplashmoq (说+话)\n\n📌 问 (wèn) = so'ramoq:\n• 我问他。— Men undan so'radim.\n• 他问我一个问题。— U mendan bir savol so'radi.\n• 请问 (qǐngwèn) = iltimos so'rasam (礼貌)\n\n📌 对...说 = ...ga aytmoq:\n• 他对我说... — U menga aytdi...\n• 她对同学说... — U sinfdoshiga aytdi...\n\n⚠️ 说 vs 讲 (jiǎng):\n• 说 — odatiy gapirish\n• 讲 — tushuntirmoq, gapirib bermoq (rasmiyroq)\n\n📌 问题 (wèntí) = savol, muammo:\n• 没有问题。— Muammo yo'q.\n• 有问题吗？— Savolingiz bormi?",
    examples: [
      { zh: "他对我说：'你好！'",       py: "Tā duì wǒ shuō: 'Nǐ hǎo!'",     uz: "U menga: 'Salom!' dedi." },
      { zh: "我问他在哪儿。",           py: "Wǒ wèn tā zài nǎr.",             uz: "Men undan qayerdaligini so'radim." },
      { zh: "你会说中文吗？",           py: "Nǐ huì shuō Zhōngwén ma?",       uz: "Xitoy tilida gapira olasanmi?" },
      { zh: "他问我一个问题。",         py: "Tā wèn wǒ yī gè wèntí.",        uz: "U mendan bir savol so'radi." },
    ]
  },
  {
    id: 79, lesson: 11,
    title: "6. 昨天 (zuótiān) — Kecha va Vaqt zanjiri",
    rule: "昨天 = kecha  |  今天 = bugun  |  明天 = ertaga",
    explanation: "Xitoy tilida vaqt ko'rsatuvchi so'zlar zanjiri:\n\n📌 KUN:\n• 昨天 (zuótiān) = kecha\n• 今天 (jīntiān) = bugun\n• 明天 (míngtiān) = ertaga\n• 后天 (hòutiān) = indinga\n• 前天 (qiántiān) = o'tgan kuni\n\n📌 HAFTA:\n• 上个星期 (shàng gè xīngqī) = o'tgan hafta\n• 这个星期 (zhège xīngqī) = bu hafta\n• 下个星期 (xià gè xīngqī) = kelgusi hafta\n\n📌 OY/YIL:\n• 上个月 — o'tgan oy\n• 这个月 — bu oy\n• 下个月 — kelgusi oy\n• 去年 — o'tgan yil\n• 今年 — bu yil\n• 明年 — kelgusi yil\n\n📌 GAP TUZILISHIDA:\nVaqt so'zi DOIM egadan OLDIN yoki BOSHDA:\n✅ 昨天我去了饭店。\n✅ 我昨天去了饭店。\n❌ 我去了饭店昨天。",
    examples: [
      { zh: "昨天我去了饭店。",         py: "Zuótiān wǒ qù le fàndiàn.",     uz: "Kecha men restoranga bordim." },
      { zh: "你昨天做什么了？",         py: "Nǐ zuótiān zuò shénme le?",     uz: "Kecha nima qilding?" },
      { zh: "昨天他正在开车呢。",       py: "Zuótiān tā zhèngzài kāichē ne.", uz: "Kecha u mashina haydayotgan edi." },
      { zh: "下个星期我要考试。",       py: "Xià gè xīngqī wǒ yào kǎoshì.", uz: "Kelgusi hafta imtihon topshiraman." },
    ]
  },
  {
    id: 80, lesson: 11,
    title: "7. 起床/睡觉 — Kundalik hayot fe'llari",
    rule: "起床 = o'rindan turmoq  |  睡觉 = uxlamoq  |  开车 = mashina haydamoq",
    explanation: "Kundalik hayotdagi muhim fe'llar:\n\n📌 KUN BOSHLANISHI:\n• 起床 (qǐchuáng) = o'rindan turmoq (起=turmoq + 床=karavot)\n• 几点起床？= Necha da o'rindaг turasan?\n\n📌 KUN TUGASHI:\n• 睡觉 (shuìjiào) = uxlamoq (睡=uxlamoq + 觉=uyqu)\n• 几点睡觉？= Necha da uxlaysan?\n• 睡 (shuì) = uxlamoq (qisqaroq shakl)\n\n📌 TRANSPORT:\n• 开车 (kāichē) = mashina haydamoq (开=ochmoq/haydamoq + 车=mashina)\n• 你会开车吗？= Mashina hayday olasanmi?\n\n📌 VAQT + FE'L:\n• 七点起床 = soat 7 da o'rindan turaman\n• 十一点睡觉 = soat 11 da uxlayman\n\n📌 SOG'LIQQA OID:\n• 早睡早起 (zǎo shuì zǎo qǐ) = erta uxla, erta tur (maqol)\n• 睡不着 (shuì bù zháo) = uxlay olmayapman",
    examples: [
      { zh: "你几点起床？",             py: "Nǐ jǐ diǎn qǐchuáng?",          uz: "Sen necha da o'rindан turasan?" },
      { zh: "我每天七点起床。",         py: "Wǒ měitiān qī diǎn qǐchuáng.", uz: "Men har kuni soat 7 da turaman." },
      { zh: "他正在睡觉呢。",           py: "Tā zhèngzài shuìjiào ne.",       uz: "U hozir uxlamoqda." },
      { zh: "你会开车吗？",             py: "Nǐ huì kāichē ma?",             uz: "Mashina hayday olasanmi?" },
    ]
  },

  // ── 12-DARS: 昨天下雪了 — GRAMMATIKALAR ──
  {
    id: 81, lesson: 12,
    title: "1. 了 (le) — O'tgan zamon va Holat o'zgarishi",
    rule: "Fe'l + 了  →  harakat tugadi  |  Sifat/Holat + 了  →  holat o'zgardi",
    explanation: "了 (le) — xitoy tilidagi eng muhim va murakkab yuklama. Ikki asosiy vazifa:\n\n📌 1) FE'L + 了 (harakat tugadi, amalga oshdi):\n• 昨天下雪了。— Kecha qor yog'di. ✓\n• 他来了。— U keldi. ✓\n• 我吃了。— Men edim. ✓\n• 你去了吗？— Bordingmi?\n\n📌 2) HOLAT O'ZGARISHI (yangi holat yuz berdi):\n• 他生病了。— U kasal bo'ldi (avval sog' edi, endi kasal).\n• 天气冷了。— Ob-havo sovudi (endi sovuq).\n• 我知道了。— Endi bildim / Tushundim.\n\n📌 INKOR:\n• 没 + Fe'l (了 tushiriladi!)\n• 他没来。— U kelmadi. (了 emas!)\n• 昨天没下雪。— Kecha qor yog'madi.\n\n⚠️ 不 vs 没 bilan inkor:\n• 不 — hozir/kelajak inkori: 我不去。\n• 没 — o'tgan harakat inkori: 我没去。\n\n⚠️ 了 har doim o'tgan zamon emas:\n• 明天他来了再说。— U kelgandan keyin gaplashamiz. (kelajak!)\n• 了 o'tgan faktni, holat o'zgarishini ko'rsatadi.",
    examples: [
      { zh: "昨天下雪了！",             py: "Zuótiān xià xuě le!",           uz: "Kecha qor yog'di!" },
      { zh: "他生病了，在家里。",       py: "Tā shēngbìng le, zài jiā lǐ.", uz: "U kasal bo'ldi, uyda." },
      { zh: "我吃药了。",               py: "Wǒ chī yào le.",                uz: "Dorini idim." },
      { zh: "昨天没下雨。",             py: "Zuótiān méi xià yǔ.",           uz: "Kecha yomg'ir yog'madi." },
    ]
  },
  {
    id: 82, lesson: 12,
    title: "2. 下雨 / 下雪 — Ob-havo fe'llari",
    rule: "下雨 = yomg'ir yog'moq  |  下雪 = qor yog'moq  |  下 + ob-havo",
    explanation: "Ob-havo fe'llari — 下 (xià) = tushmoq/yog'moq:\n\n📌 OB-HAVO FE'LLARI:\n• 下雨 (xià yǔ) = yomg'ir yog'moq\n• 下雪 (xià xuě) = qor yog'moq\n• 刮风 (guāfēng) = shamol esmoq\n• 下冰雹 (xià bīngbáo) = do'l yog'moq\n\n📌 天气 SO'ZLASHUVI:\n• 天气怎么样？— Ob-havo qanday?\n• 今天天气很好。— Bugun ob-havo yaxshi.\n• 今天有点儿冷。— Bugun biroz sovuq.\n\n📌 SIFATLAR:\n• 冷 (lěng) = sovuq ↔ 热 (rè) = issiq\n• 暖和 (nuǎnhuo) = iliq\n• 凉快 (liángkuai) = salkın, salqin\n\n📌 FE'L + 了 bilan:\n• 昨天下雨了。— Kecha yomg'ir yog'di.\n• 今天下雪了！— Bugun qor yog'di!\n• 正在下雨呢。— Hozir yomg'ir yog'moqda.",
    examples: [
      { zh: "昨天下雪了，今天很冷！",   py: "Zuótiān xià xuě le, jīntiān hěn lěng!", uz: "Kecha qor yog'di, bugun juda sovuq!" },
      { zh: "今天会下雨吗？",           py: "Jīntiān huì xià yǔ ma?",       uz: "Bugun yomg'ir yog'adimi?" },
      { zh: "现在正在下雨呢。",         py: "Xiànzài zhèngzài xià yǔ ne.",  uz: "Hozir yomg'ir yog'moqda." },
      { zh: "天气怎么样？有点儿冷。",   py: "Tiānqì zěnmeyàng? Yǒudiǎnr lěng.", uz: "Ob-havo qanday? Biroz sovuq." },
    ]
  },
  {
    id: 83, lesson: 12,
    title: "3. 有点儿 vs 一点儿 — Biroz (farqni chuqur o'rganish)",
    rule: "有点儿 + Sifat = biroz (salbiy his)  |  Sifat/Fe'l + 一点儿 = biroz (iltimos/solishtirma)",
    explanation: "有点儿 va 一点儿 — ikkalasi 'biroz' ma'nosi, lekin juda farqli:\n\n📌 有点儿 (yǒudiǎnr) = biroz, sal:\n• SALBIY his/shikoyat ifodalaydi\n• FAQAT Sifat OLDIDAN keladi\n• 我有点儿冷。— Men biroz sovuq (his qilyapman). (shikoyat)\n• 他有点儿累。— U biroz charchagan.\n• 天气有点儿热。— Ob-havo biroz issiq.\n\n📌 一点儿 (yīdiǎnr) = biroz, ozroq:\n• ILTIMOS, SOLISHTIRMA, MIQDOR\n• Sifat/Fe'l KEYIN keladi\n• 便宜一点儿！— Biroz arzonlashtiring! (iltimos)\n• 喝一点儿水。— Biroz suv iching. (miqdor)\n• 好一点儿了吗？— Biroz yaxshilandimi? (solishtirma)\n\n📌 XOTIRA QOIDASI:\n• 有点儿 = shikoyat → OLDIDAN\n• 一点儿 = iltimos/miqdor → KEYIN\n\n⚠️ XATO:\n• 我一点儿冷。(❌) → 我有点儿冷。(✅)\n• 有点儿喝水！(❌) → 喝一点儿水！(✅)",
    examples: [
      { zh: "我有点儿冷，有点儿生病。", py: "Wǒ yǒudiǎnr lěng, yǒudiǎnr shēngbìng.", uz: "Men biroz sovuq, biroz kasalman." },
      { zh: "喝一点儿热水吧！",         py: "Hē yīdiǎnr rè shuǐ ba!",       uz: "Biroz iliq suv iching!" },
      { zh: "今天有点儿热。",           py: "Jīntiān yǒudiǎnr rè.",          uz: "Bugun biroz issiq." },
      { zh: "便宜一点儿吧！",           py: "Piányí yīdiǎnr ba!",            uz: "Ozroq arzonlashtiring!" },
    ]
  },
  {
    id: 84, lesson: 12,
    title: "4. 觉得 (juéde) — His qilmoq, Deb o'ylamoq",
    rule: "我觉得 + Sifat/Gap  →  ... his qilyapman / ... deb o'ylayman",
    explanation: "觉得 (juéde) = his qilmoq, deb o'ylamoq — fikr va his ifodalash.\n\n📌 QO'LLANILISH:\n1) Hissiy holat:\n• 我觉得冷。— Sovuq his qilyapman.\n• 我觉得很累。— Juda charchagan his qilyapman.\n• 我觉得有点儿生病。— Biroz kasal his qilyapman.\n\n2) Fikr/baho:\n• 我觉得这里的天气很好。— Bu yerdagi ob-havoni yaxshi deb o'ylayman.\n• 你觉得怎么样？— Siz qanday his qilyapsiz? / Nima deb o'ylaysiz?\n• 我觉得他对。— Uning to'g'ri deb o'ylayman.\n\n📌 我觉得 vs 我想:\n• 我觉得 — his/fikr (subjektiv)\n• 我想 — xohish/niyat\n• 我觉得这个药好。(Bu dori yaxshi deb o'ylayman.)\n• 我想喝水。(Suv ichmoqchiman.)\n\n⚠️ 你觉得怎么样？ — Sog'ligingiz qanday? (kasal odamga)",
    examples: [
      { zh: "我觉得有点儿冷。",         py: "Wǒ juéde yǒudiǎnr lěng.",      uz: "Men biroz sovuq his qilyapman." },
      { zh: "你觉得怎么样？",           py: "Nǐ juéde zěnmeyàng?",           uz: "Siz qanday his qilyapsiz?" },
      { zh: "我觉得他生病了。",         py: "Wǒ juéde tā shēngbìng le.",     uz: "Uning kasal bo'lgan deb o'ylayman." },
      { zh: "你觉得这里天气怎么样？",   py: "Nǐ juéde zhèlǐ tiānqì zěnmeyàng?", uz: "Bu yerdagi ob-havo qanday deb o'ylaysiz?" },
    ]
  },
  {
    id: 85, lesson: 12,
    title: "5. 生病 / 看病 / 吃药 — Kasallik va davolanish",
    rule: "生病 = kasal bo'lmoq  |  看病 = doktorga ko'rinmoq  |  吃药 = dori ichmoq",
    explanation: "Sog'liq bilan bog'liq fe'llar:\n\n📌 ASOSIY FE'LLAR:\n• 生病 (shēngbìng) = kasal bo'lmoq\n  → 生 = tug'ilmoq/yuz bermoq + 病 = kasallik\n• 看病 (kànbìng) = doktorga ko'rinmoq\n  → 看 = ko'rmoq + 病 = kasallik\n• 吃药 (chīyào) = dori ichmoq\n  → 吃 = yemoq/ichmoq + 药 = dori\n\n📌 BIRIKMA JUMLALAR:\n• 他生病了，要去看病。\n  — U kasal bo'ldi, doktorga ko'rinishi kerak.\n• 看病以后，吃药。\n  — Doktorga ko'ringandan keyin, dori ich.\n• 多喝热水，多休息。\n  — Ko'proq iliq suv iching, ko'proq dam oling.\n\n📌 KASALLIKKA ALOQADOR SO'ZLAR:\n• 发烧 (fāshāo) = isitma chiqmoq\n• 头疼 (tóuténg) = bosh og'riq\n• 肚子疼 (dùzi téng) = qorin og'rig'i\n• 感冒 (gǎnmào) = shamollash",
    examples: [
      { zh: "他生病了，在家里休息。",   py: "Tā shēngbìng le, zài jiā lǐ xiūxi.", uz: "U kasal bo'ldi, uyda dam olyapti." },
      { zh: "你要去看病了！",           py: "Nǐ yào qù kànbìng le!",         uz: "Doktorga ko'rinishingiz kerak!" },
      { zh: "吃药了吗？",               py: "Chī yào le ma?",                 uz: "Dorini ichdingmi?" },
      { zh: "多喝热水，多休息！",       py: "Duō hē rè shuǐ, duō xiūxi!",    uz: "Ko'proq iliq suv iching, ko'proq dam oling!" },
    ]
  },
  {
    id: 86, lesson: 12,
    title: "6. 再 (zài) — Yana, Qayta (kelgusi harakat)",
    rule: "再 + Fe'l  →  yana ... qilmoq (kelgusi)  |  再见 = ko'rishgunca",
    explanation: "再 (zài) = yana, qayta — kelgusi harakatni bildiradi.\n\n📌 ASOSIY MA'NO:\n• 再 + Fe'l = yana/qayta qilmoq (kelajak)\n• 再喝一杯！— Yana bir piyola iching!\n• 再说一遍！— Yana bir marta ayting!\n• 明天再来。— Ertaga yana keling.\n\n📌 IBORALAR:\n• 再见 (zàijiàn) = ko'rishgunca, xayr\n  (再=yana + 见=ko'rmoq = yana ko'rishgunca)\n• 再次 (zàicì) = yana bir marta (rasmiy)\n• 再也不... (zài yě bù...) = hech qachon emas\n\n⚠️ 再 vs 又 (yòu) farqi:\n• 再 — kelgusi yana: 明天再来 (ertaga yana kel)\n• 又 — o'tgan yana: 他又来了 (u yana keldi — o'tgan)\n\n📌 KO'P ISHLATILADIGAN:\n• 再喝一点儿。— Yana biroz iching.\n• 再来一次。— Yana bir marta keling.\n• 再休息一天。— Yana bir kun dam oling.",
    examples: [
      { zh: "再喝一点儿热水吧！",       py: "Zài hē yīdiǎnr rè shuǐ ba!",   uz: "Yana biroz iliq suv iching!" },
      { zh: "明天再来医院。",           py: "Míngtiān zài lái yīyuàn.",       uz: "Ertaga yana kasalxonaga keling." },
      { zh: "再说一遍，好吗？",         py: "Zài shuō yī biàn, hǎo ma?",     uz: "Yana bir marta aytib bering, bo'ladimi?" },
      { zh: "再见！明天见！",           py: "Zàijiàn! Míngtiān jiàn!",        uz: "Xayr! Ertaga ko'rishgunca!" },
    ]
  },
  {
    id: 87, lesson: 12,
    title: "7. 回 (huí) — Qaytmoq + 多 + Fe'l",
    rule: "回 + Joy  →  ...ga qaytmoq  |  多 + Fe'l/Sifat  →  ko'proq ...",
    explanation: "Ikki muhim ibora:\n\n📌 回 (huí) = qaytmoq:\n• 回家 = uyga qaytmoq\n• 回来 = orqaga kelmoq (qaytib kelmoq)\n• 回去 = orqaga ketmoq\n• 我回来了。— Men qaytdim.\n• 你几点回家？— Sen necha da uyga qaytasan?\n• 快回家吧！— Tez uyga qayting!\n\n📌 多 + Fe'l = ko'proq ...:\n• 多喝水。— Ko'proq suv iching.\n• 多休息。— Ko'proq dam oling.\n• 多吃药。— Ko'proq dori iching.\n• 多穿衣服。— Ko'proq kiyim kiying. (sovuqda)\n\n📌 多 + Sifat = qanchalik ko'proq:\n• 你多大了？— Yoshingiz necha? (avval o'rganilgan)\n• 这里多冷！— Bu yer qanchalik sovuq!\n\n📌 KASALGA MASLAHAT:\n• 多喝热水，多休息，早点回家。\n  — Ko'proq iliq suv iching, ko'proq dam oling, ertaroq uyga qayting.",
    examples: [
      { zh: "你几点回家？",             py: "Nǐ jǐ diǎn huí jiā?",           uz: "Sen necha da uyga qaytasan?" },
      { zh: "我回来了！",               py: "Wǒ huí lái le!",                  uz: "Men qaytdim!" },
      { zh: "多喝热水，多休息。",       py: "Duō hē rè shuǐ, duō xiūxi.",    uz: "Ko'proq iliq suv iching, ko'proq dam oling." },
      { zh: "快回家，外边很冷！",       py: "Kuài huí jiā, wàibiān hěn lěng!", uz: "Tez uyga qayting, tashqarida juda sovuq!" },
    ]
  },

  // ── 13-DARS: 请给我一杯茶 — GRAMMATIKALAR ──
  {
    id: 88, lesson: 13,
    title: "1. 请 (qǐng) — Iltimos, marhamat (礼貌 so'rash)",
    rule: "请 + Fe'l  →  iltimos ... qiling  |  请 + Ism = marhamat kiring, o'tiring",
    explanation: "请 (qǐng) = iltimos, marhamat — eng muhim xushmuomalalik so'zi.\n\n📌 1) ILTIMOS + FE'L:\n• 请给我一杯茶。— Iltimos, menga bir piyola choy bering.\n• 请坐！— Marhamat, o'tiring!\n• 请进！— Marhamat, kiring!\n• 请等一下。— Iltimos, bir lahza kuting.\n\n📌 2) 请问 (qǐngwèn) = kechirasiz, so'rasam:\n• 请问，洗手间在哪儿？\n  — Kechirasiz, hojatxona qayerda?\n• 请问，这个多少钱？\n  — Uzr, bu qancha?\n\n📌 3) 请 + Ism + Fe'l (birovni taklif qilish):\n• 我请你吃饭。— Men sizni ovqatga taklif qilaman.\n• 请李老师来。— Li o'qituvchini chaqiring.\n\n⚠️ 请 vs 麻烦 (máfan):\n• 请 — iltimos (umumiy, xushmuomalik)\n• 麻烦 — bezovta qilish uchun uzr (rasmiyroq)\n\n📌 ASOSIY IBORALAR:\n• 请坐 — marhamat o'tiring\n• 请进 — marhamat kiring\n• 请稍等 — biroz kuting",
    examples: [
      { zh: "请给我一杯茶！",           py: "Qǐng gěi wǒ yī bēi chá!",      uz: "Iltimos, menga bir piyola choy bering!" },
      { zh: "请坐，先生！",             py: "Qǐng zuò, xiānsheng!",           uz: "Marhamat o'tiring, janob!" },
      { zh: "请问，服务员在哪儿？",     py: "Qǐngwèn, fúwùyuán zài nǎr?",   uz: "Kechirasiz, xizmatchi qayerda?" },
      { zh: "我请你吃早饭！",           py: "Wǒ qǐng nǐ chī zǎofàn!",       uz: "Men sizni nonushtaga taklif qilaman!" },
    ]
  },
  {
    id: 89, lesson: 13,
    title: "2. 给 (gěi) — Bermoq va ...ga yo'naltirish",
    rule: "给 + Kishi + Narsa  →  ...ga ... bermoq  |  给我 = menga",
    explanation: "给 (gěi) = bermoq — ikki asosiy vazifa:\n\n📌 1) FE'L sifatida = bermoq:\n• 给我一杯茶。— Menga bir piyola choy bering.\n• 他给了我药。— U menga dori berdi.\n• 请给我面包。— Iltimos, menga non bering.\n\n📌 FORMULA: 给 + Kishi + Narsa\n• 给我 + narsa = menga ... bering\n• 给他 + narsa = unga ... bering\n\n📌 2) PREDLOG sifatida = ...ga, ...uchun:\n• 给他打电话。— Unga qo'ng'iroq qil.\n• 我给你买了东西。— Men siz uchun narsa sotib oldim.\n• 请给我们倒水。— Iltimos, bizga suv quying.\n\n⚠️ TARTIB:\n给 + KISHI + FE'L (predlog sifatida):\n✅ 给他打电话。(Unga qo'ng'iroq qil.)\n❌ 打电话给他。(noto'g'ri tartib — og'zaki mumkin)\n\n📌 给 + 了 = berdi (o'tgan):\n• 服务员给了我们茶。— Xizmatchi bizga choy berdi.",
    examples: [
      { zh: "请给我一杯茶。",           py: "Qǐng gěi wǒ yī bēi chá.",       uz: "Iltimos, menga bir piyola choy bering." },
      { zh: "给他打电话吧。",           py: "Gěi tā dǎ diànhuà ba.",          uz: "Unga qo'ng'iroq qiling." },
      { zh: "服务员给了我们面包。",     py: "Fúwùyuán gěi le wǒmen miànbāo.", uz: "Xizmatchi bizga non berdi." },
      { zh: "我给你买了鸡蛋。",         py: "Wǒ gěi nǐ mǎi le jīdàn.",      uz: "Men siz uchun tuxum sotib oldim." },
    ]
  },
  {
    id: 90, lesson: 13,
    title: "3. 可以 (kěyǐ) — Mumkin, Ruxsat (能 bilan farqi)",
    rule: "可以 + Fe'l  →  mumkin, ruxsat bor  |  不可以 = mumkin emas",
    explanation: "可以 (kěyǐ) = mumkin, ruxsat — ijozat so'rash va berish.\n\n📌 QANDAY ISHLATILADI:\n• 可以坐这儿吗？— Bu yerga o'tirsam bo'ladimi?\n• 可以，请坐！— Bo'ladi, marhamat!\n• 不可以！— Bo'lmaydi! Mumkin emas!\n• 这里可以喝茶吗？— Bu yerda choy ichsa bo'ladimi?\n\n📌 可以 vs 能 (néng) CHUQUR FARQI:\n\n能 (néng) — qobiliyat/imkoniyat:\n• 我今天不能来。— Bugun kela olmayman. (imkoniyat yo'q)\n• 他能说中文。— U xitoy tilida gapira oladi. (qobiliyat)\n\n可以 (kěyǐ) — ruxsat/ijozat:\n• 我可以坐这儿吗？— Bu yerga o'tirsam bo'ladimi? (ruxsat)\n• 这里不可以抽烟。— Bu yerda chekish mumkin emas.\n\n⚠️ Ruxsat so'raganda 可以 yoki 能 ham ishlatiladi:\n• 我能坐这儿吗？ = 我可以坐这儿吗？\nIkkalasi to'g'ri — lekin 可以 ko'proq ijtimoiy ruxsat.",
    examples: [
      { zh: "可以给我一杯茶吗？",       py: "Kěyǐ gěi wǒ yī bēi chá ma?",   uz: "Menga bir piyola choy berib bo'ladimi?" },
      { zh: "可以，没问题！",           py: "Kěyǐ, méi wèntí!",              uz: "Bo'ladi, muammo yo'q!" },
      { zh: "这里不可以打电话。",       py: "Zhèlǐ bù kěyǐ dǎ diànhuà.",    uz: "Bu yerda telefonda gapirish mumkin emas." },
      { zh: "我可以坐这儿吗？",         py: "Wǒ kěyǐ zuò zhèr ma?",          uz: "Bu yerga o'tirsam bo'ladimi?" },
    ]
  },
  {
    id: 91, lesson: 13,
    title: "4. 一下 (yīxià) — Biroz, Bir lahza (fe'lni yumshatish)",
    rule: "Fe'l + 一下  →  ...bir oz qiling, ...bir kichik qiling (yumshoq so'rash)",
    explanation: "一下 (yīxià) = biroz, bir lahza — fe'lni yumshatadi, so'rovni muloyim qiladi.\n\n📌 ASOSIY VAZIFA:\nFe'l + 一下 = yumshoq so'rash, buyruqni muloyimlashtirish\n\n📌 MISOLLAR:\n• 等一下！— Bir lahza kuting!\n• 请给我看一下。— Iltimos, bir ko'rib bering.\n• 我问一下。— Bir so'rasam.\n• 打电话一下。— Bir qo'ng'iroq qiling.\n\n📌 NIMA UCHUN KERAK:\n• 等！(kut!) — qo'pol\n• 等一下！(bir lahza kuting!) — muloyim ✅\n\n📌 一下 TURLARI:\n• 一下 = bir lahza (vaqt)\n• 一会儿 (yīhuìr) = biroz vaqt (ko'proq)\n• Farq: 等一下 (bir lahza) vs 等一会儿 (biroz)\n\n⚠️ Fe'l ikki marta ham ishlatiladi:\n• 看看 = 看一下 (bir oz qarang)\n• 问问 = 问一下 (bir so'rang)\n• 坐坐 = 坐一下 (bir oz o'tiring)",
    examples: [
      { zh: "等一下，我来了！",         py: "Děng yīxià, wǒ lái le!",         uz: "Bir lahza kuting, keldim!" },
      { zh: "请给我看一下菜单。",       py: "Qǐng gěi wǒ kàn yīxià càidān.", uz: "Iltimos, menga menyuni bir ko'rsating." },
      { zh: "我问一下，可以坐这儿吗？", py: "Wǒ wèn yīxià, kěyǐ zuò zhèr ma?", uz: "Bir so'rasam, bu yerga o'tirsam bo'ladimi?" },
      { zh: "服务员，来一下！",         py: "Fúwùyuán, lái yīxià!",           uz: "Xizmatchi, bir keling!" },
    ]
  },
  {
    id: 92, lesson: 13,
    title: "5. 先生 / 女士 — Janob / Xonim (Murojaat shakllari)",
    rule: "先生 (xiānsheng) = janob  |  女士 (nǚshì) = xonim  |  服务员 = xizmatchi",
    explanation: "Murojaat shakllari — xitoy tilida kimga qanday murojaat qilish:\n\n📌 RASMIY MUROJAATLAR:\n• 先生 (xiānsheng) = janob (erkak)\n• 女士 (nǚshì) = xonim (rasmiy, hurmatli)\n• 小姐 (xiǎojiě) = xonim (yoshroq, og'zaki)\n\n📌 XIZMAT KO'RSATUVCHILARGA:\n• 服务员 (fúwùyuán) = xizmatchi (restoran, do'kon)\n  → Rasmiy murojaat: 服务员！\n  → So'nggi yillarda: 你好！yoki 请问！ham ishlatiladi\n• 售货员 (shòuhuòyuán) = sotuvchi (do'konda)\n\n📌 GAP ICHIDA:\n• 先生，请坐！— Janob, marhamat o'tiring!\n• 女士，可以帮你吗？— Xonim, sizga yordam beraymi?\n• 服务员，请给我一杯茶！— Xizmatchi, iltimos bir piyola choy!\n\n📌 YANA:\n• 老师 — o'qituvchi (murojaat)\n• 医生 — shifokor (murojaat)\n• 司机 (sījī) — haydovchi",
    examples: [
      { zh: "先生，请坐！",             py: "Xiānsheng, qǐng zuò!",           uz: "Janob, marhamat o'tiring!" },
      { zh: "女士，您好！",             py: "Nǚshì, nín hǎo!",                uz: "Xonim, salom!" },
      { zh: "服务员！请给我一杯茶！",   py: "Fúwùyuán! Qǐng gěi wǒ yī bēi chá!", uz: "Xizmatchi! Iltimos bir piyola choy!" },
      { zh: "请问，先生，你叫什么？",   py: "Qǐngwèn, xiānsheng, nǐ jiào shénme?", uz: "Kechirasiz, janob, ismingiz nima?" },
    ]
  },
  {
    id: 93, lesson: 13,
    title: "6. 要 (yào) — Restoran va Do'konda Buyurtma Berish",
    rule: "我要 + Narsa  →  Men ... xohlayman / ... olayman (buyurtma)",
    explanation: "要 (yào) restoran va do'konda — buyurtma berish uchun:\n\n📌 BUYURTMA BERISH:\n• 我要一杯茶。— Menga bir piyola choy. (buyurtma)\n• 我要这个。— Mana buni olayman.\n• 我要面包和鸡蛋。— Non va tuxum olayman.\n• 你要什么？— Siz nima olasiz/xohlaysiz?\n\n📌 RESTORANDA:\n• 服务员：你要什么？\n  — Xizmatchi: Nima oласиз?\n• 客人：我要早饭。\n  — Mehmon: Men nonushta olaман.\n• 你要喝什么？— Nima ichmoqchi?\n• 我要一杯茶，一半面包。\n  — Bir piyola choy, yarim non.\n\n📌 一半 (yībàn) = yarmi:\n• 一半面包 = yarim non\n• 一半杯茶 = yarim piyola choy\n• 我要一半。— Men yarmini olaман.\n\n⚠️ 要 (buyurtma) vs 想 (xohish):\n• 我想要一杯茶。— Bir piyola choy istayman. (muloyim)\n• 我要一杯茶。— Bir piyola choy (to'g'ridan-to'g'ri, oddiy)",
    examples: [
      { zh: "我要一杯茶和面包。",       py: "Wǒ yào yī bēi chá hé miànbāo.", uz: "Menga bir piyola choy va non." },
      { zh: "你要什么早饭？",           py: "Nǐ yào shénme zǎofàn?",          uz: "Siz qanday nonushta oласиз?" },
      { zh: "我要鸡蛋，一半就行。",     py: "Wǒ yào jīdàn, yībàn jiù xíng.", uz: "Tuxum olaман, yarimta bo'lsa kifoya." },
      { zh: "服务员，我要这个！",       py: "Fúwùyuán, wǒ yào zhège!",       uz: "Xizmatchi, mana buni olaман!" },
    ]
  },
  {
    id: 94, lesson: 13,
    title: "7. 打电话 va 没问题 — Telefon va Muammo yo'q",
    rule: "打电话 = qo'ng'iroq qilmoq  |  没问题 = muammo yo'q, bo'ladi",
    explanation: "Ko'p ishlatiladigan iboralar:\n\n📌 打电话 (dǎ diànhuà) = qo'ng'iroq qilmoq:\n• 给他打电话。— Unga qo'ng'iroq qiling.\n• 我打电话给你。— Senga qo'ng'iroq qilaman.\n• 可以打电话吗？— Qo'ng'iroq qilsam bo'ladimi?\n• 打 + 电话 = qilmoq + telefon (so'zma-so'z)\n\n📌 没问题 (méi wèntí) = muammo yo'q, bo'ladi:\n• 可以给我茶吗？— 没问题！\n  — Choy berib bo'ladimi? — Albatta!\n• 没问题，我来帮你。— Muammo yo'q, yordam beraman.\n\n📌 问题 (wèntí) = savol / muammo:\n• 有问题吗？— Savolingiz bormi? / Muammo bormi?\n• 没有问题。— Savol/muammo yo'q.\n• 这是个问题。— Bu muammo.\n\n📌 卖 (mài) = sotmoq (12-darsda 买=sotib olmoq):\n• 这儿卖茶吗？— Bu yerda choy sotiladimi?\n• 他们卖面包。— Ular non sotadi.\n⚠️ 买 (mǎi) = sotib olmoq ↔ 卖 (mài) = sotmoq",
    examples: [
      { zh: "可以给他打电话吗？",       py: "Kěyǐ gěi tā dǎ diànhuà ma?",   uz: "Unga qo'ng'iroq qilsam bo'ladimi?" },
      { zh: "没问题，我来帮你！",       py: "Méi wèntí, wǒ lái bāng nǐ!",   uz: "Muammo yo'q, yordam beraman!" },
      { zh: "这儿卖早饭吗？",           py: "Zhèr mài zǎofàn ma?",           uz: "Bu yerda nonushta sotiladimi?" },
      { zh: "有问题，请打电话。",       py: "Yǒu wèntí, qǐng dǎ diànhuà.",  uz: "Muammo bo'lsa, qo'ng'iroq qiling." },
    ]
  },

  // ── 14-DARS: 我看了一个电影 — GRAMMATIKALAR ──
  {
    id: 95, lesson: 14,
    title: "1. 了 (le) — O'tgan harakat (chuqur): Ko'rish, eshitish, yozish",
    rule: "Fe'l + 了  →  ... qildim  |  Fe'l + 了 + Miqdor  →  ... nechta qildim",
    explanation: "了 (le) — o'tgan harakat, 12-darsdan davom. Bu darsda yangi qo'llanilish:\n\n📌 FE'L + 了 + MIQDOR:\n• 我看了一个电影。— Men bir kino ko'rdim.\n• 我写了三个汉字。— Men uchta xitoy harfi yozdim.\n• 我听了两首歌。— Men ikki qo'shiq tingladim.\n\n📌 FORMULA: Ega + Fe'l + 了 + Son + Birlik + Narsa\n• 我看了一个电影。(Men bir kino ko'rdim.)\n• 他写了五个汉字。(U beshta harf yozdi.)\n\n📌 INKOR: 没 + Fe'l (了 tushadi!)\n• 我没看电影。(Kino ko'rmadim.)\n• 他没写汉字。(Harf yozmadi.)\n\n📌 SAVOL: Fe'l + 了 + ... + 吗?\n• 你看了电影吗？(Kinoni ko'rdingmi?)\n• 你写了汉字了吗？(Harf yozdingmi?)\n\n⚠️ Muhim: 了 ga savol: 了没有? = 了吗?\n• 你看了没有？ = 你看了吗？",
    examples: [
      { zh: "我看了一个电影。",         py: "Wǒ kàn le yī gè diànyǐng.",    uz: "Men bir kino ko'rdim." },
      { zh: "他写了五个汉字。",         py: "Tā xiě le wǔ gè Hànzì.",       uz: "U beshta xitoy harfi yozdi." },
      { zh: "我听了两首歌。",           py: "Wǒ tīng le liǎng shǒu gē.",     uz: "Men ikki qo'shiq tingladim." },
      { zh: "你写了汉字吗？没写。",     py: "Nǐ xiě le Hànzì ma? Méi xiě.", uz: "Harf yozdingmi? Yozmadim." },
    ]
  },
  {
    id: 96, lesson: 14,
    title: "2. 都 (dōu) — Hammasi, Barchasi",
    rule: "Ega (ko'plik) + 都 + Fe'l/Sifat  →  hammasi ...",
    explanation: "都 (dōu) = hammasi, barchasi — ko'plikni umumlashtiradi.\n\n📌 JOYLASHUVI:\n都 doim Fe'l/Sifatdan OLDIN, Egadan KEYIN:\n✅ 他们都是学生。(Ular hammasi o'quvchi.)\n✅ 我们都喜欢看电影。(Biz hammamiz kino ko'rishni sevamiz.)\n❌ 都他们是学生。(NOTO'G'RI)\n\n📌 MISOLLAR:\n• 他们都是中学生。— Ular hammasi o'rta maktab o'quvchisi.\n• 这些汉字都很难。— Bu harflar hammasi juda qiyin.\n• 有些汉字都写了。— Ba'zi harflar hammasi yozildi.\n\n📌 都 + 不/没 = hech biri ... emas:\n• 他们都不喜欢。— Ularning hech biri yaxshi ko'rmaydi.\n• 这些书我都没看。— Bu kitoblarning hech birini ko'rmadim.\n\n⚠️ Tartib: 都 HECH QACHON 不/没 oldida emas:\n✅ 都不 (hammasi... emas)\n❌ 不都 (= hammasi emas, faqat ba'zilari — boshqa ma'no!)",
    examples: [
      { zh: "他们都是学生。",           py: "Tāmen dōu shì xuéshēng.",       uz: "Ular hammasi o'quvchi." },
      { zh: "这些汉字都很难写。",       py: "Zhèxiē Hànzì dōu hěn nán xiě.", uz: "Bu harflar hammasi yozish qiyin." },
      { zh: "我们都看了那个电影。",     py: "Wǒmen dōu kàn le nàge diànyǐng.", uz: "Biz hammamiz u kinoni ko'rdik." },
      { zh: "他们都不喜欢写汉字。",     py: "Tāmen dōu bù xǐhuan xiě Hànzì.", uz: "Ularning hech biri harf yozishni yaxshi ko'rmaydi." },
    ]
  },
  {
    id: 97, lesson: 14,
    title: "3. 有些 va 有的 — Ba'zilari (farqni chuqur o'rganish)",
    rule: "有些 = ba'zilari (miqdor)  |  有的...有的... = ba'zilari...ba'zilari...(kontrast)",
    explanation: "有些 va 有的 — ikkalasi 'ba'zi' ma'nosi, lekin farq bor:\n\n📌 有些 (yǒuxiē) = ba'zilari, bir qismi:\n• Miqdorni ifodalaydi (hammasi emas, bir qismi)\n• 有些学生喜欢写汉字。— Ba'zi o'quvchilar harf yozishni sevadi.\n• 有些汉字很简单。— Ba'zi xitoy harflari juda oddiy.\n\n📌 有的...有的... = ba'zilari...ba'zilari...:\n• Ikki qarama-qarshi guruhni ko'rsatadi (kontrast!)\n• 有的喜欢汉字，有的不喜欢。\n  — Ba'zilari harflarni yaxshi ko'radi, ba'zilari yo'q.\n• 有的学生写汉语，有的写英语。\n  — Ba'zi o'quvchilar xitoycha yozadi, ba'zilari inglizcha.\n\n📌 FARQ XOTIRA QOIDASI:\n• 有些 = miqdor (bir qismi)\n• 有的...有的... = kontrast (bir qism boshqacha)\n\n📌 哪些 (nǎxiē) = qaysilar? (ko'plik savol):\n• 哪些汉字你会写？— Qaysi harflarni yoza olasiz?\n• 你喜欢哪些电影？— Qaysi kinolarni yaxshi ko'rasiz?",
    examples: [
      { zh: "有些汉字很难写。",         py: "Yǒuxiē Hànzì hěn nán xiě.",     uz: "Ba'zi xitoy harflari yozish juda qiyin." },
      { zh: "有的喜欢，有的不喜欢。",   py: "Yǒude xǐhuan, yǒude bù xǐhuan.", uz: "Ba'zilari yaxshi ko'radi, ba'zilari yo'q." },
      { zh: "有些同学看了电影。",       py: "Yǒuxiē tóngxué kàn le diànyǐng.", uz: "Ba'zi sinfdoshlar kino ko'rdi." },
      { zh: "哪些汉字你会写？",         py: "Nǎxiē Hànzì nǐ huì xiě?",       uz: "Qaysi harflarni yoza olasiz?" },
    ]
  },
  {
    id: 98, lesson: 14,
    title: "4. 汉语 va 汉字 — Xitoy tili va Xitoy harflari farqi",
    rule: "汉语 (Hànyǔ) = xitoy tili (og'zaki)  |  汉字 (Hànzì) = xitoy harflari (yozma)",
    explanation: "Xitoy tili bilan bog'liq muhim farqlar:\n\n📌 汉语 (Hànyǔ) = xitoy tili:\n• 汉 = xitoy + 语 = til/nutq\n• Og'zaki va umuman xitoy tiliga nisbatan\n• 我在学汉语。— Men xitoy tilini o'rganmoqdaman.\n• 你的汉语很好！— Sizning xitoychangiz yaxshi!\n\n📌 中文 (Zhōngwén) = xitoy tili (ham og'zaki, ham yozma):\n• 中 = Xitoy + 文 = til/yozuv\n• 汉语 va 中文 ko'pincha bir xil ma'noda ishlatiladi\n\n📌 汉字 (Hànzì) = xitoy harflari:\n• 汉 = xitoy + 字 = harf/belgi\n• Faqat yozma xitoy harflariga nisbatan\n• 汉字很难写。— Xitoy harflari yozish qiyin.\n• 你会写几个汉字？— Nechta harf yoza olasiz?\n\n📌 MAKTAB TIZIMI (bu darsda):\n• 小学 (xiǎoxué) = boshlang'ich maktab (1-6 sinf)\n• 中学 (zhōngxué) = o'rta maktab (7-12 sinf)\n• 大学 (dàxué) = universitet\n• 上学 (shàngxué) = maktabga bormoq",
    examples: [
      { zh: "我在学汉语，也在写汉字。", py: "Wǒ zài xué Hànyǔ, yě zài xiě Hànzì.", uz: "Men xitoy tilini o'rganmoqdaman, xitoy harflarini ham yozyapman." },
      { zh: "汉字很难，汉语也不容易。", py: "Hànzì hěn nán, Hànyǔ yě bù róngyì.", uz: "Xitoy harflari qiyin, xitoy tili ham oson emas." },
      { zh: "小学生也在学写汉字。",     py: "Xiǎoxuéshēng yě zài xué xiě Hànzì.", uz: "Boshlang'ich o'quvchilar ham harf yozishni o'rganmoqda." },
      { zh: "你喜欢汉语还是汉字？",     py: "Nǐ xǐhuan Hànyǔ háishi Hànzì?",  uz: "Siz xitoy tilini yoqtirasizmi yoki harflarni?" },
    ]
  },
  {
    id: 99, lesson: 14,
    title: "5. 他们 / 她们 / 它们 — Ular (ko'plik olmoshlar tizimi)",
    rule: "他们 = ular (erkak/aralash)  |  她们 = ular (ayol)  |  它们 = ular (narsa/hayvon)",
    explanation: "Ko'plik olmoshlari — kim haqida gapirish:\n\n📌 TO'LIQ TIZIM:\n• 我们 (wǒmen) = biz\n• 你们 (nǐmen) = siz (ko'plik)\n• 他们 (tāmen) = ular (erkaklar yoki aralash guruh)\n• 她们 (tāmen) = ular (faqat ayollar)\n• 它们 (tāmen) = ular (narsalar, hayvonlar)\n\n📌 TALAFFUZ:\nHammasi bir xil: tāmen — lekin yozuvda farq!\n• 他 (erkak) → 他们\n• 她 (ayol) → 她们\n• 它 (narsa) → 它们\n\n📌 AMALDA:\n• Aralash guruhda 他们 ishlatiladi\n• 她们 faqat to'liq ayollar guruhida\n• Og'zaki nutqda farq qilinmaydi (talaffuz bir xil)\n\n📌 大家 (dàjiā) = hammasi/hamma (yana bir variant):\n• 大家好！— Hammaga salom!\n• 大家都来了。— Hamma keldi.",
    examples: [
      { zh: "他们都是中学生。",         py: "Tāmen dōu shì zhōngxuéshēng.",  uz: "Ular hammasi o'rta maktab o'quvchisi." },
      { zh: "她们都在学汉字。",         py: "Tāmen dōu zài xué Hànzì.",      uz: "Ular (ayollar) hammasi harf o'rganmoqda." },
      { zh: "那些猫，它们都很可爱。",   py: "Nàxiē māo, tāmen dōu hěn kě'ài.", uz: "U mushuklar, ular hammasi juda sochiq." },
      { zh: "大家都看了那个电影。",     py: "Dàjiā dōu kàn le nàge diànyǐng.", uz: "Hamma u kinoni ko'rdi." },
    ]
  },
  {
    id: 100, lesson: 14,
    title: "6. 有些/有的 bilan 都 — Birgalikda ishlatish",
    rule: "有些... + 都  →  ba'zi...lar hammasi  |  有的...有的... = kontrast",
    explanation: "有些, 有的 va 都 birgalikda:\n\n📌 有些 + 都:\n• 有些汉字都很难。— Ba'zi harflar hammasi qiyin.\n• 有些学生都来了。— Ba'zi o'quvchilar hammasi keldi.\n\n📌 有的...有的... PATTERN:\n• 有的学中学，有的学小学。\n  — Ba'zilari o'rta maktabda o'qiydi, ba'zilari boshlang'ichda.\n• 有的喜欢听汉语，有的喜欢写汉字。\n  — Ba'zilari xitoy tilini tinglashni, ba'zilari harflarini yozishni sevadi.\n\n📌 开 (kāi) — ko'p ma'noli fe'l:\n• 开车 = mashina haydamoq\n• 开门 = eshikni ochmoq\n• 火车开了 = poyezd jo'nadi\n• 开始 (kāishǐ) = boshlamoq\n\n📌 中午 (zhōngwǔ) — tush vaqti:\n• 中午十二点 = tush vaqti soat 12\n• 中午吃饭 = tushlik qilmoq\n• 中午 avval o'rganilgan kun qismlari: 早上→上午→中午→下午→晚上",
    examples: [
      { zh: "有的同学上中学，有的上小学。", py: "Yǒude tóngxué shàng zhōngxué, yǒude shàng xiǎoxué.", uz: "Ba'zi sinfdoshlar o'rta maktabda, ba'zilari boshlang'ichda." },
      { zh: "中午大家都在看电影。",       py: "Zhōngwǔ dàjiā dōu zài kàn diànyǐng.", uz: "Tush vaqti hamma kino ko'rmoqda." },
      { zh: "火车几点开？",               py: "Huǒchē jǐ diǎn kāi?",            uz: "Poyezd necha da jo'naydi?" },
      { zh: "有些汉字，它们都很有意思！", py: "Yǒuxiē Hànzì, tāmen dōu hěn yǒu yìsi!", uz: "Ba'zi xitoy harflari, ular hammasi juda qiziqarli!" },
    ]
  },
  {
    id: 101, lesson: 14,
    title: "7. 写 / 听 — Yozmoq va Eshitmoq (o'qish ko'nikmalari)",
    rule: "写 (xiě) = yozmoq  |  听 (tīng) = eshitmoq/tinglаmoq  |  了 bilan o'tgan",
    explanation: "O'qish ko'nikmalari to'liq tizim:\n\n📌 TO'RT KO'NIKMA:\n• 听 (tīng) = eshitmoq, tinglаmoq\n• 说 (shuō) = gapirmoq\n• 读 (dú) = o'qimoq (ovoz chiqarib)\n• 写 (xiě) = yozmoq\n\n📌 写 BILAN BIRIKMALAR:\n• 写字 = harf/so'z yozmoq\n• 写汉字 = xitoy harfi yozmoq\n• 写作业 = uy ishini yozmoq\n• 写信 (xiě xìn) = xat yozmoq\n\n📌 听 BILAN BIRIKMALAR:\n• 听音乐 = musiqa tinglаmoq\n• 听课 = dars tinglаmoq\n• 听说 (tīngshuō) = eshitishimcha\n• 好听 = eshitishga yoqimli\n\n📌 了 bilan o'tgan:\n• 我写了五个汉字。(5 ta harf yozdim.)\n• 他听了很多音乐。(U ko'p musiqa tingladi.)\n• 你写了没有？(Yozdingmi?)",
    examples: [
      { zh: "我写了三个汉字。",           py: "Wǒ xiě le sān gè Hànzì.",       uz: "Men uchta xitoy harfi yozdim." },
      { zh: "他听了很多汉语歌。",         py: "Tā tīng le hěn duō Hànyǔ gē.", uz: "U ko'p xitoycha qo'shiq tingladi." },
      { zh: "你写了汉字没有？",           py: "Nǐ xiě le Hànzì méiyǒu?",      uz: "Harf yozdingmi?" },
      { zh: "听说明年他要去中国。",       py: "Tīngshuō míngnián tā yào qù Zhōngguó.", uz: "Eshitishimcha, u kelgusi yil Xitoyga bormoqchi." },
    ]
  },

  // ── 15-DARS: 大兴机场见 — GRAMMATIKALAR ──
  {
    id: 102, lesson: 15,
    title: "1. 爱 (ài) — Sevmoq (喜欢 bilan chuqur farq)",
    rule: "爱 + Ot/Fe'l  →  chuqur sevgi  |  喜欢 = yaxshi ko'rmoq (umumiy)",
    explanation: "爱 va 喜欢 — ikkalasi 'sevmoq', lekin his kuchi farq qiladi:\n\n📌 爱 (ài) = chuqur sevgi, muhabbat:\n• Oila, yaqin kishilar, vatan uchun\n• 我爱我的家人。— Oilamni sevaman.\n• 我爱中文！— Xitoy tilini sevaman! (kuchli his)\n• 爱情 (àiqíng) = sevgi, muhabbat\n\n📌 喜欢 (xǐhuan) = yaxshi ko'rmoq (umumiy):\n• Narsalar, faoliyatlar, odamlar uchun\n• 我喜欢吃苹果。— Olma yeyishni yaxshi ko'raman.\n• 我喜欢他。— Uni yaxshi ko'raman.\n\n📌 FARQ QOIDASI:\n• 爱 — chuqur, emotsional, doimiy\n• 喜欢 — umumiy, o'zgaruvchan\n• 我爱你。(Seni sevaman.) — romantik, oila\n• 我喜欢你。(Seni yaxshi ko'raman.) — do'stlik, umumiy\n\n⚠️ Amalda:\n爱中国 (Vatanni sevmoq)\n爱妈妈 (Onani sevmoq)\n爱汉语 (Xitoy tilini juda sevmoq)",
    examples: [
      { zh: "我爱我的家人！",             py: "Wǒ ài wǒ de jiārén!",           uz: "Men oilamni sevaman!" },
      { zh: "她很爱她的男朋友。",         py: "Tā hěn ài tā de nánpéngyou.",   uz: "U sevgilisini juda sevadi." },
      { zh: "我爱中文，也喜欢写汉字。",   py: "Wǒ ài Zhōngwén, yě xǐhuan xiě Hànzì.", uz: "Men xitoy tilini sevaman, harf yozishni ham yaxshi ko'raman." },
      { zh: "你爱哪个城市？",             py: "Nǐ ài nǎge chéngshì?",          uz: "Qaysi shaharni sevasan?" },
    ]
  },
  {
    id: 103, lesson: 15,
    title: "2. 去年 — O'tgan yil va Yil vaqt tizimi",
    rule: "去年 = o'tgan yil  |  今年 = bu yil  |  明年 = kelgusi yil",
    explanation: "Yil ko'rsatuvchi so'zlar tizimi:\n\n📌 YIL TIZIMI:\n• 去年 (qùnián) = o'tgan yil\n• 今年 (jīnnián) = bu yil\n• 明年 (míngnián) = kelgusi yil\n• 前年 (qiánnián) = bundan ikki yil oldin\n• 后年 (hòunián) = ikki yildan keyin\n\n📌 ESLATMA — Kun tizimi bilan solishtiring:\n• 前天 — o'tgan kuni\n• 昨天 — kecha\n• 今天 — bugun\n• 明天 — ertaga\n• 后天 — indinga\n\n📌 SON + 年:\n• 三年 (sān nián) = uch yil\n• 多少年了？= Necha yil bo'ldi?\n• 他在中国住了三年了。= U Xitoyda uch yil yashadi.\n\n📌 GAP TUZILISHIDA:\nYil vaqt so'zi Ega oldida yoki keyin:\n✅ 去年我去了西安。\n✅ 我去年去了西安。",
    examples: [
      { zh: "去年我去了西安，很好玩儿！",     py: "Qùnián wǒ qù le Xī'ān, hěn hǎowánr!", uz: "O'tgan yil Si'anga bordim, juda qiziqarli edi!" },
      { zh: "今年我要去北京。",               py: "Jīnnián wǒ yào qù Běijīng.",    uz: "Bu yil Pekinга bormoqchiman." },
      { zh: "他在北京住了三年了。",           py: "Tā zài Běijīng zhù le sān nián le.", uz: "U Pekinda uch yil yashadi." },
      { zh: "明年我们一起去中国吧！",         py: "Míngnián wǒmen yīqǐ qù Zhōngguó ba!", uz: "Kelgusi yil birga Xitoyga boramiz!" },
    ]
  },
  {
    id: 104, lesson: 15,
    title: "3. 了...了 — Davomiy holat (Qancha vaqtdan beri)",
    rule: "Fe'l + 了 + Vaqt + 了  →  ...dan beri ...qilmoqda",
    explanation: "Ikki 了 — davomiy holat ifodalash:\n\n📌 FORMULA:\nEga + Fe'l + 了 + Vaqt miqdori + 了\n\n• 他住了三年了。— U uch yildan beri (u yerde) yashayapti.\n• 我等了两个小时了。— Men ikki soatdan beri kutmoqdaman.\n• 她在北京住了五年了。— U Pekinda besh yildan beri yashayapti.\n\n📌 BIRINCHI 了 = harakat boshlanganligi\n📌 IKKINCHI 了 = holat hali davom etmoqda\n\n📌 FARQ:\n• 他住了三年。(Uch yil yashadi — tugadi.)\n• 他住了三年了。(Uch yildan beri yashayapti — hali davom etmoqda.)\n\n📌 SAVOL:\n• 你住了几年了？— Necha yildan beri yashayapsiz?\n• 你等了多长时间了？— Qancha vaqtdan beri kutmoqdasiz?\n\n📌 小时 (xiǎoshí) = soat (davomiylik):\n• 三个小时 = uch soat\n• 飞机要三个小时。= Samolyot uch soat davom etadi.",
    examples: [
      { zh: "她在北京住了五年了。",         py: "Tā zài Běijīng zhù le wǔ nián le.", uz: "U Pekinda besh yildan beri yashayapti." },
      { zh: "我等了两个小时了！",           py: "Wǒ děng le liǎng gè xiǎoshí le!", uz: "Men ikki soatdan beri kutmoqdaman!" },
      { zh: "他学汉语学了三年了。",         py: "Tā xué Hànyǔ xué le sān nián le.", uz: "U uch yildan beri xitoy tilini o'rganmoqda." },
      { zh: "你住了几年了？",               py: "Nǐ zhù le jǐ nián le?",          uz: "Necha yildan beri yashayapsiz?" },
    ]
  },
  {
    id: 105, lesson: 15,
    title: "4. 住 (zhù) — Yashаmoq va 接 (jiē) — Kutib olmoq",
    rule: "住 + Joy  →  ...da yashаmoq  |  接 + Kishi  →  ...ni kutib olmoq",
    explanation: "Ikki muhim fe'l:\n\n📌 住 (zhù) = yashаmoq, turmoq, istiqomat qilmoq:\n• 住 + 在 + Joy:\n  → 她住在北京。— U Pekinda yashaydi.\n  → 你住在哪里？— Siz qayerda yashaysiz?\n• 住 + Joy (在 tushirilib):\n  → 我住北京。— Men Pekinda yashаyman. (qisqaroq)\n• 住 + vaqt:\n  → 住了三年了。— Uch yildan beri yashamoqda.\n\n📌 接 (jiē) = kutib olmoq, qarshi olmoq:\n• 接 + Kishi:\n  → 我去机场接你。— Aeroportga seni kutib olishga boraman.\n  → 他来接我了！— U meni kutib olishga keldi!\n• 接 + 电话 = telefon ko'tarmoq (12-dars: 打电话)\n  → 我去接电话。— Telefonga javob beraman.\n\n📌 早 (zǎo) = erta:\n• 你来早了！— Sen erta kelding!\n• 要早点来。— Ertaroq kelish kerak.\n• 早点 (zǎodiǎn) = biroz ertaroq",
    examples: [
      { zh: "她住在北京，住了五年了。",     py: "Tā zhù zài Běijīng, zhù le wǔ nián le.", uz: "U Pekinda yashaydi, besh yildan beri." },
      { zh: "我去机场接你，要早点来！",     py: "Wǒ qù jīchǎng jiē nǐ, yào zǎo diǎn lái!", uz: "Aeroportga seni kutib olishga boraman, ertaroq kel!" },
      { zh: "他来接我了！",                 py: "Tā lái jiē wǒ le!",              uz: "U meni kutib olishga keldi!" },
      { zh: "你住在哪里？",                 py: "Nǐ zhù zài nǎlǐ?",               uz: "Siz qayerda yashaysiz?" },
    ]
  },
  {
    id: 106, lesson: 15,
    title: "5. 飞机/机场 — Samolyot va Aeroport",
    rule: "坐飞机 = samolyotda uchmoq  |  去机场 = aeroportga bormoq  |  飞机要几小时？",
    explanation: "Sayohat leksikasi:\n\n📌 ASOSIY SO'ZLAR:\n• 飞机 (fēijī) = samolyot\n• 机场 (jīchǎng) = aeroport\n  → 机 = mashina/mexanizm + 场 = joy\n• 大兴机场 (Dàxīng Jīchǎng) = Daxing aeroporti (Pekin)\n\n📌 TRANSPORT TIZIMI (qaytarish):\n• 坐飞机 — samolyotda bormoq\n• 坐火车 — poyezdda bormoq\n• 坐出租车 — taksida bormoq\n• 开车 — mashina haydamoq\n\n📌 SAVOL FORMULALARI:\n• 飞机要几个小时？— Samolyot necha soat davom etadi?\n• 机场在哪里？— Aeroport qayerda?\n• 飞机几点到？— Samolyot necha da yetib keladi?\n\n📌 哪个 (nǎge) = qaysi biri? (dona savol):\n• 哪个机场？— Qaysi aeroport?\n• 哪个城市？— Qaysi shahar?\n• 哪个飞机？— Qaysi samolyot?",
    examples: [
      { zh: "坐飞机去北京要三个小时。",     py: "Zuò fēijī qù Běijīng yào sān gè xiǎoshí.", uz: "Samolyotda Pekinга borish uch soat davom etadi." },
      { zh: "大兴机场见！",                 py: "Dàxīng Jīchǎng jiàn!",          uz: "Daxing aeroportida ko'rishamiz!" },
      { zh: "哪个机场？大兴还是首都？",     py: "Nǎge jīchǎng? Dàxīng háishi Shǒudū?", uz: "Qaysi aeroport? Daxingmi yoki Shodumi?" },
      { zh: "飞机几点到大兴机场？",         py: "Fēijī jǐ diǎn dào Dàxīng Jīchǎng?", uz: "Samolyot necha da Daxing aeroportiga yetib keladi?" },
    ]
  },
  {
    id: 107, lesson: 15,
    title: "6. 好玩儿 (hǎowánr) — Qiziqarli va Er-hua",
    rule: "好玩儿 = qiziqarli, mazali  |  儿 (er-hua) — shimoliy Xitoy talaffuz xususiyati",
    explanation: "好玩儿 va Er-hua (儿化) haqida:\n\n📌 好玩儿 (hǎowánr) = qiziqarli, ko'ngilxush:\n• 好 = yaxshi + 玩 = o'ynamoq/ko'ngilxushlik\n• 西安真好玩儿！— Si'an haqiqatan qiziqarli!\n• 这个地方好玩儿吗？— Bu joy qiziqarlimi?\n\n📌 ER-HUA (儿化) — Shimoliy Xitoy xususiyati:\n儿 qo'shilishi talaffuzni o'zgartiradi:\n• 玩儿 (wánr) = o'ynamoq/qiziqarli\n• 哪儿 (nǎr) = qayer (已学)\n• 这儿 (zhèr) = bu yer (已学)\n• 那儿 (nàr) = u yer (已学)\n• 一点儿 (yīdiǎnr) = biroz (已学)\n• 有点儿 (yǒudiǎnr) = biroz (已学)\n\n⚠️ Er-hua faqat og'zaki nutqda, yozuvda ixtiyoriy.\n\n📌 好 + Fe'l = yoqimli:\n• 好看 — ko'rishga yoqimli\n• 好吃 — yeyishga mazali\n• 好听 — eshitishga yoqimli\n• 好玩儿 — o'ynashga/borshga qiziqarli",
    examples: [
      { zh: "西安真好玩儿，我很喜欢！",     py: "Xī'ān zhēn hǎowánr, wǒ hěn xǐhuan!", uz: "Si'an haqiqatan qiziqarli, juda yoqdim!" },
      { zh: "那个地方好玩儿吗？",           py: "Nàge dìfang hǎowánr ma?",        uz: "U joy qiziqarlimi?" },
      { zh: "北京也很好玩儿！",             py: "Běijīng yě hěn hǎowánr!",        uz: "Pekin ham juda qiziqarli!" },
      { zh: "你去哪儿玩儿了？",             py: "Nǐ qù nǎr wánr le?",             uz: "Sen qayerga o'ynagani borging?" },
    ]
  },
  {
    id: 108, lesson: 15,
    title: "7. 那 (nà) — Unda, U holda (bog'lovchi)",
    rule: "那 = unda, bo'lmasa (xulosaga kirish)  |  那我去！= Unda men boraman!",
    explanation: "那 (nà) — ko'rsatish olmoshi sifatida bilgandik. Bu darsda yangi vazifa:\n\n📌 那 = UNDA, U HOLDA (xulosa/qaror):\n• Avvalgi gapdan kelib chiqadigan xulosa\n• 那我去机场接你！— Unda men aeroportga seni kutib olaman!\n• 那我们一起去吧！— Unda birga boramiz!\n• 那好！— Unda yaxshi! / Mayli!\n\n📌 那 vs 那个:\n• 那 (bog'lovchi) = unda, bo'lmasa\n• 那个 = u (ko'rsatish olmoshi)\n• 那我去。(Unda men boraman.) — bog'lovchi\n• 那个我要。(U narsani olaman.) — olmosh\n\n📌 KO'P ISHLATILADIGAN IBORALAR:\n• 那好！= Unda yaxshi! (kelishmoq)\n• 那不行！= Unda bo'lmaydi!\n• 那就这样吧！= Unda shunday qilaylik!\n• 那我先走了！= Unda men ketaman!",
    examples: [
      { zh: "那我去机场接你！",             py: "Nà wǒ qù jīchǎng jiē nǐ!",      uz: "Unda men aeroportga seni kutib olishga boraman!" },
      { zh: "那好，大兴机场见！",           py: "Nà hǎo, Dàxīng Jīchǎng jiàn!",  uz: "Unda mayli, Daxing aeroportida ko'rishamiz!" },
      { zh: "那我们几点出发？",             py: "Nà wǒmen jǐ diǎn chūfā?",        uz: "Unda biz necha da yo'lga chiqamiz?" },
      { zh: "那你早点来机场吧！",           py: "Nà nǐ zǎo diǎn lái jīchǎng ba!", uz: "Unda ertaroq aeroportga kel!" },
    ]
  },
];

// ============================================================
// 13-DARS: READING MA'LUMOTLARI — 请给我一杯茶
// ============================================================
const LESSON13_READING = {
  text: {
    title: "早饭在饭店",
    lines: [
      { zh: "王芳：先生，女士，早上好！请坐！",               py: "Wáng Fāng: Xiānsheng, nǚshì, zǎoshang hǎo! Qǐng zuò!",       uz: "Van Fang: Janob, xonim, xayrli tong! Marhamat o'tiring!" },
      { zh: "李文：谢谢！请给我一杯茶。",                     py: "Lǐ Wén: Xièxie! Qǐng gěi wǒ yī bēi chá.",                   uz: "Li Ven: Rahmat! Iltimos, menga bir piyola choy bering." },
      { zh: "服务员：可以。你要什么早饭？",                   py: "Fúwùyuán: Kěyǐ. Nǐ yào shénme zǎofàn?",                    uz: "Xizmatchi: Bo'ladi. Siz qanday nonushta olasiz?" },
      { zh: "李文：我要面包和鸡蛋，谢谢。",                   py: "Lǐ Wén: Wǒ yào miànbāo hé jīdàn, xièxie.",                  uz: "Li Ven: Non va tuxum olaман, rahmat." },
      { zh: "朋友：我要这个，再给我一杯热水，可以吗？",       py: "Péngyou: Wǒ yào zhège, zài gěi wǒ yī bēi rè shuǐ, kěyǐ ma?", uz: "Do'st: Mana buni olaман, yana menga bir piyola iliq suv bering, bo'ladimi?" },
      { zh: "服务员：没问题！还有什么问题吗？",               py: "Fúwùyuán: Méi wèntí! Hái yǒu shénme wèntí ma?",            uz: "Xizmatchi: Muammo yo'q! Yana biror narsangiz bormi?" },
      { zh: "李文：还可以打电话吗？这里可以吗？",             py: "Lǐ Wén: Hái kěyǐ dǎ diànhuà ma? Zhèlǐ kěyǐ ma?",          uz: "Li Ven: Yana telefonda gapirsa bo'ladimi? Bu yerda mumkinmi?" },
      { zh: "服务员：可以，没问题！请慢用！",                 py: "Fúwùyuán: Kěyǐ, méi wèntí! Qǐng màn yòng!",               uz: "Xizmatchi: Mumkin, muammo yo'q! Marhamat, sekin yeng!" },
    ]
  },
  questions: [
    { q: "Li Ven nima ichmoqchi?",               opts: ["热水", "茶", "牛奶", "果汁"],            ans: 1 },
    { q: "Li Ven qanday nonushta buyurtma qildi?", opts: ["鸡蛋和茶", "面包和鸡蛋", "米饭和鸡蛋", "面包和茶"], ans: 1 },
    { q: "Do'st yana nima so'radi?",              opts: ["茶", "面包", "热水", "牛奶"],            ans: 2 },
    { q: "Bu yerda telefonda gapirish mumkinmi?", opts: ["可以", "不可以", "有问题", "不知道"],    ans: 0 },
    { q: "Xizmatchi oxirida nima dedi?",          opts: ["再见", "谢谢", "请慢用", "没问题"],       ans: 2 },
  ],
  fillBlanks: [
    { sentence: "请___我一杯茶。",     answer: "给",    hint: "Bermoq" },
    { sentence: "你要什么___饭？",     answer: "早",    hint: "Nonushta" },
    { sentence: "没___题！",           answer: "问",    hint: "Muammo yo'q" },
    { sentence: "这里可以打___话吗？", answer: "电",    hint: "Telefon" },
    { sentence: "再给我一___热水。",   answer: "杯",    hint: "Piyola birlik" },
  ]
};

// ============================================================
// 13-DARS: LISTENING MA'LUMOTLARI
// ============================================================
const LESSON13_LISTENING = {
  dialogs: [
    {
      title: "Dialog 1: Restoranda buyurtma",
      lines: [
        { speaker: "服务员", zh: "先生，你好！请坐！你要什么？",           py: "Xiānsheng, nǐ hǎo! Qǐng zuò! Nǐ yào shénme?",    uz: "Janob, salom! Marhamat o'tiring! Nima olasiz?" },
        { speaker: "A",     zh: "请给我一杯茶和面包。",                   py: "Qǐng gěi wǒ yī bēi chá hé miànbāo.",             uz: "Iltimos, menga bir piyola choy va non bering." },
        { speaker: "服务员", zh: "可以！还要鸡蛋吗？",                     py: "Kěyǐ! Hái yào jīdàn ma?",                        uz: "Bo'ladi! Tuxum ham olasizmi?" },
        { speaker: "A",     zh: "要，一个就行。再给我一杯热水，可以吗？", py: "Yào, yī gè jiù xíng. Zài gěi wǒ yī bēi rè shuǐ, kěyǐ ma?", uz: "Ha, bitta bo'lsa kifoya. Yana bir piyola iliq suv bering, bo'ladimi?" },
        { speaker: "服务员", zh: "没问题！",                               py: "Méi wèntí!",                                       uz: "Muammo yo'q!" },
      ],
      questions: [
        { q: "A nima buyurtma qildi?",      opts: ["茶和米饭", "茶和面包", "咖啡和面包", "茶和饺子"], ans: 1 },
        { q: "A yana nima so'radi?",         opts: ["牛奶", "鸡蛋", "热水", "果汁"],                   ans: 2 },
      ]
    },
    {
      title: "Dialog 2: Ruxsat so'rash",
      lines: [
        { speaker: "A", zh: "请问，可以坐这儿吗？",                       py: "Qǐngwèn, kěyǐ zuò zhèr ma?",                    uz: "Kechirasiz, bu yerga o'tirsam bo'ladimi?" },
        { speaker: "B", zh: "可以，请坐！",                               py: "Kěyǐ, qǐng zuò!",                                uz: "Bo'ladi, marhamat o'tiring!" },
        { speaker: "A", zh: "谢谢！这里可以打电话吗？",                   py: "Xièxie! Zhèlǐ kěyǐ dǎ diànhuà ma?",             uz: "Rahmat! Bu yerda telefonda gapirsa bo'ladimi?" },
        { speaker: "B", zh: "可以，没问题。",                             py: "Kěyǐ, méi wèntí.",                               uz: "Mumkin, muammo yo'q." },
        { speaker: "A", zh: "服务员！请给我一杯茶，可以吗？",             py: "Fúwùyuán! Qǐng gěi wǒ yī bēi chá, kěyǐ ma?",   uz: "Xizmatchi! Iltimos bir piyola choy bering, bo'ladimi?" },
        { speaker: "服务员", zh: "可以！您要什么早饭？",                  py: "Kěyǐ! Nín yào shénme zǎofàn?",                  uz: "Bo'ladi! Siz qanday nonushta olasiz?" },
      ],
      questions: [
        { q: "A avval nima so'radi?",       opts: ["茶", "可以坐这儿吗", "打电话", "早饭"],           ans: 1 },
        { q: "A nima ichmoqchi?",           opts: ["热水", "牛奶", "茶", "果汁"],                     ans: 2 },
      ]
    }
  ],
  fillAudio: [
    { zh: "请___我一杯茶。",           correct: "给",    options: ["给", "买", "要", "来"] },
    { zh: "可___，请坐！",             correct: "以",    options: ["以", "是", "有", "好"] },
    { zh: "没___题！",                 correct: "问",    options: ["问", "有", "好", "知"] },
    { zh: "请___一下！",               correct: "等",    options: ["等", "来", "去", "坐"] },
    { zh: "我要面包和___蛋。",         correct: "鸡",    options: ["鸡", "一", "两", "好"] },
    { zh: "这里可以打___话吗？",       correct: "电",    options: ["电", "手", "问", "说"] },
  ]
};

// ============================================================
// 14-DARS: READING MA'LUMOTLARI — 我看了一个电影
// ============================================================
const LESSON14_READING = {
  text: {
    title: "昨天你做什么了？",
    lines: [
      { zh: "李文：王芳，昨天你做什么了？",                       py: "Lǐ Wén: Wáng Fāng, zuótiān nǐ zuò shénme le?",                uz: "Li Ven: Van Fang, kecha nima qilding?" },
      { zh: "王芳：我看了一个电影，还写了一些汉字。你呢？",       py: "Wáng Fāng: Wǒ kàn le yī gè diànyǐng, hái xiě le yīxiē Hànzì. Nǐ ne?", uz: "Van Fang: Bir kino ko'rdim, biroz xitoy harfi ham yozdim. Sen-chi?" },
      { zh: "李文：我听了很多汉语歌。有些歌真的好听！",           py: "Lǐ Wén: Wǒ tīng le hěn duō Hànyǔ gē. Yǒuxiē gē zhēn de hǎotīng!", uz: "Li Ven: Ko'p xitoycha qo'shiq tingladim. Ba'zi qo'shiqlar haqiqatan yoqimli!" },
      { zh: "王芳：哪些歌？你们班的同学都喜欢听汉语歌吗？",       py: "Wáng Fāng: Nǎxiē gē? Nǐmen bān de tóngxué dōu xǐhuan tīng Hànyǔ gē ma?", uz: "Van Fang: Qaysi qo'shiqlar? Sinfingizning sinfdoshlari hammasi xitoycha qo'shiq tinglashni yoqtiradimi?" },
      { zh: "李文：有的喜欢，有的不喜欢。但是他们都在学汉语。",   py: "Lǐ Wén: Yǒude xǐhuan, yǒude bù xǐhuan. Dànshì tāmen dōu zài xué Hànyǔ.", uz: "Li Ven: Ba'zilari yaxshi ko'radi, ba'zilari yo'q. Lekin ular hammasi xitoy tilini o'rganmoqda." },
      { zh: "王芳：汉字难写吗？你写了几个汉字？",                 py: "Wáng Fāng: Hànzì nán xiě ma? Nǐ xiě le jǐ gè Hànzì?",       uz: "Van Fang: Xitoy harflari yozish qiyinmi? Sen nechta harf yozding?" },
      { zh: "李文：我写了二十个。有些汉字很难，有些不难。",       py: "Lǐ Wén: Wǒ xiě le èrshí gè. Yǒuxiē Hànzì hěn nán, yǒuxiē bù nán.", uz: "Li Ven: Yigirmata yozdim. Ba'zi harflar juda qiyin, ba'zilari emas." },
      { zh: "王芳：明年你要去中国吗？在那里可以学很多汉字！",     py: "Wáng Fāng: Míngnián nǐ yào qù Zhōngguó ma? Zài nàlǐ kěyǐ xué hěn duō Hànzì!", uz: "Van Fang: Kelgusi yil Xitoyga bormoqchimisiz? U yerda ko'p xitoy harfi o'rganish mumkin!" },
    ]
  },
  questions: [
    { q: "Van Fang kecha nima qildi?",               opts: ["看电影和听歌", "看电影和写汉字", "写汉字和学汉语", "听歌和上学"], ans: 1 },
    { q: "Li Ven kecha nima qildi?",                 opts: ["写汉字", "看电影", "听汉语歌", "上中学"],                          ans: 2 },
    { q: "Sinfidagi sinfdoshlar haqida nima dedi?",  opts: ["都不喜欢汉语", "都喜欢听歌", "都在学汉语", "都不学汉语"],          ans: 2 },
    { q: "Li Ven nechta harf yozdi?",                opts: ["十个", "十五个", "二十个", "二十五个"],                             ans: 2 },
    { q: "Kelgusi yil nima haqida gapishdi?",        opts: ["去小学", "去中学", "去中国", "去大学"],                             ans: 2 },
  ],
  fillBlanks: [
    { sentence: "我看了一个电___。",     answer: "影",    hint: "Kino (ikkinchi harf)" },
    { sentence: "他们___在学汉语。",     answer: "都",    hint: "Hammasi" },
    { sentence: "有___汉字很难写。",     answer: "些",    hint: "Ba'zilari" },
    { sentence: "___些歌你喜欢？",       answer: "哪",    hint: "Qaysilar?" },
    { sentence: "明___我要去中国。",     answer: "年",    hint: "Kelgusi yil" },
  ]
};

// ============================================================
// 14-DARS: LISTENING MA'LUMOTLARI
// ============================================================
const LESSON14_LISTENING = {
  dialogs: [
    {
      title: "Dialog 1: Kecha nima qilding?",
      lines: [
        { speaker: "A", zh: "昨天你做什么了？",                             py: "Zuótiān nǐ zuò shénme le?",                    uz: "Kecha nima qilding?" },
        { speaker: "B", zh: "我看了一个电影，还写了一些汉字。",             py: "Wǒ kàn le yī gè diànyǐng, hái xiě le yīxiē Hànzì.", uz: "Bir kino ko'rdim, biroz harf ham yozdim." },
        { speaker: "A", zh: "哪个电影？好看吗？",                           py: "Nǎge diànyǐng? Hǎokàn ma?",                    uz: "Qaysi kino? Qiziqarlimi?" },
        { speaker: "B", zh: "是一个中文电影，非常好看！你们都看了吗？",     py: "Shì yī gè Zhōngwén diànyǐng, fēicháng hǎokàn! Nǐmen dōu kàn le ma?", uz: "Xitoycha kino, juda qiziqarli! Sizlar hammangiz ko'rdingizmi?" },
        { speaker: "A", zh: "没有，有些同学看了，有的没看。",               py: "Méiyǒu, yǒuxiē tóngxué kàn le, yǒude méi kàn.", uz: "Yo'q, ba'zi sinfdoshlar ko'rdi, ba'zilari ko'rmadi." },
      ],
      questions: [
        { q: "B kecha nima qildi?",               opts: ["听音乐", "看中文电影和写汉字", "上中学", "写汉语"],     ans: 1 },
        { q: "Hamma sinfdosh kinoni ko'rdimi?",    opts: ["都看了", "都没看", "有的看了有的没看", "不知道"],      ans: 2 },
      ]
    },
    {
      title: "Dialog 2: Xitoy harflari va maktab",
      lines: [
        { speaker: "A", zh: "你会写汉字吗？",                               py: "Nǐ huì xiě Hànzì ma?",                         uz: "Xitoy harflarini yoza olasanmi?" },
        { speaker: "B", zh: "会写一些。有些汉字很难，有的还好。",           py: "Huì xiě yīxiē. Yǒuxiē Hànzì hěn nán, yǒude hái hǎo.", uz: "Biroz yoza olaman. Ba'zilari juda qiyin, ba'zilari yaxshi." },
        { speaker: "A", zh: "你在哪里学的汉字？小学还是中学？",             py: "Nǐ zài nǎlǐ xué de Hànzì? Xiǎoxué háishi zhōngxué?", uz: "Harflarni qayerda o'rgandingiz? Boshlang'ich maktabdami yoki o'rtadami?" },
        { speaker: "B", zh: "我在中学开始学的。他们都学汉语，我也学了。",   py: "Wǒ zài zhōngxué kāishǐ xué de. Tāmen dōu xué Hànyǔ, wǒ yě xué le.", uz: "O'rta maktabda boshladim. Ular hammasi xitoy tilini o'rganadi, men ham o'rgandim." },
        { speaker: "A", zh: "明年你要去中国吗？",                           py: "Míngnián nǐ yào qù Zhōngguó ma?",               uz: "Kelgusi yil Xitoyga bormoqchimisiz?" },
        { speaker: "B", zh: "是的！我要坐火车去。中午的火车。",             py: "Shì de! Wǒ yào zuò huǒchē qù. Zhōngwǔ de huǒchē.", uz: "Ha! Poyezd bilan bormoqchiman. Tush vaqtidagi poyezd." },
      ],
      questions: [
        { q: "B harflarni qayerda o'rgandi?",       opts: ["小学", "中学", "大学", "家里"],            ans: 1 },
        { q: "B kelgusi yil qanday boradi?",         opts: ["坐飞机", "坐出租车", "坐火车", "开车"],   ans: 2 },
      ]
    }
  ],
  fillAudio: [
    { zh: "我看了一个电___。",         correct: "影",    options: ["影", "视", "话", "脑"] },
    { zh: "他们___在学汉语。",         correct: "都",    options: ["都", "也", "还", "有"] },
    { zh: "有___汉字很难写。",         correct: "些",    options: ["些", "的", "个", "点"] },
    { zh: "火车___午开。",             correct: "中",    options: ["中", "下", "上", "早"] },
    { zh: "明___他要去中国。",         correct: "年",    options: ["年", "天", "月", "日"] },
    { zh: "她___写了汉字。",           correct: "们",    options: ["们", "都", "也", "有"] },
  ]
};

// ============================================================
// 15-DARS: READING MA'LUMOTLARI — 大兴机场见
// ============================================================
const LESSON15_READING = {
  text: {
    title: "我去机场接你！",
    lines: [
      { zh: "王芳：喂？李文，你现在在哪里？",                   py: "Wáng Fāng: Wèi? Lǐ Wén, nǐ xiànzài zài nǎlǐ?",              uz: "Van Fang: Allo? Li Ven, sen hozir qayerdasiz?" },
      { zh: "李文：我还在西安呢！明天我坐飞机去北京。",         py: "Lǐ Wén: Wǒ hái zài Xī'ān ne! Míngtiān wǒ zuò fēijī qù Běijīng.", uz: "Li Ven: Men hali Si'andaman! Ertaga samolyotda Pekinга boraman." },
      { zh: "王芳：哦！西安好玩儿吗？你去了几年了？",           py: "Wáng Fāng: Ó! Xī'ān hǎowánr ma? Nǐ qù le jǐ nián le?",      uz: "Van Fang: Voy! Si'an qiziqarlimi? Necha yildan beri u yerdasiz?" },
      { zh: "李文：我住了两年了！真的很好玩儿，我很爱这里！",   py: "Lǐ Wén: Wǒ zhù le liǎng nián le! Zhēn de hěn hǎowánr, wǒ hěn ài zhèlǐ!", uz: "Li Ven: Ikki yildan beri yashayapman! Haqiqatan qiziqarli, bu yerni juda sevaman!" },
      { zh: "王芳：飞机要几个小时？",                           py: "Wáng Fāng: Fēijī yào jǐ gè xiǎoshí?",                        uz: "Van Fang: Samolyot necha soat davom etadi?" },
      { zh: "李文：大概两个小时。我男朋友在北京，他的家人也在北京。", py: "Lǐ Wén: Dàgài liǎng gè xiǎoshí. Wǒ nánpéngyou zài Běijīng, tā de jiārén yě zài Běijīng.", uz: "Li Ven: Taxminan ikki soat. Sevgilim Pekinda, uning oilasi ham Pekinda." },
      { zh: "王芳：那我去机场接你！哪个机场？大兴机场吗？",     py: "Wáng Fāng: Nà wǒ qù jīchǎng jiē nǐ! Nǎge jīchǎng? Dàxīng Jīchǎng ma?", uz: "Van Fang: Unda men aeroportga seni kutib olaman! Qaysi aeroport? Daxingmi?" },
      { zh: "李文：对，大兴机场！那好，大兴机场见！要早点来哦！", py: "Lǐ Wén: Duì, Dàxīng Jīchǎng! Nà hǎo, Dàxīng Jīchǎng jiàn! Yào zǎo diǎn lái o!", uz: "Li Ven: Ha, Daxing aeroporti! Unda mayli, Daxing aeroportida ko'rishamiz! Ertaroq kel!" },
    ]
  },
  questions: [
    { q: "Li Ven hozir qayerda?",                       opts: ["北京", "西安", "大兴", "上海"],          ans: 1 },
    { q: "Li Ven Si'anda necha yildan beri yashayapti?", opts: ["一年", "两年", "三年", "五年"],          ans: 1 },
    { q: "Samolyot necha soat davom etadi?",             opts: ["一个小时", "两个小时", "三个小时", "四个小时"], ans: 1 },
    { q: "Kim aeroportga kutib olishga keladi?",         opts: ["男朋友", "家人", "王芳", "没有人"],       ans: 2 },
    { q: "Qaysi aeroportda ko'rishishadi?",              opts: ["首都机场", "大兴机场", "浦东机场", "虹桥机场"], ans: 1 },
  ],
  fillBlanks: [
    { sentence: "我___了两年了！",           answer: "住",    hint: "Yashаmoq" },
    { sentence: "飞机要两个小___。",         answer: "时",    hint: "Soat (davomiylik)" },
    { sentence: "___我去机场接你！",         answer: "那",    hint: "Unda, u holda" },
    { sentence: "西安真好玩___！",           answer: "儿",    hint: "Er-hua qo'shimchasi" },
    { sentence: "大兴机场___！",             answer: "见",    hint: "Ko'rishamiz" },
  ]
};

// ============================================================
// 15-DARS: LISTENING MA'LUMOTLARI
// ============================================================
const LESSON15_LISTENING = {
  dialogs: [
    {
      title: "Dialog 1: Sayohat rejasi",
      lines: [
        { speaker: "A", zh: "你去年去了哪里？",                           py: "Nǐ qùnián qù le nǎlǐ?",                uz: "O'tgan yil qayerga bording?" },
        { speaker: "B", zh: "去年我去了西安！真的好玩儿，我很爱那里！",   py: "Qùnián wǒ qù le Xī'ān! Zhēn de hǎowánr, wǒ hěn ài nàlǐ!", uz: "O'tgan yil Si'anga bordim! Haqiqatan qiziqarli, o'sha yerni juda sevaman!" },
        { speaker: "A", zh: "今年你要去哪里？",                           py: "Jīnnián nǐ yào qù nǎlǐ?",              uz: "Bu yil qayerga bormoqchisan?" },
        { speaker: "B", zh: "今年我要去北京！坐飞机，大概两个小时。",     py: "Jīnnián wǒ yào qù Běijīng! Zuò fēijī, dàgài liǎng gè xiǎoshí.", uz: "Bu yil Pekinga bormoqchiman! Samolyotda, taxminan ikki soat." },
        { speaker: "A", zh: "那我去大兴机场接你吧！",                     py: "Nà wǒ qù Dàxīng Jīchǎng jiē nǐ ba!",   uz: "Unda men Daxing aeroportiga seni kutib olishga boraman!" },
      ],
      questions: [
        { q: "B o'tgan yil qayerga bordi?",    opts: ["北京", "西安", "上海", "大兴"],      ans: 1 },
        { q: "Bu yil qanday bormoqchi?",        opts: ["坐火车", "坐出租车", "坐飞机", "开车"], ans: 2 },
      ]
    },
    {
      title: "Dialog 2: Aeroportda kutish",
      lines: [
        { speaker: "A", zh: "你在北京住了几年了？",                       py: "Nǐ zài Běijīng zhù le jǐ nián le?",    uz: "Siz Pekinda necha yildan beri yashayapsiz?" },
        { speaker: "B", zh: "我住了三年了。我很爱北京！",                 py: "Wǒ zhù le sān nián le. Wǒ hěn ài Běijīng!", uz: "Uch yildan beri yashayapman. Pekinda juda sevaman!" },
        { speaker: "A", zh: "你的家人也在北京吗？",                       py: "Nǐ de jiārén yě zài Běijīng ma?",       uz: "Oilangiz ham Pekindami?" },
        { speaker: "B", zh: "没有，他们住在西安。去年他们来北京了，我去机场接了他们。", py: "Méiyǒu, tāmen zhù zài Xī'ān. Qùnián tāmen lái Běijīng le, wǒ qù jīchǎng jiē le tāmen.", uz: "Yo'q, ular Si'anda yashaydi. O'tgan yil ular Pekinга keldi, men aeroportga ularni kutib oldim." },
        { speaker: "A", zh: "哪个机场？大兴机场吗？",                     py: "Nǎge jīchǎng? Dàxīng Jīchǎng ma?",     uz: "Qaysi aeroport? Daxingmi?" },
        { speaker: "B", zh: "对，大兴机场！那里很大，很好玩儿！",         py: "Duì, Dàxīng Jīchǎng! Nàlǐ hěn dà, hěn hǎowánr!", uz: "Ha, Daxing aeroporti! U joy juda katta, qiziqarli!" },
      ],
      questions: [
        { q: "B Pekinda necha yildan beri yashayapti?",    opts: ["一年", "两年", "三年", "五年"],        ans: 2 },
        { q: "Oilasi qayerda yashaydi?",                  opts: ["北京", "上海", "西安", "大兴"],         ans: 2 },
      ]
    }
  ],
  fillAudio: [
    { zh: "我住了三___了。",               correct: "年",    options: ["年", "天", "月", "时"] },
    { zh: "飞机要两个小___。",             correct: "时",    options: ["时", "年", "天", "分"] },
    { zh: "___我去机场接你！",             correct: "那",    options: ["那", "这", "哪", "有"] },
    { zh: "西安真好玩___！",               correct: "儿",    options: ["儿", "吗", "了", "吧"] },
    { zh: "她的家人都在北___。",           correct: "京",    options: ["京", "安", "场", "兴"] },
    { zh: "___个机场？大兴吗？",           correct: "哪",    options: ["哪", "这", "那", "有"] },
  ]
};

// ============================================================
// 11-DARS: READING MA'LUMOTLARI — 我读大学呢
// ============================================================
const LESSON11_READING = {
  text: {
    title: "你在做什么？",
    lines: [
      { zh: "王芳：喂？李文，你在做什么呢？",                 py: "Wáng Fāng: Wèi? Lǐ Wén, nǐ zài zuò shénme ne?",              uz: "Van Fang: Allo? Li Ven, sen hozir nima qilayapsan?" },
      { zh: "李文：我正在起床呢！昨天太忙了。",               py: "Lǐ Wén: Wǒ zhèngzài qǐchuáng ne! Zuótiān tài máng le.",      uz: "Li Ven: Men hozir o'rindan turayapman! Kecha juda band edim." },
      { zh: "王芳：昨天你做什么了？你知道那个新饭店吗？",     py: "Wáng Fāng: Zuótiān nǐ zuò shénme le? Nǐ zhīdào nàge xīn fàndiàn ma?", uz: "Van Fang: Kecha nima qilding? U yangi restoranni bilasanmi?" },
      { zh: "李文：知道！昨天我正在开车的时候，看见了。",     py: "Lǐ Wén: Zhīdào! Zuótiān wǒ zhèngzài kāichē de shíhou, kànjiàn le.", uz: "Li Ven: Bilaman! Kecha mashina haydayotganimda ko'rdim." },
      { zh: "王芳：我要去那儿吃饭，你说那儿好吗？",           py: "Wáng Fāng: Wǒ yào qù nàr chīfàn, nǐ shuō nàr hǎo ma?",      uz: "Van Fang: Men o'sha yerga ovqat yegani bormoqchiman, sen ayt — yaxshimi?" },
      { zh: "李文：应该很好！你弟弟现在在哪里？他读大学了吗？",py: "Lǐ Wén: Yīnggāi hěn hǎo! Nǐ dìdi xiànzài zài nǎlǐ? Tā dú dàxué le ma?", uz: "Li Ven: Yaxshi bo'lsa kerak! Ukangiz hozir qayerda? U universitetda o'qimoqdami?" },
      { zh: "王芳：他正在学医呢！他要当医生。",               py: "Wáng Fāng: Tā zhèngzài xué yī ne! Tā yào dāng yīshēng.",     uz: "Van Fang: U hozir tibbiyot o'qimoqda! U shifokor bo'lmoqchi." },
      { zh: "李文：太好了！小朋友们都爱医生。我也要认真学习！",py: "Lǐ Wén: Tài hǎo le! Xiǎopéngyoumen dōu ài yīshēng. Wǒ yě yào rènzhēn xuéxí!", uz: "Li Ven: Juda zo'r! Bolalar hammasi shifokorlarni sevadi. Men ham diqqat bilan o'qishim kerak!" },
    ]
  },
  questions: [
    { q: "Li Ven hozir nima qilmoqda?",               opts: ["睡觉", "吃饭", "起床", "开车"],          ans: 2 },
    { q: "Kecha Li Ven nima qilayotganda restoranni ko'rdi?", opts: ["睡觉", "开车", "吃饭", "学习"],  ans: 1 },
    { q: "Van Fangning ukasi nima o'qimoqda?",        opts: ["法语", "中文", "医", "历史"],            ans: 2 },
    { q: "Van Fangning ukasi kim bo'lmoqchi?",        opts: ["老师", "医生", "司机", "学生"],          ans: 1 },
    { q: "Li Ven oxirida nima dedi?",                 opts: ["我要睡觉", "我也要认真学习", "我要开车", "我要吃饭"], ans: 1 },
  ],
  fillBlanks: [
    { sentence: "我___在起床呢。",     answer: "正",    hint: "Hozir ... qilmoqda (birinchi qismi)" },
    { sentence: "昨天我正在开___。",   answer: "车",    hint: "Mashina haydamoq" },
    { sentence: "我___道那个饭店。",   answer: "知",    hint: "Bilmoq so'zining boshi" },
    { sentence: "他___读大学了。",     answer: "要",    hint: "Xohlamoq/kerak" },
    { sentence: "他___在学医呢。",     answer: "正",    hint: "Hozir o'qimoqda" },
  ]
};

// ============================================================
// 11-DARS: LISTENING MA'LUMOTLARI
// ============================================================
const LESSON11_LISTENING = {
  dialogs: [
    {
      title: "Dialog 1: Hozir nima qilayapsan?",
      lines: [
        { speaker: "A", zh: "喂？你正在做什么呢？",                   py: "Wèi? Nǐ zhèngzài zuò shénme ne?",               uz: "Allo? Hozir nima qilayapsan?" },
        { speaker: "B", zh: "我正在睡觉呢！现在几点？",               py: "Wǒ zhèngzài shuìjiào ne! Xiànzài jǐ diǎn?",    uz: "Men hozir uxlamoqdaman! Hozir necha soat?" },
        { speaker: "A", zh: "早上九点了！要起床了！",                 py: "Zǎoshang jiǔ diǎn le! Yào qǐchuáng le!",       uz: "Ertalab soat 9! O'rindan turish kerak!" },
        { speaker: "B", zh: "好的，我知道了。你在哪里？",             py: "Hǎo de, wǒ zhīdào le. Nǐ zài nǎlǐ?",          uz: "Yaxshi, bildim. Sen qayerdasiz?" },
        { speaker: "A", zh: "我正在开车呢，要去饭店吃饭。你也来吧！",py: "Wǒ zhèngzài kāichē ne, yào qù fàndiàn chīfàn. Nǐ yě lái ba!", uz: "Men hozir mashina haydayapman, restoranga ovqat yegani bormoqchiman. Sen ham kel!" },
      ],
      questions: [
        { q: "B hozir nima qilmoqda?",       opts: ["起床", "睡觉", "吃饭", "开车"],      ans: 1 },
        { q: "A qayerga bormoqchi?",         opts: ["学校", "医院", "饭店", "超市"],       ans: 2 },
      ]
    },
    {
      title: "Dialog 2: Universitetda o'qish",
      lines: [
        { speaker: "A", zh: "你弟弟现在在做什么？",                   py: "Nǐ dìdi xiànzài zài zuò shénme?",               uz: "Ukangiz hozir nima qilmoqda?" },
        { speaker: "B", zh: "他正在读大学呢，他要学医。",             py: "Tā zhèngzài dú dàxué ne, tā yào xué yī.",      uz: "U hozir universitetda o'qimoqda, tibbiyot o'rganmoqchi." },
        { speaker: "A", zh: "你知道他在哪里读大学吗？",               py: "Nǐ zhīdào tā zài nǎlǐ dú dàxué ma?",           uz: "Sen u qayerda universitetda o'qishini bilasanmi?" },
        { speaker: "B", zh: "他在北京读。他说北京的大学很好。",       py: "Tā zài Běijīng dú. Tā shuō Běijīng de dàxué hěn hǎo.", uz: "U Pekinda o'qimoqda. U Pekin universitetlari juda yaxshi deydi." },
        { speaker: "A", zh: "太好了！学医的时候很难吗？",             py: "Tài hǎo le! Xué yī de shíhou hěn nán ma?",     uz: "Juda zo'r! Tibbiyot o'qiyotganda qiyinmi?" },
        { speaker: "B", zh: "他说很难，但是他非常认真！",             py: "Tā shuō hěn nán, dànshì tā fēicháng rènzhēn!", uz: "U juda qiyin deydi, lekin u juda tirishqoq!" },
      ],
      questions: [
        { q: "B ning ukasi nima o'qimoqchi?",   opts: ["中文", "法语", "医", "历史"],        ans: 2 },
        { q: "Uka qayerda o'qimoqda?",          opts: ["上海", "北京", "广州", "深圳"],      ans: 1 },
      ]
    }
  ],
  fillAudio: [
    { zh: "我___在睡觉呢。",         correct: "正",    options: ["正", "在", "呢", "就"] },
    { zh: "吃饭的___候不看手机。",   correct: "时",    options: ["时", "的", "正", "在"] },
    { zh: "你___道他在哪里吗？",     correct: "知",    options: ["知", "说", "问", "找"] },
    { zh: "他___读大学了。",         correct: "要",    options: ["要", "会", "想", "能"] },
    { zh: "昨天他正在___车呢。",     correct: "开",    options: ["开", "坐", "骑", "找"] },
    { zh: "他对我___：你好！",       correct: "说",    options: ["说", "问", "知", "找"] },
  ]
};

// ============================================================
// 12-DARS: READING MA'LUMOTLARI — 昨天下雪了
// ============================================================
const LESSON12_READING = {
  text: {
    title: "你还好吗？",
    lines: [
      { zh: "李文：喂，王芳，你今天来公司吗？",                   py: "Lǐ Wén: Wèi, Wáng Fāng, nǐ jīntiān lái gōngsī ma?",           uz: "Li Ven: Allo, Van Fang, sen bugun kompaniyaga kelasanmi?" },
      { zh: "王芳：我有点儿生病了，觉得很冷，不能来。",           py: "Wáng Fāng: Wǒ yǒudiǎnr shēngbìng le, juéde hěn lěng, bù néng lái.", uz: "Van Fang: Men biroz kasallandim, juda sovuq his qilyapman, kela olmayman." },
      { zh: "李文：怎么了？你去看病了吗？",                       py: "Lǐ Wén: Zěnme le? Nǐ qù kànbìng le ma?",                      uz: "Li Ven: Nima bo'ldi? Doktorga ko'rindingmi?" },
      { zh: "王芳：昨天下雪了，天气太冷了，我就生病了。",         py: "Wáng Fāng: Zuótiān xià xuě le, tiānqì tài lěng le, wǒ jiù shēngbìng le.", uz: "Van Fang: Kecha qor yog'di, ob-havo juda sovuq bo'ldi, shuning uchun kasallandim." },
      { zh: "李文：你吃药了吗？",                                 py: "Lǐ Wén: Nǐ chī yào le ma?",                                   uz: "Li Ven: Dorini ichdingmi?" },
      { zh: "王芳：吃了，但是还有点儿冷。医生说要多喝热水。",     py: "Wáng Fāng: Chī le, dànshì hái yǒudiǎnr lěng. Yīshēng shuō yào duō hē rè shuǐ.", uz: "Van Fang: Iddim, lekin hali ham biroz sovuq. Shifokor ko'proq iliq suv ichishni aytdi." },
      { zh: "李文：好的！多休息，多喝热水。你觉得怎么样了？",     py: "Lǐ Wén: Hǎo de! Duō xiūxi, duō hē rè shuǐ. Nǐ juéde zěnmeyàng le?", uz: "Li Ven: Mayli! Ko'proq dam oling, ko'proq iliq suv iching. Endi qanday his qilyapsiz?" },
      { zh: "王芳：好一点儿了，谢谢！明天我再来公司。",           py: "Wáng Fāng: Hǎo yīdiǎnr le, xièxie! Míngtiān wǒ zài lái gōngsī.", uz: "Van Fang: Biroz yaxshilandim, rahmat! Ertaga yana kompaniyaga kelaman." },
    ]
  },
  questions: [
    { q: "Van Fang bugun nima sababli kela olmayapti?",  opts: ["太忙了", "有点儿生病了", "下雨了", "没有时间"],   ans: 1 },
    { q: "Kecha ob-havo qanday edi?",                    opts: ["下雨了", "很热", "下雪了", "刮风了"],             ans: 2 },
    { q: "Shifokor nima dedi?",                          opts: ["多睡觉", "多喝热水", "多吃药", "多休息"],          ans: 1 },
    { q: "Van Fang hozir qanday his qilyapti?",          opts: ["很好了", "还有点儿冷", "非常好", "很热"],          ans: 1 },
    { q: "Van Fang qachon kompaniyaga keladi?",          opts: ["今天", "后天", "明天", "下个星期"],               ans: 2 },
  ],
  fillBlanks: [
    { sentence: "我有___儿生病了。",     answer: "点",    hint: "有点儿 (biroz)" },
    { sentence: "昨天___雪了。",         answer: "下",    hint: "Qor yog'moq fe'li" },
    { sentence: "你吃___了吗？",         answer: "药",    hint: "Dori" },
    { sentence: "多___热水！",           answer: "喝",    hint: "Ichmoq" },
    { sentence: "明天我再___公司。",     answer: "来",    hint: "Kelmoq" },
  ]
};

// ============================================================
// 12-DARS: LISTENING MA'LUMOTLARI
// ============================================================
const LESSON12_LISTENING = {
  dialogs: [
    {
      title: "Dialog 1: Ob-havo va sog'liq",
      lines: [
        { speaker: "A", zh: "今天天气怎么样？",                         py: "Jīntiān tiānqì zěnmeyàng?",               uz: "Bugun ob-havo qanday?" },
        { speaker: "B", zh: "有点儿冷！昨天下雪了，今天还在下。",       py: "Yǒudiǎnr lěng! Zuótiān xià xuě le, jīntiān hái zài xià.", uz: "Biroz sovuq! Kecha qor yog'di, bugun ham yog'moqda." },
        { speaker: "A", zh: "你觉得怎么样？有没有生病？",               py: "Nǐ juéde zěnmeyàng? Yǒu méiyǒu shēngbìng?", uz: "Qanday his qilyapsiz? Kasallanmadingizmi?" },
        { speaker: "B", zh: "有点儿冷，有点儿头疼。要去看病了。",       py: "Yǒudiǎnr lěng, yǒudiǎnr tóuténg. Yào qù kànbìng le.", uz: "Biroz sovuq, biroz bosh og'riq. Doktorga ko'rinish kerak." },
        { speaker: "A", zh: "多喝热水，多休息！",                       py: "Duō hē rè shuǐ, duō xiūxi!",              uz: "Ko'proq iliq suv iching, ko'proq dam oling!" },
      ],
      questions: [
        { q: "Kecha ob-havo qanday edi?",           opts: ["下雨了", "下雪了", "很热", "很好"],      ans: 1 },
        { q: "B qanday his qilyapti?",              opts: ["非常好", "有点儿冷和头疼", "很热", "很累"], ans: 1 },
      ]
    },
    {
      title: "Dialog 2: Doktorda",
      lines: [
        { speaker: "医生", zh: "你哪儿不舒服？觉得怎么样？",            py: "Nǐ nǎr bù shūfu? Juéde zěnmeyàng?",      uz: "QaerIngiz noqulay? Qanday his qilyapsiz?" },
        { speaker: "A",   zh: "我有点儿冷，有点儿生病了。昨天下雪了。", py: "Wǒ yǒudiǎnr lěng, yǒudiǎnr shēngbìng le. Zuótiān xià xuě le.", uz: "Biroz sovuq, biroz kasal bo'ldim. Kecha qor yog'di." },
        { speaker: "医生", zh: "吃药了吗？",                            py: "Chī yào le ma?",                          uz: "Dorini ichdingmi?" },
        { speaker: "A",   zh: "没吃。",                                 py: "Méi chī.",                                uz: "Ichmadim." },
        { speaker: "医生", zh: "好，给你药。回家多喝热水，多休息。明天再来看看。", py: "Hǎo, gěi nǐ yào. Huí jiā duō hē rè shuǐ, duō xiūxi. Míngtiān zài lái kànkan.", uz: "Yaxshi, sizga dori beraman. Uyga qayting, ko'proq iliq suv iching, dam oling. Ertaga yana keling." },
      ],
      questions: [
        { q: "A qachon kasal bo'ldi?",      opts: ["今天", "昨天下雪后", "前天", "上个星期"],  ans: 1 },
        { q: "Shifokor nima dedi?",         opts: ["回家睡觉", "多喝热水多休息", "去超市买药", "不要喝水"], ans: 1 },
      ]
    }
  ],
  fillAudio: [
    { zh: "昨天___雪了！",           correct: "下",    options: ["下", "有", "来", "去"] },
    { zh: "我有___儿冷。",           correct: "点",    options: ["点", "一", "些", "个"] },
    { zh: "你___得怎么样？",         correct: "觉",    options: ["觉", "看", "说", "想"] },
    { zh: "多___热水！",             correct: "喝",    options: ["喝", "吃", "看", "买"] },
    { zh: "明天___来医院。",         correct: "再",    options: ["再", "又", "还", "也"] },
    { zh: "他___病了。",             correct: "生",    options: ["生", "看", "吃", "有"] },
  ]
};

// ============================================================
// 10-DARS: READING MA'LUMOTLARI — 这儿的苹果真便宜！
// ============================================================
const LESSON10_READING = {
  text: {
    title: "在商店买东西",
    lines: [
      { zh: "李文：你好！这儿的苹果多少钱一斤？",               py: "Lǐ Wén: Nǐ hǎo! Zhèr de píngguǒ duōshao qián yī jīn?",       uz: "Li Ven: Salom! Bu yerdagi olmalar bir jini qancha?" },
      { zh: "售货员：三块五一斤，真便宜！",                     py: "Shòuhuòyuán: Sān kuài wǔ yī jīn, zhēn piányí!",               uz: "Sotuvchi: Bir jini 3 yuan 50 fen, haqiqatan arzon!" },
      { zh: "李文：这些苹果怎么样？新鲜吗？",                   py: "Lǐ Wén: Zhèxiē píngguǒ zěnmeyàng? Xīnxiān ma?",              uz: "Li Ven: Bu olmalar qanday? Yangi-navbaharmi?" },
      { zh: "售货员：非常新鲜！今天早上来的。",                  py: "Shòuhuòyuán: Fēicháng xīnxiān! Jīntiān zǎoshang lái de.",    uz: "Sotuvchi: Juda yangi! Bugun ertalab kelgan." },
      { zh: "李文：好！我买两斤。那儿的衣服怎么卖？",           py: "Lǐ Wén: Hǎo! Wǒ mǎi liǎng jīn. Nàr de yīfu zěnme mài?",     uz: "Li Ven: Yaxshi! Ikki jin olaman. U yerdagi kiyimlar qanday sotiladi?" },
      { zh: "售货员：那件女衣服八十块，男的五十块。",            py: "Shòuhuòyuán: Nà jiàn nǚ yīfu bāshí kuài, nán de wǔshí kuài.", uz: "Sotuvchi: U ayollar kiyimi 80 yuan, erkaklar uchun 50 yuan." },
      { zh: "李文：太贵了！便宜一点吧！",                       py: "Lǐ Wén: Tài guì le! Piányí yīdiǎn ba!",                       uz: "Li Ven: Juda qimmat! Ozroq arzonlashtiring!" },
      { zh: "售货员：好吧，七十块。这儿的衣服质量非常好！",     py: "Shòuhuòyuán: Hǎo ba, qīshí kuài. Zhèr de yīfu zhìliàng fēicháng hǎo!", uz: "Sotuvchi: Mayli, 70 yuan. Bu yerdagi kiyimlar sifati juda yaxshi!" },
    ]
  },
  questions: [
    { q: "Olmalar bir jini qancha?",              opts: ["两块五", "三块", "三块五", "五块"],          ans: 2 },
    { q: "Li Ven necha jin olma oldi?",           opts: ["一斤", "两斤", "三斤", "四斤"],              ans: 1 },
    { q: "Ayollar kiyimi dastlab qancha edi?",   opts: ["五十块", "六十块", "七十块", "八十块"],       ans: 3 },
    { q: "Li Ven kiyim narxi haqida nima dedi?", opts: ["真便宜！", "太贵了！", "很好看！", "非常好！"], ans: 1 },
    { q: "Oxirda kiyim qancha bo'ldi?",          opts: ["五十块", "六十块", "七十块", "八十块"],       ans: 2 },
  ],
  fillBlanks: [
    { sentence: "这___苹果多少钱？",     answer: "些",    hint: "Ko'plik ko'rsatish" },
    { sentence: "三块五一___。",         answer: "斤",    hint: "500g birlik" },
    { sentence: "太___了！",             answer: "贵",    hint: "Qimmat so'zi" },
    { sentence: "___宜一点吧！",         answer: "便",    hint: "Arzon so'zining boshi" },
    { sentence: "这___衣服很好看。",     answer: "件",    hint: "Kiyim sanash birligi" },
  ]
};

// ============================================================
// 10-DARS: LISTENING MA'LUMOTLARI
// ============================================================
const LESSON10_LISTENING = {
  dialogs: [
    {
      title: "Dialog 1: Meva bozorida",
      lines: [
        { speaker: "A",    zh: "这儿的水果怎么样？",                     py: "Zhèr de shuǐguǒ zěnmeyàng?",                   uz: "Bu yerdagi mevalar qanday?" },
        { speaker: "售货员",zh: "非常新鲜！苹果三块一斤，真便宜！",     py: "Fēicháng xīnxiān! Píngguǒ sān kuài yī jīn, zhēn piányí!", uz: "Juda yangi! Olma 3 yuan bir jini, haqiqatan arzon!" },
        { speaker: "A",    zh: "这些苹果多少钱？",                       py: "Zhèxiē píngguǒ duōshao qián?",                 uz: "Bu olmalar qancha?" },
        { speaker: "售货员",zh: "这些三块五一斤，那些两块八。",           py: "Zhèxiē sān kuài wǔ yī jīn, nàxiē liǎng kuài bā.", uz: "Bular 3.5 yuan bir jini, ular 2.8 yuan." },
        { speaker: "A",    zh: "好！我买两斤那儿的。",                   py: "Hǎo! Wǒ mǎi liǎng jīn nàr de.",               uz: "Yaxshi! U yerdagidan ikki jin olaman." },
      ],
      questions: [
        { q: "Olmalar bir jini qancha (arzonroq)?", opts: ["两块", "两块八", "三块", "三块五"],  ans: 1 },
        { q: "A necha jin oldi?",                   opts: ["一斤", "两斤", "三斤", "四斤"],      ans: 1 },
      ]
    },
    {
      title: "Dialog 2: Kiyim do'konida",
      lines: [
        { speaker: "A",    zh: "你好！那件女衣服多少钱？",               py: "Nǐ hǎo! Nà jiàn nǚ yīfu duōshao qián?",       uz: "Salom! U ayollar kiyimi qancha?" },
        { speaker: "售货员",zh: "八十块。这件男的五十块。",              py: "Bāshí kuài. Zhè jiàn nán de wǔshí kuài.",     uz: "80 yuan. Bu erkaklar uchun 50 yuan." },
        { speaker: "A",    zh: "太贵了！便宜一点吧！",                   py: "Tài guì le! Piányí yīdiǎn ba!",               uz: "Juda qimmat! Ozroq arzonlashtiring!" },
        { speaker: "售货员",zh: "好吧，女的七十块，男的四十五。",        py: "Hǎo ba, nǚ de qīshí kuài, nán de sìshíwǔ.",   uz: "Mayli, ayollariniki 70, erkaklar uchun 45." },
        { speaker: "A",    zh: "这件男衣服穿起来怎么样？",               py: "Zhè jiàn nán yīfu chuān qǐlái zěnmeyàng?",    uz: "Bu erkaklar kiyimini kiysa qanday ko'rinadi?" },
        { speaker: "售货员",zh: "非常好看！你穿一下试试吧。",            py: "Fēicháng hǎokàn! Nǐ chuān yīxià shì shì ba.", uz: "Juda chiroyli! Kiyib ko'ring." },
      ],
      questions: [
        { q: "Ayollar kiyimi dastlab qancha?",    opts: ["五十块", "六十块", "七十块", "八十块"],  ans: 3 },
        { q: "Erkaklar kiyimi oxirda qancha?",    opts: ["四十块", "四十五", "五十块", "六十块"],  ans: 1 },
      ]
    }
  ],
  fillAudio: [
    { zh: "苹果三块一___。",       correct: "斤",    options: ["斤", "块", "件", "个"] },
    { zh: "这___苹果多少钱？",     correct: "些",    options: ["些", "个", "件", "本"] },
    { zh: "太___了！",             correct: "贵",    options: ["贵", "便", "宜", "少"] },
    { zh: "___宜一点吧！",         correct: "便",    options: ["便", "真", "非", "太"] },
    { zh: "这件衣服___么样？",     correct: "怎",    options: ["怎", "什", "哪", "多"] },
    { zh: "那___衣服很好看。",     correct: "件",    options: ["件", "个", "斤", "本"] },
  ]
};

// ============================================================
// 9-DARS: READING MA'LUMOTLARI — 我明天上午在学校学习
// ============================================================
const LESSON9_READING = {
  text: {
    title: "白天做什么？",
    lines: [
      { zh: "王芳：李文，你明天白天做什么？",               py: "Wáng Fāng: Lǐ Wén, nǐ míngtiān báitiān zuò shénme?",     uz: "Van Fang: Li Ven, ertaga kunduz nima qilasan?" },
      { zh: "李文：我明天上午在学校学习，下午在家读书。",   py: "Lǐ Wén: Wǒ míngtiān shàngwǔ zài xuéxiào xuéxí, xiàwǔ zài jiā dúshū.", uz: "Li Ven: Ertaga tong maktabda o'qiyman, peshindan keyin uyda kitob o'qiyman." },
      { zh: "王芳：你喜欢读书吗？",                         py: "Wáng Fāng: Nǐ xǐhuan dúshū ma?",                         uz: "Van Fang: Kitob o'qishni yoqtirasanmi?" },
      { zh: "李文：喜欢！我有很多书。这本书是第一本，那本是第二本。", py: "Lǐ Wén: Xǐhuan! Wǒ yǒu hěn duō shū. Zhè běn shū shì dì yī běn, nà běn shì dì èr běn.", uz: "Li Ven: Ha! Ko'p kitobim bor. Bu birinchi kitob, u ikkinchisi." },
      { zh: "王芳：晚上呢？",                               py: "Wáng Fāng: Wǎnshang ne?",                               uz: "Van Fang: Kechqurun-chi?" },
      { zh: "李文：晚上我和朋友一起唱歌！前边那家店有唱歌的地方。", py: "Lǐ Wén: Wǎnshang wǒ hé péngyou yīqǐ chànggē! Qiánbiān nà jiā diàn yǒu chànggē de dìfang.", uz: "Li Ven: Kechqurun do'stim bilan birga qo'shiq aytaman! Oldindagi o'sha do'konda qo'shiq aytish joyi bor." },
      { zh: "王芳：真的吗！那首歌好听吗？",                 py: "Wáng Fāng: Zhēn de ma! Nà shǒu gē hǎotīng ma?",         uz: "Van Fang: Rostanmi! U qo'shiqlar yoqimlimi?" },
      { zh: "李文：非常好听！你也来吧，和我们一起玩！",     py: "Lǐ Wén: Fēicháng hǎotīng! Nǐ yě lái ba, hé wǒmen yīqǐ wán!", uz: "Li Ven: Juda yoqimli! Sen ham kel, biz bilan birga o'yna!" },
    ]
  },
  questions: [
    { q: "Li Ven ertaga tong qayerda nima qiladi?",     opts: ["在家读书", "在学校学习", "在超市买东西", "在医院工作"], ans: 1 },
    { q: "Li Venning nechta kitobi borligini anglatadi?", opts: ["一本", "两本", "很多", "第一本"],                   ans: 2 },
    { q: "Kechqurun nima qilishadi?",                   opts: ["看电影", "唱歌", "读书", "玩游戏"],                   ans: 1 },
    { q: "Qo'shiq aytish joyi qayerda?",               opts: ["学校里", "医院里", "前边那家店", "后边书店"],          ans: 2 },
    { q: "Li Ven Van Fangga nima dedi?",               opts: ["再见", "你也来吧", "我没时间", "不好听"],               ans: 1 },
  ],
  fillBlanks: [
    { sentence: "我上午在___校学习。",   answer: "学",   hint: "Maktab so'zi" },
    { sentence: "这___书是第一本。",     answer: "本",   hint: "Kitob sanash birligi" },
    { sentence: "我和朋友一起唱___。",   answer: "歌",   hint: "Qo'shiq so'zi" },
    { sentence: "___边那家店很好。",     answer: "前",   hint: "Old tomon" },
    { sentence: "你___来吧！",           answer: "也",   hint: "'Ham' zarrachasi" },
  ]
};

// ============================================================
// 9-DARS: LISTENING MA'LUMOTLARI
// ============================================================
const LESSON9_LISTENING = {
  dialogs: [
    {
      title: "Dialog 1: Ertaga reja",
      lines: [
        { speaker: "A", zh: "你明天上午在哪儿？",                         py: "Nǐ míngtiān shàngwǔ zài nǎr?",                       uz: "Ertaga tong qayerda bo'lasan?" },
        { speaker: "B", zh: "我明天上午在学校学习，下午在家读书。",       py: "Wǒ míngtiān shàngwǔ zài xuéxiào xuéxí, xiàwǔ zài jiā dúshū.", uz: "Ertaga tong maktabda o'qiyman, peshindan keyin uyda kitob o'qiyman." },
        { speaker: "A", zh: "晚上呢？",                                   py: "Wǎnshang ne?",                                       uz: "Kechqurun-chi?" },
        { speaker: "B", zh: "晚上和朋友一起玩！你也来吧！",               py: "Wǎnshang hé péngyou yīqǐ wán! Nǐ yě lái ba!",       uz: "Kechqurun do'stlar bilan birga o'ynaymiz! Sen ham kel!" },
        { speaker: "A", zh: "好！那边哪家店？前边那家还是后边那家？",     py: "Hǎo! Nàbiān nǎ jiā diàn? Qiánbiān nà jiā háishi hòubiān nà jiā?", uz: "Yaxshi! U tomonda qaysi do'kon? Oldingi do'konmi yoki orqasidagimi?" },
        { speaker: "B", zh: "前边第一家！",                               py: "Qiánbiān dì yī jiā!",                               uz: "Oldingi birinchi do'kon!" },
      ],
      questions: [
        { q: "B ertaga peshindan keyin nima qiladi?",   opts: ["学校学习", "在家读书", "和朋友玩", "唱歌"],    ans: 1 },
        { q: "Qaysi do'konga borishadi?",               opts: ["后边第一家", "前边第一家", "左边那家", "里边那家"], ans: 1 },
      ]
    },
    {
      title: "Dialog 2: Kitob va qo'shiq",
      lines: [
        { speaker: "A", zh: "那本书是什么书？",                           py: "Nà běn shū shì shénme shū?",                         uz: "U kitob qanday kitob?" },
        { speaker: "B", zh: "这是中文书，第一本。我有两本。",             py: "Zhè shì Zhōngwén shū, dì yī běn. Wǒ yǒu liǎng běn.", uz: "Bu xitoycha kitob, birinchi kitob. Menda ikkita bor." },
        { speaker: "A", zh: "好看吗？",                                   py: "Hǎokàn ma?",                                         uz: "Qiziqarlimi?" },
        { speaker: "B", zh: "非常好！你喜欢唱歌吗？这里有好听的歌。",   py: "Fēicháng hǎo! Nǐ xǐhuan chànggē ma? Zhèlǐ yǒu hǎotīng de gē.", uz: "Juda yaxshi! Qo'shiq aytishni yoqtirasanmi? Bu yerda yoqimli qo'shiqlar bor." },
        { speaker: "A", zh: "喜欢！我和朋友一起唱！",                   py: "Xǐhuan! Wǒ hé péngyou yīqǐ chàng!",                 uz: "Ha! Do'stim bilan birga kuylaylik!" },
      ],
      questions: [
        { q: "B ning nechta kitobi bor?",     opts: ["一本", "两本", "三本", "很多本"],  ans: 1 },
        { q: "Kitob qanday?",                  opts: ["不好看", "一般", "非常好", "很难"], ans: 2 },
      ]
    }
  ],
  fillAudio: [
    { zh: "学校___边有超市。",     correct: "前",    options: ["前", "后", "左", "上"] },
    { zh: "这___书是第一本。",     correct: "本",    options: ["本", "个", "只", "口"] },
    { zh: "我和朋友一起___歌。",   correct: "唱",    options: ["唱", "玩", "读", "学"] },
    { zh: "___天我在家读书。",     correct: "白",    options: ["白", "早", "晚", "下"] },
    { zh: "第___本书是中文书。",   correct: "一",    options: ["一", "二", "三", "四"] },
    { zh: "这首歌真好___！",       correct: "听",    options: ["听", "看", "吃", "玩"] },
  ]
};

// ============================================================
// 8-DARS: READING MA'LUMOTLARI — 我爸爸也在医院工作
// ============================================================
const LESSON8_READING = {
  text: {
    title: "猫在哪儿？",
    lines: [
      { zh: "李文：妈妈，我的猫在哪儿？我没看见它！",             py: "Lǐ Wén: Māma, wǒ de māo zài nǎr? Wǒ méi kànjiàn tā!", uz: "Li Ven: Oyim, mening mushukim qayerda? Ko'rmayapman!" },
      { zh: "妈妈：你在房间里找了吗？",                           py: "Māma: Nǐ zài fángjiān lǐ zhǎo le ma?",                uz: "Oyisi: Xonada qidirdingmi?" },
      { zh: "李文：找了！桌子上面没有，桌子下面也没有！",         py: "Lǐ Wén: Zhǎo le! Zhuōzi shàngmiàn méiyǒu, zhuōzi xiàmiàn yě méiyǒu!", uz: "Li Ven: Qidirdim! Stol ustida yo'q, stol ostida ham yo'q!" },
      { zh: "妈妈：外面看了吗？",                                 py: "Māma: Wàimiàn kàn le ma?",                           uz: "Oyisi: Tashqarida qaradingmi?" },
      { zh: "李文：外面也没有！它不在外面。",                     py: "Lǐ Wén: Wàimiàn yě méiyǒu! Tā bú zài wàimiàn.",     uz: "Li Ven: Tashqarida ham yo'q! U tashqarida emas." },
      { zh: "妈妈：门后面看了吗？猫喜欢在门后面。",               py: "Māma: Mén hòumiàn kàn le ma? Māo xǐhuan zài mén hòumiàn.", uz: "Oyisi: Eshik ortiga qaradingmi? Mushuklar eshik ortini yaxshi ko'radi." },
      { zh: "李文：啊！看见了！猫在门后面！它很小，真漂亮！",     py: "Lǐ Wén: À! Kànjiàn le! Māo zài mén hòumiàn! Tā hěn xiǎo, zhēn piàoliang!", uz: "Li Ven: Voy! Ko'rdim! Mushuk eshik ortida! U juda kichik, haqiqatan chiroyli!" },
      { zh: "妈妈：你爸爸也在医院工作，今晚他能回家吃饭吗？",     py: "Māma: Nǐ bàba yě zài yīyuàn gōngzuò, jīn wǎn tā néng huí jiā chīfàn ma?", uz: "Oyisi: Otang ham kasalxonada ishlaydi, bu kech u uyga ovqat yeyishga kela oladimi?" },
      { zh: "李文：能！他说六点能到家。",                         py: "Lǐ Wén: Néng! Tā shuō liù diǎn néng dào jiā.",        uz: "Li Ven: Ha! U soat 6 da uyga yetib keloladi dedi." },
    ]
  },
  questions: [
    { q: "Li Ven mushukni qayerda qidirdi?",         opts: ["Faqat tashqarida", "Stol ustida va ostida", "Faqat xonada", "Kasalxonada"],    ans: 1 },
    { q: "Mushuk qayerda topildi?",                  opts: ["桌子下面", "外面", "门后面", "房间里面"],                                       ans: 2 },
    { q: "Mushuk qanday?",                           opts: ["大而漂亮", "小而漂亮", "大而不漂亮", "不漂亮"],                                ans: 1 },
    { q: "Otasi qayerda ishlaydi?",                  opts: ["学校", "超市", "书店", "医院"],                                                 ans: 3 },
    { q: "Otasi necha da uyga yetib keladi?",         opts: ["五点", "六点", "七点", "八点"],                                                 ans: 1 },
  ],
  fillBlanks: [
    { sentence: "猫在桌子___面。",       answer: "下",    hint: "Ostida" },
    { sentence: "我没___见猫。",         answer: "看",    hint: "Ko'rmoq" },
    { sentence: "猫在门___面。",         answer: "后",    hint: "Ortida" },
    { sentence: "他___到家。",           answer: "能",    hint: "Imkoniyat modal fe'li" },
    { sentence: "外面___没有猫。",       answer: "也",    hint: "'Ham' zarrachasi" },
  ]
};

// ============================================================
// 8-DARS: LISTENING MA'LUMOTLARI
// ============================================================
const LESSON8_LISTENING = {
  dialogs: [
    {
      title: "Dialog 1: Narsa qidirish",
      lines: [
        { speaker: "A", zh: "你看见我的书了吗？",                   py: "Nǐ kànjiàn wǒ de shū le ma?",               uz: "Mening kitobimni ko'rdingmi?" },
        { speaker: "B", zh: "没看见。桌子上面找了吗？",             py: "Méi kànjiàn. Zhuōzi shàngmiàn zhǎo le ma?", uz: "Ko'rmadim. Stol ustida qidirdingmi?" },
        { speaker: "A", zh: "桌子上面没有，下面也没有。",           py: "Zhuōzi shàngmiàn méiyǒu, xiàmiàn yě méiyǒu.", uz: "Stol ustida yo'q, ostida ham yo'q." },
        { speaker: "B", zh: "书包里面呢？",                         py: "Shūbāo lǐmiàn ne?",                         uz: "Sumka ichida-chi?" },
        { speaker: "A", zh: "啊！书在书包里面！谢谢！",             py: "À! Shū zài shūbāo lǐmiàn! Xièxie!",         uz: "Voy! Kitob sumka ichida! Rahmat!" },
      ],
      questions: [
        { q: "Kitob qayerda topildi?",      opts: ["桌子上面", "桌子下面", "书包里面", "外面"],  ans: 2 },
        { q: "A birinchi qayerda qidirdi?", opts: ["书包里", "桌子上下", "外面", "房间里"],      ans: 1 },
      ]
    },
    {
      title: "Dialog 2: Kasalxona va ish",
      lines: [
        { speaker: "A", zh: "你爸爸在哪儿工作？",                   py: "Nǐ bàba zài nǎr gōngzuò?",                 uz: "Otang qayerda ishlaydi?" },
        { speaker: "B", zh: "他在医院工作。他是医生。病人很多，他很忙。", py: "Tā zài yīyuàn gōngzuò. Tā shì yīshēng. Bìngrén hěn duō, tā hěn máng.", uz: "U kasalxonada ishlaydi. U shifokor. Bemorlar ko'p, u juda band." },
        { speaker: "A", zh: "他今天能来吃午饭吗？",                 py: "Tā jīntiān néng lái chī wǔfàn ma?",         uz: "U bugun tushlikka kela oladimi?" },
        { speaker: "B", zh: "不能，病人太多了，他没时间。",         py: "Bù néng, bìngrén tài duō le, tā méi shíjiān.", uz: "Kela olmaydi, bemorlar juda ko'p, vaqti yo'q." },
      ],
      questions: [
        { q: "Otasi kim?",                  opts: ["老师", "学生", "医生", "工人"],              ans: 2 },
        { q: "Nima uchun kela olmaydi?",    opts: ["他不想来", "病人太多", "没有超市", "他在外面"], ans: 1 },
      ]
    }
  ],
  fillAudio: [
    { zh: "猫在桌子___面。",         correct: "下",    options: ["下", "上", "里", "外"] },
    { zh: "我没___见他。",           correct: "看",    options: ["看", "听", "找", "买"] },
    { zh: "书在书包___面。",         correct: "里",    options: ["里", "下", "外", "前"] },
    { zh: "超市在学校___面。",       correct: "前",    options: ["前", "后", "里", "下"] },
    { zh: "他今天___来。",           correct: "能",    options: ["能", "会", "想", "去"] },
    { zh: "他今天___上班。",         correct: "没",    options: ["没", "不", "会", "能"] },
  ]
};

// ============================================================
// 7-DARS: READING MA'LUMOTLARI — 我晚上六点下班
// ============================================================
const LESSON7_READING = {
  text: {
    title: "今天你有事吗？",
    lines: [
      { zh: "李文：王芳，今天下午你有事吗？",               py: "Lǐ Wén: Wáng Fāng, jīntiān xiàwǔ nǐ yǒu shì ma?",        uz: "Li Ven: Van Fang, bugun peshindan keyin ishing bormi?" },
      { zh: "王芳：下午没事。现在几点？",                   py: "Wáng Fāng: Xiàwǔ méi shì. Xiànzài jǐ diǎn?",             uz: "Van Fang: Peshindan keyin bo'shman. Hozir necha soat?" },
      { zh: "李文：现在上午十点半，下午三点半下课。",       py: "Lǐ Wén: Xiànzài shàngwǔ shí diǎn bàn, xiàwǔ sān diǎn bàn xià kè.", uz: "Li Ven: Hozir tong 10:30, peshindan so'ng 3:30 da dars tugaydi." },
      { zh: "王芳：好！下课后我们去看电影吧！",             py: "Wáng Fāng: Hǎo! Xià kè hòu wǒmen qù kàn diànyǐng ba!",   uz: "Van Fang: Yaxshi! Dars tugagach kino ko'rgani boramiz!" },
      { zh: "李文：好主意！电影院在哪儿？",                 py: "Lǐ Wén: Hǎo zhǔyi! Diànyǐngyuàn zài nǎr?",               uz: "Li Ven: Zo'r fikr! Kinoteatr qayerda?" },
      { zh: "王芳：电影院在超市里面，坐公共汽车去。",       py: "Wáng Fāng: Diànyǐngyuàn zài chāoshì lǐmiàn, zuò gōnggòng qìchē qù.", uz: "Van Fang: Kinoteatr supermarket ichida, avtobus bilan boring." },
      { zh: "李文：好！下课后二十分钟见！",                 py: "Lǐ Wén: Hǎo! Xià kè hòu èrshí fēnzhōng jiàn!",           uz: "Li Ven: Yaxshi! Dars tugagandan 20 daqiqadan keyin ko'rishamiz!" },
      { zh: "王芳：我晚上六点下班，七点在电影院等你。",     py: "Wáng Fāng: Wǒ wǎnshang liù diǎn xiàbān, qī diǎn zài diànyǐngyuàn děng nǐ.", uz: "Van Fang: Men kechqurun 6 da ishdan qaytaman, 7 da kinoteatrda seni kutaman." },
    ]
  },
  questions: [
    { q: "Hozir necha soat?",                       opts: ["十点", "十点半", "三点", "六点"],        ans: 1 },
    { q: "Dars qachon tugaydi?",                    opts: ["下午三点", "下午三点半", "晚上六点", "晚上七点"], ans: 1 },
    { q: "Dars tugagach nima qilishadi?",           opts: ["去超市", "看电影", "吃晚饭", "在家里"],    ans: 1 },
    { q: "Kinoteatr qayerda?",                      opts: ["家里", "学校里", "超市里面", "医院里"],    ans: 2 },
    { q: "Van Fang qachon kutadi?",                 opts: ["六点", "六点半", "七点", "七点半"],        ans: 2 },
  ],
  fillBlanks: [
    { sentence: "现在上午十___半。",     answer: "点",    hint: "Soat so'zi" },
    { sentence: "下课___我们去看电影。", answer: "后",    hint: "...dan keyin" },
    { sentence: "电影院___超市里面。",   answer: "在",    hint: "Joylashuv fe'li" },
    { sentence: "二十分钟___见！",       answer: "后",    hint: "...dan keyin" },
    { sentence: "我们去看电影___！",     answer: "吧",    hint: "Taklif zarrachasi" },
  ]
};

// ============================================================
// 7-DARS: LISTENING MA'LUMOTLARI
// ============================================================
const LESSON7_LISTENING = {
  dialogs: [
    {
      title: "Dialog 1: Soat va reja",
      lines: [
        { speaker: "A", zh: "现在几点？",                           py: "Xiànzài jǐ diǎn?",                        uz: "Hozir necha soat?" },
        { speaker: "B", zh: "现在下午三点半。你几点下班？",         py: "Xiànzài xiàwǔ sān diǎn bàn. Nǐ jǐ diǎn xiàbān?", uz: "Hozir peshindan so'ng 3:30. Necha da ishdan qaytasan?" },
        { speaker: "A", zh: "我晚上六点下班。下班后去看电影吧！",   py: "Wǒ wǎnshang liù diǎn xiàbān. Xiàbān hòu qù kàn diànyǐng ba!", uz: "Kechqurun 6 da. Ishdan keyin kino ko'rgani boramiz!" },
        { speaker: "B", zh: "好！电影几点开始？",                   py: "Hǎo! Diànyǐng jǐ diǎn kāishǐ?",           uz: "Yaxshi! Film necha da boshlanadi?" },
        { speaker: "A", zh: "晚上七点半。我们六点半在电影院见吧。", py: "Wǎnshang qī diǎn bàn. Wǒmen liù diǎn bàn zài diànyǐngyuàn jiàn ba.", uz: "Kechqurun 7:30 da. 6:30 da kinoteatrda ko'rishamiz." },
      ],
      questions: [
        { q: "Hozir necha soat?",           opts: ["三点", "三点半", "六点", "七点半"],   ans: 1 },
        { q: "Film necha da boshlanadi?",   opts: ["六点", "六点半", "七点", "七点半"],   ans: 3 },
      ]
    },
    {
      title: "Dialog 2: Dars vaqti",
      lines: [
        { speaker: "A", zh: "你几点上课？",                         py: "Nǐ jǐ diǎn shàngkè?",                     uz: "Necha da darsing boshlanadi?" },
        { speaker: "B", zh: "早上八点上课，下午三点下课。",         py: "Zǎoshang bā diǎn shàngkè, xiàwǔ sān diǎn xià kè.", uz: "Ertalab 8 da boshlanadi, peshindan so'ng 3 da tugaydi." },
        { speaker: "A", zh: "下课后你在哪儿？",                     py: "Xià kè hòu nǐ zài nǎr?",                 uz: "Dars tugagach qayerda bo'lasan?" },
        { speaker: "B", zh: "下课后我在家里休息，晚上在家里看电影。", py: "Xià kè hòu wǒ zài jiā lǐ xiūxi, wǎnshang zài jiā lǐ kàn diànyǐng.", uz: "Dars tugagach uyda dam olaman, kechqurun uyda film ko'raman." },
      ],
      questions: [
        { q: "B ning darsi qachon boshlanadi?", opts: ["七点", "八点", "九点", "十点"],    ans: 1 },
        { q: "B kechqurun nima qiladi?",        opts: ["去超市", "在家里看电影", "去医院", "上班"], ans: 1 },
      ]
    }
  ],
  fillAudio: [
    { zh: "现在___点半。",         correct: "六",    options: ["六", "七", "八", "三"] },
    { zh: "下课___我去超市。",     correct: "后",    options: ["后", "前", "里", "在"] },
    { zh: "我在家___休息。",       correct: "里",    options: ["里", "后", "在", "的"] },
    { zh: "我们去看电影___！",     correct: "吧",    options: ["吧", "吗", "的", "了"] },
    { zh: "___上八点上课。",       correct: "早",    options: ["早", "晚", "下", "上"] },
    { zh: "二十分钟___见！",       correct: "后",    options: ["后", "前", "里", "在"] },
  ]
};

// ============================================================
// 6-DARS: READING MA'LUMOTLARI — 你的手机号是多少？
// ============================================================
const LESSON6_READING = {
  text: {
    title: "明天你去哪儿？",
    lines: [
      { zh: "李文：喂？王芳，你明天去哪儿？",               py: "Lǐ Wén: Wèi? Wáng Fāng, nǐ míngtiān qù nǎr?",           uz: "Li Ven: Allo? Van Fang, ertaga qayerga borasan?" },
      { zh: "王芳：我想去超市买东西。你呢？",               py: "Wáng Fāng: Wǒ xiǎng qù chāoshì mǎi dōngxi. Nǐ ne?",      uz: "Van Fang: Supermarketga xarid qilgani bormoqchiman. Sen-chi?" },
      { zh: "李文：我也想去！我想买一些牛奶和包子。",       py: "Lǐ Wén: Wǒ yě xiǎng qù! Wǒ xiǎng mǎi yīxiē niúnǎi hé bāozi.", uz: "Li Ven: Men ham bormoqchiman! Bir oz sut va bao-tzi sotib olmoqchiman." },
      { zh: "王芳：好！那边有一个超市，非常好。",           py: "Wáng Fāng: Hǎo! Nàbiān yǒu yī gè chāoshì, fēicháng hǎo.", uz: "Van Fang: Yaxshi! U tomonda juda yaxshi supermarket bor." },
      { zh: "李文：怎么去那边？坐出租车吗？",               py: "Lǐ Wén: Zěnme qù nàbiān? Zuò chūzūchē ma?",              uz: "Li Ven: U tomonga qanday borish kerak? Taksi bilanmi?" },
      { zh: "王芳：不用，坐公共汽车去。非常方便。",         py: "Wáng Fāng: Bú yòng, zuò gōnggòng qìchē qù. Fēicháng fāngbiàn.", uz: "Van Fang: Kerak emas, avtobus bilan boring. Juda qulay." },
      { zh: "李文：好的！晚上我们一起吃晚饭吧！",           py: "Lǐ Wén: Hǎo de! Wǎnshang wǒmen yīqǐ chī wǎnfàn ba!",    uz: "Li Ven: Yaxshi! Kechqurun birga kechki ovqat yeymiz!" },
      { zh: "王芳：好主意！那边的米饭和包子非常好吃！",     py: "Wáng Fāng: Hǎo zhǔyi! Nàbiān de mǐfàn hé bāozi fēicháng hǎochī!", uz: "Van Fang: Zo'r fikr! U yoqdagi guruch va bao-tzi juda mazali!" },
    ]
  },
  questions: [
    { q: "Van Fang ertaga qayerga bormoqchi?",          opts: ["超市", "学校", "法国", "医院"],              ans: 0 },
    { q: "Li Ven nima sotib olmoqchi?",                  opts: ["饺子和牛奶", "牛奶和包子", "米饭和牛奶", "包子和饺子"], ans: 1 },
    { q: "U tomonga qanday borish kerak?",               opts: ["坐出租车", "坐地铁", "坐公共汽车", "走路"],   ans: 2 },
    { q: "Kechqurun nima qilishadi?",                    opts: ["看电视", "买东西", "吃晚饭", "去超市"],        ans: 2 },
    { q: "U yoqdagi taomlar haqida nima aytildi?",      opts: ["很贵", "不好吃", "非常好吃", "一般"],          ans: 2 },
  ],
  fillBlanks: [
    { sentence: "我想___超市买东西。",     answer: "去",    hint: "Bormoq fe'li" },
    { sentence: "___么去那边？",           answer: "怎",    hint: "Qanday so'roq boshi" },
    { sentence: "坐公共汽___去。",         answer: "车",    hint: "Avtobus so'zining oxiri" },
    { sentence: "包子非常好___！",         answer: "吃",    hint: "Mazali (yeyishga yaxshi)" },
    { sentence: "晚上一起吃晚___吧！",     answer: "饭",    hint: "Kechki ovqat" },
  ]
};

// ============================================================
// 6-DARS: LISTENING MA'LUMOTLARI
// ============================================================
const LESSON6_LISTENING = {
  dialogs: [
    {
      title: "Dialog 1: Telefon raqami va reja",
      lines: [
        { speaker: "A", zh: "你的手机号是多少？",                   py: "Nǐ de shǒujī hào shì duōshao?",               uz: "Telefon raqaming necha?" },
        { speaker: "B", zh: "我的手机号是138-0013-8000。",          py: "Wǒ de shǒujī hào shì yāo sān bā...",          uz: "Mening raqamim 138-0013-8000." },
        { speaker: "A", zh: "明天你想去哪儿？",                     py: "Míngtiān nǐ xiǎng qù nǎr?",                   uz: "Ertaga qayerga bormoqchisan?" },
        { speaker: "B", zh: "我想去超市买一些东西。",               py: "Wǒ xiǎng qù chāoshì mǎi yīxiē dōngxi.",       uz: "Supermarketga xarid qilgani bormoqchiman." },
        { speaker: "A", zh: "怎么去？坐出租车吗？",                 py: "Zěnme qù? Zuò chūzūchē ma?",                  uz: "Qanday borish? Taksi bilanmi?" },
        { speaker: "B", zh: "不，坐公共汽车。非常方便！",           py: "Bù, zuò gōnggòng qìchē. Fēicháng fāngbiàn!", uz: "Yo'q, avtobus bilan. Juda qulay!" },
      ],
      questions: [
        { q: "B ertaga qayerga bormoqchi?",     opts: ["学校", "超市", "医院", "法国"],      ans: 1 },
        { q: "Qanday transport bilan boradi?",  opts: ["出租车", "地铁", "公共汽车", "飞机"], ans: 2 },
      ]
    },
    {
      title: "Dialog 2: Kechki ovqat",
      lines: [
        { speaker: "A", zh: "今晚你想吃什么？",                     py: "Jīn wǎn nǐ xiǎng chī shénme?",               uz: "Bu kech nima yemoqchisan?" },
        { speaker: "B", zh: "我想吃那边的包子，非常好吃！",         py: "Wǒ xiǎng chī nàbiān de bāozi, fēicháng hǎochī!", uz: "U yoqdagi bao-tzini yemoqchiman, juda mazali!" },
        { speaker: "A", zh: "还有米饭吗？",                         py: "Hái yǒu mǐfàn ma?",                           uz: "Guruch ham bormi?" },
        { speaker: "B", zh: "有！那边的米饭也非常好吃！",           py: "Yǒu! Nàbiān de mǐfàn yě fēicháng hǎochī!",   uz: "Bor! U yoqdagi guruch ham juda mazali!" },
        { speaker: "A", zh: "好，我们一起去吃晚饭！",               py: "Hǎo, wǒmen yīqǐ qù chī wǎnfàn!",             uz: "Yaxshi, birga kechki ovqat yeymiz!" },
      ],
      questions: [
        { q: "B nima yemoqchi?",          opts: ["饺子", "包子", "米饭", "面条儿"],  ans: 1 },
        { q: "U yoqdagi taomlar qanday?", opts: ["不好吃", "很贵", "非常好吃", "一般"], ans: 2 },
      ]
    }
  ],
  fillAudio: [
    { zh: "你___哪儿？",             correct: "去",    options: ["去", "来", "买", "吃"] },
    { zh: "坐出租___去。",           correct: "车",    options: ["车", "机", "路", "船"] },
    { zh: "包子非常好___！",         correct: "吃",    options: ["吃", "看", "听", "做"] },
    { zh: "___么去超市？",           correct: "怎",    options: ["怎", "哪", "什", "多"] },
    { zh: "我想买一些牛___。",       correct: "奶",    options: ["奶", "饭", "菜", "包"] },
    { zh: "那边___包子。",           correct: "有",    options: ["有", "是", "去", "买"] },
  ]
};

// ============================================================
// 2-DARS: READING MA'LUMOTLARI — 我叫李文
// ============================================================
const LESSON2_READING = {
  text: {
    title: "我叫李文 — Birinchi tanishuv",
    lines: [
      { zh: "李文：你好！请问，你叫什么名字？",        py: "Lǐ Wén: Nǐ hǎo! Qǐngwèn, nǐ jiào shénme míngzi?",   uz: "Li Ven: Salom! Uzr, ismingiz nima?" },
      { zh: "王芳：你好！我叫王芳。你呢？",           py: "Wáng Fāng: Nǐ hǎo! Wǒ jiào Wáng Fāng. Nǐ ne?",       uz: "Van Fang: Salom! Mening ismim Van Fang. Sen-chi?" },
      { zh: "李文：我叫李文。很高兴认识你！",         py: "Lǐ Wén: Wǒ jiào Lǐ Wén. Hěn gāoxìng rènshi nǐ!",    uz: "Li Ven: Mening ismim Li Ven. Seni tanishganımdan xursandman!" },
      { zh: "王芳：我也很高兴认识你！你是学生吗？",   py: "Wáng Fāng: Wǒ yě hěn gāoxìng rènshi nǐ! Nǐ shì xuéshēng ma?", uz: "Van Fang: Men ham xursandman! Sen o'quvchimisan?" },
      { zh: "李文：是，我是学生。你也是学生吗？",     py: "Lǐ Wén: Shì, wǒ shì xuéshēng. Nǐ yě shì xuéshēng ma?", uz: "Li Ven: Ha, o'quvchiman. Sen ham o'quvchimisan?" },
      { zh: "王芳：是，我也是学生。我们是同学！",     py: "Wáng Fāng: Shì, wǒ yě shì xuéshēng. Wǒmen shì tóngxué!", uz: "Van Fang: Ha, men ham o'quvchiman. Biz sinfdoshmiz!" },
      { zh: "李文：太好了！再见，王芳！",             py: "Lǐ Wén: Tài hǎo le! Zàijiàn, Wáng Fāng!",             uz: "Li Ven: Juda ajoyib! Xayr, Van Fang!" },
      { zh: "王芳：再见，李文！",                     py: "Wáng Fāng: Zàijiàn, Lǐ Wén!",                         uz: "Van Fang: Xayr, Li Ven!" },
    ]
  },
  questions: [
    { q: "Li Venning ismi nima?",              opts: ["王芳", "李文", "李明", "王文"],          ans: 1 },
    { q: "Van Fang kim?",                      opts: ["老师", "朋友", "学生", "同学"],          ans: 2 },
    { q: "Ular bir-birini tanishganda nima dedi?", opts: ["再见", "很高兴认识你", "对不起", "没关系"], ans: 1 },
    { q: "Ular orasidagi munosabat qanday?",   opts: ["朋友 (do'st)", "同学 (sinfdosh)", "老师和学生", "不认识"], ans: 1 },
  ],
  fillBlanks: [
    { sentence: "我___李文。",           answer: "叫",    hint: "Ism aytish fe'li" },
    { sentence: "你叫___名字？",         answer: "什么",  hint: "Nima so'roq olmoshi" },
    { sentence: "很高兴___你！",         answer: "认识",  hint: "Tanishmoq fe'li" },
    { sentence: "我___很高兴认识你。",   answer: "也",    hint: "'Ham' zarrachasi" },
    { sentence: "___，你叫什么名字？",   answer: "请问",  hint: "Muloyim savol ibora" },
  ]
};

// ============================================================
// 2-DARS: LISTENING MA'LUMOTLARI — 我叫李文
// ============================================================
const LESSON2_LISTENING = {
  dialogs: [
    {
      title: "Dialog 1: Tanishish",
      lines: [
        { speaker: "A", zh: "你好！请问，你叫什么名字？",   py: "Nǐ hǎo! Qǐngwèn, nǐ jiào shénme míngzi?",  uz: "Salom! Uzr, isming nima?" },
        { speaker: "B", zh: "我叫李文。你叫什么名字？",     py: "Wǒ jiào Lǐ Wén. Nǐ jiào shénme míngzi?",   uz: "Ismim Li Ven. Sening isming nima?" },
        { speaker: "A", zh: "我叫王芳。很高兴认识你！",     py: "Wǒ jiào Wáng Fāng. Hěn gāoxìng rènshi nǐ!", uz: "Ismim Van Fang. Seni tanishganımdan xursandman!" },
        { speaker: "B", zh: "我也很高兴认识你！",           py: "Wǒ yě hěn gāoxìng rènshi nǐ!",             uz: "Men ham xursandman!" },
      ],
      questions: [
        { q: "B ning ismi nima?",            opts: ["王芳", "李文", "李明", "王文"], ans: 1 },
        { q: "A ning ismi nima?",            opts: ["王芳", "李文", "李明", "王文"], ans: 0 },
      ]
    },
    {
      title: "Dialog 2: Uzr va kechirish",
      lines: [
        { speaker: "A", zh: "对不起！",             py: "Duìbuqǐ!",             uz: "Kechirasiz!" },
        { speaker: "B", zh: "没关系！没事。",       py: "Méi guānxi! Méi shì.", uz: "Arzimaydi! Hech gap yo'q." },
        { speaker: "A", zh: "请问，你叫什么名字？", py: "Qǐngwèn, nǐ jiào shénme míngzi?", uz: "Uzr, isming nima?" },
        { speaker: "B", zh: "我叫李文。你呢？",     py: "Wǒ jiào Lǐ Wén. Nǐ ne?",          uz: "Ismim Li Ven. Sen-chi?" },
        { speaker: "A", zh: "我叫王芳。",           py: "Wǒ jiào Wáng Fāng.",               uz: "Ismim Van Fang." },
      ],
      questions: [
        { q: "A birinchi nima dedi?",        opts: ["你好", "对不起", "没关系", "请问"], ans: 1 },
        { q: "B qanday javob berdi?",        opts: ["对不起", "谢谢", "没关系", "再见"], ans: 2 },
      ]
    }
  ],
  fillAudio: [
    { zh: "我___李文。",             correct: "叫",    options: ["叫", "是", "好", "认识"] },
    { zh: "你叫___名字？",           correct: "什么",  options: ["什么", "名字", "我", "叫"] },
    { zh: "很高兴___你！",           correct: "认识",  options: ["认识", "叫", "是", "好"] },
    { zh: "我___很高兴认识你。",     correct: "也",    options: ["也", "不", "是", "叫"] },
    { zh: "___，你叫什么名字？",     correct: "请问",  options: ["请问", "对不起", "没关系", "再见"] },
  ]
};
// ============================================================
const LESSON1_READING = {
  text: {
    title: "AI 小语 教室里",
    lines: [
      { zh: "老师：同学们好！", py: "Lǎoshī: Tóngxuémen hǎo!", uz: "O'qituvchi: Sinfdoshlar, salom!" },
      { zh: "学生们：老师好！", py: "Xuéshēngmen: Lǎoshī hǎo!", uz: "O'quvchilar: O'qituvchi, salom!" },
      { zh: "老师：大家好！我是你们的老师。", py: "Lǎoshī: Dàjiā hǎo! Wǒ shì nǐmen de lǎoshī.", uz: "O'qituvchi: Hammaga salom! Men sizlarning o'qituvchingizman." },
      { zh: "学生A：老师，您好！我是学生。", py: "Xuéshēng A: Lǎoshī, nín hǎo! Wǒ shì xuéshēng.", uz: "O'quvchi A: O'qituvchi, salom! Men o'quvchiman." },
      { zh: "老师：谢谢你们！", py: "Lǎoshī: Xièxie nǐmen!", uz: "O'qituvchi: Sizlarga rahmat!" },
      { zh: "学生们：不客气！再见，老师！", py: "Xuéshēngmen: Bù kèqi! Zàijiàn, lǎoshī!", uz: "O'quvchilar: Arzimaydi! Xayr, o'qituvchi!" },
      { zh: "老师：再见！", py: "Lǎoshī: Zàijiàn!", uz: "O'qituvchi: Xayr!" },
    ]
  },
  questions: [
    { q: "O'qituvchi o'quvchilarga qanday salomlashdi?", opts: ["同学们好！", "大家再见！", "谢谢你们！", "不客气！"], ans: 0 },
    { q: "O'quvchi A o'qituvchiga qanday murojaat qildi?", opts: ["你好", "您好", "大家好", "再见"], ans: 1 },
    { q: "O'qituvchi nima dedi: 'Men sizlarning ...'?", opts: ["学生", "同学", "老师", "大家"], ans: 2 },
  ],
  fillBlanks: [
    { sentence: "老师，___ 好！", answer: "您", hint: "Hurmatli murojaat" },
    { sentence: "谢谢！— ___！", answer: "不客气", hint: "Javob so'z" },
    { sentence: "同学___，再见！", answer: "们", hint: "Ko'plik qo'shimchasi" },
    { sentence: "大家___！", answer: "好", hint: "Salomlashish" },
  ]
};

// ============================================================
// 1-DARS: LISTENING MA'LUMOTLARI
// ============================================================
const LESSON1_LISTENING = {
  dialogs: [
    {
      title: "Dialog 1: Sinf salomlashuvi",
      lines: [
        { speaker: "老师", zh: "同学们好！", py: "Tóngxuémen hǎo!", uz: "Sinfdoshlar, salom!" },
        { speaker: "学生", zh: "老师好！", py: "Lǎoshī hǎo!", uz: "O'qituvchi, salom!" },
        { speaker: "老师", zh: "大家是学生吗？", py: "Dàjiā shì xuéshēng ma?", uz: "Hammangiz o'quvchimisizlar?" },
        { speaker: "学生", zh: "是，我们是学生！", py: "Shì, wǒmen shì xuéshēng!", uz: "Ha, biz o'quvchimiz!" },
      ],
      questions: [
        { q: "O'qituvchi birinchi nima dedi?", opts: ["老师好", "同学们好", "大家好", "再见"], ans: 1 },
        { q: "O'quvchilar o'zlari haqida nima dedi?", opts: ["我们是老师", "我们是同学", "我们是学生", "我们好"], ans: 2 },
      ]
    },
    {
      title: "Dialog 2: Xayrlashuv",
      lines: [
        { speaker: "学生A", zh: "老师，谢谢您！", py: "Lǎoshī, xièxie nín!", uz: "O'qituvchi, sizga rahmat!" },
        { speaker: "老师", zh: "不客气！你们是好学生。", py: "Bù kèqi! Nǐmen shì hǎo xuéshēng.", uz: "Arzimaydi! Sizlar yaxshi o'quvchilarsiz." },
        { speaker: "学生A", zh: "老师，再见！", py: "Lǎoshī, zàijiàn!", uz: "O'qituvchi, xayr!" },
        { speaker: "老师", zh: "再见！同学们，再见！", py: "Zàijiàn! Tóngxuémen, zàijiàn!", uz: "Xayr! Sinfdoshlar, xayr!" },
      ],
      questions: [
        { q: "O'quvchi A o'qituvchiga nima dedi?", opts: ["你好", "再见", "谢谢您", "不客气"], ans: 2 },
        { q: "O'qituvchi o'quvchilar haqida nima dedi?", opts: ["你们是老师", "你们是好学生", "你们是同学", "你们好"], ans: 1 },
      ]
    }
  ],
  // Eshitib to'ldirish o'yini
  fillAudio: [
    { zh: "___好！", correct: "你", options: ["你", "她", "我", "再"] },
    { zh: "谢谢___！", correct: "你", options: ["你", "们", "好", "见"] },
    { zh: "同学___好！", correct: "们", options: ["们", "你", "再", "不"] },
    { zh: "___见！", correct: "再", options: ["再", "好", "谢", "不"] },
    { zh: "不___气！", correct: "客", options: ["客", "好", "再", "谢"] },
  ]
};

// ============================================================
// 3-DARS: READING MA'LUMOTLARI — 我是中国人
// ============================================================
const LESSON3_READING = {
  text: {
    title: "我是中国人 — Telefon suhbati",
    lines: [
      { zh: "李文：喂？你好！",                       py: "Lǐ Wén: Wèi? Nǐ hǎo!",                         uz: "Li Ven: Allo? Salom!" },
      { zh: "王芳：你好，李文！你还忙吗？",           py: "Wáng Fāng: Nǐ hǎo, Lǐ Wén! Nǐ hái máng ma?",  uz: "Van Fang: Salom, Li Ven! Hali ham bandmisan?" },
      { zh: "李文：对，我太忙了！",                   py: "Lǐ Wén: Duì, wǒ tài máng le!",                 uz: "Li Ven: To'g'ri, men juda bandman!" },
      { zh: "王芳：这是谁的女朋友？她是哪国人？",     py: "Wáng Fāng: Zhè shì shuí de nǚpéngyou? Tā shì nǎ guó rén?", uz: "Van Fang: Bu kimning sevgilisi? U qaysi mamlakatdan?" },
      { zh: "李文：她是我的姐姐，不是我的女朋友！她是中国人。", py: "Lǐ Wén: Tā shì wǒ de jiějie, bú shì wǒ de nǚpéngyou! Tā shì Zhōngguórén.", uz: "Li Ven: U mening opam, sevgilim emas! U xitoylik." },
      { zh: "王芳：哦！她工作忙吗？",                 py: "Wáng Fāng: Ó! Tā gōngzuò máng ma?",             uz: "Van Fang: Voy! Uning ishi bandmi?" },
      { zh: "李文：她也很忙。她想去法国工作。",       py: "Lǐ Wén: Tā yě hěn máng. Tā xiǎng qù Fǎguó gōngzuò.", uz: "Li Ven: U ham juda band. U Fransiyaga ishlashga bormoqchi." },
      { zh: "王芳：太好了！我也想学法语！再见！",     py: "Wáng Fāng: Tài hǎo le! Wǒ yě xiǎng xué Fǎyǔ! Zàijiàn!", uz: "Van Fang: Juda zo'r! Men ham fransuz tilini o'rganmoqchiman! Xayr!" },
      { zh: "李文：再见！",                           py: "Lǐ Wén: Zàijiàn!",                              uz: "Li Ven: Xayr!" },
    ]
  },
  questions: [
    { q: "Li Ven hozir qanday?",                        opts: ["很轻松", "太忙了", "很高兴", "没事"],      ans: 1 },
    { q: "Li Venning opasi qaysi mamlakatdan?",         opts: ["法国", "泰国", "中国", "美国"],            ans: 2 },
    { q: "Rasmda ko'ringan ayol kim?",                  opts: ["女朋友", "妈妈", "姐姐", "老师"],          ans: 2 },
    { q: "Li Venning opasi qayerga bormoqchi?",         opts: ["中国", "泰国", "法国", "美国"],            ans: 2 },
    { q: "Van Fang nima o'rganmoqchi?",                 opts: ["中文", "法语", "英语", "日语"],            ans: 1 },
  ],
  fillBlanks: [
    { sentence: "她是我的___，不是女朋友！",   answer: "姐姐",  hint: "Opa" },
    { sentence: "她是___国人。",               answer: "中",    hint: "Xitoy" },
    { sentence: "她___很忙。",                 answer: "也",    hint: "'Ham' zarrachasi" },
    { sentence: "我___忙了！",                 answer: "太",    hint: "Juda (emotsional)" },
    { sentence: "她___去法国工作。",           answer: "想",    hint: "Xohlamoq" },
  ]
};

// ============================================================
// 3-DARS: LISTENING MA'LUMOTLARI — 我是中国人
// ============================================================
const LESSON3_LISTENING = {
  dialogs: [
    {
      title: "Dialog 1: Millat so'rash",
      lines: [
        { speaker: "A",  zh: "请问，你是哪国人？",         py: "Qǐngwèn, nǐ shì nǎ guó rén?",        uz: "Uzr, siz qaysi mamlakatdansiz?" },
        { speaker: "B",  zh: "我是中国人。你呢？",         py: "Wǒ shì Zhōngguórén. Nǐ ne?",          uz: "Men xitoylikman. Sen-chi?" },
        { speaker: "A",  zh: "我是法国人。",               py: "Wǒ shì Fǎguórén.",                    uz: "Men frantsuzman." },
        { speaker: "B",  zh: "太好了！你学中文吗？",       py: "Tài hǎo le! Nǐ xué Zhōngwén ma?",     uz: "Juda zo'r! Sen xitoy tilini o'rganasanmi?" },
        { speaker: "A",  zh: "是，我很想学中文！",         py: "Shì, wǒ hěn xiǎng xué Zhōngwén!",     uz: "Ha, men xitoy tilini juda o'rganmoqchiman!" },
      ],
      questions: [
        { q: "B qaysi mamlakatdan?",          opts: ["法国", "泰国", "中国", "美国"],  ans: 2 },
        { q: "A nima o'rganmoqchi?",          opts: ["法语", "中文", "英语", "日语"],  ans: 1 },
      ]
    },
    {
      title: "Dialog 2: Opasi haqida",
      lines: [
        { speaker: "王芳", zh: "喂？你好！这是谁？",           py: "Wèi? Nǐ hǎo! Zhè shì shuí?",              uz: "Allo? Salom! Bu kim?" },
        { speaker: "李文", zh: "我是李文。这是我的姐姐。",     py: "Wǒ shì Lǐ Wén. Zhè shì wǒ de jiějie.",    uz: "Men Li Venman. Bu mening opam." },
        { speaker: "王芳", zh: "她是哪国人？",                 py: "Tā shì nǎ guó rén?",                       uz: "U qaysi mamlakatdan?" },
        { speaker: "李文", zh: "她是中国人。她工作很忙。",     py: "Tā shì Zhōngguórén. Tā gōngzuò hěn máng.", uz: "U xitoylik. Uning ishi juda band." },
        { speaker: "王芳", zh: "对，我们都很忙！再见！",       py: "Duì, wǒmen dōu hěn máng! Zàijiàn!",        uz: "To'g'ri, biz hammamiz bandmiz! Xayr!" },
      ],
      questions: [
        { q: "Li Venning opasi qayerdan?",     opts: ["法国", "泰国", "中国", "美国"],          ans: 2 },
        { q: "Van Fang oxirida nima dedi?",    opts: ["太好了", "我们都很忙", "很高兴认识你", "没关系"], ans: 1 },
      ]
    }
  ],
  fillAudio: [
    { zh: "她是___国人。",       correct: "中",    options: ["中", "法", "泰", "美"] },
    { zh: "你是___国人？",       correct: "哪",    options: ["哪", "什么", "谁", "这"] },
    { zh: "___？你好！",         correct: "喂",    options: ["喂", "你", "对", "太"] },
    { zh: "我___去法国。",       correct: "想",    options: ["想", "是", "叫", "有"] },
    { zh: "太好___！",           correct: "了",    options: ["了", "吗", "的", "也"] },
    { zh: "她___忙。",           correct: "也",    options: ["也", "不", "很", "太"] },
  ]
};

// ============================================================
// 4-DARS: READING MA'LUMOTLARI — 我有两个孩子
// ============================================================
const LESSON4_READING = {
  text: {
    title: "我的家 — Mening oilam",
    lines: [
      { zh: "王芳：李文，你家有几口人？",               py: "Wáng Fāng: Lǐ Wén, nǐ jiā yǒu jǐ kǒu rén?",          uz: "Van Fang: Li Ven, oilangda necha nafar bor?" },
      { zh: "李文：我家有五口人。爸爸、妈妈、哥哥、妹妹和我。", py: "Lǐ Wén: Wǒ jiā yǒu wǔ kǒu rén. Bàba, māma, gēge, mèimei hé wǒ.", uz: "Li Ven: Oilamda besh nafar bor. Ota, ona, aka, singil va men." },
      { zh: "王芳：你哥哥多大了？",                     py: "Wáng Fāng: Nǐ gēge duō dà le?",                       uz: "Van Fang: Akang necha yoshda?" },
      { zh: "李文：他今年二十五岁。他有一个儿子。",     py: "Lǐ Wén: Tā jīnnián èrshíwǔ suì. Tā yǒu yī gè érzi.", uz: "Li Ven: U bu yil yigirma besh yoshda. Uning bir o'g'li bor." },
      { zh: "王芳：孩子几岁了？",                       py: "Wáng Fāng: Háizi jǐ suì le?",                         uz: "Van Fang: Bola necha yoshda?" },
      { zh: "李文：他今年三岁，太可爱了！你呢？你有哥哥吗？", py: "Lǐ Wén: Tā jīnnián sān suì, tài kě'ài le! Nǐ ne? Nǐ yǒu gēge ma?", uz: "Li Ven: U bu yil uch yoshda, juda sochiq! Sen-chi? Akang bormi?" },
      { zh: "王芳：没有，我没有哥哥。我只有一个妹妹。", py: "Wáng Fāng: Méiyǒu, wǒ méiyǒu gēge. Wǒ zhǐ yǒu yī gè mèimei.", uz: "Van Fang: Yo'q, akam yo'q. Mening faqat bir singlim bor." },
      { zh: "李文：你妹妹多大了？",                     py: "Lǐ Wén: Nǐ mèimei duō dà le?",                       uz: "Li Ven: Singling necha yoshda?" },
      { zh: "王芳：她今年十八岁，是学生。",             py: "Wáng Fāng: Tā jīnnián shíbā suì, shì xuéshēng.",      uz: "Van Fang: U bu yil o'n sakkiz yoshda, o'quvchi." },
    ]
  },
  questions: [
    { q: "Li Venning oilasida necha nafar bor?",       opts: ["三口人", "四口人", "五口人", "六口人"],   ans: 2 },
    { q: "Li Venning akasining o'g'li necha yoshda?",  opts: ["一岁", "两岁", "三岁", "四岁"],           ans: 2 },
    { q: "Van Fangning akasi bormi?",                  opts: ["Ha, bor", "Yo'q, yo'q", "Bilmayman", "Ikki aka"], ans: 1 },
    { q: "Van Fangning singlisi kim?",                 opts: ["老师", "学生", "工作", "孩子"],           ans: 1 },
    { q: "Van Fangning singlisi necha yoshda?",        opts: ["十六岁", "十七岁", "十八岁", "十九岁"],   ans: 2 },
  ],
  fillBlanks: [
    { sentence: "我家有五___人。",       answer: "口",   hint: "Oila a'zolari birligi" },
    { sentence: "他今年三___。",         answer: "岁",   hint: "Yosh so'zi" },
    { sentence: "我___有哥哥。",         answer: "没",   hint: "Yo'q (有 inkori birinchi qismi)" },
    { sentence: "爸爸、妈妈___我。",     answer: "和",   hint: "Va / bilan" },
    { sentence: "你多大___？",           answer: "了",   hint: "Yosh savol zarrachasi" },
  ]
};

// ============================================================
// 4-DARS: LISTENING MA'LUMOTLARI — 我有两个孩子
// ============================================================
const LESSON4_LISTENING = {
  dialogs: [
    {
      title: "Dialog 1: Oila haqida",
      lines: [
        { speaker: "A", zh: "你有孩子吗？",                   py: "Nǐ yǒu háizi ma?",                     uz: "Sening farzanding bormi?" },
        { speaker: "B", zh: "有！我有两个孩子。一个儿子，一个女儿。", py: "Yǒu! Wǒ yǒu liǎng gè háizi. Yī gè érzi, yī gè nǚ'ér.", uz: "Bor! Mening ikki farzandim bor. Bir o'g'il, bir qiz." },
        { speaker: "A", zh: "孩子们多大了？",                 py: "Háizimen duō dà le?",                   uz: "Bolalar necha yoshda?" },
        { speaker: "B", zh: "儿子今年八岁，女儿今年五岁。",   py: "Érzi jīnnián bā suì, nǚ'ér jīnnián wǔ suì.", uz: "O'g'il bu yil sakkiz, qiz bu yil besh yoshda." },
        { speaker: "A", zh: "太好了！你呢？你有哥哥吗？",     py: "Tài hǎo le! Nǐ ne? Nǐ yǒu gēge ma?",  uz: "Juda zo'r! Sen-chi? Akang bormi?" },
        { speaker: "B", zh: "没有，我没有哥哥，只有妹妹。",   py: "Méiyǒu, wǒ méiyǒu gēge, zhǐ yǒu mèimei.", uz: "Yo'q, akam yo'q, faqat singlim bor." },
      ],
      questions: [
        { q: "B ning nechta farzandi bor?",      opts: ["Bitta", "Ikkita", "Uchtа", "Yo'q"],    ans: 1 },
        { q: "O'g'il necha yoshda?",             opts: ["5 yosh", "6 yosh", "7 yosh", "8 yosh"], ans: 3 },
      ]
    },
    {
      title: "Dialog 2: Sinfdosh oilasi",
      lines: [
        { speaker: "老师", zh: "同学们，你们家有几口人？",           py: "Tóngxuémen, nǐmen jiā yǒu jǐ kǒu rén?",       uz: "Sinfdoshlar, oilangizda necha nafar bor?" },
        { speaker: "学生A", zh: "老师，我家有四口人。爸爸、妈妈、妹妹和我。", py: "Lǎoshī, wǒ jiā yǒu sì kǒu rén. Bàba, māma, mèimei hé wǒ.", uz: "O'qituvchi, oilamda to'rt nafar. Ota, ona, singil va men." },
        { speaker: "学生B", zh: "我家有三口人。我没有哥哥，也没有妹妹。", py: "Wǒ jiā yǒu sān kǒu rén. Wǒ méiyǒu gēge, yě méiyǒu mèimei.", uz: "Oilamda uch nafar. Akam ham yo'q, singlim ham yo'q." },
        { speaker: "老师", zh: "好的！我家有五口人。我有两个儿子和一个女儿。", py: "Hǎo de! Wǒ jiā yǒu wǔ kǒu rén. Wǒ yǒu liǎng gè érzi hé yī gè nǚ'ér.", uz: "Yaxshi! Oilamda besh nafar. Mening ikki o'g'lim va bir qizim bor." },
      ],
      questions: [
        { q: "A ning oilasida necha nafar?",     opts: ["3 nafar", "4 nafar", "5 nafar", "6 nafar"],  ans: 1 },
        { q: "O'qituvchining nechta farzandi bor?", opts: ["2 ta", "3 ta", "4 ta", "5 ta"],           ans: 1 },
      ]
    }
  ],
  fillAudio: [
    { zh: "你___孩子吗？",         correct: "有",    options: ["有", "是", "叫", "想"] },
    { zh: "我___有哥哥。",         correct: "没",    options: ["没", "不", "也", "都"] },
    { zh: "他今年八___。",         correct: "岁",    options: ["岁", "口", "个", "大"] },
    { zh: "你家有几___人？",       correct: "口",    options: ["口", "个", "岁", "大"] },
    { zh: "爸爸___妈妈。",         correct: "和",    options: ["和", "也", "都", "呢"] },
    { zh: "你多大___？",           correct: "了",    options: ["了", "吗", "呢", "的"] },
  ]
};

// ============================================================
// 5-DARS: READING MA'LUMOTLARI — 今天我休息
// ============================================================
const LESSON5_READING = {
  text: {
    title: "今天我休息 — Dam olish kuni",
    lines: [
      { zh: "王芳：喂？李文，今天星期几？",                   py: "Wáng Fāng: Wèi? Lǐ Wén, jīntiān xīngqī jǐ?",              uz: "Van Fang: Allo? Li Ven, bugun haftaning nechanchi kuni?" },
      { zh: "李文：今天星期日，我不上班。今天我休息！",       py: "Lǐ Wén: Jīntiān xīngqīrì, wǒ bù shàngbān. Jīntiān wǒ xiūxi!", uz: "Li Ven: Bugun yakshanba, ishga bormayman. Bugun dam olaman!" },
      { zh: "王芳：太好了！你今天做什么？",                   py: "Wáng Fāng: Tài hǎo le! Nǐ jīntiān zuò shénme?",            uz: "Van Fang: Juda zo'r! Bugun nima qilasan?" },
      { zh: "李文：我会做饭。我想做饺子和面条儿。",           py: "Lǐ Wén: Wǒ huì zuòfàn. Wǒ xiǎng zuò jiǎozi hé miàntiáor.", uz: "Li Ven: Men ovqat pishira olaman. Chuchvara va lapsha qilmoqchiman." },
      { zh: "王芳：你会做饺子吗？真的吗？",                   py: "Wáng Fāng: Nǐ huì zuò jiǎozi ma? Zhēn de ma?",             uz: "Van Fang: Chuchvara qila olasanmi? Rostanmi?" },
      { zh: "李文：是！我喜欢做饺子。你看，这是我的新电脑。",py: "Lǐ Wén: Shì! Wǒ xǐhuan zuò jiǎozi. Nǐ kàn, zhè shì wǒ de xīn diànnǎo.", uz: "Li Ven: Ha! Men chuchvara qilishni sevaman. Qara, bu mening yangi kompyuterim." },
      { zh: "王芳：哇，真好看！它多少钱？",                   py: "Wáng Fāng: Wā, zhēn hǎokàn! Tā duōshao qián?",            uz: "Van Fang: Voy, haqiqatan chiroyli! U qancha turadi?" },
      { zh: "李文：不太贵。我很喜欢它！",                     py: "Lǐ Wén: Bú tài guì. Wǒ hěn xǐhuan tā!",                  uz: "Li Ven: Unchalik qimmat emas. Men uni juda yaxshi ko'raman!" },
    ]
  },
  questions: [
    { q: "Bugun haftaning qaysi kuni?",           opts: ["星期六", "星期日", "星期一", "星期五"],       ans: 1 },
    { q: "Li Ven bugun nima qilmoqchi?",          opts: ["上班", "休息和做饭", "看电视", "买电脑"],      ans: 1 },
    { q: "Li Ven nima tayyorlaydi?",              opts: ["面条儿", "饺子", "饺子和面条儿", "菜"],        ans: 2 },
    { q: "Yangi narsa nima?",                     opts: ["手机", "书", "电脑", "饺子"],                 ans: 2 },
    { q: "Li Ven kompyuter haqida nima dedi?",    opts: ["很贵", "不太贵", "太便宜了", "不好看"],        ans: 1 },
  ],
  fillBlanks: [
    { sentence: "今天___期日，我休息。",     answer: "星",    hint: "Hafta so'zining birinchi qismi" },
    { sentence: "我___做饺子。",             answer: "会",    hint: "Qila olmoq (mahorat)" },
    { sentence: "这是我的___电脑。",         answer: "新",    hint: "Yangi" },
    { sentence: "它___好看！",               answer: "真",    hint: "Haqiqatan" },
    { sentence: "我很___它！",               answer: "喜欢",  hint: "Yaxshi ko'rmoq" },
  ]
};

// ============================================================
// 5-DARS: LISTENING MA'LUMOTLARI — 今天我休息
// ============================================================
const LESSON5_LISTENING = {
  dialogs: [
    {
      title: "Dialog 1: Dam olish kuni rejasi",
      lines: [
        { speaker: "A", zh: "今天星期几？",                   py: "Jīntiān xīngqī jǐ?",                   uz: "Bugun haftaning nechanchi kuni?" },
        { speaker: "B", zh: "今天星期日。你上班吗？",         py: "Jīntiān xīngqīrì. Nǐ shàngbān ma?",    uz: "Bugun yakshanba. Ishga borasanmi?" },
        { speaker: "A", zh: "不，今天我休息。我想做饭。",     py: "Bù, jīntiān wǒ xiūxi. Wǒ xiǎng zuòfàn.", uz: "Yo'q, bugun dam olaman. Ovqat pishirmoqchiman." },
        { speaker: "B", zh: "你会做什么？",                   py: "Nǐ huì zuò shénme?",                   uz: "Nima qila olasan?" },
        { speaker: "A", zh: "我会做饺子！我很喜欢做饺子。",   py: "Wǒ huì zuò jiǎozi! Wǒ hěn xǐhuan zuò jiǎozi.", uz: "Men chuchvara qila olaman! Chuchvara qilishni juda sevaman." },
        { speaker: "B", zh: "真的吗？太好了！",               py: "Zhēn de ma? Tài hǎo le!",               uz: "Rostanmi? Juda zo'r!" },
      ],
      questions: [
        { q: "Bugun qaysi kun?",                  opts: ["星期六", "星期日", "星期一", "星期三"],   ans: 1 },
        { q: "A bugun nima qilmoqchi?",           opts: ["上班", "休息和做饭", "看电视", "下班"],   ans: 1 },
      ]
    },
    {
      title: "Dialog 2: Yangi kompyuter",
      lines: [
        { speaker: "A", zh: "你看！这是我的新电脑。",         py: "Nǐ kàn! Zhè shì wǒ de xīn diànnǎo.",   uz: "Qara! Bu mening yangi kompyuterim." },
        { speaker: "B", zh: "哇！真好看！你喜欢它吗？",       py: "Wā! Zhēn hǎokàn! Nǐ xǐhuan tā ma?",    uz: "Voy! Haqiqatan chiroyli! Uni yaxshi ko'rasanmi?" },
        { speaker: "A", zh: "是，我很喜欢它！",               py: "Shì, wǒ hěn xǐhuan tā!",               uz: "Ha, men uni juda yaxshi ko'raman!" },
        { speaker: "B", zh: "你今天下班后买的吗？",           py: "Nǐ jīntiān xiàbān hòu mǎi de ma?",     uz: "Bugun ishdan qaytgach oldingmi?" },
        { speaker: "A", zh: "是！今天我下班后买了一些菜和这个电脑。", py: "Shì! Jīntiān wǒ xiàbān hòu mǎile yīxiē cài hé zhège diànnǎo.", uz: "Ha! Bugun ishdan qaytgach bir oz sabzavot va bu kompyuterni oldim." },
      ],
      questions: [
        { q: "Yangi narsa nima?",                 opts: ["手机", "书", "电脑", "菜"],              ans: 2 },
        { q: "A yana nima sotib oldi?",           opts: ["饺子", "面条儿", "菜", "书"],            ans: 2 },
      ]
    }
  ],
  fillAudio: [
    { zh: "今天___期日。",         correct: "星",    options: ["星", "月", "号", "日"] },
    { zh: "我___做饺子。",         correct: "会",    options: ["会", "想", "喜", "有"] },
    { zh: "我___做饭。",           correct: "喜欢",  options: ["喜欢", "会做", "休息", "上班"] },
    { zh: "这___真好看！",         correct: "真",    options: ["真", "很", "太", "也"] },
    { zh: "今天我___息。",         correct: "休",    options: ["休", "上", "下", "做"] },
    { zh: "我___它！",             correct: "喜欢",  options: ["喜欢", "会做", "休息", "看"] },
  ]
};

// ============================================================
// SPEAKING & WRITING MA'LUMOTLARI (barcha 5 dars)
// ============================================================
const LESSONS_SPEAKING = {
  1: {
    phrases: [
      { zh: "你好！",              py: "Nǐ hǎo!",              uz: "Salom!" },
      { zh: "大家好！",            py: "Dàjiā hǎo!",           uz: "Hammaga salom!" },
      { zh: "老师好！",            py: "Lǎoshī hǎo!",          uz: "O'qituvchi, salom!" },
      { zh: "谢谢你！",            py: "Xièxie nǐ!",           uz: "Senga rahmat!" },
      { zh: "不客气！",            py: "Bù kèqi!",             uz: "Arzimaydi!" },
      { zh: "再见！",              py: "Zàijiàn!",             uz: "Xayr!" },
      { zh: "您好！",              py: "Nín hǎo!",             uz: "Salom! (hurmatli)" },
      { zh: "同学们好！",          py: "Tóngxuémen hǎo!",     uz: "Sinfdoshlar, salom!" },
    ],
    dialog: [
      { role: "A", zh: "你好！", py: "Nǐ hǎo!" },
      { role: "B", zh: "你好！谢谢！", py: "Nǐ hǎo! Xièxie!" },
      { role: "A", zh: "不客气！再见！", py: "Bù kèqi! Zàijiàn!" },
      { role: "B", zh: "再见！", py: "Zàijiàn!" },
    ],
    topic: "O'zingizni sinfdoshlaringizga tanishtiring va salomlashing"
  },
  2: {
    phrases: [
      { zh: "请问，你叫什么名字？", py: "Qǐngwèn, nǐ jiào shénme míngzi?", uz: "Uzr, isming nima?" },
      { zh: "我叫李文。",          py: "Wǒ jiào Lǐ Wén.",      uz: "Mening ismim Li Ven." },
      { zh: "很高兴认识你！",      py: "Hěn gāoxìng rènshi nǐ!", uz: "Seni tanishganımdan xursandman!" },
      { zh: "我也很高兴认识你！",  py: "Wǒ yě hěn gāoxìng rènshi nǐ!", uz: "Men ham xursandman!" },
      { zh: "对不起！",            py: "Duìbuqǐ!",             uz: "Kechirasiz!" },
      { zh: "没关系！",            py: "Méi guānxi!",          uz: "Arzimaydi!" },
      { zh: "没事！",              py: "Méi shì!",             uz: "Hech gap yo'q!" },
    ],
    dialog: [
      { role: "A", zh: "请问，你叫什么名字？", py: "Qǐngwèn, nǐ jiào shénme míngzi?" },
      { role: "B", zh: "我叫王芳。你呢？", py: "Wǒ jiào Wáng Fāng. Nǐ ne?" },
      { role: "A", zh: "我叫李文。很高兴认识你！", py: "Wǒ jiào Lǐ Wén. Hěn gāoxìng rènshi nǐ!" },
      { role: "B", zh: "我也很高兴认识你！", py: "Wǒ yě hěn gāoxìng rènshi nǐ!" },
    ],
    topic: "Do'stingiz bilan tanishing — ism so'rang va o'zingizni tanishtiring"
  },
  3: {
    phrases: [
      { zh: "你是哪国人？",        py: "Nǐ shì nǎ guó rén?",  uz: "Qaysi mamlakatdansan?" },
      { zh: "我是中国人。",        py: "Wǒ shì Zhōngguórén.", uz: "Men xitoylikman." },
      { zh: "她是我的姐姐。",      py: "Tā shì wǒ de jiějie.", uz: "U mening opam." },
      { zh: "喂？你好！",          py: "Wèi? Nǐ hǎo!",       uz: "Allo? Salom!" },
      { zh: "你工作忙吗？",        py: "Nǐ gōngzuò máng ma?", uz: "Ishlarda bandsizmi?" },
      { zh: "对，我太忙了！",      py: "Duì, wǒ tài máng le!", uz: "To'g'ri, juda bandman!" },
      { zh: "我想学中文。",        py: "Wǒ xiǎng xué Zhōngwén.", uz: "Men xitoy tilini o'rganmoqchiman." },
    ],
    dialog: [
      { role: "A", zh: "请问，你是哪国人？", py: "Qǐngwèn, nǐ shì nǎ guó rén?" },
      { role: "B", zh: "我是中国人。你呢？", py: "Wǒ shì Zhōngguórén. Nǐ ne?" },
      { role: "A", zh: "我是法国人。我想学中文！", py: "Wǒ shì Fǎguórén. Wǒ xiǎng xué Zhōngwén!" },
      { role: "B", zh: "太好了！欢迎！", py: "Tài hǎo le! Huānyíng!" },
    ],
    topic: "Millatingizni ayting va qaysi tilni o'rganmoqchi ekanligingizni biliding"
  },
  4: {
    phrases: [
      { zh: "你家有几口人？",      py: "Nǐ jiā yǒu jǐ kǒu rén?", uz: "Oilangda necha nafar?" },
      { zh: "我家有四口人。",      py: "Wǒ jiā yǒu sì kǒu rén.", uz: "Oilamda to'rt nafar." },
      { zh: "我有两个孩子。",      py: "Wǒ yǒu liǎng gè háizi.", uz: "Ikki farzandim bor." },
      { zh: "你多大了？",          py: "Nǐ duō dà le?",          uz: "Necha yoshdasiz?" },
      { zh: "我今年三十岁。",      py: "Wǒ jīnnián sānshí suì.", uz: "Bu yil o'ttiz yoshdaman." },
      { zh: "我没有哥哥。",        py: "Wǒ méiyǒu gēge.",        uz: "Mening akam yo'q." },
      { zh: "爸爸和妈妈。",        py: "Bàba hé māma.",          uz: "Ota va ona." },
    ],
    dialog: [
      { role: "A", zh: "你家有几口人？", py: "Nǐ jiā yǒu jǐ kǒu rén?" },
      { role: "B", zh: "我家有四口人。爸爸、妈妈、妹妹和我。你呢？", py: "Wǒ jiā yǒu sì kǒu rén. Nǐ ne?" },
      { role: "A", zh: "我家有三口人。我有一个儿子。", py: "Wǒ jiā yǒu sān kǒu rén. Wǒ yǒu yī gè érzi." },
      { role: "B", zh: "孩子多大了？", py: "Háizi duō dà le?" },
      { role: "A", zh: "他今年五岁。", py: "Tā jīnnián wǔ suì." },
    ],
    topic: "Oilangiz haqida so'zlab bering — necha nafar, kim bor, yoshlari"
  },
  5: {
    phrases: [
      { zh: "今天星期几？",        py: "Jīntiān xīngqī jǐ?",   uz: "Bugun haftaning nechanchi kuni?" },
      { zh: "今天星期日。",        py: "Jīntiān xīngqīrì.",     uz: "Bugun yakshanba." },
      { zh: "今天我休息。",        py: "Jīntiān wǒ xiūxi.",     uz: "Bugun dam olaman." },
      { zh: "我会做饭。",          py: "Wǒ huì zuòfàn.",        uz: "Men ovqat pishira olaman." },
      { zh: "我喜欢做饺子。",      py: "Wǒ xǐhuan zuò jiǎozi.", uz: "Men chuchvara qilishni sevaman." },
      { zh: "这是我的新电脑。",    py: "Zhè shì wǒ de xīn diànnǎo.", uz: "Bu mening yangi kompyuterim." },
      { zh: "它真好看！",          py: "Tā zhēn hǎokàn!",      uz: "U haqiqatan chiroyli!" },
    ],
    dialog: [
      { role: "A", zh: "今天星期几？你上班吗？", py: "Jīntiān xīngqī jǐ? Nǐ shàngbān ma?" },
      { role: "B", zh: "今天星期日，我不上班。我休息！", py: "Jīntiān xīngqīrì, wǒ bù shàngbān. Wǒ xiūxi!" },
      { role: "A", zh: "太好了！你今天做什么？", py: "Tài hǎo le! Nǐ jīntiān zuò shénme?" },
      { role: "B", zh: "我做饺子！我很喜欢做饺子。", py: "Wǒ zuò jiǎozi! Wǒ hěn xǐhuan zuò jiǎozi." },
    ],
    topic: "Bugungi kuningizni so'zlab bering — dam olish kuni nima qilyapsiz"
  },
  6: {
    phrases: [
      { zh: "你去哪儿？",             py: "Nǐ qù nǎr?",                  uz: "Qayerga borasan?" },
      { zh: "我去超市买东西。",       py: "Wǒ qù chāoshì mǎi dōngxi.",   uz: "Supermarketga xarid qilgani boraman." },
      { zh: "怎么去？",               py: "Zěnme qù?",                   uz: "Qanday borish kerak?" },
      { zh: "坐出租车去。",           py: "Zuò chūzūchē qù.",            uz: "Taksi bilan boring." },
      { zh: "包子非常好吃！",         py: "Bāozi fēicháng hǎochī!",      uz: "Bao-tzi juda mazali!" },
      { zh: "一起吃晚饭吧！",         py: "Yīqǐ chī wǎnfàn ba!",         uz: "Birga kechki ovqat yeymiz!" },
      { zh: "那边有超市。",           py: "Nàbiān yǒu chāoshì.",         uz: "U tomonda supermarket bor." },
    ],
    dialog: [
      { role: "A", zh: "明天你想去哪儿？", py: "Míngtiān nǐ xiǎng qù nǎr?" },
      { role: "B", zh: "我想去超市买牛奶和包子。你呢？", py: "Wǒ xiǎng qù chāoshì mǎi niúnǎi hé bāozi. Nǐ ne?" },
      { role: "A", zh: "我也想去！怎么去？", py: "Wǒ yě xiǎng qù! Zěnme qù?" },
      { role: "B", zh: "坐公共汽车去，非常方便！", py: "Zuò gōnggòng qìchē qù, fēicháng fāngbiàn!" },
      { role: "A", zh: "好！晚上一起吃晚饭吧！", py: "Hǎo! Wǎnshang yīqǐ chī wǎnfàn ba!" },
    ],
    topic: "Ertaga rejangizni so'zlab bering — qayerga bormoqchi, nima sotib olmoqchi, qanday borish"
  },
  7: {
    phrases: [
      { zh: "现在几点？",           py: "Xiànzài jǐ diǎn?",             uz: "Hozir necha soat?" },
      { zh: "现在六点半。",         py: "Xiànzài liù diǎn bàn.",         uz: "Hozir 6:30." },
      { zh: "我晚上六点下班。",     py: "Wǒ wǎnshang liù diǎn xiàbān.", uz: "Kechqurun 6 da ishdan qaytaman." },
      { zh: "下课后我们去看电影吧！",py: "Xià kè hòu wǒmen qù kàn diànyǐng ba!", uz: "Dars tugagach kino ko'rgani boramiz!" },
      { zh: "二十分钟后见！",       py: "Èrshí fēnzhōng hòu jiàn!",     uz: "20 daqiqadan keyin ko'rishamiz!" },
      { zh: "你下午有事吗？",       py: "Nǐ xiàwǔ yǒu shì ma?",         uz: "Peshindan keyin ishing bormi?" },
      { zh: "我在家里休息。",       py: "Wǒ zài jiā lǐ xiūxi.",          uz: "Men uyda dam olaman." },
    ],
    dialog: [
      { role: "A", zh: "现在几点？", py: "Xiànzài jǐ diǎn?" },
      { role: "B", zh: "现在下午三点半。你几点下班？", py: "Xiànzài xiàwǔ sān diǎn bàn. Nǐ jǐ diǎn xiàbān?" },
      { role: "A", zh: "我晚上六点下班。下班后去看电影吧！", py: "Wǒ wǎnshang liù diǎn xiàbān. Xiàbān hòu qù kàn diànyǐng ba!" },
      { role: "B", zh: "好！几点在电影院见？", py: "Hǎo! Jǐ diǎn zài diànyǐngyuàn jiàn?" },
      { role: "A", zh: "六点半见！", py: "Liù diǎn bàn jiàn!" },
    ],
    topic: "Bugungi kun jadvalingizni so'zlab bering — qachon ishga borish, dars, ishdan qaytish, kechqurun nima"
  },
  8: {
    phrases: [
      { zh: "猫在桌子下面。",         py: "Māo zài zhuōzi xiàmiàn.",       uz: "Mushuk stol ostida." },
      { zh: "书在书包里面。",         py: "Shū zài shūbāo lǐmiàn.",        uz: "Kitob sumka ichida." },
      { zh: "超市在学校前面。",       py: "Chāoshì zài xuéxiào qiánmiàn.", uz: "Supermarket maktab oldida." },
      { zh: "我没看见猫！",           py: "Wǒ méi kànjiàn māo!",           uz: "Mushukni ko'rmadim!" },
      { zh: "他在医院工作。",         py: "Tā zài yīyuàn gōngzuò.",        uz: "U kasalxonada ishlaydi." },
      { zh: "病人很多，他很忙。",     py: "Bìngrén hěn duō, tā hěn máng.", uz: "Bemorlar ko'p, u juda band." },
      { zh: "他六点能到家。",         py: "Tā liù diǎn néng dào jiā.",      uz: "U soat 6 da uyga yetib keladi." },
    ],
    dialog: [
      { role: "A", zh: "你看见我的书了吗？", py: "Nǐ kànjiàn wǒ de shū le ma?" },
      { role: "B", zh: "没看见。桌子上面找了吗？", py: "Méi kànjiàn. Zhuōzi shàngmiàn zhǎo le ma?" },
      { role: "A", zh: "找了！桌子上下都没有！", py: "Zhǎo le! Zhuōzi shàng xià dōu méiyǒu!" },
      { role: "B", zh: "书包里面呢？", py: "Shūbāo lǐmiàn ne?" },
      { role: "A", zh: "啊！书在书包里面！谢谢！", py: "À! Shū zài shūbāo lǐmiàn! Xièxie!" },
    ],
    topic: "Xonangizni tasvirlab bering — nima qayerda turadi: stol, kitob, sumka, mushuk..."
  },
  9: {
    phrases: [
      { zh: "我明天上午在学校学习。",   py: "Wǒ míngtiān shàngwǔ zài xuéxiào xuéxí.", uz: "Ertaga tong maktabda o'qiyman." },
      { zh: "学校前边有超市。",         py: "Xuéxiào qiánbiān yǒu chāoshì.",          uz: "Maktab oldida supermarket bor." },
      { zh: "这本书是第一本。",         py: "Zhè běn shū shì dì yī běn.",             uz: "Bu birinchi kitob." },
      { zh: "我喜欢唱歌！",             py: "Wǒ xǐhuan chànggē!",                     uz: "Men qo'shiq aytishni sevaman!" },
      { zh: "和朋友一起玩！",           py: "Hé péngyou yīqǐ wán!",                   uz: "Do'st bilan birga o'ynamoq!" },
      { zh: "这首歌真好听！",           py: "Zhè shǒu gē zhēn hǎotīng!",              uz: "Bu qo'shiq haqiqatan yoqimli!" },
      { zh: "白天我在家读书。",         py: "Báitiān wǒ zài jiā dúshū.",               uz: "Kunduzi uyda kitob o'qiyman." },
    ],
    dialog: [
      { role: "A", zh: "你明天白天做什么？",           py: "Nǐ míngtiān báitiān zuò shénme?" },
      { role: "B", zh: "上午在学校学习，下午在家读书。", py: "Shàngwǔ zài xuéxiào xuéxí, xiàwǔ zài jiā dúshū." },
      { role: "A", zh: "晚上呢？",                     py: "Wǎnshang ne?" },
      { role: "B", zh: "晚上和朋友一起唱歌！你也来吧！", py: "Wǎnshang hé péngyou yīqǐ chànggē! Nǐ yě lái ba!" },
      { role: "A", zh: "好！那首歌好听吗？",           py: "Hǎo! Nà shǒu gē hǎotīng ma?" },
      { role: "B", zh: "非常好听！",                   py: "Fēicháng hǎotīng!" },
    ],
    topic: "Ertaga kun rejangizni so'zlab bering — tong, kunduz, kechqurun nima qilasiz"
  },
  10: {
    phrases: [
      { zh: "这儿的苹果真便宜！",     py: "Zhèr de píngguǒ zhēn piányí!",      uz: "Bu yerdagi olmalar haqiqatan arzon!" },
      { zh: "这些苹果多少钱一斤？",   py: "Zhèxiē píngguǒ duōshao qián yī jīn?", uz: "Bu olmalar bir jini qancha?" },
      { zh: "太贵了！便宜一点吧！",   py: "Tài guì le! Piányí yīdiǎn ba!",      uz: "Juda qimmat! Ozroq arzonlashtiring!" },
      { zh: "这件衣服怎么样？",       py: "Zhè jiàn yīfu zěnmeyàng?",           uz: "Bu kiyim qanday?" },
      { zh: "那件女衣服多少钱？",     py: "Nà jiàn nǚ yīfu duōshao qián?",      uz: "U ayollar kiyimi qancha?" },
      { zh: "我买两斤苹果。",         py: "Wǒ mǎi liǎng jīn píngguǒ.",          uz: "Men ikki jin olma olaman." },
      { zh: "那儿的东西很便宜。",     py: "Nàr de dōngxi hěn piányí.",           uz: "U yerdagi narsalar juda arzon." },
    ],
    dialog: [
      { role: "A", zh: "你好！这儿的苹果多少钱？",           py: "Nǐ hǎo! Zhèr de píngguǒ duōshao qián?" },
      { role: "B", zh: "三块五一斤，真便宜！",               py: "Sān kuài wǔ yī jīn, zhēn piányí!" },
      { role: "A", zh: "这些苹果怎么样？",                   py: "Zhèxiē píngguǒ zěnmeyàng?" },
      { role: "B", zh: "非常新鲜！",                         py: "Fēicháng xīnxiān!" },
      { role: "A", zh: "好！我买两斤。那件衣服多少钱？",     py: "Hǎo! Wǒ mǎi liǎng jīn. Nà jiàn yīfu duōshao qián?" },
      { role: "B", zh: "八十块。便宜一点吧！七十块！",       py: "Bāshí kuài. Piányí yīdiǎn ba! Qīshí kuài!" },
    ],
    topic: "Do'konga borsangiz — meva sotib olish va kiyim narxini so'rash, muzokara qilish"
  },
  11: {
    phrases: [
      { zh: "你正在做什么呢？",         py: "Nǐ zhèngzài zuò shénme ne?",     uz: "Hozir nima qilayapsan?" },
      { zh: "我正在睡觉呢！",           py: "Wǒ zhèngzài shuìjiào ne!",       uz: "Men hozir uxlamoqdaman!" },
      { zh: "吃饭的时候不看手机。",     py: "Chīfàn de shíhou bù kàn shǒujī.", uz: "Ovqat yeyayotganda telefon ko'rma." },
      { zh: "我不知道那个饭店在哪里。", py: "Wǒ bù zhīdào nàge fàndiàn zài nǎlǐ.", uz: "U restoran qayerdaligini bilmayman." },
      { zh: "他正在开车呢。",           py: "Tā zhèngzài kāichē ne.",          uz: "U hozir mashina haydamoqda." },
      { zh: "他要学医，当医生。",       py: "Tā yào xué yī, dāng yīshēng.",   uz: "U tibbiyot o'rganib shifokor bo'lmoqchi." },
      { zh: "昨天我去了饭店吃饭。",     py: "Zuótiān wǒ qù le fàndiàn chīfàn.", uz: "Kecha restoranga ovqat yegani bordim." },
    ],
    dialog: [
      { role: "A", zh: "喂？你正在做什么呢？",         py: "Wèi? Nǐ zhèngzài zuò shénme ne?" },
      { role: "B", zh: "我正在起床呢！几点了？",       py: "Wǒ zhèngzài qǐchuáng ne! Jǐ diǎn le?" },
      { role: "A", zh: "九点了！你要去哪里？",         py: "Jiǔ diǎn le! Nǐ yào qù nǎlǐ?" },
      { role: "B", zh: "我要去大学学习。你知道那个饭店吗？", py: "Wǒ yào qù dàxué xuéxí. Nǐ zhīdào nàge fàndiàn ma?" },
      { role: "A", zh: "知道！昨天我正在开车的时候看见了。", py: "Zhīdào! Zuótiān wǒ zhèngzài kāichē de shíhou kànjiàn le." },
    ],
    topic: "Kecha va bugun nima qilayotganingizni so'zlab bering — vaqt, joylashuv, niyatlar"
  },
  12: {
    phrases: [
      { zh: "今天天气怎么样？",           py: "Jīntiān tiānqì zěnmeyàng?",       uz: "Bugun ob-havo qanday?" },
      { zh: "昨天下雪了，很冷！",         py: "Zuótiān xià xuě le, hěn lěng!",   uz: "Kecha qor yog'di, juda sovuq!" },
      { zh: "我有点儿生病了。",           py: "Wǒ yǒudiǎnr shēngbìng le.",       uz: "Men biroz kasallandim." },
      { zh: "你觉得怎么样？",             py: "Nǐ juéde zěnmeyàng?",              uz: "Sen qanday his qilyapsan?" },
      { zh: "多喝热水，多休息！",         py: "Duō hē rè shuǐ, duō xiūxi!",      uz: "Ko'proq iliq suv iching, ko'proq dam oling!" },
      { zh: "吃药了吗？",                 py: "Chī yào le ma?",                   uz: "Dorini ichdingmi?" },
      { zh: "明天再来吧！",               py: "Míngtiān zài lái ba!",              uz: "Ertaga yana keling!" },
    ],
    dialog: [
      { role: "A", zh: "今天天气怎么样？", py: "Jīntiān tiānqì zěnmeyàng?" },
      { role: "B", zh: "昨天下雪了，今天有点儿冷！我有点儿生病了。", py: "Zuótiān xià xuě le, jīntiān yǒudiǎnr lěng! Wǒ yǒudiǎnr shēngbìng le." },
      { role: "A", zh: "你去看病了吗？吃药了吗？", py: "Nǐ qù kànbìng le ma? Chī yào le ma?" },
      { role: "B", zh: "吃了。医生说多喝热水。", py: "Chī le. Yīshēng shuō duō hē rè shuǐ." },
      { role: "A", zh: "好！多休息，明天再来！", py: "Hǎo! Duō xiūxi, míngtiān zài lái!" },
    ],
    topic: "Ob-havo haqida gaping va sog'ligingiz qanday ekanligini so'zlab bering"
  },
  13: {
    phrases: [
      { zh: "请给我一杯茶！",           py: "Qǐng gěi wǒ yī bēi chá!",         uz: "Iltimos, menga bir piyola choy bering!" },
      { zh: "可以坐这儿吗？",           py: "Kěyǐ zuò zhèr ma?",                uz: "Bu yerga o'tirsam bo'ladimi?" },
      { zh: "没问题！",                 py: "Méi wèntí!",                        uz: "Muammo yo'q!" },
      { zh: "你要什么早饭？",           py: "Nǐ yào shénme zǎofàn?",            uz: "Siz qanday nonushta olasiz?" },
      { zh: "我要面包和鸡蛋。",         py: "Wǒ yào miànbāo hé jīdàn.",         uz: "Non va tuxum olaман." },
      { zh: "等一下！服务员！",         py: "Děng yīxià! Fúwùyuán!",            uz: "Bir lahza! Xizmatchi!" },
      { zh: "先生，请坐！",             py: "Xiānsheng, qǐng zuò!",             uz: "Janob, marhamat o'tiring!" },
    ],
    dialog: [
      { role: "服务员", zh: "先生，您好！请坐！", py: "Xiānsheng, nín hǎo! Qǐng zuò!" },
      { role: "A",     zh: "谢谢！请给我一杯茶和面包。", py: "Xièxie! Qǐng gěi wǒ yī bēi chá hé miànbāo." },
      { role: "服务员", zh: "可以！还要鸡蛋吗？", py: "Kěyǐ! Hái yào jīdàn ma?" },
      { role: "A",     zh: "要，谢谢。还可以打电话吗？", py: "Yào, xièxie. Hái kěyǐ dǎ diànhuà ma?" },
      { role: "服务员", zh: "可以，没问题！", py: "Kěyǐ, méi wèntí!" },
    ],
    topic: "Restoranda nonushta buyurtma qiling — choy, non, tuxum so'rang, ruxsat so'rang"
  },
  14: {
    phrases: [
      { zh: "昨天你做什么了？",             py: "Zuótiān nǐ zuò shénme le?",       uz: "Kecha nima qilding?" },
      { zh: "我看了一个电影。",             py: "Wǒ kàn le yī gè diànyǐng.",       uz: "Bir kino ko'rdim." },
      { zh: "我写了一些汉字。",             py: "Wǒ xiě le yīxiē Hànzì.",          uz: "Biroz xitoy harfi yozdim." },
      { zh: "他们都在学汉语。",             py: "Tāmen dōu zài xué Hànyǔ.",        uz: "Ular hammasi xitoy tilini o'rganmoqda." },
      { zh: "有些汉字很难写。",             py: "Yǒuxiē Hànzì hěn nán xiě.",       uz: "Ba'zi harflar yozish juda qiyin." },
      { zh: "你会写几个汉字？",             py: "Nǐ huì xiě jǐ gè Hànzì?",         uz: "Siz nechta harf yoza olasiz?" },
      { zh: "明年我要去中国。",             py: "Míngnián wǒ yào qù Zhōngguó.",    uz: "Kelgusi yil Xitoyga bormoqchiman." },
    ],
    dialog: [
      { role: "A", zh: "昨天你做什么了？",                   py: "Zuótiān nǐ zuò shénme le?" },
      { role: "B", zh: "我看了一个中文电影，还写了汉字。",   py: "Wǒ kàn le yī gè Zhōngwén diànyǐng, hái xiě le Hànzì." },
      { role: "A", zh: "你们班都在学汉语吗？",               py: "Nǐmen bān dōu zài xué Hànyǔ ma?" },
      { role: "B", zh: "有的喜欢，有的不喜欢，但都在学。",   py: "Yǒude xǐhuan, yǒude bù xǐhuan, dàn dōu zài xué." },
      { role: "A", zh: "哪些汉字你会写？",                   py: "Nǎxiē Hànzì nǐ huì xiě?" },
      { role: "B", zh: "有些会，有些还不会。",               py: "Yǒuxiē huì, yǒuxiē hái bù huì." },
    ],
    topic: "Kecha nima qilganingizni so'zlab bering — kino, harf, musiqa; o'rganish tajribangizni ayting"
  },
  15: {
    phrases: [
      { zh: "去年我去了西安！",             py: "Qùnián wǒ qù le Xī'ān!",         uz: "O'tgan yil men Si'anga bordim!" },
      { zh: "西安真好玩儿，我很爱那里！",   py: "Xī'ān zhēn hǎowánr, wǒ hěn ài nàlǐ!", uz: "Si'an haqiqatan qiziqarli, men o'sha yerni juda sevaman!" },
      { zh: "我住了两年了。",               py: "Wǒ zhù le liǎng nián le.",        uz: "Ikki yildan beri yashayapman." },
      { zh: "飞机要两个小时。",             py: "Fēijī yào liǎng gè xiǎoshí.",     uz: "Samolyot ikki soat davom etadi." },
      { zh: "那我去机场接你！",             py: "Nà wǒ qù jīchǎng jiē nǐ!",       uz: "Unda men aeroportga seni kutib olaman!" },
      { zh: "大兴机场见！",                 py: "Dàxīng Jīchǎng jiàn!",            uz: "Daxing aeroportida ko'rishamiz!" },
      { zh: "要早点来哦！",                 py: "Yào zǎo diǎn lái o!",             uz: "Ertaroq kelishingiz kerak!" },
    ],
    dialog: [
      { role: "A", zh: "你去年去了哪里？",                       py: "Nǐ qùnián qù le nǎlǐ?" },
      { role: "B", zh: "去年我去了西安，住了两年了！",           py: "Qùnián wǒ qù le Xī'ān, zhù le liǎng nián le!" },
      { role: "A", zh: "好玩儿吗？",                             py: "Hǎowánr ma?" },
      { role: "B", zh: "真的很好玩儿！我很爱那里！",             py: "Zhēn de hěn hǎowánr! Wǒ hěn ài nàlǐ!" },
      { role: "A", zh: "明天你坐飞机去北京吗？那我去大兴机场接你！", py: "Míngtiān nǐ zuò fēijī qù Běijīng ma? Nà wǒ qù Dàxīng Jīchǎng jiē nǐ!" },
      { role: "B", zh: "那好，大兴机场见！要早点来哦！",         py: "Nà hǎo, Dàxīng Jīchǎng jiàn! Yào zǎo diǎn lái o!" },
    ],
    topic: "Sayohat tajribangizni so'zlab bering — qayerga borgan, qancha yashagan, ertaga reja"
  }
};

const LESSONS_WRITING = {
  1: {
    zh2uz: [
      { zh: "你好！我是学生。", uz: "Salom! Men o'quvchiman." },
      { zh: "老师，谢谢您！", uz: "O'qituvchi, sizga rahmat!" },
      { zh: "同学们，再见！", uz: "Sinfdoshlar, xayr!" },
      { zh: "大家好！不客气。", uz: "Hammaga salom! Arzimaydi." },
    ],
    uz2zh: [
      { uz: "Salom! Men o'quvchiman.", zh: "你好！我是学生。" },
      { uz: "Sinfdosh, xayr!", zh: "同学，再见！" },
      { uz: "O'qituvchi, rahmat!", zh: "老师，谢谢！" },
      { uz: "Hammaga salom!", zh: "大家好！" },
    ],
    wordOrder: [
      { words: ["你好", "！", "老师"], correct: "你好！老师", hint: "O'qituvchiga salomlashing" },
      { words: ["再见", "同学们", "！"], correct: "同学们，再见！", hint: "Sinfdoshlarga xayr" },
      { words: ["谢谢", "你", "！"], correct: "谢谢你！", hint: "Rahmat deng" },
    ]
  },
  2: {
    zh2uz: [
      { zh: "请问，你叫什么名字？", uz: "Uzr, isming nima?" },
      { zh: "我叫李文。很高兴认识你！", uz: "Mening ismim Li Ven. Seni tanishganımdan xursandman!" },
      { zh: "对不起！没关系。", uz: "Kechirasiz! Arzimaydi." },
      { zh: "我也很高兴认识你！", uz: "Men ham sizni tanishganımdan xursandman!" },
    ],
    uz2zh: [
      { uz: "Isming nima?", zh: "你叫什么名字？" },
      { uz: "Mening ismim Van Fang.", zh: "我叫王芳。" },
      { uz: "Kechirasiz!", zh: "对不起！" },
      { uz: "Hech gap yo'q.", zh: "没事。" },
    ],
    wordOrder: [
      { words: ["叫", "我", "李文"], correct: "我叫李文。", hint: "Ismingizni ayting" },
      { words: ["名字", "叫", "你", "什么"], correct: "你叫什么名字？", hint: "Ism so'rang" },
      { words: ["高兴", "认识", "很", "你"], correct: "很高兴认识你！", hint: "Tanishish iborasi" },
    ]
  },
  3: {
    zh2uz: [
      { zh: "你是哪国人？我是中国人。", uz: "Qaysi mamlakatdansan? Men xitoylikman." },
      { zh: "她是我的女朋友。", uz: "U mening sevgilim." },
      { zh: "喂？你好！你是谁？", uz: "Allo? Salom! Siz kimsiz?" },
      { zh: "我太忙了！你想学中文吗？", uz: "Men juda bandman! Xitoy tilini o'rganmoqchimisan?" },
    ],
    uz2zh: [
      { uz: "Men xitoylikman.", zh: "我是中国人。" },
      { uz: "U mening opam.", zh: "她是我的姐姐。" },
      { uz: "Men juda bandman.", zh: "我太忙了。" },
      { uz: "U Fransiyaga bormoqchi.", zh: "她想去法国。" },
    ],
    wordOrder: [
      { words: ["哪国人", "你", "是"], correct: "你是哪国人？", hint: "Millat so'rang" },
      { words: ["的", "我", "姐姐", "是", "她"], correct: "她是我的姐姐。", hint: "Opangiz haqida" },
      { words: ["太", "了", "忙", "我"], correct: "我太忙了！", hint: "Juda band" },
    ]
  },
  4: {
    zh2uz: [
      { zh: "你家有几口人？我家有五口人。", uz: "Oilangda necha nafar? Oilamda besh nafar." },
      { zh: "我有两个孩子，一个儿子和一个女儿。", uz: "Ikki farzandim bor, bir o'g'il va bir qiz." },
      { zh: "他今年八岁。你多大了？", uz: "U bu yil sakkiz yoshda. Siz necha yoshdasiz?" },
      { zh: "我没有哥哥，只有妹妹。", uz: "Mening akam yo'q, faqat singlim bor." },
    ],
    uz2zh: [
      { uz: "Mening ikki farzandim bor.", zh: "我有两个孩子。" },
      { uz: "Oilamda to'rt nafar bor.", zh: "我家有四口人。" },
      { uz: "Mening akam yo'q.", zh: "我没有哥哥。" },
      { uz: "U bu yil o'ttiz yoshda.", zh: "他今年三十岁。" },
    ],
    wordOrder: [
      { words: ["口人", "有", "家", "我", "四"], correct: "我家有四口人。", hint: "Oilangiz haqida" },
      { words: ["没有", "哥哥", "我"], correct: "我没有哥哥。", hint: "Akam yo'q" },
      { words: ["今年", "他", "岁", "八"], correct: "他今年八岁。", hint: "Yoshni ayting" },
    ]
  },
  5: {
    zh2uz: [
      { zh: "今天星期日，我不上班，我休息。", uz: "Bugun yakshanba, ishga bormayman, dam olaman." },
      { zh: "我会做饭。我喜欢做饺子和面条儿。", uz: "Men ovqat pishira olaman. Chuchvara va lapsha qilishni sevaman." },
      { zh: "这是我的新电脑，它真好看！", uz: "Bu mening yangi kompyuterim, u haqiqatan chiroyli!" },
      { zh: "我今天下班后买了一些菜。", uz: "Bugun ishdan qaytgach bir oz sabzavot oldim." },
    ],
    uz2zh: [
      { uz: "Bugun dam olaman.", zh: "今天我休息。" },
      { uz: "Men chuchvara qila olaman.", zh: "我会做饺子。" },
      { uz: "Men ovqat pishirishni sevaman.", zh: "我喜欢做饭。" },
      { uz: "Bu haqiqatan chiroyli!", zh: "它真好看！" },
    ],
    wordOrder: [
      { words: ["休息", "今天", "我"], correct: "今天我休息。", hint: "Bugun dam olaman" },
      { words: ["会", "我", "做饭"], correct: "我会做饭。", hint: "Ovqat pishira olaman" },
      { words: ["喜欢", "做", "我", "饺子"], correct: "我喜欢做饺子。", hint: "Chuchvara sevaman" },
    ]
  },
  6: {
    zh2uz: [
      { zh: "明天我想去超市买东西。",       uz: "Ertaga supermarketga xarid qilgani bormoqchiman." },
      { zh: "怎么去那边？坐出租车吗？",     uz: "U tomonga qanday borish kerak? Taksi bilanmi?" },
      { zh: "包子和米饭非常好吃！",         uz: "Bao-tzi va guruch juda mazali!" },
      { zh: "晚上我们一起吃晚饭吧！",       uz: "Kechqurun birga kechki ovqat yeymiz!" },
    ],
    uz2zh: [
      { uz: "Men supermarketga boraman.",         zh: "我去超市。" },
      { uz: "Qayerga borasan?",                   zh: "你去哪儿？" },
      { uz: "Taksi bilan boring.",                zh: "坐出租车去。" },
      { uz: "Bao-tzi juda mazali!",               zh: "包子非常好吃！" },
    ],
    wordOrder: [
      { words: ["去", "我", "超市"], correct: "我去超市。", hint: "Supermarketga boraman" },
      { words: ["出租车", "坐", "去超市"], correct: "坐出租车去超市。", hint: "Taksi bilan supermarketga" },
      { words: ["非常", "好吃", "包子"], correct: "包子非常好吃！", hint: "Bao-tzi juda mazali" },
    ]
  },
  7: {
    zh2uz: [
      { zh: "现在下午三点半，你几点下班？",         uz: "Hozir peshindan so'ng 3:30, sen necha da ishdan qaytasan?" },
      { zh: "下课后我们去看电影吧！",               uz: "Dars tugagach kino ko'rgani boramiz!" },
      { zh: "我在家里休息，晚上不上班。",           uz: "Uyda dam olaman, kechqurun ishga bormayman." },
      { zh: "二十分钟后在电影院见！",               uz: "20 daqiqadan keyin kinoteatrda ko'rishamiz!" },
    ],
    uz2zh: [
      { uz: "Hozir necha soat?",                   zh: "现在几点？" },
      { uz: "Men kechqurun 6 da ishdan qaytaman.",  zh: "我晚上六点下班。" },
      { uz: "Uyda dam olaman.",                     zh: "我在家里休息。" },
      { uz: "Dars tugagach ko'rishamiz!",           zh: "下课后见！" },
    ],
    wordOrder: [
      { words: ["晚上", "六点", "我", "下班"], correct: "我晚上六点下班。", hint: "Vaqt egadan oldin yoki keyin" },
      { words: ["后", "下课", "去看电影", "我们"], correct: "下课后我们去看电影。", hint: "Dars tugagach kino" },
      { words: ["在", "家里", "我", "休息"], correct: "我在家里休息。", hint: "Uyda dam olaman" },
    ]
  },
  8: {
    zh2uz: [
      { zh: "猫在桌子下面，不在桌子上面。",   uz: "Mushuk stol ostida, stol ustida emas." },
      { zh: "书店在学校前面，超市在后面。",   uz: "Kitob do'koni maktab oldida, supermarket orqasida." },
      { zh: "我今天没吃午饭，很忙。",         uz: "Men bugun tushlik qilmadim, juda band edim." },
      { zh: "他能到家，病人今天少一些。",     uz: "U uyga yetib keloladi, bugun bemorlar kamroq." },
    ],
    uz2zh: [
      { uz: "Mushuk qayerda?",              zh: "猫在哪儿？" },
      { uz: "Kitob sumka ichida.",           zh: "书在书包里面。" },
      { uz: "Men mushukni ko'rmadim.",       zh: "我没看见猫。" },
      { uz: "U kasalxonada ishlaydi.",       zh: "他在医院工作。" },
    ],
    wordOrder: [
      { words: ["桌子", "猫在", "下面"],       correct: "猫在桌子下面。",   hint: "Mushuk stol ostida" },
      { words: ["前面", "学校", "超市在"],     correct: "超市在学校前面。", hint: "Supermarket maktab oldida" },
      { words: ["到家", "六点", "他能"],       correct: "他六点能到家。",   hint: "U soat 6 da uyga keladi" },
    ]
  },
  9: {
    zh2uz: [
      { zh: "我明天上午在学校学习中文。",       uz: "Ertaga tong maktabda xitoy tilini o'rganaman." },
      { zh: "学校前边有书店，后边有超市。",     uz: "Maktab oldida kitob do'koni, orqasida supermarket bor." },
      { zh: "这本书是第一本，那本是第二本。",   uz: "Bu birinchi kitob, u ikkinchisi." },
      { zh: "晚上我和朋友一起唱歌，好听极了！",uz: "Kechqurun do'stim bilan birga qo'shiq aytaman, juda yoqimli!" },
    ],
    uz2zh: [
      { uz: "Men maktabda o'qiyman.",             zh: "我在学校学习。" },
      { uz: "Bu birinchi kitob.",                 zh: "这是第一本书。" },
      { uz: "Do'st bilan birga o'ynamoq.",        zh: "和朋友一起玩。" },
      { uz: "Bu qo'shiq juda yoqimli!",           zh: "这首歌真好听！" },
    ],
    wordOrder: [
      { words: ["学校", "在", "我", "学习"],           correct: "我在学校学习。",   hint: "Maktabda o'qiyman" },
      { words: ["第一本", "书", "这是"],               correct: "这是第一本书。",   hint: "Bu birinchi kitob" },
      { words: ["朋友", "和", "唱歌", "我", "一起"],   correct: "我和朋友一起唱歌。",hint: "Do'st bilan birga qo'shiq" },
    ]
  },
  10: {
    zh2uz: [
      { zh: "这儿的苹果真便宜，三块五一斤！",       uz: "Bu yerdagi olmalar haqiqatan arzon, 3.5 yuan bir jini!" },
      { zh: "那件衣服太贵了，便宜一点吧！",         uz: "U kiyim juda qimmat, ozroq arzonlashtiring!" },
      { zh: "这些水果怎么样？那些怎么卖？",         uz: "Bu mevalar qanday? U narsalar qanday sotiladi?" },
      { zh: "我买两件衣服和两斤苹果。",             uz: "Men ikki kiyim va ikki jin olma sotib olaman." },
    ],
    uz2zh: [
      { uz: "Bu olmalar qancha?",                   zh: "这些苹果多少钱？" },
      { uz: "Juda qimmat! Ozroq arzonlashtiring!",  zh: "太贵了！便宜一点吧！" },
      { uz: "Bu kiyim qanday?",                     zh: "这件衣服怎么样？" },
      { uz: "Men bu yerdagi mevalarni sevaman.",     zh: "我喜欢这儿的水果。" },
    ],
    wordOrder: [
      { words: ["便宜", "苹果", "这儿的", "真"],     correct: "这儿的苹果真便宜！", hint: "Bu yerdagi olmalar haqiqatan arzon" },
      { words: ["一点", "便宜", "吧"],               correct: "便宜一点吧！",       hint: "Ozroq arzonlashtiring" },
      { words: ["怎么样", "这件", "衣服"],           correct: "这件衣服怎么样？",   hint: "Bu kiyim qanday" },
    ]
  },
  11: {
    zh2uz: [
      { zh: "我正在起床呢，昨天太忙了。",             uz: "Men hozir o'rindan turayapman, kecha juda band edim." },
      { zh: "他正在开车的时候，看见了那个饭店。",     uz: "U mashina haydayotganida u restoranni ko'rdi." },
      { zh: "他要学医，当医生，你知道吗？",           uz: "U tibbiyot o'rganib shifokor bo'lmoqchi, bilasanmi?" },
      { zh: "吃饭的时候不要看手机，认真吃！",         uz: "Ovqat yeyayotganda telefon ko'rma, diqqat bilan ye!" },
    ],
    uz2zh: [
      { uz: "Men hozir uxlamoqdaman.",               zh: "我正在睡觉呢。" },
      { uz: "Bilmayman, restoran qayerdaligini.",    zh: "我不知道饭店在哪里。" },
      { uz: "Kecha u universitetda o'qigan.",        zh: "昨天他在大学学习。" },
      { uz: "Telefon ko'rma!",                       zh: "不要看手机！" },
    ],
    wordOrder: [
      { words: ["起床", "我", "正在", "呢"],           correct: "我正在起床呢。",       hint: "Hozir o'rindan turyapman" },
      { words: ["的时候", "开车", "他", "正在"],       correct: "他正在开车的时候。",   hint: "Mashina haydayotganida" },
      { words: ["大学", "要", "他", "学习"],           correct: "他要去大学学习。",     hint: "Universitetda o'qishga bormoqchi" },
    ]
  },
  12: {
    zh2uz: [
      { zh: "昨天下雪了，今天天气很冷！",               uz: "Kecha qor yog'di, bugun ob-havo juda sovuq!" },
      { zh: "我有点儿生病了，觉得很冷，要去看病。",     uz: "Men biroz kasallandim, juda sovuq his qilyapman, doktorga ko'rinishim kerak." },
      { zh: "医生说：多喝热水，多休息！",               uz: "Shifokor aytdi: Ko'proq iliq suv iching, ko'proq dam oling!" },
      { zh: "吃药了吗？好一点儿了吗？",                 uz: "Dorini ichdingmi? Biroz yaxshilandingmi?" },
    ],
    uz2zh: [
      { uz: "Bugun ob-havo qanday?",                   zh: "今天天气怎么样？" },
      { uz: "Men biroz sovuq his qilyapman.",           zh: "我有点儿冷。" },
      { uz: "Ko'proq iliq suv iching!",                zh: "多喝热水！" },
      { uz: "Ertaga yana keling.",                     zh: "明天再来。" },
    ],
    wordOrder: [
      { words: ["雪", "昨天", "下", "了"],             correct: "昨天下雪了！",         hint: "Kecha qor yog'di" },
      { words: ["冷", "有点儿", "我"],                 correct: "我有点儿冷。",          hint: "Men biroz sovuq" },
      { words: ["热水", "多", "喝"],                   correct: "多喝热水！",            hint: "Ko'proq iliq suv iching" },
    ]
  },
  13: {
    zh2uz: [
      { zh: "请给我一杯茶和面包，谢谢！",             uz: "Iltimos, menga bir piyola choy va non bering, rahmat!" },
      { zh: "可以坐这儿吗？可以打电话吗？",           uz: "Bu yerga o'tirsam bo'ladimi? Telefonda gapirsa bo'ladimi?" },
      { zh: "服务员，我要鸡蛋和早饭，没问题吗？",     uz: "Xizmatchi, tuxum va nonushta olaман, muammo yo'qmi?" },
      { zh: "先生请坐，女士您好！",                   uz: "Janob marhamat o'tiring, xonim salom!" },
    ],
    uz2zh: [
      { uz: "Iltimos, menga bir piyola choy bering.", zh: "请给我一杯茶。" },
      { uz: "Bu yerga o'tirsam bo'ladimi?",           zh: "可以坐这儿吗？" },
      { uz: "Muammo yo'q!",                           zh: "没问题！" },
      { uz: "Siz qanday nonushta olasiz?",            zh: "你要什么早饭？" },
    ],
    wordOrder: [
      { words: ["给我", "请", "一杯茶"],               correct: "请给我一杯茶。",           hint: "Iltimos, menga bir piyola choy" },
      { words: ["坐这儿吗", "可以", "我"],             correct: "我可以坐这儿吗？",          hint: "Bu yerga o'tirsam bo'ladimi" },
      { words: ["没", "问题", "！"],                   correct: "没问题！",                  hint: "Muammo yo'q" },
    ]
  },
  14: {
    zh2uz: [
      { zh: "我看了一个电影，还听了汉语歌。",           uz: "Bir kino ko'rdim, xitoycha qo'shiq ham tingladim." },
      { zh: "他们都是中学生，都在学汉字。",             uz: "Ular hammasi o'rta maktab o'quvchisi, hammasi harf o'rganmoqda." },
      { zh: "有些汉字很难，有的还可以。",               uz: "Ba'zi harflar juda qiyin, ba'zilari o'rtacha." },
      { zh: "明年他要坐火车去中国学汉语。",             uz: "Kelgusi yil u poyezd bilan Xitoyga xitoy tilini o'rganishga boradi." },
    ],
    uz2zh: [
      { uz: "Men bir kino ko'rdim.",                   zh: "我看了一个电影。" },
      { uz: "Ular hammasi o'quvchi.",                  zh: "他们都是学生。" },
      { uz: "Ba'zi harflar yozish qiyin.",             zh: "有些汉字很难写。" },
      { uz: "Kelgusi yil Xitoyga bormoqchiman.",       zh: "明年我要去中国。" },
    ],
    wordOrder: [
      { words: ["了", "电影", "我看", "一个"],         correct: "我看了一个电影。",             hint: "Bir kino ko'rdim" },
      { words: ["都", "他们", "学生", "是"],           correct: "他们都是学生。",               hint: "Ular hammasi o'quvchi" },
      { words: ["汉字", "有些", "很难", "写"],         correct: "有些汉字很难写。",             hint: "Ba’zi harflar yozish qiyin" },
    ]
  },
  15: {
    zh2uz: [
      { zh: "去年我去了西安，住了两年了！",             uz: "O'tgan yil Si'anga bordim, ikki yildan beri yashayapman!" },
      { zh: "飞机要两个小时，大概中午到北京。",         uz: "Samolyot ikki soat davom etadi, taxminan tushda Pekinга yetib keladi." },
      { zh: "那我去大兴机场接你！早点来！",             uz: "Unda men Daxing aeroportiga seni kutib olaman! Ertaroq kel!" },
      { zh: "她住在北京，她很爱她的家人和男朋友。",     uz: "U Pekinda yashaydi, u oilasini va sevgilisini juda sevadi." },
    ],
    uz2zh: [
      { uz: "O'tgan yil qayerga bordings?",             zh: "去年你去了哪里？" },
      { uz: "Men aeroportga seni kutib olaman.",         zh: "我去机场接你。" },
      { uz: "Si'an haqiqatan qiziqarli!",               zh: "西安真好玩儿！" },
      { uz: "Samolyot necha soat davom etadi?",          zh: "飞机要几个小时？" },
    ],
    wordOrder: [
      { words: ["了", "西安", "去年", "我去"],           correct: "去年我去了西安。",             hint: "O’tgan yil Si’anga bordim" },
      { words: ["机场", "那我去", "接你"],               correct: "那我去机场接你！",             hint: "Unda aeroportga kutib olaman" },
      { words: ["住了", "三年了", "他"],                 correct: "他住了三年了。",               hint: "Uch yildan beri yashayapti" },
    ]
  }
};

// ============================================================
// GRAMMAR MASHQLARI
// ============================================================
// ============================================================
// SPEAKING AUDIO GAMES — Har dars uchun 3 xil o'yin
// ============================================================
const SPEAKING_AUDIO_GAMES = {
  1: {
    title: "1-dars: Salomlashish audio o'yinlari",
    listen: [
      { zh:"你好！",       py:"Nǐ hǎo!",     uz:"Salom!",                opts:["Salom!","Rahmat!","Xayr!","Arzimaydi!"],        ans:0 },
      { zh:"谢谢！",       py:"Xièxie!",     uz:"Rahmat!",               opts:["Salom!","Rahmat!","Xayr!","Kechirasiz!"],       ans:1 },
      { zh:"再见！",       py:"Zàijiàn!",    uz:"Xayr!",                 opts:["Salom!","Rahmat!","Xayr!","Arzimaydi!"],        ans:2 },
      { zh:"不客气！",     py:"Bù kèqi!",    uz:"Arzimaydi!",            opts:["Rahmat!","Arzimaydi!","Salom!","Xayr!"],        ans:1 },
      { zh:"您好！",       py:"Nín hǎo!",    uz:"Salom! (hurmatli)",     opts:["Salom (tengdosh)","Salom (hurmatli)","Rahmat","Xayr"], ans:1 },
      { zh:"大家好！",     py:"Dàjiā hǎo!",  uz:"Hammaga salom!",        opts:["Hammaga salom!","Salom (bir kishi)","Rahmat","Xayr"], ans:0 },
      { zh:"老师好！",     py:"Lǎoshī hǎo!", uz:"O'qituvchi, salom!",    opts:["Sinfdosh, salom!","O'quvchi, salom!","O'qituvchi, salom!","Arzimaydi!"], ans:2 },
      { zh:"同学们好！",   py:"Tóngxuémen hǎo!", uz:"Sinfdoshlar, salom!", opts:["O'qituvchilar, salom!","Sinfdoshlar, salom!","Hammaga rahmat!","Xayr!"], ans:1 },
    ],
    whoSays: [
      { zh:"你好！",       py:"Nǐ hǎo!",     opts:["Do'stga ko'chada","Telefon javob","Kechirim so'rashda","Xayrlashishda"],            ans:0 },
      { zh:"您好！",       py:"Nín hǎo!",    opts:["Do'stga","O'qituvchiga / katta yoshlilarga","Sinfdoshga","Hayvonga"],               ans:1 },
      { zh:"不客气！",     py:"Bù kèqi!",    opts:["Birov kechirim so'raganda","Birov salomlashganda","Xayrlashishda","Ovqat yeyishda"],ans:0 },
      { zh:"再见！",       py:"Zàijiàn!",    opts:["Uchrashuv boshida","Uchrashuv oxirida","Ovqat oldidan","Dars davomida"],            ans:1 },
      { zh:"谢谢老师！",   py:"Xièxie lǎoshī!", opts:["O'quvchi o'qituvchiga","O'qituvchi o'quvchiga","Do'stdan do'stga","Ota bolaga"],ans:0 },
      { zh:"大家好！",     py:"Dàjiā hǎo!",  opts:["Bir kishiga","Ikki kishiga","Ko'p kishiga","Hayvonga"],                             ans:2 },
    ],
    complete: [
      { ctx:"A: 你好！\nB: ___！\n(B salomlashadi)", opts:["再见","你好","谢谢","不客气"],   ans:1, exp:"Salomlashishga salomlashish bilan javob: 你好！" },
      { ctx:"A: 谢谢你！\nB: ___！\n(B javob beradi)", opts:["你好","再见","不客气","对不起"], ans:2, exp:"Rahmatga javob: 不客气！" },
      { ctx:"老师：同学们，___！\n(O'qituvchi dars boshida)", opts:["再见","谢谢","你们好","不客气"], ans:2, exp:"Dars boshida: 你们好！ yoki 同学们好！" },
      { ctx:"A: 再见！\nB: ___！\n(Xayrlashish)", opts:["你好","谢谢","不客气","再见"],      ans:3, exp:"Xayrlashishga: 再见！" },
      { ctx:"你___！\n(Hurmatli salomlashish)", opts:["好","们","吗","的"],                  ans:0, exp:"您好！ — bo'sh joy: 好" },
    ],
  },
  2: {
    title: "2-dars: Tanishish audio o'yinlari",
    listen: [
      { zh:"我叫李文。",         py:"Wǒ jiào Lǐ Wén.",          uz:"Mening ismim Li Ven.",        opts:["Mening ismim Li Ven.","Men o'quvchiman.","Kechirasiz.","Xayr!"],              ans:0 },
      { zh:"你叫什么名字？",     py:"Nǐ jiào shénme míngzi?",   uz:"Isming nima?",                opts:["Isming nima?","Qayerdansan?","Yoshing necha?","Salomlashing"],                 ans:0 },
      { zh:"很高兴认识你！",     py:"Hěn gāoxìng rènshi nǐ!",   uz:"Seni tanishganımdan xursand!",opts:["Xayr!","Rahmat!","Seni tanishganımdan xursand!","Kechirasiz!"],              ans:2 },
      { zh:"对不起！",           py:"Duìbuqǐ!",                  uz:"Kechirasiz!",                 opts:["Rahmat!","Salom!","Kechirasiz!","Xayr!"],                                      ans:2 },
      { zh:"没关系！",           py:"Méi guānxi!",               uz:"Arzimaydi!",                  opts:["Arzimaydi!","Kechirasiz!","Salom!","Rahmat!"],                                ans:0 },
      { zh:"我也很高兴认识你！", py:"Wǒ yě hěn gāoxìng rènshi nǐ!", uz:"Men ham xursandman!",    opts:["Men ham xursandman!","U ham xursand.","Biz xursandmiz.","U xursand emas."],   ans:0 },
      { zh:"没事！",             py:"Méi shì!",                  uz:"Hech gap yo'q!",              opts:["Kechirasiz!","Hech gap yo'q!","Rahmat!","Salom!"],                            ans:1 },
      { zh:"请问，你叫什么？",   py:"Qǐngwèn, nǐ jiào shénme?", uz:"Uzr, isming nima?",           opts:["Uzr, isming nima?","Salomlashing","Rahmat","Millating nima?"],                ans:0 },
    ],
    whoSays: [
      { zh:"请问，你叫什么名字？", py:"Qǐngwèn...", opts:["Notanish odamga murojaat","Do'stga qo'pol so'rash","Xayrlashish","Kechirim"], ans:0 },
      { zh:"对不起！",             py:"Duìbuqǐ!",   opts:["Birov narsani sindirdi","Birov salomlashdi","Birov rahmat dedi","Xayrlashayotganda"], ans:0 },
      { zh:"没关系！",             py:"Méi guānxi!", opts:["Kimdir kechirim so'raganda","Kimdir rahmat aytganda","Salomlashganda","Tanishishda"], ans:0 },
      { zh:"很高兴认识你！",       py:"Hěn gāoxìng...", opts:["Birinchi uchrashuv","Xayrlashish","Kechirim so'rash","Rahmat aytish"], ans:0 },
      { zh:"我也叫李文！",         py:"Wǒ yě jiào Lǐ Wén!", opts:["Ismlar bir xil ekan","Tanishish","Kechirim","Xayr"], ans:0 },
    ],
    complete: [
      { ctx:"A: 你叫什么名字？\nB: 我叫___。\n(Isming: Wang Fang)", opts:["李文","王芳","老师","同学"],                   ans:1, exp:"Ism qismiga ism to'g'ri keladi" },
      { ctx:"A: 对不起！\nB: ___！\n(Kechirimga javob)",            opts:["谢谢","你好","没关系","再见"],                  ans:2, exp:"对不起 javob: 没关系！" },
      { ctx:"A: 很高兴认识你！\nB: 我___很高兴认识你！",            opts:["不","也","们","的"],                            ans:1, exp:"也 = ham: 我也很高兴认识你！" },
      { ctx:"请问，你叫___名字？\n(Savol so'zi)",                    opts:["哪","谁","什么","这"],                           ans:2, exp:"什么 = nima: 你叫什么名字？" },
      { ctx:"A: 你好！我叫李文。\nB: ___！我叫王芳。\n(Javob)",     opts:["再见","谢谢","你好","对不起"],                   ans:2, exp:"Salomlashishga salomlashish bilan javob" },
    ],
  },
  3: {
    title: "3-dars: Millat va shaxs audio o'yinlari",
    listen: [
      { zh:"你是哪国人？",     py:"Nǐ shì nǎ guó rén?",    uz:"Qaysi mamlakatdansan?",     opts:["Qaysi mamlakatdansan?","Necha yoshsan?","Isming nima?","Salomlashing"], ans:0 },
      { zh:"我是中国人。",     py:"Wǒ shì Zhōngguórén.",   uz:"Men xitoylikman.",           opts:["Men fransuzman.","Men xitoylikman.","Men tailandlikman.","Men o'zbekman."], ans:1 },
      { zh:"她是我的姐姐。",   py:"Tā shì wǒ de jiějie.",  uz:"U mening opam.",             opts:["U mening singlim.","U mening opam.","U mening o'qituvchim.","U mening sevgilim."], ans:1 },
      { zh:"太好了！",         py:"Tài hǎo le!",            uz:"Juda zo'r!",                opts:["Juda yomon!","Juda band!","Juda zo'r!","Juda qiyin!"],                   ans:2 },
      { zh:"她还忙吗？",       py:"Tā hái máng ma?",        uz:"U hali ham bandmi?",        opts:["U hali ham bandmi?","U allaqachon uyda.","U o'yinchi.","U o'qituvchi."], ans:0 },
      { zh:"喂？你好！",       py:"Wèi? Nǐ hǎo!",           uz:"Allo? Salom!",              opts:["Allo? Salom!","Xayr!","Rahmat!","Kechirasiz!"],                          ans:0 },
      { zh:"我想去法国。",     py:"Wǒ xiǎng qù Fǎguó.",    uz:"Men Fransiyaga bormoqchiman.",opts:["Men Xitoyda ishlayman.","Men Fransiyaga bormoqchiman.","Men bandman.","Men o'quvchiman."], ans:1 },
      { zh:"她是我的女朋友。", py:"Tā shì wǒ de nǚpéngyou.",uz:"U mening sevgilim.",        opts:["U mening opam.","U mening singlim.","U mening sevgilim.","U mening o'qituvchim."], ans:2 },
    ],
    whoSays: [
      { zh:"喂？你好！",     py:"Wèi?",      opts:["Telefon ko'tarilganda","Ko'chada tanishda","Dars boshida","Xayrlashishda"], ans:0 },
      { zh:"太好了！",       py:"Tài hǎo le!", opts:["Xursand bo'lganda","Xafa bo'lganda","Kechirim so'rashda","Xayrlashishda"], ans:0 },
      { zh:"还忙吗？",       py:"Hái máng ma?", opts:["Hozirgi holatni so'rashda","Tanishishda","Kechirim so'rashda","Xayrlashishda"], ans:0 },
      { zh:"她是我的姐姐，不是女朋友！", py:"...", opts:["Tushuntirish kerak bo'lganda","Xayrlashishda","Tanishishda","Salomlashishda"], ans:0 },
      { zh:"你是哪国人？", py:"Nǐ shì nǎ guó rén?", opts:["Yangi tanishuv","Telefon","Dars","Kechirim"], ans:0 },
    ],
    complete: [
      { ctx:"A: 你是哪国人？\nB: 我是___人。\n(Xitoy)", opts:["法国","中国","泰国","美国"], ans:1, exp:"中国 = Xitoy: 我是中国人" },
      { ctx:"太___了！\n(Juda zo'r — sifat qo'ying)", opts:["好","是","叫","有"], ans:0, exp:"太好了！ — Juda zo'r!" },
      { ctx:"她是我___姐姐。\n(Egalik)", opts:["也","的","们","是"], ans:1, exp:"的 — egalik: 我的姐姐" },
      { ctx:"喂？___！\n(Salomlashish)", opts:["再见","你好","谢谢","对不起"], ans:1, exp:"Telefonda: 喂？你好！" },
      { ctx:"我___学中文。\n(O'rganmoqchi)", opts:["会","叫","想","是"], ans:2, exp:"想 = xohlamoq: 我想学中文" },
    ],
  },
  4: {
    title: "4-dars: Oila audio o'yinlari",
    listen: [
      { zh:"我有两个孩子。",   py:"Wǒ yǒu liǎng gè háizi.",   uz:"Ikki farzandim bor.",         opts:["Ikki farzandim bor.","Bir farzandim bor.","Uch farzandim bor.","Farzandim yo'q."], ans:0 },
      { zh:"你家有几口人？",   py:"Nǐ jiā yǒu jǐ kǒu rén?",   uz:"Oilangda necha nafar?",       opts:["Oilangda necha nafar?","Yoshing necha?","Isming nima?","Qayerdansan?"], ans:0 },
      { zh:"我没有哥哥。",     py:"Wǒ méiyǒu gēge.",           uz:"Mening akam yo'q.",           opts:["Mening akam bor.","Mening akam yo'q.","Mening singlim bor.","Mening opam yo'q."], ans:1 },
      { zh:"他今年八岁。",     py:"Tā jīnnián bā suì.",        uz:"U bu yil sakkiz yoshda.",     opts:["U bu yil besh yoshda.","U bu yil sakkiz yoshda.","U bu yil o'n yoshda.","U katta."], ans:1 },
      { zh:"我家有四口人。",   py:"Wǒ jiā yǒu sì kǒu rén.",   uz:"Oilamda to'rt nafar bor.",    opts:["Oilamda uch nafar.","Oilamda to'rt nafar.","Oilamda besh nafar.","Oilamda ikki nafar."], ans:1 },
      { zh:"你多大了？",       py:"Nǐ duō dà le?",             uz:"Necha yoshdasiz?",            opts:["Isming nima?","Necha yoshdasiz?","Qayerdansan?","Oilangda necha nafar?"], ans:1 },
      { zh:"爸爸和妈妈都很好。",py:"Bàba hé māma dōu hěn hǎo.", uz:"Ota va ona ikkalasi ham yaxshi.", opts:["Ota yaxshi, ona emas.","Ota va ona ikkalasi ham yaxshi.","Faqat ota yaxshi.","Faqat ona yaxshi."], ans:1 },
      { zh:"我有一个儿子和一个女儿。",py:"...",               uz:"Bir o'g'lim va bir qizim bor.",opts:["Ikki o'g'lim bor.","Ikki qizim bor.","Bir o'g'lim va bir qizim bor.","Farzandim yo'q."], ans:2 },
    ],
    whoSays: [
      { zh:"你家有几口人？", py:"...", opts:["Oila haqida so'rashda","Tanishishda","Kechirim so'rashda","Xayrlashishda"], ans:0 },
      { zh:"我没有哥哥，只有妹妹。", py:"...", opts:["Oila tarkibini aytishda","Yoshni aytishda","Tanishishda","Millat aytishda"], ans:0 },
      { zh:"你多大了？", py:"...", opts:["Yosh so'rashda (katta)","Ism so'rashda","Millat so'rashda","Xayrlashishda"], ans:0 },
      { zh:"他今年三岁，太可爱了！", py:"...", opts:["Bola haqida gapirishda","Ish haqida","Maktab haqida","Sayohat haqida"], ans:0 },
      { zh:"爸爸和妈妈都很好。", py:"...", opts:["Oila ahvoli haqida","Ish haqida","Maktab haqida","Do'stlar haqida"], ans:0 },
    ],
    complete: [
      { ctx:"我有两___孩子。\n(dona birlik)", opts:["口","个","岁","的"],                      ans:1, exp:"个 — umumiy birlik: 两个孩子" },
      { ctx:"我___有哥哥。\n(yo'q — 有 inkori)", opts:["不","没有","没","不是"],              ans:2, exp:"没有 ning qisqasi 没 ham ishlatiladi: 我没有" },
      { ctx:"你家有几___人？\n(oila birlik)", opts:["个","口","岁","的"],                      ans:1, exp:"口 — oila a'zolari uchun maxsus birlik" },
      { ctx:"爸爸___妈妈都很好。\n(va)", opts:["也","的","和","们"],                           ans:2, exp:"和 — ot bog'lovchi: va/bilan" },
      { ctx:"你___大了？\n(necha yosh — katta kishi)", opts:["几","多","什么","哪"],           ans:1, exp:"多大了？ — kattalar uchun yosh savoli" },
    ],
  },
  5: {
    title: "5-dars: Dam olish kuni audio o'yinlari",
    listen: [
      { zh:"今天我休息。",       py:"Jīntiān wǒ xiūxi.",          uz:"Bugun dam olaman.",          opts:["Bugun ishga boraman.","Bugun dam olaman.","Bugun maktabda.","Bugun band."], ans:1 },
      { zh:"今天星期几？",       py:"Jīntiān xīngqī jǐ?",         uz:"Bugun haftaning nechanchi kuni?", opts:["Bugun nechanchi?","Bugun haftaning nechanchi kuni?","Necha yosh?","Qayerdasan?"], ans:1 },
      { zh:"我会做饺子。",       py:"Wǒ huì zuò jiǎozi.",          uz:"Men chuchvara qila olaman.",  opts:["Men chuchvara yeyishni sevaman.","Men chuchvara qila olaman.","Men chuchvara yaxshi ko'raman.","Men chuchvara bilmayman."], ans:1 },
      { zh:"这是我的新电脑。",   py:"Zhè shì wǒ de xīn diànnǎo.", uz:"Bu mening yangi kompyuterim.", opts:["Bu mening eski kompyuterim.","Bu sening kompyutring.","Bu mening yangi kompyuterim.","Bu o'qituvchining kompyuteri."], ans:2 },
      { zh:"它真好看！",         py:"Tā zhēn hǎokàn!",             uz:"U haqiqatan chiroyli!",       opts:["U juda qimmat!","U haqiqatan chiroyli!","U juda katta!","U eski."], ans:1 },
      { zh:"我喜欢做饭。",       py:"Wǒ xǐhuan zuòfàn.",           uz:"Men ovqat pishirishni sevaman.", opts:["Men ovqat yeyishni sevaman.","Men ovqat pishirishni sevaman.","Men ovqat qilmayman.","Men bozorga boraman."], ans:1 },
      { zh:"星期日我不上班。",   py:"Xīngqīrì wǒ bù shàngbān.",   uz:"Yakshanba kuni ishga bormayman.", opts:["Dushanba kuni ishga boraman.","Yakshanba kuni ishga bormayman.","Har kuni ishlayman.","Yakshanba kuni ishlayman."], ans:1 },
      { zh:"我今天下班后买了一些菜。", py:"...", uz:"Bugun ishdan qaytgach sabzavot oldim.", opts:["Bugun uyda qoldim.","Bugun sabzavot sotdim.","Bugun ishdan qaytgach sabzavot oldim.","Bugun do'stnikiga bordim."], ans:2 },
    ],
    whoSays: [
      { zh:"今天我休息！太好了！", py:"...", opts:["Dam olish kunida xursand bo'lganda","Ish boshida","Kechirim so'rashda","Tanishishda"], ans:0 },
      { zh:"你会做饭吗？", py:"...", opts:["Birovning mahoratini so'rashda","Tanishishda","Kechirim so'rashda","Xayrlashishda"], ans:0 },
      { zh:"今天星期日，我不上班。", py:"...", opts:["Dam olish kunida","Ish kunida","Dars paytida","Tanishishda"], ans:0 },
      { zh:"它真好看！我很喜欢它！", py:"...", opts:["Yangi narsani ko'rganida","Ovqat yeganda","Kechirim so'rashda","Xayrlashishda"], ans:0 },
      { zh:"我会做饺子和面条儿！", py:"...", opts:["Mahoratini bayon qilganda","Yoshini aytganda","Millatin aytganda","Xayrlashishda"], ans:0 },
    ],
    complete: [
      { ctx:"今天___期日，我休息。\n(hafta so'zining boshi)", opts:["月","星","号","日"],              ans:1, exp:"星期 — hafta: 星期日 = yakshanba" },
      { ctx:"我___做饺子。\n(qila olaman — mahorat)", opts:["想","会","喜欢","做"],                   ans:1, exp:"会 — o'rganilgan mahorat: 我会做饺子" },
      { ctx:"这是我的___电脑。\n(yangi)", opts:["旧","大","新","好"],                                   ans:2, exp:"新 — yangi: 新电脑" },
      { ctx:"我___做饭。\n(sevaman)", opts:["会","想","喜欢","有"],                                    ans:2, exp:"喜欢 + fe'l = sevmoq: 我喜欢做饭" },
      { ctx:"它___好看！\n(haqiqatan)", opts:["很","也","真","太"],                                     ans:2, exp:"真 — haqiqatan: 真好看！" },
    ],
  },
  6: {
    title: "6-dars: Transport va xarid audio o'yinlari",
    listen: [
      { zh:"你去哪儿？",             py:"Nǐ qù nǎr?",               uz:"Qayerga borasan?",                opts:["Qayerga borasan?","Nima qilasan?","Qachon borasan?","Kim bilan borasan?"],         ans:0 },
      { zh:"我去超市买东西。",       py:"Wǒ qù chāoshì mǎi dōngxi.", uz:"Supermarketga xarid qilgani.",    opts:["Maktabga boraman.","Supermarketga xarid qilgani.","Uyga qaytaman.","Ishga boraman."], ans:1 },
      { zh:"怎么去那边？",           py:"Zěnme qù nàbiān?",          uz:"U tomonga qanday borish?",         opts:["U tomonga qanday borish?","U tomonda nima bor?","U tomonda kim bor?","Narxi qancha?"], ans:0 },
      { zh:"坐出租车去。",           py:"Zuò chūzūchē qù.",          uz:"Taksi bilan boring.",              opts:["Yayov boring.","Metro bilan boring.","Taksi bilan boring.","Avtobus bilan boring."],  ans:2 },
      { zh:"包子非常好吃！",         py:"Bāozi fēicháng hǎochī!",    uz:"Bao-tzi juda mazali!",             opts:["Bao-tzi juda qimmat!","Bao-tzi juda mazali!","Bao-tzi juda katta!","Bao-tzi yoqimsiz."], ans:1 },
      { zh:"买一些牛奶。",           py:"Mǎi yīxiē niúnǎi.",        uz:"Bir oz sut sotib oling.",           opts:["Bir oz sut sotib oling.","Ko'p sut sotib oling.","Sut ichib oling.","Sut berish kerak."], ans:0 },
      { zh:"晚上一起吃晚饭吧！",     py:"Wǎnshang yīqǐ chī wǎnfàn ba!", uz:"Birga kechki ovqat yeymiz!",  opts:["Birga nonushta yeymiz.","Birga tushlik qilamiz.","Birga kechki ovqat yeymiz.","Birga uxlaymiz."], ans:2 },
      { zh:"那边的米饭非常好吃！",   py:"Nàbiān de mǐfàn fēicháng hǎochī!", uz:"U yoqdagi guruch juda mazali!", opts:["U yoqdagi guruch juda qimmat.","U yoqdagi guruch juda mazali.","U yoqdagi guruch yoqimsiz.","U yoqdagi guruch oz."], ans:1 },
    ],
    whoSays: [
      { zh:"你去哪儿？",             py:"Nǐ qù nǎr?",             opts:["Birov chiqib ketayotganda","Tanishishda","Kechirim so'rashda","Xayrlashishda"],          ans:0 },
      { zh:"怎么去那边？",           py:"Zěnme qù?",              opts:["Yo'l so'rashda","Tanishishda","Kechirim so'rashda","Ovqat yeyishda"],                    ans:0 },
      { zh:"包子非常好吃！",         py:"Fēicháng hǎochī!",       opts:["Taomni tatib ko'rganda","Xayrlashishda","Tanishishda","Yoshni aytishda"],                ans:0 },
      { zh:"一起吃晚饭吧！",         py:"Yīqǐ chī wǎnfàn ba!",   opts:["Birga taklif qilishda","Xayrlashishda","Kechirim so'rashda","Tanishishda"],              ans:0 },
      { zh:"坐公共汽车，非常方便！", py:"...",                     opts:["Transport tavsiya qilishda","Tanishishda","Kechirim so'rashda","Salomlashishda"],        ans:0 },
    ],
    complete: [
      { ctx:"我去超市___东西。\n(sotib olmoq)", opts:["吃","买","做","看"],       ans:1, exp:"买 = sotib olmoq: 去超市买东西" },
      { ctx:"___么去那边？\n(qanday)", opts:["哪","什","怎","多"],                ans:2, exp:"怎么 = qanday qilib" },
      { ctx:"坐出租车___超市。\n(bormoq)", opts:["在","是","去","有"],            ans:2, exp:"坐出租车去超市 — taksi bilan bormoq" },
      { ctx:"包子非常好___！\n(mazali)", opts:["看","吃","听","做"],              ans:1, exp:"好吃 = mazali (yeyishga yaxshi)" },
      { ctx:"买一___牛奶。\n(bir oz)", opts:["个","口","些","岁"],                ans:2, exp:"一些 = bir oz, biroz" },
    ],
  },
  7: {
    title: "7-dars: Vaqt va kun rejasi audio o'yinlari",
    listen: [
      { zh:"现在六点半。",           py:"Xiànzài liù diǎn bàn.",         uz:"Hozir 6:30.",                     opts:["Hozir 6:00.","Hozir 6:30.","Hozir 7:00.","Hozir 7:30."],                     ans:1 },
      { zh:"我晚上六点下班。",       py:"Wǒ wǎnshang liù diǎn xiàbān.",  uz:"Kechqurun 6 da ishdan qaytaman.", opts:["Ertalab 6 da ishga boraman.","Kechqurun 6 da ishdan qaytaman.","Kechqurun 7 da ishga boraman.","Tushda ishdan qaytaman."], ans:1 },
      { zh:"下课后去看电影吧！",     py:"Xià kè hòu qù kàn diànyǐng ba!", uz:"Dars tugagach kino ko'rgani boramiz!", opts:["Dars oldidan kino ko'ramiz.","Dars tugagach kino ko'rgani boramiz.","Kino ko'rmasdan darsga boramiz.","Uyda kino ko'ramiz."], ans:1 },
      { zh:"二十分钟后见！",         py:"Èrshí fēnzhōng hòu jiàn!",      uz:"20 daqiqadan keyin ko'rishamiz!", opts:["15 daqiqadan keyin ko'rishamiz.","20 daqiqadan keyin ko'rishamiz.","30 daqiqadan keyin ko'rishamiz.","1 soatdan keyin ko'rishamiz."], ans:1 },
      { zh:"我在家里休息。",         py:"Wǒ zài jiā lǐ xiūxi.",           uz:"Men uyda dam olaman.",            opts:["Men ishda dam olaman.","Men maktabda dam olaman.","Men uyda dam olaman.","Men supermarketda dam olaman."], ans:2 },
      { zh:"你下午有事吗？",         py:"Nǐ xiàwǔ yǒu shì ma?",          uz:"Peshindan keyin ishing bormi?",   opts:["Ertalab ishing bormi?","Kechqurun ishing bormi?","Peshindan keyin ishing bormi?","Bugun ishing bormi?"], ans:2 },
      { zh:"早上好！八点上课。",     py:"Zǎoshang hǎo! Bā diǎn shàngkè.", uz:"Xayrli tong! Soat 8 da dars.",  opts:["Xayrli kech! Soat 8 da dars.","Xayrli tong! Soat 8 da dars.","Xayrli tong! Soat 9 da dars.","Xayrli kun! Soat 8 da ish."], ans:1 },
      { zh:"电影院在超市里面。",     py:"Diànyǐngyuàn zài chāoshì lǐmiàn.", uz:"Kinoteatr supermarket ichida.", opts:["Kinoteatr kasalxona ichida.","Kinoteatr maktab ichida.","Kinoteatr supermarket ichida.","Kinoteatr uy ichida."], ans:2 },
    ],
    whoSays: [
      { zh:"现在几点？",             py:"Xiànzài jǐ diǎn?",     opts:["Vaqt bilmoqchi bo'lganda","Tanishishda","Kechirim so'rashda","Xayrlashishda"],          ans:0 },
      { zh:"下课后见！",             py:"Xià kè hòu jiàn!",     opts:["Dars paytida xayrlashishda","Tanishishda","Kechirim so'rashda","Salomlashishda"],        ans:0 },
      { zh:"我们去看电影吧！",       py:"...",                   opts:["Taklif qilishda","Kechirim so'rashda","Millat aytishda","Yoshni aytishda"],              ans:0 },
      { zh:"你下午有事吗？",         py:"...",                   opts:["Uchrashuv rejalashtirish oldidan","Tanishishda","Kechirim so'rashda","Xayrlashishda"],   ans:0 },
      { zh:"早上好！",               py:"Zǎoshang hǎo!",        opts:["Ertalab uchrashganda","Kechqurun uchrashganda","Kechirim so'rashda","Xayrlashishda"],    ans:0 },
    ],
    complete: [
      { ctx:"现在___点半。\n(olti yarim)", opts:["五","六","七","八"],                   ans:1, exp:"六点半 = 6:30 (olti butu yarim)" },
      { ctx:"我晚上六点___班。\n(ishdan qaytish)", opts:["上","下","有","在"],           ans:1, exp:"下班 = ishdan qaytmoq" },
      { ctx:"下课___我们去看电影。\n(...dan keyin)", opts:["前","后","里","在"],         ans:1, exp:"后 = ...dan keyin: 下课后" },
      { ctx:"我在家___休息。\n(ichida)", opts:["的","后","里","在"],                     ans:2, exp:"里 = ichida: 家里" },
      { ctx:"我们去看电影___！\n(taklif)", opts:["吗","吧","的","呢"],                   ans:1, exp:"吧 = taklif: ...boramiz!" },
    ],
  },
  8: {
    title: "8-dars: Joylashuv va kasalxona audio o'yinlari",
    listen: [
      { zh:"猫在桌子下面。",           py:"Māo zài zhuōzi xiàmiàn.",         uz:"Mushuk stol ostida.",              opts:["Mushuk stol ustida.","Mushuk stol ostida.","Mushuk sumka ichida.","Mushuk tashqarida."],    ans:1 },
      { zh:"书店在学校前面。",         py:"Shūdiàn zài xuéxiào qiánmiàn.",   uz:"Kitob do'koni maktab oldida.",    opts:["Kitob do'koni maktab orqasida.","Kitob do'koni maktab oldida.","Kitob do'koni maktab yonida.","Kitob do'koni maktabda."], ans:1 },
      { zh:"外面有很多人。",           py:"Wàimiàn yǒu hěn duō rén.",        uz:"Tashqarida ko'p odam bor.",       opts:["Ichkarida ko'p odam bor.","Tashqarida kam odam bor.","Tashqarida ko'p odam bor.","Tashqarida odam yo'q."], ans:2 },
      { zh:"我没看见猫！",             py:"Wǒ méi kànjiàn māo!",             uz:"Mushukni ko'rmadim!",              opts:["Mushukni ko'rdim.","Mushukni ko'rmadim.","Mushuk yo'q.","Mushukni izladim."],               ans:1 },
      { zh:"他在医院工作。",           py:"Tā zài yīyuàn gōngzuò.",          uz:"U kasalxonada ishlaydi.",          opts:["U maktabda ishlaydi.","U supermarketda ishlaydi.","U kasalxonada ishlaydi.","U uyda ishlaydi."], ans:2 },
      { zh:"病人很多，他很忙。",       py:"Bìngrén hěn duō, tā hěn máng.",   uz:"Bemorlar ko'p, u juda band.",     opts:["Bemorlar kam, u dam oladi.","Bemorlar ko'p, u dam oladi.","Bemorlar ko'p, u juda band.","Bemorlar yo'q."], ans:2 },
      { zh:"他六点能到家。",           py:"Tā liù diǎn néng dào jiā.",        uz:"U soat 6 da uyga yetib keladi.",  opts:["U soat 5 da uyga keladi.","U soat 6 da uyga yetib keladi.","U soat 7 da uyga keladi.","U uyga kela olmaydi."], ans:1 },
      { zh:"我的房间不大，很小。",     py:"Wǒ de fángjiān bú dà, hěn xiǎo.", uz:"Xonam katta emas, juda kichik.",  opts:["Xonam juda katta.","Xonam katta emas, juda kichik.","Xonam o'rtacha.","Xonam juda chiroyli."], ans:1 },
    ],
    whoSays: [
      { zh:"你看见我的猫了吗？",       py:"...",  opts:["Mushukni qidirganida","Tanishishda","Kechirim so'rashda","Xayrlashishda"],              ans:0 },
      { zh:"病人很多，我很忙！",       py:"...",  opts:["Doktor yoki hamshira ish haqida","Tanishishda","Dam olishda","Kechirim so'rashda"],    ans:0 },
      { zh:"猫在桌子下面！",           py:"...",  opts:["Mushukni topganda","Xayrlashishda","Tanishishda","Ovqat yeyishda"],                    ans:0 },
      { zh:"他今天不能来。",           py:"...",  opts:["Kimdir kela olmasligi haqida xabar berganda","Tanishishda","Kechirim so'rashda","Xayrlashishda"], ans:0 },
      { zh:"超市在学校前面。",         py:"...",  opts:["Yo'l ko'rsatishda","Tanishishda","Kechirim so'rashda","Salomlashishda"],                ans:0 },
    ],
    complete: [
      { ctx:"猫在桌子___面。\n(ostida)", opts:["上","下","里","外"],           ans:1, exp:"下面 = ostida: 桌子下面" },
      { ctx:"超市在学校___面。\n(oldida)", opts:["后","左","前","右"],          ans:2, exp:"前面 = oldida: 学校前面" },
      { ctx:"我___看见猫。\n(ko'rmadim)", opts:["不","没","也","很"],           ans:1, exp:"没 = harakat sodir bo'lmagan inkor" },
      { ctx:"他___到家了。\n(yetib keloladi)", opts:["想","会","能","喜欢"],    ans:2, exp:"能 = imkoniyat: bora/kela olmoq" },
      { ctx:"外___有很多人。\n(tashqarida)", opts:["里","面","下","前"],         ans:1, exp:"外面 = tashqarisida" },
    ],
  },
  9: {
    title: "9-dars: Maktab va faoliyat audio o'yinlari",
    listen: [
      { zh:"我明天上午在学校学习。",     py:"Wǒ míngtiān shàngwǔ zài xuéxiào xuéxí.", uz:"Ertaga tong maktabda o'qiyman.",        opts:["Ertaga tong uyda o'qiyman.","Ertaga tong maktabda o'qiyman.","Bugun tong maktabda o'qiyman.","Ertaga kechqurun maktabda."],       ans:1 },
      { zh:"学校前边有超市。",           py:"Xuéxiào qiánbiān yǒu chāoshì.",           uz:"Maktab oldida supermarket bor.",        opts:["Maktab orqasida supermarket bor.","Maktab yonida supermarket bor.","Maktab oldida supermarket bor.","Maktabda supermarket bor."],      ans:2 },
      { zh:"这本书是第一本。",           py:"Zhè běn shū shì dì yī běn.",              uz:"Bu birinchi kitob.",                    opts:["Bu ikkinchi kitob.","Bu oxirgi kitob.","Bu birinchi kitob.","Bu eng yaxshi kitob."],                                                       ans:2 },
      { zh:"我喜欢唱歌！",               py:"Wǒ xǐhuan chànggē!",                      uz:"Men qo'shiq aytishni sevaman!",         opts:["Men qo'shiq eshitishni sevaman.","Men qo'shiq aytishni sevaman.","Men qo'shiq bilmayman.","Men qo'shiq yoqtirmayman."],              ans:1 },
      { zh:"和朋友一起玩！",             py:"Hé péngyou yīqǐ wán!",                    uz:"Do'st bilan birga o'ynamoq!",           opts:["Do'st bilan birga o'qimoq.","Yolg'iz o'ynamoq.","Do'st bilan birga o'ynamoq.","Do'st bilan birga kuylamoq."],                       ans:2 },
      { zh:"这首歌真好听！",             py:"Zhè shǒu gē zhēn hǎotīng!",               uz:"Bu qo'shiq haqiqatan yoqimli!",         opts:["Bu qo'shiq juda qiyin.","Bu qo'shiq yoqimsiz.","Bu qo'shiq haqiqatan yoqimli.","Bu qo'shiq eski."],                                  ans:2 },
      { zh:"白天我在家读书。",           py:"Báitiān wǒ zài jiā dúshū.",               uz:"Kunduzi uyda kitob o'qiyman.",          opts:["Kechqurun uyda kitob o'qiyman.","Kunduzi maktabda kitob o'qiyman.","Kunduzi uyda kitob o'qiyman.","Kunduzi uyda dam olaman."],       ans:2 },
      { zh:"狗在外边玩。",               py:"Gǒu zài wàibiān wán.",                     uz:"It tashqarida o'ynamoqda.",             opts:["Mushuk tashqarida.","It ichkarida o'ynamoqda.","It tashqarida o'ynamoqda.","It uxlamoqda."],                                          ans:2 },
    ],
    whoSays: [
      { zh:"我明天上午在学校学习。",    py:"...", opts:["O'quvchi ertaga rejasini aytganda","Tanishishda","Kechirim so'rashda","Xayrlashishda"],  ans:0 },
      { zh:"这首歌真好听！",            py:"...", opts:["Yoqimli qo'shiq eshitganda","Ishda","Kechirim so'rashda","Tanishishda"],                  ans:0 },
      { zh:"和朋友一起玩！",            py:"...", opts:["Do'stlar bilan o'ynashga taklif qilganda","Darsda","Kechirim so'rashda","Ishda"],          ans:0 },
      { zh:"这本书是第一本。",          py:"...", opts:["Kitobni tanishtirganida","Tanishishda","Kechirim so'rashda","Xayrlashishda"],               ans:0 },
      { zh:"学校前边有超市。",          py:"...", opts:["Yo'l ko'rsatishda","Kechirim so'rashda","Tanishishda","Salomlashishda"],                    ans:0 },
    ],
    complete: [
      { ctx:"我明天___午在学校学习。\n(tong)", opts:["下","上","早","白"],                   ans:1, exp:"上午 = tong (9-12): 上午在学校" },
      { ctx:"这___书是第一本。\n(kitob birligi)", opts:["个","只","本","口"],                ans:2, exp:"本 — kitob/daftar sanash birligi" },
      { ctx:"___边那家店很好。\n(old tomon)", opts:["后","外","上","前"],                    ans:3, exp:"前边 = old tomonda" },
      { ctx:"我和朋友一起___歌。\n(qo'shiq)", opts:["唱","玩","读","学"],                   ans:0, exp:"唱歌 = qo'shiq aytmoq" },
      { ctx:"___天我在家读书。\n(kunduzi)", opts:["早","晚","白","下"],                      ans:2, exp:"白天 = kunduzi" },
    ],
  },
  10: {
    title: "10-dars: Do'kon va bozor audio o'yinlari",
    listen: [
      { zh:"这儿的苹果真便宜！",       py:"Zhèr de píngguǒ zhēn piányí!",       uz:"Bu yerdagi olmalar haqiqatan arzon!",    opts:["Bu yerdagi olmalar juda qimmat!","Bu yerdagi olmalar haqiqatan arzon!","U yerdagi olmalar arzon.","Bu yerdagi mevalar mazali."],      ans:1 },
      { zh:"这些苹果多少钱一斤？",     py:"Zhèxiē píngguǒ duōshao qián yī jīn?", uz:"Bu olmalar bir jini qancha?",           opts:["Bu olmalar nechta?","Bu olmalar bir jini qancha?","Bu olmalar qanday?","Bu olmalar qancha?"],                                        ans:1 },
      { zh:"太贵了！便宜一点吧！",     py:"Tài guì le! Piányí yīdiǎn ba!",       uz:"Juda qimmat! Ozroq arzonlashtiring!",  opts:["Juda arzon! Ko'proq bering!","Juda yaxshi! Yana olayman!","Juda qimmat! Ozroq arzonlashtiring!","Juda mazali! Yana bering!"],       ans:2 },
      { zh:"这件衣服怎么样？",         py:"Zhè jiàn yīfu zěnmeyàng?",            uz:"Bu kiyim qanday?",                     opts:["Bu kiyim qancha?","Bu kiyim qanday?","Bu kiyim qayerda?","Bu kiyim kimniki?"],                                                         ans:1 },
      { zh:"那件女衣服八十块。",       py:"Nà jiàn nǚ yīfu bāshí kuài.",         uz:"U ayollar kiyimi 80 yuan.",             opts:["U ayollar kiyimi 50 yuan.","U erkaklar kiyimi 80 yuan.","U ayollar kiyimi 80 yuan.","U ayollar kiyimi 18 yuan."],                    ans:2 },
      { zh:"那儿的东西真便宜！",       py:"Nàr de dōngxi zhēn piányí!",           uz:"U yerdagi narsalar haqiqatan arzon!",  opts:["Bu yerdagi narsalar qimmat.","U yerdagi narsalar haqiqatan arzon!","U yerdagi narsalar qimmat.","U yerdagi narsalar yaxshi."],       ans:1 },
      { zh:"这些水果都很新鲜。",       py:"Zhèxiē shuǐguǒ dōu hěn xīnxiān.",    uz:"Bu mevalar hammasi juda yangi.",       opts:["U mevalar hammasi yangi.","Bu mevalar hammasi juda yangi.","Bu mevalar ba'zisi yangi.","Bu mevalar yaxshi emas."],                    ans:1 },
      { zh:"我买两斤苹果和一件衣服。", py:"Wǒ mǎi liǎng jīn píngguǒ hé yī jiàn yīfu.", uz:"Ikki jin olma va bitta kiyim olaman.", opts:["Bir jin olma va ikki kiyim.","Ikki jin olma va bitta kiyim.","Ikki kiyim va bir jin.","Faqat ikki jin olma."],           ans:1 },
    ],
    whoSays: [
      { zh:"这儿的苹果真便宜！",       py:"...", opts:["Arzon narxda bozorda xarid qilganda","Darsda","Kechirim so'rashda","Tanishishda"],                  ans:0 },
      { zh:"太贵了！便宜一点吧！",     py:"...", opts:["Narx muzokara qilganda","Tanishishda","Kechirim so'rashda","Xayrlashishda"],                          ans:0 },
      { zh:"这些苹果多少钱？",         py:"...", opts:["Narx so'raganda","Tanishishda","Kechirim so'rashda","Salomlashishda"],                                ans:0 },
      { zh:"这件衣服怎么样？",         py:"...", opts:["Kiyimni ko'rib baho berganda","Tanishishda","Kechirim so'rashda","Xayrlashishda"],                    ans:0 },
      { zh:"非常新鲜！今天早上来的。", py:"...", opts:["Sotuvchi mahsulot haqida aytganda","Tanishishda","Kechirim so'rashda","Dam olishda"],                  ans:0 },
    ],
    complete: [
      { ctx:"这儿的苹果真___宜！\n(arzon)", opts:["便","贵","多","少"],               ans:0, exp:"便宜 (piányí) = arzon" },
      { ctx:"这___苹果多少钱？\n(bular)", opts:["个","些","件","本"],                  ans:1, exp:"这些 = bular (ko'plik)" },
      { ctx:"太___了！\n(qimmat)", opts:["便","贵","少","多"],                         ans:1, exp:"贵 (guì) = qimmat: 太贵了！" },
      { ctx:"一斤苹果三___五。\n(yuan)", opts:["元","块","分","毛"],                    ans:1, exp:"块 = yuan (og'zaki): 三块五" },
      { ctx:"这件衣服___么样？\n(qanday baho)", opts:["什","怎","哪","多"],             ans:1, exp:"怎么样 = qanday? (baho so'rash)" },
    ],
  },
  11: {
    title: "11-dars: Faoliyat va niyat audio o'yinlari",
    listen: [
      { zh:"我正在吃饭呢。",             py:"Wǒ zhèngzài chīfàn ne.",         uz:"Men hozir ovqat yeyapman.",            opts:["Men hozir uxlamoqdaman.","Men hozir mashina haydamoqdaman.","Men hozir ovqat yeyapman.","Men hozir o'qimoqdaman."],         ans:2 },
      { zh:"他正在睡觉呢。",             py:"Tā zhèngzài shuìjiào ne.",        uz:"U hozir uxlamoqda.",                   opts:["U hozir o'rindan turmoqda.","U hozir ovqat yeyapti.","U hozir uxlamoqda.","U hozir mashina haydamoqda."],            ans:2 },
      { zh:"吃饭的时候不看手机。",       py:"Chīfàn de shíhou bù kàn shǒujī.", uz:"Ovqat yeyayotganda telefon ko'rma.",  opts:["Telefon ko'rayotganda ovqat yema.","Ovqat yeyayotganda telefon ko'rma.","Ovqat yeyayotganda telefon ko'r.","Uxlayotganda telefon ko'rma."], ans:1 },
      { zh:"我不知道那个饭店在哪里。",   py:"Wǒ bù zhīdào nàge fàndiàn zài nǎlǐ.", uz:"U restoran qayerdaligini bilmayman.", opts:["U restoran juda qimmat ekanligini bilaman.","U restoran yaxshi ekanligini bilaman.","U restoran qayerdaligini bilmayman.","U restoran yopiq ekanligini bilaman."], ans:2 },
      { zh:"他要学医，当医生。",         py:"Tā yào xué yī, dāng yīshēng.",   uz:"U tibbiyot o'rganib shifokor bo'lmoqchi.", opts:["U tibbiyot o'qiyotir.","U shifokor bo'lmoqchi emas.","U tibbiyot o'rganib shifokor bo'lmoqchi.","U hozir shifokor."],           ans:2 },
      { zh:"不要看手机！",               py:"Bú yào kàn shǒujī!",             uz:"Telefon ko'rma!",                      opts:["Telefon ko'r!","Telefon sotib ol!","Telefon ko'rma!","Telefon top!"],                                                               ans:2 },
      { zh:"昨天他正在开车呢。",         py:"Zuótiān tā zhèngzài kāichē ne.",  uz:"Kecha u mashina haydayotgan edi.",     opts:["Bugun u mashina haydayapti.","Kecha u uxlayotgan edi.","Kecha u mashina haydayotgan edi.","Ertaga u mashina haydaydi."],       ans:2 },
      { zh:"我七点起床，十一点睡觉。",   py:"Wǒ qī diǎn qǐchuáng, shíyī diǎn shuìjiào.", uz:"Men 7 da turaman, 11 da uxlayman.", opts:["Men 8 da turaman, 11 da uxlayman.","Men 7 da turaman, 10 da uxlayman.","Men 7 da turaman, 11 da uxlayman.","Men 6 da turaman, 12 da uxlayman."], ans:2 },
    ],
    whoSays: [
      { zh:"我正在吃饭呢，后来打电话！",py:"...", opts:["Telefon qo'ng'irog'i paytida ovqat yeyayotganda","Tanishishda","Kechirim so'rashda","Xayrlashishda"],    ans:0 },
      { zh:"不要看手机！",               py:"...", opts:["Ota-ona yoki o'qituvchi taqiq qilganda","Tanishishda","Salomlashishda","Kechirim so'rashda"],           ans:0 },
      { zh:"你知道那个饭店吗？",         py:"...", opts:["Biror joy haqida ma'lumot so'raganda","Tanishishda","Kechirim so'rashda","Xayrlashishda"],               ans:0 },
      { zh:"他正在读大学呢！",           py:"...", opts:["Kimnidir o'qishi haqida xabar berganda","Tanishishda","Kechirim so'rashda","Xayrlashishda"],             ans:0 },
      { zh:"起床了！九点了！",           py:"...", opts:["Uxlayotgan odamni uyg'otganda","Tanishishda","Kechirim so'rashda","Do'kon ochilganda"],                 ans:0 },
    ],
    complete: [
      { ctx:"我___在吃饭呢。\n(hozir ... qilmoqda)", opts:["在","正","也","就"],        ans:1, exp:"正在 = hozir ... qilmoqda" },
      { ctx:"吃饭的___候不看手机。\n(paytida)", opts:["时","的","正","在"],              ans:0, exp:"的时候 = ... paytida" },
      { ctx:"我不___道他在哪里。\n(bilmoq)", opts:["想","说","知","问"],                 ans:2, exp:"知道 = bilmoq" },
      { ctx:"他___起床了。\n(kerak/bo'lmoqchi)", opts:["想","会","要","能"],             ans:2, exp:"要 = kerak / bo'lmoqchi (kuchli)" },
      { ctx:"昨天他正在开___呢。\n(mashina)", opts:["门","车","书","饭"],                ans:1, exp:"开车 = mashina haydamoq" },
    ],
  },
  12: {
    title: "12-dars: Ob-havo va sog'liq audio o'yinlari",
    listen: [
      { zh:"昨天下雪了！",               py:"Zuótiān xià xuě le!",         uz:"Kecha qor yog'di!",              opts:["Kecha yomg'ir yog'di.","Bugun qor yog'di.","Kecha qor yog'di!","Ertaga qor yog'adi."],                 ans:2 },
      { zh:"我有点儿冷。",               py:"Wǒ yǒudiǎnr lěng.",           uz:"Men biroz sovuq his qilyapman.",  opts:["Men juda sovuq.","Men biroz sovuq his qilyapman.","Men biroz issiq.","Men hech ham sovuq emas."],      ans:1 },
      { zh:"他生病了，要去看病。",       py:"Tā shēngbìng le, yào qù kànbìng.", uz:"U kasal bo'ldi, doktorga ko'rinishi kerak.", opts:["U doktorga ko'rindi.","U kasal emas.","U kasal bo'ldi, doktorga ko'rinishi kerak.","U doktornikidan qaytdi."], ans:2 },
      { zh:"多喝热水，多休息！",         py:"Duō hē rè shuǐ, duō xiūxi!",  uz:"Ko'proq iliq suv iching, ko'proq dam oling!", opts:["Ko'proq dori iching.","Ko'proq yuring.","Ko'proq iliq suv iching, ko'proq dam oling!","Kasalxonaga boring."], ans:2 },
      { zh:"你觉得怎么样？",             py:"Nǐ juéde zěnmeyàng?",         uz:"Sen qanday his qilyapsan?",       opts:["Sen qayerga borasan?","Sen qanday his qilyapsan?","Sen nima yeyapsan?","Sen qachon qaytasan?"],         ans:1 },
      { zh:"吃药了吗？",                 py:"Chī yào le ma?",               uz:"Dorini ichdingmi?",               opts:["Ovqat yedingmi?","Dorini ichdingmi?","Suv ichdingmi?","Dori oldingmi?"],                               ans:1 },
      { zh:"明天再来医院。",             py:"Míngtiān zài lái yīyuàn.",     uz:"Ertaga yana kasalxonaga keling.", opts:["Bugun kasalxonaga boring.","Ertaga kasalxonaga keling.","Ertaga yana kasalxonaga keling.","Hech qachon kasalxonaga kelmang."], ans:2 },
      { zh:"今天天气有点儿冷。",         py:"Jīntiān tiānqì yǒudiǎnr lěng.", uz:"Bugun ob-havo biroz sovuq.",    opts:["Bugun ob-havo juda sovuq.","Bugun ob-havo biroz issiq.","Bugun ob-havo biroz sovuq.","Bugun ob-havo yaxshi."],  ans:2 },
    ],
    whoSays: [
      { zh:"多喝热水，多休息！",         py:"...", opts:["Shifokor kasal bemorga","Tanishishda","Kechirim so'rashda","Xayrlashishda"],      ans:0 },
      { zh:"今天下雪了，有点儿冷！",     py:"...", opts:["Ob-havo haqida xabar berganda","Tanishishda","Kechirim so'rashda","Do'konda"],    ans:0 },
      { zh:"你吃药了吗？",               py:"...", opts:["Kasal odamga g'amxo'rlik qilganda","Tanishishda","Kechirim so'rashda","Ishda"],   ans:0 },
      { zh:"我有点儿生病了，来不了。",   py:"...", opts:["Kasal bo'lganda uzr aytganda","Tanishishda","Kechirim so'rashda","Xayrlashishda"],ans:0 },
      { zh:"好一点儿了，谢谢！",         py:"...", opts:["Biroz tuzalganda minnatdorlik bildiranda","Tanishishda","Kechirim so'rashda","Xayrlashishda"], ans:0 },
    ],
    complete: [
      { ctx:"昨天___雪了！\n(qor yog'moq)", opts:["有","来","下","去"],             ans:2, exp:"下雪 = qor yog'moq: 下雪了" },
      { ctx:"我有___儿冷。\n(biroz)", opts:["些","一","点","点儿"],                  ans:3, exp:"有点儿 = biroz (salbiy his)" },
      { ctx:"你___得怎么样？\n(his qilmoq)", opts:["知","觉","想","说"],             ans:1, exp:"觉得 = his qilmoq / deb o'ylamoq" },
      { ctx:"多___热水！\n(ichmoq)", opts:["吃","买","喝","看"],                     ans:2, exp:"喝 = ichmoq (suyuqlik)" },
      { ctx:"明天___来吧！\n(yana)", opts:["还","也","再","又"],                     ans:2, exp:"再 = yana (kelgusi harakat)" },
    ],
  },
  13: {
    title: "13-dars: Restoran va xushmuomalalik audio o'yinlari",
    listen: [
      { zh:"请给我一杯茶！",             py:"Qǐng gěi wǒ yī bēi chá!",        uz:"Iltimos, menga bir piyola choy bering!",  opts:["Menga bir piyola suv bering.","Iltimos, menga bir piyola choy bering!","Menga ikki piyola choy bering.","Iltimos, menga choy sotib oling."],        ans:1 },
      { zh:"可以坐这儿吗？",             py:"Kěyǐ zuò zhèr ma?",              uz:"Bu yerga o'tirsam bo'ladimi?",             opts:["Bu yerda nima bor?","Bu yerga o'tirsam bo'ladimi?","Bu yer qayerda?","Bu yerda kim o'tiribdi?"],                                                    ans:1 },
      { zh:"没问题！",                   py:"Méi wèntí!",                      uz:"Muammo yo'q!",                             opts:["Muammo bor!","Muammo yo'q!","Savol bormi?","Bilmayman."],                                                                                        ans:1 },
      { zh:"我要面包和鸡蛋。",           py:"Wǒ yào miànbāo hé jīdàn.",       uz:"Non va tuxum olaман.",                     opts:["Non va choy olaман.","Tuxum va choy olaман.","Non va tuxum olaман.","Guruch va tuxum olaман."],                                                   ans:2 },
      { zh:"先生，请坐！",               py:"Xiānsheng, qǐng zuò!",            uz:"Janob, marhamat o'tiring!",                opts:["Janob, salom!","Janob, rahmat!","Xonim, o'tiring!","Janob, marhamat o'tiring!"],                                                                 ans:3 },
      { zh:"等一下，服务员！",           py:"Děng yīxià, fúwùyuán!",           uz:"Bir lahza, xizmatchi!",                    opts:["Kuting, shifokor!","Bir lahza, xizmatchi!","Kuting, sotuvchi!","Bir lahza, o'qituvchi!"],                                                        ans:1 },
      { zh:"这里可以打电话吗？",         py:"Zhèlǐ kěyǐ dǎ diànhuà ma?",      uz:"Bu yerda telefonda gapirsa bo'ladimi?",    opts:["Bu yerda telefon sotiladi?","Bu yerda telefonda gapirsa bo'ladimi?","Bu yerda telefon bormi?","Bu yerda telefon qancha?"],                        ans:1 },
      { zh:"我要一半面包，谢谢。",       py:"Wǒ yào yībàn miànbāo, xièxie.",  uz:"Yarim non olaман, rahmat.",                opts:["Bir non olaман.","Ikki non olaман.","Yarim non olaман, rahmat.","Non kerak emas."],                                                              ans:2 },
    ],
    whoSays: [
      { zh:"请给我一杯茶！",             py:"...", opts:["Restoranda buyurtma berganda","Tanishishda","Kechirim so'rashda","Xayrlashishda"],    ans:0 },
      { zh:"可以，请坐！",               py:"...", opts:["Xizmatchi mehmonni kutib olganda","Tanishishda","Kechirim so'rashda","Salomlashishda"], ans:0 },
      { zh:"你要什么早饭？",             py:"...", opts:["Xizmatchi buyurtma so'raganda","Tanishishda","Kechirim so'rashda","Xayrlashishda"],   ans:0 },
      { zh:"没问题！还有什么问题吗？",   py:"...", opts:["Xizmatchi xizmat ko'rsatganda","Tanishishda","Kechirim so'rashda","Xayrlashishda"],   ans:0 },
      { zh:"等一下！可以坐这儿吗？",     py:"...", opts:["Yangi kelgan mehmon so'raganda","Tanishishda","Kechirim so'rashda","Xayrlashishda"],  ans:0 },
    ],
    complete: [
      { ctx:"请___我一杯茶。\n(bermoq)", opts:["买","给","来","要"],               ans:1, exp:"给 = bermoq: 请给我一杯茶" },
      { ctx:"可___，请坐！\n(mumkin)", opts:["是","有","以","来"],                  ans:2, exp:"可以 = mumkin, bo'ladi" },
      { ctx:"等___下！\n(bir lahza)", opts:["一","那","这","也"],                   ans:0, exp:"一下 = bir lahza: 等一下！" },
      { ctx:"没___题！\n(muammo yo'q)", opts:["有","问","好","是"],                 ans:1, exp:"没问题 = muammo yo'q" },
      { ctx:"我要面包和___蛋。\n(tuxum)", opts:["牛","鸡","好","早"],              ans:1, exp:"鸡蛋 = tuxum" },
    ],
  },
  14: {
    title: "14-dars: Kino va o'rganish audio o'yinlari",
    listen: [
      { zh:"我看了一个电影。",           py:"Wǒ kàn le yī gè diànyǐng.",       uz:"Men bir kino ko'rdim.",              opts:["Men bir kino ko'raman.","Men bir kino ko'rdim.","Men bir kitob o'qidim.","Men bir qo'shiq tingladim."],           ans:1 },
      { zh:"他们都是中学生。",           py:"Tāmen dōu shì zhōngxuéshēng.",    uz:"Ular hammasi o'rta maktab o'quvchisi.", opts:["Ular ba'zilari o'quvchi.","Ular hammasi talaba.","Ular hammasi o'rta maktab o'quvchisi.","Ular boshlang'ich o'quvchi."], ans:2 },
      { zh:"有些汉字很难写。",           py:"Yǒuxiē Hànzì hěn nán xiě.",       uz:"Ba'zi harflar yozish juda qiyin.",   opts:["Hamma harflar qiyin.","Ba'zi harflar yozish juda qiyin.","Hamma harflar oson.","Ba'zi harflar chiroyli."],        ans:1 },
      { zh:"我听了很多汉语歌。",         py:"Wǒ tīng le hěn duō Hànyǔ gē.",    uz:"Men ko'p xitoycha qo'shiq tingladim.", opts:["Men ko'p musiqa tinglayman.","Men ko'p xitoycha qo'shiq tingladim.","Men biroz musiqa tingladim.","Men qo'shiq yozmadim."], ans:1 },
      { zh:"有的喜欢，有的不喜欢。",     py:"Yǒude xǐhuan, yǒude bù xǐhuan.",  uz:"Ba'zilari yaxshi ko'radi, ba'zilari yo'q.", opts:["Hamma yaxshi ko'radi.","Hech kim yaxshi ko'rmaydi.","Ba'zilari yaxshi ko'radi, ba'zilari yo'q.","Ikkalasi ham yaxshi ko'radi."], ans:2 },
      { zh:"明年我要去中国学汉语。",     py:"Míngnián wǒ yào qù Zhōngguó.",    uz:"Kelgusi yil Xitoyga xitoy tilini o'rganishga boraman.", opts:["Bu yil Xitoyga boraman.","Kelgusi yil Xitoyga xitoy tilini o'rganishga boraman.","Kelgusi yil Koreya tiliga boraman.","Men hech qachon Xitoyga bormayman."], ans:1 },
      { zh:"哪些汉字你会写？",           py:"Nǎxiē Hànzì nǐ huì xiě?",         uz:"Qaysi harflarni yoza olasiz?",      opts:["Nechta harf yozasiz?","Qaysi harflarni yoza olasiz?","Harf yozishni yaxshi ko'rasizmi?","Harf qiyin?"],              ans:1 },
      { zh:"我写了二十个汉字。",         py:"Wǒ xiě le èrshí gè Hànzì.",       uz:"Men yigirmata harf yozdim.",         opts:["Men o'nta harf yozdim.","Men yigirmata harf yozdim.","Men o'ttizta harf yozdim.","Men bir harf yozmadim."],       ans:1 },
    ],
    whoSays: [
      { zh:"昨天你做什么了？",           py:"...", opts:["Kimdir kechani so'raganda","Tanishishda","Kechirim so'rashda","Xayrlashishda"],        ans:0 },
      { zh:"有些汉字很难！",             py:"...", opts:["O'quvchi o'rganish haqida","Doktor bemorga","Sotuvchi xaridorga","Shifokor kasalga"], ans:0 },
      { zh:"他们都在学汉语。",           py:"...", opts:["Guruh haqida xabar berganda","Tanishishda","Kechirim so'rashda","Xayrlashishda"],       ans:0 },
      { zh:"明年我要去中国！",           py:"...", opts:["Kelajak reja aytganda","Tanishishda","Kechirim so'rashda","Xayrlashishda"],             ans:0 },
      { zh:"有的喜欢，有的不喜欢。",     py:"...", opts:["Guruh ichidagi farqni aytganda","Tanishishda","Kechirim so'rashda","Xayrlashishda"],    ans:0 },
    ],
    complete: [
      { ctx:"我看___一个电影。\n(o'tgan zamon)", opts:["着","了","过","的"],           ans:1, exp:"Fe'l + 了 = o'tgan harakat: 看了" },
      { ctx:"他们___是学生。\n(hammasi)", opts:["有些","有的","都","哪些"],             ans:2, exp:"都 = hammasi (ko'plik umumlashtirish)" },
      { ctx:"有___汉字很难写。\n(ba'zilari)", opts:["的","些","都","哪"],               ans:1, exp:"有些 = ba'zilari (miqdor)" },
      { ctx:"她___都很聪明。\n(ular-ayollar)", opts:["他们","她们","它们","大家"],      ans:1, exp:"她们 = ular (faqat ayollar)" },
      { ctx:"___些汉字你会写？\n(qaysilar)", opts:["有","那","这","哪"],               ans:3, exp:"哪些 = qaysilar? (ko'plik savol)" },
    ],
  },
  15: {
    title: "15-dars: Sayohat va aeroport audio o'yinlari",
    listen: [
      { zh:"去年我去了西安！",               py:"Qùnián wǒ qù le Xī'ān!",       uz:"O'tgan yil Si'anga bordim!",          opts:["Bu yil Si'anga boraman.","O'tgan yil Si'anga bordim.","Kelgusi yil Si'anga boraman.","Ikki yil oldin Si'anga bordim."],     ans:1 },
      { zh:"西安真好玩儿！",                 py:"Xī'ān zhēn hǎowánr!",           uz:"Si'an haqiqatan qiziqarli!",          opts:["Si'an juda qimmat.","Si'an juda sovuq.","Si'an haqiqatan qiziqarli.","Si'an juda katta."],                                      ans:2 },
      { zh:"我住了两年了。",                 py:"Wǒ zhù le liǎng nián le.",       uz:"Ikki yildan beri yashayapman.",       opts:["Ikki yil yashadim (tugadi).","Ikki yildan beri yashayapman.","Uch yildan beri yashayapman.","Bir yil yashadim."],             ans:1 },
      { zh:"飞机要两个小时。",               py:"Fēijī yào liǎng gè xiǎoshí.",   uz:"Samolyot ikki soat davom etadi.",     opts:["Samolyot bir soat davom etadi.","Samolyot ikki soat davom etadi.","Samolyot uch soat davom etadi.","Samolyot to'rt soat davom etadi."], ans:1 },
      { zh:"那我去机场接你！",               py:"Nà wǒ qù jīchǎng jiē nǐ!",     uz:"Unda men aeroportga seni kutib olaman!", opts:["Unda men uyga boraman.","Unda sen aeroportga kel.","Unda men aeroportga seni kutib olaman.","Unda birga boramiz."],       ans:2 },
      { zh:"大兴机场见！",                   py:"Dàxīng Jīchǎng jiàn!",          uz:"Daxing aeroportida ko'rishamiz!",     opts:["Daxing aeroportida ko'rishamiz.","Daxing aeroportiga boraman.","Daxing aeroporti yaxshi.","Daxing aeroportida kutaman."],       ans:0 },
      { zh:"她住在北京，住了三年了。",       py:"Tā zhù zài Běijīng, zhù le sān nián le.", uz:"U Pekinda yashaydi, uch yildan beri.", opts:["U Pekinda uch yil yashadi (tugadi).","U Pekinda yashaydi, uch yildan beri.","U Pekinda besh yildan beri yashaydi.","U Pekinda yashaydi, bir yildan beri."], ans:1 },
      { zh:"我很爱我的家人和男朋友！",       py:"Wǒ hěn ài wǒ de jiārén hé nánpéngyou!", uz:"Oilamni va sevgilimni juda sevaman!", opts:["Oilamni ko'rmoqchiman.","Sevgilimni ko'rmoqchiman.","Oilamni va sevgilimni juda sevaman.","Oilamni biroz yaxshi ko'raman."], ans:2 },
    ],
    whoSays: [
      { zh:"那我去机场接你！",               py:"...", opts:["Do'stni kutib olishni taklif qilganda","Tanishishda","Kechirim so'rashda","Xayrlashishda"],   ans:0 },
      { zh:"西安真好玩儿！",                 py:"...", opts:["Sayohat tajribasini ulashganda","Doktorga","Sotuvchiga","Kechirim so'rashda"],                  ans:0 },
      { zh:"我住了三年了！",                 py:"...", opts:["Qayerda yashashini aytganda","Tanishishda","Kechirim so'rashda","Xayrlashishda"],              ans:0 },
      { zh:"大兴机场见！",                   py:"...", opts:["Uchrashuv joyini belgilashda","Tanishishda","Kechirim so'rashda","Do'konda"],                  ans:0 },
      { zh:"要早点来哦！",                   py:"...", opts:["Erta kelishini eslatganda","Tanishishda","Kechirim so'rashda","Salomlashishda"],               ans:0 },
    ],
    complete: [
      { ctx:"去年我去了___安。\n(shahar nomi)", opts:["北","西","东","南"],                    ans:1, exp:"西安 (Xī'ān) = Si'an shahri" },
      { ctx:"我住了两___了。\n(yil davomiylik)", opts:["天","月","年","时"],                  ans:2, exp:"年 = yil: 两年了 = ikki yildan beri" },
      { ctx:"___我去机场接你！\n(unda)", opts:["这","那","哪","有"],                          ans:1, exp:"那 = unda, u holda (xulosa)" },
      { ctx:"西安真好玩___！\n(er-hua)", opts:["了","吗","儿","吧"],                         ans:2, exp:"好玩儿 (hǎowánr) = qiziqarli (er-hua)" },
      { ctx:"我很___我的家人！\n(sevmoq-kuchli)", opts:["喜欢","爱","要","想"],               ans:1, exp:"爱 = chuqur sevgi (喜欢 dan kuchliroq)" },
    ],
  },
};

const GRAMMAR_EXERCISES_DATA = {
  1: {
    match: [
      { zh: "你好", uz: "Salom (tengdoshga)" },
      { zh: "您好", uz: "Salom (hurmatli)" },
      { zh: "大家好", uz: "Hammaga salom" },
      { zh: "老师好", uz: "O'qituvchi, salom" },
      { zh: "谢谢", uz: "Rahmat" },
      { zh: "不客气", uz: "Arzimaydi" },
    ],
    error: [ // Noto'g'rini top
      { sentence: "大家们好！", error: "们", correct: "大家好！", exp: "大家allaqachon ko'plik — 们 qo'shilmaydi!" },
      { sentence: "你好您！", error: "您", correct: "您好！", exp: "Hurmatli salomlashish: 您好！ — alohida" },
      { sentence: "谢谢！不是客气。", error: "不是客气", correct: "不客气！", exp: "Javob ibora: 不客气 — bir so'z" },
      { sentence: "同学多，再见！", error: "多", correct: "同学们，再见！", exp: "Ko'plik: 们 ishlatiladi" },
    ],
    order: [ // Gap tartibi
      { words: ["好", "老师"], correct: "老师好！", hint: "O'qituvchiga salomlashing" },
      { words: ["谢谢", "！", "你"], correct: "谢谢你！", hint: "Rahmat deng" },
      { words: ["同学们", "再见", "！"], correct: "同学们，再见！", hint: "Sinfdoshlarga xayr" },
      { words: ["客气", "不"], correct: "不客气！", hint: "Arzimaydi" },
    ],
    choose: [
      { q: "O'qituvchiga qanday murojaat qilish to'g'ri?", opts: ["你好！老师", "老师好！", "老师，你好！", "B va C ikkisi ham to'g'ri"], ans: 3, exp: "老师好！ va 老师，你好！ ikkalasi ham to'g'ri" },
      { q: "们 qo'shimchasi kimga qo'shiladi?", opts: ["Faqat olmoshlarga", "Faqat otlarga", "Olmosh va kishilar bildirgan otlarga", "Barcha otlarga"], ans: 2, exp: "们 — faqat kishilarga: 我们、学生们, lekin 书们 ❌" },
      { q: "你 va 您 farqi nima?", opts: ["Farqi yo'q", "您 rasmiy, 你 norasmiy", "你 katta yoshlilarga, 您 yoshlarga", "Ikkalasi bir xil ma'no"], ans: 1, exp: "您 = hurmatli 'Siz', 你 = oddiy 'sen'" },
    ],
    fill: [
      { q: "谢谢！— ___！(Arzimaydi)", opts: ["再见", "不客气", "你好", "对不起"], ans: 1, exp: "不客气 = arzimaydi" },
      { q: "同学___好！ (sinfdoshlar)", opts: ["的", "们", "也", "不"], ans: 1, exp: "们 — ko'plik qo'shimchasi" },
      { q: "___ 好！ (Siz, hurmatli)", opts: ["你", "他", "您", "们"], ans: 2, exp: "您 — hurmatli 'Siz'" },
    ],
  },
  2: {
    match: [
      { zh: "叫", uz: "ismim... / atalmoq" },
      { zh: "什么", uz: "nima?" },
      { zh: "名字", uz: "ism, nom" },
      { zh: "请问", uz: "uzr, bir so'rasam" },
      { zh: "对不起", uz: "kechirasiz" },
      { zh: "没关系", uz: "arzimaydi" },
    ],
    error: [
      { sentence: "你叫什么吗？", error: "吗", correct: "你叫什么名字？", exp: "什么 o'zi savol — 吗 qo'shilmaydi!" },
      { sentence: "我是李文叫。", error: "叫", correct: "我叫李文。", exp: "叫 = ism aytish: 我叫李文" },
      { sentence: "我是很高兴认识你。", error: "是", correct: "我很高兴认识你！", exp: "Sifat oldida 是 emas — 很高兴认识你" },
      { sentence: "我也认识你高兴。", error: "tartibi", correct: "我也很高兴认识你！", exp: "To'g'ri tartib: 很高兴认识你" },
    ],
    order: [
      { words: ["叫", "我", "李文"], correct: "我叫李文。", hint: "Ismingizni ayting" },
      { words: ["名字", "叫", "你", "什么"], correct: "你叫什么名字？", hint: "Ism so'rang" },
      { words: ["高兴", "认识", "很", "你"], correct: "很高兴认识你！", hint: "Tanishish iborasi" },
      { words: ["也", "我", "很高兴", "认识你"], correct: "我也很高兴认识你！", hint: "Men ham xursandman" },
    ],
    choose: [
      { q: "Ism so'rash formulasi:", opts: ["你是什么名字？", "你有什么名字？", "你叫什么名字？", "你的名字是什么吗？"], ans: 2, exp: "你叫什么名字？ — to'g'ri formula" },
      { q: "也 (ham) qaysi gapda to'g'ri?", opts: ["我是学生也。", "我也是学生。", "也我是学生。", "我是也学生。"], ans: 1, exp: "也 fe'ldan OLDIN, egadan KEYIN: 我也是学生" },
      { q: "对不起 va 不好意思 farqi:", opts: ["Bir xil", "对不起=kuchliroq, 不好意思=yumshoq", "不好意思=kuchliroq", "Ikkalasi noto'g'ri"], ans: 1, exp: "对不起 — jiddiy, 不好意思 — kichik noqulaylik" },
    ],
    fill: [
      { q: "我___李文。(Ismim...)", opts: ["是", "叫", "有", "好"], ans: 1, exp: "叫 — ism aytish fe'li" },
      { q: "对不起！— ___！", opts: ["谢谢", "没关系", "你好", "再见"], ans: 1, exp: "没关系 = arzimaydi (kechirimga javob)" },
      { q: "请问，你___什么名字？", opts: ["是", "有", "叫", "做"], ans: 2, exp: "叫 — ism so'rash: 你叫什么名字？" },
    ],
  },
  3: {
    match: [
      { zh: "的", uz: "ning (egalik)" },
      { zh: "哪国人", uz: "qaysi mamlakatdan?" },
      { zh: "谁", uz: "kim?" },
      { zh: "太...了", uz: "juda...! (emotsional)" },
      { zh: "还", uz: "hali ham / yana" },
      { zh: "喂", uz: "allo (telefon)" },
    ],
    error: [
      { sentence: "我是高。", error: "是高", correct: "我很高。", exp: "Sifat oldida 是 emas — 很 ishlatiladi: 我很高" },
      { sentence: "谁是老师吗？", error: "吗", correct: "谁是老师？", exp: "谁 o'zi savol — 吗 qo'shilmaydi!" },
      { sentence: "她是我的女朋友的。", error: "ikkinchi 的", correct: "她是我的女朋友。", exp: "Gap oxirida 的 qo'shilmaydi" },
      { sentence: "太好！", error: "了 yo'q", correct: "太好了！", exp: "太...了 formulasi: 太 + sifat + 了" },
    ],
    order: [
      { words: ["哪国人", "你", "是"], correct: "你是哪国人？", hint: "Millat so'rang" },
      { words: ["我的", "是", "她", "姐姐"], correct: "她是我的姐姐。", hint: "Opangiz haqida" },
      { words: ["太", "了", "忙", "我"], correct: "我太忙了！", hint: "Juda band" },
      { words: ["想", "我", "中文", "学"], correct: "我想学中文。", hint: "O'rganmoqchi" },
    ],
    choose: [
      { q: "的 (egalik) ishlatilmagan misol:", opts: ["我的书", "她的名字", "这是书", "我们的老师"], ans: 2, exp: "这是书 — bu yerda 的 kerak emas (egalik yo'q)" },
      { q: "喂 qachon ishlatiladi?", opts: ["Kundalik salomlashishda", "O'qituvchiga", "Faqat telefon/chaqirishda", "Har doim"], ans: 2, exp: "喂 = telefon javob yoki chaqirish, kundalik emas!" },
      { q: "太好 va 太好了 farqi:", opts: ["Bir xil", "太好了 to'liq formula", "太好noto'g'ri", "Ikkalasi noto'g'ri"], ans: 1, exp: "太...了 — to'liq formula: 了 bo'lishi shart!" },
    ],
    fill: [
      { q: "她是我___女朋友。(mening)", opts: ["也", "的", "是", "们"], ans: 1, exp: "的 — egalik: 我的女朋友" },
      { q: "太好___！(Juda zo'r)", opts: ["吗", "了", "的", "也"], ans: 1, exp: "太...了 formulasi" },
      { q: "你是___国人？(qaysi)", opts: ["什么", "谁", "哪", "这"], ans: 2, exp: "哪 — qaysi: 你是哪国人？" },
    ],
  },
  4: {
    match: [
      { zh: "有", uz: "bor bo'lmoq" },
      { zh: "没有", uz: "yo'q (有 inkori)" },
      { zh: "几口人", uz: "necha nafar (oila)" },
      { zh: "个", uz: "dona (birlik)" },
      { zh: "多大了", uz: "necha yoshda?" },
      { zh: "和", uz: "va, bilan" },
    ],
    error: [
      { sentence: "我不有哥哥。", error: "不有", correct: "我没有哥哥。", exp: "有 inkori = 没有, NOT 不有!" },
      { sentence: "我有二个孩子。", error: "二", correct: "我有两个孩子。", exp: "Birlik bilan 两 (liǎng), 二 emas!" },
      { sentence: "你家有几个人？", error: "个", correct: "你家有几口人？", exp: "Oila a'zolari uchun 口, 个 emas" },
      { sentence: "爸爸和妈妈是都好。", error: "tartib", correct: "爸爸和妈妈都很好。", exp: "都 — hammasi: 爸爸和妈妈都很好" },
    ],
    order: [
      { words: ["口人", "有", "家", "我", "四"], correct: "我家有四口人。", hint: "Oilada to'rt nafar" },
      { words: ["没有", "哥哥", "我"], correct: "我没有哥哥。", hint: "Akam yo'q" },
      { words: ["今年", "他", "岁", "八"], correct: "他今年八岁。", hint: "U sakkiz yoshda" },
      { words: ["和", "女儿", "儿子", "我有"], correct: "我有儿子和女儿。", hint: "O'g'il va qiz bor" },
    ],
    choose: [
      { q: "有 ning inkori qaysi?", opts: ["不有", "没有", "没是", "不是有"], ans: 1, exp: "有 → 没有 (не 不有!)" },
      { q: "Ikki bola xitoychada:", opts: ["二个孩子", "两个孩子", "两孩子", "二孩子"], ans: 1, exp: "Birlik bilan DOIM 两, 二 emas!" },
      { q: "Kattalar uchun yosh savoli:", opts: ["你几岁？", "你多大了？", "你有几岁？", "你大了吗？"], ans: 1, exp: "你多大了？ — kattalar, 几岁 — bolalar (10 yoshgacha)" },
    ],
    fill: [
      { q: "我家有四___人。(nafar)", opts: ["个", "口", "岁", "的"], ans: 1, exp: "口 — oila a'zolari birlik" },
      { q: "我___有哥哥。(yo'q)", opts: ["不", "没", "没有", "不有"], ans: 2, exp: "没有 — 有 ning to'g'ri inkori" },
      { q: "爸爸___妈妈。(va)", opts: ["也", "和", "都", "的"], ans: 1, exp: "和 — ot bog'lovchi: va/bilan" },
    ],
  },
  5: {
    match: [
      { zh: "星期一", uz: "Dushanba" },
      { zh: "星期三", uz: "Chorshanba" },
      { zh: "星期日", uz: "Yakshanba" },
      { zh: "上班", uz: "ishga bormoq" },
      { zh: "下班", uz: "ishdan qaytmoq" },
      { zh: "会", uz: "qila olmoq (mahorat)" },
    ],
    error: [
      { sentence: "我不会游泳不。", error: "oxirgi 不", correct: "我不会游泳。", exp: "Inkor: 我不会 — boshida, oxirida emas" },
      { sentence: "星期天上班我不。", error: "tartib", correct: "星期天我不上班。", exp: "To'g'ri tartib: Vaqt + Ega + Inkor + Fe'l" },
      { sentence: "我喜欢它做饭。", error: "tartib", correct: "我喜欢做饭。", exp: "喜欢 + Fe'l: 我喜欢做饭 (it = 它 kerak emas)" },
      { sentence: "它真的好看！", error: "的", correct: "它真好看！", exp: "真好看 — 的 qo'shilmaydi bu yerda" },
    ],
    order: [
      { words: ["休息", "今天", "我"], correct: "今天我休息。", hint: "Bugun dam olaman" },
      { words: ["会", "我", "做饭"], correct: "我会做饭。", hint: "Ovqat pishira olaman" },
      { words: ["喜欢", "做", "我", "饺子"], correct: "我喜欢做饺子。", hint: "Chuchvara qilishni sevaman" },
      { words: ["新", "的", "这是", "我", "电脑"], correct: "这是我的新电脑。", hint: "Yangi kompyuterim" },
    ],
    choose: [
      { q: "会 va 想 farqi:", opts: ["Bir xil", "会=mahorat, 想=xohish", "想=mahorat, 会=xohish", "Ikkalasi inkor"], ans: 1, exp: "我会做(bilaman) vs 我想做(xohlayman)" },
      { q: "上班va下班 ma'nosi:", opts: ["Bir xil", "上=kechqurun", "上=boshlash(ishga), 下=tugash(qaytish)", "下=ishga borish"], ans: 2, exp: "上班=ishga bormoq, 下班=ishdan qaytmoq" },
      { q: "它ishlatiladi:", opts: ["Odamlarga", "Narsalar va hayvonlarga", "Faqat hayvonlarga", "Hamma uchun"], ans: 1, exp: "它 — narsalar va hayvonlar uchun, odamlarga 他/她" },
    ],
    fill: [
      { q: "今天___期日。(yakshanba)", opts: ["月", "星", "号", "日"], ans: 1, exp: "星期 — hafta" },
      { q: "我___做饺子。(qila olaman)", opts: ["想", "会", "喜欢", "也"], ans: 1, exp: "会 — o'rganilgan mahorat" },
      { q: "她很___它！(yaxshi ko'radi)", opts: ["会", "想", "喜欢", "做"], ans: 2, exp: "喜欢 = yaxshi ko'rmoq, sevmoq" },
    ],
  },
  6: {
    match: [
      { zh: "去",    uz: "bormoq" },
      { zh: "哪儿",  uz: "qayer?" },
      { zh: "买",    uz: "sotib olmoq" },
      { zh: "怎么",  uz: "qanday?" },
      { zh: "坐",    uz: "transport bilan bormoq" },
      { zh: "非常",  uz: "juda, g'oyat" },
    ],
    error: [
      { sentence: "我去超市买东西去。", error: "oxirgi 去", correct: "我去超市买东西。", exp: "去bir marta: 我去超市买东西 (ikki 去 noto'g'ri)" },
      { sentence: "怎么样去超市？", error: "样", correct: "怎么去超市？", exp: "Usul so'rash: 怎么去？ (怎么样 — baho berish)" },
      { sentence: "包子非常好吃了！", error: "了", correct: "包子非常好吃！", exp: "非常 bilan 了 qo'shilmaydi: 包子非常好吃！" },
      { sentence: "坐去出租车超市。", error: "tartib", correct: "坐出租车去超市。", exp: "To'g'ri tartib: 坐 + transport + 去 + joy" },
    ],
    order: [
      { words: ["去", "我", "超市"], correct: "我去超市。", hint: "Supermarketga boraman" },
      { words: ["买", "牛奶", "一些"], correct: "买一些牛奶。", hint: "Bir oz sut sotib oling" },
      { words: ["出租车", "坐", "去超市"], correct: "坐出租车去超市。", hint: "Taksi bilan supermarketga" },
      { words: ["好吃", "包子", "非常"], correct: "包子非常好吃！", hint: "Bao-tzi juda mazali" },
    ],
    choose: [
      { q: "去哪儿 — qaysi to'g'ri?", opts: ["你去哪儿吗？", "你去哪儿？", "你哪儿去吗？", "去哪儿你？"], ans: 1, exp: "你去哪儿？ — to'g'ri formula (哪儿 bilan 吗 ishlatilmaydi)" },
      { q: "怎么vs怎么样 farqi:", opts: ["Bir xil", "怎么=usul/jarayon, 怎么样=baho", "怎么样=usul, 怎么=baho", "Ikkalasi savol emas"], ans: 1, exp: "怎么去？(qanday borish) vs 怎么样？(qanday — fikr)" },
      { q: "非常 daraja jihatidan:", opts: ["很 dan past", "很 bilan teng", "很 dan kuchli", "太...了 dan kuchli"], ans: 2, exp: "好<很好<非常好<太好了 (kuchayish tartibi)" },
    ],
    fill: [
      { q: "我去超市买___西。(narsa)", opts: ["东", "那", "这", "哪"], ans: 0, exp: "东西 = narsa, buyum" },
      { q: "___么去那边？(qanday)", opts: ["哪", "什", "怎", "多"], ans: 2, exp: "怎么 = qanday qilib" },
      { q: "坐出租车___超市。(bormoq)", opts: ["买", "吃", "去", "做"], ans: 2, exp: "坐出租车去超市 — transport + fe'l + joy" },
    ],
  },
  7: {
    match: [
      { zh: "点",   uz: "soat (vaqt)" },
      { zh: "半",   uz: "yarim (30 daqiqa)" },
      { zh: "分",   uz: "daqiqa (aniq vaqt)" },
      { zh: "在",   uz: "...da bo'lmoq" },
      { zh: "里",   uz: "ichida, ...da" },
      { zh: "后",   uz: "...dan keyin" },
    ],
    error: [
      { sentence: "我在家里在学习。",  error: "ikki 在",  correct: "我在家里学习。",   exp: "在 bir marta yetarli: 我在家里学习" },
      { sentence: "六点半分。",        error: "分",       correct: "六点半。",         exp: "半 va 分 birga ishlatilmaydi: 六点半" },
      { sentence: "我下班后了去超市。", error: "了 joyi", correct: "我下班后去超市。",  exp: "后 dan keyin bevosita harakat: 下班后去超市" },
      { sentence: "现在几点吗？",      error: "吗",       correct: "现在几点？",        exp: "几点 o'zi savol — 吗 qo'shilmaydi" },
    ],
    order: [
      { words: ["晚上", "六点", "我", "下班"],       correct: "我晚上六点下班。",    hint: "Kechqurun 6 da ishdan qaytaman" },
      { words: ["后", "下课", "去看电影", "我们"],   correct: "下课后我们去看电影。", hint: "Dars tugagach kino" },
      { words: ["在", "家里", "我", "休息"],         correct: "我在家里休息。",       hint: "Uyda dam olaman" },
      { words: ["后", "见", "分钟", "二十"],         correct: "二十分钟后见！",       hint: "20 daqiqadan keyin" },
    ],
    choose: [
      { q: "吧 va 吗 farqi:", opts: ["Bir xil","吧=taxmin/taklif, 吗=ochiq savol","吗=taxmin, 吧=ochiq savol","Ikkalasi taxmin"], ans: 1, exp: "你是学生吗？(bilmayman) vs 你是学生吧？(taxmin qilaman)" },
      { q: "在 va 有 farqi (joy):", opts: ["Bir xil","在=joylashuv, 有=mavjudlik","有=joylashuv, 在=mavjudlik","Ikkalasi bir xil"], ans: 1, exp: "我在超市(joylashuv) vs 超市里有牛奶(mavjudlik)" },
      { q: "分 va 分钟 farqi:", opts: ["Bir xil","分=aniq vaqt, 分钟=muddat","分钟=aniq vaqt, 分=muddat","Ikkalasi muddat"], ans: 1, exp: "六点十分(6:10 aniq) vs 二十分钟(20 daqiqa muddat)" },
    ],
    fill: [
      { q: "现在___点半。(6:30)", opts: ["四", "五", "六", "七"], ans: 2, exp: "六点半 = 6:30" },
      { q: "下班___我去超市。(...dan keyin)", opts: ["前", "后", "里", "在"], ans: 1, exp: "后 = ...dan keyin: 下班后" },
      { q: "我们去看电影___！(taklif)", opts: ["吗", "吧", "的", "呢"], ans: 1, exp: "吧 — taklif: 去看电影吧！" },
    ],
  },
  8: {
    match: [
      { zh: "上面", uz: "ustida, tepasida" },
      { zh: "下面", uz: "ostida, pastida" },
      { zh: "里面", uz: "ichida" },
      { zh: "外面", uz: "tashqarisida" },
      { zh: "前面", uz: "oldida" },
      { zh: "后面", uz: "ortida, keyinida" },
    ],
    error: [
      { sentence: "猫在下面桌子。",       error: "tartib",   correct: "猫在桌子下面。",     exp: "To'g'ri tartib: narsa + joylashuv: 桌子下面" },
      { sentence: "他今天没不来。",        error: "没不",     correct: "他今天没来。",         exp: "Inkor faqat bittasi: 没 yoki 不, ikkalasi emas" },
      { sentence: "我能不去医院。",        error: "能不",     correct: "我不能去医院。",       exp: "能 ning inkori: 不能 (能 oldiga 不 keladi)" },
      { sentence: "外有很多人。",          error: "面",       correct: "外面有很多人。",       exp: "外 ko'pincha 外面 shaklida ishlatiladi" },
    ],
    order: [
      { words: ["桌子", "猫在", "下面"],           correct: "猫在桌子下面。",       hint: "Mushuk stol ostida" },
      { words: ["前面", "学校", "超市在"],         correct: "超市在学校前面。",     hint: "Supermarket maktab oldida" },
      { words: ["今天", "没", "我", "看见猫"],     correct: "我今天没看见猫。",     hint: "Mushukni ko'rmadim" },
      { words: ["医院", "工作", "他在"],           correct: "他在医院工作。",       hint: "U kasalxonada ishlaydi" },
    ],
    choose: [
      { q: "没 va 不 farqi (harakatda):", opts: ["Bir xil","没=bo'lmadi(o'tgan),不=emas(hozir/kelajak)","不=o'tgan, 没=hozir","Ikkalasi bir xil ma'no"], ans: 1, exp: "我没来(kelmadim-o'tgan) vs 我不来(kelmayman-hozir)" },
      { q: "能 va 会 farqi:", opts: ["Bir xil","能=imkoniyat(sharoit), 会=mahorat(bilim)","会=imkoniyat, 能=mahorat","Ikkalasi xohish bildiradi"], ans: 1, exp: "我能去(borolaman-imkon) vs 我会做饭(pishira olaman-mahorat)" },
      { q: "上面/下面— qisqa yoki to'liq shakl:", opts: ["上 to'g'ri, 上面 noto'g'ri","上面 to'g'ri, 上 noto'g'ri","Ikkalasi to'g'ri","Faqat rasmiyda 上面"], ans: 2, exp: "上/上面, 下/下面 — ikkalasi ham to'g'ri, ma'no bir xil" },
    ],
    fill: [
      { q: "猫在桌子___面。(ostida)", opts: ["上","下","里","外"], ans: 1, exp: "下面 = ostida: 桌子下面" },
      { q: "我___看见猫。(ko'rmadim)", opts: ["不","没","也","很"], ans: 1, exp: "没 = bo'lmagan harakat inkori" },
      { q: "他今天___去医院。(bora olmaydi)", opts: ["不能","没有","不是","不会"], ans: 0, exp: "不能 = qila olmaydi (imkoniyat yo'q)" },
    ],
  },
  9: {
    match: [
      { zh: "前边", uz: "old tomonda" },
      { zh: "后边", uz: "orqa tomonda" },
      { zh: "外边", uz: "tashqi tomonda" },
      { zh: "上边", uz: "yuqori tomonda" },
      { zh: "下边", uz: "quyi tomonda" },
      { zh: "旁边", uz: "yonida" },
    ],
    error: [
      { sentence: "超市在前边学校。",   error: "tartib",      correct: "超市在学校前边。",   exp: "To'g'ri tartib: narsa + joylashuv: 学校前边" },
      { sentence: "这第一本书。",       error: "第 joyi",     correct: "这是第一本书。",     exp: "是 kerak: 这是第一本书" },
      { sentence: "我和朋友唱歌一起。", error: "一起 joyi",   correct: "我和朋友一起唱歌。", exp: "Tartib: 和...一起 + fe'l" },
      { sentence: "那本第二书。",       error: "tartib",      correct: "那是第二本书。",     exp: "To'g'ri: 那是第二本书" },
    ],
    order: [
      { words: ["学校", "在", "我", "学习"],           correct: "我在学校学习。",       hint: "Maktabda o'qiyman" },
      { words: ["第一本", "这是", "书"],               correct: "这是第一本书。",       hint: "Bu birinchi kitob" },
      { words: ["一起", "朋友", "我和", "唱歌"],       correct: "我和朋友一起唱歌。",   hint: "Do'st bilan qo'shiq" },
      { words: ["前边", "超市", "学校"],               correct: "学校前边有超市。",     hint: "Maktab oldida supermarket" },
    ],
    choose: [
      { q: "边 va 面 farqi:", opts: ["Bir xil","边=tomon(umumiy), 面=aniq joy","面=tomon, 边=aniq joy","Ikkalasi noto'g'ri"], ans: 1, exp: "前边(old tomon-umumiy) vs 前面(oldida-aniq), amalda ikkalasi ishlatiladi" },
      { q: "这 va 那 farqi:", opts: ["Bir xil","这=bu(yaqin), 那=u(uzoq)","那=bu, 这=u","Ikkalasi bir xil"], ans: 1, exp: "这(bu-yaqin) vs 那(u-uzoq) vs 哪(qaysi?-savol)" },
      { q: "本 va 个 farqi:", opts: ["Bir xil","本=kitob/daftar, 个=umumiy","个=kitob, 本=umumiy","Ikkalasi kitob uchun"], ans: 1, exp: "本 — faqat kitob/daftar; 个 — umumiy birlik" },
    ],
    fill: [
      { q: "学校___边有超市。(old tomon)", opts: ["后","外","上","前"], ans: 3, exp: "前边 = old tomon" },
      { q: "这___书是第一本。(kitob birligi)", opts: ["个","只","本","口"], ans: 2, exp: "本 — kitob sanash birligi" },
      { q: "我和朋友一起___歌。(qo'shiq aytmoq)", opts: ["玩","读","唱","学"], ans: 2, exp: "唱歌 = qo'shiq aytmoq" },
    ],
  },
  10: {
    match: [
      { zh: "这儿", uz: "bu yer, bu yerda" },
      { zh: "那儿", uz: "u yer, u yerda" },
      { zh: "便宜", uz: "arzon" },
      { zh: "贵",   uz: "qimmat" },
      { zh: "斤",   uz: "jin (500g)" },
      { zh: "件",   uz: "dona (kiyim birligi)" },
    ],
    error: [
      { sentence: "这儿便宜苹果！",       error: "tartib",    correct: "这儿的苹果很便宜！",   exp: "的 kerak: 这儿的苹果 (bu yerdagi olmalar)" },
      { sentence: "三块一斤苹果多少钱？", error: "ikki narx", correct: "苹果多少钱一斤？",     exp: "Narx so'rash: 多少钱一斤？" },
      { sentence: "太便宜贵了！",         error: "zid so'z",  correct: "太贵了！便宜一点吧！", exp: "便宜 va 贵 — qarama-qarshi: arzon va qimmat" },
      { sentence: "两件苹果买。",         error: "birligi",   correct: "买两斤苹果。",          exp: "Olma uchun 斤 (jin), 件 emas" },
    ],
    order: [
      { words: ["苹果", "这儿的", "便宜", "真"],     correct: "这儿的苹果真便宜！",   hint: "Bu yerdagi olmalar haqiqatan arzon" },
      { words: ["一点", "便宜", "吧"],               correct: "便宜一点吧！",         hint: "Ozroq arzonlashtiring" },
      { words: ["怎么样", "这件", "衣服"],           correct: "这件衣服怎么样？",     hint: "Bu kiyim qanday" },
      { words: ["两斤", "苹果", "我买"],             correct: "我买两斤苹果。",       hint: "Ikki jin olma olaman" },
    ],
    choose: [
      { q: "这儿 va 这里 farqi:", opts: ["Bu boshqacha ma'no","Bir xil — 这儿 shimoliy og'zaki, 这里 janubiy yoki yozma","这里 noto'g'ri","Faqat 这儿 to'g'ri"], ans: 1, exp: "这儿(shimoliy og'zaki) = 这里(janubiy/yozma) — ikkalasi to'g'ri" },
      { q: "斤 va 件 farqi:", opts: ["Bir xil","斤=og'irlik(meva), 件=kiyim","件=og'irlik, 斤=kiyim","Ikkalasi kiyim uchun"], ans: 1, exp: "斤=500g (meva/sabzavot); 件=dona (kiyim)" },
      { q: "块 va 元 farqi:", opts: ["Farqi yo'q — 块 og'zaki, 元 rasmiy","Turli pul birliklari","元 kattaroq birlik","Ikkalasi noto'g'ri"], ans: 0, exp: "块(kuài) og'zaki vs 元(yuán) rasmiy — bir xil qiymat" },
    ],
    fill: [
      { q: "这___苹果多少钱？(bular)", opts: ["个","些","件","本"], ans: 1, exp: "这些 = bular (ko'plik ko'rsatish)" },
      { q: "一___苹果多少钱？(500g birlik)", opts: ["件","个","斤","本"], ans: 2, exp: "斤 = 500g, meva/sabzavot uchun" },
      { q: "太___了！(qimmat)", opts: ["便","贵","少","多"], ans: 1, exp: "贵 = qimmat: 太贵了！" },
    ],
  },
  11: {
    match: [
      { zh: "正在",   uz: "hozir ...qilmoqda" },
      { zh: "的时候", uz: "...paytida" },
      { zh: "要",     uz: "kerak / xohlamoq (kuchli)" },
      { zh: "知道",   uz: "bilmoq (fakt)" },
      { zh: "昨天",   uz: "kecha" },
      { zh: "起床",   uz: "turmoq (yotqiziqdan)" },
    ],
    error: [
      { sentence: "我在正在吃饭。",       error: "在 va 正在 bir gapda", correct: "我正在吃饭。",         exp: "正在 yetarli, 在 ham qo'shilmaydi" },
      { sentence: "我不要睡觉不要！",     error: "ikki 不要",           correct: "我不要睡觉！",          exp: "不要 bir marta: 我不要睡觉" },
      { sentence: "我知道他哪里在。",     error: "tartib",              correct: "我知道他在哪里。",      exp: "Tartib: 知道 + gapcha: 我知道他在哪里" },
      { sentence: "吃饭时候不看手机。",   error: "的 tushib qolgan",    correct: "吃饭的时候不看手机。", exp: "的时候 bir butun ibora" },
    ],
    order: [
      { words: ["正在", "我", "呢", "吃饭"],         correct: "我正在吃饭呢。",         hint: "Men hozir ovqat yeyapman" },
      { words: ["的时候", "睡觉", "不要", "看手机"],  correct: "睡觉的时候不要看手机。", hint: "Uxlayotganda telefon ko'rma" },
      { words: ["在哪里", "知道", "他", "我"],        correct: "我知道他在哪里。",        hint: "Men u qayerdaligini bilaman" },
      { words: ["昨天", "正在", "开车", "他", "呢"],  correct: "昨天他正在开车呢。",     hint: "Kecha u mashina haydamoqda edi" },
    ],
    choose: [
      { q: "正在...呢 qachon ishlatiladi?", opts: ["O'tgan harakat","Hozir sodir bo'layotgan harakat","Kelajak harakat","Taxmin"], ans: 1, exp: "正在吃饭呢 = hozir ovqat yeyapman (davom etayotgan)" },
      { q: "要 va 想 farqi:", opts: ["Bir xil","要=kuchli kerak/majburiyat, 想=muloyim xohish","想=majburiyat, 要=xohish","Ikkalasi taqiq"], ans: 1, exp: "我想去(bormoqchiman-muloyim) vs 我要去(boraman-qat'iy)" },
      { q: "知道 va 认识 farqi:", opts: ["Bir xil","知道=fakt bilish, 认识=kishini tanish","认识=fakt, 知道=tanish","Ikkalasi fakt"], ans: 1, exp: "我知道他(u haqida bilaman) vs 我认识他(uni shaxsan tanyman)" },
    ],
    fill: [
      { q: "他正在睡___呢。(uxlamoq)", opts: ["觉","床","车","饭"], ans: 0, exp: "睡觉 = uxlamoq" },
      { q: "吃饭___时候不看手机。(vaqt)", opts: ["的","地","得","de"], ans: 0, exp: "的时候 — ...paytida" },
      { q: "我___知道。(bilmayman)", opts: ["没","不","也","很"], ans: 1, exp: "不知道 = bilmayman (知道 inkori 不 bilan)" },
    ],
  },
  12: {
    match: [
      { zh: "下雪",    uz: "qor yog'moq" },
      { zh: "下雨",    uz: "yomg'ir yog'moq" },
      { zh: "有点儿",  uz: "biroz (salbiy, oldidan)" },
      { zh: "一点儿",  uz: "biroz (iltimos, keyin)" },
      { zh: "觉得",    uz: "his qilmoq, deb o'ylamoq" },
      { zh: "生病",    uz: "kasal bo'lmoq" },
    ],
    error: [
      { sentence: "我一点儿冷。",       error: "一点儿 joyi", correct: "我有点儿冷。",         exp: "Salbiy his: 有点儿 + Sifat (oldidan!)" },
      { sentence: "多喝热水有点儿。",   error: "有点儿 joyi", correct: "多喝热水一点儿。",     exp: "Miqdor: Sifat/Fe'l + 一点儿 (keyin!)" },
      { sentence: "昨天没下雪了。",     error: "没+了 birga", correct: "昨天没下雪。",          exp: "了 inkor bilan ishlatilmaydi: 没下雪 (了 tushadi)" },
      { sentence: "我生病再来。",       error: "再 ma'nosi", correct: "我好了再来。",           exp: "再 = yana kelgusida: 好了再来 (tuzalgandan keyin)" },
    ],
    order: [
      { words: ["下雪", "昨天", "了"],                 correct: "昨天下雪了！",        hint: "Kecha qor yog'di" },
      { words: ["冷", "有点儿", "我"],                 correct: "我有点儿冷。",         hint: "Men biroz sovuq" },
      { words: ["热水", "多", "喝"],                   correct: "多喝热水！",           hint: "Ko'proq iliq suv iching" },
      { words: ["再", "明天", "来", "医院"],           correct: "明天再来医院。",       hint: "Ertaga yana kasalxonaga" },
    ],
    choose: [
      { q: "有点儿 qaysi gapda to'g'ri?", opts: ["喝有点儿水。","我有点儿冷。","有点儿去医院。","多有点儿休息。"], ans: 1, exp: "有点儿 + Sifat: 我有点儿冷 ✅" },
      { q: "了 qachon tushiriladi?", opts: ["Har doim","O'tgan zamon inkori (没)","Savol gapda","Kelajak gapda"], ans: 1, exp: "没 bilan inkor: 昨天没下雪 (了 yo'q!)" },
      { q: "再 vs 又 farqi:", opts: ["Bir xil","再=kelgusi yana, 又=o'tgan yana","又=kelgusi, 再=o'tgan","Ikkalasi o'tgan"], ans: 1, exp: "再来 (ertaga yana kel) vs 又来了 (yana keldi — o'tgan)" },
    ],
    fill: [
      { q: "昨天___雪了。(yog'moq)", opts: ["有","来","下","去"], ans: 2, exp: "下雪 = qor yog'moq" },
      { q: "我有___儿冷。(biroz)", opts: ["些","一","点","很"], ans: 2, exp: "有点儿 — biroz (salbiy his)" },
      { q: "明天___来！(yana)", opts: ["还","也","再","又"], ans: 2, exp: "再 = kelgusi yana: 明天再来！" },
    ],
  },
  13: {
    match: [
      { zh: "请",     uz: "iltimos, marhamat" },
      { zh: "给",     uz: "bermoq; ...ga" },
      { zh: "可以",   uz: "mumkin (ruxsat)" },
      { zh: "一下",   uz: "bir lahza (yumshatish)" },
      { zh: "没问题", uz: "muammo yo'q" },
      { zh: "打电话", uz: "qo'ng'iroq qilmoq" },
    ],
    error: [
      { sentence: "给我请一杯茶。",       error: "tartib",    correct: "请给我一杯茶。",         exp: "请 birinchi keladi: 请给我..." },
      { sentence: "我可以坐这儿不可以？", error: "ikki modal",correct: "我可以坐这儿吗？",        exp: "Savol: 可以...吗？ (biri yetarli)" },
      { sentence: "等下一！",             error: "tartib",    correct: "等一下！",               exp: "Fe'l + 一下: 等一下！" },
      { sentence: "卖买面包。",           error: "ikki fe'l", correct: "他卖面包。/我买面包。",  exp: "卖=sotmoq, 买=sotib olmoq — ikkalasi birga ishlatilmaydi" },
    ],
    order: [
      { words: ["给我", "请", "一杯茶"],             correct: "请给我一杯茶。",           hint: "Iltimos, menga bir piyola choy" },
      { words: ["坐这儿吗", "可以", "我"],           correct: "我可以坐这儿吗？",          hint: "Bu yerga o'tirsam bo'ladimi" },
      { words: ["他", "给", "打电话"],               correct: "给他打电话。",              hint: "Unga qo'ng'iroq qil" },
      { words: ["服务员", "一下", "来"],             correct: "服务员，来一下！",           hint: "Xizmatchi, bir keling!" },
    ],
    choose: [
      { q: "可以 va 能 farqi (ruxsatda):", opts: ["Bir xil, ikkalasi ruxsat","可以=ijtimoiy ruxsat, 能=qobiliyat/imkoniyat","能=ruxsat, 可以=qobiliyat","Ikkalasi qobiliyat"], ans: 1, exp: "可以坐这儿?(ijozat) vs 我能游泳(qobiliyat)" },
      { q: "请给我 formulasi:", opts: ["请 + 我 + 给","请 + 给 + 我 + Narsa","给 + 请 + 我","我 + 请 + 给"], ans: 1, exp: "请给我一杯茶 = 请+给+我+narsa" },
      { q: "一下 qachon ishlatiladi?", opts: ["Katta miqdor bildirish","Fe'lni yumshatish/muloyimlashtirish","Tarjima uchun","Salbiy his uchun"], ans: 1, exp: "等一下 = Bir lahza kuting (等! dan yumshoqroq)" },
    ],
    fill: [
      { q: "请___我一杯茶。(bermoq)", opts: ["买","给","来","要"], ans: 1, exp: "给 = bermoq: 请给我一杯茶" },
      { q: "可___，没问题！(mumkin)", opts: ["是","有","以","来"], ans: 2, exp: "可以 = mumkin, bo'ladi" },
      { q: "等___下！(bir lahza)", opts: ["一","那","这","也"], ans: 0, exp: "一下 = bir lahza: 等一下！" },
    ],
  },
  14: {
    match: [
      { zh: "看了",   uz: "ko’rdim (o’tgan)" },
      { zh: "都",     uz: "hammasi, barchasi" },
      { zh: "有些",   uz: "ba’zilari (miqdor)" },
      { zh: "有的",   uz: "ba’zilari (kontrast)" },
      { zh: "他们",   uz: "ular (erkak/aralash)" },
      { zh: "哪些",   uz: "qaysilar? (ko’plik savol)" },
    ],
    error: [
      { sentence: "我看了没有电影。",     error: "inkor tartib",  correct: "我没看电影。",         exp: "了 inkor: 没 + Fe'l (了 tushadi!): 没看" },
      { sentence: "都他们是学生。",       error: "都 joyi",       correct: "他们都是学生。",        exp: "都 Egadan keyin: 他们都是学生" },
      { sentence: "哪写汉字你会？",       error: "哪些 yig’iq", correct: "哪些汉字你会写？",  exp: "哪些 = qaysilar + ot: 哪些汉字" },
      { sentence: "有些一喜欢，有的不。", error: "有些+一",       correct: "有的喜欢，有的不。",    exp: "Kontrast: 有的...有的..." },
    ],
    order: [
      { words: ["了", "电影", "我看", "一个"],         correct: "我看了一个电影。",       hint: "Bir kino ko’rdim" },
      { words: ["都", "他们", "是学生"],               correct: "他们都是学生。",         hint: "Ular hammasi o’quvchi" },
      { words: ["汉字", "有些", "很难", "写"],         correct: "有些汉字很难写。",       hint: "Ba’zi harflar qiyin" },
      { words: ["听了", "汉语歌", "他", "很多"],       correct: "他听了很多汉语歌。",     hint: "Ko’p xitoycha qo’shiq tingladi" },
    ],
    choose: [
      { q: "都 joylashuvi:", opts: ["Gap boshida","Egadan oldin","Egadan keyin, Fe'ldan oldin","Gap oxirida"], ans: 2, exp: "他们都是: Ega(他们)+都+Fe'l" },
      { q: "了 inkor shakli:", opts: ["不+了","没有+了","没+Fe'l (了 tushadi)","了+没"], ans: 2, exp: "我没看 (了 yo'q!)" },
      { q: "有些va有的farqi:", opts: ["Bir xil","有些=miqdor, 有的...有的=kontrast","有的=miqdor, 有些=kontrast","Ikkalasi savol"], ans: 1, exp: "有些=bir qismi; 有的...有的=ba’zilari...ba’zilari..." },
    ],
    fill: [
      { q: "我看___一个电影。(o’tgan)", opts: ["着","了","过","的"], ans: 1, exp: "Fe'l + 了 = o’tgan: 看了" },
      { q: "他们___是学生。(hammasi)", opts: ["有些","有的","都","哪些"], ans: 2, exp: "都 = hammasi: 他们都是" },
      { q: "___些汉字你会写？(qaysilar)", opts: ["有","那","这","哪"], ans: 3, exp: "哪些 = qaysilar (ko’plik savol)" },
    ],
  },
  15: {
    match: [
      { zh: "爱",     uz: "sevmoq (chuqur)" },
      { zh: "去年",   uz: "o’tgan yil" },
      { zh: "住了...了", uz: "...dan beri yashayapti" },
      { zh: "接",     uz: "kutib olmoq" },
      { zh: "好玩儿", uz: "qiziqarli" },
      { zh: "那",     uz: "unda, u holda (xulosa)" },
    ],
    error: [
      { sentence: "我爱吃苹果喜欢。",   error: "喜欢 joyi",  correct: "我喜欢吃苹果。",         exp: "Sevish darajasi: 爱=chuqur, 喜欢=umumiy; bu yerda 喜欢 to’g’ri" },
      { sentence: "他住了三年。了",      error: "ikkinchi 了", correct: "他住了三年了。",           exp: "Davomiy: Fe'l+了+vaqt+了 (ikkinchi 了 gapning oxirida)" },
      { sentence: "那个我去机场！",      error: "那个 joyi",  correct: "那我去机场！",            exp: "Xulosa: 那 (unda) — 那个 (u narsa) emas" },
      { sentence: "飞机要两小时个。",   error: "birlik joyi", correct: "飞机要两个小时。",        exp: "Tartib: Son + 个 + 小时: 两个小时" },
    ],
    order: [
      { words: ["了", "西安", "去年", "我去"],         correct: "去年我去了西安。",             hint: "O’tgan yil Si’anga bordim" },
      { words: ["机场", "那我去", "接你"],             correct: "那我去机场接你！",             hint: "Unda aeroportga kutib olaman" },
      { words: ["住了", "三年了", "他在北京"],         correct: "他在北京住了三年了。",         hint: "Pekinda uch yildan beri" },
      { words: ["好玩儿", "西安", "真"],               correct: "西安真好玩儿！",               hint: "Si’an haqiqatan qiziqarli" },
    ],
    choose: [
      { q: "爱 va 喜欢 farqi:", opts: ["Bir xil","爱=chuqur sevgi(oila/vatan), 喜欢=umumiy yoqtirish","喜欢=chuqur, 爱=umumiy","Ikkalasi noto’g’ri"], ans: 1, exp: "我爱妈妈(onajon) vs 我喜欢苹果(olma yaxshi ko’raman)" },
      { q: "住了三年 va 住了三年了 farqi:", opts: ["Bir xil","Birinchi=tugagan, ikkinchi=hali davom etmoqda","Ikkalasi davomiy","Ikkalasi tugagan"], ans: 1, exp: "住了三年(uch yil yashadi-tugadi) vs 住了三年了(uch yildan beri-davom etmoqda)" },
      { q: "那 (xulosa) qanday ishlatiladi?", opts: ["Narsa ko’rsatish uchun","Avvalgi gapdan kelib chiqadigan qaror/xulosa uchun","Savol uchun","Inkor uchun"], ans: 1, exp: "那我去！(Unda men boraman!) — avvalgi gapdan xulosa" },
    ],
    fill: [
      { q: "我很___我的家人。(sevmoq-chuqur)", opts: ["喜欢","爱","想","要"], ans: 1, exp: "爱 = chuqur sevgi: 我爱家人" },
      { q: "他住了三___了。(yil davomiylik)", opts: ["天","月","年","时"], ans: 2, exp: "年 = yil: 三年了 = uch yildan beri" },
      { q: "___我去机场接你！(unda)", opts: ["这","那","哪","有"], ans: 1, exp: "那 = unda (xulosa bo’g’lovchi)" },
    ],
  }
};

const GRAMMAR_EXERCISES = GRAMMAR_EXERCISES_DATA;

// ============================================================
// DARSLAR TUZILMASI (15 dars — TO'LIQ!)
// ============================================================
const LESSONS = [
  { id: 1,  title: "1-dars",  topic: "AI 小语、你好 — Salomlashish",               unlocked: true  },
  { id: 2,  title: "2-dars",  topic: "我叫李文 — Ismingiz nima?",                   unlocked: true  },
  { id: 3,  title: "3-dars",  topic: "我是中国人 — Qaysi mamlakatdan?",             unlocked: true  },
  { id: 4,  title: "4-dars",  topic: "我有两个孩子 — Oila a'zolari",                unlocked: true  },
  { id: 5,  title: "5-dars",  topic: "今天我休息 — Sana va dam olish",               unlocked: true  },
  { id: 6,  title: "6-dars",  topic: "你的手机号是多少？— Transport va xarid",      unlocked: true  },
  { id: 7,  title: "7-dars",  topic: "我晚上六点下班 — Vaqt va kun rejasi",         unlocked: true  },
  { id: 8,  title: "8-dars",  topic: "我爸爸也在医院工作 — Joylashuv va kasalxona", unlocked: true  },
  { id: 9,  title: "9-dars",  topic: "我明天上午在学校学习 — Faoliyat va kun",      unlocked: true  },
  { id: 10, title: "10-dars", topic: "这儿的苹果真便宜！— Do’kon va bozor",    unlocked: true  },
  { id: 11, title: "11-dars", topic: "我读大学呢 — Universitet va faoliyat",         unlocked: true  },
  { id: 12, title: "12-dars", topic: "昨天下雪了 — Ob-havo va sog’liq",        unlocked: true  },
  { id: 13, title: "13-dars", topic: "请给我一杯茶 — Restoran va xushmuomalalik",   unlocked: true  },
  { id: 14, title: "14-dars", topic: "我看了一个电影 — O’tgan zamon",          unlocked: true  },
  { id: 15, title: "15-dars", topic: "大兴机场见 — Sayohat va aeroport",             unlocked: true  },
];


// ============================================================
// STORAGE
// ============================================================
const storage = {
  get: (key, fallback) => { try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch { return fallback; } },
  set: (key, val) => { try { localStorage.setItem(key, JSON.stringify(val)); } catch {} },
};

// ============================================================
// SUPABASE CONFIG
// ============================================================
const SUPABASE_URL = "https://lnacvzvvggeyrgmqoxur.supabase.co";
const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxuYWN2enZ2Z2dleXJnbXFveHVyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDkxMzI2ODYsImV4cCI6MjA2NDcwODY4Nn0.Aro2fTjLqZ1gNiyuWJMSFMNUdaUWJQDdPkyMVKlMLzo";
const CARD_NUMBER = ""; // ← Karta raqamingizni shu yerga yozing
const CARD_OWNER = "Ro’zmatova Sabrina";
const PRICE = "100 000";
const DURATION = "2 oy";

const sbFetch = async (path, opts = {}) => {
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
      headers: {
        "apikey": SUPABASE_KEY,
        "Authorization": `Bearer ${SUPABASE_KEY}`,
        "Content-Type": "application/json",
        "Prefer": "return=representation",
        ...(opts.headers || {})
      },
      ...opts
    });
    if (!res.ok) return null;
    const text = await res.text();
    return text ? JSON.parse(text) : null;
  } catch { return null; }
};

const getUser = async (phone) => {
  const data = await sbFetch(`users?phone=eq.${encodeURIComponent(phone)}&limit=1`);
  return data && data[0] ? data[0] : null;
};

const createUser = async (phone, name) => {
  const data = await sbFetch("users", {
    method: "POST",
    body: JSON.stringify({ phone, name, is_paid: false })
  });
  return data && data[0] ? data[0] : null;
};

const isExpired = (user) => {
  if (!user || !user.expires_at) return true;
  return new Date(user.expires_at) < new Date();
};

// ============================================================
// STYLE TOKENS
// ============================================================
const T = {
  bg: "#0a0a1a",
  card: "#12122a",
  border: "#2a2a4a",
  red: "#e63946",
  gold: "#f4c430",
  blue: "#4fc3f7",
  green: "#56cf72",
  text: "#f0f0ff",
  textMuted: "#8888aa",
  gradient: "linear-gradient(135deg, #e63946 0%, #c1121f 100%)",
};

// ============================================================
// SPLASH SCREEN
// ============================================================
function SplashScreen({ onDone }) {
  useEffect(() => { const t = setTimeout(onDone, 2200); return () => clearTimeout(t); }, [onDone]);
  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: T.bg, position: "relative", overflow: "hidden" }}>
      <div style={{ position: "absolute", width: 400, height: 400, borderRadius: "50%", background: "radial-gradient(circle, rgba(230,57,70,0.12) 0%, transparent 70%)", top: "5%", left: "50%", transform: "translateX(-50%)" }} />
      <div style={{ textAlign: "center" }}>
        <div style={{ fontSize: 80, fontWeight: 900, lineHeight: 1 }}><span style={{ color: T.red }}>HSK</span><span style={{ color: T.gold }}>1</span></div>
        <div style={{ fontSize: 44, fontWeight: 900, letterSpacing: 8, color: T.gold, marginBottom: 24 }}>MASTER</div>
        <div style={{ fontSize: 16, color: T.textMuted, letterSpacing: 3, marginBottom: 8 }}>汉 语 学 习 平 台</div>
        <div style={{ marginTop: 32, fontSize: 13, color: T.textMuted }}>by</div>
        <div style={{ fontSize: 17, fontWeight: 700, color: T.gold, marginTop: 4 }}>Sabrina 老师</div>
        <div style={{ marginTop: 48, display: "flex", gap: 6, justifyContent: "center" }}>
          {[0,1,2].map(i => (
            <div key={i} style={{ width: 8, height: 8, borderRadius: "50%", background: i === 0 ? T.red : T.border, animation: `pulse${i} 1.2s ${i*0.3}s infinite` }} />
          ))}
        </div>
      </div>
      <style>{"@keyframes pulse0{0%,100%{opacity:0.3}50%{opacity:1}} @keyframes pulse1{0%,100%{opacity:0.3}50%{opacity:1}} @keyframes pulse2{0%,100%{opacity:0.3}50%{opacity:1}}"}</style>
    </div>
  );
}

// ============================================================
// AUTH SCREEN
// ============================================================
const FOUNDER_PIN = "2024";

function AuthScreen({ onLogin }) {
  const [mode, setMode] = useState("main");
  const [pin, setPin] = useState("");
  const [pinError, setPinError] = useState("");
  const [phone, setPhone] = useState("");
  const [name, setName] = useState("");
  const [stuError, setStuError] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handlePinPress = (digit) => {
    if (pin.length >= 4) return;
    const next = pin + digit;
    setPin(next);
    setPinError("");
    if (next.length === 4) {
      setTimeout(() => {
        if (next === FOUNDER_PIN) {
          const u = { name: "Sabrina", role: "founder" };
          storage.set("hsk_user", u);
          onLogin(u);
        } else {
          setPinError("PIN noto'g'ri!");
          setPin("");
        }
      }, 200);
    }
  };

  const handleStudentNext = async () => {
    if (!name.trim()) return setStuError("Ismingizni kiriting");
    const ph = phone.trim().replace(/\s/g, "");
    if (!ph || ph.length < 9) return setStuError("Telefon raqam kiriting");
    setLoading(true);
    setStuError("");
    try {
      let user = await getUser(ph);
      if (!user) user = await createUser(ph, name.trim());
      if (user && user.is_paid && !isExpired(user)) {
        const u = { name: user.name, phone: ph, role: "student", id: user.id };
        storage.set("hsk_user", u);
        onLogin(u);
      } else {
        setMode("payment");
        if (user && user.is_paid && isExpired(user)) setStuError("Muddatingiz tugagan, qayta to'lov qiling.");
      }
    } catch { setStuError("Xatolik yuz berdi, qayta urinib ko'ring"); }
    setLoading(false);
  };

  const handlePaymentDone = async () => {
    setLoading(true);
    const ph = phone.trim().replace(/\s/g, "");
    try {
      let user = await getUser(ph);
      if (!user) user = await createUser(ph, name.trim());
      await sbFetch(`users?phone=eq.${encodeURIComponent(ph)}`, {
        method: "PATCH",
        body: JSON.stringify({ payment_requested: true, name: name.trim() })
      });
    } catch {}
    setLoading(false);
    setSubmitted(true);
  };

  const PinDots = () => (
    <div style={{ display: "flex", gap: 14, justifyContent: "center", margin: "24px 0 8px" }}>
      {[0,1,2,3].map(i => (
        <div key={i} style={{ width: 18, height: 18, borderRadius: "50%", background: i < pin.length ? T.red : "transparent", border: `2px solid ${i < pin.length ? T.red : T.textMuted}`, transition: "all 0.2s" }} />
      ))}
    </div>
  );

  const Numpad = () => (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12, marginTop: 16 }}>
      {["1","2","3","4","5","6","7","8","9","","0","⌫"].map((d, i) => (
        <button key={i} onClick={() => {
          if (d === "⌫") { setPin(p => p.slice(0,-1)); setPinError(""); }
          else if (d) handlePinPress(d);
        }}
          style={{ padding: "18px 0", borderRadius: 14, border: `1px solid ${T.border}`, background: d === "⌫" ? "rgba(230,57,70,0.1)" : T.card, color: d === "⌫" ? T.red : T.text, fontSize: d === "⌫" ? 20 : 24, fontWeight: 700, cursor: d ? "pointer" : "default", opacity: d ? 1 : 0 }}>
          {d}
        </button>
      ))}
    </div>
  );

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 24, background: T.bg, position: "relative" }}>
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 300, background: "radial-gradient(ellipse at 50% -20%, rgba(230,57,70,0.2) 0%, transparent 70%)" }} />
      <div style={{ width: "100%", maxWidth: 380, position: "relative", zIndex: 1 }}>
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{ fontSize: 52, fontWeight: 900, lineHeight: 1 }}><span style={{ color: T.red }}>HSK</span><span style={{ color: T.gold }}>1</span></div>
          <div style={{ fontSize: 28, fontWeight: 900, letterSpacing: 6, color: T.text, marginBottom: 4 }}>MASTER</div>
          <div style={{ fontSize: 12, color: T.textMuted, letterSpacing: 2 }}>汉语学习平台</div>
        </div>

        {mode === "main" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <button onClick={() => setMode("founder")}
              style={{ width: "100%", background: T.gradient, border: "none", borderRadius: 16, padding: "18px 0", color: "#fff", fontWeight: 800, fontSize: 17, cursor: "pointer" }}>
              👩‍🏫 Founder kirishi
            </button>
            <button onClick={() => setMode("student")}
              style={{ width: "100%", background: T.card, border: `1px solid ${T.border}`, borderRadius: 16, padding: "18px 0", color: T.text, fontWeight: 700, fontSize: 17, cursor: "pointer" }}>
              🎓 O'quvchi kirishi
            </button>
            <div style={{ textAlign: "center", marginTop: 8, fontSize: 12, color: T.textMuted }}>
              by <span style={{ color: T.gold, fontWeight: 700 }}>Ro’zmatova Sabrina Ashurmatovna</span>
            </div>
          </div>
        )}

        {mode === "founder" && (
          <div style={{ background: T.card, borderRadius: 20, padding: 28, border: `1px solid ${T.border}` }}>
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: 40, marginBottom: 8 }}>🔐</div>
              <div style={{ fontSize: 18, fontWeight: 800, color: T.gold }}>Founder PIN</div>
              <div style={{ fontSize: 13, color: T.textMuted, marginTop: 4 }}>4 xonali PIN kiriting</div>
              <PinDots />
              {pinError && <div style={{ color: T.red, fontSize: 13, marginTop: 4 }}>{pinError}</div>}
            </div>
            <Numpad />
            <button onClick={() => { setMode("main"); setPin(""); setPinError(""); }}
              style={{ width: "100%", background: "none", border: "none", color: T.textMuted, fontSize: 13, cursor: "pointer", marginTop: 16 }}>
              ← Orqaga
            </button>
          </div>
        )}

        {mode === "student" && (
          <div style={{ background: T.card, borderRadius: 20, padding: 28, border: `1px solid ${T.border}` }}>
            <div style={{ textAlign: "center", marginBottom: 20 }}>
              <div style={{ fontSize: 40, marginBottom: 8 }}>🎓</div>
              <div style={{ fontSize: 18, fontWeight: 800, color: T.text }}>O’quvchi kirishi</div>
            </div>
            <div style={{ marginBottom: 12 }}>
              <div style={{ fontSize: 12, color: T.textMuted, marginBottom: 6 }}>Ism Familiya</div>
              <input value={name} onChange={e => { setName(e.target.value); setStuError(""); }}
                placeholder="Masalan: Aziza Karimova"
                style={{ width: "100%", background: T.bg, border: `1px solid ${T.border}`, borderRadius: 12, padding: "13px 16px", color: T.text, fontSize: 15, boxSizing: "border-box", outline: "none" }} />
            </div>
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 12, color: T.textMuted, marginBottom: 6 }}>Telefon raqam</div>
              <input value={phone} onChange={e => { setPhone(e.target.value); setStuError(""); }}
                placeholder="+998 90 123 45 67" type="tel"
                style={{ width: "100%", background: T.bg, border: `1px solid ${stuError ? T.red : T.border}`, borderRadius: 12, padding: "13px 16px", color: T.text, fontSize: 15, boxSizing: "border-box", outline: "none" }} />
            </div>
            {stuError && <div style={{ color: T.red, fontSize: 12, marginBottom: 10 }}>{stuError}</div>}
            <button onClick={handleStudentNext} disabled={loading}
              style={{ width: "100%", background: loading ? T.border : T.gradient, border: "none", borderRadius: 12, padding: "15px 0", color: "#fff", fontWeight: 800, fontSize: 16, cursor: loading ? "not-allowed" : "pointer" }}>
              {loading ? "Tekshirilmoqda..." : "Davom etish →"}
            </button>
            <button onClick={() => { setMode("main"); setStuError(""); }}
              style={{ width: "100%", background: "none", border: "none", color: T.textMuted, fontSize: 13, cursor: "pointer", marginTop: 12 }}>
              ← Orqaga
            </button>
          </div>
        )}

        {mode === "payment" && !submitted && (
          <div style={{ background: T.card, borderRadius: 20, padding: 24, border: `1px solid ${T.gold}44` }}>
            <div style={{ textAlign: "center", marginBottom: 20 }}>
              <div style={{ fontSize: 36, marginBottom: 8 }}>💳</div>
              <div style={{ fontSize: 18, fontWeight: 800, color: T.gold }}>To’lov</div>
              {stuError && <div style={{ color: T.red, fontSize: 12, marginTop: 6 }}>{stuError}</div>}
            </div>
            <div style={{ background: T.bg, borderRadius: 14, padding: 16, marginBottom: 16 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                <span style={{ color: T.textMuted, fontSize: 13 }}>Tarif:</span>
                <span style={{ color: T.text, fontWeight: 700 }}>HSK 1 bosqich</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                <span style={{ color: T.textMuted, fontSize: 13 }}>Muddat:</span>
                <span style={{ color: T.text, fontWeight: 700 }}>{DURATION}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", paddingTop: 8, borderTop: `1px solid ${T.border}` }}>
                <span style={{ color: T.textMuted, fontSize: 13 }}>Narx:</span>
                <span style={{ color: T.gold, fontWeight: 900, fontSize: 18 }}>{PRICE} so'm</span>
              </div>
            </div>
            <div style={{ background: "linear-gradient(135deg,#1a1a3e,#2a1a2e)", borderRadius: 14, padding: 16, marginBottom: 16, border: `1px solid ${T.border}` }}>
              <div style={{ fontSize: 11, color: T.textMuted, marginBottom: 8 }}>Quyidagi kartaga o’tkazing:</div>
              <div style={{ fontSize: 20, fontWeight: 900, color: T.text, letterSpacing: 3, marginBottom: 6, fontFamily: "monospace" }}>
                {CARD_NUMBER || "Karta raqam ko'rsatilmagan"}
              </div>
              <div style={{ fontSize: 13, color: T.gold }}>{CARD_OWNER}</div>
            </div>
            <div style={{ background: "rgba(244,196,48,0.08)", borderRadius: 12, padding: 12, marginBottom: 16, fontSize: 13, color: T.textMuted, lineHeight: 1.6 }}>
              📌 To'lov qilgach <span style={{ color: T.gold, fontWeight: 700 }}>"To’lov qildim"</span> tugmasini bosing. O'qituvchi tekshirib tizimga qo'shadi.
            </div>
            <button onClick={handlePaymentDone} disabled={loading}
              style={{ width: "100%", background: loading ? T.border : "linear-gradient(135deg,#56cf72,#2d9e4f)", border: "none", borderRadius: 12, padding: "15px 0", color: "#fff", fontWeight: 800, fontSize: 16, cursor: loading ? "not-allowed" : "pointer", marginBottom: 10 }}>
              {loading ? "Yuborilmoqda..." : "✅ To'lov qildim"}
            </button>
            <button onClick={() => setMode("student")}
              style={{ width: "100%", background: "none", border: "none", color: T.textMuted, fontSize: 13, cursor: "pointer" }}>
              ← Orqaga
            </button>
          </div>
        )}

        {mode === "payment" && submitted && (
          <div style={{ background: T.card, borderRadius: 20, padding: 32, border: `1px solid ${T.green}44`, textAlign: "center" }}>
            <div style={{ fontSize: 60, marginBottom: 16 }}>⏳</div>
            <div style={{ fontSize: 20, fontWeight: 900, color: T.green, marginBottom: 12 }}>Ariza yuborildi!</div>
            <div style={{ fontSize: 14, color: T.textMuted, lineHeight: 1.7, marginBottom: 24 }}>
              O'qituvchi to'lovingizni tekshirib, tizimga qo'shadi.<br/>
              Odatda <span style={{ color: T.gold, fontWeight: 700 }}>1-2 soat</span> ichida.
            </div>
            <div style={{ background: T.bg, borderRadius: 12, padding: 14, marginBottom: 20, fontSize: 13, color: T.textMuted }}>
              📱 Telefon: <span style={{ color: T.text, fontWeight: 700 }}>{phone}</span><br/>
              👤 Ism: <span style={{ color: T.text, fontWeight: 700 }}>{name}</span>
            </div>
            <button onClick={() => { setMode("student"); setSubmitted(false); }}
              style={{ width: "100%", background: T.gradient, border: "none", borderRadius: 12, padding: "14px 0", color: "#fff", fontWeight: 700, cursor: "pointer" }}>
              Kirish sahifasiga qaytish
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
// BOTTOM NAV
// ============================================================
const NAV_ITEMS = [
  { id: "home", icon: "🏠", label: "Bosh" },
  { id: "lessons", icon: "📚", label: "Darslar" },
  { id: "dictionary", icon: "📖", label: "Lug'at" },
  { id: "grammar", icon: "文", label: "Grammatika" },
  { id: "categories", icon: "品", label: "Turkumlar" },
  { id: "games", icon: "🎮", label: "O'yinlar" },
];

function BottomNav({ active, onChange }) {
  return (
    <div style={{ position: "fixed", bottom: 0, left: "50%", transform: "translateX(-50%)", width: "100%", maxWidth: 430, background: T.card, borderTop: `1px solid ${T.border}`, display: "flex", zIndex: 100 }}>
      {NAV_ITEMS.map(item => (
        <button key={item.id} onClick={() => onChange(item.id)}
          style={{ flex: 1, background: "none", border: "none", padding: "10px 4px 8px", cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", gap: 3 }}>
          <span style={{ fontSize: 20, color: active === item.id ? T.red : T.textMuted }}>{item.icon}</span>
          <span style={{ fontSize: 9, color: active === item.id ? T.red : T.textMuted, fontWeight: active === item.id ? 700 : 400 }}>{item.label}</span>
        </button>
      ))}
    </div>
  );
}

// ============================================================
// HOME SCREEN
// ============================================================
function HomeScreen({ user, stats, onNavigate }) {
  const days = ["Ya", "Du", "Se", "Ch", "Pa", "Sh", "Ya"];
  const todayIndex = new Date().getDay() === 0 ? 6 : new Date().getDay() - 1;
  const progress = Math.min(100, (stats.xp / 50) * 100);

  const RANKS = [
    { label: "Boshlang'ich", xp: 0, icon: "🌱" },
    { label: "O'quvchi", xp: 50, icon: "📚" },
    { label: "Yulduz", xp: 150, icon: "⭐" },
    { label: "Ustoz", xp: 300, icon: "🔥" },
    { label: "Master", xp: 500, icon: "🏅" },
    { label: "Legend", xp: 1000, icon: "🏆" },
  ];

  return (
    <div style={{ paddingBottom: 80, overflowY: "auto", height: "100vh" }}>
      {/* Header */}
      <div style={{ background: "linear-gradient(160deg, #c1121f 0%, #e63946 50%, #e85d04 100%)", padding: "52px 20px 24px", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", top: -40, right: -40, width: 200, height: 200, borderRadius: "50%", background: "rgba(255,255,255,0.06)" }} />
        <div style={{ fontSize: 14, color: "rgba(255,255,255,0.7)", marginBottom: 4 }}>Xush kelibsiz,</div>
        <div style={{ fontSize: 26, fontWeight: 900, color: "#fff", marginBottom: 2 }}>{user.name} 老师 👋</div>
        <div style={{ fontSize: 13, color: "rgba(255,255,255,0.6)", marginBottom: 20 }}>HSK1 · Ro’zmatova Sabrina Ashurmatovna</div>
        <div style={{ display: "flex", gap: 10 }}>
          {[
            { label: "Darslar", value: `${stats.lessonsCompleted || 0}/15`, color: T.green },
            { label: "O'rtacha", value: stats.avgScore ? `${stats.avgScore}%` : "—", color: T.gold },
            { label: "XP", value: stats.xp || 0, color: "#ff9f43" },
          ].map(s => (
            <div key={s.label} style={{ flex: 1, background: "rgba(0,0,0,0.25)", borderRadius: 12, padding: "10px 8px", textAlign: "center" }}>
              <div style={{ fontSize: 20, fontWeight: 900, color: s.color }}>{s.value}</div>
              <div style={{ fontSize: 11, color: "rgba(255,255,255,0.6)", marginTop: 2 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ padding: "16px 16px 0" }}>
        {/* Streak */}
        <div style={{ background: T.card, borderRadius: 16, padding: 16, marginBottom: 14, border: `1px solid ${T.border}` }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ fontSize: 24 }}>🔥</span>
                <span style={{ fontSize: 20, fontWeight: 900, color: T.gold }}>{stats.streak || 0} kun streak</span>
              </div>
              <div style={{ fontSize: 12, color: T.textMuted, marginTop: 2 }}>Bugun faol bo’ling!</div>
            </div>
            <button onClick={() => onNavigate("lessons")}
              style={{ background: T.gradient, border: "none", borderRadius: 10, padding: "8px 14px", color: "#fff", fontSize: 12, fontWeight: 700, cursor: "pointer" }}>
              🌱 Boshlang'ich
            </button>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 4 }}>
            {days.map((d, i) => (
              <div key={i} style={{ textAlign: "center" }}>
                <div style={{ width: "100%", aspectRatio: "1", borderRadius: 8, background: i === todayIndex ? "rgba(230,57,70,0.2)" : T.bg, border: i === todayIndex ? `2px solid ${T.gold}` : `1px solid ${T.border}`, marginBottom: 4, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12 }}>
                  {(stats.activeDays || []).includes(i) && "✓"}
                </div>
                <div style={{ fontSize: 9, color: T.textMuted }}>{d}</div>
              </div>
            ))}
          </div>
          <div style={{ marginTop: 12, display: "flex", justifyContent: "space-between", fontSize: 11, color: T.textMuted, marginBottom: 6 }}>
            <span>🌱 Boshlang’ich</span><span>{stats.xp || 0}/50 XP → 📚 O'quvchi</span>
          </div>
          <div style={{ height: 6, background: T.bg, borderRadius: 3, overflow: "hidden" }}>
            <div style={{ height: "100%", width: `${progress}%`, background: T.gradient, borderRadius: 3 }} />
          </div>
        </div>

        {/* Ranks */}
        <div style={{ marginBottom: 14 }}>
          <div style={{ fontSize: 13, color: T.textMuted, marginBottom: 10, fontWeight: 600 }}>Darajalar</div>
          <div style={{ display: "flex", gap: 6, overflowX: "auto", paddingBottom: 4 }}>
            {RANKS.map((r, i) => {
              const active = (stats.xp || 0) >= r.xp && (i === RANKS.length - 1 || (stats.xp || 0) < RANKS[i + 1].xp);
              return (
                <div key={i} style={{ minWidth: 64, background: active ? "rgba(230,57,70,0.15)" : T.card, border: `1px solid ${active ? T.red : T.border}`, borderRadius: 12, padding: "10px 8px", textAlign: "center", flexShrink: 0 }}>
                  <div style={{ fontSize: 22 }}>{r.icon}</div>
                  <div style={{ fontSize: 9, color: active ? T.red : T.textMuted, marginTop: 4, fontWeight: active ? 700 : 400 }}>{r.xp}XP</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Teacher */}
        <div style={{ background: T.card, borderRadius: 16, padding: 16, marginBottom: 14, border: `1px solid ${T.border}`, display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{ width: 52, height: 52, borderRadius: 14, background: T.gradient, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28 }}>👩‍🏫</div>
          <div>
            <div style={{ fontSize: 11, color: T.textMuted }}>Founder & Head Teacher</div>
            <div style={{ fontSize: 15, fontWeight: 800, color: T.gold }}>Ro’zmatova Sabrina Ashurmatovna</div>
          </div>
        </div>

        {/* Quick Actions */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 14 }}>
          {[
            { icon: "📚", label: "Darsni boshlash", action: "lessons" },
            { icon: "🎮", label: "O'yinlar", action: "games" },
            { icon: "📖", label: "Lug'at", action: "dictionary" },
            { icon: "文", label: "Grammatika", action: "grammar" },
          ].map(a => (
            <button key={a.label} onClick={() => onNavigate(a.action)}
              style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 14, padding: "18px 14px", cursor: "pointer", textAlign: "left" }}>
              <div style={{ fontSize: 28, marginBottom: 8 }}>{a.icon}</div>
              <div style={{ fontSize: 14, fontWeight: 700, color: T.text }}>{a.label}</div>
            </button>
          ))}
        </div>

        {/* Word of Day */}
        {HSK1_WORDS.length > 0 && (() => {
          const w = HSK1_WORDS[Math.floor((Date.now() / 86400000) % HSK1_WORDS.length)];
          return (
            <div style={{ background: "linear-gradient(135deg, rgba(244,196,48,0.12), rgba(230,57,70,0.08))", border: `1px solid rgba(244,196,48,0.25)`, borderRadius: 16, padding: 16, marginBottom: 14 }}>
              <div style={{ fontSize: 11, color: T.gold, fontWeight: 700, marginBottom: 10, letterSpacing: 1 }}>✨ BUGUNGI SO’Z</div>
              <div style={{ display: "flex", alignItems: "baseline", gap: 12, marginBottom: 8 }}>
                <span style={{ fontSize: 42, fontWeight: 900, color: T.text }}>{w.hanzi}</span>
                <span style={{ fontSize: 15, color: T.textMuted }}>{w.pinyin}</span>
              </div>
              <div style={{ fontSize: 16, fontWeight: 700, color: T.gold, marginBottom: 8 }}>{w.uzbek}</div>
              <div style={{ fontSize: 13, color: T.text }}>{w.s1zh}</div>
              <div style={{ fontSize: 12, color: T.textMuted, marginTop: 4 }}>{w.s1uz}</div>
            </div>
          );
        })()}
      </div>
    </div>
  );
}

// ============================================================
// LESSONS SCREEN
// ============================================================
function LessonsScreen({ stats, onSelectLesson }) {
  return (
    <div style={{ paddingBottom: 80, overflowY: "auto", height: "100vh" }}>
      <div style={{ background: "linear-gradient(160deg, #1a1a3e 0%, #0a0a1a 100%)", padding: "52px 20px 20px" }}>
        <div style={{ fontSize: 22, fontWeight: 900, color: T.text }}>📚 HSK 1 Darslar</div>
        <div style={{ fontSize: 13, color: T.textMuted, marginTop: 4 }}>15 ta dars · 300+ so’z</div>
      </div>
      <div style={{ padding: "16px 16px 0" }}>
        {LESSONS.map(lesson => {
          const completed = (stats.completedLessons || []).includes(lesson.id);
          const locked = !lesson.unlocked && !completed;
          return (
            <button key={lesson.id} onClick={() => !locked && onSelectLesson(lesson)}
              style={{ width: "100%", background: T.card, border: `1px solid ${completed ? T.green : T.border}`, borderRadius: 14, padding: "16px 16px", cursor: locked ? "not-allowed" : "pointer", marginBottom: 10, display: "flex", alignItems: "center", gap: 14, textAlign: "left", opacity: locked ? 0.5 : 1 }}>
              <div style={{ width: 44, height: 44, borderRadius: 12, background: completed ? T.green : locked ? T.border : T.gradient, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, flexShrink: 0, color: "#fff", fontWeight: 900 }}>
                {completed ? "✓" : locked ? "🔒" : lesson.id}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 15, fontWeight: 700, color: T.text }}>{lesson.title}</div>
                <div style={{ fontSize: 12, color: T.textMuted, marginTop: 2 }}>{lesson.topic}</div>
              </div>
              {!locked && <span style={{ color: T.textMuted, fontSize: 18 }}>›</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ============================================================
// LESSON DETAIL
// ============================================================
function LessonDetailScreen({ lesson, onBack }) {
  const [tab, setTab] = useState("words");
  const tabs = [
    { id: "words",    label: "📝 So'zlar" },
    { id: "grammar",  label: "文 Qoidalar" },
    { id: "exercises",label: "✏️ Mashqlar" },
    { id: "reading",  label: "阅读 O'qish" },
    { id: "listening",label: "听力 Audio" },
    { id: "speaking", label: "🗣️ Gapirish" },
    { id: "writing",  label: "✍️ Yozish" },
  ];
  const lessonWords   = HSK1_WORDS.filter(w => w.lesson === lesson.id);
  const lessonGrammar = HSK1_GRAMMAR.filter(g => g.lesson === lesson.id);

  const readingData   = [LESSON1_READING, LESSON2_READING, LESSON3_READING, LESSON4_READING, LESSON5_READING, LESSON6_READING, LESSON7_READING, LESSON8_READING, LESSON9_READING, LESSON10_READING, LESSON11_READING, LESSON12_READING, LESSON13_READING, LESSON14_READING, LESSON15_READING];
  const listeningData = [LESSON1_LISTENING, LESSON2_LISTENING, LESSON3_LISTENING, LESSON4_LISTENING, LESSON5_LISTENING, LESSON6_LISTENING, LESSON7_LISTENING, LESSON8_LISTENING, LESSON9_LISTENING, LESSON10_LISTENING, LESSON11_LISTENING, LESSON12_LISTENING, LESSON13_LISTENING, LESSON14_LISTENING, LESSON15_LISTENING];

  return (
    <div style={{ height: "100vh", display: "flex", flexDirection: "column", background: T.bg }}>
      <div style={{ background: T.gradient, padding: "52px 20px 16px", flexShrink: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <button onClick={onBack} style={{ background: "rgba(0,0,0,0.2)", border: "none", borderRadius: 10, width: 36, height: 36, color: "#fff", fontSize: 20, cursor: "pointer" }}>‹</button>
          <div>
            <div style={{ fontSize: 18, fontWeight: 900, color: "#fff" }}>{lesson.title}</div>
            <div style={{ fontSize: 12, color: "rgba(255,255,255,0.7)" }}>{lesson.topic}</div>
          </div>
        </div>
      </div>
      <div style={{ display: "flex", overflowX: "auto", background: T.card, borderBottom: `1px solid ${T.border}`, flexShrink: 0 }}>
        {tabs.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            style={{ padding: "12px 12px", background: "none", border: "none", borderBottom: `2px solid ${tab === t.id ? T.red : "transparent"}`, color: tab === t.id ? T.red : T.textMuted, fontWeight: tab === t.id ? 700 : 400, fontSize: 11, cursor: "pointer", whiteSpace: "nowrap" }}>
            {t.label}
          </button>
        ))}
      </div>
      <div style={{ flex: 1, overflowY: "auto", padding: 14 }}>
        {tab === "words"     && (lessonWords.length === 0 ? <EmptyState icon="📝" text="So'zlar tez kunda qo'shiladi" /> : lessonWords.map(w => <WordCard key={w.id} word={w} />))}
        {tab === "grammar"   && (lessonGrammar.length === 0 ? <EmptyState icon="文" text="Grammatika tez kunda qo'shiladi" /> : lessonGrammar.map(g => <GrammarCard key={g.id} grammar={g} />))}
        {tab === "exercises" && <GrammarExercises lessonId={lesson.id} />}
        {tab === "reading"   && (readingData[lesson.id-1] ? <ReadingSection data={readingData[lesson.id-1]} /> : <ComingSoon label="阅读 Reading" />)}
        {tab === "listening" && (listeningData[lesson.id-1] ? <ListeningSection data={listeningData[lesson.id-1]} /> : <ComingSoon label="听力 Listening" />)}
        {tab === "speaking"  && <SpeakingSection lessonId={lesson.id} />}
        {tab === "writing"   && <WritingSection lessonId={lesson.id} />}
      </div>
    </div>
  );
}

// ============================================================
// READING SECTION
// ============================================================
function ReadingSection({ data }) {
  const [mode, setMode] = useState("text"); // text | quiz | fill
  const [qIdx, setQIdx] = useState(0);
  const [selected, setSelected] = useState(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const [fillAnswers, setFillAnswers] = useState({});
  const [fillChecked, setFillChecked] = useState(false);
  const [showPy, setShowPy] = useState(false);
  const [showUz, setShowUz] = useState(false);

  const speak = (text) => { if ("speechSynthesis" in window) { const u = new SpeechSynthesisUtterance(text); u.lang = "zh-CN"; u.rate = 0.75; speechSynthesis.speak(u); } };

  const resetQuiz = () => { setQIdx(0); setSelected(null); setScore(0); setDone(false); };

  return (
    <div>
      {/* Mode buttons */}
      <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
        {[["text","📄 Matn"],["quiz","❓ Savol"],["fill","✏️ To'ldirish"]].map(([id,label]) => (
          <button key={id} onClick={() => { setMode(id); resetQuiz(); setFillAnswers({}); setFillChecked(false); }}
            style={{ flex: 1, padding: "10px 6px", borderRadius: 10, border: `1px solid ${mode===id?T.red:T.border}`, background: mode===id?"rgba(230,57,70,0.15)":T.card, color: mode===id?T.red:T.textMuted, fontSize: 12, fontWeight: mode===id?700:400, cursor: "pointer" }}>
            {label}
          </button>
        ))}
      </div>

      {/* TEXT MODE */}
      {mode === "text" && (
        <div>
          <div style={{ background: T.card, borderRadius: 14, padding: 16, marginBottom: 12, border: `1px solid ${T.border}` }}>
            <div style={{ fontSize: 16, fontWeight: 800, color: T.gold, marginBottom: 12 }}>{data.text.title}</div>
            <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
              {[["showPy","拼音",showPy,()=>setShowPy(p=>!p)],["showUz","O'zbek",showUz,()=>setShowUz(p=>!p)]].map(([k,label,on,toggle]) => (
                <button key={k} onClick={toggle}
                  style={{ padding: "6px 12px", borderRadius: 8, border: `1px solid ${on?T.gold:T.border}`, background: on?"rgba(244,196,48,0.15)":T.bg, color: on?T.gold:T.textMuted, fontSize: 12, cursor: "pointer" }}>
                  {label}
                </button>
              ))}
            </div>
            {data.text.lines.map((line, i) => (
              <div key={i} style={{ marginBottom: 12, padding: "10px 12px", background: T.bg, borderRadius: 10, borderLeft: `3px solid ${i%2===0?T.red:T.gold}` }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 15, color: T.text, fontWeight: 600 }}>{line.zh}</div>
                    {showPy && <div style={{ fontSize: 12, color: T.blue, marginTop: 3 }}>{line.py}</div>}
                    {showUz && <div style={{ fontSize: 13, color: T.textMuted, marginTop: 3, fontStyle: "italic" }}>{line.uz}</div>}
                  </div>
                  <button onClick={() => speak(line.zh)} style={{ background: "none", border: "none", fontSize: 18, cursor: "pointer", marginLeft: 8 }}>🔊</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* QUIZ MODE */}
      {mode === "quiz" && (
        <div>
          {!done ? (
            <div style={{ background: T.card, borderRadius: 14, padding: 16, border: `1px solid ${T.border}` }}>
              <div style={{ fontSize: 12, color: T.textMuted, marginBottom: 12 }}>{qIdx+1}/{data.questions.length} · ✓ {score}</div>
              <div style={{ fontSize: 16, fontWeight: 700, color: T.text, marginBottom: 16 }}>{data.questions[qIdx].q}</div>
              {data.questions[qIdx].opts.map((opt, i) => {
                let bg = T.bg, border = T.border, color = T.text;
                if (selected !== null) {
                  if (i === data.questions[qIdx].ans) { bg = "rgba(86,207,114,0.2)"; border = T.green; color = T.green; }
                  else if (i === selected) { bg = "rgba(230,57,70,0.2)"; border = T.red; color = T.red; }
                }
                return (
                  <button key={i} onClick={() => {
                    if (selected !== null) return;
                    setSelected(i);
                    if (i === data.questions[qIdx].ans) setScore(s=>s+1);
                    setTimeout(() => {
                      if (qIdx+1 >= data.questions.length) setDone(true);
                      else { setQIdx(q=>q+1); setSelected(null); }
                    }, 700);
                  }}
                    style={{ width: "100%", background: bg, border: `2px solid ${border}`, borderRadius: 12, padding: "13px 16px", color, fontSize: 15, fontWeight: 600, cursor: "pointer", marginBottom: 10, textAlign: "left", transition: "all 0.2s" }}>
                    {opt}
                  </button>
                );
              })}
            </div>
          ) : (
            <div style={{ textAlign: "center", padding: 32 }}>
              <div style={{ fontSize: 48, marginBottom: 12 }}>{score === data.questions.length ? "🏆" : "⭐"}</div>
              <div style={{ fontSize: 28, fontWeight: 900, color: T.gold }}>{score}/{data.questions.length}</div>
              <div style={{ fontSize: 14, color: T.textMuted, marginTop: 8, marginBottom: 24 }}>{score === data.questions.length ? "Mukammal!" : "Yana bir marta!"}</div>
              <button onClick={resetQuiz} style={{ background: T.gradient, border: "none", borderRadius: 12, padding: "12px 28px", color: "#fff", fontWeight: 700, cursor: "pointer" }}>🔄 Qayta</button>
            </div>
          )}
        </div>
      )}

      {/* FILL BLANKS */}
      {mode === "fill" && (
        <div>
          <div style={{ background: T.card, borderRadius: 14, padding: 16, border: `1px solid ${T.border}`, marginBottom: 12 }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: T.gold, marginBottom: 14 }}>Bo’sh joyni to’ldiring:</div>
            {data.fillBlanks.map((item, i) => {
              const userAns = fillAnswers[i] || "";
              const isCorrect = fillChecked && userAns.trim() === item.answer;
              const isWrong = fillChecked && userAns.trim() !== item.answer;
              return (
                <div key={i} style={{ marginBottom: 16 }}>
                  <div style={{ fontSize: 14, color: T.textMuted, marginBottom: 6 }}>💡 {item.hint}</div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 18, color: T.text, fontWeight: 600, flexWrap: "wrap" }}>
                    {item.sentence.split("___").map((part, j, arr) => (
                      <span key={j} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        {part}
                        {j < arr.length - 1 && (
                          <input value={userAns} onChange={e => setFillAnswers(f=>({...f,[i]:e.target.value}))}
                            disabled={fillChecked}
                            style={{ width: 70, background: isCorrect?"rgba(86,207,114,0.15)":isWrong?"rgba(230,57,70,0.15)":T.bg, border: `2px solid ${isCorrect?T.green:isWrong?T.red:T.border}`, borderRadius: 8, padding: "4px 8px", color: isCorrect?T.green:isWrong?T.red:T.text, fontSize: 18, textAlign: "center", outline: "none" }} />
                        )}
                      </span>
                    ))}
                    {fillChecked && <span style={{ fontSize: 18 }}>{isCorrect?"✅":"❌"}</span>}
                  </div>
                  {fillChecked && isWrong && <div style={{ fontSize: 13, color: T.green, marginTop: 4 }}>✓ To'g'ri: {item.answer}</div>}
                </div>
              );
            })}
          </div>
          {!fillChecked ? (
            <button onClick={() => setFillChecked(true)}
              style={{ width: "100%", background: T.gradient, border: "none", borderRadius: 12, padding: "13px", color: "#fff", fontWeight: 700, fontSize: 15, cursor: "pointer" }}>
              ✓ Tekshirish
            </button>
          ) : (
            <button onClick={() => { setFillAnswers({}); setFillChecked(false); }}
              style={{ width: "100%", background: T.card, border: `1px solid ${T.border}`, borderRadius: 12, padding: "13px", color: T.text, fontWeight: 700, fontSize: 15, cursor: "pointer" }}>
              🔄 Qayta urinish
            </button>
          )}
        </div>
      )}
    </div>
  );
}

// ============================================================
// LISTENING SECTION
// ============================================================
function ListeningSection({ data }) {
  const [mode, setMode] = useState("dialog"); // dialog | fill
  const [dIdx, setDIdx] = useState(0);
  const [qIdx, setQIdx] = useState(0);
  const [selected, setSelected] = useState(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const [fillSel, setFillSel] = useState({});
  const [fillChecked, setFillChecked] = useState(false);
  const [showAll, setShowAll] = useState(false);

  const speak = (text) => { if ("speechSynthesis" in window) { const u = new SpeechSynthesisUtterance(text); u.lang = "zh-CN"; u.rate = 0.75; speechSynthesis.speak(u); } };
  const speakAll = (lines) => { speechSynthesis.cancel(); lines.forEach((l, i) => { const u = new SpeechSynthesisUtterance(l.zh); u.lang = "zh-CN"; u.rate = 0.75; u.onstart = () => {}; speechSynthesis.speak(u); }); };

  const dialog = data.dialogs[dIdx];
  const resetQ = () => { setQIdx(0); setSelected(null); setScore(0); setDone(false); };

  return (
    <div>
      <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
        {[["dialog","🎧 Dialog"],["fill","✏️ O'yin"]].map(([id,label]) => (
          <button key={id} onClick={() => { setMode(id); resetQ(); setFillSel({}); setFillChecked(false); }}
            style={{ flex: 1, padding: "10px 6px", borderRadius: 10, border: `1px solid ${mode===id?T.red:T.border}`, background: mode===id?"rgba(230,57,70,0.15)":T.card, color: mode===id?T.red:T.textMuted, fontSize: 12, fontWeight: mode===id?700:400, cursor: "pointer" }}>
            {label}
          </button>
        ))}
      </div>

      {/* DIALOG MODE */}
      {mode === "dialog" && (
        <div>
          {/* Dialog tabs */}
          <div style={{ display: "flex", gap: 6, marginBottom: 12 }}>
            {data.dialogs.map((d, i) => (
              <button key={i} onClick={() => { setDIdx(i); resetQ(); }}
                style={{ flex: 1, padding: "8px 6px", borderRadius: 8, border: `1px solid ${dIdx===i?T.gold:T.border}`, background: dIdx===i?"rgba(244,196,48,0.15)":T.card, color: dIdx===i?T.gold:T.textMuted, fontSize: 11, cursor: "pointer", fontWeight: dIdx===i?700:400 }}>
                {d.title}
              </button>
            ))}
          </div>

          <div style={{ background: T.card, borderRadius: 14, padding: 16, border: `1px solid ${T.border}`, marginBottom: 12 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <div style={{ fontSize: 14, fontWeight: 700, color: T.gold }}>{dialog.title}</div>
              <div style={{ display: "flex", gap: 8 }}>
                <button onClick={() => speakAll(dialog.lines)}
                  style={{ background: "rgba(79,195,247,0.15)", border: "none", borderRadius: 8, padding: "6px 12px", color: T.blue, fontSize: 12, cursor: "pointer" }}>▶ Hammasi</button>
                <button onClick={() => setShowAll(p=>!p)}
                  style={{ background: T.bg, border: `1px solid ${T.border}`, borderRadius: 8, padding: "6px 12px", color: T.textMuted, fontSize: 12, cursor: "pointer" }}>{showAll?"Yashir":"Ko'rsat"}</button>
              </div>
            </div>
            {dialog.lines.map((line, i) => (
              <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: 10, marginBottom: 12 }}>
                <div style={{ minWidth: 52, fontSize: 11, color: i%2===0?T.red:T.gold, fontWeight: 700, paddingTop: 2 }}>{line.speaker}</div>
                <div style={{ flex: 1, background: T.bg, borderRadius: 10, padding: "10px 12px" }}>
                  <div style={{ fontSize: 15, color: T.text, fontWeight: 600 }}>{line.zh}</div>
                  {showAll && <>
                    <div style={{ fontSize: 12, color: T.blue, marginTop: 3 }}>{line.py}</div>
                    <div style={{ fontSize: 13, color: T.textMuted, marginTop: 3 }}>{line.uz}</div>
                  </>}
                </div>
                <button onClick={() => speak(line.zh)} style={{ background: "none", border: "none", fontSize: 18, cursor: "pointer", paddingTop: 4 }}>🔊</button>
              </div>
            ))}
          </div>

          {/* Dialog questions */}
          <div style={{ background: T.card, borderRadius: 14, padding: 16, border: `1px solid ${T.border}` }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: T.gold, marginBottom: 12 }}>❓ Savollar:</div>
            {!done ? (
              <>
                <div style={{ fontSize: 12, color: T.textMuted, marginBottom: 10 }}>{qIdx+1}/{dialog.questions.length}</div>
                <div style={{ fontSize: 15, fontWeight: 700, color: T.text, marginBottom: 14 }}>{dialog.questions[qIdx].q}</div>
                {dialog.questions[qIdx].opts.map((opt, i) => {
                  let bg = T.bg, border = T.border, color = T.text;
                  if (selected !== null) {
                    if (i === dialog.questions[qIdx].ans) { bg = "rgba(86,207,114,0.2)"; border = T.green; color = T.green; }
                    else if (i === selected) { bg = "rgba(230,57,70,0.2)"; border = T.red; color = T.red; }
                  }
                  return (
                    <button key={i} onClick={() => {
                      if (selected !== null) return;
                      setSelected(i);
                      if (i === dialog.questions[qIdx].ans) setScore(s=>s+1);
                      setTimeout(() => {
                        if (qIdx+1 >= dialog.questions.length) setDone(true);
                        else { setQIdx(q=>q+1); setSelected(null); }
                      }, 700);
                    }}
                      style={{ width: "100%", background: bg, border: `2px solid ${border}`, borderRadius: 12, padding: "12px 14px", color, fontSize: 15, fontWeight: 600, cursor: "pointer", marginBottom: 8, textAlign: "left", transition: "all 0.2s" }}>
                      {opt}
                    </button>
                  );
                })}
              </>
            ) : (
              <div style={{ textAlign: "center", padding: 16 }}>
                <div style={{ fontSize: 36, marginBottom: 8 }}>{score === dialog.questions.length?"🏆":"⭐"}</div>
                <div style={{ fontSize: 22, fontWeight: 900, color: T.gold }}>{score}/{dialog.questions.length}</div>
                <button onClick={resetQ} style={{ marginTop: 16, background: T.gradient, border: "none", borderRadius: 10, padding: "10px 24px", color: "#fff", fontWeight: 700, cursor: "pointer" }}>🔄 Qayta</button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* FILL AUDIO GAME */}
      {mode === "fill" && (
        <div>
          <div style={{ background: T.card, borderRadius: 14, padding: 16, border: `1px solid ${T.border}`, marginBottom: 12 }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: T.gold, marginBottom: 4 }}>🎯 To’g’ri so’zni tanlang</div>
            <div style={{ fontSize: 12, color: T.textMuted, marginBottom: 16 }}>Bo’sh joyga mos keladiganini bosing</div>
            {data.fillAudio.map((item, i) => {
              const sel = fillSel[i];
              const isCorrect = fillChecked && sel === item.correct;
              const isWrong = fillChecked && sel && sel !== item.correct;
              return (
                <div key={i} style={{ marginBottom: 16, background: T.bg, borderRadius: 12, padding: 14 }}>
                  <div style={{ fontSize: 20, fontWeight: 700, color: T.text, marginBottom: 10, display: "flex", alignItems: "center", gap: 8 }}>
                    <button onClick={() => speak(item.zh.replace("___", item.correct))} style={{ background: "none", border: "none", fontSize: 18, cursor: "pointer" }}>🔊</button>
                    {item.zh.replace("___", sel ? `[${sel}]` : "___")}
                    {fillChecked && <span>{isCorrect?"✅":"❌"}</span>}
                  </div>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    {item.options.map((opt, j) => {
                      let bg = T.card, border = T.border, color = T.text;
                      if (fillChecked) {
                        if (opt === item.correct) { bg = "rgba(86,207,114,0.2)"; border = T.green; color = T.green; }
                        else if (opt === sel) { bg = "rgba(230,57,70,0.2)"; border = T.red; color = T.red; }
                      } else if (sel === opt) { bg = "rgba(244,196,48,0.15)"; border = T.gold; color = T.gold; }
                      return (
                        <button key={j} onClick={() => !fillChecked && setFillSel(f=>({...f,[i]:opt}))}
                          style={{ padding: "8px 16px", borderRadius: 8, border: `2px solid ${border}`, background: bg, color, fontSize: 18, fontWeight: 700, cursor: "pointer", transition: "all 0.2s" }}>
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
          {!fillChecked ? (
            <button onClick={() => setFillChecked(true)}
              style={{ width: "100%", background: T.gradient, border: "none", borderRadius: 12, padding: "13px", color: "#fff", fontWeight: 700, fontSize: 15, cursor: "pointer" }}>✓ Tekshirish</button>
          ) : (
            <button onClick={() => { setFillSel({}); setFillChecked(false); }}
              style={{ width: "100%", background: T.card, border: `1px solid ${T.border}`, borderRadius: 12, padding: "13px", color: T.text, fontWeight: 700, fontSize: 15, cursor: "pointer" }}>🔄 Qayta</button>
          )}
        </div>
      )}
    </div>
  );
}

// ============================================================
// DICTIONARY
// ============================================================
function DictionaryScreen() {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(null);
  const filtered = useMemo(() => {
    if (!query.trim()) return HSK1_WORDS;
    const q = query.toLowerCase();
    return HSK1_WORDS.filter(w => w.hanzi.includes(q) || w.pinyin.toLowerCase().includes(q) || w.uzbek.toLowerCase().includes(q));
  }, [query]);

  return (
    <div style={{ height: "100vh", display: "flex", flexDirection: "column" }}>
      <div style={{ background: "linear-gradient(160deg, #1a1a3e 0%, #0a0a1a 100%)", padding: "52px 16px 16px", flexShrink: 0 }}>
        <div style={{ fontSize: 20, fontWeight: 900, color: T.text, marginBottom: 12 }}>📖 Lug’at · HSK 1</div>
        <div style={{ position: "relative" }}>
          <span style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", fontSize: 16 }}>🔍</span>
          <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Hanzi, pinyin yoki o'zbekcha..."
            style={{ width: "100%", background: T.card, border: `1px solid ${T.border}`, borderRadius: 12, padding: "12px 12px 12px 38px", color: T.text, fontSize: 14, boxSizing: "border-box", outline: "none" }} />
        </div>
        <div style={{ fontSize: 12, color: T.textMuted, marginTop: 8 }}>{filtered.length} ta so'z</div>
      </div>
      {selected ? (
        <WordDetail word={selected} onBack={() => setSelected(null)} />
      ) : (
        <div style={{ flex: 1, overflowY: "auto", padding: "8px 16px 80px" }}>
          {HSK1_WORDS.length === 0 ? (
            <EmptyState icon="📖" text="Lug'at tez kunda to'ldiriladi.\nDOCX faylni yuboring!" />
          ) : filtered.map(w => (
            <button key={w.id} onClick={() => setSelected(w)}
              style={{ width: "100%", background: T.card, border: `1px solid ${T.border}`, borderRadius: 12, padding: "14px 16px", marginBottom: 8, display: "flex", alignItems: "center", gap: 14, cursor: "pointer", textAlign: "left" }}>
              <div style={{ fontSize: 36, fontWeight: 900, color: T.text, minWidth: 50, textAlign: "center" }}>{w.hanzi}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 14, color: T.textMuted }}>{w.pinyin}</div>
                <div style={{ fontSize: 16, fontWeight: 700, color: T.text, marginTop: 2 }}>{w.uzbek}</div>
              </div>
              {w.pos && <div style={{ fontSize: 11, background: "rgba(230,57,70,0.15)", color: T.red, borderRadius: 6, padding: "3px 8px" }}>{w.pos}</div>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ============================================================
// GRAMMAR SCREEN
// ============================================================
function GrammarScreen() {
  return (
    <div style={{ height: "100vh", display: "flex", flexDirection: "column" }}>
      <div style={{ background: "linear-gradient(160deg, #1a1a3e 0%, #0a0a1a 100%)", padding: "52px 16px 16px", flexShrink: 0 }}>
        <div style={{ fontSize: 20, fontWeight: 900, color: T.text }}>文 Grammatika · HSK 1</div>
        <div style={{ fontSize: 13, color: T.textMuted, marginTop: 4 }}>O’zbekcha izoh bilan</div>
      </div>
      <div style={{ flex: 1, overflowY: "auto", padding: "8px 16px 80px" }}>
        {HSK1_GRAMMAR.length === 0 ? <EmptyState icon="文" text="Grammatika qoidalari tez kunda qo'shiladi" /> : HSK1_GRAMMAR.map(g => <GrammarCard key={g.id} grammar={g} />)}
      </div>
    </div>
  );
}

// ============================================================
// SO'Z TURKUMLARI — 词类 (cílèi)
// ============================================================
const WORD_CLASSES = [
  {
    id: "noun",    zh: "名词", py: "míngcí",    uz: "Ot",           icon: "🏠",
    color: "#4fc3f7", desc: "Shaxs, narsa yoki joy nomini bildiradi.",
    formula: null,
    hsExamples: ["学生","老师","中国","孩子","家","电脑","名字","饺子"],
    grammar: [
      { uz: "Gapda ega yoki to'ldiruvchi bo'lib keladi", zh: "我是学生。", py: "Wǒ shì xuéshēng.", tr: "Men o'quvchiman." },
      { uz: "们 qo'shib ko'plik yasaladi", zh: "学生们好！", py: "Xuéshēngmen hǎo!", tr: "O'quvchilar, salom!" },
    ],
    filter: w => w.pos === "ot" || w.pos === "ot/fe'l",
  },
  {
    id: "verb",    zh: "动词", py: "dòngcí",    uz: "Fe'l",         icon: "⚡",
    color: "#e63946", desc: "Harakat yoki holat bildiradi. Xitoy tilida fe'l shaxs va songa qarab o'zgarmaydi!",
    formula: "Ega + Fe'l (+ To'ldiruvchi)",
    hsExamples: ["学","吃","去","做","看","喜欢","认识","工作","休息","叫","想","有"],
    grammar: [
      { uz: "Fe'l o'zgarmaydi — shaxs va son bo'yicha", zh: "我学 / 你学 / 他们学", py: "Wǒ xué / Nǐ xué / Tāmen xué", tr: "Men/Sen/Ular o'rganadi" },
      { uz: "不 bilan inkor yasaladi", zh: "我不学中文。", py: "Wǒ bù xué Zhōngwén.", tr: "Men xitoy tilini o'rganmayman." },
    ],
    filter: w => w.pos === "fe'l" || w.pos === "ot/fe'l",
  },
  {
    id: "adj",     zh: "形容词", py: "xíngróngcí", uz: "Sifat",      icon: "✨",
    color: "#f4c430", desc: "Belgini bildiradi. Xitoy tilida sifat oldiga 是 emas, 很 qo'yiladi!",
    formula: "Ega + 很 + Sifat  (是 emas!)",
    hsExamples: ["大","好","新","忙","好看","漂亮","高兴"],
    grammar: [
      { uz: "Sifat oldiga 很 qo'yiladi (是 emas!)", zh: "她很漂亮。(✅) / 她是漂亮。(❌)", py: "Tā hěn piàoliang.", tr: "U juda chiroyli." },
      { uz: "Inkor: 不 + Sifat", zh: "我不忙。", py: "Wǒ bù máng.", tr: "Men band emasman." },
    ],
    filter: w => w.pos === "sifat",
  },
  {
    id: "pronoun", zh: "代词", py: "dàicí",     uz: "Olmosh",      icon: "👤",
    color: "#56cf72", desc: "Ot o'rnida keladi — shaxs, ko'rsatish yoki so'roq olmoshlari.",
    formula: null,
    hsExamples: ["我","你","您","他","她","它","我们","你们","大家","这","谁","什么","哪","多少"],
    grammar: [
      { uz: "Shaxs olmoshlari + 们 = ko'plik", zh: "我→我们, 你→你们, 他→他们", py: "wǒ→wǒmen, nǐ→nǐmen, tā→tāmen", tr: "men→biz, sen→sizlar, u→ular" },
      { uz: "So'roq olmoshlar bilan 吗 ishlatilmaydi", zh: "你叫什么？(✅) / 你叫什么吗？(❌)", py: "Nǐ jiào shénme?", tr: "Isming nima?" },
    ],
    filter: w => w.pos === "olmosh",
  },
  {
    id: "num",     zh: "数词", py: "shùcí",     uz: "Son",         icon: "🔢",
    color: "#ff9f43", desc: "Miqdor bildiradi. Sanash birligi (量词) bilan birga ishlatiladi.",
    formula: "Son + Sanoq so'zi + Ot",
    hsExamples: ["一","二","三","四","五","六","七","八","九","十","两"],
    grammar: [
      { uz: "两 (liǎng) birlik bilan — 二 emas!", zh: "两个孩子 (✅) / 二个孩子 (❌)", py: "liǎng gè háizi", tr: "ikki bola" },
      { uz: "10dan katta sonlar: 十+birlik", zh: "十一,十二...二十,三十", py: "shíyī, shí'èr...èrshí, sānshí", tr: "11, 12... 20, 30" },
    ],
    filter: w => w.pos === "son",
  },
  {
    id: "measure", zh: "量词", py: "liàngcí",   uz: "Sanoq so'zi", icon: "📐",
    color: "#a29bfe", desc: "Son va ot orasida keladi. Har xil narsalar uchun har xil birlik!",
    formula: "Son + 量词 + Ot",
    hsExamples: ["个","口"],
    grammar: [
      { uz: "个 (gè) — universal birlik (odam, narsa)", zh: "一个学生, 两个孩子", py: "yī gè xuéshēng, liǎng gè háizi", tr: "bir o'quvchi, ikki bola" },
      { uz: "口 (kǒu) — oila a'zolari uchun", zh: "我家有四口人。", py: "Wǒ jiā yǒu sì kǒu rén.", tr: "Oilamda to'rt nafar bor." },
    ],
    filter: w => w.pos === "ölçü" || w.pos === "ölçü so'z",
  },
  {
    id: "adv",     zh: "副词", py: "fùcí",      uz: "Ravish",      icon: "🔥",
    color: "#fd79a8", desc: "Fe'l yoki sifatni kuchaytiradi. Doim fe'l/sifatdan OLDIN keladi.",
    formula: "Ravish + Fe'l/Sifat",
    hsExamples: ["很","不","也","都","还","太","真","今年","今天"],
    grammar: [
      { uz: "很 — sifat oldida (ko'pincha ma'nosiz 'marker')", zh: "我很好。(yaxshi)", py: "Wǒ hěn hǎo.", tr: "Men yaxshiman." },
      { uz: "也 fe'ldan oldin, egadan keyin keladi", zh: "我也是学生。(✅) / 我是学生也。(❌)", py: "Wǒ yě shì xuéshēng.", tr: "Men ham o'quvchiman." },
    ],
    filter: w => w.pos === "ravish",
  },
  {
    id: "prep",    zh: "介词", py: "jiècí",     uz: "Predlog",     icon: "📍",
    color: "#00cec9", desc: "Joy, yo'nalish yoki vaqtni bildiradi. Xitoy tilida fe'ldan OLDIN keladi.",
    formula: "Predlog + Ot + Fe'l",
    hsExamples: [],
    grammar: [
      { uz: "在 (zài) — da, joyda", zh: "我在学校。", py: "Wǒ zài xuéxiào.", tr: "Men maktabdaman." },
      { uz: "给 (gěi) — ga, uchun", zh: "给我。", py: "Gěi wǒ.", tr: "Menga ber." },
    ],
    filter: w => w.pos === "predlog",
  },
  {
    id: "conj",    zh: "连词", py: "liáncí",    uz: "Bog'lovchi",  icon: "🔗",
    color: "#6c5ce7", desc: "So'z yoki gaplarni bog'laydi. 和 faqat ot/olmoshlarni bog'laydi!",
    formula: "A + 和/但是 + B",
    hsExamples: ["和"],
    grammar: [
      { uz: "和 (hé) faqat OT/OLMOSH bog'laydi", zh: "爸爸和妈妈 (✅) / 我学习和他工作 (❌)", py: "bàba hé māma", tr: "Ota va ona" },
      { uz: "但是 (dànshì) = lekin, ammo", zh: "我喜欢，但是很忙。", py: "Wǒ xǐhuan, dànshì hěn máng.", tr: "Yoqadi, lekin juda band." },
    ],
    filter: w => w.pos === "bog'l",
  },
  {
    id: "particle", zh: "助词", py: "zhùcí",   uz: "Yuklama",     icon: "🔤",
    color: "#e17055", desc: "Grammatik vazifa bajaradi — mustaqil ma'nosi bo'lmaydi, lekin juda muhim!",
    formula: null,
    hsExamples: ["的","吗","了","呢","们","也"],
    grammar: [
      { uz: "的 — egalik: Ega + 的 + Ot", zh: "我的书 / 她的名字", py: "wǒ de shū / tā de míngzi", tr: "Mening kitobim / Uning ismi" },
      { uz: "吗 — savol: Gap + 吗？", zh: "你是学生吗？", py: "Nǐ shì xuéshēng ma?", tr: "Sen o'quvchimisan?" },
    ],
    filter: w => w.pos === "yuklama",
  },
  {
    id: "interj",  zh: "感叹词", py: "gǎntàncí", uz: "Undov",      icon: "❗",
    color: "#fdcb6e", desc: "His-tuyg'uni ifodalaydi. Gapning bosh qismida yoki alohida keladi.",
    formula: null,
    hsExamples: ["喂","啊","哦","哇"],
    grammar: [
      { uz: "喂 (wèi) — faqat telefonda yoki chaqirishda", zh: "喂？你好！(telefon)", py: "Wèi? Nǐ hǎo!", tr: "Allo? Salom!" },
      { uz: "太好了！ — undov iborasi (太+Sifat+了)", zh: "太好了！/ 太忙了！", py: "Tài hǎo le! / Tài máng le!", tr: "Juda zo'r! / Juda band!" },
    ],
    filter: w => w.pos === "undov" || w.pos === "ibora",
  },
  {
    id: "modal",   zh: "情态词", py: "qíngtàicí", uz: "Modal fe'l",  icon: "💡",
    color: "#55efc4", desc: "Imkoniyat, xohish yoki majburiyat bildiradi. Asosiy fe'l oldidan keladi.",
    formula: "Ega + Modal + Fe'l",
    hsExamples: ["会","想"],
    grammar: [
      { uz: "会 — o'rganilgan mahorat", zh: "我会做饭。", py: "Wǒ huì zuòfàn.", tr: "Men ovqat pishira olaman." },
      { uz: "想 — xohish, niyat", zh: "我想去中国。", py: "Wǒ xiǎng qù Zhōngguó.", tr: "Men Xitoyga bormoqchiman." },
    ],
    filter: w => w.pos === "modal",
  },
];

function CategoriesScreen() {
  const [selected, setSelected] = useState(null);
  const [wordView, setWordView] = useState(false);

  const cat = selected ? WORD_CLASSES.find(c => c.id === selected) : null;
  const words = cat ? HSK1_WORDS.filter(cat.filter) : [];

  return (
    <div style={{ height: "100vh", display: "flex", flexDirection: "column" }}>
      {/* Header */}
      <div style={{ background: "linear-gradient(160deg, #1a1a3e 0%, #0a0a1a 100%)", padding: "52px 16px 16px", flexShrink: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          {selected && (
            <button onClick={() => { setSelected(null); setWordView(false); }}
              style={{ background: "none", border: "none", color: T.textMuted, fontSize: 22, cursor: "pointer" }}>‹</button>
          )}
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 20, fontWeight: 900, color: T.text }}>
              {selected ? `${cat?.icon} ${cat?.uz}` : "品 So'z turkumlari"}
            </div>
            <div style={{ fontSize: 12, color: T.textMuted, marginTop: 2 }}>
              {selected ? `${cat?.zh} · ${cat?.py}` : "HSK 1 · 词类 cílèi"}
            </div>
          </div>
          {selected && words.length > 0 && (
            <button onClick={() => setWordView(v => !v)}
              style={{ background: wordView ? "rgba(230,57,70,0.2)" : T.card, border: `1px solid ${wordView ? T.red : T.border}`, borderRadius: 10, padding: "6px 12px", color: wordView ? T.red : T.textMuted, fontSize: 12, cursor: "pointer", fontWeight: 700 }}>
              {wordView ? "📖 Izoh" : `📝 So'zlar (${words.length})`}
            </button>
          )}
        </div>
      </div>

      <div style={{ flex: 1, overflowY: "auto", padding: "10px 16px 80px" }}>

        {/* MAIN GRID */}
        {!selected && (
          <div>
            {/* Cards grid */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              {WORD_CLASSES.map(c => {
                const count = HSK1_WORDS.filter(c.filter).length;
                return (
                  <button key={c.id} onClick={() => setSelected(c.id)}
                    style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 14, padding: "16px 14px", cursor: "pointer", textAlign: "left", transition: "all 0.15s" }}>
                    <div style={{ fontSize: 28, marginBottom: 8 }}>{c.icon}</div>
                    <div style={{ fontSize: 14, fontWeight: 800, color: c.color }}>{c.uz}</div>
                    <div style={{ fontSize: 11, color: T.textMuted, marginTop: 2 }}>{c.zh} · {c.py}</div>
                    <div style={{ marginTop: 8, fontSize: 11, color: T.textMuted, background: T.bg, borderRadius: 6, padding: "3px 8px", display: "inline-block" }}>
                      {count > 0 ? `${count} so’z` : "HSK 2+"}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* DETAIL VIEW */}
        {selected && !wordView && cat && (
          <div>
            {/* Info card */}
            <div style={{ background: T.card, borderRadius: 16, padding: 18, marginBottom: 12, border: `1px solid ${cat.color}44` }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
                <div style={{ width: 52, height: 52, borderRadius: 14, background: `${cat.color}22`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 26 }}>{cat.icon}</div>
                <div>
                  <div style={{ fontSize: 22, fontWeight: 900, color: cat.color }}>{cat.uz}</div>
                  <div style={{ fontSize: 14, color: T.text, fontWeight: 600 }}>{cat.zh} — {cat.py}</div>
                </div>
              </div>
              <div style={{ fontSize: 14, color: T.text, lineHeight: 1.6, marginBottom: cat.formula ? 12 : 0 }}>{cat.desc}</div>
              {cat.formula && (
                <div style={{ background: T.bg, borderRadius: 10, padding: "10px 14px", borderLeft: `3px solid ${cat.color}` }}>
                  <div style={{ fontSize: 11, color: cat.color, fontWeight: 700, marginBottom: 4 }}>Formula:</div>
                  <div style={{ fontSize: 13, color: T.text, fontFamily: "monospace" }}>{cat.formula}</div>
                </div>
              )}
            </div>

            {/* Grammar rules */}
            <div style={{ background: T.card, borderRadius: 14, padding: 16, marginBottom: 12, border: `1px solid ${T.border}` }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: T.gold, marginBottom: 12 }}>📌 Grammatik qoidalar</div>
              {cat.grammar.map((g, i) => (
                <div key={i} style={{ background: T.bg, borderRadius: 12, padding: 14, marginBottom: 10 }}>
                  <div style={{ fontSize: 13, color: cat.color, fontWeight: 600, marginBottom: 8 }}>→ {g.uz}</div>
                  <div style={{ fontSize: 16, color: T.text, fontWeight: 700 }}>{g.zh}</div>
                  <div style={{ fontSize: 12, color: T.blue, marginTop: 4 }}>{g.py}</div>
                  <div style={{ fontSize: 13, color: T.textMuted, marginTop: 4, fontStyle: "italic" }}>{g.tr}</div>
                </div>
              ))}
            </div>

            {/* HSK examples preview */}
            {cat.hsExamples.length > 0 && (
              <div style={{ background: T.card, borderRadius: 14, padding: 16, marginBottom: 12, border: `1px solid ${T.border}` }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: T.gold, marginBottom: 10 }}>🔤 HSK 1 misollar</div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  {cat.hsExamples.map((ex, i) => {
                    const word = HSK1_WORDS.find(w => w.hanzi === ex);
                    return (
                      <div key={i} style={{ background: `${cat.color}15`, border: `1px solid ${cat.color}44`, borderRadius: 10, padding: "6px 14px", textAlign: "center" }}>
                        <div style={{ fontSize: 20, fontWeight: 900, color: T.text }}>{ex}</div>
                        {word && <div style={{ fontSize: 11, color: T.textMuted, marginTop: 2 }}>{word.uzbek}</div>}
                      </div>
                    );
                  })}
                </div>
                {words.length > 0 && (
                  <button onClick={() => setWordView(true)}
                    style={{ marginTop: 14, width: "100%", background: `${cat.color}22`, border: `1px solid ${cat.color}44`, borderRadius: 10, padding: "10px 0", color: cat.color, fontWeight: 700, fontSize: 13, cursor: "pointer" }}>
                    📝 Barcha {words.length} ta so'zni ko'rish →
                  </button>
                )}
              </div>
            )}

            {words.length === 0 && (
              <div style={{ background: T.card, borderRadius: 14, padding: 20, textAlign: "center", border: `1px solid ${T.border}` }}>
                <div style={{ fontSize: 32, marginBottom: 8 }}>📚</div>
                <div style={{ fontSize: 14, color: T.textMuted }}>Bu turkum so’zlari HSK 2+ da o’rganiladi</div>
              </div>
            )}
          </div>
        )}

        {/* WORD LIST VIEW */}
        {selected && wordView && (
          <div>
            {words.length === 0
              ? <EmptyState icon="📦" text="Bu turkumda so'z yo'q hali" />
              : words.map(w => <WordCard key={w.id} word={w} />)
            }
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================================
// GAMES SCREEN
// ============================================================
function GamesScreen({ onXP }) {
  const [game, setGame] = useState(null);
  const [lessonFilter, setLessonFilter] = useState(0); // 0=hammasi

  const filtered = lessonFilter === 0 ? HSK1_WORDS : HSK1_WORDS.filter(w=>w.lesson===lessonFilter);

  if (HSK1_WORDS.length < 4) return (
    <div style={{ height: "100vh", display: "flex", flexDirection: "column" }}>
      <div style={{ background: "linear-gradient(160deg, #1a1a3e 0%, #0a0a1a 100%)", padding: "52px 16px 16px" }}>
        <div style={{ fontSize: 20, fontWeight: 900, color: T.text }}>🎮 O’yinlar</div>
      </div>
      <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <EmptyState icon="🎮" text="O'yinlar so'zlar kiritilganidan keyin ishga tushadi." />
      </div>
    </div>
  );

  if (game === "match4") return <Match4Game words={filtered} onBack={() => setGame(null)} onXP={onXP} />;
  if (game === "flashcard") return <FlashcardGame words={filtered} onBack={() => setGame(null)} />;
  if (game === "test") return <TestGame words={filtered} onBack={() => setGame(null)} onXP={onXP} />;
  if (game === "mixed") return <MixedGame onBack={() => setGame(null)} onXP={onXP} />;

  const LESSON_OPTS = [0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15];

  return (
    <div style={{ height: "100vh", display: "flex", flexDirection: "column" }}>
      <div style={{ background: "linear-gradient(160deg, #1a1a3e 0%, #0a0a1a 100%)", padding: "52px 16px 16px", flexShrink: 0 }}>
        <div style={{ fontSize: 20, fontWeight: 900, color: T.text }}>🎮 O’yinlar</div>
        <div style={{ fontSize: 13, color: T.textMuted, marginTop: 4 }}>{HSK1_WORDS.length} ta so'z</div>
      </div>
      <div style={{ flex: 1, overflowY: "auto", padding: "10px 16px 80px" }}>
        {/* Dars filtri */}
        <div style={{ marginBottom: 14 }}>
          <div style={{ fontSize: 12, color: T.textMuted, marginBottom: 8, fontWeight: 600 }}>Dars tanlang:</div>
          <div style={{ display: "flex", gap: 6, overflowX: "auto", paddingBottom: 4 }}>
            {LESSON_OPTS.map(l => (
              <button key={l} onClick={() => setLessonFilter(l)}
                style={{ minWidth: l===0?70:56, padding: "8px 10px", borderRadius: 10, border: `1px solid ${lessonFilter===l?T.red:T.border}`, background: lessonFilter===l?"rgba(230,57,70,0.15)":T.card, color: lessonFilter===l?T.red:T.textMuted, fontSize: 12, fontWeight: lessonFilter===l?700:400, cursor: "pointer", flexShrink: 0 }}>
                {l === 0 ? "🔀 Aralash" : `${l}-dars`}
              </button>
            ))}
          </div>
          <div style={{ fontSize: 11, color: T.textMuted, marginTop: 6 }}>
            {lessonFilter===0 ? `Barcha ${HSK1_WORDS.length} ta so'z` : `${filtered.length} ta so'z (${lessonFilter}-dars)`}
          </div>
        </div>

        {/* Aralash o'yin — alohida ajratilgan */}
        <button onClick={() => setGame("mixed")}
          style={{ width:"100%", background:"linear-gradient(135deg,rgba(244,196,48,0.2),rgba(230,57,70,0.15))", border:`1px solid ${T.gold}`, borderRadius:16, padding:"18px 16px", marginBottom:14, cursor:"pointer", textAlign:"left" }}>
          <div style={{ display:"flex", alignItems:"center", gap:14 }}>
            <div style={{ width:52, height:52, borderRadius:14, background:"rgba(244,196,48,0.2)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:26 }}>🌟</div>
            <div>
              <div style={{ fontSize:17, fontWeight:900, color:T.gold }}>Aralash Mega O’yin</div>
              <div style={{ fontSize:12, color:T.textMuted, marginTop:2 }}>Barcha darslardan • Flashcard + Test + Match</div>
              <div style={{ fontSize:11, color:T.gold, marginTop:4 }}>🏆 +50 XP mukofot</div>
            </div>
          </div>
        </button>

        {/* Oddiy o'yinlar */}
        {[
          { id:"match4", icon:"🎯", label:"4 Variant", desc:"Hanzi ko'rib to'g'ri tarjimani top", color:T.red, xp:"+10 XP" },
          { id:"flashcard", icon:"🃏", label:"Flashcard", desc:"So'zlarni yodla — tap qilib aylantir", color:"#7c3aed", xp:"" },
          { id:"test", icon:"📝", label:"Test (3 rejim)", desc:"Hanzi↔O'zbek↔Pinyin", color:T.blue, xp:"+15 XP" },
        ].map(g => (
          <button key={g.id} onClick={() => setGame(g.id)}
            style={{ width:"100%", background:T.card, border:`1px solid ${T.border}`, borderRadius:16, padding:"18px 16px", marginBottom:10, display:"flex", alignItems:"center", gap:14, cursor:"pointer", textAlign:"left" }}>
            <div style={{ width:52, height:52, borderRadius:14, background:`${g.color}22`, border:`1px solid ${g.color}44`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:24 }}>{g.icon}</div>
            <div style={{ flex:1 }}>
              <div style={{ fontSize:16, fontWeight:800, color:T.text }}>{g.label}</div>
              <div style={{ fontSize:12, color:T.textMuted, marginTop:2 }}>{g.desc}</div>
            </div>
            {g.xp && <div style={{ fontSize:11, color:T.gold, background:"rgba(244,196,48,0.1)", borderRadius:8, padding:"4px 8px", fontWeight:700 }}>{g.xp}</div>}
          </button>
        ))}
      </div>
    </div>
  );
}

// ============================================================
// MIXED MEGA GAME
// ============================================================
function MixedGame({ onBack, onXP }) {
  const ROUNDS = 15;
  const words = useMemo(() => [...HSK1_WORDS].sort(()=>Math.random()-0.5).slice(0, ROUNDS), []);
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [answered, setAnswered] = useState(null);
  const [flipped, setFlipped] = useState(false);
  const [flashDone, setFlashDone] = useState(false);
  const [finished, setFinished] = useState(false);
  const [phase, setPhase] = useState("flash"); // flash → match → done

  const w = words[idx % words.length];

  // Phase 1: Flashcard (birinchi 5 ta)
  const flashWords = words.slice(0,5);
  const matchWords = words.slice(5, ROUNDS);

  const matchOptions = useMemo(() => {
    if (!w || phase!=="match") return [];
    const wrong = HSK1_WORDS.filter(x=>x.id!==w.id).sort(()=>Math.random()-0.5).slice(0,3).map(x=>x.uzbek);
    return [...wrong, w.uzbek].sort(()=>Math.random()-0.5);
  }, [idx, phase]);

  const handleMatch = (opt) => {
    if (answered!==null) return;
    setAnswered(opt);
    if (opt===w.uzbek) setScore(s=>s+1);
    setTimeout(()=>{
      const nextIdx = idx+1;
      if (nextIdx >= matchWords.length + flashWords.length) { setFinished(true); onXP && onXP(50); }
      else { setIdx(nextIdx); setAnswered(null); setFlipped(false); }
    }, 700);
  };

  if (finished) return (
    <div style={{ height:"100vh", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:24, textAlign:"center", background:T.bg }}>
      <div style={{ fontSize:64, marginBottom:16 }}>{score>=ROUNDS*0.7?"🏆":score>=ROUNDS*0.5?"⭐":"📚"}</div>
      <div style={{ fontSize:36, fontWeight:900, color:T.gold }}>{score}/{ROUNDS}</div>
      <div style={{ fontSize:16, color:T.textMuted, marginTop:8 }}>+50 XP qo’shildi!</div>
      <div style={{ marginTop:32, display:"flex", gap:12 }}>
        <button onClick={onBack} style={{ background:T.gradient, border:"none", borderRadius:14, padding:"14px 28px", color:"#fff", fontWeight:700, cursor:"pointer" }}>Chiqish</button>
      </div>
    </div>
  );

  // Flash phase
  if (!flashDone && idx < flashWords.length) {
    const fw = flashWords[idx];
    return (
      <div style={{ height:"100vh", display:"flex", flexDirection:"column", background:T.bg }}>
        <div style={{ background:T.gradient, padding:"52px 16px 16px", display:"flex", alignItems:"center", gap:12 }}>
          <button onClick={onBack} style={{ background:"rgba(0,0,0,0.2)", border:"none", borderRadius:10, width:36, height:36, color:"#fff", fontSize:20, cursor:"pointer" }}>‹</button>
          <div style={{ flex:1, fontSize:14, color:"rgba(255,255,255,0.8)" }}>🌟 Mega O'yin — Yodlash ({idx+1}/5)</div>
        </div>
        <div style={{ flex:1, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:24 }}>
          <div onClick={()=>setFlipped(f=>!f)}
            style={{ width:"100%", background:flipped?"linear-gradient(135deg,rgba(244,196,48,0.15),rgba(230,57,70,0.1))":T.card, border:`1px solid ${flipped?T.gold:T.border}`, borderRadius:24, padding:40, textAlign:"center", cursor:"pointer", minHeight:220, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", transition:"all 0.3s" }}>
            {!flipped ? (
              <>
                <div style={{ fontSize:72, fontWeight:900, color:T.text }}>{fw.hanzi}</div>
                <div style={{ fontSize:20, color:T.textMuted, marginTop:8 }}>{fw.pinyin}</div>
                <div style={{ fontSize:12, color:T.textMuted, marginTop:20 }}>👆 Tap — tarjimani ko’r</div>
              </>
            ) : (
              <>
                <div style={{ fontSize:28, fontWeight:900, color:T.gold, marginBottom:8 }}>{fw.uzbek}</div>
                <div style={{ fontSize:15, color:T.text }}>{fw.s1zh}</div>
                <div style={{ fontSize:13, color:T.textMuted, marginTop:4 }}>{fw.s1uz}</div>
              </>
            )}
          </div>
          <div style={{ display:"flex", gap:12, marginTop:28 }}>
            <button onClick={()=>{setIdx(i=>Math.max(0,i-1));setFlipped(false);}}
              style={{ background:T.card, border:`1px solid ${T.border}`, borderRadius:14, padding:"14px 28px", color:T.text, fontSize:20, cursor:"pointer" }}>‹</button>
            <button onClick={()=>{
              const next=idx+1;
              if(next>=flashWords.length){setFlashDone(true);setIdx(0);}
              else{setIdx(next);setFlipped(false);}
            }}
              style={{ background:T.gradient, border:"none", borderRadius:14, padding:"14px 28px", color:"#fff", fontSize:15, fontWeight:700, cursor:"pointer" }}>
              {idx+1>=flashWords.length?"Test boshlash ›":"Keyingi ›"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Match phase
  const matchIdx = flashDone ? idx : idx - flashWords.length;
  const mw = matchWords[matchIdx % matchWords.length];

  return (
    <div style={{ height:"100vh", display:"flex", flexDirection:"column", background:T.bg }}>
      <div style={{ background:T.gradient, padding:"52px 16px 16px", display:"flex", alignItems:"center", gap:12 }}>
        <button onClick={onBack} style={{ background:"rgba(0,0,0,0.2)", border:"none", borderRadius:10, width:36, height:36, color:"#fff", fontSize:20, cursor:"pointer" }}>‹</button>
        <div style={{ flex:1 }}>
          <div style={{ fontSize:13, color:"rgba(255,255,255,0.8)", marginBottom:4 }}>🌟 Mega O'yin — Test ({matchIdx+1}/{matchWords.length}) · ✓{score}</div>
          <div style={{ height:4, background:"rgba(0,0,0,0.2)", borderRadius:2 }}>
            <div style={{ height:"100%", width:`${((matchIdx+1)/matchWords.length)*100}%`, background:T.gold, borderRadius:2, transition:"width 0.3s" }} />
          </div>
        </div>
      </div>
      <div style={{ flex:1, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:24 }}>
        <div style={{ fontSize:76, fontWeight:900, color:T.text, marginBottom:6 }}>{mw?.hanzi}</div>
        <div style={{ fontSize:18, color:T.textMuted, marginBottom:36 }}>{mw?.pinyin}</div>
        <div style={{ width:"100%", display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
          {matchOptions.map((opt,i)=>{
            let bg=T.card, border=T.border, color=T.text;
            if(answered!==null){
              if(opt===mw?.uzbek){bg="rgba(86,207,114,0.2)";border=T.green;color=T.green;}
              else if(opt===answered){bg="rgba(230,57,70,0.2)";border=T.red;color=T.red;}
            }
            return (
              <button key={i} onClick={()=>handleMatch(opt)}
                style={{ background:bg, border:`2px solid ${border}`, borderRadius:14, padding:"18px 10px", color, fontSize:14, fontWeight:700, cursor:"pointer", transition:"all 0.2s" }}>
                {opt}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ============================================================
// MATCH4 GAME
// ============================================================
function Match4Game({ words: W = HSK1_WORDS, onBack, onXP }) {
  const TOTAL = Math.min(10, W.length);
  const shuffled = useMemo(() => [...W].sort(() => Math.random() - 0.5).slice(0, TOTAL), []);
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [answered, setAnswered] = useState(null);
  const [finished, setFinished] = useState(false);

  const current = shuffled[idx];
  const options = useMemo(() => {
    if (!current) return [];
    const wrong = HSK1_WORDS.filter(w => w.id !== current.id).sort(() => Math.random() - 0.5).slice(0, 3).map(w => w.uzbek);
    return [...wrong, current.uzbek].sort(() => Math.random() - 0.5);
  }, [idx, shuffled]);

  const handleAnswer = (opt) => {
    if (answered !== null) return;
    setAnswered(opt);
    if (opt === current.uzbek) setScore(s => s + 1);
    setTimeout(() => {
      if (idx + 1 >= TOTAL) { setFinished(true); onXP && onXP(10); }
      else { setIdx(i => i + 1); setAnswered(null); }
    }, 800);
  };

  if (finished) return <ResultScreen score={score} total={TOTAL} onBack={onBack} />;

  return (
    <div style={{ height: "100vh", display: "flex", flexDirection: "column" }}>
      <GameHeader title="4 Variant" score={score} idx={idx} total={TOTAL} onBack={onBack} />
      <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 24 }}>
        <div style={{ fontSize: 80, fontWeight: 900, color: T.text, marginBottom: 8 }}>{current.hanzi}</div>
        <div style={{ fontSize: 18, color: T.textMuted, marginBottom: 40 }}>{current.pinyin}</div>
        <div style={{ width: "100%", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          {options.map((opt, i) => {
            let bg = T.card, border = T.border, color = T.text;
            if (answered !== null) {
              if (opt === current.uzbek) { bg = "rgba(86,207,114,0.2)"; border = T.green; color = T.green; }
              else if (opt === answered && opt !== current.uzbek) { bg = "rgba(230,57,70,0.2)"; border = T.red; color = T.red; }
            }
            return (
              <button key={i} onClick={() => handleAnswer(opt)}
                style={{ background: bg, border: `2px solid ${border}`, borderRadius: 14, padding: "18px 12px", color, fontSize: 14, fontWeight: 700, cursor: "pointer", transition: "all 0.2s" }}>
                {opt}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ============================================================
// FLASHCARD
// ============================================================
function FlashcardGame({ words: W = HSK1_WORDS, onBack }) {
  const words = useMemo(() => [...W].sort(() => Math.random() - 0.5), []);
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const w = words[idx % words.length];
  const speak = () => { if ("speechSynthesis" in window) { const u = new SpeechSynthesisUtterance(w.hanzi); u.lang = "zh-CN"; u.rate = 0.85; speechSynthesis.speak(u); } };

  return (
    <div style={{ height: "100vh", display: "flex", flexDirection: "column" }}>
      <div style={{ background: T.gradient, padding: "52px 16px 16px", display: "flex", alignItems: "center", gap: 12, flexShrink: 0 }}>
        <button onClick={onBack} style={{ background: "rgba(0,0,0,0.2)", border: "none", borderRadius: 10, width: 36, height: 36, color: "#fff", fontSize: 20, cursor: "pointer" }}>‹</button>
        <div style={{ fontSize: 16, fontWeight: 700, color: "#fff" }}>Flashcard · {idx + 1}/{words.length}</div>
        <button onClick={speak} style={{ marginLeft:"auto", background:"rgba(255,255,255,0.15)", border:"none", borderRadius:8, padding:"6px 12px", color:"#fff", cursor:"pointer", fontSize:14 }}>🔊</button>
      </div>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 24 }}>
        <div onClick={() => setFlipped(f => !f)}
          style={{ width: "100%", background: flipped ? "linear-gradient(135deg, rgba(244,196,48,0.15), rgba(230,57,70,0.1))" : T.card, border: `1px solid ${flipped ? T.gold : T.border}`, borderRadius: 24, padding: 40, textAlign: "center", cursor: "pointer", minHeight: 220, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", transition: "all 0.3s" }}>
          {!flipped ? (
            <>
              <div style={{ fontSize: 72, fontWeight: 900, color: T.text }}>{w.hanzi}</div>
              <div style={{ fontSize: 20, color: T.textMuted, marginTop: 8 }}>{w.pinyin}</div>
              <div style={{ fontSize: 12, color: T.textMuted, marginTop: 20 }}>👆 Tap qiling</div>
            </>
          ) : (
            <>
              <div style={{ fontSize: 28, fontWeight: 900, color: T.gold, marginBottom: 12 }}>{w.uzbek}</div>
              <div style={{ fontSize: 15, color: T.text }}>{w.s1zh}</div>
              <div style={{ fontSize: 13, color: T.textMuted, marginTop: 4 }}>{w.s1uz}</div>
            </>
          )}
        </div>
        <div style={{ display: "flex", gap: 16, marginTop: 32 }}>
          <button onClick={() => { setIdx(i => Math.max(0, i - 1)); setFlipped(false); }}
            style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 14, padding: "14px 32px", color: T.text, fontSize: 22, cursor: "pointer" }}>‹</button>
          <button onClick={() => { setIdx(i => (i + 1) % words.length); setFlipped(false); }}
            style={{ background: T.gradient, border: "none", borderRadius: 14, padding: "14px 32px", color: "#fff", fontSize: 22, cursor: "pointer" }}>›</button>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// TEST GAME
// ============================================================
function TestGame({ words: W = HSK1_WORDS, onBack, onXP }) {
  const [mode, setMode] = useState(null);
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [answered, setAnswered] = useState(null);
  const [finished, setFinished] = useState(false);
  const TOTAL = Math.min(10, W.length);

  const questions = useMemo(() => {
    if (!mode) return [];
    return [...W].sort(() => Math.random() - 0.5).slice(0, TOTAL).map(w => {
      const wrong = HSK1_WORDS.filter(x => x.id !== w.id).sort(() => Math.random() - 0.5).slice(0, 3);
      if (mode === "hz2uz") return { q: w.hanzi, correctAns: w.uzbek, opts: [w.uzbek, ...wrong.map(x => x.uzbek)].sort(() => Math.random() - 0.5) };
      if (mode === "uz2hz") return { q: w.uzbek, correctAns: w.hanzi, opts: [w.hanzi, ...wrong.map(x => x.hanzi)].sort(() => Math.random() - 0.5) };
      return { q: w.pinyin, correctAns: w.hanzi, opts: [w.hanzi, ...wrong.map(x => x.hanzi)].sort(() => Math.random() - 0.5) };
    });
  }, [mode, W]);

  if (!mode) return (
    <div style={{ height: "100vh", display: "flex", flexDirection: "column" }}>
      <div style={{ background: T.gradient, padding: "52px 16px 16px", display: "flex", alignItems: "center", gap: 12 }}>
        <button onClick={onBack} style={{ background: "rgba(0,0,0,0.2)", border: "none", borderRadius: 10, width: 36, height: 36, color: "#fff", fontSize: 20, cursor: "pointer" }}>‹</button>
        <div style={{ fontSize: 16, fontWeight: 700, color: "#fff" }}>Test rejimi</div>
      </div>
      <div style={{ flex: 1, padding: 24, display: "flex", flexDirection: "column", gap: 14 }}>
        {[["hz2uz","🀄 → O'zbek","Hanzi ko'rib o'zbekcha top"],["uz2hz","O'zbek → 🀄","O'zbekcha ko'rib hanzi top"],["py2hz","Pinyin → 🀄","Pinyin ko'rib hanzi top"]].map(([id,title,desc]) => (
          <button key={id} onClick={() => setMode(id)}
            style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 16, padding: "20px 18px", cursor: "pointer", textAlign: "left" }}>
            <div style={{ fontSize: 20, fontWeight: 800, color: T.text, marginBottom: 6 }}>{title}</div>
            <div style={{ fontSize: 13, color: T.textMuted }}>{desc}</div>
          </button>
        ))}
      </div>
    </div>
  );

  if (finished) return <ResultScreen score={score} total={TOTAL} onBack={() => { setMode(null); setIdx(0); setScore(0); setAnswered(null); setFinished(false); }} onExit={onBack} />;

  const cur = questions[idx];
  const handleAns = (opt) => {
    if (answered !== null) return;
    setAnswered(opt);
    if (opt === cur.correctAns) setScore(s => s + 1);
    setTimeout(() => {
      if (idx + 1 >= TOTAL) { setFinished(true); onXP && onXP(15); }
      else { setIdx(i => i + 1); setAnswered(null); }
    }, 700);
  };

  return (
    <div style={{ height: "100vh", display: "flex", flexDirection: "column" }}>
      <GameHeader title="Test" score={score} idx={idx} total={TOTAL} onBack={onBack} />
      <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 24 }}>
        <div style={{ fontSize: cur.q.length <= 4 ? 64 : 24, fontWeight: 900, color: T.text, marginBottom: 32, textAlign: "center" }}>{cur.q}</div>
        <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: 10 }}>
          {cur.opts.map((opt, i) => {
            let bg = T.card, border = T.border, color = T.text;
            if (answered !== null) {
              if (opt === cur.correctAns) { bg = "rgba(86,207,114,0.2)"; border = T.green; color = T.green; }
              else if (opt === answered && opt !== cur.correctAns) { bg = "rgba(230,57,70,0.2)"; border = T.red; color = T.red; }
            }
            return (
              <button key={i} onClick={() => handleAns(opt)}
                style={{ background: bg, border: `2px solid ${border}`, borderRadius: 14, padding: "16px 18px", color, fontSize: 16, fontWeight: 700, cursor: "pointer", textAlign: "left", transition: "all 0.2s" }}>
                {opt}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ============================================================
// SHARED GAME COMPONENTS
// ============================================================
function GameHeader({ title, score, idx, total, onBack }) {
  return (
    <div style={{ background: T.gradient, padding: "52px 16px 16px", display: "flex", alignItems: "center", gap: 12, flexShrink: 0 }}>
      <button onClick={onBack} style={{ background: "rgba(0,0,0,0.2)", border: "none", borderRadius: 10, width: 36, height: 36, color: "#fff", fontSize: 20, cursor: "pointer" }}>‹</button>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 14, color: "rgba(255,255,255,0.8)", marginBottom: 6 }}>{title} · {idx + 1}/{total}</div>
        <div style={{ height: 4, background: "rgba(0,0,0,0.2)", borderRadius: 2 }}>
          <div style={{ height: "100%", width: `${((idx + 1) / total) * 100}%`, background: T.gold, borderRadius: 2, transition: "width 0.3s" }} />
        </div>
      </div>
      <div style={{ color: T.gold, fontWeight: 900, fontSize: 20 }}>{score}</div>
    </div>
  );
}

function ResultScreen({ score, total, onBack, onExit }) {
  const pct = Math.round((score / total) * 100);
  return (
    <div style={{ height: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 24, textAlign: "center", background: T.bg }}>
      <div style={{ fontSize: 64, marginBottom: 16 }}>{pct >= 80 ? "🏆" : pct >= 50 ? "⭐" : "📚"}</div>
      <div style={{ fontSize: 48, fontWeight: 900, color: T.gold }}>{score}/{total}</div>
      <div style={{ fontSize: 18, color: T.textMuted, marginTop: 8, marginBottom: 32 }}>
        {pct >= 80 ? "A'lo natija! 🎉" : pct >= 50 ? "Yaxshi! Davom eting!" : "Ko'proq mashq qiling!"}
      </div>
      <div style={{ display: "flex", gap: 12 }}>
        {onExit && <button onClick={onBack} style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 14, padding: "14px 24px", color: T.text, fontSize: 14, cursor: "pointer", fontWeight: 700 }}>🔄 Qayta</button>}
        <button onClick={onExit || onBack} style={{ background: T.gradient, border: "none", borderRadius: 14, padding: "14px 24px", color: "#fff", fontSize: 14, cursor: "pointer", fontWeight: 700 }}>✓ Chiqish</button>
      </div>
    </div>
  );
}

// ============================================================
// WORD CARD
// ============================================================
function WordCard({ word: w }) {
  const [open, setOpen] = useState(false);
  const speak = () => { if ("speechSynthesis" in window) { const u = new SpeechSynthesisUtterance(w.hanzi); u.lang = "zh-CN"; u.rate = 0.85; speechSynthesis.speak(u); } };
  const GRAM_POS = ["yuklama","modal","ravish","predlog","bog'l","qo'shim","olmosh","son","ölçü"];
  const isGram = GRAM_POS.some(p => w.pos && w.pos.includes(p));

  return (
    <div style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 14, padding: 16, marginBottom: 10 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14, cursor: "pointer" }} onClick={() => setOpen(o => !o)}>
        <div style={{ fontSize: 44, fontWeight: 900, color: T.text, minWidth: 60, textAlign: "center" }}>{w.hanzi}</div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 14, color: T.textMuted }}>{w.pinyin}</div>
          <div style={{ fontSize: 16, fontWeight: 700, color: T.text, marginTop: 2 }}>{w.uzbek}</div>
          <div style={{ display: "flex", gap: 6, marginTop: 4, flexWrap: "wrap" }}>
            {w.pos && <div style={{ fontSize: 11, color: T.red, background: "rgba(230,57,70,0.1)", borderRadius: 6, padding: "2px 7px" }}>{w.pos}</div>}
            {isGram && <div style={{ fontSize: 11, color: T.gold, background: "rgba(244,196,48,0.15)", borderRadius: 6, padding: "2px 7px", fontWeight: 700 }}>文 Grammatik</div>}
          </div>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <button onClick={e => { e.stopPropagation(); speak(); }}
            style={{ background: "rgba(79,195,247,0.15)", border: "none", borderRadius: 8, width: 32, height: 32, cursor: "pointer", fontSize: 14 }}>🔊</button>
          <span style={{ color: T.textMuted, fontSize: 18 }}>{open ? "∧" : "∨"}</span>
        </div>
      </div>
      {open && (
        <div style={{ marginTop: 12, paddingTop: 12, borderTop: `1px solid ${T.border}` }}>
          {[{zh:w.s1zh,py:w.s1py,uz:w.s1uz},{zh:w.s2zh,py:w.s2py,uz:w.s2uz}].filter(s => s.zh).map((s, i) => (
            <div key={i} style={{ marginBottom: 10 }}>
              <div style={{ display: "flex", gap: 8 }}>
                <span style={{ fontSize: 11, color: i === 0 ? T.red : T.gold, fontWeight: 700, marginTop: 2, minWidth: 14 }}>{i+1}.</span>
                <div>
                  <div style={{ fontSize: 15, color: T.text, fontWeight: 600 }}>{s.zh}</div>
                  {s.py && <div style={{ fontSize: 12, color: T.textMuted, marginTop: 2 }}>{s.py}</div>}
                  <div style={{ fontSize: 13, color: T.textMuted, marginTop: 3, fontStyle: "italic" }}>{s.uz}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ============================================================
// WORD DETAIL
// ============================================================
function WordDetail({ word: w, onBack }) {
  const speak = () => { if ("speechSynthesis" in window) { const u = new SpeechSynthesisUtterance(w.hanzi); u.lang = "zh-CN"; u.rate = 0.85; speechSynthesis.speak(u); } };
  return (
    <div style={{ flex: 1, overflowY: "auto", padding: "16px 16px 80px" }}>
      <button onClick={onBack} style={{ background: "none", border: "none", color: T.textMuted, fontSize: 14, cursor: "pointer", marginBottom: 16 }}>‹ Orqaga</button>
      <div style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 20, padding: 24, marginBottom: 14, textAlign: "center" }}>
        <div style={{ fontSize: 80, fontWeight: 900, color: T.text }}>{w.hanzi}</div>
        <div style={{ fontSize: 22, color: T.textMuted, marginTop: 4 }}>{w.pinyin}</div>
        <div style={{ fontSize: 22, fontWeight: 800, color: T.gold, marginTop: 8 }}>{w.uzbek}</div>
        {w.pos && <div style={{ fontSize: 12, color: T.red, marginTop: 6 }}>{w.pos}</div>}
        <button onClick={speak} style={{ marginTop: 16, background: "rgba(79,195,247,0.15)", border: "1px solid rgba(79,195,247,0.3)", borderRadius: 10, padding: "8px 20px", color: T.blue, cursor: "pointer", fontSize: 14 }}>🔊 Eshitish</button>
      </div>
      {[{zh:w.s1zh,py:w.s1py,uz:w.s1uz},{zh:w.s2zh,py:w.s2py,uz:w.s2uz}].filter(s => s.zh).map((s, i) => (
        <div key={i} style={{ background: T.card, border: `1px solid ${i===0?"rgba(230,57,70,0.3)":"rgba(244,196,48,0.3)"}`, borderRadius: 14, padding: 16, marginBottom: 10 }}>
          <div style={{ fontSize: 11, color: i===0?T.red:T.gold, fontWeight: 700, marginBottom: 6 }}>Misol {i+1}</div>
          <div style={{ fontSize: 18, color: T.text, fontWeight: 600 }}>{s.zh}</div>
          {s.py && <div style={{ fontSize: 13, color: T.textMuted, marginTop: 4 }}>{s.py}</div>}
          <div style={{ fontSize: 14, color: T.textMuted, marginTop: 4, fontStyle: "italic" }}>{s.uz}</div>
        </div>
      ))}
    </div>
  );
}

// ============================================================
// GRAMMAR CARD
// ============================================================
function GrammarCard({ grammar: g }) {
  const [open, setOpen] = useState(false);
  const speak = (text) => {
    if ("speechSynthesis" in window) {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = "zh-CN"; u.rate = 0.8;
      speechSynthesis.speak(u);
    }
  };
  return (
    <div style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 14, padding: 16, marginBottom: 12 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", cursor: "pointer" }} onClick={() => setOpen(o => !o)}>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 15, fontWeight: 800, color: T.gold }}>{g.title}</div>
          <div style={{ fontSize: 12, color: T.red, marginTop: 3, fontFamily: "monospace" }}>{g.rule}</div>
        </div>
        <span style={{ color: T.textMuted, fontSize: 18, marginLeft: 12 }}>{open ? "∧" : "∨"}</span>
      </div>
      {open && (
        <div style={{ marginTop: 12, paddingTop: 12, borderTop: `1px solid ${T.border}` }}>
          <div style={{ fontSize: 13, color: T.text, lineHeight: 1.7, marginBottom: 14, whiteSpace: "pre-line" }}>{g.explanation}</div>
          {g.examples.map((ex, i) => (
            <div key={i} style={{ background: T.bg, borderRadius: 10, padding: 12, marginBottom: 8, display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 15, color: T.text, fontWeight: 600 }}>{ex.zh}</div>
                {ex.py && <div style={{ fontSize: 12, color: T.blue, marginTop: 3 }}>{ex.py}</div>}
                <div style={{ fontSize: 13, color: T.gold, marginTop: 3 }}>{ex.uz}</div>
              </div>
              <button
                onClick={e => { e.stopPropagation(); speak(ex.zh); }}
                style={{ background: "rgba(79,195,247,0.15)", border: "1px solid rgba(79,195,247,0.3)", borderRadius: 8, width: 34, height: 34, cursor: "pointer", marginLeft: 10, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>
                🔊
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ============================================================
// GRAMMAR EXERCISES COMPONENT
// ============================================================
function GrammarExercises({ lessonId }) {
  const exData = GRAMMAR_EXERCISES[lessonId];
  const [mode, setMode] = useState("choose");
  const [idx, setIdx] = useState(0);
  const [sel, setSel] = useState(null);
  const [score, setScore] = useState(0);
  const [total, setTotal] = useState(0);
  const [matchSel, setMatchSel] = useState(null);
  const [matched, setMatched] = useState([]);
  const [orderSel, setOrderSel] = useState([]);
  if (!exData) return <EmptyState icon="✏️" text="Tez kunda qo'shiladi" />;
  const items = exData[mode] || [];
  const item = items[idx % Math.max(items.length, 1)];
  const next = () => { setIdx(i=>(i+1)%items.length); setSel(null); setOrderSel([]); };
  const handleQ = (i) => { if (sel !== null) return; setSel(i); setTotal(t=>t+1); if (i === item.ans) setScore(s=>s+1); setTimeout(next, 1100); };
  const leftItems = exData.match?.slice(0,6) || [];
  const rightItems = useMemo(() => [...(exData.match?.slice(0,6)||[])].sort(()=>Math.random()-0.5), [lessonId]);
  const handleMatchL = (i) => { if (matched.some(m=>m.l===i)) return; setMatchSel(s => s?.type==="l" && s.i===i ? null : { type:"l", i }); };
  const handleMatchR = (i) => { if (matched.some(m=>m.r===i)) return; if (!matchSel || matchSel.type!=="l") { setMatchSel({ type:"r", i }); return; } if (leftItems[matchSel.i]?.zh === rightItems[i]?.zh) { setMatched(m=>[...m,{ l:matchSel.i, r:i }]); setScore(s=>s+1); setTotal(t=>t+1); } setMatchSel(null); };
  const orderCorrect = item?.correct && orderSel.join("") === item.correct.replace(/[。！？，]/g,"");
  const modeColors = { choose:T.blue, fill:T.gold, match:T.green, error:T.red, order:"#a29bfe" };
  const mc = modeColors[mode] || T.blue;
  const btnStyle = (i) => { let bg=T.bg, border=T.border, color=T.text; if (sel!==null){if(i===item.ans){bg="rgba(86,207,114,0.2)";border=T.green;color=T.green;}else if(i===sel){bg="rgba(230,57,70,0.2)";border=T.red;color=T.red;}} return { width:"100%", background:bg, border:`2px solid ${border}`, borderRadius:10, padding:"12px 14px", color, fontSize:14, fontWeight:600, cursor:"pointer", marginBottom:8, textAlign:"left", transition:"all 0.2s" }; };
  return (
    <div>
      {total > 0 && mode!=="match" && <div style={{ display:"flex", justifyContent:"space-between", marginBottom:10 }}><span style={{ fontSize:12, color:T.textMuted }}>{idx+1}/{items.length}</span><span style={{ fontSize:13, fontWeight:700, color:T.gold }}>✓ {score}/{total}</span></div>}
      <div style={{ display:"flex", gap:6, marginBottom:14, overflowX:"auto", paddingBottom:4 }}>
        {[["choose","❓ Savol"],["fill","✏️ To'ldirish"],["match","🔗 Juftlashtir"],["error","🔍 Xatoni top"],["order","🔀 Tartibla"]].map(([id,label])=>(
          <button key={id} onClick={()=>{setMode(id);setIdx(0);setSel(null);setMatchSel(null);setMatched([]);setOrderSel([]);}}
            style={{ padding:"8px 12px", borderRadius:10, border:`1px solid ${mode===id?modeColors[id]:T.border}`, background:mode===id?`${modeColors[id]}20`:T.card, color:mode===id?modeColors[id]:T.textMuted, fontSize:11, fontWeight:mode===id?700:400, cursor:"pointer", whiteSpace:"nowrap", flexShrink:0 }}>
            {label}
          </button>
        ))}
      </div>
      {(mode==="choose"||mode==="fill") && item && (
        <div style={{ background:T.card, borderRadius:14, padding:16, border:`1px solid ${T.border}` }}>
          <div style={{ fontSize:mode==="fill"?20:15, fontWeight:700, color:T.text, marginBottom:16, textAlign:mode==="fill"?"center":"left" }}>{item.q}</div>
          {item.opts.map((opt,i) => <button key={i} onClick={()=>handleQ(i)} style={btnStyle(i)}>{opt}</button>)}
          {sel!==null && <div style={{ background:sel===item.ans?"rgba(86,207,114,0.1)":"rgba(230,57,70,0.1)", border:`1px solid ${sel===item.ans?T.green:T.red}`, borderRadius:10, padding:"10px 14px", fontSize:13, color:sel===item.ans?T.green:T.red }}>💡 {item.exp}</div>}
        </div>
      )}
      {mode==="match" && (
        <div>
          <div style={{ fontSize:12, color:T.textMuted, marginBottom:12 }}>Juftlarni bog'lang · {matched.length}/{leftItems.length}</div>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8 }}>
            <div>{leftItems.map((it,i)=>{const isMat=matched.some(m=>m.l===i);const isSel=matchSel?.type==="l"&&matchSel.i===i;return <button key={i} onClick={()=>handleMatchL(i)} disabled={isMat} style={{ width:"100%", marginBottom:8, padding:"12px 6px", borderRadius:10, border:`2px solid ${isMat?T.green:isSel?T.gold:T.border}`, background:isMat?"rgba(86,207,114,0.15)":isSel?"rgba(244,196,48,0.15)":T.card, color:isMat?T.green:isSel?T.gold:T.text, fontSize:18, fontWeight:900, cursor:isMat?"default":"pointer", textAlign:"center", opacity:isMat?0.6:1 }}>{it.zh}</button>;})}</div>
            <div>{rightItems.map((it,i)=>{const isMat=matched.some(m=>m.r===i);const isSel=matchSel?.type==="r"&&matchSel.i===i;return <button key={i} onClick={()=>handleMatchR(i)} disabled={isMat} style={{ width:"100%", marginBottom:8, padding:"12px 6px", borderRadius:10, border:`2px solid ${isMat?T.green:isSel?T.gold:T.border}`, background:isMat?"rgba(86,207,114,0.15)":isSel?"rgba(244,196,48,0.15)":T.card, color:isMat?T.green:isSel?T.gold:T.textMuted, fontSize:12, fontWeight:600, cursor:isMat?"default":"pointer", textAlign:"center", opacity:isMat?0.6:1 }}>{it.uz}</button>;})}</div>
          </div>
          {matched.length===leftItems.length && <div style={{ textAlign:"center", padding:16, background:"rgba(86,207,114,0.1)", borderRadius:12, marginTop:8 }}><div style={{ fontSize:32 }}>🏆</div><div style={{ fontSize:18, fontWeight:900, color:T.green, marginTop:4 }}>Hammasi to’g’ri!</div><button onClick={()=>{setMatched([]);setMatchSel(null);}} style={{ marginTop:10, background:T.gradient, border:"none", borderRadius:10, padding:"10px 24px", color:"#fff", fontWeight:700, cursor:"pointer" }}>🔄 Qayta</button></div>}
        </div>
      )}
      {mode==="error" && item && (
        <div style={{ background:T.card, borderRadius:14, padding:16, border:`1px solid ${T.border}` }}>
          <div style={{ fontSize:13, color:T.red, fontWeight:700, marginBottom:10 }}>🔍 Gapdagi xatoni toping:</div>
          <div style={{ fontSize:20, fontWeight:700, color:T.text, marginBottom:14, background:T.bg, borderRadius:10, padding:"12px 14px" }}>{item.sentence}</div>
          {[item.error, "Xato yo'q", item.correct.slice(0,5), "Hammasi to'g'ri"].map((opt,i)=>{
            const isAns=i===0; let bg=T.bg, border=T.border, color=T.text;
            if(sel!==null){if(isAns){bg="rgba(86,207,114,0.2)";border=T.green;color=T.green;}else if(i===sel){bg="rgba(230,57,70,0.2)";border=T.red;color=T.red;}}
            return <button key={i} onClick={()=>{if(sel!==null)return;setSel(i);setTotal(t=>t+1);if(isAns)setScore(s=>s+1);setTimeout(next,1100);}} style={{ width:"100%", background:bg, border:`2px solid ${border}`, borderRadius:10, padding:"11px 14px", color, fontSize:14, fontWeight:600, cursor:"pointer", marginBottom:8, textAlign:"left", transition:"all 0.2s" }}>{opt}</button>;
          })}
          {sel!==null && <div style={{ background:"rgba(86,207,114,0.1)", borderRadius:10, padding:"10px 14px", fontSize:13, color:T.green }}>✅ To’g’ri: <strong>{item.correct}</strong><br/><span style={{ color:T.textMuted, fontSize:12 }}>💡 {item.exp}</span></div>}
        </div>
      )}
      {mode==="order" && item && (
        <div style={{ background:T.card, borderRadius:14, padding:16, border:`1px solid ${T.border}` }}>
          <div style={{ fontSize:12, color:T.gold, fontWeight:700, marginBottom:8 }}>💡 {item.hint}</div>
          <div style={{ minHeight:52, background:T.bg, borderRadius:10, padding:"10px 12px", marginBottom:12, fontSize:20, fontWeight:700, display:"flex", flexWrap:"wrap", gap:6, alignItems:"center", border:`1px solid ${orderCorrect?T.green:T.border}` }}>
            {orderSel.length===0?<span style={{ color:T.textMuted, fontSize:13 }}>So’zlarni tartibda bosing...</span>:orderSel.map((w,i)=><button key={i} onClick={()=>setOrderSel(s=>s.filter((_,j)=>j!==i))} style={{ background:"rgba(230,57,70,0.15)", border:`1px solid ${T.red}`, borderRadius:8, padding:"4px 12px", color:T.red, fontSize:18, fontWeight:700, cursor:"pointer" }}>{w}</button>)}
            {orderCorrect&&<span style={{ color:T.green }}>✅</span>}
          </div>
          <div style={{ display:"flex", flexWrap:"wrap", gap:8, marginBottom:12 }}>
            {(item.words||[]).map((w,i)=>{const ok=orderSel.filter(x=>x===w).length<(item.words||[]).filter(x=>x===w).length;return <button key={i} onClick={()=>{if(ok)setOrderSel(s=>[...s,w]);}} style={{ padding:"10px 16px", borderRadius:10, border:`1px solid ${T.border}`, background:ok?T.bg:"rgba(0,0,0,0.3)", color:ok?T.text:T.textMuted, fontSize:18, fontWeight:700, cursor:ok?"pointer":"default", opacity:ok?1:0.4 }}>{w}</button>;})}
          </div>
          <div style={{ display:"flex", gap:8 }}>
            <button onClick={()=>setOrderSel([])} style={{ flex:1, background:T.bg, border:`1px solid ${T.border}`, borderRadius:10, padding:"10px 0", color:T.textMuted, fontSize:13, cursor:"pointer" }}>🔄 Tozalash</button>
            {orderCorrect&&<button onClick={()=>{setIdx(i=>(i+1)%items.length);setOrderSel([]);}} style={{ flex:1, background:T.gradient, border:"none", borderRadius:10, padding:"10px 0", color:"#fff", fontWeight:700, cursor:"pointer" }}>Keyingi →</button>}
          </div>
          <div style={{ marginTop:8, fontSize:11, color:T.textMuted, textAlign:"center" }}>{idx+1}/{items.length}</div>
        </div>
      )}
    </div>
  );
}

// ============================================================
// SPEAKING SECTION — Audio tinglash o'yinlari
// ============================================================
function SpeakingSection({ lessonId }) {
  const data = SPEAKING_AUDIO_GAMES[lessonId];
  const [mode, setMode] = useState("listen");
  const [idx, setIdx] = useState(0);
  const [sel, setSel] = useState(null);
  const [score, setScore] = useState(0);
  const [total, setTotal] = useState(0);
  const [playing, setPlaying] = useState(false);
  if (!data) return <ComingSoon label="Audio o'yinlar" />;
  const speak = (text) => { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang="zh-CN"; u.rate=0.75; u.onstart=()=>setPlaying(true); u.onend=()=>setPlaying(false); speechSynthesis.speak(u); };
  const items = data[mode] || [];
  const item = items[idx % Math.max(items.length,1)];
  const handleSel = (i) => { if (sel !== null) return; setSel(i); setTotal(t=>t+1); if (i === item.ans) setScore(s=>s+1); setTimeout(()=>{ setIdx(n=>(n+1)%items.length); setSel(null); }, 1100); };
  const modeColor = { listen:T.blue, whoSays:T.green, complete:T.gold };
  const mc = modeColor[mode] || T.blue;
  const optBtn = (opt,i) => { let bg=T.bg,border=T.border,color=T.text; if(sel!==null){if(i===item.ans){bg="rgba(86,207,114,0.2)";border=T.green;color=T.green;}else if(i===sel){bg="rgba(230,57,70,0.2)";border=T.red;color=T.red;}} return <button key={i} onClick={()=>handleSel(i)} style={{ width:"100%", background:bg, border:`2px solid ${border}`, borderRadius:10, padding:"13px 14px", color, fontSize:14, fontWeight:600, cursor:"pointer", marginBottom:8, textAlign:"left", transition:"all 0.2s" }}>{opt}</button>; };
  return (
    <div>
      <div style={{ background:T.card, borderRadius:12, padding:"10px 14px", marginBottom:14, border:`1px solid ${T.border}`, display:"flex", justifyContent:"space-between" }}>
        <div style={{ fontSize:13, fontWeight:700, color:T.gold }}>{data.title}</div>
        {total>0&&<div style={{ fontSize:13, color:T.textMuted }}>✓ {score}/{total}</div>}
      </div>
      <div style={{ display:"flex", gap:8, marginBottom:14 }}>
        {[["listen","🎧 Eshit & Top"],["whoSays","🗣️ Kim aytdi?"],["complete","✏️ To'ldir"]].map(([id,label])=>(
          <button key={id} onClick={()=>{setMode(id);setIdx(0);setSel(null);}}
            style={{ flex:1, padding:"9px 4px", borderRadius:10, border:`1px solid ${mode===id?modeColor[id]:T.border}`, background:mode===id?`${modeColor[id]}20`:T.card, color:mode===id?modeColor[id]:T.textMuted, fontSize:11, fontWeight:mode===id?700:400, cursor:"pointer" }}>
            {label}
          </button>
        ))}
      </div>
      <div style={{ display:"flex", justifyContent:"space-between", fontSize:11, color:T.textMuted, marginBottom:10 }}>
        <span>{idx+1}/{items.length}</span>
        <div style={{ height:4, width:"60%", background:T.border, borderRadius:2, overflow:"hidden" }}><div style={{ height:"100%", width:`${((idx+1)/items.length)*100}%`, background:mc, borderRadius:2, transition:"width 0.3s" }} /></div>
      </div>
      {mode==="listen" && item && (
        <div style={{ background:T.card, borderRadius:14, padding:16, border:`1px solid ${T.border}` }}>
          <div style={{ fontSize:12, color:T.blue, fontWeight:700, marginBottom:12 }}>🎧 Audio eshiting va ma’nosini toping:</div>
          <div style={{ textAlign:"center", marginBottom:20 }}>
            <button onClick={()=>speak(item.zh)} style={{ width:80, height:80, borderRadius:"50%", background:playing?"rgba(79,195,247,0.3)":T.gradient, border:`3px solid ${playing?T.blue:T.red}`, color:"#fff", fontSize:32, cursor:"pointer", display:"inline-flex", alignItems:"center", justifyContent:"center" }}>{playing?"⏸":"▶️"}</button>
            <div style={{ fontSize:12, color:T.textMuted, marginTop:8 }}>Bosib eshiting</div>
            <div style={{ fontSize:11, color:T.textMuted, marginTop:4, opacity:0.5 }}>{item.py}</div>
          </div>
          {item.opts.map((opt,i)=>optBtn(opt,i))}
          {sel!==null&&<div style={{ background:`${sel===item.ans?T.green:T.red}15`, border:`1px solid ${sel===item.ans?T.green:T.red}`, borderRadius:10, padding:"10px 14px", textAlign:"center" }}><div style={{ fontSize:26, fontWeight:900, color:T.text }}>{item.zh}</div><div style={{ fontSize:13, color:T.gold, marginTop:4 }}>{item.uz}</div></div>}
        </div>
      )}
      {mode==="whoSays" && item && (
        <div style={{ background:T.card, borderRadius:14, padding:16, border:`1px solid ${T.border}` }}>
          <div style={{ fontSize:12, color:T.green, fontWeight:700, marginBottom:10 }}>🗣️ Bu gapni qaysi vaziyatda aytadi?</div>
          <div style={{ background:T.bg, borderRadius:10, padding:14, marginBottom:14, display:"flex", justifyContent:"space-between", alignItems:"center" }}>
            <div style={{ fontSize:18, fontWeight:700, color:T.text, flex:1 }}>{item.zh}</div>
            <button onClick={()=>speak(item.zh)} style={{ background:"none", border:"none", fontSize:22, cursor:"pointer", marginLeft:10 }}>🔊</button>
          </div>
          {item.opts.map((opt,i)=>optBtn(opt,i))}
        </div>
      )}
      {mode==="complete" && item && (
        <div style={{ background:T.card, borderRadius:14, padding:16, border:`1px solid ${T.border}` }}>
          <div style={{ fontSize:12, color:T.gold, fontWeight:700, marginBottom:10 }}>✏️ Dialog bo’shlig’ini to’ldiring:</div>
          <div style={{ background:T.bg, borderRadius:10, padding:14, marginBottom:14, fontSize:15, color:T.text, lineHeight:2, fontWeight:600, whiteSpace:"pre-line" }}>{item.ctx}</div>
          {item.opts.map((opt,i)=>optBtn(opt,i))}
          {sel!==null&&<div style={{ background:"rgba(86,207,114,0.1)", borderRadius:10, padding:"8px 14px", fontSize:12, color:T.textMuted }}>💡 {item.exp}</div>}
        </div>
      )}
    </div>
  );
}

function WritingSection({ lessonId }) {
  const data = LESSONS_WRITING[lessonId];
  const [mode, setMode] = useState("zh2uz"); // zh2uz | uz2zh | order
  const [idx, setIdx] = useState(0);
  const [answer, setAnswer] = useState("");
  const [checked, setChecked] = useState(false);
  const [score, setScore] = useState(0);
  const [total, setTotal] = useState(0);
  const [orderSel, setOrderSel] = useState([]);

  if (!data) return <ComingSoon label="Writing" />;

  const items = mode==="zh2uz" ? data.zh2uz : mode==="uz2zh" ? data.uz2zh : data.wordOrder;
  const item = items[idx % items.length];

  const checkAnswer = () => {
    if (mode==="order") return;
    setChecked(true);
    setTotal(t=>t+1);
    const correct = mode==="zh2uz" ? item.uz : item.zh;
    const norm = s => s.trim().replace(/[。！？，,!?.]/g,"").toLowerCase();
    if (norm(answer) === norm(correct)) setScore(s=>s+1);
  };

  const next = () => { setIdx(i=>(i+1)%items.length); setAnswer(""); setChecked(false); setOrderSel([]); };

  const correct = mode==="zh2uz" ? item.uz : item.zh;
  const norm = s => s.trim().replace(/[。！？，,!?.]/g,"").toLowerCase();
  const isCorrect = checked && norm(answer) === norm(correct);

  // Word order game
  const shuffledWords = useMemo(() => {
    if (mode!=="order") return [];
    return [...(item.words||[])].sort(()=>Math.random()-0.5);
  }, [idx, mode]);

  const handleOrderTap = (w) => {
    if (orderSel.includes(w)) setOrderSel(s=>s.filter(x=>x!==w));
    else setOrderSel(s=>[...s,w]);
  };
  const orderCorrect = orderSel.join("")===item?.correct?.replace(/[。！？，]/g,"");

  return (
    <div>
      {/* Mode tabs */}
      <div style={{ display:"flex", gap:8, marginBottom:14 }}>
        {[["zh2uz","中→O'zbek"],["uz2zh","O'zbek→中"],["order","Tartiblash"]].map(([id,label])=>(
          <button key={id} onClick={()=>{setMode(id);setIdx(0);setAnswer("");setChecked(false);setOrderSel([]);}}
            style={{ flex:1, padding:"9px 4px", borderRadius:10, border:`1px solid ${mode===id?T.red:T.border}`, background:mode===id?"rgba(230,57,70,0.15)":T.card, color:mode===id?T.red:T.textMuted, fontSize:11, fontWeight:mode===id?700:400, cursor:"pointer" }}>
            {label}
          </button>
        ))}
      </div>

      {/* Score */}
      {total>0 && mode!=="order" && (
        <div style={{ display:"flex", justifyContent:"space-between", fontSize:12, color:T.textMuted, marginBottom:10 }}>
          <span>Savol {idx+1}/{items.length}</span>
          <span>✓ {score}/{total}</span>
        </div>
      )}

      {/* ZH→UZ / UZ→ZH */}
      {mode !== "order" && (
        <div>
          <div style={{ background:T.card, borderRadius:14, padding:16, border:`1px solid ${T.border}`, marginBottom:12 }}>
            <div style={{ fontSize:12, color:T.gold, fontWeight:700, marginBottom:8 }}>{mode==="zh2uz"?"Xitoycha:":"O'zbekcha:"}</div>
            <div style={{ fontSize:mode==="zh2uz"?20:16, fontWeight:700, color:T.text, lineHeight:1.5 }}>
              {mode==="zh2uz" ? item.zh : item.uz}
            </div>
          </div>
          <div style={{ fontSize:12, color:T.textMuted, marginBottom:6 }}>{mode==="zh2uz"?"O'zbekchaga tarjima qiling:":"Xitoychaga tarjima qiling:"}</div>
          <textarea value={answer} onChange={e=>setAnswer(e.target.value)} disabled={checked}
            placeholder={mode==="zh2uz"?"O'zbekcha tarjimangizni yozing...":"Xitoycha tarjimangizni yozing..."}
            rows={3}
            style={{ width:"100%", background:checked?(isCorrect?"rgba(86,207,114,0.1)":"rgba(230,57,70,0.1)"):T.card, border:`1px solid ${checked?(isCorrect?T.green:T.red):T.border}`, borderRadius:12, padding:"12px 14px", color:T.text, fontSize:15, boxSizing:"border-box", outline:"none", resize:"none", fontFamily:"inherit" }} />

          {checked && (
            <div style={{ background:isCorrect?"rgba(86,207,114,0.1)":"rgba(230,57,70,0.08)", border:`1px solid ${isCorrect?T.green:T.red}`, borderRadius:10, padding:12, marginTop:8 }}>
              <div style={{ fontSize:14, fontWeight:700, color:isCorrect?T.green:T.red, marginBottom:4 }}>
                {isCorrect ? "✅ To'g'ri!" : "❌ Noto'g'ri"}
              </div>
              {!isCorrect && <div style={{ fontSize:13, color:T.textMuted }}>To’g’risi: <span style={{ color:T.gold, fontWeight:600 }}>{correct}</span></div>}
            </div>
          )}

          <div style={{ display:"flex", gap:10, marginTop:12 }}>
            {!checked ? (
              <button onClick={checkAnswer} disabled={!answer.trim()}
                style={{ flex:1, background:answer.trim()?T.gradient:"rgba(255,255,255,0.1)", border:"none", borderRadius:12, padding:"14px 0", color:"#fff", fontWeight:700, fontSize:15, cursor:answer.trim()?"pointer":"not-allowed" }}>
                ✓ Tekshirish
              </button>
            ) : (
              <button onClick={next}
                style={{ flex:1, background:T.gradient, border:"none", borderRadius:12, padding:"14px 0", color:"#fff", fontWeight:700, fontSize:15, cursor:"pointer" }}>
                Keyingi →
              </button>
            )}
          </div>
        </div>
      )}

      {/* WORD ORDER */}
      {mode === "order" && (
        <div>
          <div style={{ background:T.card, borderRadius:14, padding:16, border:`1px solid ${T.border}`, marginBottom:12 }}>
            <div style={{ fontSize:12, color:T.gold, fontWeight:700, marginBottom:8 }}>💡 Yordam: {item.hint}</div>
            <div style={{ minHeight:48, background:T.bg, borderRadius:10, padding:"10px 12px", marginBottom:12, fontSize:18, fontWeight:700, color:orderCorrect?T.green:T.text, display:"flex", flexWrap:"wrap", gap:8, alignItems:"center" }}>
              {orderSel.length===0 ? <span style={{ color:T.textMuted, fontSize:14 }}>So’zlarni tartibda tanlang...</span> : orderSel.join(" ")}
              {orderCorrect && <span style={{ color:T.green }}>✅</span>}
            </div>
            <div style={{ display:"flex", flexWrap:"wrap", gap:8 }}>
              {shuffledWords.map((w,i)=>{
                const used = orderSel.includes(w);
                return (
                  <button key={i} onClick={()=>handleOrderTap(w)}
                    style={{ padding:"10px 16px", borderRadius:10, border:`2px solid ${used?T.red:T.border}`, background:used?"rgba(230,57,70,0.15)":T.card, color:used?T.red:T.text, fontSize:16, fontWeight:700, cursor:"pointer", opacity:used?0.5:1, transition:"all 0.2s" }}>
                    {w}
                  </button>
                );
              })}
            </div>
            {orderSel.length>0 && !orderCorrect && (
              <button onClick={()=>setOrderSel([])}
                style={{ marginTop:10, background:"none", border:`1px solid ${T.border}`, borderRadius:8, padding:"6px 14px", color:T.textMuted, fontSize:12, cursor:"pointer" }}>
                🔄 Tozalash
              </button>
            )}
          </div>
          {orderCorrect ? (
            <button onClick={next}
              style={{ width:"100%", background:T.gradient, border:"none", borderRadius:12, padding:"14px 0", color:"#fff", fontWeight:700, fontSize:15, cursor:"pointer" }}>
              Keyingi →
            </button>
          ) : (
            <div style={{ textAlign:"center", fontSize:12, color:T.textMuted }}>So'zlarni to'g'ri tartibda tanlang ({idx+1}/{items.length})</div>
          )}
        </div>
      )}
    </div>
  );
}

// ============================================================
// HELPERS
// ============================================================
function EmptyState({ icon, text }) {
  return (
    <div style={{ textAlign: "center", padding: "60px 20px", color: T.textMuted }}>
      <div style={{ fontSize: 48, marginBottom: 16 }}>{icon}</div>
      <div style={{ fontSize: 15, lineHeight: 1.6, whiteSpace: "pre-line" }}>{text}</div>
    </div>
  );
}

function ComingSoon({ label }) {
  return <EmptyState icon="🔨" text={`${label}\nTez kunda qo'shiladi`} />;
}

// ============================================================
// MAIN APP
// ============================================================
export default function App() {
  const [screen, setScreen] = useState("splash");
  const [user, setUser] = useState(null);
  const [nav, setNav] = useState("home");
  const [selectedLesson, setSelectedLesson] = useState(null);
  const [stats, setStats] = useState(() => storage.get("hsk1_stats", {
    xp: 0, streak: 0, lastActive: null, lessonsCompleted: 0, completedLessons: [], activeDays: [], avgScore: null, gamesPlayed: 0, totalCorrect: 0
  }));

  // Streak hisoblash — har kun kirganida
  useEffect(() => {
    const saved = storage.get("hsk_user", null);
    if (saved) { setUser(saved); setScreen("app"); }
  }, []);

  useEffect(() => {
    if (!user) return;
    const today = new Date().toDateString();
    if (stats.lastActive === today) return; // Bugun allaqachon hisoblangan

    const yesterday = new Date(Date.now() - 86400000).toDateString();
    const newStreak = stats.lastActive === yesterday ? (stats.streak || 0) + 1 : 1;
    const todayIdx = new Date().getDay() === 0 ? 6 : new Date().getDay() - 1;
    const newActiveDays = [...new Set([...(stats.activeDays||[]), todayIdx])];

    const updated = { ...stats, streak: newStreak, lastActive: today, activeDays: newActiveDays };
    setStats(updated);
    storage.set("hsk1_stats", updated);
  }, [user]);

  const addXP = useCallback((amount) => {
    setStats(prev => {
      const updated = {
        ...prev,
        xp: (prev.xp || 0) + amount,
        gamesPlayed: (prev.gamesPlayed || 0) + 1,
      };
      storage.set("hsk1_stats", updated);
      return updated;
    });
  }, []);

  if (screen === "splash") return <SplashScreen onDone={() => setScreen("auth")} />;
  if (screen === "auth") return <AuthScreen onLogin={u => { setUser(u); setScreen("app"); }} />;

  return (
    <div style={{ fontFamily: "'Segoe UI','PingFang SC',sans-serif", background: T.bg, color: T.text, minHeight: "100vh", maxWidth: 430, margin: "0 auto", position: "relative" }}>
      {selectedLesson ? (
        <LessonDetailScreen lesson={selectedLesson} onBack={() => setSelectedLesson(null)} />
      ) : (
        <>
          {nav === "home" && <HomeScreen user={user} stats={stats} onNavigate={setNav} />}
          {nav === "lessons" && <LessonsScreen stats={stats} onSelectLesson={setSelectedLesson} />}
          {nav === "dictionary" && <DictionaryScreen />}
          {nav === "grammar" && <GrammarScreen />}
          {nav === "categories" && <CategoriesScreen />}
          {nav === "games" && <GamesScreen onXP={addXP} />}
          <BottomNav active={nav} onChange={setNav} />
        </>
      )}
    </div>
  );
}
