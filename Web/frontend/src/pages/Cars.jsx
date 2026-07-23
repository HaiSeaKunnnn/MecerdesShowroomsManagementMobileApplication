import React, { useEffect, useState } from 'react';
import { getCars, createCar, updateCar, deleteCar, getShowrooms } from '../services/api';
import Modal from '../components/Modal';
import './PageCommon.css';

const EMPTY_FORM = {
  model: '', variant: '', year: new Date().getFullYear(), color: '', vin: '',
  engine_type: '', transmission: 'automatic', fuel_type: 'petrol',
  price: '', import_price: '', showroom_id: '', status: 'available', description: ''
};

const STATUS_LABELS = { available: 'Có sẵn', reserved: 'Đặt cọc', sold: 'Đã bán', service: 'Bảo dưỡng' };
const STATUS_COLORS = { available: 'badge-success', reserved: 'badge-warning', sold: 'badge-info', service: 'badge-secondary' };

const formatPrice = (v) => v ? `${Number(v).toLocaleString('vi-VN')} ₫` : '—';

const Cars = () => {
  const [data, setData] = useState([]);
  const [showrooms, setShowrooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState({ open: false, edit: null });
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [filters, setFilters] = useState({ status: '', showroom_id: '', model: '' });

  const fetchData = () => {
    setLoading(true);
    Promise.all([getCars(filters), getShowrooms()])
      .then(([carsRes, srRes]) => {
        setData(carsRes.data.data);
        setShowrooms(srRes.data.data);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchData(); }, [filters]);

  const openAdd = () => { setForm(EMPTY_FORM); setModal({ open: true, edit: null }); };
  const openEdit = (item) => { setForm({ ...item }); setModal({ open: true, edit: item.id }); };
  const closeModal = () => setModal({ open: false, edit: null });

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (modal.edit) await updateCar(modal.edit, form);
      else await createCar(form);
      fetchData();
      closeModal();
    } catch (err) {
      alert(err.response?.data?.message || 'Lỗi lưu dữ liệu');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Xóa xe "${name}"?`)) return;
    try { await deleteCar(id); fetchData(); }
    catch (err) { alert(err.response?.data?.message || 'Không thể xóa'); }
  };

  return (
    <div className="page">
      <div className="page-toolbar">
        <div className="filter-group">
          <select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })}>
            <option value="">Tất cả trạng thái</option>
            {Object.entries(STATUS_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
          <select value={filters.showroom_id} onChange={(e) => setFilters({ ...filters, showroom_id: e.target.value })}>
            <option value="">Tất cả showroom</option>
            {showrooms.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
          <input placeholder="Tìm theo dòng xe..." value={filters.model}
            onChange={(e) => setFilters({ ...filters, model: e.target.value })} className="search-input" style={{ width: 200 }} />
        </div>
        <button className="btn-primary" onClick={openAdd}>+ Thêm xe</button>
      </div>

      {loading ? <div className="page-loading">Đang tải...</div> : (
        <div className="table-card">
          <table className="data-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Dòng xe</th>
                <th>Năm</th>
                <th>Màu sắc</th>
                <th>VIN</th>
                <th>Showroom</th>
                <th>Giá bán</th>
                <th>Trạng thái</th>
                <th>Hành động</th>
              </tr>
            </thead>
            <tbody>
              {data.map((c, i) => (
                <tr key={c.id}>
                  <td>{i + 1}</td>
                  <td>
                    <div className="cell-primary">{c.model} {c.variant}</div>
                    <div className="cell-secondary">{c.engine_type}</div>
                  </td>
                  <td>{c.year}</td>
                  <td>{c.color}</td>
                  <td><code style={{ fontSize: 11 }}>{c.vin}</code></td>
                  <td>{c.showroom_name}</td>
                  <td className="price-cell">{formatPrice(c.price)}</td>
                  <td><span className={`badge ${STATUS_COLORS[c.status]}`}>{STATUS_LABELS[c.status]}</span></td>
                  <td>
                    <div className="action-btns">
                      <button className="btn-icon edit" onClick={() => openEdit(c)}>✏</button>
                      <button className="btn-icon delete" onClick={() => handleDelete(c.id, `${c.model} ${c.variant}`)}>🗑</button>
                    </div>
                  </td>
                </tr>
              ))}
              {data.length === 0 && <tr><td colSpan={9} className="empty-row">Không có dữ liệu</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={modal.open} onClose={closeModal} title={modal.edit ? 'Sửa thông tin xe' : 'Thêm xe mới'}>
        <form onSubmit={handleSave} className="modal-form">
          <div className="form-row">
            <div className="form-group">
              <label>Dòng xe *</label>
              <input required value={form.model} onChange={(e) => setForm({ ...form, model: e.target.value })} placeholder="C-Class, E-Class..." />
            </div>
            <div className="form-group">
              <label>Biến thể</label>
              <input value={form.variant} onChange={(e) => setForm({ ...form, variant: e.target.value })} placeholder="C 200 Avantgarde..." />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Năm SX *</label>
              <input type="number" required value={form.year} onChange={(e) => setForm({ ...form, year: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Màu sắc *</label>
              <input required value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value })} />
            </div>
          </div>
          <div className="form-group">
            <label>Số VIN *</label>
            <input required value={form.vin} onChange={(e) => setForm({ ...form, vin: e.target.value })} placeholder="WDD..." />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Động cơ</label>
              <input value={form.engine_type} onChange={(e) => setForm({ ...form, engine_type: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Hộp số</label>
              <select value={form.transmission} onChange={(e) => setForm({ ...form, transmission: e.target.value })}>
                <option value="automatic">Tự động</option>
                <option value="manual">Số sàn</option>
                <option value="semi-auto">Bán tự động</option>
              </select>
            </div>
            <div className="form-group">
              <label>Nhiên liệu</label>
              <select value={form.fuel_type} onChange={(e) => setForm({ ...form, fuel_type: e.target.value })}>
                <option value="petrol">Xăng</option>
                <option value="diesel">Diesel</option>
                <option value="hybrid">Hybrid</option>
                <option value="electric">Điện</option>
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Giá bán (VNĐ) *</label>
              <input type="number" required value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Giá nhập</label>
              <input type="number" value={form.import_price} onChange={(e) => setForm({ ...form, import_price: e.target.value })} />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Showroom *</label>
              <select required value={form.showroom_id} onChange={(e) => setForm({ ...form, showroom_id: e.target.value })}>
                <option value="">-- Chọn --</option>
                {showrooms.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Trạng thái</label>
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                {Object.entries(STATUS_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </div>
          </div>
          <div className="form-group">
            <label>Mô tả</label>
            <textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={closeModal}>Hủy</button>
            <button type="submit" className="btn-primary" disabled={saving}>{saving ? 'Đang lưu...' : 'Lưu'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Cars;
