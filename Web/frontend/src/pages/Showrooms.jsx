import React, { useEffect, useState } from 'react';
import { getShowrooms, createShowroom, updateShowroom, deleteShowroom, getEmployees } from '../services/api';
import Modal from '../components/Modal';
import './PageCommon.css';

const EMPTY_FORM = {
  name: '', address: '', city: '', province: '', phone: '',
  email: '', manager_employee_id: '', established_date: '', area_sqm: '', capacity: 20, status: 'active'
};

const STATUS_LABELS = { active: 'Hoạt động', inactive: 'Ngừng HĐ', maintenance: 'Bảo trì' };
const STATUS_COLORS = { active: 'badge-success', inactive: 'badge-danger', maintenance: 'badge-warning' };

const Showrooms = () => {
  const [data, setData] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState({ open: false, edit: null });
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');

  const fetchData = () => {
    setLoading(true);
    Promise.all([getShowrooms(), getEmployees({})])
      .then(([srRes, empRes]) => {
        setData(srRes.data.data);
        setEmployees(empRes.data.data);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchData(); }, []);

  const openAdd = () => { setForm(EMPTY_FORM); setModal({ open: true, edit: null }); };
  const openEdit = (item) => { setForm({ ...item, established_date: item.established_date?.split('T')[0] || '' }); setModal({ open: true, edit: item.id }); };
  const closeModal = () => setModal({ open: false, edit: null });

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (modal.edit) {
        await updateShowroom(modal.edit, form);
      } else {
        await createShowroom(form);
      }
      fetchData();
      closeModal();
    } catch (err) {
      alert(err.response?.data?.message || 'Lỗi lưu dữ liệu');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Xóa showroom "${name}"?`)) return;
    try {
      await deleteShowroom(id);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Không thể xóa');
    }
  };

  const filtered = data.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.city.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="page">
      <div className="page-toolbar">
        <input className="search-input" placeholder="Tìm kiếm showroom..." value={search}
          onChange={(e) => setSearch(e.target.value)} />
        <button className="btn-primary" onClick={openAdd}>+ Thêm Showroom</button>
      </div>

      {loading ? (
        <div className="page-loading">Đang tải...</div>
      ) : (
        <div className="table-card">
          <table className="data-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Tên Showroom</th>
                <th>Thành phố</th>
                <th>Điện thoại</th>
                <th>Quản lý</th>
                <th>Xe có sẵn</th>
                <th>Nhân viên</th>
                <th>Trạng thái</th>
                <th>Hành động</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((s, i) => (
                <tr key={s.id}>
                  <td>{i + 1}</td>
                  <td>
                    <div className="cell-primary">{s.name}</div>
                    <div className="cell-secondary">{s.address}</div>
                  </td>
                  <td>{s.city}</td>
                  <td>{s.phone}</td>
          <td>{s.manager_name || '—'}</td>
                  <td><span className="number-badge">{s.available_cars}</span></td>
                  <td><span className="number-badge">{s.total_employees}</span></td>
                  <td><span className={`badge ${STATUS_COLORS[s.status]}`}>{STATUS_LABELS[s.status]}</span></td>
                  <td>
                    <div className="action-btns">
                      <button className="btn-icon edit" onClick={() => openEdit(s)}>✏</button>
                      <button className="btn-icon delete" onClick={() => handleDelete(s.id, s.name)}>🗑</button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={9} className="empty-row">Không có dữ liệu</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={modal.open} onClose={closeModal} title={modal.edit ? 'Sửa Showroom' : 'Thêm Showroom'}>
        <form onSubmit={handleSave} className="modal-form">
          <div className="form-row">
            <div className="form-group">
              <label>Tên showroom *</label>
              <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Điện thoại *</label>
              <input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
          </div>
          <div className="form-group">
            <label>Địa chỉ *</label>
            <input required value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Thành phố *</label>
              <input required value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Tỉnh/Tỉnh thành *</label>
              <input required value={form.province} onChange={(e) => setForm({ ...form, province: e.target.value })} />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Email</label>
              <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Quản lý</label>
              <select value={form.manager_employee_id} onChange={(e) => setForm({ ...form, manager_employee_id: e.target.value })}>
                <option value="">-- Chưa chỉ định --</option>
                {employees.filter(e => e.department === 'admin' || e.department === 'sales').map(e => (
                  <option key={e.id} value={e.id}>{e.full_name} - {e.position}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Ngày thành lập</label>
              <input type="date" value={form.established_date} onChange={(e) => setForm({ ...form, established_date: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Diện tích (m²)</label>
              <input type="number" value={form.area_sqm} onChange={(e) => setForm({ ...form, area_sqm: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Sức chứa (xe)</label>
              <input type="number" value={form.capacity} onChange={(e) => setForm({ ...form, capacity: e.target.value })} />
            </div>
          </div>
          {modal.edit && (
            <div className="form-group">
              <label>Trạng thái</label>
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                <option value="active">Hoạt động</option>
                <option value="inactive">Ngừng hoạt động</option>
                <option value="maintenance">Bảo trì</option>
              </select>
            </div>
          )}
          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={closeModal}>Hủy</button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? 'Đang lưu...' : 'Lưu'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Showrooms;
