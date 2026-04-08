-- ========================================================
-- SCRIPT COMPLETO  - TIENDA MILITAR
-- ========================================================
-- EJECUTAR DESPUES DE: POST /api/Setup/inicializar-sistema
-- ========================================================

-- ========================================================
-- 1. LIMPIEZA DE DATOS EXISTENTES (OPCIONAL)
-- ========================================================
/*
TRUNCATE TABLE 
    "RefreshTokens", 
    "DetallesLogistica", 
    "DetallesVentas", 
    "Ventas", 
    "StocksLocales", 
    "ProductoVariantes", 
    "Productos", 
    "Tallas", 
    "Marcas", 
    "Colores", 
    "Categorias", 
    "Notificaciones", 
    "LogsAuditoria", 
    "Empleados", 
    "Clientes", 
    "Users", 
    "LibrosActas", 
    "Sucursales", 
    "ConfiguracionesDescuentos", 
    "Proveedores", 
    "Traspasos", 
    "Encomiendas"
RESTART IDENTITY CASCADE;
*/

-- ========================================================
-- 2. SUCURSALES (Cochabamba: 1 Central + 6 tiendas, Santa Cruz: 3, Tarija: 1)
-- ========================================================
INSERT INTO "Sucursales" ("Id", "Nombre", "Descripcion", "Direccion", "Telefono", "Departamento", "Estado", "EsCentral", "CreatedAt", "UpdatedAt")
SELECT * FROM (VALUES
    -- COCHABAMBA (7 sucursales)
    ('11111111-1111-1111-1111-111111111101'::uuid, 'CENTRAL COCHABAMBA', 'Almacen Matriz y Oficinas Centrales', 'Av. Heroinas N° 123, Cochabamba', '4441001', 1, 1, true, NOW(), NOW()),
    ('11111111-1111-1111-1111-111111111102'::uuid, 'TIENDA CENTRO COCHABAMBA', 'Sucursal Zona Central', 'Calle 25 de Mayo N° 456', '4441002', 1, 1, false, NOW(), NOW()),
    ('11111111-1111-1111-1111-111111111103'::uuid, 'TIENDA QUILACOLLO', 'Sucursal Valle Alto', 'Plaza Bolivar S/N, Quillacollo', '4441003', 1, 1, false, NOW(), NOW()),
    ('11111111-1111-1111-1111-111111111104'::uuid, 'TIENDA SAGRA', 'Sucursal Zona Sur', 'Av. Blanco Galindo Km 7', '4441004', 1, 1, false, NOW(), NOW()),
    ('11111111-1111-1111-1111-111111111105'::uuid, 'TIENDA TIQUIPAYA', 'Sucursal Zona Noroeste', 'Av. Integración N° 789', '4441005', 1, 1, false, NOW(), NOW()),
    ('11111111-1111-1111-1111-111111111106'::uuid, 'TIENDA VINTO', 'Sucursal Zona Oeste', 'Av. Panamericana N° 321', '4441006', 1, 1, false, NOW(), NOW()),
    ('11111111-1111-1111-1111-111111111107'::uuid, 'TIENDA COLCAPIRHUA', 'Sucursal Zona Norte', 'Calle Bolivar N° 654', '4441007', 1, 1, false, NOW(), NOW()),
    
    -- SANTA CRUZ (3 tiendas)
    ('11111111-1111-1111-1111-111111111108'::uuid, 'TIENDA PLAN 3000', 'Sucursal Zona Sudeste', 'Av. Paurito N° 123, Plan 3000', '3331001', 2, 1, false, NOW(), NOW()),
    ('11111111-1111-1111-1111-111111111109'::uuid, 'TIENDA EQUIPETROL', 'Sucursal Zona Norte', 'Av. Radial 17 1/2 N° 456', '3331002', 2, 1, false, NOW(), NOW()),
    ('11111111-1111-1111-1111-111111111110'::uuid, 'TIENDA MONTERO', 'Sucursal Ciudad de Montero', 'Av. Internacional N° 789, Montero', '3331003', 2, 1, false, NOW(), NOW()),
    
    -- TARIJA (1 tienda)
    ('11111111-1111-1111-1111-111111111111'::uuid, 'TIENDA TARIJA CENTRO', 'Sucursal Principal Tarija', 'Calle Sucre N° 456, Tarija', '6661001', 3, 1, false, NOW(), NOW())
) AS src("Id", "Nombre", "Descripcion", "Direccion", "Telefono", "Departamento", "Estado", "EsCentral", "CreatedAt", "UpdatedAt")
WHERE NOT EXISTS (SELECT 1 FROM "Sucursales" WHERE "Id" = src."Id");

-- ========================================================
-- 3. CATEGORIAS (usando IDs del SetupController)
-- ========================================================
INSERT INTO "Categorias" ("Id", "Nombre", "Descripcion", "Activo", "CreatedAt", "UpdatedAt")
SELECT * FROM (VALUES
    ('20000000-0000-0000-0000-000000000001'::uuid, 'Indumentaria', 'Ropa, Uniformes y Accesorios de Vestir', true, NOW(), NOW()),
    ('20000000-0000-0000-0000-000000000002'::uuid, 'Calzados', 'Botas, Zapatos y Calzado Militar', true, NOW(), NOW()),
    ('20000000-0000-0000-0000-000000000003'::uuid, 'Accesorios', 'Equipo Tactico, Herramientas y Complementos', true, NOW(), NOW())
) AS src("Id", "Nombre", "Descripcion", "Activo", "CreatedAt", "UpdatedAt")
WHERE NOT EXISTS (SELECT 1 FROM "Categorias" WHERE "Id" = src."Id");

-- ========================================================
-- 4. MARCAS
-- ========================================================
INSERT INTO "Marcas" ("Id", "CategoriaId", "Nombre", "Activo", "CreatedAt")
SELECT * FROM (VALUES
    -- Indumentaria
    ('30000000-0000-0000-0000-000000000301'::uuid, '20000000-0000-0000-0000-000000000001'::uuid, 'Truspec', true, NOW()),
    ('30000000-0000-0000-0000-000000000302'::uuid, '20000000-0000-0000-0000-000000000001'::uuid, '5.11 Tactical', true, NOW()),
    ('30000000-0000-0000-0000-000000000303'::uuid, '20000000-0000-0000-0000-000000000001'::uuid, 'Condor', true, NOW()),
    ('30000000-0000-0000-0000-000000000304'::uuid, '20000000-0000-0000-0000-000000000001'::uuid, 'NM Policia', true, NOW()),
    
    -- Calzados
    ('30000000-0000-0000-0000-000000000305'::uuid, '20000000-0000-0000-0000-000000000002'::uuid, 'Ranger', true, NOW()),
    ('30000000-0000-0000-0000-000000000306'::uuid, '20000000-0000-0000-0000-000000000002'::uuid, 'Wellco', true, NOW()),
    ('30000000-0000-0000-0000-000000000307'::uuid, '20000000-0000-0000-0000-000000000002'::uuid, 'Under Armour', true, NOW()),
    
    -- Accesorios
    ('30000000-0000-0000-0000-000000000308'::uuid, '20000000-0000-0000-0000-000000000003'::uuid, 'Uyustools', true, NOW()),
    ('30000000-0000-0000-0000-000000000309'::uuid, '20000000-0000-0000-0000-000000000003'::uuid, 'Silver Knight', true, NOW())
) AS src("Id", "CategoriaId", "Nombre", "Activo", "CreatedAt")
WHERE NOT EXISTS (SELECT 1 FROM "Marcas" WHERE "Id" = src."Id");

-- ========================================================
-- 5. TALLAS
-- ========================================================
INSERT INTO "Tallas" ("Id", "CategoriaId", "Valor", "Activo", "CreatedAt")
SELECT * FROM (VALUES
    -- Indumentaria
    ('40000000-0000-0000-0000-000000000401'::uuid, '20000000-0000-0000-0000-000000000001'::uuid, 'S', true, NOW()),
    ('40000000-0000-0000-0000-000000000402'::uuid, '20000000-0000-0000-0000-000000000001'::uuid, 'M', true, NOW()),
    ('40000000-0000-0000-0000-000000000403'::uuid, '20000000-0000-0000-0000-000000000001'::uuid, 'L', true, NOW()),
    ('40000000-0000-0000-0000-000000000404'::uuid, '20000000-0000-0000-0000-000000000001'::uuid, 'XL', true, NOW()),
    ('40000000-0000-0000-0000-000000000405'::uuid, '20000000-0000-0000-0000-000000000001'::uuid, 'XXL', true, NOW()),
    
    -- Calzados
    ('40000000-0000-0000-0000-000000000406'::uuid, '20000000-0000-0000-0000-000000000002'::uuid, '38', true, NOW()),
    ('40000000-0000-0000-0000-000000000407'::uuid, '20000000-0000-0000-0000-000000000002'::uuid, '39', true, NOW()),
    ('40000000-0000-0000-0000-000000000408'::uuid, '20000000-0000-0000-0000-000000000002'::uuid, '40', true, NOW()),
    ('40000000-0000-0000-0000-000000000409'::uuid, '20000000-0000-0000-0000-000000000002'::uuid, '41', true, NOW()),
    ('40000000-0000-0000-0000-000000000410'::uuid, '20000000-0000-0000-0000-000000000002'::uuid, '42', true, NOW()),
    ('40000000-0000-0000-0000-000000000411'::uuid, '20000000-0000-0000-0000-000000000002'::uuid, '43', true, NOW()),
    
    -- Accesorios
    ('40000000-0000-0000-0000-000000000412'::uuid, '20000000-0000-0000-0000-000000000003'::uuid, 'ST', true, NOW())
) AS src("Id", "CategoriaId", "Valor", "Activo", "CreatedAt")
WHERE NOT EXISTS (SELECT 1 FROM "Tallas" WHERE "Id" = src."Id");

-- ========================================================
-- 6. COLORES
-- ========================================================
INSERT INTO "Colores" ("Id", "Nombre", "CodigoHexadecimal", "Activo", "CreatedAt")
SELECT * FROM (VALUES
    ('50000000-0000-0000-0000-000000000501'::uuid, 'Multicam', '#8B7355', true, NOW()),
    ('50000000-0000-0000-0000-000000000502'::uuid, 'Kaki', '#C3B091', true, NOW()),
    ('50000000-0000-0000-0000-000000000503'::uuid, 'Negro', '#1A1A1A', true, NOW()),
    ('50000000-0000-0000-0000-000000000504'::uuid, 'Verde Olivo', '#4B5320', true, NOW()),
    ('50000000-0000-0000-0000-000000000505'::uuid, 'Coyote', '#9E7B5C', true, NOW()),
    ('50000000-0000-0000-0000-000000000506'::uuid, 'Azul', '#1E3A5F', true, NOW())
) AS src("Id", "Nombre", "CodigoHexadecimal", "Activo", "CreatedAt")
WHERE NOT EXISTS (SELECT 1 FROM "Colores" WHERE "Id" = src."Id");

-- ========================================================
-- 7. PROVEEDORES
-- ========================================================
INSERT INTO "Proveedores" ("Id", "NombreCompleto", "Descripcion", "Telefono", "Email", "Activo", "CreatedAt", "UpdatedAt")
SELECT * FROM (VALUES
    ('60000000-0000-0000-0000-000000000601'::uuid, 'Importaciones Militares S.R.L.', 'Distribuidor oficial de equipamiento tactico', '70001111', 'ventas@importacionesmilitares.com', true, NOW(), NOW()),
    ('60000000-0000-0000-0000-000000000602'::uuid, 'Tactical Gear Bolivia', 'Equipamiento tactico y uniformes', '70002222', 'info@tacticalgear.bo', true, NOW(), NOW())
) AS src("Id", "NombreCompleto", "Descripcion", "Telefono", "Email", "Activo", "CreatedAt", "UpdatedAt")
WHERE NOT EXISTS (SELECT 1 FROM "Proveedores" WHERE "Id" = src."Id");

-- ========================================================
-- 8. PRODUCTOS
-- ========================================================
INSERT INTO "Productos" ("Id", "CategoriaId", "ProveedorId", "Nombre", "Descripcion", "ImagenUrl", "MostrarEnWeb", "Estado", "CreatedAt", "UpdatedAt")
SELECT * FROM (VALUES
    ('70000000-0000-0000-0000-000000000701'::uuid, '20000000-0000-0000-0000-000000000001'::uuid, '60000000-0000-0000-0000-000000000601'::uuid, 
    'Pantalon Tactico Truspec', 
    'Pantalon tactico de alta resistencia con multiples bolsillos y refuerzos en rodillas.', 
    'https://http2.mlstatic.com/D_NQ_NP_740955-MLA89068721615_072025-O.webp', true, 1, NOW(), NOW()),
    
    ('70000000-0000-0000-0000-000000000702'::uuid, '20000000-0000-0000-0000-000000000001'::uuid, '60000000-0000-0000-0000-000000000602'::uuid, 
    'Camisa Tactica 5.11', 
    'Camisa tactica de manga larga con bolsillos ocultos y tejido transpirable.', 
    'https://images-na.ssl-images-amazon.com/images/I/61PDmgOGSfL._AC_UL375_SR375,375_.jpg', true, 1, NOW(), NOW()),
    
    ('70000000-0000-0000-0000-000000000703'::uuid, '20000000-0000-0000-0000-000000000001'::uuid, '60000000-0000-0000-0000-000000000601'::uuid, 
    'Boina Militar', 
    'Boina de lana de alta calidad para uso ceremonial y de campo.', 
    'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRMKZoOiXt3Cz0DKJg-4WJ75IogwtRs1Vdgbw&s', true, 1, NOW(), NOW()),
    
    ('70000000-0000-0000-0000-000000000704'::uuid, '20000000-0000-0000-0000-000000000002'::uuid, '60000000-0000-0000-0000-000000000601'::uuid, 
    'Botas Ranger', 
    'Botas tacticas de alta resistencia, impermeables y con punta de acero.', 
    'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTKR_7ehWyWstPqpG5ARf8Zm07iSnjQH-7QiQ&s', true, 1, NOW(), NOW()),
    
    ('70000000-0000-0000-0000-000000000705'::uuid, '20000000-0000-0000-0000-000000000003'::uuid, '60000000-0000-0000-0000-000000000602'::uuid, 
    'Navaja Tactica Uyustools', 
    'Navaja plegable de acero inoxidable con sistema de apertura rapida.', 
    'https://images-na.ssl-images-amazon.com/images/I/61PDmgOGSfL._AC_UL375_SR375,375_.jpg', true, 1, NOW(), NOW()),
    
    ('70000000-0000-0000-0000-000000000706'::uuid, '20000000-0000-0000-0000-000000000001'::uuid, '60000000-0000-0000-0000-000000000602'::uuid, 
    'Chaleco Tactico Condor', 
    'Chaleco portaplacas con paneles MOLLE ajustables.', 
    'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS2eun5rLdxhbGLFHDzXsF9fmjPxJ3VqWaPTg&s', true, 1, NOW(), NOW()),
    
    ('70000000-0000-0000-0000-000000000707'::uuid, '20000000-0000-0000-0000-000000000003'::uuid, '60000000-0000-0000-0000-000000000601'::uuid, 
    'Mochila Tactica 40L', 
    'Mochila tactica impermeable con compartimento para laptop y paneles MOLLE.', 
    'https://http2.mlstatic.com/D_NQ_NP_740955-MLA89068721615_072025-O.webp', true, 1, NOW(), NOW())
) AS src("Id", "CategoriaId", "ProveedorId", "Nombre", "Descripcion", "ImagenUrl", "MostrarEnWeb", "Estado", "CreatedAt", "UpdatedAt")
WHERE NOT EXISTS (SELECT 1 FROM "Productos" WHERE "Id" = src."Id");

-- ========================================================
-- 9. VARIANTES DE PRODUCTOS
-- ========================================================
INSERT INTO "ProductoVariantes" ("Id", "ProductoId", "ColorId", "MarcaId", "TallaId", "PrecioNormal", "PrecioMayorista", "CantidadMinimaMayorista", "CantidadCentral", "CantidadEnTransito", "Activo", "CreatedAt", "UpdatedAt")
SELECT * FROM (VALUES
    -- Pantalon Tactico (ProductoId 701)
    ('70000000-0000-0000-0000-000000000801'::uuid, '70000000-0000-0000-0000-000000000701'::uuid, '50000000-0000-0000-0000-000000000503'::uuid, '30000000-0000-0000-0000-000000000301'::uuid, '40000000-0000-0000-0000-000000000402'::uuid, 250, NULL, NULL, 150, 0, true, NOW(), NOW()),
    ('70000000-0000-0000-0000-000000000802'::uuid, '70000000-0000-0000-0000-000000000701'::uuid, '50000000-0000-0000-0000-000000000503'::uuid, '30000000-0000-0000-0000-000000000301'::uuid, '40000000-0000-0000-0000-000000000403'::uuid, 250, NULL, NULL, 180, 0, true, NOW(), NOW()),
    ('70000000-0000-0000-0000-000000000803'::uuid, '70000000-0000-0000-0000-000000000701'::uuid, '50000000-0000-0000-0000-000000000503'::uuid, '30000000-0000-0000-0000-000000000301'::uuid, '40000000-0000-0000-0000-000000000404'::uuid, 250, NULL, NULL, 120, 0, true, NOW(), NOW()),
    
    -- Camisa Tactica (ProductoId 702)
    ('70000000-0000-0000-0000-000000000804'::uuid, '70000000-0000-0000-0000-000000000702'::uuid, '50000000-0000-0000-0000-000000000502'::uuid, '30000000-0000-0000-0000-000000000302'::uuid, '40000000-0000-0000-0000-000000000402'::uuid, 180, NULL, NULL, 100, 0, true, NOW(), NOW()),
    ('70000000-0000-0000-0000-000000000805'::uuid, '70000000-0000-0000-0000-000000000702'::uuid, '50000000-0000-0000-0000-000000000502'::uuid, '30000000-0000-0000-0000-000000000302'::uuid, '40000000-0000-0000-0000-000000000403'::uuid, 180, NULL, NULL, 120, 0, true, NOW(), NOW()),
    
    -- Boina Militar (ProductoId 703)
    ('70000000-0000-0000-0000-000000000806'::uuid, '70000000-0000-0000-0000-000000000703'::uuid, '50000000-0000-0000-0000-000000000503'::uuid, '30000000-0000-0000-0000-000000000304'::uuid, '40000000-0000-0000-0000-000000000401'::uuid, 65, 50, 12, 200, 0, true, NOW(), NOW()),
    ('70000000-0000-0000-0000-000000000807'::uuid, '70000000-0000-0000-0000-000000000703'::uuid, '50000000-0000-0000-0000-000000000503'::uuid, '30000000-0000-0000-0000-000000000304'::uuid, '40000000-0000-0000-0000-000000000402'::uuid, 65, 50, 12, 180, 0, true, NOW(), NOW()),
    ('70000000-0000-0000-0000-000000000808'::uuid, '70000000-0000-0000-0000-000000000703'::uuid, '50000000-0000-0000-0000-000000000503'::uuid, '30000000-0000-0000-0000-000000000304'::uuid, '40000000-0000-0000-0000-000000000403'::uuid, 65, 50, 12, 150, 0, true, NOW(), NOW()),
    
    -- Botas Ranger (ProductoId 704)
    ('70000000-0000-0000-0000-000000000809'::uuid, '70000000-0000-0000-0000-000000000704'::uuid, '50000000-0000-0000-0000-000000000503'::uuid, '30000000-0000-0000-0000-000000000305'::uuid, '40000000-0000-0000-0000-000000000408'::uuid, 550, 480, 6, 100, 0, true, NOW(), NOW()),
    ('70000000-0000-0000-0000-000000000810'::uuid, '70000000-0000-0000-0000-000000000704'::uuid, '50000000-0000-0000-0000-000000000503'::uuid, '30000000-0000-0000-0000-000000000305'::uuid, '40000000-0000-0000-0000-000000000409'::uuid, 550, 480, 6, 80, 0, true, NOW(), NOW()),
    ('70000000-0000-0000-0000-000000000811'::uuid, '70000000-0000-0000-0000-000000000704'::uuid, '50000000-0000-0000-0000-000000000503'::uuid, '30000000-0000-0000-0000-000000000305'::uuid, '40000000-0000-0000-0000-000000000410'::uuid, 550, 480, 6, 60, 0, true, NOW(), NOW()),
    
    -- Navaja Tactica (ProductoId 705)
    ('70000000-0000-0000-0000-000000000812'::uuid, '70000000-0000-0000-0000-000000000705'::uuid, '50000000-0000-0000-0000-000000000503'::uuid, '30000000-0000-0000-0000-000000000308'::uuid, '40000000-0000-0000-0000-000000000412'::uuid, 180, 150, 12, 150, 0, true, NOW(), NOW()),
    
    -- Chaleco Tactico (ProductoId 706)
    ('70000000-0000-0000-0000-000000000813'::uuid, '70000000-0000-0000-0000-000000000706'::uuid, '50000000-0000-0000-0000-000000000501'::uuid, '30000000-0000-0000-0000-000000000303'::uuid, '40000000-0000-0000-0000-000000000403'::uuid, 850, 720, 5, 60, 0, true, NOW(), NOW()),
    ('70000000-0000-0000-0000-000000000814'::uuid, '70000000-0000-0000-0000-000000000706'::uuid, '50000000-0000-0000-0000-000000000503'::uuid, '30000000-0000-0000-0000-000000000303'::uuid, '40000000-0000-0000-0000-000000000403'::uuid, 850, 720, 5, 45, 0, true, NOW(), NOW()),
    
    -- Mochila Tactica (ProductoId 707)
    ('70000000-0000-0000-0000-000000000815'::uuid, '70000000-0000-0000-0000-000000000707'::uuid, '50000000-0000-0000-0000-000000000501'::uuid, '30000000-0000-0000-0000-000000000309'::uuid, '40000000-0000-0000-0000-000000000412'::uuid, 380, 320, 8, 80, 0, true, NOW(), NOW()),
    ('70000000-0000-0000-0000-000000000816'::uuid, '70000000-0000-0000-0000-000000000707'::uuid, '50000000-0000-0000-0000-000000000503'::uuid, '30000000-0000-0000-0000-000000000309'::uuid, '40000000-0000-0000-0000-000000000412'::uuid, 380, 320, 8, 60, 0, true, NOW(), NOW())
) AS src("Id", "ProductoId", "ColorId", "MarcaId", "TallaId", "PrecioNormal", "PrecioMayorista", "CantidadMinimaMayorista", "CantidadCentral", "CantidadEnTransito", "Activo", "CreatedAt", "UpdatedAt")
WHERE NOT EXISTS (SELECT 1 FROM "ProductoVariantes" WHERE "Id" = src."Id");

-- ========================================================
-- 10. STOCKS LOCALES (Todas las sucursales excepto Central)
-- ========================================================

-- COCHABAMBA - TIENDA CENTRO (SucursalId: 11111111-1111-1111-1111-111111111102)
INSERT INTO "StocksLocales" ("Id", "SucursalId", "ProductoVarianteId", "Cantidad", "CantidadCritica", "UpdatedAt")
SELECT gen_random_uuid(), '11111111-1111-1111-1111-111111111102'::uuid, "ProductoVarianteId", "Cantidad", "CantidadCritica", NOW()
FROM (VALUES
    ('70000000-0000-0000-0000-000000000801'::uuid, 15, 5),
    ('70000000-0000-0000-0000-000000000802'::uuid, 20, 5),
    ('70000000-0000-0000-0000-000000000803'::uuid, 12, 5),
    ('70000000-0000-0000-0000-000000000804'::uuid, 18, 5),
    ('70000000-0000-0000-0000-000000000805'::uuid, 15, 5),
    ('70000000-0000-0000-0000-000000000806'::uuid, 25, 8),
    ('70000000-0000-0000-0000-000000000807'::uuid, 30, 8),
    ('70000000-0000-0000-0000-000000000809'::uuid, 10, 3),
    ('70000000-0000-0000-0000-000000000810'::uuid, 8, 3),
    ('70000000-0000-0000-0000-000000000812'::uuid, 20, 5),
    ('70000000-0000-0000-0000-000000000813'::uuid, 5, 2),
    ('70000000-0000-0000-0000-000000000815'::uuid, 8, 2),
    ('70000000-0000-0000-0000-000000000816'::uuid, 6, 2)
) AS v("ProductoVarianteId", "Cantidad", "CantidadCritica")
WHERE NOT EXISTS (SELECT 1 FROM "StocksLocales" WHERE "SucursalId" = '11111111-1111-1111-1111-111111111102'::uuid AND "ProductoVarianteId" = v."ProductoVarianteId");

-- COCHABAMBA - QUILACOLLO (SucursalId: 11111111-1111-1111-1111-111111111103)
INSERT INTO "StocksLocales" ("Id", "SucursalId", "ProductoVarianteId", "Cantidad", "CantidadCritica", "UpdatedAt")
SELECT gen_random_uuid(), '11111111-1111-1111-1111-111111111103'::uuid, "ProductoVarianteId", "Cantidad", "CantidadCritica", NOW()
FROM (VALUES
    ('70000000-0000-0000-0000-000000000801'::uuid, 12, 5),
    ('70000000-0000-0000-0000-000000000803'::uuid, 10, 5),
    ('70000000-0000-0000-0000-000000000804'::uuid, 14, 5),
    ('70000000-0000-0000-0000-000000000806'::uuid, 20, 8),
    ('70000000-0000-0000-0000-000000000808'::uuid, 18, 8),
    ('70000000-0000-0000-0000-000000000809'::uuid, 6, 3),
    ('70000000-0000-0000-0000-000000000811'::uuid, 4, 3),
    ('70000000-0000-0000-0000-000000000812'::uuid, 15, 5),
    ('70000000-0000-0000-0000-000000000814'::uuid, 4, 2),
    ('70000000-0000-0000-0000-000000000815'::uuid, 6, 2)
) AS v("ProductoVarianteId", "Cantidad", "CantidadCritica")
WHERE NOT EXISTS (SELECT 1 FROM "StocksLocales" WHERE "SucursalId" = '11111111-1111-1111-1111-111111111103'::uuid AND "ProductoVarianteId" = v."ProductoVarianteId");

-- COCHABAMBA - SAGRA (SucursalId: 11111111-1111-1111-1111-111111111104)
INSERT INTO "StocksLocales" ("Id", "SucursalId", "ProductoVarianteId", "Cantidad", "CantidadCritica", "UpdatedAt")
SELECT gen_random_uuid(), '11111111-1111-1111-1111-111111111104'::uuid, "ProductoVarianteId", "Cantidad", "CantidadCritica", NOW()
FROM (VALUES
    ('70000000-0000-0000-0000-000000000802'::uuid, 14, 5),
    ('70000000-0000-0000-0000-000000000803'::uuid, 8, 5),
    ('70000000-0000-0000-0000-000000000805'::uuid, 12, 5),
    ('70000000-0000-0000-0000-000000000807'::uuid, 22, 8),
    ('70000000-0000-0000-0000-000000000810'::uuid, 5, 3),
    ('70000000-0000-0000-0000-000000000811'::uuid, 3, 3),
    ('70000000-0000-0000-0000-000000000812'::uuid, 12, 5),
    ('70000000-0000-0000-0000-000000000813'::uuid, 3, 2),
    ('70000000-0000-0000-0000-000000000816'::uuid, 5, 2)
) AS v("ProductoVarianteId", "Cantidad", "CantidadCritica")
WHERE NOT EXISTS (SELECT 1 FROM "StocksLocales" WHERE "SucursalId" = '11111111-1111-1111-1111-111111111104'::uuid AND "ProductoVarianteId" = v."ProductoVarianteId");

-- COCHABAMBA - TIQUIPAYA (SucursalId: 11111111-1111-1111-1111-111111111105)
INSERT INTO "StocksLocales" ("Id", "SucursalId", "ProductoVarianteId", "Cantidad", "CantidadCritica", "UpdatedAt")
SELECT gen_random_uuid(), '11111111-1111-1111-1111-111111111105'::uuid, "ProductoVarianteId", "Cantidad", "CantidadCritica", NOW()
FROM (VALUES
    ('70000000-0000-0000-0000-000000000801'::uuid, 10, 5),
    ('70000000-0000-0000-0000-000000000804'::uuid, 16, 5),
    ('70000000-0000-0000-0000-000000000805'::uuid, 14, 5),
    ('70000000-0000-0000-0000-000000000806'::uuid, 18, 8),
    ('70000000-0000-0000-0000-000000000808'::uuid, 15, 8),
    ('70000000-0000-0000-0000-000000000809'::uuid, 8, 3),
    ('70000000-0000-0000-0000-000000000812'::uuid, 18, 5),
    ('70000000-0000-0000-0000-000000000814'::uuid, 5, 2),
    ('70000000-0000-0000-0000-000000000815'::uuid, 7, 2)
) AS v("ProductoVarianteId", "Cantidad", "CantidadCritica")
WHERE NOT EXISTS (SELECT 1 FROM "StocksLocales" WHERE "SucursalId" = '11111111-1111-1111-1111-111111111105'::uuid AND "ProductoVarianteId" = v."ProductoVarianteId");

-- COCHABAMBA - VINTO (SucursalId: 11111111-1111-1111-1111-111111111106)
INSERT INTO "StocksLocales" ("Id", "SucursalId", "ProductoVarianteId", "Cantidad", "CantidadCritica", "UpdatedAt")
SELECT gen_random_uuid(), '11111111-1111-1111-1111-111111111106'::uuid, "ProductoVarianteId", "Cantidad", "CantidadCritica", NOW()
FROM (VALUES
    ('70000000-0000-0000-0000-000000000802'::uuid, 10, 5),
    ('70000000-0000-0000-0000-000000000803'::uuid, 6, 5),
    ('70000000-0000-0000-0000-000000000807'::uuid, 20, 8),
    ('70000000-0000-0000-0000-000000000808'::uuid, 16, 8),
    ('70000000-0000-0000-0000-000000000810'::uuid, 4, 3),
    ('70000000-0000-0000-0000-000000000811'::uuid, 5, 3),
    ('70000000-0000-0000-0000-000000000812'::uuid, 10, 5),
    ('70000000-0000-0000-0000-000000000813'::uuid, 3, 2),
    ('70000000-0000-0000-0000-000000000816'::uuid, 4, 2)
) AS v("ProductoVarianteId", "Cantidad", "CantidadCritica")
WHERE NOT EXISTS (SELECT 1 FROM "StocksLocales" WHERE "SucursalId" = '11111111-1111-1111-1111-111111111106'::uuid AND "ProductoVarianteId" = v."ProductoVarianteId");

-- COCHABAMBA - COLCAPIRHUA (SucursalId: 11111111-1111-1111-1111-111111111107)
INSERT INTO "StocksLocales" ("Id", "SucursalId", "ProductoVarianteId", "Cantidad", "CantidadCritica", "UpdatedAt")
SELECT gen_random_uuid(), '11111111-1111-1111-1111-111111111107'::uuid, "ProductoVarianteId", "Cantidad", "CantidadCritica", NOW()
FROM (VALUES
    ('70000000-0000-0000-0000-000000000801'::uuid, 8, 5),
    ('70000000-0000-0000-0000-000000000804'::uuid, 12, 5),
    ('70000000-0000-0000-0000-000000000805'::uuid, 10, 5),
    ('70000000-0000-0000-0000-000000000806'::uuid, 15, 8),
    ('70000000-0000-0000-0000-000000000809'::uuid, 5, 3),
    ('70000000-0000-0000-0000-000000000811'::uuid, 4, 3),
    ('70000000-0000-0000-0000-000000000812'::uuid, 12, 5),
    ('70000000-0000-0000-0000-000000000814'::uuid, 4, 2),
    ('70000000-0000-0000-0000-000000000815'::uuid, 5, 2)
) AS v("ProductoVarianteId", "Cantidad", "CantidadCritica")
WHERE NOT EXISTS (SELECT 1 FROM "StocksLocales" WHERE "SucursalId" = '11111111-1111-1111-1111-111111111107'::uuid AND "ProductoVarianteId" = v."ProductoVarianteId");

-- SANTA CRUZ - PLAN 3000 (SucursalId: 11111111-1111-1111-1111-111111111108)
INSERT INTO "StocksLocales" ("Id", "SucursalId", "ProductoVarianteId", "Cantidad", "CantidadCritica", "UpdatedAt")
SELECT gen_random_uuid(), '11111111-1111-1111-1111-111111111108'::uuid, "ProductoVarianteId", "Cantidad", "CantidadCritica", NOW()
FROM (VALUES
    ('70000000-0000-0000-0000-000000000801'::uuid, 18, 5),
    ('70000000-0000-0000-0000-000000000802'::uuid, 22, 5),
    ('70000000-0000-0000-0000-000000000804'::uuid, 20, 5),
    ('70000000-0000-0000-0000-000000000807'::uuid, 35, 8),
    ('70000000-0000-0000-0000-000000000808'::uuid, 28, 8),
    ('70000000-0000-0000-0000-000000000809'::uuid, 12, 3),
    ('70000000-0000-0000-0000-000000000810'::uuid, 10, 3),
    ('70000000-0000-0000-0000-000000000812'::uuid, 25, 5),
    ('70000000-0000-0000-0000-000000000813'::uuid, 8, 2),
    ('70000000-0000-0000-0000-000000000815'::uuid, 10, 2),
    ('70000000-0000-0000-0000-000000000816'::uuid, 8, 2)
) AS v("ProductoVarianteId", "Cantidad", "CantidadCritica")
WHERE NOT EXISTS (SELECT 1 FROM "StocksLocales" WHERE "SucursalId" = '11111111-1111-1111-1111-111111111108'::uuid AND "ProductoVarianteId" = v."ProductoVarianteId");

-- SANTA CRUZ - EQUIPETROL (SucursalId: 11111111-1111-1111-1111-111111111109)
INSERT INTO "StocksLocales" ("Id", "SucursalId", "ProductoVarianteId", "Cantidad", "CantidadCritica", "UpdatedAt")
SELECT gen_random_uuid(), '11111111-1111-1111-1111-111111111109'::uuid, "ProductoVarianteId", "Cantidad", "CantidadCritica", NOW()
FROM (VALUES
    ('70000000-0000-0000-0000-000000000801'::uuid, 12, 5),
    ('70000000-0000-0000-0000-000000000803'::uuid, 10, 5),
    ('70000000-0000-0000-0000-000000000805'::uuid, 15, 5),
    ('70000000-0000-0000-0000-000000000806'::uuid, 22, 8),
    ('70000000-0000-0000-0000-000000000809'::uuid, 8, 3),
    ('70000000-0000-0000-0000-000000000811'::uuid, 6, 3),
    ('70000000-0000-0000-0000-000000000812'::uuid, 18, 5),
    ('70000000-0000-0000-0000-000000000814'::uuid, 5, 2),
    ('70000000-0000-0000-0000-000000000816'::uuid, 6, 2)
) AS v("ProductoVarianteId", "Cantidad", "CantidadCritica")
WHERE NOT EXISTS (SELECT 1 FROM "StocksLocales" WHERE "SucursalId" = '11111111-1111-1111-1111-111111111109'::uuid AND "ProductoVarianteId" = v."ProductoVarianteId");

-- SANTA CRUZ - MONTERO (SucursalId: 11111111-1111-1111-1111-111111111110)
INSERT INTO "StocksLocales" ("Id", "SucursalId", "ProductoVarianteId", "Cantidad", "CantidadCritica", "UpdatedAt")
SELECT gen_random_uuid(), '11111111-1111-1111-1111-111111111110'::uuid, "ProductoVarianteId", "Cantidad", "CantidadCritica", NOW()
FROM (VALUES
    ('70000000-0000-0000-0000-000000000802'::uuid, 10, 5),
    ('70000000-0000-0000-0000-000000000804'::uuid, 14, 5),
    ('70000000-0000-0000-0000-000000000805'::uuid, 12, 5),
    ('70000000-0000-0000-0000-000000000807'::uuid, 20, 8),
    ('70000000-0000-0000-0000-000000000808'::uuid, 18, 8),
    ('70000000-0000-0000-0000-000000000810'::uuid, 6, 3),
    ('70000000-0000-0000-0000-000000000812'::uuid, 15, 5),
    ('70000000-0000-0000-0000-000000000813'::uuid, 4, 2),
    ('70000000-0000-0000-0000-000000000815'::uuid, 6, 2)
) AS v("ProductoVarianteId", "Cantidad", "CantidadCritica")
WHERE NOT EXISTS (SELECT 1 FROM "StocksLocales" WHERE "SucursalId" = '11111111-1111-1111-1111-111111111110'::uuid AND "ProductoVarianteId" = v."ProductoVarianteId");

-- TARIJA - CENTRO (SucursalId: 11111111-1111-1111-1111-111111111111)
INSERT INTO "StocksLocales" ("Id", "SucursalId", "ProductoVarianteId", "Cantidad", "CantidadCritica", "UpdatedAt")
SELECT gen_random_uuid(), '11111111-1111-1111-1111-111111111111'::uuid, "ProductoVarianteId", "Cantidad", "CantidadCritica", NOW()
FROM (VALUES
    ('70000000-0000-0000-0000-000000000801'::uuid, 6, 5),
    ('70000000-0000-0000-0000-000000000802'::uuid, 8, 5),
    ('70000000-0000-0000-0000-000000000804'::uuid, 10, 5),
    ('70000000-0000-0000-0000-000000000806'::uuid, 15, 8),
    ('70000000-0000-0000-0000-000000000807'::uuid, 12, 8),
    ('70000000-0000-0000-0000-000000000809'::uuid, 3, 5),
    ('70000000-0000-0000-0000-000000000812'::uuid, 12, 5),
    ('70000000-0000-0000-0000-000000000814'::uuid, 3, 2),
    ('70000000-0000-0000-0000-000000000816'::uuid, 4, 2)
) AS v("ProductoVarianteId", "Cantidad", "CantidadCritica")
WHERE NOT EXISTS (SELECT 1 FROM "StocksLocales" WHERE "SucursalId" = '11111111-1111-1111-1111-111111111111'::uuid AND "ProductoVarianteId" = v."ProductoVarianteId");

-- ========================================================
-- 11. CONFIGURACION DE DESCUENTOS
-- ========================================================
INSERT INTO "ConfiguracionesDescuentos" ("Id", "CantidadMinima", "PorcentajeDescuento", "Activo", "CreatedAt")
SELECT gen_random_uuid(), "CantidadMinima", "PorcentajeDescuento", true, NOW()
FROM (VALUES
    (105, 5),
    (160, 10),
    (215, 15),
    (340, 20),
    (500, 25)
) AS v("CantidadMinima", "PorcentajeDescuento")
WHERE NOT EXISTS (SELECT 1 FROM "ConfiguracionesDescuentos" WHERE "CantidadMinima" = v."CantidadMinima");



-- ========================================================
-- VERIFICACION FINAL
-- ========================================================
SELECT 'SUCURSALES' as Tabla, COUNT(*) as Cantidad FROM "Sucursales"
UNION ALL
SELECT 'CATEGORIAS', COUNT(*) FROM "Categorias"
UNION ALL
SELECT 'MARCAS', COUNT(*) FROM "Marcas"
UNION ALL
SELECT 'TALLAS', COUNT(*) FROM "Tallas"
UNION ALL
SELECT 'COLORES', COUNT(*) FROM "Colores"
UNION ALL
SELECT 'PROVEEDORES', COUNT(*) FROM "Proveedores"
UNION ALL
SELECT 'PRODUCTOS', COUNT(*) FROM "Productos"
UNION ALL
SELECT 'PRODUCTO VARIANTES', COUNT(*) FROM "ProductoVariantes"
UNION ALL
SELECT 'STOCKS LOCALES', COUNT(*) FROM "StocksLocales"
UNION ALL
SELECT 'DESCUENTOS', COUNT(*) FROM "ConfiguracionesDescuentos";



