-- ============================================================
--  FumiÚnico – Base de Datos
--  Motor: MySQL 5.7+ / MariaDB 10.3+
--  Codificación: UTF-8 MB4
-- ============================================================

CREATE DATABASE IF NOT EXISTS fumiunico
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE fumiunico;

-- ------------------------------------------------------------
-- 1. SERVICIOS  (catálogo de servicios ofrecidos)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS servicios (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nombre      VARCHAR(100) NOT NULL,
  categoria   ENUM('Residencial','Comercial','Exterior','Interior','Residencial / Comercial','Exterior / Interior') NOT NULL DEFAULT 'Residencial',
  garantia    VARCHAR(50)  DEFAULT NULL,        -- Ej: "3 meses", "6 meses"
  descripcion TEXT         DEFAULT NULL,
  activo      TINYINT(1)   NOT NULL DEFAULT 1,
  creado_en   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO servicios (nombre, categoria, garantia, descripcion) VALUES
  ('Control de Cucarachas',  'Residencial',            '3 meses', 'Eliminación total con geles y tratamientos de barrera. Sin olores, sin manchas.'),
  ('Desratización',          'Residencial / Comercial','6 meses', 'Control integral de ratas y ratones con cebos, trampas y sellado de accesos.'),
  ('Fumigación de Zancudos', 'Exterior / Interior',    '2 meses', 'Nebulización ULV de alta eficiencia. Ideal para jardines, bodegas y locales.'),
  ('Control de Hormigas',    'Residencial',            '3 meses', 'Tratamiento focalizado y de barrera para todo tipo de hormigas.'),
  ('Desinsectación General', 'Comercial',              '4 meses', 'Programa integral para empresas, bodegas y restaurantes.'),
  ('Control de Arañas',      'Residencial',            '2 meses', 'Eliminación segura de arañas y sus huevos en interiores y exteriores.'),
  ('Otro',                   'Residencial',             NULL,      'Servicio personalizado según necesidad del cliente.');

-- ------------------------------------------------------------
-- 2. COTIZACIONES  (formulario de contacto del sitio web)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS cotizaciones (
  id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nombre        VARCHAR(150) NOT NULL,
  telefono      VARCHAR(30)  NOT NULL,
  servicio_id   INT UNSIGNED DEFAULT NULL,
  servicio_txt  VARCHAR(100) DEFAULT NULL,       -- texto libre si no coincide con catálogo
  mensaje       TEXT         DEFAULT NULL,
  estado        ENUM('nueva','en_proceso','cotizada','cerrada','cancelada') NOT NULL DEFAULT 'nueva',
  canal_origen  VARCHAR(50)  NOT NULL DEFAULT 'web',  -- web, whatsapp, llamada, etc.
  ip_origen     VARCHAR(45)  DEFAULT NULL,
  creado_en     DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  actualizado_en DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_cot_servicio FOREIGN KEY (servicio_id) REFERENCES servicios(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ------------------------------------------------------------
-- 3. CLIENTES  (registros consolidados de clientes)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS clientes (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nombre      VARCHAR(150) NOT NULL,
  telefono    VARCHAR(30)  NOT NULL UNIQUE,
  email       VARCHAR(150) DEFAULT NULL,
  direccion   TEXT         DEFAULT NULL,
  tipo        ENUM('residencial','comercial') NOT NULL DEFAULT 'residencial',
  activo      TINYINT(1)   NOT NULL DEFAULT 1,
  notas       TEXT         DEFAULT NULL,
  creado_en   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ------------------------------------------------------------
-- 4. ÓRDENES DE SERVICIO
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS ordenes (
  id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  cliente_id    INT UNSIGNED NOT NULL,
  servicio_id   INT UNSIGNED NOT NULL,
  cotizacion_id INT UNSIGNED DEFAULT NULL,
  tecnico       VARCHAR(150) DEFAULT NULL,
  fecha_programada DATE       DEFAULT NULL,
  hora_programada  TIME       DEFAULT NULL,
  fecha_realizada  DATE       DEFAULT NULL,
  precio        DECIMAL(10,2) DEFAULT NULL,
  estado        ENUM('programada','en_curso','realizada','garantia','cancelada') NOT NULL DEFAULT 'programada',
  observaciones TEXT          DEFAULT NULL,
  creado_en     DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  actualizado_en DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_ord_cliente    FOREIGN KEY (cliente_id)    REFERENCES clientes(id),
  CONSTRAINT fk_ord_servicio   FOREIGN KEY (servicio_id)   REFERENCES servicios(id),
  CONSTRAINT fk_ord_cotizacion FOREIGN KEY (cotizacion_id) REFERENCES cotizaciones(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ------------------------------------------------------------
-- 5. CERTIFICADOS DE FUMIGACIÓN
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS certificados (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  orden_id    INT UNSIGNED NOT NULL UNIQUE,
  numero      VARCHAR(50)  NOT NULL UNIQUE,    -- Ej: "CERT-2025-0001"
  fecha_emision DATE        NOT NULL,
  fecha_vence  DATE         DEFAULT NULL,
  archivo_pdf  VARCHAR(255) DEFAULT NULL,      -- ruta relativa al PDF generado
  creado_en   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_cert_orden FOREIGN KEY (orden_id) REFERENCES ordenes(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ------------------------------------------------------------
-- 6. TESTIMONIOS  (los que aparecen en la sección "Nosotros")
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS testimonios (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  cliente_nombre VARCHAR(100) NOT NULL,
  iniciales    CHAR(3)      NOT NULL,
  tipo_cliente VARCHAR(80)  DEFAULT NULL,    -- Ej: "Cliente Residencial"
  texto        TEXT         NOT NULL,
  activo       TINYINT(1)   NOT NULL DEFAULT 1,
  orden        TINYINT UNSIGNED NOT NULL DEFAULT 0,
  creado_en   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO testimonios (cliente_nombre, iniciales, tipo_cliente, texto, orden) VALUES
  ('María González', 'MG', 'Cliente Residencial',
   'Excelente servicio, puntual y efectivo. En 48 horas no quedó ninguna cucaracha. 100% recomendados.', 1),
  ('Carlos Restrepo', 'CR', 'Restaurante El Fogón',
   'Llevamos 2 años con contrato de mantenimiento y nuestro restaurante ha pasado todas las inspecciones sin problemas.', 2),
  ('Laura Peña', 'LP', 'Cliente Residencial',
   'Muy profesionales. Explicaron todo el proceso, usaron productos seguros cerca de mis perros. Garantía cumplida.', 3);

-- ------------------------------------------------------------
-- ÍNDICES adicionales para rendimiento
-- ------------------------------------------------------------
CREATE INDEX idx_cot_estado    ON cotizaciones(estado);
CREATE INDEX idx_cot_creado    ON cotizaciones(creado_en);
CREATE INDEX idx_ord_fecha     ON ordenes(fecha_programada);
CREATE INDEX idx_ord_estado    ON ordenes(estado);
CREATE INDEX idx_cli_telefono  ON clientes(telefono);
