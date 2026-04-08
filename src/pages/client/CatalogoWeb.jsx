import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { productoApi } from '../../api/productoApi';
import { useAuth } from '../../context/AuthContext';
import './CatalogoWeb.css';

const CatalogoWeb = () => {
  const [productosAgrupados, setProductosAgrupados] = useState([]);
  const [filteredProductos, setFilteredProductos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategoria, setSelectedCategoria] = useState('todos');
  const [categorias, setCategorias] = useState([]);
  const [selectedVariante, setSelectedVariante] = useState(null);
  const { user } = useAuth();
  const navigate = useNavigate();

  // Número de WhatsApp Central
  const WHATSAPP_NUMBER = '59178233676';

  useEffect(() => {
    const fetchCatalog = async () => {
      setLoading(true);
      try {
        const data = await productoApi.getCatalogoWeb();
        
        const productosMap = new Map();
        
        data.forEach(item => {
          const key = item.nombre;
          if (!productosMap.has(key)) {
            productosMap.set(key, {
              id: key,
              nombre: item.nombre,
              descripcion: item.descripcion,
              imagenUrl: item.imagenUrl,
              categoria: item.categoria,
              estaDisponible: item.estaDisponible,
              variantes: []
            });
          }
          
          const producto = productosMap.get(key);
          producto.variantes.push({
            id: item.id,
            marca: item.marca,
            talla: item.talla,
            color: item.color,
            precio: item.precio,
            estaDisponible: item.estaDisponible
          });
          
          if (item.estaDisponible) {
            producto.estaDisponible = true;
          }
        });
        
        const productosList = Array.from(productosMap.values());
        setProductosAgrupados(productosList);
        setFilteredProductos(productosList);
        
        const uniqueCategorias = [...new Set(productosList.map(p => p.categoria))];
        setCategorias(uniqueCategorias);
        
      } catch (error) {
        console.error("Error trayendo el catalogo:", error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchCatalog();
  }, []);

  useEffect(() => {
    let filtered = [...productosAgrupados];
    
    if (searchTerm) {
      filtered = filtered.filter(p => 
        p.nombre.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    if (selectedCategoria !== 'todos') {
      filtered = filtered.filter(p => p.categoria === selectedCategoria);
    }
    
    setFilteredProductos(filtered);
  }, [searchTerm, selectedCategoria, productosAgrupados]);

  const handleWhatsAppContact = (producto, varianteSeleccionada = null) => {
    const variante = varianteSeleccionada || producto.variantes[0];
    
    let mensaje = `Hola, estoy interesado en el siguiente producto:\n\n`;
    mensaje += `Producto: ${producto.nombre}\n`;
    mensaje += `Marca: ${variante.marca}\n`;
    mensaje += `Talla: ${variante.talla || 'Unica'}\n`;
    mensaje += `Color: ${variante.color}\n`;
    mensaje += `Precio: ${variante.precio.toLocaleString()} Bs.\n\n`;
    mensaje += `Consulto por disponibilidad y envios a nivel nacional.\n`;
    mensaje += `Quedo atento a su respuesta.`;
    
    const cleanPhone = WHATSAPP_NUMBER.replace(/\D/g, '');
    window.open(`https://wa.me/${cleanPhone}?text=${encodeURIComponent(mensaje)}`, '_blank');
  };

  const openProductModal = (producto) => {
    setSelectedProduct(producto);
    setSelectedVariante(producto.variantes.find(v => v.estaDisponible) || producto.variantes[0]);
  };

  const closeModal = () => {
    setSelectedProduct(null);
    setSelectedVariante(null);
  };

  const getRangoPrecio = (variantes) => {
    const precios = variantes.map(v => v.precio);
    const min = Math.min(...precios);
    const max = Math.max(...precios);
    if (min === max) return `${min.toLocaleString()} Bs.`;
    return `${min.toLocaleString()} - ${max.toLocaleString()} Bs.`;
  };

  const getTallasDisponibles = (variantes) => {
    const tallas = [...new Set(variantes.map(v => v.talla).filter(t => t && t !== 'ST'))];
    return tallas;
  };

  const getColoresDisponibles = (variantes) => {
    const colores = [...new Set(variantes.map(v => v.color).filter(c => c))];
    return colores;
  };

  return (
    <div className="catalogo-container">
      
      {/* Banner de envíos nacionales */}
      <div className="envios-banner">
        <div className="envios-banner-content">
          <span className="envios-icon"></span>
          <span className="envios-texto">Envios a nivel nacional - Consulta por disponibilidad</span>
        </div>
      </div>

      {/* Filtros */}
      <div className="filtros-section">
        <div className="filtros-container">
          <div className="search-wrapper">
            <input
              type="text"
              placeholder="Buscar producto por nombre..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
          </div>
          
          <div className="categorias-filtro">
            <button
              className={`filtro-btn ${selectedCategoria === 'todos' ? 'active' : ''}`}
              onClick={() => setSelectedCategoria('todos')}
            >
              TODOS
            </button>
            {categorias.map(cat => (
              <button
                key={cat}
                className={`filtro-btn ${selectedCategoria === cat ? 'active' : ''}`}
                onClick={() => setSelectedCategoria(cat)}
              >
                {cat.toUpperCase()}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Productos Grid */}
      {loading ? (
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Cargando catalogo de productos...</p>
        </div>
      ) : filteredProductos.length === 0 ? (
        <div className="empty-container">
          <p>No se encontraron productos</p>
          <p className="empty-hint">Intente con otros terminos de busqueda</p>
        </div>
      ) : (
        <div className="productos-grid">
          {filteredProductos.map(producto => {
            const rangoPrecio = getRangoPrecio(producto.variantes);
            const tallasDisponibles = getTallasDisponibles(producto.variantes);
            const coloresDisponibles = getColoresDisponibles(producto.variantes);
            const tieneMultiplesVariantes = producto.variantes.length > 1;
            const precioUnico = producto.variantes.length === 1 ? producto.variantes[0].precio : null;
            
            return (
              <div key={producto.id} className="product-card">
                <div className="product-image-wrapper">
                  <img 
                    src={producto.imagenUrl || `https://placehold.co/400x400/2a2a2a/4B5320?text=${encodeURIComponent(producto.nombre)}`} 
                    alt={producto.nombre}
                    className="product-image"
                    onError={(e) => {
                      e.target.src = `https://placehold.co/400x400/2a2a2a/4B5320?text=Sin+Imagen`;
                    }}
                  />
                  {producto.estaDisponible ? (
                    <span className="stock-badge available">DISPONIBLE</span>
                  ) : (
                    <span className="stock-badge unavailable">CONSULTAR</span>
                  )}
                  {tieneMultiplesVariantes && (
                    <span className="variantes-badge">{producto.variantes.length} VARIANTES</span>
                  )}
                </div>
                <div className="product-info">
                  <h3 className="product-title">{producto.nombre}</h3>
                  <div className="product-category">{producto.categoria}</div>
                  <div className="product-variantes-info">
                    {tallasDisponibles.length > 0 && (
                      <div className="variante-info-item">
                        <span className="variante-label">Tallas:</span>
                        <span className="variante-value">{tallasDisponibles.join(', ')}</span>
                      </div>
                    )}
                    {coloresDisponibles.length > 0 && (
                      <div className="variante-info-item">
                        <span className="variante-label">Colores:</span>
                        <span className="variante-value">{coloresDisponibles.join(', ')}</span>
                      </div>
                    )}
                  </div>
                  <div className="product-price">
                    {precioUnico ? (
                      <>{precioUnico.toLocaleString()} Bs.</>
                    ) : (
                      <>{rangoPrecio}</>
                    )}
                  </div>
                  <div className="product-actions">
                    <button 
                      className="btn-details"
                      onClick={() => openProductModal(producto)}
                    >
                      VER DETALLES
                    </button>
                    <button 
                      className="btn-whatsapp"
                      onClick={() => handleWhatsAppContact(producto)}
                    >
                      CONSULTAR
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal de detalles del producto */}
      {selectedProduct && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={closeModal}>×</button>
            <div className="modal-body">
              <div className="modal-image">
                <img 
                  src={selectedProduct.imagenUrl || `https://placehold.co/500x500/2a2a2a/4B5320?text=${encodeURIComponent(selectedProduct.nombre)}`} 
                  alt={selectedProduct.nombre}
                  onError={(e) => {
                    e.target.src = `https://placehold.co/500x500/2a2a2a/4B5320?text=Sin+Imagen`;
                  }}
                />
                <div className={`modal-stock ${selectedProduct.estaDisponible ? 'in-stock' : 'out-stock'}`}>
                  {selectedProduct.estaDisponible ? 'DISPONIBLE' : 'CONSULTAR DISPONIBILIDAD'}
                </div>
              </div>
              <div className="modal-info">
                <h2>{selectedProduct.nombre}</h2>
                <p className="modal-description">
                  {selectedProduct.descripcion || 'Producto de alta calidad para uso tactico y militar. Realizamos envios a todo el pais.'}
                </p>

                <div className="modal-variantes">
                  <h3>VARIANTES DISPONIBLES</h3>
                  <div className="variantes-lista">
                    {selectedProduct.variantes.map((variante, idx) => (
                      <div 
                        key={idx} 
                        className={`variante-item ${selectedVariante?.id === variante.id ? 'selected' : ''}`}
                        onClick={() => setSelectedVariante(variante)}
                      >
                        <div className="variante-detalles">
                          <span className="variante-marca">{variante.marca}</span>
                          <span className="variante-talla">{variante.talla || 'UNICA'}</span>
                          <span className="variante-color">{variante.color}</span>
                          <span className="variante-precio">{variante.precio.toLocaleString()} Bs.</span>
                          {!variante.estaDisponible && (
                            <span className="variante-agotado">CONSULTAR</span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="modal-actions">
                  <button 
                    className="btn-whatsapp-modal"
                    onClick={() => handleWhatsAppContact(selectedProduct, selectedVariante)}
                  >
                    CONSULTAR POR WHATSAPP
                  </button>
                </div>
                
                <div className="modal-envios">
                  <p className="envios-nota"> Realizamos envios a nivel nacional</p>
                  <p className="envios-contacto">Contactanos por WhatsApp para mas informacion</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CatalogoWeb;