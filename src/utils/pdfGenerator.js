import jsPDF from 'jspdf';
import 'jspdf-autotable';

/**
 * Genera el Libro de Actas en PDF y devuelve Base64 para guardar
 * @param {Array} ventas - Array de objetos que representan las ventas del dia
 * @param {Object} infoTienda - Info de la tienda { nombre, encargado, total, fecha }
 * @returns {string} - Base64 del PDF (sin encabezado)
 */
export const generarLibroActasBase64 = (ventas, infoTienda) => {
  if (!ventas || ventas.length === 0) {
    console.warn('No hay ventas para generar el libro de actas');
    return null;
  }

  try {
    const doc = new jsPDF('p', 'pt', 'a4');
    const COLOR_OLIVA = [75, 83, 32];
    
    const nombreSucursal = infoTienda?.nombre && infoTienda.nombre !== 'undefined' 
      ? infoTienda.nombre 
      : 'Sucursal';
    
    const encargado = infoTienda?.encargado && infoTienda.encargado !== 'undefined'
      ? infoTienda.encargado
      : 'Sistema';
    
    const total = infoTienda?.total || 0;
    const fechaActual = infoTienda?.fecha || new Date().toLocaleDateString('es-BO');
    
    doc.setFontSize(22);
    doc.setTextColor(...COLOR_OLIVA);
    doc.text('TIENDA MILITAR MULTISUCURSAL', 40, 50);
    
    doc.setFontSize(14);
    doc.setTextColor(100, 100, 100);
    doc.text('LIBRO DE ACTAS - CIERRE DE CAJA', 40, 80);
    
    doc.setFontSize(10);
    doc.setTextColor(80, 80, 80);
    doc.text(`Fecha de emision: ${fechaActual}`, 40, 110);
    doc.text(`Hora de emision: ${new Date().toLocaleTimeString('es-BO')}`, 40, 130);
    
    doc.setFontSize(11);
    doc.setTextColor(0, 0, 0);
    doc.text(`Sucursal: ${nombreSucursal}`, 40, 165);
    doc.text(`Encargado de cierre: ${encargado}`, 40, 185);
    
    doc.setDrawColor(...COLOR_OLIVA);
    doc.setLineWidth(2);
    doc.line(40, 205, 550, 205);
    
    const bodyData = ventas.map((venta, index) => [
      index + 1,
      venta.hora || (venta.fecha ? new Date(venta.fecha).toLocaleTimeString() : 'N/A'),
      venta.empleado || 'N/A',
      venta.productos || 'Ventas del dia',
      venta.cantidad || 1,
      `${(venta.descuento || 0).toFixed(2)} Bs.`,
      `${(venta.total || 0).toFixed(2)} Bs.`
    ]);
    
    doc.autoTable({
      startY: 225,
      head: [['#', 'Hora', 'Empleado', 'Detalle', 'Cant.', 'Desc.', 'Total']],
      body: bodyData,
      theme: 'grid',
      headStyles: {
        fillColor: COLOR_OLIVA,
        textColor: [255, 255, 255],
        fontStyle: 'bold',
        fontSize: 9
      },
      bodyStyles: { fontSize: 8 },
      alternateRowStyles: { fillColor: [245, 245, 245] },
      columnStyles: {
        0: { cellWidth: 30, halign: 'center' },
        1: { cellWidth: 65, halign: 'center' },
        2: { cellWidth: 80 },
        3: { cellWidth: 'auto' },
        4: { cellWidth: 40, halign: 'center' },
        5: { cellWidth: 55, halign: 'right' },
        6: { cellWidth: 65, halign: 'right' }
      },
      margin: { left: 40, right: 40 }
    });
    
    const finalY = doc.lastAutoTable.finalY + 20;
    
    doc.setDrawColor(...COLOR_OLIVA);
    doc.setLineWidth(1);
    doc.line(40, finalY - 10, 550, finalY - 10);
    
    doc.setFontSize(12);
    doc.setTextColor(0, 0, 0);
    doc.text(`Total de ventas del dia: ${ventas.length}`, 40, finalY);
    doc.text(`Monto total recaudado: ${total.toFixed(2)} Bs.`, 40, finalY + 22);
    
    doc.setFontSize(9);
    doc.setTextColor(100, 100, 100);
    doc.text('Documento generado automaticamente por el sistema Tienda Militar', 40, finalY + 48);
    
    const pageCount = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.setTextColor(150, 150, 150);
      doc.text(`Pagina ${i} de ${pageCount}`, doc.internal.pageSize.getWidth() / 2, doc.internal.pageSize.getHeight() - 20, { align: 'center' });
      doc.text(`Generado el ${new Date().toLocaleString('es-BO')}`, doc.internal.pageSize.getWidth() / 2, doc.internal.pageSize.getHeight() - 10, { align: 'center' });
    }
    
    // IMPORTANTE: Devolver SOLO el Base64 sin encabezado
    const base64 = doc.output('base64');
    return base64;
    
  } catch (error) {
    console.error('Error generando PDF Base64:', error);
    return null;
  }
};

/**
 * Genera y descarga el Libro de Actas en PDF
 * @param {Array} ventas - Array de objetos que representan las ventas del dia
 * @param {Object} infoTienda - Info de la tienda
 */
export const generarLibroActas = (ventas, infoTienda) => {
  const base64 = generarLibroActasBase64(ventas, infoTienda);
  if (!base64) return;
  
  try {
    // Decodificar y verificar que sea PDF válido
    const binaryString = atob(base64);
    if (!binaryString.startsWith("%PDF")) {
      console.error("El PDF generado no es válido");
      alert("Error al generar el PDF");
      return;
    }
    
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    
    const blob = new Blob([bytes], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Libro_Actas_${infoTienda?.nombre?.replace(/[^a-zA-Z0-9]/g, '_') || 'Sucursal'}_${new Date().toISOString().split('T')[0]}.pdf`;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 100);
  } catch (error) {
    console.error('Error al descargar PDF:', error);
    alert('Error al descargar el PDF');
  }
};

/**
 * Exportar datos a CSV
 */
export const exportToCSV = (data, filename) => {
  if (!data || data.length === 0) {
    console.warn('No hay datos para exportar');
    return;
  }
  
  try {
    const headers = Object.keys(data[0]);
    const csvRows = [headers.join(',')];
    
    for (const row of data) {
      const values = headers.map(header => {
        const value = row[header] || '';
        return `"${String(value).replace(/"/g, '""')}"`;
      });
      csvRows.push(values.join(','));
    }
    
    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${filename.replace(/[^a-zA-Z0-9]/g, '_')}_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    URL.revokeObjectURL(url);
  } catch (error) {
    console.error('Error exportando CSV:', error);
  }
};