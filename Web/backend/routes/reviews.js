const express = require('express');
const router = express.Router();
const Review = require('../models/Review');
const { authMiddleware } = require('../middleware/auth');

// ─── GET /api/reviews/stats ───────────────────────────────────────────────────
router.get('/stats', authMiddleware, async (req, res) => {
  try {
    const [agg] = await Review.aggregate([
      {
        $group: {
          _id: null,
          total:        { $sum: 1 },
          avg_rating:   { $avg: '$rating' },
          verified_cnt: { $sum: { $cond: ['$verified', 1, 0] } },
          total_helpful:{ $sum: '$helpful_count' },
        },
      },
    ]);

    const dist = await Review.aggregate([
      { $group: { _id: '$rating', count: { $sum: 1 } } },
      { $sort: { _id: -1 } },
    ]);

    const distribution = [5, 4, 3, 2, 1].map((star) => ({
      star,
      count: dist.find((d) => d._id === star)?.count || 0,
    }));

    res.json({
      success: true,
      data: {
        total:         agg?.total ?? 0,
        avg_rating:    agg ? +agg.avg_rating.toFixed(2) : 0,
        verified_cnt:  agg?.verified_cnt ?? 0,
        total_helpful: agg?.total_helpful ?? 0,
        distribution,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// ─── GET /api/reviews ─────────────────────────────────────────────────────────
router.get('/', authMiddleware, async (req, res) => {
  try {
    const {
      rating, verified, customer_id, car_id,
      sort = 'newest', page = 1, limit = 20, search,
    } = req.query;

    const filter = {};
    if (rating)      filter.rating      = Number(rating);
    if (verified !== undefined && verified !== '') filter.verified = verified === 'true';
    if (customer_id) filter.customer_id = Number(customer_id);
    if (car_id)      filter.car_id      = Number(car_id);
    if (search)      filter.$or = [
      { comment:       { $regex: search, $options: 'i' } },
      { customer_name: { $regex: search, $options: 'i' } },
      { car_model:     { $regex: search, $options: 'i' } },
      { tags:          { $regex: search, $options: 'i' } },
    ];

    const sortMap = {
      newest:    { created_at: -1 },
      oldest:    { created_at:  1 },
      rating_hi: { rating: -1, created_at: -1 },
      rating_lo: { rating:  1, created_at: -1 },
      helpful:   { helpful_count: -1 },
    };
    const sortOpt = sortMap[sort] || sortMap.newest;
    const skip = (Number(page) - 1) * Number(limit);

    const [docs, total] = await Promise.all([
      Review.find(filter).sort(sortOpt).skip(skip).limit(Number(limit)).lean(),
      Review.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data:  docs,
      total,
      page:  Number(page),
      pages: Math.ceil(total / Number(limit)),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// ─── GET /api/reviews/:id ─────────────────────────────────────────────────────
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const doc = await Review.findById(req.params.id).lean();
    if (!doc) return res.status(404).json({ success: false, message: 'Review not found' });
    res.json({ success: true, data: doc });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// ─── POST /api/reviews ────────────────────────────────────────────────────────
router.post('/', authMiddleware, async (req, res) => {
  try {
    const doc = await Review.create(req.body);
    res.status(201).json({ success: true, data: doc });
  } catch (err) {
    console.error(err);
    if (err.code === 11000) {
      return res.status(409).json({ success: false, message: 'Review for this order already exists' });
    }
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// ─── PUT /api/reviews/:id ─────────────────────────────────────────────────────
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const doc = await Review.findByIdAndUpdate(req.params.id, req.body, {
      new: true, runValidators: true,
    });
    if (!doc) return res.status(404).json({ success: false, message: 'Review not found' });
    res.json({ success: true, data: doc });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// ─── DELETE /api/reviews/:id ──────────────────────────────────────────────────
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const doc = await Review.findByIdAndDelete(req.params.id);
    if (!doc) return res.status(404).json({ success: false, message: 'Review not found' });
    res.json({ success: true, message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
