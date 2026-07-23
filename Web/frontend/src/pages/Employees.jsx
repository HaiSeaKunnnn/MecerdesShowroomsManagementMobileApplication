import React, { useEffect, useState } from 'react';
import { getEmployees, createEmployee, updateEmployee, deleteEmployee, getShowrooms } from '../services/api';
import Modal from '../components/Modal';
import './PageCommon.css';

const EMPTY_FORM = {
  full_name: '', phone: '', email: '', address: '', id_card: '',
  date_of_birth: '', gender: 'male', position: '', department: 'sales',
  showroom_id: '', salary: '', hire_date: '', status: 'active'
};

const DEPT_LABELS = { sales: 'Kinh doanh', service: 'Dịch vụ', admin: 'Hành chính', finance: 'Tài chính', marketing: 'Marketing' };
const STATUS_COLORS = { active: 'badge-success', inactive: 'badge-danger', on_leave: 'badge-warning' };
const STATUS_LABELS = { active: 'Đang làm', inactive: 'Nghỉ việc', on_leave: 'Nghỉ phép' };

const formatSalary = (v) => v ? `${Number(v).toLocaleString('vi-VN')} ₫` : '—';

const Employees = () => {
  const [data, setData] = useState([]);
  const [showrooms, setShowrooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState({ open: false, edit: null });
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [filters, setFilters] = useState({ showroom_id: '', department: '' });

  const fetchData = () => {
    setLoading(true);
    Promise.all([getEmployees(filters), getShowrooms()])
      .then(([empRes, srRes]) => {
        setData(empRes.data.data);
        setShowrooms(srRes.data.data);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchData(); }, [filters]);

  const openAdd = () => { setForm(EMPTY_FORM); setModal({ open: true, edit: null }); };
  const openEdit = (item) => {
    setForm({
      ...item,
      date_of_birth: item.date_of_birth?.split('T')[0] || '',
      hire_date: item.hire_date?.split('T')[0] || '',
    });
    setModal({ open: true, edit: item.id });
  };
  const closeModal = () => setModal({ open: false, edit: null });

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (modal.edit) await updateEmployee(modal.edit, form);
      else await createEmployee(form);
      fetchData();
      closeModal();
    } catch (err) {
      alert(err.response?.data?.message || 'Lỗi lưu dữ liệu');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Xóa nhân viên "${name}"?`)) return;
    try { await deleteEmployee(id); fetchData(); }
    catch (err) { alert(err.response?.data?.message || 'Không thể xóa'); }
  };

  return (
    <div className="page">
      <div className="page-toolbar">
        <div className="filter-group">
          <select value={filters.showroom_id} onChange={(e) => setFilters({ ...filters, showroom_id: e.target.value })}>
            <option value="">Tất cả showroom</option>
            {showrooms.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
          <select value={filters.department} onChange={(e) => setFilters({ ...filters, department: e.target.value })}>
            <option value="">Tất cả phòng ban</option>
            {Object.entries(DEPT_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </div>
        <button className="btn-primary" onClick={openAdd}>+ Thêm nhân viên</button>
      </div>

      {loading ? <div className="page-loading">Đang tải...</div> : (
        <div className="table-card">
          <table className="data-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Nhân viên</th>
                <th>Chức vụ</th>
                <th>Phòng ban</th>
                <th>Showroom</th>
                <th>Điện thoại</th>
                <th>Lương</th>
                <th>Trạng thái</th>
                <th>Hành động</th>
              </tr>
            </thead>
            <tbody>
              {data.map((e, i) => (
                <tr key={e.id}>
                  <td>{i + 1}</td>
                  <td>
                    <div className="cell-primary">{e.full_name}</div>
                    <div className="cell-secondary">{e.email}</div>
                  </td>
                  <td>{e.position}</td>
                  <td><span className="badge badge-info">{DEPT_LABELS[e.department]}</span></td>
                  <td>{e.showroom_name}</td>
                  <td>{e.phone}</td>
                  <td className="price-cell">{formatSalary(e.salary)}</td>
                  <td><span className={`badge ${STATUS_COLORS[e.status]}`}>{STATUS_LABELS[e.status]}</span></td>
                  <td>
                    <div className="action-btns">
                      <button className="btn-icon edit" onClick={() => openEdit(e)}>✏</button>
                      <button className="btn-icon delete" onClick={() => handleDelete(e.id, e.full_name)}>🗑</button>
                    </div>
                  </td>
                </tr>
              ))}
              {data.length === 0 && <tr><td colSpan={9} className="empty-row">Không có dữ liệu</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={modal.open} onClose={closeModal} title={modal.edit ? 'Sửa nhân viên' : 'Thêm nhân viên'}>
        <form onSubmit={handleSave} className="modal-form">
          <div className="form-row">
            <div className="form-group">
              <label>Họ tên *</label>
              <input required value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Điện thoại *</label>
              <input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Email</label>
              <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            <div className="form-group">
              <label>CCCD/CMND</label>
              <input value={form.id_card} onChange={(e) => setForm({ ...form, id_card: e.target.value })} />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Chức vụ *</label>
              <input required value={form.position} onChange={(e) => setForm({ ...form, position: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Phòng ban</label>
              <select value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })}>
                {Object.entries(DEPT_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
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
              <label>Ngày vào làm *</label>
              <input type="date" required value={form.hire_date} onChange={(e) => setForm({ ...form, hire_date: e.target.value })} />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Lương (VNĐ)</label>
              <input type="number" value={form.salary} onChange={(e) => setForm({ ...form, salary: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Giới tính</label>
              <select value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })}>
                <option value="male">Nam</option>
                <option value="female">Nữ</option>
              </select>
            </div>
            <div className="form-group">
              <label>Trạng thái</label>
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                {Object.entries(STATUS_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </div>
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

export default Employees;
