import React, { useEffect, useState, useCallback } from 'react';
import { getReviews, getReviewStats, deleteReview } from '../services/api';
import './PageCommon.css';
import './Reviews.css';

// ─── Helpers ──────────────────────────────────────────────────────────────────
const Stars = ({ rating }) => {
  const full  = Math.round(rating);
  const empty = 5 - full;
  return (
    <span>
      <span className="stars">{'★'.repeat(full)}</span>
      <span className="stars stars-empty">{'★'.repeat(empty)}</span>
    </span>
  );
};

const fmtDate = (iso) => {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('vi-VN', {
    day: '2-digit', month: '2-digit', year: 'numeric',
  });
};

const AVG_COLOR = (avg) => {
  if (avg >= 4.5) return '#10b981';
  if (avg >= 3.5) return '#f59e0b';
  return '#ef4444';
};

// ─── StatsBar ─────────────────────────────────────────────────────────────────
const StatsBar = ({ stats }) => {
  if (!stats) return null;
  const { total, avg_rating, verified_cnt, total_helpful, distribution } = stats;
  const maxCount = Math.max(...distribution.map((d) => d.count), 1);

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 260px', gap: 16, marginBottom: 4 }}>
      {/* Left: 4 KPI cards */}
      <div className="reviews-stats">
        <div className="stat-card stat-avg">
          <span className="stat-value" style={{ color: AVG_COLOR(avg_rating) }}>
            {avg_rating.toFixed(1)} <span style={{ fontSize: 20 }}>★</span>
          </span>
          <span className="stat-label">Điểm trung bình</span>
        </div>
        <div className="stat-card stat-total">
          <span className="stat-value">{total.toLocaleString('vi-VN')}</span>
          <span className="stat-label">Tổng đánh giá</span>
        </div>
        <div className="stat-card stat-verify">
          <span className="stat-value">
            {total ? Math.round((verified_cnt / total) * 100) : 0}%
          </span>
          <span className="stat-label">Đã xác thực</span>
        </div>
        <div className="stat-card stat-help">
          <span className="stat-value">{total_helpful.toLocaleString('vi-VN')}</span>
          <span className="stat-label">Lượt hữu ích</span>
        </div>
      </div>

      {/* Right: distribution */}
      <div className="rating-dist">
        <h4>Phân bổ sao</h4>
        {distribution.map(({ star, count }) => (
          <div key={star} className="dist-row">
            <span className="dist-stars">{star}★</span>
            <div className="dist-bar-wrap">
              <div
                className="dist-bar-fill"
                style={{ width: `${(count / maxCount) * 100}%` }}
              />
            </div>
            <span className="dist-count">{count}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

// ─── ReviewCard ───────────────────────────────────────────────────────────────
const ReviewCard = ({ review, onDelete }) => (
  <div className="review-card">
    <div className="review-card-header">
      <div className="reviewer-info">
        <div className="reviewer-name">
          {review.customer_name || `Khách hàng #${review.customer_id}`}
        </div>
        <div className="reviewer-car">
          {[review.car_model, review.car_variant].filter(Boolean).join(' · ')} &nbsp;
          <span style={{ color: '#9ca3af' }}>#{review.order_id}</span>
        </div>
      </div>
      <div className="star-row">
        <Stars rating={review.rating} />
        <span className="rating-num">{review.rating}.0</span>
      </div>
    </div>

    {review.comment && (
      <p className="review-comment">"{review.comment}"</p>
    )}

    {review.tags?.length > 0 && (
      <div className="review-tags">
        {review.tags.map((t) => (
          <span key={t} className="tag-chip">{t}</span>
        ))}
      </div>
    )}

    <div className="review-footer">
      <span>
        {review.verified && (
          <span className="verified-badge">✔ Đã xác thực &nbsp;</span>
        )}
        {fmtDate(review.created_at)}
      </span>
      <span className="helpful-count">
        👍 {review.helpful_count} hữu ích
        <button
          title="Xóa"
          onClick={() => onDelete(review._id)}
          style={{
            marginLeft: 12, background: 'none', border: 'none',
            cursor: 'pointer', color: '#ef4444', fontSize: 13,
          }}
        >✕</button>
      </span>
    </div>
  </div>
);

// ─── Reviews page ─────────────────────────────────────────────────────────────
const LIMIT = 12;

const Reviews = () => {
  const [reviews,  setReviews]  = useState([]);
  const [stats,    setStats]    = useState(null);
  const [loading,  setLoading]  = useState(true);
  const [total,    setTotal]    = useState(0);
  const [pages,    setPages]    = useState(1);
  const [page,     setPage]     = useState(1);
  const [filters,  setFilters]  = useState({
    rating: '', verified: '', sort: 'newest', search: '',
  });

  // Debounce search
  const [searchInput, setSearchInput] = useState('');
  useEffect(() => {
    const t = setTimeout(() => setFilters((f) => ({ ...f, search: searchInput, })), 400);
    return () => clearTimeout(t);
  }, [searchInput]);

  const loadStats = useCallback(() => {
    getReviewStats()
      .then((r) => setStats(r.data.data))
      .catch(() => {});
  }, []);

  const loadReviews = useCallback(() => {
    setLoading(true);
    getReviews({ ...filters, page, limit: LIMIT })
      .then((r) => {
        setReviews(r.data.data || []);
        setTotal(r.data.total || 0);
        setPages(r.data.pages || 1);
      })
      .catch(() => setReviews([]))
      .finally(() => setLoading(false));
  }, [filters, page]);

  useEffect(() => { loadStats(); }, [loadStats]);
  useEffect(() => { setPage(1); }, [filters]);
  useEffect(() => { loadReviews(); }, [loadReviews]);

  const handleFilter = (key, value) =>
    setFilters((f) => ({ ...f, [key]: value }));

  const handleDelete = async (id) => {
    if (!window.confirm('Xóa đánh giá này?')) return;
    try {
      await deleteReview(id);
      loadReviews();
      loadStats();
    } catch {
      alert('Xóa thất bại');
    }
  };

  return (
    <div className="page">
      {/* ── Header ──────────────────────────────────────────────────────────── */}
      <div className="page-toolbar">
        <div>
          <h2 style={{ margin: 0, fontSize: 20, fontWeight: 700, color: '#111827' }}>
            ⭐ Đánh giá khách hàng
          </h2>
          <p style={{ margin: '4px 0 0', fontSize: 13, color: '#6b7280' }}>
            {total.toLocaleString('vi-VN')} đánh giá từ MongoDB
          </p>
        </div>
      </div>

      {/* ── Stats ───────────────────────────────────────────────────────────── */}
      <StatsBar stats={stats} />

      {/* ── Toolbar ─────────────────────────────────────────────────────────── */}
      <div className="page-toolbar">
        <input
          className="search-input"
          placeholder="🔍 Tìm tên khách, xe, bình luận, tag…"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
        />
        <div className="filter-group">
          <select value={filters.rating} onChange={(e) => handleFilter('rating', e.target.value)}>
            <option value="">Tất cả sao</option>
            {[5,4,3,2,1].map((s) => (
              <option key={s} value={s}>{'★'.repeat(s)} ({s} sao)</option>
            ))}
          </select>
          <select value={filters.verified} onChange={(e) => handleFilter('verified', e.target.value)}>
            <option value="">Tất cả</option>
            <option value="true">Đã xác thực</option>
            <option value="false">Chưa xác thực</option>
          </select>
          <select value={filters.sort} onChange={(e) => handleFilter('sort', e.target.value)}>
            <option value="newest">Mới nhất</option>
            <option value="oldest">Cũ nhất</option>
            <option value="rating_hi">Sao cao nhất</option>
            <option value="rating_lo">Sao thấp nhất</option>
            <option value="helpful">Nhiều hữu ích nhất</option>
          </select>
        </div>
      </div>

      {/* ── Content ─────────────────────────────────────────────────────────── */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: 48, color: '#6b7280' }}>
          Đang tải đánh giá…
        </div>
      ) : reviews.length === 0 ? (
        <div style={{ textAlign: 'center', padding: 48, color: '#9ca3af' }}>
          Không có đánh giá nào phù hợp.
          <br />
          <small>Hãy chạy <code>node seed-reviews.js</code> để nhập dữ liệu mẫu.</small>
        </div>
      ) : (
        <div className="reviews-grid">
          {reviews.map((r) => (
            <ReviewCard key={r._id} review={r} onDelete={handleDelete} />
          ))}
        </div>
      )}

      {/* ── Pagination ──────────────────────────────────────────────────────── */}
      {pages > 1 && (
        <div className="pagination">
          <button
            className="page-btn"
            disabled={page === 1}
            onClick={() => setPage((p) => p - 1)}
          >‹ Trước</button>

          {Array.from({ length: Math.min(pages, 7) }, (_, i) => {
            const p = page <= 4 ? i + 1 : page - 3 + i;
            if (p < 1 || p > pages) return null;
            return (
              <button
                key={p}
                className={`page-btn ${p === page ? 'active' : ''}`}
                onClick={() => setPage(p)}
              >{p}</button>
            );
          })}

          <button
            className="page-btn"
            disabled={page === pages}
            onClick={() => setPage((p) => p + 1)}
          >Sau ›</button>
          <span className="page-info">Trang {page}/{pages}</span>
        </div>
      )}
    </div>
  );
};

export default Reviews;
