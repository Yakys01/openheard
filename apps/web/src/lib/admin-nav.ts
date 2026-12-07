export const SETTINGS_NAV = [
  { group: "Personal", items: [["profile", "Perfil"], ["billing", "Facturación"], ["notifications", "Notificaciones"]] },
  { group: "Espacio de trabajo", items: [["general", "General"], ["branding", "Marca"], ["access", "Acceso"], ["team", "Equipo"]] },
  { group: "Producto", items: [["public-board", "Tablero público"], ["boards", "Tableros y etiquetas"], ["statuses", "Estados"], ["widget", "Widget"]] },
  { group: "Desarrolladores", items: [["api-keys", "Claves de API"], ["integrations", "Integraciones"], ["export", "Importar y exportar"]] },
] as const;
