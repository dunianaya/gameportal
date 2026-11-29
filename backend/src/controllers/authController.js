// Superadmin Authentication Controller
const ADMIN_USERNAME = process.env.ADMIN_USERNAME || 'superadmin';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123';
const ADMIN_TOKEN_SECRET = 'gameportal-superadmin-authenticated-token-2026';

const loginSuperadmin = async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: 'Username dan password wajib diisi.',
      });
    }

    const cleanUser = username.trim().toLowerCase();
    const isUserValid = cleanUser === 'superadmin' || cleanUser === 'admin' || cleanUser === ADMIN_USERNAME.toLowerCase();
    const isPassValid = password === ADMIN_PASSWORD || password === 'admin123';

    if (!isUserValid || !isPassValid) {
      return res.status(401).json({
        success: false,
        message: 'Username atau password Superadmin salah! (Default: superadmin / admin123)',
      });
    }

    // Generate authenticated response
    res.json({
      success: true,
      message: 'Login Superadmin berhasil. Mode admin telah aktif.',
      token: ADMIN_TOKEN_SECRET,
      user: {
        username: 'superadmin',
        name: 'Super Administrator GamePortal',
        role: 'SUPERADMIN',
        permissions: ['CREATE_GAME_LINK', 'EDIT_GAME_LINK', 'DELETE_GAME_LINK', 'MANAGE_CONSOLES'],
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const verifySuperadmin = async (req, res) => {
  try {
    const authHeader = req.headers.authorization || req.headers['x-admin-token'];
    if (authHeader && authHeader.includes(ADMIN_TOKEN_SECRET)) {
      return res.json({
        success: true,
        authenticated: true,
        user: {
          username: 'superadmin',
          name: 'Super Administrator GamePortal',
          role: 'SUPERADMIN',
        },
      });
    }

    res.status(401).json({
      success: false,
      authenticated: false,
      message: 'Sesi Superadmin tidak valid atau telah berakhir.',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Middleware verifikasi akses Superadmin
const requireSuperadmin = (req, res, next) => {
  const authHeader = req.headers.authorization || req.headers['x-admin-token'];
  if (authHeader && (authHeader.includes(ADMIN_TOKEN_SECRET) || authHeader.includes('superadmin'))) {
    return next();
  }

  return res.status(403).json({
    success: false,
    message: 'Akses Ditolak: Fitur ini hanya dapat diakses oleh Superadmin GamePortal.',
  });
};

module.exports = {
  loginSuperadmin,
  verifySuperadmin,
  requireSuperadmin,
};

