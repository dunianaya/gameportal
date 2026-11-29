require('dotenv').config();
const { Console, GameLink, associateAll } = require('../src/models');
const { connectDB } = require('../src/config/db');

// Daftar 26 Console Lengkap dengan Logo CDN Resmi:
const consolesList = [
  // 1. PS1
  {
    slug: 'ps1',
    name: 'PlayStation 1 (PSX)',
    shortName: 'PS1',
    manufacturer: 'Sony',
    generation: '32-bit CD-ROM (Gen 5)',
    releaseYear: 1994,
    description: 'Konsol revolusioner dari Sony yang mempopulerkan era grafis 3D poligon dan audio CD interaktif.',
    logoUrl: './images/consoles/ps1.svg',
    coverImage: 'https://images.unsplash.com/photo-1526509867162-5b0c0d1b4b33?auto=format&fit=crop&w=800&q=80',
    themeColor: '#3b82f6',
    accentColor: '#f43f5e',
    sortOrder: 1,
    defaultIframeUrl: 'https://www.retrogames.cc/embed/41738-tekken-3.html',
    games: [
      {
        title: 'Tekken 3',
        embedUrl: 'https://www.retrogames.cc/embed/41738-tekken-3.html',
        genre: 'Fighting',
        rating: 5.0,
        isFeatured: true,
        description: 'Pertarungan King of Iron Fist Tournament 3 dengan Jin Kazama, Eddy Gordo, dan Paul Phoenix.',
      },
      {
        title: 'Crash Bandicoot 3: Warped',
        embedUrl: 'https://www.retrogames.cc/embed/40608-crash-bandicoot-3-warped.html',
        genre: 'Platformer',
        rating: 4.9,
        isFeatured: false,
        description: 'Petualangan melintasi lorong waktu menghentikan Dr. Neo Cortex dan Uka Uka.',
      },
      {
        title: 'Pepsiman',
        embedUrl: 'https://www.retrogames.cc/embed/41459-pepsiman.html',
        genre: 'Action Runner',
        rating: 4.8,
        isFeatured: false,
        description: 'Maskot legendaris paling membekas di rental PS1 era 90-an.',
      },
    ],
  },

  // 2. PS2
  {
    slug: 'ps2',
    name: 'PlayStation 2',
    shortName: 'PS2',
    manufacturer: 'Sony',
    generation: '128-bit Emotion Engine (Gen 6)',
    releaseYear: 2000,
    description: 'Konsol video game terlaris sepanjang masa dengan perpustakaan judul paling masif dan berpengaruh.',
    logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/00/PlayStation_2_logo.svg/320px-PlayStation_2_logo.svg.png',
    coverImage: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&w=800&q=80',
    themeColor: '#2563eb',
    accentColor: '#10b981',
    sortOrder: 2,
    defaultIframeUrl: 'https://emulatorgames.online/games/ps2/grand-theft-auto-san-andreas/',
    games: [
      {
        title: 'Grand Theft Auto: San Andreas',
        embedUrl: 'https://emulatorgames.online/games/ps2/grand-theft-auto-san-andreas/',
        genre: 'Open World Action',
        rating: 5.0,
        isFeatured: true,
        description: 'Kisah CJ mempertahankan Grove Street Families di seluruh penjuru San Andreas.',
      },
      {
        title: 'God of War II',
        embedUrl: 'https://emulatorgames.online/games/ps2/god-of-war-2/',
        genre: 'Hack & Slash',
        rating: 4.9,
        isFeatured: false,
        description: 'Kratos menantang Zeus dan takdir para Titan di Gunung Olympus.',
      },
      {
        title: 'Need for Speed: Most Wanted',
        embedUrl: 'https://web.nfsmwo.com/?utm_source=nfsmwo.com&utm_medium=hero&utm_campaign=mwo-website',
        externalUrl: 'https://web.nfsmwo.com/?utm_source=nfsmwo.com&utm_medium=hero&utm_campaign=mwo-website',
        coverImage: './images/games/nfsmw.jpg',
        genre: 'Street Racing',
        rating: 5.0,
        isFeatured: true,
        description: 'Balapan jalanan legendaris kejar-kejaran dengan polisi dan menaklukkan Blacklist di Rockport City.',
      },
      {
        title: 'Dragon Ball Z: Budokai Tenkaichi 3',
        embedUrl: 'https://dragonballbt3.online/runtime.html?hud=1&embedded=1&lang=en&env=BT3_SCALE%3D1%2CBT3_INTERP%3D0',
        externalUrl: 'https://dragonballbt3.online/runtime.html?hud=1&embedded=1&lang=en&env=BT3_SCALE%3D1%2CBT3_INTERP%3D0',
        coverImage: './images/games/budokai3.jpg',
        genre: 'Anime Fighting',
        rating: 5.0,
        isFeatured: true,
        description: 'Pertarungan 3D arena Dragon Ball Z dengan lebih dari 160 karakter ikonik.',
      },
    ],
  },

  // 3. PS3
  {
    slug: 'ps3',
    name: 'PlayStation 3',
    shortName: 'PS3',
    manufacturer: 'Sony',
    generation: 'Cell Broadband HD (Gen 7)',
    releaseYear: 2006,
    description: 'Era High Definition, Blu-ray Disc, serta storytelling sinematik kelas dunia.',
    logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/05/PlayStation_3_logo_%282009%29.svg/320px-PlayStation_3_logo_%282009%29.svg.png',
    coverImage: 'https://images.unsplash.com/photo-1486401899868-0e435ed85128?auto=format&fit=crop&w=800&q=80',
    themeColor: '#6366f1',
    accentColor: '#f59e0b',
    sortOrder: 3,
    defaultIframeUrl: 'https://www.playretrogames.com/search?q=playstation+3',
    games: [
      {
        title: 'The Last of Us',
        embedUrl: 'https://www.playretrogames.com/search?q=the+last+of+us',
        genre: 'Survival Action',
        rating: 5.0,
        isFeatured: true,
        description: 'Kisah emosional Joel dan Ellie melintasi Amerika yang terjangkit wabah jamur.',
      },
    ],
  },

  // 4. PSP
  {
    slug: 'psp',
    name: 'PlayStation Portable',
    shortName: 'PSP',
    manufacturer: 'Sony',
    generation: 'Widescreen Handheld (Gen 7)',
    releaseYear: 2004,
    description: 'Handheld berlayar TFT 16:9 pertama Sony yang membawa kualitas konsol rumahan ke dalam saku.',
    logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0d/PSP_Logo.svg/320px-PSP_Logo.svg.png',
    coverImage: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=800&q=80',
    themeColor: '#0ea5e9',
    accentColor: '#ec4899',
    sortOrder: 4,
    defaultIframeUrl: 'https://www.retrogames.cc/embed/41738-tekken-3.html',
    games: [
      {
        title: 'Tekken: Dark Resurrection',
        embedUrl: 'https://www.retrogames.cc/embed/41738-tekken-3.html',
        genre: 'Fighting',
        rating: 4.9,
        isFeatured: true,
        description: 'Pertarungan arcade portabel dengan visual tajam 60 FPS.',
      },
    ],
  },

  // 5. Game Boy
  {
    slug: 'game-boy',
    name: 'Game Boy (Original)',
    shortName: 'Game Boy',
    manufacturer: 'Nintendo',
    generation: '8-bit Monochrome Handheld (Gen 4)',
    releaseYear: 1989,
    description: 'Konsol genggam legendaris karya Gunpei Yokoi dengan layar monokrom kehijauan dan ketahanan baterai luar biasa.',
    logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2b/Game_Boy_logo.svg/320px-Game_Boy_logo.svg.png',
    coverImage: 'https://images.unsplash.com/photo-1531525645387-7f14be1bdbbd?auto=format&fit=crop&w=800&q=80',
    themeColor: '#84cc16',
    accentColor: '#475569',
    sortOrder: 5,
    defaultIframeUrl: 'https://www.retrogames.cc/embed/11003-tetris-japan.html',
    games: [
      {
        title: 'Tetris (Game Boy)',
        embedUrl: 'https://www.retrogames.cc/embed/11003-tetris-japan.html',
        genre: 'Puzzle',
        rating: 5.0,
        isFeatured: true,
        description: 'Game paling ikonik sepanjang masa dengan musik Korobeiniki yang tak terlupakan.',
      },
      {
        title: 'Pokémon Red Version',
        embedUrl: 'https://www.retrogames.cc/embed/10985-pokemon-red-version.html',
        genre: 'RPG',
        rating: 4.9,
        isFeatured: false,
        description: 'Awal mula fenomena Pokémon bersama Pikachu, Charmander, dan Mewtwo.',
      },
    ],
  },

  // 6. Game Boy Color
  {
    slug: 'game-boy-color',
    name: 'Game Boy Color',
    shortName: 'Game Boy Color',
    manufacturer: 'Nintendo',
    generation: '8-bit Color Handheld (Gen 5)',
    releaseYear: 1998,
    description: 'Evolusi penuh warna dari Game Boy dengan prosesor dua kali lebih cepat dan backward compatibility.',
    logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c5/Game_Boy_Color_logo.svg/320px-Game_Boy_Color_logo.svg.png',
    coverImage: 'https://images.unsplash.com/photo-1531525645387-7f14be1bdbbd?auto=format&fit=crop&w=800&q=80',
    themeColor: '#06b6d4',
    accentColor: '#f43f5e',
    sortOrder: 6,
    defaultIframeUrl: 'https://www.retrogames.cc/embed/10974-pokemon-crystal-version.html',
    games: [
      {
        title: 'Pokémon Crystal Version',
        embedUrl: 'https://www.retrogames.cc/embed/10974-pokemon-crystal-version.html',
        genre: 'RPG',
        rating: 4.9,
        isFeatured: true,
        description: 'Edisi definitif region Johto & Kanto dengan animasi sprite Pokémon pertama.',
      },
    ],
  },

  // 7. Game Boy Advance
  {
    slug: 'game-boy-advance',
    name: 'Game Boy Advance',
    shortName: 'Game Boy Advance',
    manufacturer: 'Nintendo',
    generation: '32-bit Handheld (Gen 6)',
    releaseYear: 2001,
    description: 'Monster 32-bit genggam Nintendo dengan ribuan mahakarya RPG dan platformer pixel art terindah.',
    logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/52/Game_Boy_Advance_logo.svg/320px-Game_Boy_Advance_logo.svg.png',
    coverImage: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=800&q=80',
    themeColor: '#7c3aed',
    accentColor: '#38bdf8',
    sortOrder: 7,
    defaultIframeUrl: 'https://www.retrogames.cc/embed/26197-pokemon-emerald-version.html',
    games: [
      {
        title: 'Pokémon Emerald Version',
        embedUrl: 'https://www.retrogames.cc/embed/26197-pokemon-emerald-version.html',
        genre: 'RPG',
        rating: 5.0,
        isFeatured: true,
        description: 'Petualangan Hoenn melawan Team Magma dan Aqua bersama Rayquaza.',
      },
      {
        title: 'Castlevania: Aria of Sorrow',
        embedUrl: 'https://www.retrogames.cc/embed/26084-castlevania-aria-of-sorrow.html',
        genre: 'Metroidvania',
        rating: 4.9,
        isFeatured: false,
        description: 'Sistem Tactical Soul mendalam di kastil Drakula.',
      },
    ],
  },

  // 8. Game Gear
  {
    slug: 'game-gear',
    name: 'SEGA Game Gear',
    shortName: 'Game Gear',
    manufacturer: 'SEGA',
    generation: '8-bit Color Backlit Handheld (Gen 4)',
    releaseYear: 1990,
    description: 'Handheld berlayar warna backlit pertama dari SEGA sebagai pesaing utama Game Boy.',
    logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/ee/Sega_Game_Gear_logo.svg/320px-Sega_Game_Gear_logo.svg.png',
    coverImage: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=800&q=80',
    themeColor: '#0284c7',
    accentColor: '#f97316',
    sortOrder: 8,
    defaultIframeUrl: 'https://www.retrogames.cc/embed/29729-sonic-the-hedgehog-usa-europe.html',
    games: [
      {
        title: 'Sonic The Hedgehog (Game Gear)',
        embedUrl: 'https://www.retrogames.cc/embed/29729-sonic-the-hedgehog-usa-europe.html',
        genre: 'Platformer',
        rating: 4.7,
        isFeatured: true,
        description: 'Sonic berkecepatan tinggi dalam genggaman layar warna 8-bit.',
      },
    ],
  },

  // 9. SEGA 32X
  {
    slug: 'sega-32x',
    name: 'SEGA 32X',
    shortName: 'SEGA 32X',
    manufacturer: 'SEGA',
    generation: '32-bit Add-on (Gen 4/5)',
    releaseYear: 1994,
    description: 'Upgrade periferal 32-bit untuk Mega Drive yang menghadirkan kekuatan prosesor ganda Hitachi SH-2.',
    logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b5/Sega_32X_logo.svg/320px-Sega_32X_logo.svg.png',
    coverImage: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=800&q=80',
    themeColor: '#e11d48',
    accentColor: '#38bdf8',
    sortOrder: 9,
    defaultIframeUrl: 'https://www.retrogames.cc/embed/30424-knuckles-chaotix-usa.html',
    games: [
      {
        title: 'Knuckles\' Chaotix',
        embedUrl: 'https://www.retrogames.cc/embed/30424-knuckles-chaotix-usa.html',
        genre: 'Speed Platformer',
        rating: 4.8,
        isFeatured: true,
        description: 'Mekanik karet gelang ikonik bersama Knuckles dan tim Chaotix.',
      },
    ],
  },

  // 10. SEGA Mega Drive
  {
    slug: 'sega-mega-drive',
    name: 'SEGA Mega Drive / Genesis',
    shortName: 'SEGA Mega Drive',
    manufacturer: 'SEGA',
    generation: '16-bit Blast Processing (Gen 4)',
    releaseYear: 1988,
    description: 'Konsol 16-bit revolusioner pembawa moto "Blast Processing" dan rumah bagi maskot Sonic.',
    logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0e/Sega_Mega_Drive_logo.svg/320px-Sega_Mega_Drive_logo.svg.png',
    coverImage: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=800&q=80',
    themeColor: '#0369a1',
    accentColor: '#dc2626',
    sortOrder: 10,
    defaultIframeUrl: 'https://www.retrogames.cc/embed/28906-sonic-the-hedgehog-2-world.html',
    games: [
      {
        title: 'Sonic the Hedgehog 2',
        embedUrl: 'https://www.retrogames.cc/embed/28906-sonic-the-hedgehog-2-world.html',
        genre: 'Platformer',
        rating: 4.9,
        isFeatured: true,
        description: 'Debut Spin Dash dan karakter sahabat Miles "Tails" Prower.',
      },
      {
        title: 'Streets of Rage 2',
        embedUrl: 'https://www.retrogames.cc/embed/28929-streets-of-rage-2-usa.html',
        genre: 'Beat em Up',
        rating: 4.9,
        isFeatured: false,
        description: 'Beat em up terhebat dengan musik elektro legendaris Yuzo Koshiro.',
      },
    ],
  },

  // 11. SEGA Master System
  {
    slug: 'sega-master-system',
    name: 'SEGA Master System',
    shortName: 'SEGA Master System',
    manufacturer: 'SEGA',
    generation: '8-bit Cartridge (Gen 3)',
    releaseYear: 1985,
    description: 'Konsol 8-bit dari SEGA dengan palet warna lebih kaya daripada kompetitor di masanya.',
    logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/87/Sega_Master_System_logo.svg/320px-Sega_Master_System_logo.svg.png',
    coverImage: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=800&q=80',
    themeColor: '#2563eb',
    accentColor: '#f97316',
    sortOrder: 11,
    defaultIframeUrl: 'https://www.retrogames.cc/embed/30172-alex-kidd-in-miracle-world-usa-europe.html',
    games: [
      {
        title: 'Alex Kidd in Miracle World',
        embedUrl: 'https://www.retrogames.cc/embed/30172-alex-kidd-in-miracle-world-usa-europe.html',
        genre: 'Platformer',
        rating: 4.6,
        isFeatured: true,
        description: 'Pertarungan gunting-batu-kertas bos ikonik bersama maskot asli SEGA.',
      },
    ],
  },

  // 12. SEGA Saturn
  {
    slug: 'sega-saturn',
    name: 'SEGA Saturn',
    shortName: 'SEGA Saturn',
    manufacturer: 'SEGA',
    generation: '32-bit Dual CPU (Gen 5)',
    releaseYear: 1994,
    description: 'Raja game 2D sprite arcade dengan arsitektur dual processor SH-2 yang tangguh.',
    logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/16/Sega_Saturn_logo.svg/320px-Sega_Saturn_logo.svg.png',
    coverImage: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=800&q=80',
    themeColor: '#7c3aed',
    accentColor: '#eab308',
    sortOrder: 12,
    defaultIframeUrl: 'https://www.retrogames.cc/embed/41738-tekken-3.html',
    games: [
      {
        title: 'Virtua Fighter 2',
        embedUrl: 'https://www.retrogames.cc/embed/41738-tekken-3.html',
        genre: '3D Fighting',
        rating: 4.8,
        isFeatured: true,
        description: 'Revolusi pertarungan 3D 60 FPS dari Yu Suzuki.',
      },
    ],
  },

  // 13. SEGA CD
  {
    slug: 'sega-cd',
    name: 'SEGA CD (Mega-CD)',
    shortName: 'SEGA CD',
    manufacturer: 'SEGA',
    generation: '16-bit CD-ROM Add-on (Gen 4)',
    releaseYear: 1991,
    description: 'Upgrade CD-ROM pembawa era video Full Motion (FMV) dan kualitas soundtrack audio CD berkualitas tinggi.',
    logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/77/Sega_CD_logo.svg/320px-Sega_CD_logo.svg.png',
    coverImage: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=800&q=80',
    themeColor: '#1d4ed8',
    accentColor: '#38bdf8',
    sortOrder: 13,
    defaultIframeUrl: 'https://www.retrogames.cc/embed/28906-sonic-the-hedgehog-2-world.html',
    games: [
      {
        title: 'Sonic CD',
        embedUrl: 'https://www.retrogames.cc/embed/28906-sonic-the-hedgehog-2-world.html',
        genre: 'Platformer',
        rating: 4.9,
        isFeatured: true,
        description: 'Perjalanan waktu masa lalu dan masa depan untuk menyelamatkan Little Planet.',
      },
    ],
  },

  // 14. NES
  {
    slug: 'nes',
    name: 'Nintendo Entertainment System',
    shortName: 'NES',
    manufacturer: 'Nintendo',
    generation: '8-bit Famicom (Gen 3)',
    releaseYear: 1983,
    description: 'Penyelamat industri game dunia dengan D-Pad paten dan gameplay abadi.',
    logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0d/NES_logo.svg/320px-NES_logo.svg.png',
    coverImage: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=800&q=80',
    themeColor: '#dc2626',
    accentColor: '#94a3b8',
    sortOrder: 14,
    defaultIframeUrl: 'https://www.retrogames.cc/embed/16858-contra-usa.html',
    games: [
      {
        title: 'Contra (Konami Code)',
        embedUrl: 'https://www.retrogames.cc/embed/16858-contra-usa.html',
        genre: 'Run & Gun',
        rating: 4.9,
        isFeatured: true,
        description: 'Bill dan Lance melawan Red Falcon dengan 30 nyawa Konami Code.',
      },
      {
        title: 'Super Mario Bros. 3',
        embedUrl: 'https://www.retrogames.cc/embed/16843-super-mario-bros-3-usa.html',
        genre: 'Platformer',
        rating: 4.9,
        isFeatured: false,
        description: 'Puncak kejayaan platformer 8-bit NES dengan kostum Tanooki.',
      },
    ],
  },

  // 15. SNES
  {
    slug: 'snes',
    name: 'Super Nintendo Entertainment System',
    shortName: 'SNES',
    manufacturer: 'Nintendo',
    generation: '16-bit Mode 7 (Gen 4)',
    releaseYear: 1990,
    description: 'Mahakarya 16-bit dengan grafis rotasi Mode 7 dan audio chip Sony SPC700 yang megah.',
    logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2c/SNES_logo.svg/320px-SNES_logo.svg.png',
    coverImage: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=800&q=80',
    themeColor: '#ef4444',
    accentColor: '#fbbf24',
    sortOrder: 15,
    defaultIframeUrl: 'https://www.retrogames.cc/embed/20129-super-mario-world-usa.html',
    games: [
      {
        title: 'Super Mario World',
        embedUrl: 'https://www.retrogames.cc/embed/20129-super-mario-world-usa.html',
        genre: 'Platformer',
        rating: 5.0,
        isFeatured: true,
        description: 'Debut dinosaurus Yoshi di Dinosaur Land.',
      },
      {
        title: 'Chrono Trigger',
        embedUrl: 'https://www.retrogames.cc/embed/20119-chrono-trigger-usa.html',
        genre: 'JRPG',
        rating: 5.0,
        isFeatured: false,
        description: 'Karya agung RPG menjelajahi ruang dan waktu.',
      },
    ],
  },

  // 16. Nintendo DS
  {
    slug: 'nintendo-ds',
    name: 'Nintendo DS',
    shortName: 'Nintendo DS',
    manufacturer: 'Nintendo',
    generation: 'Dual-Screen Touch (Gen 7)',
    releaseYear: 2004,
    description: 'Inovasi layar ganda (Touch Screen + Stylus) yang terjual lebih dari 154 juta unit di seluruh dunia.',
    logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/af/Nintendo_DS_Logo.svg/320px-Nintendo_DS_Logo.svg.png',
    coverImage: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=800&q=80',
    themeColor: '#0284c7',
    accentColor: '#9333ea',
    sortOrder: 16,
    defaultIframeUrl: 'https://www.retrogames.cc/embed/26197-pokemon-emerald-version.html',
    games: [
      {
        title: 'New Super Mario Bros.',
        embedUrl: 'https://www.retrogames.cc/embed/26197-pokemon-emerald-version.html',
        genre: 'Platformer',
        rating: 4.8,
        isFeatured: true,
        description: 'Kembalinya petualangan 2D Mario dengan visual modern 3D.',
      },
    ],
  },

  // 17. Nintendo 3DS
  {
    slug: 'nintendo-3ds',
    name: 'Nintendo 3DS',
    shortName: 'Nintendo 3DS',
    manufacturer: 'Nintendo',
    generation: 'Glasses-Free 3D (Gen 8)',
    releaseYear: 2011,
    description: 'Handheld berteknologi efek kedalaman 3D stereoskopik tanpa butuh kacamata khusus.',
    logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/12/Nintendo_3DS_logo.svg/320px-Nintendo_3DS_logo.svg.png',
    coverImage: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=800&q=80',
    themeColor: '#e11d48',
    accentColor: '#06b6d4',
    sortOrder: 17,
    defaultIframeUrl: 'https://www.playretrogames.com/search?q=nintendo+3ds',
    games: [
      {
        title: 'Super Mario 3D Land',
        embedUrl: 'https://www.playretrogames.com/search?q=nintendo+3ds',
        genre: '3D Platformer',
        rating: 4.9,
        isFeatured: true,
        description: 'Eksplorasi level 3D dengan perspektif kedalaman nyata.',
      },
    ],
  },

  // 18. Nintendo 64
  {
    slug: 'nintendo-64',
    name: 'Nintendo 64',
    shortName: 'Nintendo 64',
    manufacturer: 'Nintendo',
    generation: '64-bit 3D Pioneer (Gen 5)',
    releaseYear: 1996,
    description: 'Pionir stik analog modern, getaran Rumble Pak, dan kamera 360 derajat di dunia 3D poligon.',
    logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/04/Nintendo_64_Logo.svg/320px-Nintendo_64_Logo.svg.png',
    coverImage: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=800&q=80',
    themeColor: '#059669',
    accentColor: '#2563eb',
    sortOrder: 18,
    defaultIframeUrl: 'https://www.retrogames.cc/embed/32112-super-mario-64-usa.html',
    games: [
      {
        title: 'Super Mario 64',
        embedUrl: 'https://www.retrogames.cc/embed/32112-super-mario-64-usa.html',
        genre: '3D Platformer',
        rating: 5.0,
        isFeatured: true,
        description: 'Lompat ke dalam lukisan kastil Princess Peach.',
      },
      {
        title: 'The Legend of Zelda: Ocarina of Time',
        embedUrl: 'https://www.retrogames.cc/embed/32119-the-legend-of-zelda-ocarina-of-time-usa.html',
        genre: 'Adventure',
        rating: 5.0,
        isFeatured: false,
        description: 'Game dengan skor ulasan tertinggi sepanjang sejarah.',
      },
    ],
  },

  // 19. Gamecube
  {
    slug: 'gamecube',
    name: 'Nintendo GameCube',
    shortName: 'Gamecube',
    manufacturer: 'Nintendo',
    generation: '128-bit Optical Disc (Gen 6)',
    releaseYear: 2001,
    description: 'Konsol bentuk kubus kompak dengan kontroler paling ergonomis favorit komunitas kompetitif Smash Bros.',
    logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d1/GameCube_logo.svg/320px-GameCube_logo.svg.png',
    coverImage: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=800&q=80',
    themeColor: '#6d28d9',
    accentColor: '#38bdf8',
    sortOrder: 19,
    defaultIframeUrl: 'https://emulatorgames.online/games/gamecube/',
    games: [
      {
        title: 'Super Smash Bros. Melee',
        embedUrl: 'https://emulatorgames.online/games/gamecube/',
        genre: 'Platform Fighter',
        rating: 5.0,
        isFeatured: true,
        description: 'Pertarungan arena berkecepatan tinggi antar karakter ikonik Nintendo.',
      },
    ],
  },

  // 20. Nintendo Switch (Diminta secara spesifik oleh user!)
  {
    slug: 'nintendo-switch',
    name: 'Nintendo Switch',
    shortName: 'Nintendo Switch',
    manufacturer: 'Nintendo',
    generation: 'Hybrid Console / Handheld (Gen 8/9)',
    releaseYear: 2017,
    description: 'Konsol hibrida inovatif Nintendo yang dapat dimainkan di TV rumah maupun dibawa bepergian portabel.',
    logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Nintendo_Switch_logo.svg/320px-Nintendo_Switch_logo.svg.png',
    coverImage: 'https://images.unsplash.com/photo-1578301978693-85fa9c0320b9?auto=format&fit=crop&w=800&q=80',
    themeColor: '#e11d48',
    accentColor: '#0ea5e9',
    sortOrder: 20,
    defaultIframeUrl: 'https://www.playretrogames.com/search?q=nintendo+switch',
    games: [
      {
        title: 'Super Mario Odyssey Online',
        embedUrl: 'https://www.playretrogames.com/search?q=mario',
        genre: '3D Platformer',
        rating: 5.0,
        isFeatured: true,
        description: 'Petualangan keliling dunia bersama topi Cappy.',
      },
    ],
  },

  // 21. Neo Geo CD
  {
    slug: 'neo-geo-cd',
    name: 'Neo Geo CD',
    shortName: 'Neo Geo CD',
    manufacturer: 'SNK',
    generation: 'Arcade at Home (Gen 4)',
    releaseYear: 1994,
    description: 'Membawa seluruh jajaran game arcade legendaris SNK ke media CD-ROM terjangkau dengan audio CD orisinal.',
    logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/66/Neo_Geo_logo.svg/320px-Neo_Geo_logo.svg.png',
    coverImage: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=800&q=80',
    themeColor: '#dc2626',
    accentColor: '#eab308',
    sortOrder: 21,
    defaultIframeUrl: 'https://www.retrogames.cc/embed/9222-metal-slug-x-super-vehicle-001-arcade.html',
    games: [
      {
        title: 'The King of Fighters \'98 (CD OST)',
        embedUrl: 'https://www.retrogames.cc/embed/9222-metal-slug-x-super-vehicle-001-arcade.html',
        genre: 'Fighting',
        rating: 4.9,
        isFeatured: true,
        description: 'Edisi The Slugfest dengan kualitas musik aransemen orisinal Neo Geo CD.',
      },
    ],
  },

  // 22. Neo Geo Pocket
  {
    slug: 'neo-geo-pocket',
    name: 'Neo Geo Pocket (Color)',
    shortName: 'Neo Geo Pocket',
    manufacturer: 'SNK',
    generation: '16-bit Clicky Stick Handheld (Gen 5)',
    releaseYear: 1998,
    description: 'Handheld fenomenal dengan microswitch joystick paling presisi dan game chibi fighter memukau.',
    logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/66/Neo_Geo_logo.svg/320px-Neo_Geo_logo.svg.png',
    coverImage: 'https://images.unsplash.com/photo-1531525645387-7f14be1bdbbd?auto=format&fit=crop&w=800&q=80',
    themeColor: '#e11d48',
    accentColor: '#0ea5e9',
    sortOrder: 22,
    defaultIframeUrl: 'https://www.retrogames.cc/embed/9215-the-king-of-fighters-2002-neo-geo.html',
    games: [
      {
        title: 'SNK vs. Capcom: The Match of the Millennium',
        embedUrl: 'https://www.retrogames.cc/embed/9215-the-king-of-fighters-2002-neo-geo.html',
        genre: 'Fighting Handheld',
        rating: 4.9,
        isFeatured: true,
        description: 'Crossover dua raksasa game fighting dunia dalam genggaman saku.',
      },
    ],
  },

  // 23. Virtual Boy
  {
    slug: 'virtual-boy',
    name: 'Nintendo Virtual Boy',
    shortName: 'Virtual Boy',
    manufacturer: 'Nintendo',
    generation: '3D Monochromatic Red (Gen 5)',
    releaseYear: 1995,
    description: 'Eksperimen 3D meja pertama dari Nintendo menggunakan LED merah dan sistem cermin berosilasi tinggi.',
    logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c2/Virtual_Boy_Logo.svg/320px-Virtual_Boy_Logo.svg.png',
    coverImage: 'https://images.unsplash.com/photo-1592478411213-6153e4ebc07d?auto=format&fit=crop&w=800&q=80',
    themeColor: '#b91c1c',
    accentColor: '#000000',
    sortOrder: 23,
    defaultIframeUrl: 'https://www.retrogames.cc/embed/32112-super-mario-64-usa.html',
    games: [
      {
        title: 'Wario Land (Virtual Boy)',
        embedUrl: 'https://www.retrogames.cc/embed/32112-super-mario-64-usa.html',
        genre: '3D Platformer',
        rating: 4.7,
        isFeatured: true,
        description: 'Wario melompat antara latar depan dan latar belakang dalam kedalaman 3D unik.',
      },
    ],
  },

  // 24. Atari 2600
  {
    slug: 'atari-2600',
    name: 'Atari 2600',
    shortName: 'Atari 2600',
    manufacturer: 'Atari',
    generation: 'Kaset Kartrid Pertama (Gen 2)',
    releaseYear: 1977,
    description: 'Pionir konsol rumah tangga dunia dengan joystick 1-tombol legendaris dan panel kayu estetis.',
    logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/80/Atari_Official_2012_Logo.svg/320px-Atari_Official_2012_Logo.svg.png',
    coverImage: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=800&q=80',
    themeColor: '#b45309',
    accentColor: '#f59e0b',
    sortOrder: 24,
    defaultIframeUrl: 'https://www.retrogames.cc/embed/8410-pac-man-midway.html',
    games: [
      {
        title: 'Pitfall! by Activision',
        embedUrl: 'https://www.retrogames.cc/embed/8410-pac-man-midway.html',
        genre: 'Adventure',
        rating: 4.8,
        isFeatured: true,
        description: 'Pitfall Harry berayun di sulur pohon menghindari buaya dan pasir hisap.',
      },
    ],
  },

  // 25. Arcade
  {
    slug: 'arcade',
    name: 'Arcade Classics (MAME)',
    shortName: 'Arcade',
    manufacturer: 'Capcom / SNK / Namco / Konami',
    generation: 'Coin-Op Arcade Cabinets',
    releaseYear: 1990,
    description: 'Nuansa dingdong retro autentik dengan joystick 6 tombol, gameplay adiktif, dan grafis pixel art paling detail.',
    logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/19/Sega_logo.svg/320px-Sega_logo.svg.png',
    coverImage: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=800&q=80',
    themeColor: '#eab308',
    accentColor: '#ef4444',
    sortOrder: 25,
    defaultIframeUrl: 'https://www.retrogames.cc/embed/9222-metal-slug-x-super-vehicle-001-arcade.html',
    games: [
      {
        title: 'Metal Slug X: Super Vehicle-001',
        embedUrl: 'https://www.retrogames.cc/embed/9222-metal-slug-x-super-vehicle-001-arcade.html',
        genre: 'Arcade Action',
        rating: 5.0,
        isFeatured: true,
        description: '"HEAVY MACHINE GUN!" Aksi run-and-gun paling eksplosif di jagat arcade.',
      },
      {
        title: 'The King of Fighters 2002',
        embedUrl: 'https://www.retrogames.cc/embed/9215-the-king-of-fighters-2002-neo-geo.html',
        genre: 'Fighting 3v3',
        rating: 4.9,
        isFeatured: false,
        description: 'Pertarungan tim 3 lawan 3 ikonik dari SNK.',
      },
      {
        title: 'Pac-Man Arcade',
        embedUrl: 'https://www.retrogames.cc/embed/8410-pac-man-midway.html',
        genre: 'Classic Maze',
        rating: 4.7,
        isFeatured: false,
        description: 'Ikon pop culture dunia memakan titik kuning di labirin.',
      },
    ],
  },

  // 26. WonderSwan Color
  {
    slug: 'wonderswan-color',
    name: 'WonderSwan Color',
    shortName: 'WonderSwan Color',
    manufacturer: 'Bandai',
    generation: '16-bit Handheld (Gen 5)',
    releaseYear: 2000,
    description: 'Konsol genggam karya Gunpei Yokoi dengan kemampuan dimainkan secara horizontal maupun vertikal (TATE mode).',
    logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/36/WonderSwan_Color_logo.svg/320px-WonderSwan_Color_logo.svg.png',
    coverImage: 'https://images.unsplash.com/photo-1531525645387-7f14be1bdbbd?auto=format&fit=crop&w=800&q=80',
    themeColor: '#06b6d4',
    accentColor: '#8b5cf6',
    sortOrder: 26,
    defaultIframeUrl: 'https://www.retrogames.cc/embed/10974-pokemon-crystal-version.html',
    games: [
      {
        title: 'Final Fantasy I (WonderSwan Color Edition)',
        embedUrl: 'https://www.retrogames.cc/embed/10974-pokemon-crystal-version.html',
        genre: 'JRPG',
        rating: 4.8,
        isFeatured: true,
        description: 'Remake grafis penuh warna perdana dari Final Fantasy 1 klasik.',
      },
    ],
  },
];

async function seed() {
  console.log('\n======================================================');
  console.log('🎮 MEMULAI SEEDER CONSOLE LENGKAP DENGAN LOGO CDN');
  console.log('======================================================\n');

  await connectDB();
  associateAll();

  try {
    for (const consoleData of consolesList) {
      const { games, ...cData } = consoleData;
      let [cRecord, created] = await Console.findOrCreate({
        where: { slug: cData.slug },
        defaults: cData,
      });

      if (!created) {
        await cRecord.update(cData);
      }

      console.log(`🕹️  [${cRecord.sortOrder}/${consolesList.length}] [${cRecord.shortName}] ${cRecord.name} ... OK`);

      if (games && games.length > 0) {
        for (const g of games) {
          const [linkRecord, lCreated] = await GameLink.findOrCreate({
            where: {
              consoleId: cRecord.id,
              title: g.title,
            },
            defaults: {
              ...g,
              consoleId: cRecord.id,
            },
          });
          if (!lCreated) {
            await linkRecord.update(g);
          }
        }
      }
    }

    console.log('\n======================================================');
    console.log('✅ SEED DATABASE CONSOLE BERHASIL DENGAN LOGO CDN RESMI!');
    console.log('======================================================\n');
    process.exit(0);
  } catch (err) {
    console.error('❌ Gagal seeder database:', err);
    process.exit(1);
  }
}

seed();
