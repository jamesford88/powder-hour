/* Everything about the business that changes lives in this file.
   Edit a value, save, and the page updates itself. */
window.SITE = {
  // While true, the page marks prices as samples and leaves business details out of search data.
  draft: true,

  name: 'Powder Hour',
  email: 'hello@example.com',
  phone: '(555) 010-0142',
  area: 'We travel to homes, hotels and venues',
  instagram: '',            // full link, e.g. https://www.instagram.com/yourname
  currency: 'USD',
  locale: 'en-US',

  // Where the enquiry form sends (a Formspree or similar address).
  // Empty: the visitor gets the finished message to copy or email instead.
  formEndpoint: '',

  // Dates already taken, as YYYY-MM-DD. The form warns if someone picks one.
  booked: [],

  // Real client photos: { src: 'photos/one.jpg', alt: 'Bride with soft rose lip', caption: 'June wedding' }
  // The gallery section appears once this has at least one entry.
  photos: [],

  // Real reviews: { quote: '...', by: 'First name, wedding, May' }
  // The reviews section appears once this has at least one entry.
  reviews: [],

  // Minutes used by the planner.
  setupMinutes: 20,
  spareMinutes: 30,
  earliestStart: '06:00',
  secondArtistFee: 150,

  occasions: [
    {
      id: 'wedding', name: 'Weddings', short: 'Wedding',
      about: 'You, the wedding party and family, done in one place in a set order. Lashes and a touch-up pouch are included.',
      people: [
        { id: 'lead', one: 'Getting married', mins: 75, price: 280, min: 1, max: 2, start: 1 },
        { id: 'adult', one: 'Wedding party', mins: 45, price: 95, min: 0, max: 12, start: 4 },
        { id: 'junior', one: 'Under 12', mins: 20, price: 35, min: 0, max: 6, start: 1 }
      ],
      trial: 120, readyBy: '13:00',
      notes: { eyes: 'Rose taupe, soft lash', cheeks: 'Cream blush, set lightly', lips: 'Long-wear rose' }
    },
    {
      id: 'blacktie', name: 'Galas and black tie', short: 'Black tie',
      about: 'A defined eye and a lip that lasts through dinner. Checked in evening light before I leave.',
      people: [
        { id: 'lead', one: 'Guest', mins: 60, price: 140, min: 1, max: 8, start: 2 }
      ],
      trial: 80, readyBy: '18:30',
      notes: { eyes: 'Bronze lid, sharp wing', cheeks: 'Sculpted, low shine', lips: 'Blue-red, blotted twice' }
    },
    {
      id: 'party', name: 'Birthdays and parties', short: 'Party',
      about: 'Colour, shimmer and gems if you want them. Good for a group getting ready together.',
      people: [
        { id: 'lead', one: 'Guest of honour', mins: 60, price: 120, min: 1, max: 2, start: 1 },
        { id: 'adult', one: 'Guest', mins: 40, price: 85, min: 0, max: 12, start: 3 },
        { id: 'junior', one: 'Under 12', mins: 20, price: 35, min: 0, max: 6, start: 0 }
      ],
      trial: 0, readyBy: '19:00',
      notes: { eyes: 'Cobalt lid, face gems', cheeks: 'Bright pink, high up', lips: 'Clear gloss over pink' }
    },
    {
      id: 'camera', name: 'Shoots and on camera', short: 'On camera',
      about: 'Portraits, headshots, panels and video. Built for the lens, with shine kept down under lights.',
      people: [
        { id: 'lead', one: 'Person on camera', mins: 50, price: 130, min: 1, max: 8, start: 2 }
      ],
      trial: 0, readyBy: '10:00',
      notes: { eyes: 'Warm brown, no glitter', cheeks: 'Soft bronze, matte', lips: 'Close to your own colour' }
    }
  ]
};
