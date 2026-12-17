import User from '../models/User.js';
import Expo from '../models/Expo.js';
import Booth from '../models/Booth.js';
import Application from '../models/Application.js';
import Session from '../models/Session.js';
import EventRegistration from '../models/EventRegistration.js';
import SessionRegistration from '../models/SessionRegistration.js';
import Conversation from '../models/Conversation.js';
import Message from '../models/Message.js';
import Notification from '../models/Notification.js';
import Feedback from '../models/Feedback.js';

const img = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1600&q=80`;

const daysFromNow = (days, hour = 9) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(hour, 0, 0, 0);
  return date;
};

const at = (base, dayOffset, hour, minute = 0) => {
  const date = new Date(base);
  date.setDate(date.getDate() + dayOffset);
  date.setHours(hour, minute, 0, 0);
  return date;
};

/**
 * Idempotent demo seed. Runs only when the users collection is empty.
 */
export async function seedDatabase({ force = false } = {}) {
  const existing = await User.estimatedDocumentCount();
  if (existing > 0 && !force) {
    console.log('[seed] database already populated — skipping');
    return false;
  }

  if (force) {
    await Promise.all([
      User.deleteMany({}),
      Expo.deleteMany({}),
      Booth.deleteMany({}),
      Application.deleteMany({}),
      Session.deleteMany({}),
      EventRegistration.deleteMany({}),
      SessionRegistration.deleteMany({}),
      Conversation.deleteMany({}),
      Message.deleteMany({}),
      Notification.deleteMany({}),
      Feedback.deleteMany({}),
    ]);
  }

  console.log('[seed] creating demo data…');

  const admin = await User.create({
    name: 'Ava Sterling',
    email: 'admin@eventsphere.io',
    password: 'Admin@123',
    role: 'admin',
    title: 'Platform Director',
    phone: '+1 415 555 0100',
    avatar: 'https://i.pravatar.cc/300?img=47',
    bio: 'Runs the EventSphere platform and partners with world-class expo organizers.',
    interests: ['Expos', 'Community', 'Product'],
    consentAt: new Date(),
  });

  const organizer = await User.create({
    name: 'Marcus Reed',
    email: 'organizer@eventsphere.io',
    password: 'Organizer@123',
    role: 'organizer',
    title: 'Head of Events · EventSphere',
    phone: '+1 212 555 0142',
    avatar: 'https://i.pravatar.cc/300?img=12',
    bio: 'Twelve years producing technology and design expos across three continents.',
    interests: ['Event design', 'AI', 'Mobility'],
    consentAt: new Date(),
  });

  const exhibitorProfiles = [
    {
      name: 'Nova Robotics',
      email: 'exhibitor@eventsphere.io',
      password: 'Exhibitor@123',
      contact: 'Lena Park',
      avatar: 'https://i.pravatar.cc/300?img=32',
      category: 'Robotics',
      tagline: 'Human-centred robotics for the next decade.',
      products: ['Atlas Arm', 'NovaOS', 'Swarm Drones'],
      website: 'https://novarobotics.example.com',
      logo: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&w=400&q=80',
    },
    {
      name: 'Lumen AI',
      email: 'hello@lumen.ai',
      contact: 'Devon Blake',
      avatar: 'https://i.pravatar.cc/300?img=15',
      category: 'Artificial Intelligence',
      tagline: 'Decision intelligence for modern teams.',
      products: ['Lumen Copilot', 'Vision Grid', 'Forecast API'],
      website: 'https://lumen.example.com',
      logo: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=400&q=80',
    },
    {
      name: 'Aether Mobility',
      email: 'team@aethermobility.io',
      contact: 'Sofia Mendes',
      avatar: 'https://i.pravatar.cc/300?img=45',
      category: 'Mobility',
      tagline: 'Autonomous fleets, quietly transforming cities.',
      products: ['Aether One', 'Fleet OS', 'Charge Mesh'],
      website: 'https://aether.example.com',
      logo: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=400&q=80',
    },
    {
      name: 'Orbit Finance',
      email: 'press@orbitfinance.io',
      contact: 'Nadia Osei',
      avatar: 'https://i.pravatar.cc/300?img=44',
      category: 'Fintech',
      tagline: 'Borderless money for borderless business.',
      products: ['Orbit Ledger', 'Payouts', 'Treasury Cloud'],
      website: 'https://orbit.example.com',
      logo: 'https://images.unsplash.com/photo-1559526324-593bc073d938?auto=format&fit=crop&w=400&q=80',
    },
    {
      name: 'Verdant Grid',
      email: 'hi@verdantgrid.eco',
      contact: 'Theo Alvarez',
      avatar: 'https://i.pravatar.cc/300?img=13',
      category: 'Climate Tech',
      tagline: 'The operating system for clean energy.',
      products: ['GridSense', 'Carbon Ledger', 'Solar Mesh'],
      website: 'https://verdant.example.com',
      logo: 'https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?auto=format&fit=crop&w=400&q=80',
    },
    {
      name: 'Pixel Forge',
      email: 'studio@pixelforge.design',
      contact: 'Iris Chen',
      avatar: 'https://i.pravatar.cc/300?img=25',
      category: 'Design',
      tagline: 'Immersive product studios for ambitious brands.',
      products: ['Forge XR', 'Motion Kit', 'Brand Systems'],
      website: 'https://pixelforge.example.com',
      logo: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=400&q=80',
    },
    {
      name: 'Northwind Health',
      email: 'care@northwind.health',
      contact: 'Ravi Kapoor',
      avatar: 'https://i.pravatar.cc/300?img=68',
      category: 'Health Tech',
      tagline: 'Connected care from home to hospital.',
      products: ['Pulse Wearable', 'Clinic Hub', 'Telecare'],
      website: 'https://northwind.example.com',
      logo: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=400&q=80',
    },
    {
      name: 'Stratos Cloud',
      email: 'grow@stratos.cloud',
      contact: 'Emil Novak',
      avatar: 'https://i.pravatar.cc/300?img=59',
      category: 'Cloud',
      tagline: 'Infrastructure that disappears.',
      products: ['Stratos Edge', 'Nimbus DB', 'Deploy Bench'],
      website: 'https://stratos.example.com',
      logo: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=400&q=80',
    },
    {
      name: 'Helio Studio',
      email: 'hello@heliostudio.art',
      contact: 'Mina Rossi',
      avatar: 'https://i.pravatar.cc/300?img=49',
      category: 'Creative',
      tagline: 'Light, sound and spatial storytelling.',
      products: ['Lumen Stage', 'Spatial Audio', 'Gallery OS'],
      website: 'https://helio.example.com',
      logo: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=400&q=80',
    },
    {
      name: 'Kite Logistics',
      email: 'ops@kitelogistics.com',
      contact: 'Jonah Silva',
      avatar: 'https://i.pravatar.cc/300?img=60',
      category: 'Logistics',
      tagline: 'Same-day supply chains, anywhere.',
      products: ['Kite Route', 'Drone Relay', 'Warehouse AI'],
      website: 'https://kite.example.com',
      logo: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=400&q=80',
    },
  ];

  const exhibitorUsers = [];
  for (const profile of exhibitorProfiles) {
    const user = await User.create({
      name: profile.contact,
      email: profile.email,
      password: 'Exhibitor@123',
      role: 'exhibitor',
      avatar: profile.avatar,
      title: 'Partnerships Lead',
      phone: '+1 646 555 01' + Math.floor(10 + Math.random() * 80),
      bio: `${profile.name} is building ${profile.tagline.toLowerCase()}`,
      company: {
        name: profile.name,
        website: profile.website,
        category: profile.category,
        description: profile.tagline,
        logo: profile.logo,
        products: profile.products,
      },
      interests: [profile.category, 'Partnerships'],
      consentAt: new Date(),
    });
    exhibitorUsers.push(user);
  }

  const attendeeNames = [
    ['Ethan Cole', 33],
    ['Priya Nair', 21],
    ['Diego Ramos', 53],
    ['Hana Sato', 16],
    ['Noah Williams', 11],
    ['Amara Okafor', 28],
    ['Lucas Meyer', 7],
    ['Sara Haddad', 38],
    ['Owen Brooks', 52],
    ['Yuki Tanaka', 29],
    ['Zoë Martin', 41],
    ['Malik Johnson', 56],
    ['Elena Petrova', 31],
    ['Finn O’Brien', 66],
    ['Rosa Delgado', 23],
  ];

  const attendee = await User.create({
    name: 'Ethan Cole',
    email: 'attendee@eventsphere.io',
    password: 'Attendee@123',
    role: 'attendee',
    title: 'Product Designer',
    phone: '+1 917 555 0164',
    avatar: 'https://i.pravatar.cc/300?img=33',
    bio: 'Designing calm interfaces for complex systems. Expo regular and coffee enthusiast.',
    interests: ['AI', 'Design', 'Robotics'],
    consentAt: new Date(),
  });

  const attendees = [attendee];
  for (const [name, avatarId] of attendeeNames.slice(1)) {
    const user = await User.create({
      name,
      email: `${name.toLowerCase().replace(/[^a-z]+/g, '.')}@example.com`,
      password: 'Attendee@123',
      role: 'attendee',
      avatar: `https://i.pravatar.cc/300?img=${avatarId}`,
      title: 'Community Member',
      consentAt: new Date(),
    });
    attendees.push(user);
  }

  const expoSeeds = [
    {
      title: 'Nova Future Expo 2027',
      tagline: 'Where AI, robotics and human ambition converge.',
      description:
        'Three days of breakthrough demos, candid keynotes and the people building what comes next. Nova Future Expo brings together 200+ exhibitors across AI, robotics, mobility and climate tech, with hands-on labs, founder office hours and an evening rooftop mixer. Whether you are scouting a partner, hiring, or simply curious, this is the room to be in.',
      theme: 'Artificial Intelligence',
      category: 'Technology Expo',
      tags: ['AI', 'Robotics', 'Mobility', 'Startups'],
      coverImage: img('photo-1540575467063-178a50c2df87'),
      logo: 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?auto=format&fit=crop&w=300&q=80',
      startDate: daysFromNow(21, 9),
      endDate: daysFromNow(23, 18),
      venue: {
        name: 'The Pier Convention Center',
        address: 'Pier 27, The Embarcadero',
        city: 'San Francisco',
        country: 'United States',
        mapUrl: 'https://maps.google.com/?q=Pier+27+San+Francisco',
      },
      status: 'published',
      capacity: 1200,
      ticketPrice: 149,
      website: 'https://novafuture.example.com',
      highlights: [
        '120+ live demos across 4 halls',
        'Founder office hours with 40 VCs',
        'Robotics arena & nightly mixer',
      ],
      isFeatured: true,
      views: 1820,
    },
    {
      title: 'Design Systems Summit',
      tagline: 'The craft of making software feel inevitable.',
      description:
        'A boutique, single-track summit for product designers, engineers and design ops leads. Expect deep dives into design tokens, accessibility at scale, motion systems and the messy human side of design decisions. Workshops are capped at 30 seats for real conversation.',
      theme: 'Design',
      category: 'Design Summit',
      tags: ['Design Systems', 'UX', 'Accessibility', 'Motion'],
      coverImage: img('photo-1552664730-d307ca884978'),
      logo: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?auto=format&fit=crop&w=300&q=80',
      startDate: daysFromNow(45, 10),
      endDate: daysFromNow(46, 17),
      venue: {
        name: 'The Glasshouse',
        address: '660 12th Avenue',
        city: 'New York',
        country: 'United States',
        mapUrl: 'https://maps.google.com/?q=The+Glasshouse+NYC',
      },
      status: 'published',
      capacity: 500,
      ticketPrice: 99,
      website: 'https://designsystems.example.com',
      highlights: ['Single track, zero fluff', 'Hands-on token workshop', 'Portfolio reviews'],
      isFeatured: true,
      views: 940,
    },
    {
      title: 'Climate Tech Week',
      tagline: 'Capital, science and policy in the same room.',
      description:
        'Climate Tech Week is the meeting point for founders, investors, utilities and city planners shipping the energy transition. Two days of demos, procurement matchmaking and policy roundtables, plus a field trip to a live microgrid.',
      theme: 'Climate',
      category: 'Trade Show',
      tags: ['Climate', 'Energy', 'Policy', 'Hardware'],
      coverImage: img('photo-1473341304170-971dccb5ac1e'),
      logo: 'https://images.unsplash.com/photo-1497435334941-8c899ee9e8e9?auto=format&fit=crop&w=300&q=80',
      startDate: daysFromNow(70, 9),
      endDate: daysFromNow(71, 18),
      venue: {
        name: 'Harbor Expo Hall',
        address: '1 Harbor Way',
        city: 'Boston',
        country: 'United States',
        mapUrl: 'https://maps.google.com/?q=Harbor+Expo+Boston',
      },
      status: 'published',
      capacity: 800,
      ticketPrice: 129,
      website: 'https://climateweek.example.com',
      highlights: ['Microgrid field trip', 'Procurement 1:1s', 'Climate founder pitch night'],
      isFeatured: false,
      views: 610,
    },
    {
      title: 'Cloud Ops Live',
      tagline: 'Reliability is a team sport.',
      description:
        'An operations-first expo for SREs, platform teams and cloud architects. Incident war-room simulations, observability deep dives, and vendor-neutral benchmarks. Companion CFP opens in spring.',
      theme: 'Cloud',
      category: 'Conference',
      tags: ['Cloud', 'SRE', 'Platform', 'Security'],
      coverImage: img('photo-1451187580459-43490279c0fa'),
      logo: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=300&q=80',
      startDate: daysFromNow(-40, 9),
      endDate: daysFromNow(-38, 18),
      venue: {
        name: 'Summit Hall',
        address: '500 Market Street',
        city: 'Seattle',
        country: 'United States',
        mapUrl: 'https://maps.google.com/?q=Summit+Hall+Seattle',
      },
      status: 'completed',
      capacity: 600,
      ticketPrice: 89,
      highlights: ['War-room simulation', 'Vendor-neutral benchmarks', 'SRE career fair'],
      isFeatured: false,
      views: 2380,
    },
  ];

  const expos = [];
  for (const seed of expoSeeds) {
    const expo = await Expo.create({ ...seed, organizer: organizer._id });
    expos.push(expo);
  }

  const hallFor = (index) => ['North Hall', 'Central Hall', 'Innovation Hall'][index % 3];
  const sizeFor = (index) => ['small', 'medium', 'large', 'premium'][index % 4];

  const allBooths = [];
  const boothApplicationSeeds = [];

  for (let expoIndex = 0; expoIndex < expos.length; expoIndex += 1) {
    const expo = expos[expoIndex];
    const rows = expoIndex === 1 ? 4 : 5;
    const perRow = 8;

    for (let row = 0; row < rows; row += 1) {
      for (let col = 0; col < perRow; col += 1) {
        const index = row * perRow + col;
        const size = sizeFor(index);
        const status =
          expoIndex === 0 && index < 18
            ? 'allocated'
            : expoIndex === 0 && index < 20
              ? 'pending'
              : expoIndex === 1 && index < 7
                ? 'allocated'
                : expoIndex === 3
                  ? 'allocated'
                  : index % 11 === 0
                    ? 'blocked'
                    : 'available';

        const booth = await Booth.create({
          expo: expo._id,
          code: `${String.fromCharCode(65 + row)}-${String(col + 1).padStart(2, '0')}`,
          hall: hallFor(row),
          size,
          price: { small: 1200, medium: 2400, large: 4200, premium: 6800 }[size],
          status,
          description: `${size === 'premium' ? 'Corner premium booth' : 'Premium modular booth'} with power, lighting and storage.`,
          features:
            size === 'premium'
              ? ['Corner placement', 'Double frontage', 'Private meeting room']
              : ['Power & lighting', 'Storage locker', 'Wifi'],
          position: { x: (col % 8) * 1.45, y: row * 2.1, w: size === 'premium' ? 1.35 : 1.25, h: 1.7 },
          views: Math.floor(Math.random() * 260),
        });
        allBooths.push(booth);
        if (['pending', 'allocated'].includes(status)) {
          boothApplicationSeeds.push({ booth, expo, expoIndex });
        }
      }
    }
  }

  const exhibitorApps = [];
  const assignedBooths = [];

  // Nova Robotics is the primary demo exhibitor: approved at expo 0, pending at expo 1.
  const primaryExpoBooths = allBooths.filter((booth) => String(booth.expo) === String(expos[0]._id));
  const primaryApprovedBooth = primaryExpoBooths.find((booth) => booth.status === 'allocated');
  const primaryApp = await Application.create({
    expo: expos[0]._id,
    exhibitor: exhibitorUsers[0]._id,
    companyName: exhibitorUsers[0].company.name,
    contactName: exhibitorUsers[0].name,
    contactEmail: exhibitorUsers[0].email,
    phone: exhibitorUsers[0].phone,
    website: exhibitorUsers[0].company.website,
    category: exhibitorUsers[0].company.category,
    description:
      'Nova Robotics builds collaborative robots and the operating system that ties them together. At Nova Future Expo we are unveiling Atlas Arm v3 and live swarm demos.',
    products: exhibitorUsers[0].company.products,
    documents: [],
    boothPreference: { size: 'premium', hall: 'North Hall' },
    requestedBooth: primaryApprovedBooth._id,
    booth: primaryApprovedBooth._id,
    status: 'approved',
    reviewNote: 'Wonderful product line — placing you at the front of the hall.',
    reviewedBy: organizer._id,
    reviewedAt: new Date(),
  });
  await Booth.updateOne(
    { _id: primaryApprovedBooth._id },
    {
      $set: {
        exhibitor: exhibitorUsers[0]._id,
        application: primaryApp._id,
        reservedBy: null,
        products: ['Atlas Arm v3', 'NovaOS 2.0', 'Swarm Drones'],
        staff: [
          { name: 'Lena Park', role: 'Head of Partnerships', email: 'exhibitor@eventsphere.io' },
          { name: 'Kai Moreno', role: 'Robotics Engineer', email: 'kai@novarobotics.example.com' },
        ],
      },
    },
  );
  exhibitorApps.push(primaryApp);
  assignedBooths.push(primaryApprovedBooth);

  // Pending application + held booth at Design Systems Summit.
  const designBooth = allBooths.find(
    (booth) => String(booth.expo) === String(expos[1]._id) && booth.status === 'allocated',
  );
  if (designBooth) {
    await Booth.updateOne(
      { _id: designBooth._id },
      { $set: { status: 'pending', reservedBy: exhibitorUsers[0]._id, exhibitor: null } },
    );
    const app = await Application.create({
      expo: expos[1]._id,
      exhibitor: exhibitorUsers[0]._id,
      companyName: exhibitorUsers[0].company.name,
      contactName: exhibitorUsers[0].name,
      contactEmail: exhibitorUsers[0].email,
      phone: exhibitorUsers[0].phone,
      website: exhibitorUsers[0].company.website,
      category: 'Robotics',
      description: 'We would love to demo Atlas Arm in the accessibility lab.',
      products: ['Atlas Arm v3', 'NovaOS 2.0'],
      boothPreference: { size: 'large', hall: 'Central Hall' },
      requestedBooth: designBooth._id,
      status: 'pending',
    });
    await Booth.updateOne({ _id: designBooth._id }, { $set: { application: app._id } });
    exhibitorApps.push(app);
  }

  // Other exhibitors approved across expos.
  const otherCompanies = exhibitorUsers.slice(1);
  const assignedIds = new Set(assignedBooths.map((booth) => String(booth._id)));
  const approvedBooths = allBooths.filter(
    (booth) => booth.status === 'allocated' && !assignedIds.has(String(booth._id)),
  );
  let boothCursor = 0;

  for (const company of otherCompanies) {
    const expo = expos[0];
    let booth = approvedBooths[boothCursor % approvedBooths.length];
    boothCursor += 1;
    if (
      !booth ||
      String(booth.expo) !== String(expo._id) ||
      booth.exhibitor ||
      assignedIds.has(String(booth._id))
    ) {
      booth = allBooths.find(
        (item) =>
          String(item.expo) === String(expo._id) &&
          item.status === 'allocated' &&
          !item.exhibitor &&
          !assignedIds.has(String(item._id)),
      );
    }
    if (!booth) continue;
    assignedIds.add(String(booth._id));

    const productPool = company.company.products;
    const app = await Application.create({
      expo: expo._id,
      exhibitor: company._id,
      companyName: company.company.name,
      contactName: company.name,
      contactEmail: company.email,
      phone: company.phone,
      website: company.company.website,
      category: company.company.category,
      description: `${company.company.name} — ${company.company.description}`,
      products: productPool,
      boothPreference: { size: booth.size, hall: booth.hall },
      requestedBooth: booth._id,
      booth: booth._id,
      status: 'approved',
      reviewedBy: organizer._id,
      reviewedAt: new Date(),
    });
    await Booth.updateOne(
      { _id: booth._id },
      {
        $set: {
          exhibitor: company._id,
          application: app._id,
          products: productPool,
          staff: [{ name: company.name, role: 'Partnerships Lead', email: company.email }],
        },
      },
    );
    exhibitorApps.push(app);
    assignedBooths.push(booth);
  }

  // A few pending + rejected applications for the admin inbox.
  const pendingCompanies = [exhibitorUsers[3], exhibitorUsers[5]];
  for (const company of pendingCompanies) {
    const candidate = await Booth.findOne({
      expo: expos[2]._id,
      status: 'available',
      exhibitor: null,
    });
    const app = await Application.create({
      expo: expos[2]._id,
      exhibitor: company._id,
      companyName: company.company.name,
      contactName: company.name,
      contactEmail: company.email,
      phone: company.phone,
      website: company.company.website,
      category: company.company.category,
      description: `${company.company.name} would like to exhibit at Climate Tech Week.`,
      products: company.company.products,
      documents: [],
      boothPreference: { size: candidate?.size || 'medium', hall: candidate?.hall || 'Main Hall' },
      requestedBooth: candidate?._id || null,
      status: 'pending',
    });
    if (candidate) {
      await Booth.updateOne(
        { _id: candidate._id },
        { $set: { status: 'pending', reservedBy: company._id, application: app._id } },
      );
    }
    exhibitorApps.push(app);
  }

  const rejectedCompany = exhibitorUsers[7];
  const rejectedApp = await Application.create({
    expo: expos[2]._id,
    exhibitor: rejectedCompany._id,
    companyName: rejectedCompany.company.name,
    contactName: rejectedCompany.name,
    contactEmail: rejectedCompany.email,
    category: rejectedCompany.company.category,
    description: 'Requesting a large booth near the main stage.',
    products: rejectedCompany.company.products,
    boothPreference: { size: 'large', hall: 'Main Hall' },
    status: 'rejected',
    reviewNote: 'Booth inventory for this size is fully allocated. We can offer a medium booth instead.',
    reviewedBy: organizer._id,
    reviewedAt: new Date(),
  });
  exhibitorApps.push(rejectedApp);

  // Sessions
  const sessionTemplates = [
    {
      title: 'Opening Keynote: The Next Interface',
      track: 'Keynote',
      description:
        'A look at how AI, spatial computing and ambient sensors are collapsing the distance between intent and action.',
      hall: 'Main Stage',
      speaker: {
        name: 'Dr. Amara Osei',
        role: 'Chief Scientist',
        company: 'Lumen AI',
        avatar: 'https://i.pravatar.cc/300?img=47',
        bio: 'Researcher turned product leader working on human-AI collaboration.',
      },
      day: 0,
      startHour: 9,
      endHour: 10,
      capacity: 400,
    },
    {
      title: 'Robots in the Wild: Lessons from 10,000 Deployments',
      track: 'Robotics',
      description:
        'What actually breaks when robots leave the lab? Field notes from warehouses, farms and hospitals.',
      hall: 'North Stage',
      speaker: {
        name: 'Lena Park',
        role: 'Head of Partnerships',
        company: 'Nova Robotics',
        avatar: 'https://i.pravatar.cc/300?img=32',
        bio: 'Ships collaborative robots into messy real-world environments.',
      },
      day: 0,
      startHour: 11,
      endHour: 12,
      capacity: 220,
    },
    {
      title: 'Designing Trust into Autonomous Systems',
      track: 'Design',
      description:
        'Patterns for communicating uncertainty, handoff and recovery in autonomous products.',
      hall: 'Innovation Lab',
      speaker: {
        name: 'Iris Chen',
        role: 'Founder',
        company: 'Pixel Forge',
        avatar: 'https://i.pravatar.cc/300?img=25',
      },
      day: 0,
      startHour: 13,
      endHour: 14,
      capacity: 120,
    },
    {
      title: 'Mobility After the App',
      track: 'Mobility',
      description:
        'Autonomous fleets, curb management and the quiet rewiring of city infrastructure.',
      hall: 'Main Stage',
      speaker: {
        name: 'Sofia Mendes',
        role: 'VP Product',
        company: 'Aether Mobility',
        avatar: 'https://i.pravatar.cc/300?img=45',
      },
      day: 1,
      startHour: 10,
      endHour: 11,
      capacity: 300,
    },
    {
      title: 'Climate Capital: Where the Money Is Moving',
      track: 'Climate',
      description: 'A candid panel on project finance, hardware margins and patient capital.',
      hall: 'South Stage',
      speaker: {
        name: 'Theo Alvarez',
        role: 'Founder',
        company: 'Verdant Grid',
        avatar: 'https://i.pravatar.cc/300?img=13',
      },
      day: 1,
      startHour: 12,
      endHour: 13,
      capacity: 180,
    },
    {
      title: 'Live Demo Arena: 20 Startups in 60 Minutes',
      track: 'Showcase',
      description: 'Rapid-fire demos from the next cohort of frontier startups. Audience votes decide the winner.',
      hall: 'Main Stage',
      speaker: {
        name: 'Marcus Reed',
        role: 'Head of Events',
        company: 'EventSphere',
        avatar: 'https://i.pravatar.cc/300?img=12',
      },
      day: 1,
      startHour: 15,
      endHour: 16,
      capacity: 500,
    },
    {
      title: 'Closing Party & Awards',
      track: 'Networking',
      description: 'Rooftop drinks, DJ set and the Nova Future awards.',
      hall: 'Skyline Terrace',
      speaker: {
        name: 'EventSphere Team',
        role: 'Hosts',
        company: 'EventSphere',
        avatar: 'https://i.pravatar.cc/300?img=47',
      },
      day: 2,
      startHour: 18,
      endHour: 21,
      capacity: 800,
    },
  ];

  const attendingSessions = [];
  for (const expoIndex of [0, 3]) {
    const expo = expos[expoIndex];
    for (const template of sessionTemplates) {
      if (expoIndex === 0) {
        const startTime = at(expo.startDate, template.day, template.startHour);
        const session = await Session.create({
          expo: expo._id,
          title: template.title,
          description: template.description,
          track: template.track,
          speaker: template.speaker,
          startTime,
          endTime: new Date(startTime.getTime() + (template.endHour - template.startHour) * 60 * 60 * 1000),
          hall: template.hall,
          capacity: template.capacity,
          tags: [template.track, 'Featured'],
          status: expoIndex === 3 ? 'completed' : 'scheduled',
          attendees: attendees
            .filter((_, index) => (index + template.day) % 3 === 0)
            .slice(0, Math.min(14, attendees.length))
            .map((user) => user._id),
          bookmarks: attendees.slice(0, 6).map((user) => user._id),
        });
        attendingSessions.push(session);
      } else {
        const startTime = at(expo.startDate, Math.min(1, template.day), template.startHour);
        const session = await Session.create({
          expo: expo._id,
          title: template.title.replace('Opening Keynote: ', ''),
          description: template.description,
          track: template.track,
          speaker: template.speaker,
          startTime,
          endTime: new Date(startTime.getTime() + 60 * 60 * 1000),
          hall: template.hall,
          capacity: template.capacity,
          status: 'completed',
          attendees: attendees.slice(0, 9).map((user) => user._id),
        });
        attendingSessions.push(session);
      }
    }
  }

  // Sessions for Design Systems Summit and Climate Tech Week.
  const secondarySessions = [
    {
      expoIndex: 1,
      title: 'Tokens at Scale: One Source of Truth',
      track: 'Design Systems',
      day: 0,
      startHour: 10,
      endHour: 11,
      hall: 'Main Stage',
      speaker: { name: 'Mina Rossi', role: 'Design Lead', company: 'Helio Studio', avatar: 'https://i.pravatar.cc/300?img=49' },
      capacity: 150,
      description: 'How to evolve a token architecture without breaking a thousand screens.',
    },
    {
      expoIndex: 1,
      title: 'Accessibility Is a Design System Problem',
      track: 'Accessibility',
      day: 0,
      startHour: 12,
      endHour: 13,
      hall: 'Workshop Room',
      speaker: { name: 'Sara Haddad', role: 'Accessibility Engineer', company: 'Independent', avatar: 'https://i.pravatar.cc/300?img=38' },
      capacity: 90,
      description: 'A practical audit playbook for teams shipping fast.',
    },
    {
      expoIndex: 1,
      title: 'Motion That Means Something',
      track: 'Motion',
      day: 1,
      startHour: 11,
      endHour: 12,
      hall: 'Screening Room',
      speaker: { name: 'Iris Chen', role: 'Founder', company: 'Pixel Forge', avatar: 'https://i.pravatar.cc/300?img=25' },
      capacity: 80,
      description: 'Choreography for product teams: timing, easing and restraint.',
    },
    {
      expoIndex: 2,
      title: 'Procurement Matchmaking Breakfast',
      track: 'Networking',
      day: 0,
      startHour: 9,
      endHour: 10,
      hall: 'Harbor Lounge',
      speaker: { name: 'Theo Alvarez', role: 'Founder', company: 'Verdant Grid', avatar: 'https://i.pravatar.cc/300?img=13' },
      capacity: 120,
      description: 'Structured introductions between utilities and climate hardware teams.',
    },
    {
      expoIndex: 2,
      title: 'The Microgrid Field Trip',
      track: 'Field Trip',
      day: 1,
      startHour: 14,
      endHour: 17,
      hall: 'Departure Lobby',
      speaker: { name: 'Emil Novak', role: 'CTO', company: 'Stratos Cloud', avatar: 'https://i.pravatar.cc/300?img=59' },
      capacity: 40,
      description: 'Bus tour of a live microgrid with the engineers who run it.',
    },
  ];

  for (const seed of secondarySessions) {
    const expo = expos[seed.expoIndex];
    const startTime = at(expo.startDate, seed.day, seed.startHour);
    const session = await Session.create({
      expo: expo._id,
      title: seed.title,
      description: seed.description,
      track: seed.track,
      speaker: seed.speaker,
      startTime,
      endTime: new Date(startTime.getTime() + (seed.endHour - seed.startHour || 1) * 60 * 60 * 1000),
      hall: seed.hall,
      capacity: seed.capacity,
      tags: [seed.track],
      attendees: attendees.slice(0, 7).map((user) => user._id),
      bookmarks: attendees.slice(2, 8).map((user) => user._id),
    });
    attendingSessions.push(session);
  }

  // Session registrations
  for (const session of attendingSessions) {
    for (const userId of session.attendees) {
      await SessionRegistration.create({ session: session._id, attendee: userId });
    }
  }

  // Event registrations
  for (const expoIndex of [0, 1, 2, 3]) {
    const expo = expos[expoIndex];
    const pool = expoIndex === 0 ? attendees : attendees.slice(0, expoIndex === 1 ? 8 : 12);
    for (const user of pool) {
      await EventRegistration.create({
        expo: expo._id,
        attendee: user._id,
        ticketType: user._id === attendee._id ? 'vip' : 'general',
        status: user._id === attendee._id ? 'confirmed' : 'confirmed',
      });
    }
  }

  // Conversations: attendee ↔ Nova, attendee ↔ organizer, exhibitor ↔ neighbor.
  const createConversation = async (userA, userB, subject, messages, expo = null) => {
    const conversation = await Conversation.create({
      participants: [userA._id, userB._id],
      expo,
      subject,
    });
    let last;
    for (const entry of messages) {
      const sender = entry.from === 'a' ? userA : userB;
      last = await Message.create({
        conversation: conversation._id,
        sender: sender._id,
        text: entry.text,
        readBy: [sender._id, userA._id, userB._id],
        createdAt: new Date(Date.now() - (messages.length - messages.indexOf(entry)) * 3600 * 1000),
        updatedAt: new Date(Date.now() - (messages.length - messages.indexOf(entry)) * 3600 * 1000),
      });
    }
    await Conversation.updateOne(
      { _id: conversation._id },
      { $set: { lastMessage: { text: last.text, sender: last.sender, at: last.createdAt } } },
    );
    return conversation;
  };

  await createConversation(
    attendee,
    exhibitorUsers[0],
    'Meeting at Nova Future Expo',
    [
      { from: 'a', text: 'Hi Lena! I loved the Atlas Arm preview. Are you running demos on day two?' },
      { from: 'b', text: 'Hey Ethan — yes, booth A-01 all day. I can save you a slot at 2pm if you like.' },
      { from: 'a', text: 'That would be perfect. I am bringing two colleagues from our hardware team.' },
    ],
    expos[0]._id,
  );

  await createConversation(
    attendee,
    organizer,
    'Accessibility at Design Systems Summit',
    [
      { from: 'a', text: 'Hi Marcus, will the Design Systems Summit have live captions on all talks?' },
      { from: 'b', text: 'Yes — all sessions are captioned live, and the workshop room is step-free. Anything specific we can arrange?' },
      { from: 'a', text: 'That is great. I will flag it in my agenda. Thank you!' },
    ],
    expos[1]._id,
  );

  await createConversation(
    exhibitorUsers[0],
    exhibitorUsers[1],
    'Neighbouring booths',
    [
      { from: 'a', text: 'Devon! Looks like we are neighbours at Nova Future. Want to co-host a joint demo hour?' },
      { from: 'b', text: 'Absolutely. We can bring the Vision Grid setup — robotics plus computer vision is a nice story.' },
    ],
    expos[0]._id,
  );

  // Notifications
  await Notification.insertMany([
    {
      user: attendee._id,
      type: 'success',
      title: 'Your VIP ticket is confirmed',
      message: 'Nova Future Expo 2027 · ticket TKT-DEMO2027.',
      link: '/app/agenda',
      read: false,
    },
    {
      user: attendee._id,
      type: 'warning',
      title: 'Session starts in 2 days',
      message: '“Opening Keynote: The Next Interface” is on your agenda.',
      link: '/app/agenda',
      read: false,
    },
    {
      user: attendee._id,
      type: 'message',
      title: 'New message from Lena Park',
      message: 'I can save you a slot at 2pm if you like.',
      link: '/app/messages',
      read: true,
    },
    {
      user: exhibitorUsers[0]._id,
      type: 'success',
      title: 'Application approved',
      message: 'Nova Future Expo approved your application. Booth A-01 is yours.',
      link: '/app/exhibitor/applications',
      read: false,
    },
    {
      user: exhibitorUsers[0]._id,
      type: 'info',
      title: 'Pending review',
      message: 'Design Systems Summit is reviewing your booth request.',
      link: '/app/exhibitor/applications',
      read: false,
    },
    {
      user: admin._id,
      type: 'system',
      title: 'New feedback received',
      message: 'An attendee reported a mobile navigation issue.',
      link: '/app/admin/feedback',
      read: false,
    },
  ]);

  // Feedback
  await Feedback.insertMany([
    {
      user: attendee._id,
      category: 'bug',
      subject: 'Floor plan zoom on mobile',
      message:
        'On a small phone the floor plan is hard to read. Pinch-to-zoom would make navigating the halls much easier.',
      rating: 4,
      status: 'new',
    },
    {
      user: exhibitorUsers[1]._id,
      category: 'feature',
      subject: 'Export leads as CSV',
      message:
        'It would be great to export the people who visited our booth as a CSV for follow-up after the expo.',
      rating: 5,
      status: 'reviewing',
      adminNote: 'Planned for the next release alongside richer booth analytics.',
    },
    {
      user: attendees[4]._id,
      category: 'compliment',
      subject: 'Smooth registration',
      message: 'The session booking flow was the fastest I have used at any conference. Well done!',
      rating: 5,
      status: 'resolved',
    },
  ]);

  await Expo.updateMany({}, { $inc: { views: 37 } });
  await Booth.updateMany({}, { $inc: { views: 11 } });

  console.log(
    `[seed] done: ${await User.countDocuments()} users, ${expos.length} expos, ${allBooths.length} booths, ${await Session.countDocuments()} sessions`,
  );
  return true;
}
