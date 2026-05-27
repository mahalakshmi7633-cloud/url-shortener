const { nanoid } = require('nanoid');
const UAParser = require('ua-parser-js');
const Url = require('../models/Url');

// @desc   Create short URL
// @route  POST /api/urls
const createUrl = async (req, res) => {
  try {
    const { originalUrl, customAlias, expiresAt } = req.body;
    const userId = req.user._id;

    let shortCode = customAlias || nanoid(7);

    // If custom alias, check uniqueness
    if (customAlias) {
      const existing = await Url.findOne({ shortCode: customAlias });
      if (existing) {
        return res.status(409).json({
          success: false,
          message: 'This custom alias is already taken. Please choose another.',
        });
      }
    } else {
      // Ensure generated code is unique
      let attempts = 0;
      while (await Url.findOne({ shortCode }) && attempts < 5) {
        shortCode = nanoid(7);
        attempts++;
      }
    }

    const url = await Url.create({
      originalUrl,
      shortCode,
      customAlias: customAlias || null,
      user: userId,
      expiresAt: expiresAt || null,
    });

    const baseUrl = process.env.BASE_URL || `http://localhost:${process.env.PORT || 5000}`;

    res.status(201).json({
      success: true,
      message: 'Short URL created successfully!',
      data: {
        ...url.toObject(),
        shortUrl: `${baseUrl}/r/${shortCode}`,
      },
    });
  } catch (error) {
    console.error('Create URL error:', error);
    res.status(500).json({ success: false, message: 'Server error creating URL.' });
  }
};

// @desc   Get all URLs for current user
// @route  GET /api/urls
const getUrls = async (req, res) => {
  try {
    const { page = 1, limit = 20, search = '' } = req.query;
    const skip = (page - 1) * limit;

    const query = { user: req.user._id };
    if (search) {
      query.$or = [
        { originalUrl: { $regex: search, $options: 'i' } },
        { shortCode: { $regex: search, $options: 'i' } },
      ];
    }

    const [urls, total] = await Promise.all([
      Url.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit))
        .select('-visits'),
      Url.countDocuments(query),
    ]);

    const baseUrl = process.env.BASE_URL || `http://localhost:${process.env.PORT || 5000}`;
    const enriched = urls.map((u) => ({
      ...u.toObject(),
      shortUrl: `${baseUrl}/r/${u.shortCode}`,
      isExpired: u.expiresAt ? new Date() > new Date(u.expiresAt) : false,
    }));

    res.json({
      success: true,
      data: {
        urls: enriched,
        pagination: {
          total,
          page: Number(page),
          limit: Number(limit),
          pages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    console.error('Get URLs error:', error);
    res.status(500).json({ success: false, message: 'Server error fetching URLs.' });
  }
};

// @desc   Get analytics for a single URL
// @route  GET /api/urls/:id/analytics
const getUrlAnalytics = async (req, res) => {
  try {
    const url = await Url.findOne({ _id: req.params.id, user: req.user._id });

    if (!url) {
      return res.status(404).json({ success: false, message: 'URL not found.' });
    }

    const baseUrl = process.env.BASE_URL || `http://localhost:${process.env.PORT || 5000}`;

    // Build daily click trend (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const dailyClicks = {};
    url.visits
      .filter((v) => new Date(v.timestamp) >= thirtyDaysAgo)
      .forEach((v) => {
        const day = new Date(v.timestamp).toISOString().split('T')[0];
        dailyClicks[day] = (dailyClicks[day] || 0) + 1;
      });

    // Fill in missing days with 0
    const dailyTrend = [];
    for (let i = 29; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().split('T')[0];
      dailyTrend.push({ date: key, clicks: dailyClicks[key] || 0 });
    }

    // Browser breakdown
    const browserCounts = {};
    const osCounts = {};
    const deviceCounts = {};
    url.visits.forEach((v) => {
      browserCounts[v.browser] = (browserCounts[v.browser] || 0) + 1;
      osCounts[v.os] = (osCounts[v.os] || 0) + 1;
      deviceCounts[v.device] = (deviceCounts[v.device] || 0) + 1;
    });

    res.json({
      success: true,
      data: {
        url: {
          ...url.toObject(),
          shortUrl: `${baseUrl}/r/${url.shortCode}`,
          isExpired: url.expiresAt ? new Date() > new Date(url.expiresAt) : false,
        },
        analytics: {
          totalClicks: url.clicks,
          lastVisited: url.lastVisited,
          recentVisits: url.visits.slice(-20).reverse(),
          dailyTrend,
          browsers: Object.entries(browserCounts).map(([name, count]) => ({ name, count })),
          operatingSystems: Object.entries(osCounts).map(([name, count]) => ({ name, count })),
          devices: Object.entries(deviceCounts).map(([name, count]) => ({ name, count })),
        },
      },
    });
  } catch (error) {
    console.error('Analytics error:', error);
    res.status(500).json({ success: false, message: 'Server error fetching analytics.' });
  }
};

// @desc   Delete a URL
// @route  DELETE /api/urls/:id
const deleteUrl = async (req, res) => {
  try {
    const url = await Url.findOneAndDelete({ _id: req.params.id, user: req.user._id });

    if (!url) {
      return res.status(404).json({ success: false, message: 'URL not found.' });
    }

    res.json({ success: true, message: 'URL deleted successfully.' });
  } catch (error) {
    console.error('Delete URL error:', error);
    res.status(500).json({ success: false, message: 'Server error deleting URL.' });
  }
};

// @desc   Update destination URL
// @route  PUT /api/urls/:id
const updateUrl = async (req, res) => {
  try {
    const { originalUrl, expiresAt } = req.body;

    const url = await Url.findOne({ _id: req.params.id, user: req.user._id });
    if (!url) {
      return res.status(404).json({ success: false, message: 'URL not found.' });
    }

    if (originalUrl) url.originalUrl = originalUrl;
    if (expiresAt !== undefined) url.expiresAt = expiresAt || null;
    await url.save();

    const baseUrl = process.env.BASE_URL || `http://localhost:${process.env.PORT || 5000}`;
    res.json({
      success: true,
      message: 'URL updated successfully.',
      data: { ...url.toObject(), shortUrl: `${baseUrl}/r/${url.shortCode}` },
    });
  } catch (error) {
    console.error('Update URL error:', error);
    res.status(500).json({ success: false, message: 'Server error updating URL.' });
  }
};

// @desc   Redirect handler (public)
// @route  GET /r/:code
const redirect = async (req, res) => {
  try {
    const { code } = req.params;
    const url = await Url.findOne({ shortCode: code, isActive: true });

    if (!url) {
      return res.status(404).send(`
        <html>
          <body style="font-family:sans-serif;text-align:center;padding:80px">
            <h1>404 - Link Not Found</h1>
            <p>This short link doesn't exist or has been removed.</p>
            <a href="${process.env.FRONTEND_URL || '/'}">Go Home</a>
          </body>
        </html>
      `);
    }

    // Check expiry
    if (url.expiresAt && new Date() > new Date(url.expiresAt)) {
      return res.status(410).send(`
        <html>
          <body style="font-family:sans-serif;text-align:center;padding:80px">
            <h1>410 - Link Expired</h1>
            <p>This short link has expired.</p>
            <a href="${process.env.FRONTEND_URL || '/'}">Go Home</a>
          </body>
        </html>
      `);
    }

    // Parse user agent
    const parser = new UAParser(req.headers['user-agent'] || '');
    const result = parser.getResult();

    const visitData = {
      timestamp: new Date(),
      ip: req.ip || req.connection?.remoteAddress || 'unknown',
      userAgent: req.headers['user-agent'] || '',
      browser: result.browser?.name || 'Unknown',
      os: result.os?.name || 'Unknown',
      device: result.device?.type || 'Desktop',
      referer: req.headers['referer'] || '',
    };

    // Record visit asynchronously (don't block redirect)
    url.recordVisit(visitData).catch(console.error);

    return res.redirect(301, url.originalUrl);
  } catch (error) {
    console.error('Redirect error:', error);
    res.status(500).send('Server error');
  }
};

// @desc   Get dashboard summary stats
// @route  GET /api/urls/stats
const getDashboardStats = async (req, res) => {
  try {
    const userId = req.user._id;

    const [totalUrls, totalClicks] = await Promise.all([
      Url.countDocuments({ user: userId }),
      Url.aggregate([
        { $match: { user: userId } },
        { $group: { _id: null, total: { $sum: '$clicks' } } },
      ]),
    ]);

    const topUrls = await Url.find({ user: userId })
      .sort({ clicks: -1 })
      .limit(5)
      .select('originalUrl shortCode clicks');

    res.json({
      success: true,
      data: {
        totalUrls,
        totalClicks: totalClicks[0]?.total || 0,
        topUrls,
      },
    });
  } catch (error) {
    console.error('Stats error:', error);
    res.status(500).json({ success: false, message: 'Server error fetching stats.' });
  }
};

module.exports = { createUrl, getUrls, getUrlAnalytics, deleteUrl, updateUrl, redirect, getDashboardStats };
