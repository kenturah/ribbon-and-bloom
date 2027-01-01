/* ============================================================
   RIBBON & BLOOM SETTINGS
   This is the only file you edit for business details.
   Anything in [square brackets] is still waiting for the client.
   Never put a secret key in here: visitors can read this file.
   ============================================================ */
(function (root) {
  root.RB_CONFIG = {
    name: "Ribbon & Bloom",
    tagline: "Gifting moments that bloom",

    // Dashboard database (Supabase > Project Settings > API Keys). Empty = the dashboard runs in practice mode.
    // Only the PUBLISHABLE key goes here. Never the secret or service_role key.
    supabaseUrl: "https://ijpgspmdpsbxpnguhnzs.supabase.co", // https://xxxxxxxx.supabase.co
    supabaseKey: "sb_publishable_JBXHIiDX9a6uRj2wgqNEJw_ZibN95jY", // sb_publishable_...

    // Contact
    phoneDisplay: "0816 868 4003",
    whatsapp: "2348168684003",            // country code first, no + or spaces
    email: "",                             // e.g. "hello@ribbonandbloom.ng". Hidden while empty
    city: "Lagos, Nigeria",
    address: "",                           // Hidden while empty
    hours: "[Opening hours]",
    instagram: "https://www.instagram.com/ribbon__and__bloom",
    instagramHandle: "@ribbon__and__bloom",

    // Delivery. fee: a number in naira, or null = "we'll confirm the fee with you"
    delivery: [
      { id: "lagos", label: "Within Lagos", fee: null, time: "[Lagos delivery time]" },
      { id: "nationwide", label: "Outside Lagos, anywhere in Nigeria", fee: null, time: "[Nationwide delivery time]" }
    ],

    // Payments
    paystackPublicKey: "",                 // starts with pk_live_ or pk_test_. The SECRET key goes in Vercel, not here
    bank: { bank: "[Bank name]", number: "[Account number]", holder: "[Account name]" },

    // Budget guides on the box builder (DRAFT, client to confirm)
    budgets: [
      { id: "thoughtful", name: "Thoughtful", min: 15000, max: 30000, img: "scenes/kraftpink", line: "One lovely thing, wrapped well" },
      { id: "generous", name: "Generous", min: 30000, max: 60000, img: "products/box-classic", line: "A full box with a few surprises" },
      { id: "grand", name: "Grand", min: 60000, max: null, img: "products/basket-large", line: "Flowers, balloons, everything" }
    ],

    ribbons: [
      { id: "red", name: "Ribbon red", hex: "#A62B30" },
      { id: "gold", name: "Champagne gold", hex: "#C39A4E" },
      { id: "rose", name: "Dusty rose", hex: "#D08F92" },
      { id: "ivory", name: "Ivory", hex: "#EFE4D2" }
    ]
  };
})(typeof globalThis !== "undefined" ? globalThis : window);
