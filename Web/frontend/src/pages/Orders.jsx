import React, { useEffect, useState } from 'react';
import { getOrders, createOrder, updateOrder, getCustomers, getCars, getEmployees, getShowrooms } from '../services/api';
import Modal from '../components/Modal';
import './PageCommon.css';

const STATUS_LABELS = { pending: 'Chờ xác nhận', confirmed: 'Đã xác nhận', processing: 'Đang xử lý', delivered: 'Đã giao', cancelled: 'Đã hủy' };
const STATUS_COLORS = { pending: 'badge-warning', confirmed: 'badge-info', processing: 'badge-secondary', delivered: 'badge-success', cancelled: 'badge-danger' };
const PAY_LABELS = { pending: 'Chưa TT', partial: 'Một phần', paid: 'Đã TT', cancelled: 'Đã hủy' };
const PAY_COLORS = { pending: 'badge-warning', partial: 'badge-secondary', paid: 'badge-success', cancelled: 'badge-danger' };

const formatPrice = (v) => v ? `${Number(v).toLocaleString('vi-VN')} ₫` : '—';

const EMPTY_FORM = {
  customer_id: '', car_id: '', employee_id: '', showroom_id: '',
  sale_price: '', discount: 0, final_price: '', payment_method: 'cash',
  order_date: new Date().toISOString().split('T')[0], delivery_date: '', notes: ''
};

const Orders = () => {
  const [data, setData] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [cars, setCars] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [showrooms, setShowrooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modal, setModal] = useState({ open: false, edit: null });
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [filters, setFilters] = useState({ status: '', showroom_id: '' });

  const fetchData = async () => {
    setLoading(true);
    setError('');

    try {
      const [ordersRes, custRes, carsRes, empRes, srRes] = await Promise.all([
        getOrders(filters),
        getCustomers({}),
        getCars({ status: 'available' }),
        getEmployees({}),
        getShowrooms()
      ]);

      setData(ordersRes.data.data);
      setCustomers(custRes.data.data);
      setCars(carsRes.data.data);
      setEmployees(empRes.data.data);
      setShowrooms(srRes.data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Không tải được dữ liệu đơn hàng');
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, [filters]);

  // Auto-calculate final price
  const salePrice = parseFloat(form.sale_price) || 0;
  const discount = parseFloat(form.discount) || 0;

  const openAdd = () => { setForm(EMPTY_FORM); setModal({ open: true, edit: null }); };
  const openEdit = (item) => {
    setForm({
      ...item,
      order_date: item.order_date?.split('T')[0] || '',
      delivery_date: item.delivery_date?.split('T')[0] || '',
    });
    setModal({ open: true, edit: item.id });
  };
  const closeModal = () => setModal({ open: false, edit: null });

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = { ...form, final_price: salePrice - discount };
    try {
      if (modal.edit) await updateOrder(modal.edit, payload);
      else await createOrder(payload);
      fetchData();
      closeModal();
    } catch (err) {
      alert(err.response?.data?.message || 'Lỗi lưu dữ liệu');
    } finally {
      setSaving(false);
    }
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
        </div>
        <button className="btn-primary" onClick={openAdd}>+ Tạo đơn hàng</button>
      </div>

      {loading ? <div className="page-loading">Đang tải...</div> : (
        <>
          {error && <div className="error-banner">{error}</div>}
        <div className="table-card">
          <table className="data-table">
            <thead>
              <tr>
                <th>Mã đơn</th>
                <th>Khách hàng</th>
                <th>Xe</th>
                <th>Showroom</th>
                <th>Nhân viên</th>
                <th>Thành tiền</th>
                <th>Thanh toán</th>
                <th>Trạng thái</th>
                <th>Ngày đặt</th>
                <th>Hành động</th>
              </tr>
            </thead>
            <tbody>
              {data.map((o) => (
                <tr key={o.id}>
                  <td><code style={{ fontSize: 11, fontWeight: 700 }}>{o.order_code}</code></td>
                  <td>
                    <div className="cell-primary">{o.customer_name}</div>
                    <div className="cell-secondary">{o.customer_phone}</div>
                  </td>
                  <td>
                    <div className="cell-primary">{o.car_model} {o.car_variant}</div>
                    <div className="cell-secondary">{o.car_color}</div>
                  </td>
                  <td>{o.showroom_name}</td>
                  <td>{o.employee_name}</td>
                  <td className="price-cell">{formatPrice(o.final_price)}</td>
                  <td><span className={`badge ${PAY_COLORS[o.payment_status]}`}>{PAY_LABELS[o.payment_status]}</span></td>
                  <td><span className={`badge ${STATUS_COLORS[o.status]}`}>{STATUS_LABELS[o.status]}</span></td>
                  <td>{new Date(o.order_date).toLocaleDateString('vi-VN')}</td>
                  <td>
                    <div className="action-btns">
                      <button className="btn-icon edit" onClick={() => openEdit(o)}>✏</button>
                    </div>
                  </td>
                </tr>
              ))}
              {data.length === 0 && <tr><td colSpan={10} className="empty-row">Không có dữ liệu</td></tr>}
            </tbody>
          </table>
        </div>
        </>
      )}

      <Modal open={modal.open} onClose={closeModal} title={modal.edit ? 'Cập nhật đơn hàng' : 'Tạo đơn hàng mới'} wide>
        <form onSubmit={handleSave} className="modal-form">
          {!modal.edit && (
            <>
              <div className="form-row">
                <div className="form-group">
                  <label>Khách hàng *</label>
                  <select required value={form.customer_id} onChange={(e) => setForm({ ...form, customer_id: e.target.value })}>
                    <option value="">-- Chọn khách hàng --</option>
                    {customers.map(c => <option key={c.id} value={c.id}>{c.full_name} - {c.phone}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Xe *</label>
                  <select required value={form.car_id} onChange={(e) => {
                    const car = cars.find(c => c.id === parseInt(e.target.value));
                    setForm({ ...form, car_id: e.target.value, sale_price: car?.price || car?.base_price || '' });
                  }}>
                    <option value="">-- Chọn xe --</option>
                    {cars.map(c => <option key={c.id} value={c.id}>{c.model} {c.variant} - {c.color} ({c.vin?.slice(-6)})</option>)}
                  </select>
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Nhân viên *</label>
                  <select required value={form.employee_id} onChange={(e) => setForm({ ...form, employee_id: e.target.value })}>
                    <option value="">-- Chọn nhân viên --</option>
                    {employees.map(e => <option key={e.id} value={e.id}>{e.full_name}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Showroom *</label>
                  <select required value={form.showroom_id} onChange={(e) => setForm({ ...form, showroom_id: e.target.value })}>
                    <option value="">-- Chọn showroom --</option>
                    {showrooms.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Giá bán (VNĐ) *</label>
                  <input type="number" required value={form.sale_price} onChange={(e) => setForm({ ...form, sale_price: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Chiết khấu (VNĐ)</label>
                  <input type="number" value={form.discount} onChange={(e) => setForm({ ...form, discount: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Thành tiền</label>
                  <input readOnly value={(salePrice - discount).toLocaleString('vi-VN')} className="readonly" />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Phương thức TT</label>
                  <select value={form.payment_method} onChange={(e) => setForm({ ...form, payment_method: e.target.value })}>
                    <option value="cash">Tiền mặt</option>
                    <option value="bank_transfer">Chuyển khoản</option>
                    <option value="installment">Trả góp</option>
                    <option value="leasing">Thuê tài chính</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Ngày đặt *</label>
                  <input type="date" required value={form.order_date} onChange={(e) => setForm({ ...form, order_date: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Ngày giao dự kiến</label>
                  <input type="date" value={form.delivery_date} onChange={(e) => setForm({ ...form, delivery_date: e.target.value })} />
                </div>
              </div>
            </>
          )}
          {modal.edit && (
            <div className="form-row">
              <div className="form-group">
                <label>Trạng thái đơn hàng</label>
                <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                  {Object.entries(STATUS_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Trạng thái thanh toán</label>
                <select value={form.payment_status} onChange={(e) => setForm({ ...form, payment_status: e.target.value })}>
                  {Object.entries(PAY_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Ngày giao thực tế</label>
                <input type="date" value={form.delivery_date || ''} onChange={(e) => setForm({ ...form, delivery_date: e.target.value })} />
              </div>
            </div>
          )}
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

export default Orders;
