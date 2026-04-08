import React, { useState } from 'react';
import './Table.css';

const Table = ({ 
  headers, 
  data, 
  renderRow, 
  keyExtractor,
  sortable = false,
  onSort,
  emptyMessage = 'No hay datos disponibles',
  loading = false
}) => {
  const [sortField, setSortField] = useState(null);
  const [sortDirection, setSortDirection] = useState('asc');

  const handleSort = (field, index) => {
    if (!sortable) return;
    const newDirection = sortField === index && sortDirection === 'asc' ? 'desc' : 'asc';
    setSortField(index);
    setSortDirection(newDirection);
    if (onSort) onSort(field, newDirection);
  };

  if (loading) {
    return (
      <div className="tm-table-loading">
        <div className="tm-table-spinner"></div>
        <p>Cargando datos...</p>
      </div>
    );
  }

  return (
    <div className="tm-table-container">
      <table className="tm-table">
        <thead>
          <tr>
            {headers.map((header, index) => (
              <th 
                key={index}
                onClick={() => sortable && handleSort(header, index)}
                className={sortable ? 'tm-table-sortable' : ''}
              >
                {header}
                {sortable && sortField === index && (
                  <span className="tm-table-sort-icon">
                    {sortDirection === 'asc' ? ' ↑' : ' ↓'}
                  </span>
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.length === 0 ? (
            <tr>
              <td colSpan={headers.length} className="tm-table-empty">
                {emptyMessage}
              </td>
            </tr>
          ) : (
            data.map((item, index) => renderRow(item, keyExtractor ? keyExtractor(item) : index))
          )}
        </tbody>
      </table>
    </div>
  );
};

export default Table;