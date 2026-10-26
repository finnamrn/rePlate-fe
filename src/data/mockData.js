// Mock data based directly on rePlate Software Engineering Specification (Group 12, UI 2026)
// Schema and initial records match section 4.1.2 & 4.1.3 of the rePlate documentation

export const INITIAL_HOTELS = [
  {
    id: 'd0000000-0000-0000-0000-000000000001',
    name: 'Hotel Borobudur Jakarta',
    chef: 'Chef Hendra',
    email: 'kitchen@borobudur.com',
    phone: '021111111',
    address: 'Pasar Baru, Jakarta Pusat',
    lat: -6.1690,
    lng: 106.8361,
    is_verified: true,
    rating: 4.9,
    stars: 5,
  },
  {
    id: 'd0000000-0000-0000-0000-000000000002',
    name: 'Hotel Indonesia Kempinski',
    chef: 'Chef Arnold',
    email: 'kitchen@kempinski.com',
    phone: '021222222',
    address: 'Menteng, Jakarta Pusat',
    lat: -6.1950,
    lng: 106.8225,
    is_verified: true,
    rating: 5.0,
    stars: 5,
  },
  {
    id: 'd0000000-0000-0000-0000-000000000003',
    name: 'The Ritz-Carlton Mega Kuningan',
    chef: 'Chef Juna',
    email: 'fnb@ritzcarlton.com',
    phone: '021333333',
    address: 'Kuningan, Jakarta Selatan',
    lat: -6.2285,
    lng: 106.8273,
    is_verified: true,
    rating: 4.9,
    stars: 5,
  },
  {
    id: 'd0000000-0000-0000-0000-000000000004',
    name: 'Fairmont Jakarta',
    chef: 'Chef Renatta',
    email: 'banquet@fairmont.com',
    phone: '021444444',
    address: 'Senayan, Jakarta Pusat',
    lat: -6.2235,
    lng: 106.7985,
    is_verified: true,
    rating: 4.8,
    stars: 5,
  },
  {
    id: 'd0000000-0000-0000-0000-000000000005',
    name: 'The Margo Hotel Depok',
    chef: 'Chef Budi',
    email: 'kitchen@themargo.com',
    phone: '021555555',
    address: 'Jl. Margonda Raya, Depok',
    lat: -6.3725,
    lng: 106.8331,
    is_verified: true,
    rating: 4.7,
    stars: 4,
  }
];

export const INITIAL_BENEFICIARIES = [
  {
    id: 'b0000000-0000-0000-0000-000000000001',
    organization_name: 'Panti Asuhan An-Nur',
    admin_name: 'Bapak Suryo',
    email: 'admin@tunasbangsa.org',
    phone: '081122223331',
    address: 'Cilandak, Jakarta Selatan',
    lat: -6.2915,
    lng: 106.7972,
    requires_halal: true,
    requires_vegetarian: false,
    max_capacity_servings: 50,
    operating_hours: '08:00 - 20:00',
    current_occupants: 45,
    pin: '8492'
  },
  {
    id: 'b0000000-0000-0000-0000-000000000002',
    organization_name: 'Yayasan Kasih Anak Kanker',
    admin_name: 'Ibu Ratna',
    email: 'kontak@kasihanak.com',
    phone: '081122223332',
    address: 'Salemba, Jakarta Pusat',
    lat: -6.1954,
    lng: 106.8488,
    requires_halal: false,
    requires_vegetarian: false,
    max_capacity_servings: 60,
    operating_hours: '24 Hours',
    current_occupants: 52,
    pin: '4319'
  },
  {
    id: 'b0000000-0000-0000-0000-000000000003',
    organization_name: 'Panti Werdha Melati',
    admin_name: 'Ibu Ningsih',
    email: 'info@werdhamelati.or.id',
    phone: '081122223333',
    address: 'Pasar Rebo, Jakarta Timur',
    lat: -6.3155,
    lng: 106.8643,
    requires_halal: true,
    requires_vegetarian: true,
    max_capacity_servings: 50,
    operating_hours: '06:00 - 18:00',
    current_occupants: 38,
    pin: '7721'
  },
  {
    id: 'b0000000-0000-0000-0000-000000000004',
    organization_name: 'Panti Asuhan Griya Asih',
    admin_name: 'Bapak Yohanes',
    email: 'yayasan@griyaasih.com',
    phone: '081122223334',
    address: 'Cempaka Putih, Jakarta Pusat',
    lat: -6.1770,
    lng: 106.8715,
    requires_halal: false,
    requires_vegetarian: false,
    max_capacity_servings: 30,
    operating_hours: '09:00 - 21:00',
    current_occupants: 26,
    pin: '2981'
  }
];

export const INITIAL_LISTINGS = [
  {
    id: 'list-001',
    donor_id: 'd0000000-0000-0000-0000-000000000001',
    hotel_name: 'Hotel Borobudur Jakarta',
    food_title: 'Nasi Box Ayam Bakar (Halal)',
    category: 'Protein & Carbs',
    weight_kg: 15.4,
    portion_count: 30,
    cooked_time: '1 hour ago',
    expiration_time: '3 hours remaining',
    dietary_tags: ['Halal', 'Non-Vegetarian'],
    status: 'Matched',
    matched_beneficiary: 'Panti Asuhan An-Nur',
    created_at: new Date(Date.now() - 3600000).toISOString()
  },
  {
    id: 'list-002',
    donor_id: 'd0000000-0000-0000-0000-000000000002',
    hotel_name: 'Hotel Indonesia Kempinski',
    food_title: 'Assorted Pastry & Croissant',
    category: 'Bakery',
    weight_kg: 5.0,
    portion_count: 50,
    cooked_time: '2 hours ago',
    expiration_time: '10 hours remaining',
    dietary_tags: ['Vegetarian', 'Halal'],
    status: 'Pending',
    created_at: new Date(Date.now() - 7200000).toISOString()
  },
  {
    id: 'list-003',
    donor_id: 'd0000000-0000-0000-0000-000000000003',
    hotel_name: 'The Ritz-Carlton Mega Kuningan',
    food_title: 'Buffet Nasi Goreng Seafood',
    category: 'Carbs',
    weight_kg: 20.0,
    portion_count: 40,
    cooked_time: '30 mins ago',
    expiration_time: '2 hours remaining',
    dietary_tags: ['Halal', 'Non-Vegetarian'],
    status: 'Matched',
    matched_beneficiary: 'Yayasan Kasih Anak Kanker',
    created_at: new Date(Date.now() - 1800000).toISOString()
  },
  {
    id: 'list-004',
    donor_id: 'd0000000-0000-0000-0000-000000000004',
    hotel_name: 'Fairmont Jakarta',
    food_title: 'Vegetarian Salad & Fruit Platter',
    category: 'Vegetables & Fruits',
    weight_kg: 8.5,
    portion_count: 20,
    cooked_time: '1 hour ago',
    expiration_time: '5 hours remaining',
    dietary_tags: ['Vegetarian', 'Halal'],
    status: 'Pending',
    created_at: new Date(Date.now() - 3600000).toISOString()
  },
  {
    id: 'list-005',
    donor_id: 'd0000000-0000-0000-0000-000000000005',
    hotel_name: 'The Margo Hotel Depok',
    food_title: 'Ayam Goreng Mentega (Halal)',
    category: 'Protein',
    weight_kg: 10.2,
    portion_count: 25,
    cooked_time: '1.5 hours ago',
    expiration_time: '2.5 hours remaining',
    dietary_tags: ['Halal', 'Non-Vegetarian'],
    status: 'Completed',
    created_at: new Date(Date.now() - 10800000).toISOString()
  }
];

export const INITIAL_DISPATCH = {
  id: 'disp-701',
  courier_name: 'Dimas Wicaksono',
  courier_phone: '0812-9876-5432',
  vehicle: 'Yamaha NMAX (Insulated Thermal Box)',
  pickup: {
    name: 'Hotel Borobudur',
    address: 'Pasar Baru, Jakarta Pusat',
    lat: -6.1690,
    lng: 106.8361,
    contact: 'Chef Hendra (021111111)'
  },
  delivery: {
    name: 'Panti Asuhan An-Nur',
    address: 'Jl. Margonda / Cilandak, Jakarta Selatan',
    lat: -6.2915,
    lng: 106.7972,
    contact: 'Bapak Suryo (081122223331)'
  },
  food_item: 'Nasi Box Ayam Bakar (30 portions)',
  weight_kg: 15.4,
  eta_mins: 18,
  distance_km: 8.4,
  time_to_expire_hours: 2.8,
  delivery_status: 'In Transit', // 'Assigned' | 'In Transit' | 'Delivered'
  qr_code_pin: '8492'
};

export const INITIAL_IMPACT_METRICS = {
  total_food_saved_kg: 1245.0,
  total_meals_served: 2490,
  co2_avoided_kg: 3100.0, // 3.1 tons
  weekly_savings: [
    { day: 'Mon', kg: 140, meals: 280, co2: 350 },
    { day: 'Tue', kg: 175, meals: 350, co2: 437 },
    { day: 'Wed', kg: 160, meals: 320, co2: 400 },
    { day: 'Thu', kg: 190, meals: 380, co2: 475 },
    { day: 'Fri', kg: 230, meals: 460, co2: 575 },
    { day: 'Sat', kg: 210, meals: 420, co2: 525 },
    { day: 'Sun', kg: 140, meals: 280, co2: 338 }
  ]
};

export const PROJECT_INFO = {
  name: 'rePlate',
  subject: 'Rekayasa Perangkat Lunak-01 (Faculty of Engineering, Universitas Indonesia, 2026)',
  lecturer: 'Prof. Dr. Ir. Riri Fitri Sari MM MSc',
  group: 'Group 12',
  members: [
    { name: 'Diandra Pramesti Wicaksono', npm: '2406342360', role: 'Database & Cloud Infrastructure' },
    { name: 'Kayla Joanna Irsy Kusumah', npm: '2406487014', role: 'Project Manager & AI/Backend Engineer' },
    { name: 'Safina Amarani', npm: '2406415665', role: 'UI/UX Designer & Frontend Mobile Engineer' }
  ],
  mou_number: '001/MoU/rePlate/E/2026',
  partner_hotel: 'Sekararum Boutique Syariah Hotel'
};
