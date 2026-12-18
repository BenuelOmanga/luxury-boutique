// Brand and contact details in one place. Everything below is DEMO
// (imaginary) information for the portfolio prototype. Replace it with the
// real business details, then set `contactsAreReal` to true so the
// WhatsApp, email and social links become clickable.
export const site = {
  name: "The Red Lady Boutique",
  shortName: "The Red Lady",
  tagline: "Luxury womenswear & celebrity style, Nairobi",
  description:
    "The Red Lady Boutique: luxury women's fashion and celebrity wear in Nairobi, Kenya. Dresses, evening gowns, handbags, shoes and a bespoke men's edit. Prices in Kenyan Shillings.",

  contactsAreReal: false,

  location: {
    line1: "Red Lady House, 3rd Floor",
    line2: "Acacia Court, Riverside Lane",
    city: "Westlands, Nairobi, Kenya",
    hours: [
      { days: "Monday – Friday", time: "9:00 am – 7:00 pm" },
      { days: "Saturday", time: "10:00 am – 6:00 pm" },
      { days: "Sunday & holidays", time: "Private appointments only" },
    ],
  },

  contacts: {
    phoneDisplay: "+254 700 000 000",
    whatsappNumber: "254700000000",
    email: "hello@redladyboutique.example",
  },

  socials: [
    { name: "Instagram", handle: "@redladyboutique", url: "https://instagram.com/redladyboutique" },
    { name: "TikTok", handle: "@redladyboutique", url: "https://tiktok.com/@redladyboutique" },
    { name: "Facebook", handle: "The Red Lady Boutique", url: "https://facebook.com/redladyboutique" },
  ],
};
