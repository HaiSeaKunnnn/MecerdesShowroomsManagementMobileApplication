import React, { useEffect, useState } from 'react';
import { getCustomers, createCustomer, updateCustomer, deleteCustomer } from '../services/api';
import Modal from '../components/Modal';
import './PageCommon.css';

const EMPTY_FORM = {
  full_name: '', phone: '', email: '', address: '', city: '',
  id_card: '', date_of_birth: '', gender: 'male', customer_type: 'individual',
  company_name: '', tax_code: '', notes: ''
};

const Customers = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState({ open: false, edit: null });
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');

  const fetchData = () => {
    setLoading(true);
    getCustomers({ search })
      .then(({ data: res }) => setData(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchData(); }, [search]);

  const openAdd = () => { setForm(EMPTY_FORM); setModal({ open: true, edit: null }); };
  const openEdit = (item) => {
    setForm({ ...item, date_of_birth: item.date_of_birth?.split('T')[0] || '' });
    setModal({ open: true, edit: item.id });
  };
  const closeModal = () => setModal({ open: false, edit: null });

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (modal.edit) await updateCustomer(modal.edit, form);
      else await createCustomer(form);
      fetchData();
      closeModal();
    } catch (err) {
      alert(err.response?.data?.message || 'Lỗi lưu dữ liệu');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Xóa khách hàng "${name}"?`)) return;
    try { await deleteCustomer(id); fetchData(); }
    catch (err) { alert(err.response?.data?.message || 'Không thể xóa'); }
  };

  return (
    <div className="page">
      <div className="page-toolbar">
        <input className="search-input" placeholder="Tìm theo tên, SĐT, email..." value={search}
          onChange={(e) => setSearch(e.target.value)} />
        <button className="btn-primary" onClick={openAdd}>+ Thêm khách hàng</button>
      </div>

      {loading ? <div className="page-loading">Đang tải...</div> : (
        <div className="table-card">
          <table className="data-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Khách hàng</th>
                <th>Điện thoại</th>
                <th>Email</th>
                <th>Thành phố</th>
                <th>Loại KH</th>
                <th>Ngày tạo</th>
                <th>Hành động</th>
              </tr>
            </thead>
            <tbody>
              {data.map((c, i) => (
                <tr key={c.id}>
                  <td>{i + 1}</td>
                  <td>
                    <div className="cell-primary">{c.full_name}</div>
                    {c.company_name && <div className="cell-secondary">{c.company_name}</div>}
                  </td>
                  <td>{c.phone}</td>
                  <td>{c.email || '—'}</td>
                  <td>{c.city || '—'}</td>
                  <td>
                    <span className={`badge ${c.customer_type === 'corporate' ? 'badge-info' : 'badge-secondary'}`}>
                      {c.customer_type === 'corporate' ? 'Doanh nghiệp' : 'Cá nhân'}
                    </span>
                  </td>
                  <td>{new Date(c.created_at).toLocaleDateString('vi-VN')}</td>
                  <td>
                    <div className="action-btns">
                      <button className="btn-icon edit" onClick={() => openEdit(c)}>✏</button>
                      <button className="btn-icon delete" onClick={() => handleDelete(c.id, c.full_name)}>🗑</button>
                    </div>
                  </td>
                </tr>
              ))}
              {data.length === 0 && <tr><td colSpan={8} className="empty-row">Không có dữ liệu</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={modal.open} onClose={closeModal} title={modal.edit ? 'Sửa khách hàng' : 'Thêm khách hàng'}>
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
          <div className="form-group">
            <label>Địa chỉ</label>
            <input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Thành phố</label>
              <input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Ngày sinh</label>
              <input type="date" value={form.date_of_birth} onChange={(e) => setForm({ ...form, date_of_birth: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Giới tính</label>
              <select value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })}>
                <option value="male">Nam</option>
                <option value="female">Nữ</option>
                <option value="other">Khác</option>
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Loại khách hàng</label>
              <select value={form.customer_type} onChange={(e) => setForm({ ...form, customer_type: e.target.value })}>
                <option value="individual">Cá nhân</option>
                <option value="corporate">Doanh nghiệp</option>
              </select>
            </div>
            {form.customer_type === 'corporate' && (
              <>
                <div className="form-group">
                  <label>Tên công ty</label>
                  <input value={form.company_name} onChange={(e) => setForm({ ...form, company_name: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Mã số thuế</label>
                  <input value={form.tax_code} onChange={(e) => setForm({ ...form, tax_code: e.target.value })} />
                </div>
              </>
            )}
          </div>
          <div className="form-group">
            <label>Ghi chú</label>
            <textarea rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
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

export default Customers;
