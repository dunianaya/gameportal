const { Console, GameLink } = require('../models');

// Ambil semua console beserta daftar link game-nya
const getAllConsoles = async (req, res) => {
  try {
    const consoles = await Console.findAll({
      where: { isActive: true },
      order: [
        ['sortOrder', 'ASC'],
        ['id', 'ASC'],
      ],
      include: [
        {
          model: GameLink,
          as: 'gameLinks',
        },
      ],
    });

    res.json({
      success: true,
      consoles,
      total: consoles.length,
    });
  } catch (error) {
    console.error('[CONSOLE CONTROLLER ERROR]', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Ambil detail console berdasarkan slug
const getConsoleBySlug = async (req, res) => {
  try {
    const { slug } = req.params;
    const consoleItem = await Console.findOne({
      where: { slug },
      include: [
        {
          model: GameLink,
          as: 'gameLinks',
        },
      ],
    });

    if (!consoleItem) {
      return res.status(404).json({ success: false, message: 'Console game tidak ditemukan.' });
    }

    res.json({
      success: true,
      console: consoleItem,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Tambah console baru
const createConsole = async (req, res) => {
  try {
    const {
      slug,
      name,
      shortName,
      manufacturer,
      generation,
      releaseYear,
      description,
      coverImage,
      logoUrl,
      bannerImage,
      themeColor,
      accentColor,
      defaultIframeUrl,
      sortOrder,
    } = req.body;

    if (!slug || !name || !shortName || !defaultIframeUrl || !coverImage) {
      return res.status(400).json({
        success: false,
        message: 'Field slug, name, shortName, coverImage, dan defaultIframeUrl wajib diisi.',
      });
    }

    const newConsole = await Console.create({
      slug: slug.toLowerCase().trim(),
      name,
      shortName,
      manufacturer: manufacturer || 'Retro',
      generation,
      releaseYear,
      description,
      coverImage,
      logoUrl,
      bannerImage,
      themeColor: themeColor || '#00f0ff',
      accentColor: accentColor || '#a855f7',
      defaultIframeUrl,
      sortOrder: sortOrder || 0,
      isActive: true,
    });

    res.status(201).json({
      success: true,
      message: 'Console berhasil ditambahkan ke database!',
      console: newConsole,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Update data console
const updateConsole = async (req, res) => {
  try {
    const { id } = req.params;
    const consoleItem = await Console.findByPk(id);
    if (!consoleItem) {
      return res.status(404).json({ success: false, message: 'Console tidak ditemukan.' });
    }

    await consoleItem.update(req.body);

    res.json({
      success: true,
      message: 'Console berhasil diperbarui!',
      console: consoleItem,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Hapus console
const deleteConsole = async (req, res) => {
  try {
    const { id } = req.params;
    const consoleItem = await Console.findByPk(id);
    if (!consoleItem) {
      return res.status(404).json({ success: false, message: 'Console tidak ditemukan.' });
    }

    await consoleItem.destroy();
    res.json({
      success: true,
      message: 'Console berhasil dihapus dari database.',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Tambah Game Link ke Console tertentu
const createGameLink = async (req, res) => {
  try {
    const { consoleId, title, embedUrl, externalUrl, coverImage, genre, rating, isFeatured, description } = req.body;

    if (!consoleId || !title || !embedUrl) {
      return res.status(400).json({
        success: false,
        message: 'consoleId, title, dan embedUrl wajib diisi.',
      });
    }

    const consoleItem = await Console.findByPk(consoleId);
    if (!consoleItem) {
      return res.status(404).json({ success: false, message: 'Console target tidak ditemukan.' });
    }

    const newLink = await GameLink.create({
      consoleId,
      title,
      embedUrl,
      externalUrl: externalUrl || embedUrl,
      coverImage: coverImage || consoleItem.coverImage,
      genre: genre || 'Action',
      rating: rating || 4.8,
      isFeatured: Boolean(isFeatured),
      description,
    });

    res.status(201).json({
      success: true,
      message: 'Link game berhasil disimpan ke database!',
      gameLink: newLink,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Update link game
const updateGameLink = async (req, res) => {
  try {
    const { id } = req.params;
    const link = await GameLink.findByPk(id);
    if (!link) {
      return res.status(404).json({ success: false, message: 'Link game tidak ditemukan.' });
    }

    await link.update(req.body);
    res.json({
      success: true,
      message: 'Link game berhasil diperbarui!',
      gameLink: link,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Hapus link game
const deleteGameLink = async (req, res) => {
  try {
    const { id } = req.params;
    const link = await GameLink.findByPk(id);
    if (!link) {
      return res.status(404).json({ success: false, message: 'Link game tidak ditemukan.' });
    }

    await link.destroy();
    res.json({
      success: true,
      message: 'Link game berhasil dihapus.',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Increment play count
const recordPlay = async (req, res) => {
  try {
    const { id } = req.params;
    const link = await GameLink.findByPk(id);
    if (link) {
      await link.increment('playCount', { by: 1 });
    }
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getAllConsoles,
  getConsoleBySlug,
  createConsole,
  updateConsole,
  deleteConsole,
  createGameLink,
  updateGameLink,
  deleteGameLink,
  recordPlay,
};

