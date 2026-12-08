/**
 * Form Component - Reusable form wrapper
 */
import './components.css';

export function Form({ onSubmit, children, loading = false, submitLabel = 'Submit' }) {
  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(e);
  };

  return (
    <form onSubmit={handleSubmit} className="form-wrapper">
      {children}
      <button
        type="submit"
        className="btn btn-primary"
        disabled={loading}
      >
        {loading ? 'Loading...' : submitLabel}
      </button>
    </form>
  );
}

/**
 * Table Component - Reusable table display
 */
export function Table({ columns, data, loading = false, onRowClick = null }) {
  if (loading) {
    return <div className="table-loading">Loading...</div>;
  }

  if (!data || data.length === 0) {
    return <div className="table-empty">No data available</div>;
  }

  return (
    <div className="table-wrapper">
      <table className="data-table">
        <thead>
          <tr>
            {columns.map((col) => (
              <th key={col.key} className={`col-${col.key}`}>
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, idx) => (
            <tr
              key={idx}
              onClick={() => onRowClick && onRowClick(row)}
              className={onRowClick ? 'clickable' : ''}
            >
              {columns.map((col) => (
                <td key={col.key} className={`col-${col.key}`}>
                  {col.render ? col.render(row[col.key], row) : row[col.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/**
 * Card Component - Reusable card container
 */
export function Card({ title, children, className = '' }) {
  return (
    <div className={`card ${className}`}>
      {title && <h3 className="card-title">{title}</h3>}
      <div className="card-content">
        {children}
      </div>
    </div>
  );
}

/**
 * Button Component - Reusable button
 */
export function Button({
  onClick,
  children,
  type = 'button',
  variant = 'primary',
  disabled = false,
  loading = false,
  className = ''
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className={`btn btn-${variant} ${className}`}
    >
      {loading ? '...' : children}
    </button>
  );
}

/**
 * Input Component - Reusable input field
 */
export function Input({
  label,
  type = 'text',
  value,
  onChange,
  placeholder = '',
  required = false,
  error = '',
  ...props
}) {
  return (
    <div className="form-group">
      {label && (
        <label className="form-label">
          {label}
          {required && <span className="required">*</span>}
        </label>
      )}
      <input
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        className={`form-input ${error ? 'error' : ''}`}
        {...props}
      />
      {error && <span className="error-message">{error}</span>}
    </div>
  );
}

/**
 * Select Component - Reusable dropdown
 */
export function Select({
  label,
  value,
  onChange,
  options = [],
  required = false,
  error = '',
  ...props
}) {
  return (
    <div className="form-group">
      {label && (
        <label className="form-label">
          {label}
          {required && <span className="required">*</span>}
        </label>
      )}
      <select
        value={value}
        onChange={onChange}
        required={required}
        className={`form-select ${error ? 'error' : ''}`}
        {...props}
      >
        <option value="">-- Select --</option>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {error && <span className="error-message">{error}</span>}
    </div>
  );
}

/**
 * Alert Component
 */
export function Alert({ type = 'info', message, onClose = null }) {
  const className = `alert alert-${type}`;
  return (
    <div className={className}>
      <span>{message}</span>
      {onClose && (
        <button onClick={onClose} className="alert-close">✕</button>
      )}
    </div>
  );
}

export default {
  Form,
  Table,
  Card,
  Button,
  Input,
  Select,
  Alert,
};
