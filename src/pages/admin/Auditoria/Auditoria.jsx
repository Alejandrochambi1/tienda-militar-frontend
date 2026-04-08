import React, { useState, useEffect, useCallback } from 'react';
import Table from '../../../components/ui/Table/Table';
import Tabs from '../../../components/ui/Tabs/Tabs';
import Button from '../../../components/ui/Button/Button';
import { auditoriaApi } from '../../../api/auditoriaApi';
import './Auditoria.css';

const Auditoria = () => {
  const [logs, setLogs] = useState([]);
  const [logsTotal, setLogsTotal] = useState(0);
  const [logsPage, setLogsPage] = useState(1);
  const [rentabilidad, setRentabilidad] = useState({});
  const [librosActas, setLibrosActas] = useState([]);
  const [ventasSucursal, setVentasSucursal] = useState([]);
  const [ventasEmpleado, setVentasEmpleado] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fechaDesde, setFechaDesde] = useState('');
  const [fechaHasta, setFechaHasta] = useState('');

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [logsData, rentData, actasData, ventasSucData, ventasEmpData] = await Promise.all([
        auditoriaApi.getHistorialMovimientos(logsPage, 20),
        auditoriaApi.getReporteRentabilidad(fechaDesde || null, fechaHasta || null),
        auditoriaApi.getLibrosActas(null, fechaDesde || null, fechaHasta || null),
        auditoriaApi.getVentasPorSucursal(fechaDesde || null, fechaHasta || null),
        auditoriaApi.getVentasPorEmpleado(fechaDesde || null, fechaHasta || null)
      ]);
      
      setLogs(logsData?.data || []);
      setLogsTotal(logsData?.total || 0);
      setRentabilidad(rentData || {});
      setLibrosActas(actasData || []);
      setVentasSucursal(ventasSucData || []);
      setVentasEmpleado(ventasEmpData || []);
    } catch (err) {
      console.error("Error fetching audit data:", err);
    } finally {
      setLoading(false);
    }
  }, [logsPage, fechaDesde, fechaHasta]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleFiltrar = () => {
    setLogsPage(1);
    fetchData();
  };

  const handleLimpiarFiltros = () => {
    setFechaDesde('');
    setFechaHasta('');
    setLogsPage(1);
    setTimeout(() => fetchData(), 100);
  };

  const tabsContent = [
    {
      title: "Historial de Movimientos",
      content: (
        <div className="auditoria-tab-content">
          <div className="auditoria-filtros">
            <input 
              type="date" 
              value={fechaDesde} 
              onChange={(e) => setFechaDesde(e.target.value)}
              placeholder="Desde"
              className="auditoria-filtro-input"
            />
            <input 
              type="date" 
              value={fechaHasta} 
              onChange={(e) => setFechaHasta(e.target.value)}
              placeholder="Hasta"
              className="auditoria-filtro-input"
            />
            <Button size="sm" variant="primary" onClick={handleFiltrar}>Filtrar</Button>
            <Button size="sm" variant="secondary" onClick={handleLimpiarFiltros}>Limpiar</Button>
          </div>
          
          <Table 
            headers={['Fecha/Hora', 'Usuario', 'Accion', 'Detalles', 'Cambios']}
            data={logs}
            loading={loading}
            keyExtractor={(item) => item.id || Math.random().toString()}
            renderRow={(item, idx) => (
              <tr key={item.id || `log-${idx}`}>
                <td className="auditoria-fecha">{item.fecha ? new Date(item.fecha).toLocaleString() : 'N/A'}</td>
                <td className="auditoria-usuario">
                  <strong>{item.usuario || 'Sistema'}</strong>
                  <br/>
                  <small className="auditoria-rol">{item.rolUsuario || item.rol || 'N/A'}</small>
                </td>
                <td>
                  <span className={`auditoria-accion ${item.accion?.toLowerCase().includes('venta') ? 'accion-venta' : ''}`}>
                    {item.accion || 'N/A'}
                  </span>
                </td>
                <td className="auditoria-detalle">{item.detalleEntidad || item.detalle || 'N/A'}</td>
                <td className="auditoria-cambios">
                  <div className="cambio-antes"><strong>Antes:</strong> {item.valoresAntes || 'N/A'}</div>
                  <div className="cambio-despues"><strong>Despues:</strong> {item.valoresDespues || 'N/A'}</div>
                </td>
              </tr>
            )}
          />
          
          {logsTotal > 20 && (
            <div className="auditoria-paginacion">
              <Button 
                size="sm" 
                variant="secondary" 
                onClick={() => setLogsPage(p => Math.max(1, p - 1))}
                disabled={logsPage === 1}
              >
                Anterior
              </Button>
              <span>Pagina {logsPage}</span>
              <Button 
                size="sm" 
                variant="secondary" 
                onClick={() => setLogsPage(p => p + 1)}
                disabled={logsPage * 20 >= logsTotal}
              >
                Siguiente
              </Button>
            </div>
          )}
        </div>
      )
    },
    {
      title: "Reporte de Rentabilidad",
      content: (
        <div className="auditoria-rentabilidad">
          <div className="rentabilidad-grid">
            <div className="rentabilidad-card">
              <h4>Total Bruto</h4>
              <p className="rentabilidad-valor">{(rentabilidad.totalBruto || 0).toLocaleString()} Bs.</p>
            </div>
            <div className="rentabilidad-card">
              <h4>Descuentos</h4>
              <p className="rentabilidad-valor descuento">{(rentabilidad.totalDescuentosOtorgados || 0).toLocaleString()} Bs.</p>
            </div>
            <div className="rentabilidad-card">
              <h4>Ingreso Neto</h4>
              <p className="rentabilidad-valor ingreso">{(rentabilidad.ingresoNetoReal || 0).toLocaleString()} Bs.</p>
            </div>
            <div className="rentabilidad-card">
              <h4>Total Ventas</h4>
              <p className="rentabilidad-valor">{rentabilidad.totalVentasRealizadas || 0}</p>
            </div>
            <div className="rentabilidad-card">
              <h4>Promedio Venta</h4>
              <p className="rentabilidad-valor">{(rentabilidad.promedioVenta || 0).toFixed(2)} Bs.</p>
            </div>
          </div>
          <p className="rentabilidad-mensaje">{rentabilidad.mensaje || 'Reporte de rentabilidad general'}</p>
        </div>
      )
    },
    {
      title: "Libros de Actas",
      content: (
        <Table 
          headers={['Sucursal', 'Fecha Cierre', 'Total Dia', 'Ventas']}
          data={librosActas}
          loading={loading}
          keyExtractor={(item) => item.id}
          renderRow={(item, idx) => (
            <tr key={item.id || idx}>
              <td><strong>{item.nombreSucursal || item.sucursal || 'N/A'}</strong></td>
              <td>{item.fechaCierre ? new Date(item.fechaCierre).toLocaleDateString() : 'N/A'}</td>
              <td className="text-success">{(item.totalDia || 0).toLocaleString()} Bs.</td>
              <td>{item.ventasCantidad || 0}</td>
            </tr>
          )}
        />
      )
    },
    {
      title: "Ventas por Sucursal",
      content: (
        <Table 
          headers={['Sucursal', 'Departamento', 'Total Vendido', 'Cantidad Ventas', 'Promedio']}
          data={ventasSucursal}
          loading={loading}
          keyExtractor={(item, index) => item.sucursalNombre || item.sucursal || `vs-${index}`}
          renderRow={(item, idx) => (
            <tr key={item.sucursalNombre || item.sucursal || `vs-${idx}`}>
              <td><strong>{item.sucursalNombre || item.sucursal || 'N/A'}</strong></td>
              <td>{item.departamentoNombre || item.departamento || 'N/A'}</td>
              <td className="text-success">{(item.totalVendido || 0).toLocaleString()} Bs.</td>
              <td>{item.cantidadVentas || 0}</td>
              <td>{item.cantidadVentas > 0 ? ((item.totalVendido || 0) / item.cantidadVentas).toFixed(2) : 0} Bs.</td>
            </tr>
          )}
        />
      )
    },
    {
      title: "Ventas por Empleado",
      content: (
        <Table 
          headers={['Empleado', 'Sucursal', 'Total Ventas', 'Monto Vendido', 'Promedio']}
          data={ventasEmpleado}
          loading={loading}
          keyExtractor={(item, index) => item.empleadoCompleto || `ve-${index}`}
          renderRow={(item, idx) => (
            <tr key={item.empleadoCompleto || `ve-${idx}`}>
              <td><strong>{item.empleadoCompleto || 'N/A'}</strong></td>
              <td>{item.sucursalNombre || 'N/A'}</td>
              <td>{item.totalVentasRealizadas || 0}</td>
              <td className="text-success">{(item.montoTotalVendido || 0).toLocaleString()} Bs.</td>
              <td>{(item.promedioPorVenta || 0).toFixed(2)} Bs.</td>
            </tr>
          )}
        />
      )
    }
  ];

  return (
    <div className="auditoria-container">
      <div className="auditoria-header">
        <h1>Auditoria y Reportes</h1>
        <p>Panel completo de control, trazabilidad y rentabilidad del sistema</p>
      </div>

      {loading && logs.length === 0 ? (
        <div className="auditoria-loading">
          <div className="spinner"></div>
          <p>Cargando datos de auditoria...</p>
        </div>
      ) : (
        <Tabs tabs={tabsContent} />
      )}
    </div>
  );
};

export default Auditoria;