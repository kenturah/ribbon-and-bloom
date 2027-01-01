/* ============================================================
   CATALOGUE: products, packaging and ready-made gifts.
   THE STARTING LIST. Once the database is connected the shop reads the
   database instead, and she changes everything in the dashboard (admin.html).
   ALL PRICES HERE ARE DRAFTS.

   Each product:
     id     also the photo name: assets/img/products/<id>.webp
     n      name            p   price in naira
     c      category        s   space it takes in a box (0 = travels beside the box)
     f      who it suits    m   what it says (see FEELINGS)
     d      description     o   choices, e.g. [{ n:"Colour", v:["Pink","Blue"] }]
     stand  true = the photo is a stand-in, replace with her own
     hide   true = take it off the site without deleting it
     sold   true = show it as sold out
   ============================================================ */
(function (root) {
  var CATS = [
    { id: "flowers", n: "Flowers", extra: 1 }, { id: "money", n: "Money gifts", extra: 1 }, { id: "balloons", n: "Balloons", extra: 1 },
    { id: "perfume", n: "Perfume" }, { id: "jewellery", n: "Jewellery & bags" }, { id: "beauty", n: "Beauty & self-care" },
    { id: "drinkware", n: "Cups & flasks" }, { id: "home", n: "Home comforts" }, { id: "desk", n: "Desk & tech" },
    { id: "mens", n: "Men’s wear" }, { id: "kids", n: "Kids & play" }
  ];
  var WHO = [
    { id: "her", n: "For her", img: "jewellery-case" }, { id: "him", n: "For him", img: "sleeveless-set" }, { id: "couple", n: "For couples", img: "glass-straw-cup" },
    { id: "parents", n: "For parents", img: "flask-cup-set" }, { id: "kids", n: "For kids", img: "star-projector" }, { id: "work", n: "For colleagues", img: "temperature-flask" }
  ];
  var OCC = [
    { id: "birthday", n: "Birthday", img: "birthday-balloon" }, { id: "anniversary", n: "Anniversary", img: "red-rose-bouquet" },
    { id: "thankyou", n: "Thank you", img: "white-rose-bouquet" }, { id: "wedding", n: "Wedding", img: "towel-set" },
    { id: "congrats", n: "Congratulations", img: "gold-balloons" }, { id: "work", n: "Work gifts", img: "diary-flask-set" }, { id: "because", n: "Just because", img: "pink-rose-bouquet" }
  ];
  var FEELINGS = [
    { id: "celebrate", n: "I’m celebrating you" }, { id: "thank", n: "Thank you" }, { id: "care", n: "Take care of yourself" },
    { id: "love", n: "I love you" }, { id: "proud", n: "I’m proud of you" }
  ];
  var CASH = [{ n: "Cash to fold in", v: ["None, I’ll add my own", "₦10,000", "₦20,000", "₦50,000", "₦100,000"], add: [0, 10000, 20000, 50000, 100000] }];

  var P = [
    { id: "red-rose-bouquet", n: "Red rose bouquet", c: "flowers", p: 25000, s: 0, f: ["her", "couple"], m: ["love", "celebrate"], d: "A full armful of deep red roses. The classic, for good reason.", stand: 1 },
    { id: "pink-rose-bouquet", n: "Pink rose bouquet", c: "flowers", p: 18000, s: 0, f: ["her", "parents"], m: ["love", "care", "celebrate"], d: "Pink roses and daisies in soft white wrap.", stand: 1 },
    { id: "white-rose-bouquet", n: "White rose bouquet", c: "flowers", p: 18000, s: 0, f: ["her", "parents", "work"], m: ["thank", "care"], d: "Cream roses and chrysanthemums, wrapped in kraft paper.", stand: 1 },
    { id: "garden-bouquet", n: "Garden bouquet", c: "flowers", p: 22000, s: 0, f: ["her", "couple", "parents"], m: ["proud", "celebrate", "thank"], d: "Peach roses, berries and greenery, loosely gathered.", stand: 1 },
    { id: "dried-bouquet", n: "Dried flower bouquet", c: "flowers", p: 12000, s: 0, f: ["her", "work"], m: ["care", "thank"], d: "A small dried bouquet that keeps for months.", stand: 1 },
    { id: "flower-basket", n: "Basket of flowers", c: "flowers", p: 30000, s: 0, f: ["her", "couple", "parents"], m: ["love", "celebrate"], d: "Carnations packed into a white handled basket.", stand: 1 },
    { id: "money-bouquet", n: "Money bouquet", c: "money", p: 8000, s: 0, f: ["her", "him", "couple", "parents"], m: ["celebrate", "proud"], d: "Naira notes rolled and arranged like flowers. The price is for the arrangement; choose the cash to go in it.", o: CASH, stand: 1 },
    { id: "gold-balloons", n: "Gold balloon bunch", c: "balloons", p: 7500, s: 0, f: ["her", "him", "couple", "work"], m: ["celebrate", "proud"], d: "Twelve chrome balloons in gold and champagne.", stand: 1 },
    { id: "birthday-balloon", n: "Birthday balloon set", c: "balloons", p: 6500, s: 0, f: ["her", "him", "kids"], m: ["celebrate"], d: "A foil birthday balloon with three plain ones.", stand: 1 },
    { id: "name-balloon", n: "Clear balloon with their name", c: "balloons", p: 9500, s: 0, f: ["her", "him", "kids", "couple"], m: ["celebrate", "love"], d: "A clear confetti balloon, lettered with the name you give us.", stand: 1 },

    { id: "ladies-scent-trio", n: "Ladies’ scent trio", c: "perfume", p: 9000, s: 4, f: ["her", "couple"], m: ["love", "celebrate"], d: "Three small perfumes in a coral gift box: rose thorn, sweet cherry and affair peach." },
    { id: "mens-scent-set", n: "Men’s scent set", c: "perfume", p: 9000, s: 4, f: ["him", "couple"], m: ["love", "celebrate", "proud"], d: "Three 35ml bottles, each a different scent, in a black presentation box." },
    { id: "mens-scent-trio", n: "Men’s blue trio", c: "perfume", p: 9000, s: 4, f: ["him"], m: ["celebrate", "thank"], d: "Three fragrances set into a deep blue box." },
    { id: "crystal-perfume", n: "Amberith or Muskveil perfume", c: "perfume", p: 16500, s: 3, f: ["her", "him"], m: ["love", "proud"], d: "A 100ml perfume in a cut-glass bottle.", o: [{ n: "Scent", v: ["Amberith", "Muskveil"] }] },

    { id: "gem-watch", n: "Gemstone bracelet watch", c: "jewellery", p: 8000, s: 1, f: ["her"], m: ["love", "celebrate", "proud"], d: "A slim bracelet watch set with faceted stones.", o: [{ n: "Colour", v: ["Red", "Green", "Multicolour", "Rose gold"] }] },
    { id: "jewellery-case", n: "Travel jewellery case", c: "jewellery", p: 6000, s: 2, f: ["her"], m: ["care", "love"], d: "A zipped case with ring rolls, hooks and little compartments.", o: [{ n: "Colour", v: ["Cream", "Pink", "Mint", "Black"] }] },
    { id: "jewellery-tower", n: "Four-layer jewellery tower", c: "jewellery", p: 11000, s: 6, f: ["her"], m: ["care", "celebrate"], d: "Ribbed clear drawers that swing open one by one.", o: [{ n: "Colour", v: ["White", "Pink"] }] },
    { id: "mini-handbag", n: "Mini flap handbag", c: "jewellery", p: 8500, s: 5, f: ["her"], m: ["celebrate", "proud"], d: "A structured little bag with a croc-print flap.", o: [{ n: "Colour", v: ["Black", "Brown", "Pink", "Red", "White"] }] },
    { id: "satin-bow", n: "Big satin bow clip", c: "jewellery", p: 3200, s: 1, f: ["her", "kids"], m: ["care", "love"], d: "An oversized black bow with a net for a neat bun." },

    { id: "makeup-bag", n: "Make-up and toiletry bag", c: "beauty", p: 4500, s: 4, f: ["her"], m: ["care", "thank"], d: "Wipe-clean, with brush loops in the lid and room below." },
    { id: "vanity-organiser", n: "Vanity organiser with tissue box", c: "beauty", p: 7000, s: 7, f: ["her"], m: ["care"], d: "Keeps brushes, bottles and tissues in one tidy place." },
    { id: "mini-organiser", n: "Mini make-up organiser", c: "beauty", p: 4200, s: 5, f: ["her"], m: ["care"], d: "Six compartments and a drawer, in blush and cream." },
    { id: "face-brush", n: "Two-sided face brush", c: "beauty", p: 3200, s: 1, f: ["her"], m: ["care"], d: "Soft bristles on one side, massage beads on the other." },
    { id: "press-on-nails", n: "Press-on nails, set of three", c: "beauty", p: 4100, s: 1, f: ["her"], m: ["care", "celebrate"], d: "Three sets in designs we pick for you." },

    { id: "keep-warm-tumbler", n: "Keep-warm tumbler, 350ml", c: "drinkware", p: 6500, s: 3, f: ["her", "him", "couple", "work"], m: ["thank", "care"], d: "A steel tumbler that keeps coffee hot and juice cold.", o: [{ n: "Colour", v: ["Wine", "Teal", "Orange", "Pink", "Navy", "Lilac", "Plum", "Black"] }] },
    { id: "handle-tumbler", n: "Tumbler with handle", c: "drinkware", p: 12300, s: 6, f: ["her", "him", "work"], m: ["care", "proud"], d: "A big steel tumbler with a pop-up straw.", o: [{ n: "Colour", v: ["Olive", "Lilac", "Black", "Blue", "Cream", "Green", "Aqua", "Hot pink"] }] },
    { id: "temperature-flask", n: "Temperature flask, 500ml", c: "drinkware", p: 4800, s: 3, f: ["him", "her", "work", "parents"], m: ["thank", "care"], d: "Tap the lid and it shows how hot your drink is.", o: [{ n: "Colour", v: ["Black", "Silver", "Blue", "Pink", "Red"] }] },
    { id: "flask-cup-set", n: "Flask and two cups, boxed", c: "drinkware", p: 7300, s: 6, f: ["parents", "work", "couple", "him"], m: ["thank", "care"], d: "A 500ml steel flask with two matching cups in a black box.", o: [{ n: "Colour", v: ["Black", "Grey", "Blue", "Peach", "Green", "Silver"] }] },
    { id: "steel-flask", n: "Steel sports flask, 1 litre", c: "drinkware", p: 8500, s: 5, f: ["him", "work"], m: ["care", "proud"], d: "A litre of water that stays cold through the day.", o: [{ n: "Colour", v: ["Wine", "Green", "Lilac", "Black", "Pink", "Navy", "Orange"] }] },
    { id: "infuser-bottle", n: "Straw bottle, 1.8 litres", c: "drinkware", p: 8400, s: 6, f: ["him", "her"], m: ["care"], d: "Nearly two litres, with a flip straw and a soft grip.", o: [{ n: "Colour", v: ["Olive", "Amber"] }] },
    { id: "carry-bottle", n: "Carry bottle, 1.2 litres", c: "drinkware", p: 8300, s: 5, f: ["her", "kids"], m: ["care"], d: "A light bottle with a straw and a carry handle.", o: [{ n: "Colour", v: ["Pink", "Blue", "Green"] }] },
    { id: "fruit-bottle", n: "Fruit infuser bottle", c: "drinkware", p: 7000, s: 5, f: ["her", "kids"], m: ["care", "celebrate"], d: "1.3 litres with a fruit tube inside. We pick the colour." },
    { id: "glass-straw-cup", n: "Amber glass cup with straw", c: "drinkware", p: 4200, s: 3, f: ["her", "couple"], m: ["care", "love"], d: "A round glass mug for iced coffee and smoothies. Comes boxed." },
    { id: "smoothie-glass", n: "Tall smoothie glass", c: "drinkware", p: 4400, s: 3, f: ["her", "him"], m: ["care"], d: "A faceted glass with a lid and straw." },

    { id: "aroma-humidifier", n: "Aroma humidifier", c: "home", p: 7000, s: 4, f: ["her", "parents", "couple"], m: ["care", "thank"], d: "A little vase that breathes scented mist into the room.", o: [{ n: "Finish", v: ["White", "Light wood", "Dark wood"] }] },
    { id: "towel-set", n: "Three-piece towel set, boxed", c: "home", p: 9500, s: 7, f: ["parents", "couple", "her"], m: ["care", "thank"], d: "One bath towel and two hand towels, tied with ribbon in a gift box.", o: [{ n: "Colour", v: ["Cream", "Sky blue", "Lilac", "Magenta", "Mint", "Nude", "Peach"] }] },
    { id: "star-projector", n: "Starry night projector", c: "home", p: 11000, s: 4, f: ["kids", "couple"], m: ["love", "celebrate"], d: "Fills the ceiling with stars and plays music over Bluetooth." },

    { id: "diary-flask-set", n: "Diary, pen and flask set", c: "desk", p: 19000, s: 9, f: ["work", "him", "her"], m: ["thank", "proud"], d: "A leather-look diary, a pen and a matching flask, boxed together.", o: [{ n: "Colour", v: ["Brown", "Black", "Blue", "Green", "Grey", "Red"] }] },
    { id: "selfie-stand", n: "Phone tripod with remote", c: "desk", p: 7000, s: 3, f: ["her", "him"], m: ["celebrate", "proud"], d: "Stretches to 1.7m, with a fill light and a Bluetooth remote.", o: [{ n: "Colour", v: ["Black", "Pink", "White"] }] },
    { id: "phone-stand", n: "Folding phone stand", c: "desk", p: 3200, s: 1, f: ["work", "him", "her"], m: ["thank"], d: "Folds flat, holds a phone at any angle.", o: [{ n: "Colour", v: ["Black", "White", "Pink", "Mint"] }] },

    { id: "sleeveless-set", n: "Sleeveless top and shorts", c: "mens", p: 19000, s: 6, f: ["him"], m: ["love", "celebrate"], d: "A relaxed two-piece for warm weekends.", o: [{ n: "Colour", v: ["Brown", "Black", "White"] }, { n: "Size", v: ["XL", "2XL", "3XL"] }] },
    { id: "polo-short-set", n: "Round-neck top and shorts", c: "mens", p: 20000, s: 6, f: ["him"], m: ["love", "celebrate"], d: "A printed two-piece with a drawstring waist.", o: [{ n: "Colour", v: ["Brown", "Khaki", "White"] }, { n: "Size", v: ["XL", "2XL", "3XL"] }] },
    { id: "board-shorts", n: "Casual board shorts", c: "mens", p: 11500, s: 3, f: ["him"], m: ["celebrate"], d: "Quick-drying shorts for the gym or the pool.", o: [{ n: "Colour", v: ["Grey", "Black", "White", "Wine"] }, { n: "Size", v: ["L", "XL", "2XL"] }] },

    { id: "teddy-bear", n: "Teddy in denim dungarees", c: "kids", p: 8500, s: 6, f: ["kids", "her"], m: ["love", "celebrate", "care"], d: "A soft bear whose dungarees come off for dressing up.", o: [{ n: "Colour", v: ["Honey", "Cream"] }] },
    { id: "gem-stickers", n: "3D gem stickers", c: "kids", p: 2950, s: 1, f: ["kids"], m: ["celebrate"], d: "Sparkly stickers for cups, diaries and phone cases." },
    { id: "skipping-rope", n: "Counting skipping rope", c: "kids", p: 3200, s: 2, f: ["kids", "him", "her"], m: ["care"], d: "Counts every jump on a small display in the handle.", o: [{ n: "Colour", v: ["Blue", "Orange", "Green", "Red"] }] }
  ];

  // Packaging. cap = how much space it holds. look = colour of the box in the preview
  var BOXES = [
    { id: "box-petite", n: "Petite box", p: 3000, cap: 10, look: "kraft", d: "For two or three small things" },
    { id: "money-box", n: "Money box", p: 6000, cap: 14, look: "navy", d: "A lift-out tray for cash, with room below", stand: 1 },
    { id: "basket-small", n: "Small basket", p: 5000, cap: 16, look: "wicker", d: "Woven, with paper shred" },
    { id: "box-classic", n: "Classic box", p: 4500, cap: 18, look: "white", d: "Our everyday favourite" },
    { id: "box-grand", n: "Grand box", p: 7000, cap: 30, look: "black", d: "Deep, dark and dramatic" },
    { id: "basket-large", n: "Large basket", p: 9000, cap: 34, look: "wicker", d: "For the full works" }
  ];

  // Ready-made gifts: a box plus what goes in it
  var GIFTS = [
    { id: "birthday-girl", n: "The Birthday Girl", c: "box-classic", rib: "red", f: ["her"], o: ["birthday"], it: ["gem-watch", "teddy-bear", "ladies-scent-trio", "birthday-balloon"], d: "Something that sparkles, something soft, something that smells wonderful, and a balloon to announce it." },
    { id: "good-man", n: "One Good Man", c: "box-classic", rib: "gold", f: ["him"], o: ["birthday", "anniversary", "congrats"], it: ["mens-scent-set", "temperature-flask", "phone-stand"], d: "Three scents, a clever flask and a stand for his desk. Useful, handsome, done." },
    { id: "love-loudly", n: "Love, Loudly", c: "box-petite", rib: "red", f: ["her", "couple"], o: ["anniversary", "because"], it: ["red-rose-bouquet", "ladies-scent-trio", "gem-watch"], d: "Red roses at the door, with perfume and a gemstone watch in the box." },
    { id: "slow-sunday", n: "Slow Sunday", c: "basket-small", rib: "ivory", f: ["her", "parents"], o: ["thankyou", "because"], it: ["aroma-humidifier", "towel-set", "face-brush", "smoothie-glass"], d: "Soft towels, a scented room and a tall cold drink. Permission to do nothing." },
    { id: "corner-office", n: "The Corner Office", c: "box-classic", rib: "gold", f: ["work", "him"], o: ["work", "thankyou", "congrats"], it: ["diary-flask-set", "phone-stand", "keep-warm-tumbler"], d: "A diary set, a tumbler and a phone stand. A proper welcome, or a proper thank you." },
    { id: "little-star", n: "Little Star", c: "box-classic", rib: "rose", f: ["kids"], o: ["birthday", "because"], it: ["teddy-bear", "star-projector", "gem-stickers", "name-balloon"], d: "A bear, a ceiling full of stars, stickers, and their own name on a balloon." },
    { id: "for-mum-and-dad", n: "For Mum and Dad", c: "basket-large", rib: "red", f: ["parents"], o: ["thankyou", "because", "anniversary"], it: ["flask-cup-set", "towel-set", "aroma-humidifier", "white-rose-bouquet"], d: "Tea for two, good towels and fresh white roses for the table." },
    { id: "two-of-you", n: "The Two of You", c: "box-grand", rib: "rose", f: ["couple"], o: ["wedding", "anniversary"], it: ["keep-warm-tumbler", "glass-straw-cup", "towel-set", "aroma-humidifier", "garden-bouquet"], d: "Everyday things a new home will actually use, with a garden bouquet on top." },
    { id: "money-and-roses", n: "Money and Roses", c: "money-box", rib: "gold", f: ["her", "couple"], o: ["congrats", "birthday"], it: ["money-bouquet", "pink-rose-bouquet", "crystal-perfume"], d: "A money bouquet, a rose bouquet and a cut-glass perfume. You choose the cash." }
  ];

  /* ---- the same data as database rows. The dashboard, the database and this file all meet here ---- */
  var str = function (v) { return v == null ? "" : String(v); }, order = function (a, b) { return (a.sort || 0) - (b.sort || 0); };
  var ROWS = {
    products: P.map(function (p, i) { return { id: p.id, name: p.n, category: p.c, price: p.p, space: p.s, suits: p.f, says: p.m, description: p.d, options: p.o || [], image: "assets/img/products/" + p.id + ".webp", stand_in: !!p.stand, sold_out: !!p.sold, hidden: !!p.hide, sort: (i + 1) * 10 }; }),
    packaging: BOXES.map(function (b, i) { return { id: b.id, name: b.n, price: b.p, holds: b.cap, look: b.look, description: b.d, image: "assets/img/products/" + b.id + ".webp", stand_in: !!b.stand, sort: (i + 1) * 10 }; }),
    gifts: GIFTS.map(function (g, i) { return { id: g.id, name: g.n, description: g.d, packaging: g.c, ribbon: g.rib, suits: g.f, occasions: g.o, items: g.it, hidden: !!g.hide, sort: (i + 1) * 10 }; }),
    settings: {}
  };
  var by = function (list, id) { return list.find(function (x) { return x.id === id; }); };

  var C = {
    CATS: CATS, WHO: WHO, OCC: OCC, FEELINGS: FEELINGS, ROWS: ROWS,
    /* swap in live rows: { products, packaging, gifts, settings } */
    use: function (d) {
      if (!d || !d.products || !d.products.length || !d.packaging || !d.packaging.length) d = ROWS;
      P = d.products.filter(function (r) { return !r.hidden && by(CATS, r.category); }).sort(order).map(function (r) {
        return { id: r.id, n: str(r.name), c: r.category, p: +r.price || 0, s: +r.space || 0, f: r.suits || [], m: r.says || [], d: str(r.description), o: r.options && r.options.length ? r.options : null, img: r.image, stand: r.stand_in, sold: r.sold_out };
      });
      BOXES = d.packaging.slice().sort(order).map(function (r) { return { id: r.id, n: str(r.name), p: +r.price || 0, cap: r.holds, look: r.look, d: str(r.description), img: r.image, stand: r.stand_in }; });
      GIFTS = (d.gifts || []).filter(function (r) { return !r.hidden && by(BOXES, r.packaging) && r.items.length && r.items.every(function (i) { return by(P, i) && !by(P, i).sold; }); }).sort(order).map(function (r) {
        return { id: r.id, n: str(r.name), d: str(r.description), c: r.packaging, rib: r.ribbon, f: r.suits || [], o: r.occasions || [], it: r.items };
      });
      C.PRODUCTS = P; C.BOXES = BOXES; C.GIFTS = GIFTS; C.MAXCAP = Math.max.apply(null, BOXES.map(function (b) { return b.cap; }));
      var S = d.settings || {}, G = root.RB_CONFIG;
      if (G) {
        ["phoneDisplay", "whatsapp", "email", "address", "hours"].forEach(function (k) { if (S[k] != null && (S[k] !== "" || k === "email" || k === "address" || k === "hours")) G[k] = str(S[k]); });
        if (S.bank) ["bank", "number", "holder"].forEach(function (k) { G.bank[k] = str(S.bank[k]); });
        G.delivery.forEach(function (z) { var x = (S.delivery || {})[z.id]; if (x) { z.fee = x.fee == null || x.fee === "" ? null : +x.fee; z.time = str(x.time); } });
        G.budgets.forEach(function (b) { var x = (S.budgets || {})[b.id]; if (x) { b.min = +x.min || 0; b.max = x.max ? +x.max : null; } });
      }
      return C;
    },
    product: function (id) { return by(P, id); }, box: function (id) { return by(BOXES, id); }, gift: function (id) { return by(GIFTS, id); },
    defaults: function (id) { var o = {}; ((by(P, id) || {}).o || []).forEach(function (x) { o[x.n] = x.v[0]; }); return o; },
    /* ---- sums: used by the pages AND by the server when it checks a card payment ---- */
    unit: function (it) {
      var p = by(P, it.id); if (!p) return 0; var t = p.p;
      (p.o || []).forEach(function (x) { if (x.add) { var i = x.v.indexOf((it.o || {})[x.n]); t += x.add[i < 0 ? 0 : i]; } });
      return t;
    },
    items: function (list) { return (list || []).reduce(function (a, i) { return a + C.unit(i) * C.qty(i.q); }, 0); },
    space: function (list) { return (list || []).reduce(function (a, i) { var p = by(P, i.id); return a + (p ? p.s * C.qty(i.q) : 0); }, 0); },
    qty: function (q) { q = Math.floor(Number(q)); return q > 0 && q < 1000 ? q : 1; },
    line: function (l) { return l.t === "box" ? ((by(BOXES, l.c) || { p: 0 }).p + C.items(l.it)) : C.unit(l); },
    total: function (lines) { return (lines || []).reduce(function (a, l) { return a + C.line(l) * C.qty(l.q); }, 0); },
    fit: function (space) { return BOXES.filter(function (b) { return b.cap >= space && b.id !== "money-box"; }).sort(function (a, b) { return a.cap - b.cap; })[0]; },
    giftLine: function (g) { return { t: "box", title: g.n, gift: g.id, c: g.c, it: g.it.map(function (i) { return { id: i, o: C.defaults(i), q: 1 }; }), rib: g.rib, name: "", note: "", from: "", q: 1 }; }
  };
  root.RB_CATALOG = C.use(ROWS);
})(typeof globalThis !== "undefined" ? globalThis : window);
